import React from 'react';
import { GetServerSidePropsContext } from 'next';
import WorldWeather, { getServerSideProps } from '../../../pages/weather/worldweather';
import { getCurrentWeatherOfLocations } from '../../../services/WeatherDetailsService';
import { MORE_WORLD_TOP_SEARCH_LOCATIONS } from '../../../utility/StaticLocationsFactory';
import { PARIS_CURRENT_WEATHER, TOKYO_CURRENT_WEATHER } from '../fixtures';
import { getMetaContent, renderPage } from '../helpers';

jest.mock('next/head', () => jest.requireActual('../helpers').nextHeadMock);
jest.mock('../../../components/CookieModalLoader', () => jest.requireActual('../helpers').cookieModalLoaderMock);
jest.mock('../../../services/WeatherDetailsService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getCurrentWeatherOfLocationsMock = getCurrentWeatherOfLocations as jest.Mock;

const WORLD_WEATHER = [
    TOKYO_CURRENT_WEATHER,
    {
        ...PARIS_CURRENT_WEATHER,
        locationName: 'Cape Town',
        countryCode: 'ZA',
        imageLink: '/images/capetown.jpg',
    },
];

describe('World weather page', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('getServerSideProps', () => {
        const loadProps = () => getServerSideProps({} as GetServerSidePropsContext);

        it('should load the weather on the server only, where the API key is', () => {
            expect((WorldWeather as any).getInitialProps).toBeUndefined();
        });

        it('should load the weather of the top locations in the rest of the world', async () => {
            getCurrentWeatherOfLocationsMock.mockResolvedValue(WORLD_WEATHER);

            const result = await loadProps();

            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledTimes(1);
            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledWith(MORE_WORLD_TOP_SEARCH_LOCATIONS);
            expect(result).toStrictEqual({ props: { worldTopLocationsWeathers: WORLD_WEATHER } });
        });

        it('should fail when the weather cannot be loaded, so Next.js shows the error page', async () => {
            getCurrentWeatherOfLocationsMock.mockRejectedValue(new Error('OpenWeatherMap is down'));

            await expect(loadProps()).rejects.toThrow('OpenWeatherMap is down');
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<WorldWeather worldTopLocationsWeathers={WORLD_WEATHER} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });

        it('should describe the page to search engines', () => {
            renderPage(<WorldWeather worldTopLocationsWeathers={WORLD_WEATHER} />);

            expect(getMetaContent('description')).toContain('Displaying weather in World Weather');
            expect(getMetaContent('keywords')).toContain('World Weather');
        });

        it('should show the heading and the weather of every location', () => {
            const { getByText } = renderPage(<WorldWeather worldTopLocationsWeathers={WORLD_WEATHER} />);

            expect(getByText('Rest of the world forecasts')).toBeInTheDocument();
            expect(getByText('Tokyo')).toBeInTheDocument();
            expect(getByText('21°C')).toBeInTheDocument();
            expect(getByText('Feels like : 20°C')).toBeInTheDocument();
            expect(getByText('clear sky')).toBeInTheDocument();
            expect(getByText('Cape Town')).toBeInTheDocument();
            expect(getByText('light rain')).toBeInTheDocument();
        });

        it('should link every location to its weather page', () => {
            const { getAllByText } = renderPage(<WorldWeather worldTopLocationsWeathers={WORLD_WEATHER} />);

            expect(getAllByText('View Weather').map((link) => link.closest('a')?.getAttribute('href'))).toEqual([
                '/weather/Tokyo, JP',
                '/weather/Cape Town, ZA',
            ]);
        });

        it('should show the picture of the location and the icon of the weather', () => {
            const { getByAltText, getAllByAltText } = renderPage(
                <WorldWeather worldTopLocationsWeathers={WORLD_WEATHER} />,
            );

            expect(getByAltText('Tokyo, JP')).toHaveAttribute('src', '/images/tokyo.jpg');
            expect(getAllByAltText('weather icon').map((icon) => icon.getAttribute('src'))).toEqual([
                'https://openweathermap.org/img/wn/01d@4x.png',
                'https://openweathermap.org/img/wn/10d@4x.png',
            ]);
        });

        it('should only show the heading when there is no weather to show', () => {
            const { getByText, queryByText } = renderPage(
                <WorldWeather worldTopLocationsWeathers={undefined as any} />,
            );

            expect(getByText('Rest of the world forecasts')).toBeInTheDocument();
            expect(queryByText('View Weather')).not.toBeInTheDocument();
        });
    });
});
