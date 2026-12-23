import React from 'react';
import Weather, { getStaticPaths, getStaticProps } from '../../../../pages/weather/map/[...slug]';
import {
    getNearbyLocations,
    removeSourceLocationFromNearbyLocation,
} from '../../../../services/NearbyLocationsService';
import { MapLoader } from '../../../../components/MapLoader';
import { NEARBY_LOCATION_RADIUS, NEARBY_LOCATION_TYPE, NEARBY_LOCATIONS_LIMIT } from '../../../../utility/constants';
import {
    EXPANDED_MAP_PAGE_STATIC_MAP_PROPS,
    HOME_PAGE_STATIC_MAP_PROPS,
} from '../../../../utility/StaticMapPropsFactory';
import { freshNearbyLocations } from '../../fixtures';
import { getLastProps, getMetaContent, renderPage } from '../../helpers';

jest.mock('next/head', () => jest.requireActual('../../helpers').nextHeadMock);
jest.mock('../../../../components/MapLoader', () => jest.requireActual('../../helpers').mapLoaderMock);
jest.mock('../../../../services/NearbyLocationsService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getNearbyLocationsMock = getNearbyLocations as jest.Mock;
const removeSourceLocationFromNearbyLocationMock = removeSourceLocationFromNearbyLocation as jest.Mock;
const mapLoaderMock = MapLoader as unknown as jest.Mock;

const setWindowHeight = (innerHeight: number) =>
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: innerHeight });

const slug = ['London', '51.5085', '-0.1257', '27', 'GB', 'true'];

describe('Expanded weather map page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete (window as any).PAGE_MODEL;
        setWindowHeight(800);
    });

    describe('getStaticPaths', () => {
        it('should build no pages up front and build each map on its first visit', async () => {
            const result = await getStaticPaths({});

            expect(result).toEqual({ paths: [], fallback: 'blocking' });
        });
    });

    describe('getStaticProps', () => {
        const nearbyLocations = freshNearbyLocations();
        const nearbyLocationsWithoutSource = nearbyLocations.slice(2, 4);

        beforeEach(() => {
            getNearbyLocationsMock.mockResolvedValue(nearbyLocations);
            removeSourceLocationFromNearbyLocationMock.mockReturnValue(nearbyLocationsWithoutSource);
        });

        it('should look for the locations near the one on the map', async () => {
            await getStaticProps({ params: { slug } });

            expect(getNearbyLocationsMock).toHaveBeenCalledWith(
                '51.5085',
                '-0.1257',
                NEARBY_LOCATION_RADIUS,
                NEARBY_LOCATIONS_LIMIT,
                'GB',
                NEARBY_LOCATION_TYPE,
            );
            expect(removeSourceLocationFromNearbyLocationMock).toHaveBeenCalledWith(nearbyLocations, 'London');
        });

        it('should return the main location and the nearby locations for the map and refresh them every minute', async () => {
            const result = await getStaticProps({ params: { slug } });

            expect(result).toEqual({
                props: {
                    expandedWeatherMapProperties: {
                        mainLocationForMap: {
                            coordinate: { latitude: '51.5085', longitude: '-0.1257' },
                            locationName: 'London',
                            temperature: 27,
                            countryCode: 'GB',
                        },
                        mapProps: EXPANDED_MAP_PAGE_STATIC_MAP_PROPS,
                        nearbyLocationsForMap: nearbyLocationsWithoutSource.map((location) => ({
                            coordinate: location.coordinate,
                            locationName: location.name,
                            distance: location.distance,
                            countryCode: location.countryCode,
                        })),
                    },
                },
                revalidate: 60,
            });
        });

        it.each([
            ['27', 27, 'a whole number'],
            ['-3', -3, 'a negative number'],
            ['0', 0, 'zero'],
            ['11.6', 11.6, 'a decimal number'],
            ['27°', 27, 'the text that was used before temperatures were numbers'],
            ['-3°', -3, 'a negative temperature in the text that was used before'],
        ])('should read the temperature "%s" as %d, %s', async (temperature, expected) => {
            const result: any = await getStaticProps({
                params: { slug: ['London', '51.5085', '-0.1257', temperature, 'GB', 'true'] },
            });

            expect(result.props.expandedWeatherMapProperties.mainLocationForMap.temperature).toBe(expected);
        });

        it.each([['undefined'], ['unknown'], ['null'], ['hot'], ['']])(
            'should have no temperature, as null, when the address has "%s"',
            async (temperature) => {
                const result: any = await getStaticProps({
                    params: { slug: ['London', '51.5085', '-0.1257', temperature, 'GB', 'true'] },
                });

                expect(result.props.expandedWeatherMapProperties.mainLocationForMap.temperature).toBeNull();
                // Next.js cannot send undefined to the browser, only null
                expect(JSON.parse(JSON.stringify(result.props))).toEqual(result.props);
            },
        );

        it('should have no temperature when the address stops before it', async () => {
            const result: any = await getStaticProps({ params: { slug: slug.slice(0, 3) } });

            expect(result.props.expandedWeatherMapProperties.mainLocationForMap.temperature).toBeNull();
        });

        it.each(['true', 'TRUE', 'True'])(
            'should use the expanded map settings when the last part is "%s"',
            async (flag) => {
                const result: any = await getStaticProps({ params: { slug: [...slug.slice(0, 5), flag] } });

                expect(result.props.expandedWeatherMapProperties.mapProps).toEqual(EXPANDED_MAP_PAGE_STATIC_MAP_PROPS);
            },
        );

        it.each([['false'], ['yes'], ['']])(
            'should use the home page map settings when the last part is "%s"',
            async (flag) => {
                const result: any = await getStaticProps({ params: { slug: [...slug.slice(0, 5), flag] } });

                expect(result.props.expandedWeatherMapProperties.mapProps).toEqual(HOME_PAGE_STATIC_MAP_PROPS);
            },
        );

        it('should use the home page map settings when the last part is missing', async () => {
            const result: any = await getStaticProps({ params: { slug: slug.slice(0, 5) } });

            expect(result.props.expandedWeatherMapProperties.mapProps).toEqual(HOME_PAGE_STATIC_MAP_PROPS);
        });

        it('should return notFound when the nearby locations cannot be loaded', async () => {
            getNearbyLocationsMock.mockRejectedValue(new Error('GeoDB is down'));

            const result = await getStaticProps({ params: { slug } });

            expect(result).toEqual({ notFound: true });
        });

        it('should return notFound when the address has no parameters at all', async () => {
            const result = await getStaticProps({});

            expect(result).toEqual({ notFound: true });
            expect(getNearbyLocationsMock).not.toHaveBeenCalled();
        });
    });

    describe('component', () => {
        const expandedWeatherMapProperties = {
            mainLocationForMap: {
                coordinate: { latitude: '51.5085', longitude: '-0.1257' },
                locationName: 'London',
                temperature: 27,
                countryCode: 'GB',
            },
            mapProps: EXPANDED_MAP_PAGE_STATIC_MAP_PROPS,
            nearbyLocationsForMap: [
                {
                    coordinate: { latitude: '51.4545', longitude: '-0.9781' },
                    locationName: 'Reading',
                    distance: '36',
                    countryCode: 'GB',
                },
            ],
        };

        it('should name the location in the title and describe the page to search engines', () => {
            renderPage(<Weather expandedWeatherMapProperties={expandedWeatherMapProperties} />);

            expect(document.title).toEqual('Brishty - London weather');
            expect(getMetaContent('description')).toContain('Displaying weather in London');
        });

        it('should link back to the weather page of the location', () => {
            const { getByRole } = renderPage(<Weather expandedWeatherMapProperties={expandedWeatherMapProperties} />);

            const backLink = getByRole('link', { name: /Back to weather for London/ });

            expect(backLink).toHaveAttribute('href', '/weather/London/51.5085/-0.1257/GB');
        });

        it('should show the map of the location and its nearby locations, using the full viewport', () => {
            const { getByTestId } = renderPage(<Weather expandedWeatherMapProperties={expandedWeatherMapProperties} />);

            expect(getByTestId('map-loader')).toBeInTheDocument();
            expect(getLastProps(mapLoaderMock)).toEqual({
                mainLocationForMap: expandedWeatherMapProperties.mainLocationForMap,
                mapProps: EXPANDED_MAP_PAGE_STATIC_MAP_PROPS,
                nearbyLocationsForMap: expandedWeatherMapProperties.nearbyLocationsForMap,
                useFullViewport: true,
                // 75% of the window height, see useWindowSize
                height: 600,
            });
        });

        it('should keep the map properties as the page model, in the browser', () => {
            renderPage(<Weather expandedWeatherMapProperties={expandedWeatherMapProperties} />);

            expect((window as any).PAGE_MODEL).toBe(expandedWeatherMapProperties);
        });
    });
});
