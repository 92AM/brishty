import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import L from 'leaflet';
import MapComponent from '../Map';
import { getWindow } from '../../services/BrowserService';
import { executeExpandedMapSearch, searchWeatherByGeoLocation } from '../../services/SearchService';
import { getCurrentWeatherAt } from '../../services/CurrentWeatherService';
import { mainLocationForMap, mapProps, nearbyLocationsForMap } from './fixtures';
import { renderWithUnit } from './renderWithUnit';
import TemperatureUnitSwitch from '../TemperatureUnitSwitch';
import { UnitsContextProvider } from '../../contexts/UnitsContext';

/*
 * This spec runs the real react-leaflet and leaflet in jsdom, so what is asserted is the map a user would get:
 * the layers control, the tiles that are requested, the markers, the popups and the buttons on the map.
 * Only the stylesheet import and the services that navigate away from the page are replaced.
 */
jest.mock('leaflet/dist/leaflet.css', () => ({}));
jest.mock('../../services/BrowserService');
jest.mock('../../services/SearchService');
jest.mock('../../services/CurrentWeatherService');

type MapComponentProps = React.ComponentProps<typeof MapComponent>;

const renderMap = (props: Partial<MapComponentProps> = {}) =>
    render(<MapComponent mainLocationForMap={mainLocationForMap} mapProps={mapProps} {...props} />);

const leafletContainer = (container: HTMLElement) => container.querySelector('.leaflet-container') as HTMLElement;

const tileUrls = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('img.leaflet-tile')).map((tile) => tile.getAttribute('src') as string);

const markerIcons = (container: HTMLElement, size: string) =>
    (Array.from(container.querySelectorAll('.leaflet-marker-icon')) as HTMLElement[]).filter(
        (icon) => icon.style.width === size,
    );

const mainMarkerIcons = (container: HTMLElement) => markerIcons(container, '90px');

const nearbyMarkerIcons = (container: HTMLElement) => markerIcons(container, '28px');

const popupText = (container: HTMLElement) => container.querySelector('.leaflet-popup-pane')?.textContent;

const mapButtons = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('.leaflet-control-container button')).map((button) =>
        button.getAttribute('aria-label'),
    );

const LEGEND = 'Key for the rain layer, in mm per hour';

const overcast = { main: 'Clouds', description: 'overcast', icon: '04d' };
const placeWeather = { temperature: 7, feelsLike: 4, maxTemp: 8, minTemp: 3, weather: overcast };
// what the weather details page knows about the location, on top of what the expanded map page knows
const detailedLocation = { ...mainLocationForMap, weather: overcast, feelsLike: 8, maxTemp: 12, minTemp: 6 };

describe('Map', () => {
    const getWindowMock = getWindow as jest.Mock;
    const executeExpandedMapSearchMock = executeExpandedMapSearch as jest.Mock;
    const searchWeatherByGeoLocationMock = searchWeatherByGeoLocation as jest.Mock;

    const getCurrentWeatherAtMock = getCurrentWeatherAt as jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();
        getCurrentWeatherAtMock.mockResolvedValue(placeWeather);
    });

    describe('without a location', () => {
        it.each([
            ['no location', undefined],
            ['no coordinate', { ...mainLocationForMap, coordinate: undefined }],
            ['a latitude of 0', { ...mainLocationForMap, coordinate: { latitude: '0', longitude: '-0.1257' } }],
            ['a longitude of 0', { ...mainLocationForMap, coordinate: { latitude: '51.5085', longitude: '0' } }],
            ['empty coordinates', { ...mainLocationForMap, coordinate: { latitude: '', longitude: '' } }],
            [
                'coordinates that are not numbers',
                { ...mainLocationForMap, coordinate: { latitude: 'a', longitude: 'b' } },
            ],
        ])('should show nothing, not even the legend, for %s', (_description, location) => {
            const { container } = renderMap({ mainLocationForMap: location as any });

            expect(container).toBeEmptyDOMElement();
        });
    });

    describe('the map', () => {
        it('should use the class names and size from the map props', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, classNames: 'rounded-2xl', width: '80%' } });

            expect(leafletContainer(container)).toHaveClass('rounded-2xl');
            expect(leafletContainer(container)).toHaveStyle({ height: '400px', width: '80%' });
        });

        it('should use the height it is given when it uses the full viewport', () => {
            const { container } = renderMap({ useFullViewport: true, height: 650 });

            expect(leafletContainer(container)).toHaveStyle({ height: '650px' });
        });

        it('should use the height of the map props when it does not use the full viewport', () => {
            const { container } = renderMap({ useFullViewport: false, height: 650 });

            expect(leafletContainer(container)).toHaveStyle({ height: '400px' });
        });

        it('should be centred on the location at the zoom level of the map props', () => {
            const { container } = renderMap();

            // zoom 10, centred on London: tile column 511, tile row 340
            expect(tileUrls(container)).toEqual([
                expect.stringMatching(/^https:\/\/[abc]\.tile\.openstreetmap\.org\/10\/511\/340\.png$/),
            ]);
        });

        it('should zoom in further when the map props ask for a higher zoom level', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, zoomLevel: 12 } });

            expect(tileUrls(container)).toEqual([expect.stringMatching(/\/12\/\d+\/\d+\.png$/)]);
        });

        it('should credit Brishty and OpenStreetMap', () => {
            const { container } = renderMap();

            const attribution = container.querySelector('.leaflet-control-attribution');
            expect(attribution).toHaveTextContent('Brishty');
            expect(attribution).toHaveTextContent('OpenStreetMap');
        });

        it('should darken the base map in dark mode, and only the base map, so the rain keeps its colours', () => {
            const { container } = renderMap({
                mapProps: { ...mapProps, mapnikChecked: true, precipitationChecked: true },
            });

            const layers = Array.from(container.querySelectorAll('.leaflet-layer'));
            const darkened = layers.filter((layer) => layer.classList.contains('dark:invert'));

            expect(layers).toHaveLength(2);
            expect(darkened).toHaveLength(1);
            expect(darkened[0]).toHaveClass('dark:hue-rotate-180', 'dark:saturate-[.6]');
            const darkenedTiles = Array.from(darkened[0].querySelectorAll('img.leaflet-tile'));
            expect(darkenedTiles.length).toBeGreaterThan(0);
            darkenedTiles.forEach((tile) => expect(tile.getAttribute('src')).toContain('openstreetmap'));
        });

        it('should credit NASA for the rain layer only while the rain layer is on the map', () => {
            const { container } = renderMap();
            const attribution = () => container.querySelector('.leaflet-control-attribution');
            expect(attribution()).not.toHaveTextContent('NASA');

            fireEvent.click(screen.getByLabelText('Precipitation'));

            expect(attribution()).toHaveTextContent('NASA GIBS');
        });

        it('should show the map legend on the map, in the bottom left corner, when the rain layer is on', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });

            const legendTitle = screen.getByRole('group', { name: LEGEND });
            expect(leafletContainer(container).contains(legendTitle)).toBe(true);
            expect(legendTitle.closest('.leaflet-bottom.leaflet-left')).toBeInTheDocument();
        });

        it('should not show a legend for a layer that is not on the map', () => {
            renderMap();

            expect(screen.queryByRole('group', { name: LEGEND })).not.toBeInTheDocument();
        });

        it('should show the legend when the user turns the rain layer on, and hide it when they turn it off', () => {
            renderMap();

            fireEvent.click(screen.getByLabelText('Precipitation'));
            expect(screen.getByRole('group', { name: LEGEND })).toBeInTheDocument();

            fireEvent.click(screen.getByLabelText('Precipitation'));
            expect(screen.queryByRole('group', { name: LEGEND })).not.toBeInTheDocument();
        });

        it('should sit above the attribution line of the map, however tall that line is', () => {
            // jsdom has no layout, so say how tall the attribution is: 36px is two lines, as on a phone
            const height = jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get');
            const legendControl = () =>
                screen.getByRole('group', { name: LEGEND }).closest('.leaflet-control') as HTMLElement;
            try {
                height.mockReturnValue(36);
                renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });
                expect(legendControl()).toHaveStyle({ marginBottom: '46px' });

                // the attribution changes when a layer is added or removed, for instance, so the legend follows it
                height.mockReturnValue(18);
                fireEvent.click(screen.getByLabelText('Precipitation'));
                fireEvent.click(screen.getByLabelText('Precipitation'));
                expect(legendControl()).toHaveStyle({ marginBottom: '28px' });
            } finally {
                height.mockRestore();
            }
        });

        it('should not put anything below the map any more, as the legend is on it', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });

            expect(container.children).toHaveLength(1);
            expect(container.firstElementChild).toBe(leafletContainer(container));
        });
    });

    describe('the layers', () => {
        it('should offer the OpenStreetMap base layer, selected by default', () => {
            renderMap();

            expect(screen.getByLabelText('OpenStreetMap - Standard Mapnik')).toBeChecked();
        });

        it('should not select the OpenStreetMap base layer, or load its tiles, when the map props say so', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, mapnikChecked: false } });

            expect(screen.getByLabelText('OpenStreetMap - Standard Mapnik')).not.toBeChecked();
            expect(tileUrls(container)).toEqual([]);
        });

        it('should offer the precipitation layer', () => {
            const { container } = renderMap();

            const overlays = Array.from(container.querySelectorAll('.leaflet-control-layers-overlays label')).map(
                (label) => label.textContent?.trim(),
            );

            expect(overlays).toEqual(['Precipitation']);
        });

        it('should not select the precipitation layer, or load its tiles, by default', () => {
            const { container } = renderMap();

            expect(screen.getByLabelText('Precipitation')).not.toBeChecked();
            expect(tileUrls(container)).toHaveLength(1);
        });

        it('should select the precipitation layer when the map props say so', () => {
            renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });

            expect(screen.getByLabelText('Precipitation')).toBeChecked();
        });

        it('should load the rain from NASA GIBS, which needs no key, at the most detailed zoom it has', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });

            // the map is at zoom 10, but the rain data has nothing more detailed than zoom 6, so zoom 6 tiles are used
            const rainTiles = tileUrls(container).filter((url) => url.includes('gibs.earthdata.nasa.gov'));

            expect(rainTiles).toEqual([
                'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/default/GoogleMapsCompatible_Level6/6/21/31.png',
            ]);
        });

        it('should no longer use OpenWeather for the map, so no key is needed in the browser', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, precipitationChecked: true } });

            expect(tileUrls(container).some((url) => url.includes('openweathermap'))).toBe(false);
            expect(tileUrls(container).some((url) => url.includes('appid='))).toBe(false);
        });

        it('should load the rain when the user selects the layer', () => {
            const { container } = renderMap();
            expect(tileUrls(container).some((url) => url.includes('gibs.earthdata.nasa.gov'))).toBe(false);

            fireEvent.click(screen.getByLabelText('Precipitation'));

            expect(tileUrls(container).some((url) => url.includes('gibs.earthdata.nasa.gov'))).toBe(true);
        });

        it('should keep the layers the user chose when the map renders again, e.g. when the window is resized', () => {
            const { container, rerender } = renderMap();
            fireEvent.click(screen.getByLabelText('Precipitation'));
            const rainTilesBefore = tileUrls(container).filter((url) => url.includes('gibs.earthdata.nasa.gov'));
            expect(rainTilesBefore).toHaveLength(1);

            // the map page renders the map again with a new height every time the window changes size
            rerender(<MapComponent mainLocationForMap={mainLocationForMap} mapProps={{ ...mapProps, height: 555 }} />);

            expect(screen.getByLabelText('Precipitation')).toBeChecked();
            expect(tileUrls(container).filter((url) => url.includes('gibs.earthdata.nasa.gov'))).toEqual(
                rainTilesBefore,
            );
        });
    });

    describe('the buttons on the map', () => {
        let flyToSpy: jest.SpyInstance;

        beforeEach(() => {
            flyToSpy = jest.spyOn(L.Map.prototype, 'flyTo').mockImplementation(function (this: L.Map) {
                return this;
            });
        });

        afterEach(() => flyToSpy.mockRestore());

        it('should not have any buttons by default', () => {
            const { container } = renderMap();

            expect(mapButtons(container)).toEqual([]);
        });

        it('should have a "Reset Position" button on the bottom right when the map props ask for it', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, displayPositionResetController: true } });

            expect(container.querySelector('.leaflet-bottom.leaflet-right button')).toHaveAttribute(
                'aria-label',
                'Reset Position',
            );
            expect(mapButtons(container)).toEqual(['Reset Position']);
        });

        it('should fly back to the location at the original zoom level when "Reset Position" is clicked', () => {
            renderMap({ mapProps: { ...mapProps, displayPositionResetController: true, zoomLevel: 11 } });

            fireEvent.click(screen.getByRole('button', { name: 'Reset Position' }));

            expect(flyToSpy).toHaveBeenCalledTimes(1);
            expect(flyToSpy).toHaveBeenCalledWith([51.5085, -0.1257], 11);
        });

        it('should load the expanded weather map of the location when the detailed "Expand Map" is clicked', () => {
            const { container } = renderMap({
                mapProps: { ...mapProps, displayDetailedWeatherExpandMapController: true },
            });
            expect(mapButtons(container)).toEqual(['Expand Map']);

            fireEvent.click(screen.getByRole('button', { name: 'Expand Map' }));

            expect(executeExpandedMapSearchMock).toHaveBeenCalledTimes(1);
            expect(executeExpandedMapSearchMock).toHaveBeenCalledWith('London', '51.5085', '-0.1257', 10, 'GB', 'true');
        });

        it('should open the map page when the basic "Expand Map" is clicked', () => {
            const windowLocationAssignMock = jest.fn();
            getWindowMock.mockReturnValue({ location: { assign: windowLocationAssignMock } });
            const { container } = renderMap({ mapProps: { ...mapProps, displayBasicMapExpandController: true } });
            expect(mapButtons(container)).toEqual(['Expand Map']);

            fireEvent.click(screen.getByRole('button', { name: 'Expand Map' }));

            expect(windowLocationAssignMock).toHaveBeenCalledWith('/map/');
            expect(executeExpandedMapSearchMock).not.toHaveBeenCalled();
        });

        describe('the look of the buttons', () => {
            // [what the map props ask for, the button]
            const buttons: [string, Partial<typeof mapProps>, string][] = [
                ['the reset button', { displayPositionResetController: true }, 'Reset Position'],
                ['the detailed expand button', { displayDetailedWeatherExpandMapController: true }, 'Expand Map'],
                ['the basic expand button', { displayBasicMapExpandController: true }, 'Expand Map'],
            ];

            it.each(buttons)('should show %s as a picture in a group like the zoom buttons', (_n, props, name) => {
                renderMap({ mapProps: { ...mapProps, ...props } });
                const button = screen.getByRole('button', { name });

                expect(button.querySelector('svg')).toBeInTheDocument();
                expect(button).toHaveAttribute('title', name);
                expect(button.parentElement).toHaveClass('leaflet-bar', 'leaflet-control');
            });
        });

        it('should join both buttons into one group, expand above reset', () => {
            const { container } = renderMap({
                mapProps: {
                    ...mapProps,
                    displayPositionResetController: true,
                    displayDetailedWeatherExpandMapController: true,
                },
            });

            expect(mapButtons(container)).toEqual(['Expand Map', 'Reset Position']);
            expect(container.querySelectorAll('.leaflet-bottom.leaflet-right .leaflet-bar')).toHaveLength(1);
        });
    });

    describe('the main location marker', () => {
        it('should not show a marker when the map props do not ask for one', () => {
            const { container } = renderMap({ nearbyLocationsForMap: undefined });

            expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(0);
        });

        const markerProps = { ...mapProps, displayMarker: true };
        const renderMain = (location: any = detailedLocation) =>
            renderMap({ mainLocationForMap: location, mapProps: markerProps });

        it('should mark the location with its temperature and weather icon, named for hover and screen readers', () => {
            const { container } = renderMain();

            const [marker] = mainMarkerIcons(container);
            expect(mainMarkerIcons(container)).toHaveLength(1);
            expect(marker).toHaveTextContent('10°');
            expect(marker.querySelector('img')).toHaveAttribute('src', expect.stringContaining('04d'));
            expect(marker).toHaveAttribute('title', 'London');
        });

        // The box is wider than the label, so that "100°" fits. Its empty sides must not cover the nearby dots.
        it('should not take taps beside the label, so that the places next to it can still be tapped', () => {
            const { container } = renderMain();

            // "!" because Leaflet's own style sheet turns pointer events on for its markers
            expect(mainMarkerIcons(container)[0]).toHaveClass('!pointer-events-none');
        });

        it('should show a weather card when the marker is clicked, from what the page already has', () => {
            const { container } = renderMain();

            fireEvent.click(mainMarkerIcons(container)[0].querySelector('[data-testid="marker-label"]') as Element);

            expect(popupText(container)).toContain('London');
            expect(screen.getByText('overcast')).toBeInTheDocument();
            expect(screen.getByText('Feels like 8° · High 12° · Low 6°')).toBeInTheDocument();
            expect(getCurrentWeatherAtMock).not.toHaveBeenCalled();
        });

        it('should fetch the rest of the weather when the page only has the temperature, as the expanded map does', async () => {
            const { container } = renderMain(mainLocationForMap);
            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(await screen.findByText('overcast')).toBeInTheDocument();
            expect(getCurrentWeatherAtMock).toHaveBeenCalledWith('51.5085', '-0.1257');
            // the temperature that came with the page stays
            expect(mainMarkerIcons(container)[0]).toHaveTextContent('10°');
            expect(mainMarkerIcons(container)[0].querySelector('img')).toHaveAttribute(
                'src',
                expect.stringContaining('04d'),
            );
        });

        it('should fall back to a dot, and a card with only the name, when there is no weather at all', async () => {
            getCurrentWeatherAtMock.mockRejectedValue(new Error('offline'));
            const { container } = renderMap({
                mainLocationForMap: { ...mainLocationForMap, temperature: null },
                mapProps: markerProps,
                nearbyLocationsForMap: undefined,
            });
            const marker = () => container.querySelector('.leaflet-marker-icon') as HTMLElement;
            fireEvent.click(marker());

            await waitFor(() => expect(screen.queryByText('Loading weather…')).not.toBeInTheDocument());
            expect(marker()).not.toHaveTextContent('°');
            expect(marker().querySelector('[data-testid="marker-dot"]')).toBeInTheDocument();
            // the dot is small, so here the whole box takes taps
            expect(marker()).not.toHaveClass('!pointer-events-none');
            expect(popupText(container)).toContain('London');
            expect(popupText(container)).not.toContain('°');
        });

        it('should not show a popup when the location has no name', () => {
            const { container } = renderMain({ ...detailedLocation, locationName: '' });

            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(popupText(container)).toEqual('');
        });
    });

    describe('the nearby locations', () => {
        const tap = (container: HTMLElement, index = 1) => fireEvent.click(nearbyMarkerIcons(container)[index]);

        it('should show a dot for each nearby location, named for hover and screen readers', () => {
            const { container } = renderMap({ nearbyLocationsForMap });

            expect(nearbyMarkerIcons(container)).toHaveLength(nearbyLocationsForMap.length);
            nearbyMarkerIcons(container).forEach((marker, index) => {
                expect(marker.querySelector('[data-testid="marker-dot"]')).toBeInTheDocument();
                expect(marker).toHaveAttribute('title', nearbyLocationsForMap[index].locationName);
            });
        });

        it('should offer to hide the nearby locations, which are shown by default', () => {
            renderMap({ nearbyLocationsForMap });

            expect(screen.getByLabelText('Show nearby locations')).toBeChecked();
        });

        it('should hide the nearby location dots when the user unselects them', () => {
            const { container } = renderMap({ nearbyLocationsForMap });

            fireEvent.click(screen.getByLabelText('Show nearby locations'));

            expect(nearbyMarkerIcons(container)).toHaveLength(0);
        });

        it.each([
            ['there are none', []],
            ['they are not given', undefined],
        ])('should not offer nearby locations when %s', (_description, nearby) => {
            const { container } = renderMap({ nearbyLocationsForMap: nearby });

            expect(screen.queryByLabelText('Show nearby locations')).not.toBeInTheDocument();
            expect(nearbyMarkerIcons(container)).toHaveLength(0);
        });

        it('should not fetch any weather until a dot is tapped', () => {
            renderMap({ nearbyLocationsForMap });

            expect(getCurrentWeatherAtMock).not.toHaveBeenCalled();
        });

        it('should show the name, distance and weather of the place that is tapped', async () => {
            const { container } = renderMap({ nearbyLocationsForMap });

            tap(container);

            expect(popupText(container)).toContain('Westminster');
            expect(screen.getByText('1.2 miles away')).toBeInTheDocument();
            expect(await screen.findByText('overcast')).toBeInTheDocument();
            expect(popupText(container)).toContain('7°');
            expect(getCurrentWeatherAtMock).toHaveBeenCalledTimes(1);
            expect(getCurrentWeatherAtMock).toHaveBeenCalledWith('51.4975', '-0.1357');
        });

        it('should keep a placeholder while that weather loads', () => {
            getCurrentWeatherAtMock.mockReturnValue(new Promise(() => undefined));
            const { container } = renderMap({ nearbyLocationsForMap });

            tap(container);

            expect(screen.getByText('Loading weather…')).toBeInTheDocument();
        });

        it('should leave the weather out, and still offer the forecast, when it cannot be loaded', async () => {
            getCurrentWeatherAtMock.mockRejectedValue(new Error('offline'));
            const { container } = renderMap({ nearbyLocationsForMap });

            tap(container);

            await waitFor(() => expect(screen.queryByText('Loading weather…')).not.toBeInTheDocument());
            expect(popupText(container)).not.toContain('°');
            expect(screen.getByRole('button', { name: 'View forecast →' })).toBeInTheDocument();
        });

        it('should open the forecast of a nearby location when "View forecast" is clicked', () => {
            const { container } = renderMap({ nearbyLocationsForMap });
            tap(container);

            fireEvent.click(screen.getByRole('button', { name: 'View forecast →' }));

            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledTimes(1);
            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('Westminster', '51.4975', '-0.1357', 'GB');
        });

        it('should not show a popup for a nearby location that is missing its details', () => {
            const incomplete = [{ ...nearbyLocationsForMap[0], distance: '' }];
            const { container } = renderMap({ nearbyLocationsForMap: incomplete });

            tap(container, 0);

            expect(popupText(container)).toEqual('');
        });
    });

    describe('temperatures', () => {
        const markerMapProps = { ...mapProps, displayMarker: true };

        const renderMapWithUnit = (unit: 'C' | 'F', props: Partial<MapComponentProps> = {}) =>
            renderWithUnit(
                <MapComponent mainLocationForMap={mainLocationForMap} mapProps={markerMapProps} {...props} />,
                unit,
            );

        it.each([
            ['F', 10, '50°'],
            ['C', 0, '0°'],
            ['F', 0, '32°'],
        ] as const)(
            'should show the temperature in %s on the marker and in the card (%s°C)',
            (unit, celsius, shown) => {
                const { container } = renderMapWithUnit(unit, {
                    mainLocationForMap: { ...detailedLocation, temperature: celsius },
                });

                fireEvent.click(mainMarkerIcons(container)[0]);

                expect(mainMarkerIcons(container)[0]).toHaveTextContent(shown);
                expect(screen.getByText(`${shown}${unit}`)).toBeInTheDocument();
            },
        );

        it('should always send the temperature in Celsius when the expanded map is opened', () => {
            renderMapWithUnit('F', {
                mapProps: { ...markerMapProps, displayDetailedWeatherExpandMapController: true },
            });

            fireEvent.click(screen.getByRole('button', { name: 'Expand Map' }));

            expect(executeExpandedMapSearchMock).toHaveBeenCalledWith('London', '51.5085', '-0.1257', 10, 'GB', 'true');
        });

        it('should change the temperatures when the unit is switched, without loading the map again', () => {
            jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
            const { container } = render(
                <UnitsContextProvider>
                    <TemperatureUnitSwitch />
                    <MapComponent
                        mainLocationForMap={detailedLocation}
                        mapProps={{ ...markerMapProps, precipitationChecked: true }}
                        nearbyLocationsForMap={nearbyLocationsForMap}
                    />
                </UnitsContextProvider>,
            );
            fireEvent.click(mainMarkerIcons(container)[0]);
            expect(screen.getByText('10°C')).toBeInTheDocument();
            const tilesBefore = Array.from(container.querySelectorAll('img.leaflet-tile'));
            const mainMarkerBefore = mainMarkerIcons(container)[0];
            expect(tilesBefore.length).toBeGreaterThan(1);

            fireEvent.click(screen.getByRole('radio', { name: '°F' }));

            expect(screen.getByText('50°F')).toBeInTheDocument();
            expect(mainMarkerIcons(container)[0]).toHaveTextContent('50°');
            const tilesAfter = Array.from(container.querySelectorAll('img.leaflet-tile'));
            expect(tilesAfter).toHaveLength(tilesBefore.length);
            tilesBefore.forEach((tile, index) => expect(tilesAfter[index]).toBe(tile));
            expect(mainMarkerIcons(container)[0]).toBe(mainMarkerBefore);
            expect(popupText(container)).toContain('London');
        });
    });
});
