import React from 'react';
import { GetServerSidePropsContext } from 'next';
import EuropeWeather, { getServerSideProps } from '../../../pages/weather/europeweather';
import { getCurrentWeatherOfLocations } from '../../../services/WeatherDetailsService';
import { MORE_EUROPEAN_TOP_SEARCH_LOCATIONS } from '../../../utility/StaticLocationsFactory';
import { LONDON_CURRENT_WEATHER, PARIS_CURRENT_WEATHER } from '../fixtures';
import { getMetaContent, renderPage } from '../helpers';

jest.mock('next/head', () => jest.requireActual('../helpers').nextHeadMock);
jest.mock('../../../components/CookieModalLoader', () => jest.requireActual('../helpers').cookieModalLoaderMock);
jest.mock('../../../services/WeatherDetailsService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getCurrentWeatherOfLocationsMock = getCurrentWeatherOfLocations as jest.Mock;

const EUROPE_WEATHER = [
    PARIS_CURRENT_WEATHER,
    {
        ...LONDON_CURRENT_WEATHER,
        locationName: 'Rome',
        countryCode: 'IT',
        imageLink: '/images/rome.jpg',
    },
];

describe('Europe weather page', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('getServerSideProps', () => {
        const loadProps = () => getServerSideProps({} as GetServerSidePropsContext);

        it('should load the weather on the server only, where the API key is', () => {
            expect((EuropeWeather as any).getInitialProps).toBeUndefined();
        });

        it('should load the weather of the top European locations', async () => {
            getCurrentWeatherOfLocationsMock.mockResolvedValue(EUROPE_WEATHER);

            const result = await loadProps();

            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledTimes(1);
            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledWith(MORE_EUROPEAN_TOP_SEARCH_LOCATIONS);
            expect(result).toStrictEqual({ props: { europeTopLocationsWeathers: EUROPE_WEATHER } });
        });

        it('should fail when the weather cannot be loaded, so Next.js shows the error page', async () => {
            getCurrentWeatherOfLocationsMock.mockRejectedValue(new Error('OpenWeatherMap is down'));

            await expect(loadProps()).rejects.toThrow('OpenWeatherMap is down');
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<EuropeWeather europeTopLocationsWeathers={EUROPE_WEATHER} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });

        it('should describe the page to search engines', () => {
            renderPage(<EuropeWeather europeTopLocationsWeathers={EUROPE_WEATHER} />);

            expect(getMetaContent('description')).toContain('Displaying weather in Europe Weather, european weather');
            expect(getMetaContent('keywords')).toContain('Europe Weather, european weather');
        });

        it('should show the heading and the weather of every location', () => {
            const { getByText } = renderPage(<EuropeWeather europeTopLocationsWeathers={EUROPE_WEATHER} />);

            expect(getByText('Top Europe forecasts')).toBeInTheDocument();
            expect(getByText('Paris')).toBeInTheDocument();
            expect(getByText('13°C')).toBeInTheDocument();
            expect(getByText('Feels like : 12°C')).toBeInTheDocument();
            expect(getByText('light rain')).toBeInTheDocument();
            expect(getByText('Rome')).toBeInTheDocument();
            expect(getByText('broken clouds')).toBeInTheDocument();
        });

        it('should link every location to its weather page', () => {
            const { getAllByText } = renderPage(<EuropeWeather europeTopLocationsWeathers={EUROPE_WEATHER} />);

            expect(getAllByText('View Weather').map((link) => link.closest('a')?.getAttribute('href'))).toEqual([
                '/weather/Paris, FR',
                '/weather/Rome, IT',
            ]);
        });

        it('should show the picture of the location and the icon of the weather', () => {
            const { getByAltText, getAllByAltText } = renderPage(
                <EuropeWeather europeTopLocationsWeathers={EUROPE_WEATHER} />,
            );

            expect(getByAltText('Paris, FR')).toHaveAttribute('src', '/images/paris.jpg');
            expect(getAllByAltText('weather icon').map((icon) => icon.getAttribute('src'))).toEqual([
                'https://openweathermap.org/img/wn/10d@4x.png',
                'https://openweathermap.org/img/wn/04d@4x.png',
            ]);
        });

        it('should only show the heading when there is no weather to show', () => {
            const { getByText, queryByText } = renderPage(
                <EuropeWeather europeTopLocationsWeathers={undefined as any} />,
            );

            expect(getByText('Top Europe forecasts')).toBeInTheDocument();
            expect(queryByText('View Weather')).not.toBeInTheDocument();
        });
    });
});
