import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import L from 'leaflet';
import MapComponent from '../Map';
import { getWindow } from '../../services/BrowserService';
import { executeExpandedMapSearch, searchWeatherByGeoLocation } from '../../services/SearchService';
import { openWeatherMapApiKeyForMap } from '../../services/ApplicationEnvironmentConfigService';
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

        it('should credit Brishty, OpenStreetMap and OpenWeatherMap', () => {
            const { container } = renderMap();

            const attribution = container.querySelector('.leaflet-control-attribution');
            expect(attribution).toHaveTextContent('Brishty');
            expect(attribution).toHaveTextContent('OpenStreetMap');
            expect(attribution).toHaveTextContent('OpenWeatherMap');
        });

        it('should show the map legend below the map', () => {
            const { container } = renderMap();

            const legendTitle = screen.getByText('Wind speed, m/s');
            expect(legendTitle).toBeInTheDocument();
            expect(
                leafletContainer(container).compareDocumentPosition(legendTitle) & Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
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

        it('should offer the temperature, clouds, precipitation, pressure and wind layers, in that order', () => {
            const { container } = renderMap();

            const overlays = Array.from(container.querySelectorAll('.leaflet-control-layers-overlays label')).map(
                (label) => label.textContent?.trim(),
            );

            expect(overlays).toEqual(['Temperature', 'Clouds', 'Precipitation', 'Pressure', 'Wind']);
        });

        it('should not select the weather layers by default', () => {
            const { container } = renderMap();

            ['Temperature', 'Clouds', 'Precipitation', 'Pressure', 'Wind'].forEach((layer) =>
                expect(screen.getByLabelText(layer)).not.toBeChecked(),
            );
            expect(tileUrls(container)).toHaveLength(1);
        });

        it.each([
            ['temperatureChecked', 'Temperature'],
            ['cloudsChecked', 'Clouds'],
            ['precipitationChecked', 'Precipitation'],
            ['pressureChecked', 'Pressure'],
            ['windChecked', 'Wind'],
        ])('should select the %s layer only when the map props say so', (mapPropName, layer) => {
            renderMap({ mapProps: { ...mapProps, [mapPropName]: true } });

            expect(screen.getByLabelText(layer)).toBeChecked();
            ['Temperature', 'Clouds', 'Precipitation', 'Pressure', 'Wind']
                .filter((otherLayer) => otherLayer !== layer)
                .forEach((otherLayer) => expect(screen.getByLabelText(otherLayer)).not.toBeChecked());
        });

        it('should load the selected weather layers from OpenWeatherMap using the map key', () => {
            const { container } = renderMap({
                mapProps: {
                    ...mapProps,
                    temperatureChecked: true,
                    cloudsChecked: true,
                    precipitationChecked: true,
                    pressureChecked: true,
                    windChecked: true,
                },
            });

            const weatherTiles = tileUrls(container).filter((url) => url.includes('openweathermap.org'));

            expect(weatherTiles).toEqual(
                ['temp_new', 'clouds_new', 'precipitation_new', 'pressure_new', 'wind_new'].map(
                    (layer) =>
                        `https://tile.openweathermap.org/map/${layer}/10/511/340.png?appid=${openWeatherMapApiKeyForMap}`,
                ),
            );
        });

        it('should load a weather layer when the user selects it', () => {
            const { container } = renderMap();
            expect(tileUrls(container).some((url) => url.includes('/clouds_new/'))).toBe(false);

            fireEvent.click(screen.getByLabelText('Clouds'));

            expect(tileUrls(container).some((url) => url.includes('/clouds_new/'))).toBe(true);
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

        it('should show the temperature scale of the legend in Fahrenheit when the visitor chose it', () => {
            renderMapWithUnit('F');

            expect(screen.getByText('Temperature, °F')).toBeInTheDocument();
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
                        mapProps={{ ...markerMapProps, temperatureChecked: true }}
                        nearbyLocationsForMap={nearbyLocationsForMap}
                    />
                </UnitsContextProvider>,
            );
            fireEvent.click(mainMarkerIcons(container)[0]);
            expect(screen.getByText('Temperature : 10°')).toBeInTheDocument();
            expect(screen.getByText('Temperature, °C')).toBeInTheDocument();
            const tilesBefore = Array.from(container.querySelectorAll('img.leaflet-tile'));
            const mainMarkerBefore = mainMarkerIcons(container)[0];
            expect(tilesBefore.length).toBeGreaterThan(1);

            fireEvent.click(screen.getByRole('radio', { name: '°F' }));

            expect(screen.getByText('Temperature : 50°')).toBeInTheDocument();
            expect(screen.getByText('Temperature, °F')).toBeInTheDocument();
            const tilesAfter = Array.from(container.querySelectorAll('img.leaflet-tile'));
            expect(tilesAfter).toHaveLength(tilesBefore.length);
            tilesBefore.forEach((tile, index) => expect(tilesAfter[index]).toBe(tile));
            expect(mainMarkerIcons(container)[0]).toBe(mainMarkerBefore);
            expect(popupText(container)).toContain('London');
        });
    });
});
