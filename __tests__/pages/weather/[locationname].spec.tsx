import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Weather, { getStaticPaths, getStaticProps } from '../../../pages/weather/[locationname]';
import { getWeatherDetailsByLocationName } from '../../../services/WeatherDetailsService';
import { searchWeatherByGeoLocation } from '../../../services/SearchService';
import { MapLoader } from '../../../components/MapLoader';
import { WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS } from '../../../utility/StaticMapPropsFactory';
import { LONDON_WEATHER_DETAILS, LONDON_WEATHER_DETAILS_WITHOUT_NEARBY_LOCATIONS } from '../fixtures';
import { getLastProps, getMetaContent, renderPage } from '../helpers';
import { UnitsContextProvider } from '../../../contexts/UnitsContext';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../../../utility/constants';

jest.mock('next/head', () => jest.requireActual('../helpers').nextHeadMock);
jest.mock('../../../components/CookieModalLoader', () => jest.requireActual('../helpers').cookieModalLoaderMock);
jest.mock('../../../components/MapLoader', () => jest.requireActual('../helpers').mapLoaderMock);
jest.mock('../../../services/WeatherDetailsService');
jest.mock('../../../services/SearchService');
jest.mock('../../../lib/gtag');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getWeatherDetailsByLocationNameMock = getWeatherDetailsByLocationName as jest.Mock;
const searchWeatherByGeoLocationMock = searchWeatherByGeoLocation as jest.Mock;
const mapLoaderMock = MapLoader as unknown as jest.Mock;

describe('Weather by location name page', () => {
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
        it('should load the weather of the location and refresh it every minute', async () => {
            getWeatherDetailsByLocationNameMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            const result = await getStaticProps({ params: { locationname: 'London' } });

            expect(getWeatherDetailsByLocationNameMock).toHaveBeenCalledWith('London');
            expect(result).toEqual({ props: { weatherDetails: LONDON_WEATHER_DETAILS }, revalidate: 60 });
        });

        it.each([
            ['an encoded space', 'New%20York', 'New York'],
            ['a city and a country', 'London,%20GB', 'London, GB'],
            ['a dot', 'St.%20Albans', 'St Albans'],
            ['an apostrophe', "King's%20Lynn", 'Kings Lynn'],
            ['html', 'London%3Cscript%3E', 'Londonscript'],
            ['query string characters', 'London%3Fq%3D1%26x%3D2', 'Londonq1x2'],
        ])('should clean up a location name with %s before looking it up', async (_description, param, expected) => {
            getWeatherDetailsByLocationNameMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            await getStaticProps({ params: { locationname: param } });

            expect(getWeatherDetailsByLocationNameMock).toHaveBeenCalledWith(expected);
        });

        it('should look up an empty location name when the parameter is missing', async () => {
            getWeatherDetailsByLocationNameMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            await getStaticProps({ params: {} });

            expect(getWeatherDetailsByLocationNameMock).toHaveBeenCalledWith('');
        });

        it('should return notFound when the weather of the location cannot be loaded', async () => {
            getWeatherDetailsByLocationNameMock.mockRejectedValue(new Error('city not found'));

            const result = await getStaticProps({ params: { locationname: 'Atlantis' } });

            expect(result).toEqual({ notFound: true });
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });

        it('should name the location in the title and describe the page to search engines', () => {
            renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(document.title).toEqual('Brishty - London weather');
            expect(getMetaContent('description')).toContain('Displaying weather in London');
            expect(getMetaContent('keywords')).toContain('London weather');
        });

        it('should link back to the home page', () => {
            const { getByRole } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
        });

        it('should show the current weather of the location', () => {
            const { getByRole, getAllByText, getByText } = renderPage(
                <Weather weatherDetails={LONDON_WEATHER_DETAILS} />,
            );

            expect(getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
            expect(getByRole('heading', { level: 1, name: '27°' })).toBeInTheDocument();
            expect(getAllByText('broken clouds').length).toBeGreaterThan(0);
            expect(getByText('High : 28°C')).toBeInTheDocument();
            expect(getByText('Low : 27°C')).toBeInTheDocument();
        });

        it('should describe the weather of today in words', () => {
            const { getByText } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByText('Weather forecast in London today')).toBeInTheDocument();
            expect(
                getByText(/Expect broken clouds today, currently the temperature in London is 27°C/),
            ).toBeInTheDocument();
            expect(getByText('Weather icons >')).toBeInTheDocument();
        });

        it('should show the map of the location with its nearby locations', () => {
            const { getByTestId } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByTestId('map-loader')).toBeInTheDocument();
            expect(getLastProps(mapLoaderMock)).toEqual({
                mapProps: WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS,
                mainLocationForMap: {
                    coordinate: { latitude: '51.5085', longitude: '-0.1257' },
                    locationName: 'London',
                    temperature: 27,
                    countryCode: 'GB',
                    weather: { description: 'broken clouds', icon: '04d', main: 'Clouds' },
                    feelsLike: 30,
                    maxTemp: 28,
                    minTemp: 27,
                },
                nearbyLocationsForMap: [
                    {
                        coordinate: { latitude: '51.507222222', longitude: '-0.1275' },
                        locationName: 'London',
                        distance: '0.14',
                        countryCode: 'GB',
                    },
                ],
            });
        });

        it('should list the nearby locations', () => {
            const { getByText } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect(getByText('Nearby forecasts :')).toBeInTheDocument();
            expect(getByText('0.14 miles away')).toBeInTheDocument();
        });

        it('should show the weather of a nearby location when the user picks it', () => {
            const { getByText } = renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            userEvent.click(getByText('0.14 miles away'));

            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('London', '51.507222222', '-0.1275', 'GB');
        });

        it('should not show the nearby locations when there are none', () => {
            const { queryByText, getByText } = renderPage(
                <Weather weatherDetails={LONDON_WEATHER_DETAILS_WITHOUT_NEARBY_LOCATIONS} />,
            );

            expect(queryByText('Nearby forecasts :')).not.toBeInTheDocument();
            expect(getByText('Weather forecast in London today')).toBeInTheDocument();
            expect(getLastProps(mapLoaderMock).nearbyLocationsForMap).toEqual([]);
        });

        it('should keep the weather details as the page model, in the browser', () => {
            renderPage(<Weather weatherDetails={LONDON_WEATHER_DETAILS} />);

            expect((window as any).PAGE_MODEL).toBe(LONDON_WEATHER_DETAILS);
        });
    });

    describe('temperature unit', () => {
        const temperaturesIn = (unit: 'C' | 'F') =>
            document.body.textContent?.match(new RegExp(`\\d°${unit}`, 'g')) ?? [];

        beforeEach(() => {
            window.localStorage.clear();
            jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
        });

        afterEach(() => {
            jest.restoreAllMocks();
            window.localStorage.clear();
        });

        const renderInUnitsContext = () =>
            render(
                <UnitsContextProvider>
                    <Weather weatherDetails={LONDON_WEATHER_DETAILS} />
                </UnitsContextProvider>,
            );

        it('should show every temperature in Celsius until the visitor chooses otherwise', () => {
            renderInUnitsContext();

            expect(screen.getByRole('heading', { level: 1, name: '27°' })).toBeInTheDocument();
            expect(temperaturesIn('C').length).toBeGreaterThan(20);
            expect(temperaturesIn('F')).toEqual([]);
        });

        it('should show every temperature on the page in Fahrenheit when the visitor chose it before', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            renderInUnitsContext();

            expect(screen.getByRole('heading', { level: 1, name: '81°' })).toBeInTheDocument();
            expect(screen.getByText('High : 82°F')).toBeInTheDocument();
            expect(screen.getByText('Low : 81°F')).toBeInTheDocument();
            expect(
                screen.getByText(/Expect broken clouds today, currently the temperature in London is 81°F/),
            ).toBeInTheDocument();
            expect(temperaturesIn('F').length).toBeGreaterThan(20);
            expect(temperaturesIn('C')).toEqual([]);
        });

        it('should change every temperature on the page with the switch in the header, without loading anything again', () => {
            renderInUnitsContext();
            const temperaturesBefore = temperaturesIn('C').length;

            userEvent.click(screen.getByRole('radio', { name: '°F' }));

            expect(screen.getByRole('heading', { level: 1, name: '81°' })).toBeInTheDocument();
            expect(temperaturesIn('F')).toHaveLength(temperaturesBefore);
            expect(temperaturesIn('C')).toEqual([]);
            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('F');

            userEvent.click(screen.getByRole('radio', { name: '°C' }));

            expect(screen.getByRole('heading', { level: 1, name: '27°' })).toBeInTheDocument();
            expect(temperaturesIn('C')).toHaveLength(temperaturesBefore);
            expect(temperaturesIn('F')).toEqual([]);
            expect(getWeatherDetailsByLocationNameMock).not.toHaveBeenCalled();
        });

        it('should not change the units of the other measurements', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            renderInUnitsContext();

            expect(document.body.textContent).toContain('1009 hPa');
            expect(document.body.textContent).toContain('e 4 km/hr');
        });
    });
});
