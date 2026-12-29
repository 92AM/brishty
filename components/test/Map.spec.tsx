import React from 'react';
import { classesOf, classStartingWith, glowLayers, isUniformLightGlow } from './glow';
import { fireEvent, render, screen } from '@testing-library/react';
import L from 'leaflet';
import MapComponent from '../Map';
import { getWindow } from '../../services/BrowserService';
import { executeExpandedMapSearch, searchWeatherByGeoLocation } from '../../services/SearchService';
import { getMainLocationPinSvgIcon, getNearbyLocationPinSvgIcon } from '../SvgFactory';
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

const mainMarkerIcons = (container: HTMLElement) => markerIcons(container, '50px');

const nearbyMarkerIcons = (container: HTMLElement) => markerIcons(container, '30px');

const popupText = (container: HTMLElement) => container.querySelector('.leaflet-popup-pane')?.textContent;

const mapButtons = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('.leaflet-control-container button')).map((button) => button.textContent);

const pathOfSvg = (svg: Element | string) => {
    const element =
        typeof svg === 'string' ? new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement : svg;
    return element.querySelector('path')?.getAttribute('d');
};

describe('Map', () => {
    const getWindowMock = getWindow as jest.Mock;
    const executeExpandedMapSearchMock = executeExpandedMapSearch as jest.Mock;
    const searchWeatherByGeoLocationMock = searchWeatherByGeoLocation as jest.Mock;

    beforeEach(() => jest.clearAllMocks());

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

            const legendTitle = screen.getByText('Precipitation, mm per hour');
            expect(leafletContainer(container).contains(legendTitle)).toBe(true);
            expect(legendTitle.closest('.leaflet-bottom.leaflet-left')).toBeInTheDocument();
        });

        it('should not show a legend for a layer that is not on the map', () => {
            renderMap();

            expect(screen.queryByText('Precipitation, mm per hour')).not.toBeInTheDocument();
        });

        it('should show the legend when the user turns the rain layer on, and hide it when they turn it off', () => {
            renderMap();

            fireEvent.click(screen.getByLabelText('Precipitation'));
            expect(screen.getByText('Precipitation, mm per hour')).toBeInTheDocument();

            fireEvent.click(screen.getByLabelText('Precipitation'));
            expect(screen.queryByText('Precipitation, mm per hour')).not.toBeInTheDocument();
        });

        it('should sit above the attribution line of the map, however tall that line is', () => {
            // jsdom has no layout, so say how tall the attribution is: 36px is two lines, as on a phone
            const height = jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get');
            const legendControl = () =>
                screen.getByText('Precipitation, mm per hour').closest('.leaflet-control') as HTMLElement;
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

            expect(container.querySelector('.leaflet-bottom.leaflet-right button')).toHaveTextContent('Reset Position');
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

        describe('the colour of the buttons', () => {
            // [what the map props ask for, the button]
            const buttons: [string, Partial<typeof mapProps>, string][] = [
                ['the reset button', { displayPositionResetController: true }, 'Reset Position'],
                ['the detailed expand button', { displayDetailedWeatherExpandMapController: true }, 'Expand Map'],
                ['the basic expand button', { displayBasicMapExpandController: true }, 'Expand Map'],
            ];
            const button = (props: Partial<typeof mapProps>, name: string) => {
                renderMap({ mapProps: { ...mapProps, ...props } });
                return screen.getByRole('button', { name });
            };

            it.each(buttons)('should make %s dark navy blue with light text, in both themes', (_n, props, name) => {
                expect(button(props, name)).toHaveClass('bg-navy', 'text-gray-100');
            });

            it.each(buttons)('should never make %s white or light, in either theme', (_n, props, name) => {
                // no colour for the dark theme at all: the button stays navy, and only gets a glow
                expect(classesOf(button(props, name)).filter((c) => /^dark:(bg|text|border)-/.test(c))).toEqual([]);
            });

            it.each(buttons)(
                'should give %s a white or light grey glow in the dark theme, the same on every side',
                (_n, props, name) => {
                    const glow = classStartingWith(classesOf(button(props, name)), 'dark:shadow-[') as string;

                    expect(glow).toBeDefined();
                    expect(isUniformLightGlow(glowLayers(glow))).toBe(true);
                },
            );

            it.each(buttons)('should leave %s without a glow in the light theme', (_n, props, name) => {
                expect(
                    classesOf(button(props, name)).filter((c) => /shadow/.test(c) && !c.startsWith('dark:')),
                ).toEqual([]);
            });
        });

        it('should have both buttons when the map props ask for both', () => {
            const { container } = renderMap({
                mapProps: {
                    ...mapProps,
                    displayPositionResetController: true,
                    displayDetailedWeatherExpandMapController: true,
                },
            });

            expect(mapButtons(container).sort()).toEqual(['Expand Map', 'Reset Position']);
        });
    });

    describe('the main location marker', () => {
        it('should not show a marker when the map props do not ask for one', () => {
            const { container } = renderMap({ nearbyLocationsForMap: undefined });

            expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(0);
        });

        it('should show the main location pin when the map props ask for a marker', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, displayMarker: true } });

            const [mainMarker] = mainMarkerIcons(container);
            expect(mainMarkerIcons(container)).toHaveLength(1);
            expect(pathOfSvg(mainMarker.querySelector('svg') as Element)).toEqual(
                pathOfSvg(getMainLocationPinSvgIcon()),
            );
        });

        describe('the pins', () => {
            const pins = () => {
                const { container } = renderMap({
                    mapProps: { ...mapProps, displayMarker: true },
                    nearbyLocationsForMap,
                });
                return Array.from(container.querySelectorAll('.leaflet-marker-icon svg'));
            };

            it('should be dark navy blue in both themes, and never white', () => {
                expect(pins().length).toBeGreaterThan(1);
                pins().forEach((pin) => {
                    expect(pin).toHaveClass('fill-navy');
                    expect(classesOf(pin).filter((c) => /^dark:(fill|stroke)-/.test(c))).toEqual([]);
                });
            });

            it('should have a white or light grey glow in the dark theme, so they lift off the map', () => {
                pins().forEach((pin) => {
                    const glow = classStartingWith(classesOf(pin), 'dark:[filter:drop-shadow(') as string;

                    expect(glow).toBeDefined();
                    expect(isUniformLightGlow(glowLayers(glow))).toBe(true);
                });
            });
        });

        it('should show the name and temperature of the location when the marker is clicked', () => {
            const { container } = renderMap({ mapProps: { ...mapProps, displayMarker: true } });

            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(popupText(container)).toContain('London');
            expect(screen.getByText('Temperature : 10°')).toBeInTheDocument();
        });

        it.each([
            ['temperature', { ...mainLocationForMap, temperature: undefined }],
            ['temperature (null)', { ...mainLocationForMap, temperature: null }],
            ['name', { ...mainLocationForMap, locationName: '' }],
        ])('should not show a popup when the location has no %s', (_missing, location) => {
            const { container } = renderMap({
                mainLocationForMap: location,
                mapProps: { ...mapProps, displayMarker: true },
            });

            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(popupText(container)).toEqual('');
        });
    });

    describe('the nearby locations', () => {
        it('should show a nearby location pin for each nearby location', () => {
            const { container } = renderMap({ nearbyLocationsForMap });

            expect(nearbyMarkerIcons(container)).toHaveLength(nearbyLocationsForMap.length);
            nearbyMarkerIcons(container).forEach((marker) =>
                expect(pathOfSvg(marker.querySelector('svg') as Element)).toEqual(
                    pathOfSvg(getNearbyLocationPinSvgIcon()),
                ),
            );
        });

        it('should offer to hide the nearby locations, which are shown by default', () => {
            renderMap({ nearbyLocationsForMap });

            expect(screen.getByLabelText('Show nearby locations')).toBeChecked();
        });

        it('should hide the nearby location pins when the user unselects them', () => {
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

        it('should show the name and distance of a nearby location when its pin is clicked', () => {
            const { container } = renderMap({ nearbyLocationsForMap });

            fireEvent.click(nearbyMarkerIcons(container)[1]);

            expect(popupText(container)).toContain('Westminster');
            expect(screen.getByText('1.2 miles away')).toBeInTheDocument();
        });

        describe('the "View Weather >" button in the pop-up', () => {
            const popupButton = () => {
                const { container } = renderMap({ nearbyLocationsForMap });
                fireEvent.click(nearbyMarkerIcons(container)[1]);
                return screen.getByRole('button', { name: /View Weather >/ });
            };

            it('should be dark navy blue with light text in both themes, like the other buttons on the map', () => {
                const button = popupButton();

                expect(button).toHaveClass('bg-navy', 'border-navy', 'text-gray-100');
                expect(classesOf(button).filter((c) => /^dark:(bg|text|border)-/.test(c))).toEqual([]);
            });

            it('should have a white or light grey glow in the dark theme, so it lifts off the dark pop-up', () => {
                const glow = classStartingWith(classesOf(popupButton()), 'dark:shadow-[') as string;

                expect(glow).toBeDefined();
                expect(isUniformLightGlow(glowLayers(glow))).toBe(true);
            });
        });

        it('should load the weather of a nearby location when "View Weather >" is clicked', () => {
            const { container } = renderMap({ nearbyLocationsForMap });
            fireEvent.click(nearbyMarkerIcons(container)[1]);

            fireEvent.click(screen.getByRole('button', { name: /View Weather >/ }));

            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledTimes(1);
            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('Westminster', '51.4975', '-0.1357', 'GB');
        });

        it('should not show a popup for a nearby location that is missing its details', () => {
            const incomplete = [{ ...nearbyLocationsForMap[0], distance: '' }];
            const { container } = renderMap({ nearbyLocationsForMap: incomplete });

            fireEvent.click(nearbyMarkerIcons(container)[0]);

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

        it('should show the temperature of the location in the popup in Fahrenheit when the visitor chose it', () => {
            const { container } = renderMapWithUnit('F');

            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(screen.getByText('Temperature : 50°')).toBeInTheDocument();
        });

        it.each([
            ['C', 'Temperature : 0°'],
            ['F', 'Temperature : 32°'],
        ] as const)('should show a temperature of 0°C in the popup in %s', (unit, expected) => {
            const { container } = renderMapWithUnit(unit, {
                mainLocationForMap: { ...mainLocationForMap, temperature: 0 },
            });

            fireEvent.click(mainMarkerIcons(container)[0]);

            expect(screen.getByText(expected)).toBeInTheDocument();
        });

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
                        mainLocationForMap={mainLocationForMap}
                        mapProps={{ ...markerMapProps, precipitationChecked: true }}
                        nearbyLocationsForMap={nearbyLocationsForMap}
                    />
                </UnitsContextProvider>,
            );
            fireEvent.click(mainMarkerIcons(container)[0]);
            expect(screen.getByText('Temperature : 10°')).toBeInTheDocument();
            const tilesBefore = Array.from(container.querySelectorAll('img.leaflet-tile'));
            const mainMarkerBefore = mainMarkerIcons(container)[0];
            expect(tilesBefore.length).toBeGreaterThan(1);

            fireEvent.click(screen.getByRole('radio', { name: '°F' }));

            expect(screen.getByText('Temperature : 50°')).toBeInTheDocument();
            const tilesAfter = Array.from(container.querySelectorAll('img.leaflet-tile'));
            expect(tilesAfter).toHaveLength(tilesBefore.length);
            tilesBefore.forEach((tile, index) => expect(tilesAfter[index]).toBe(tile));
            expect(mainMarkerIcons(container)[0]).toBe(mainMarkerBefore);
            expect(popupText(container)).toContain('London');
        });
    });
});
