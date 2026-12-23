import React from 'react';
import Weather, { getStaticPaths, getStaticProps } from '../../../pages/weather/[...slug]';
import { getWeatherDetailsByGeoLocation } from '../../../services/WeatherDetailsService';
import { MapLoader } from '../../../components/MapLoader';
import { WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS } from '../../../utility/StaticMapPropsFactory';
import { LONDON_WEATHER_DETAILS, LONDON_WEATHER_DETAILS_WITHOUT_NEARBY_LOCATIONS } from '../fixtures';
import { getLastProps, renderPage } from '../helpers';

jest.mock('next/head', () => jest.requireActual('../helpers').nextHeadMock);
jest.mock('../../../components/CookieModalLoader', () => jest.requireActual('../helpers').cookieModalLoaderMock);
jest.mock('../../../components/GoogleAdComponent', () => jest.requireActual('../helpers').googleAdComponentMock);
jest.mock('../../../components/MapLoader', () => jest.requireActual('../helpers').mapLoaderMock);
jest.mock('../../../services/WeatherDetailsService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getWeatherDetailsByGeoLocationMock = getWeatherDetailsByGeoLocation as jest.Mock;
const mapLoaderMock = MapLoader as unknown as jest.Mock;

describe('Weather by geo location page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete (window as any).PAGE_MODEL;
    });

    describe('getStaticPaths', () => {
        it('should build no pages up front and build each location on its first visit', async () => {
            const result = await getStaticPaths({});

            expect(result).toEqual({ paths: [], fallback: 'blocking' });
        });
    });

    describe('getStaticProps', () => {
        it('should load the weather of the location, from its name, coordinates and country, and refresh it every minute', async () => {
            getWeatherDetailsByGeoLocationMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            const result = await getStaticProps({ params: { slug: ['London', '51.5085', '-0.1257', 'GB'] } });

            expect(getWeatherDetailsByGeoLocationMock).toHaveBeenCalledWith('London', '51.5085', '-0.1257', 'GB');
            expect(result).toEqual({ props: { weatherDetails: LONDON_WEATHER_DETAILS }, revalidate: 60 });
        });

        it.each([
            ['an encoded space', 'New%20York', 'New York'],
            ['a dot', 'St.%20Albans', 'St Albans'],
            ['html', 'London%3Cscript%3E', 'Londonscript'],
        ])('should clean up a location name with %s before looking it up', async (_description, name, expected) => {
            getWeatherDetailsByGeoLocationMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            await getStaticProps({ params: { slug: [name, '51.5085', '-0.1257', 'GB'] } });

            expect(getWeatherDetailsByGeoLocationMock).toHaveBeenCalledWith(expected, '51.5085', '-0.1257', 'GB');
        });

        it('should look up the location without coordinates or country when the address does not have them', async () => {
            getWeatherDetailsByGeoLocationMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            await getStaticProps({ params: { slug: ['London'] } });

            expect(getWeatherDetailsByGeoLocationMock).toHaveBeenCalledWith('London', undefined, undefined, undefined);
        });

        it('should return notFound when the weather of the location cannot be loaded', async () => {
            getWeatherDetailsByGeoLocationMock.mockRejectedValue(new Error('coordinates out of range'));

            const result = await getStaticProps({ params: { slug: ['Atlantis', '0', '0', 'XX'] } });

            expect(result).toEqual({ notFound: true });
        });

        it('should return notFound when the address has no parameters at all', async () => {
            const result = await getStaticProps({});

            expect(result).toEqual({ notFound: true });
            expect(getWeatherDetailsByGeoLocationMock).not.toHaveBeenCalled();
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal and an advert', () => {
            const { getByTestId } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
            expect(getByTestId('google-ad')).toBeInTheDocument();
        });

        it('should name the location in the title and link back to the home page', () => {
            const { getByRole } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(document.title).toEqual('Brishty - London weather');
            expect(getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
        });

        it('should show the current weather of the location', () => {
            const { getByRole, getByText } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
            expect(getByRole('heading', { level: 1, name: '27°' })).toBeInTheDocument();
            expect(getByText('High : 28°C')).toBeInTheDocument();
            expect(getByText('Low : 27°C')).toBeInTheDocument();
            expect(getByText('Weather forecast in London today')).toBeInTheDocument();
        });

        it('should show the map of the location with its nearby locations', () => {
            renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getLastProps(mapLoaderMock)).toMatchObject({
                mapProps: WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS,
                mainLocationForMap: {
                    coordinate: { latitude: '51.5085', longitude: '-0.1257' },
                    locationName: 'London',
                    temperature: '27°',
                    countryCode: 'GB',
                },
            });
            expect(getLastProps(mapLoaderMock).nearbyLocationsForMap).toHaveLength(1);
        });

        it('should not show the nearby locations when there are none', () => {
            const { queryByText } = renderPage(
                <Weather weatherDetails={LONDON_WEATHER_DETAILS_WITHOUT_NEARBY_LOCATIONS} />,
            );

            expect(queryByText('Nearby forecasts :')).not.toBeInTheDocument();
        });

        it('should keep the weather details as the page model, in the browser', () => {
            renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect((window as any).PAGE_MODEL).toBe(LONDON_WEATHER_DETAILS);
        });
    });
});
