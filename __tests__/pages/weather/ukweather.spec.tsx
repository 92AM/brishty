import React from 'react';
import { GetServerSidePropsContext } from 'next';
import UkWeather, { getServerSideProps } from '../../../pages/weather/ukweather';
import { getCurrentWeatherOfLocations } from '../../../services/WeatherDetailsService';
import { MORE_UK_TOP_SEARCH_LOCATIONS } from '../../../utility/StaticLocationsFactory';
import { LONDON_CURRENT_WEATHER, PARIS_CURRENT_WEATHER } from '../fixtures';
import { getMetaContent, renderPage } from '../helpers';

jest.mock('next/head', () => jest.requireActual('../helpers').nextHeadMock);
jest.mock('../../../components/CookieModalLoader', () => jest.requireActual('../helpers').cookieModalLoaderMock);
jest.mock('../../../services/WeatherDetailsService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getCurrentWeatherOfLocationsMock = getCurrentWeatherOfLocations as jest.Mock;

const UK_WEATHER = [
    LONDON_CURRENT_WEATHER,
    {
        ...PARIS_CURRENT_WEATHER,
        locationName: 'Leeds',
        countryCode: 'GB',
        imageLink: '/images/leeds.jpg',
    },
];

describe('UK weather page', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('getServerSideProps', () => {
        const loadProps = () => getServerSideProps({} as GetServerSidePropsContext);

        it('should load the weather on the server only, where the API key is', () => {
            expect((UkWeather as any).getInitialProps).toBeUndefined();
        });

        it('should load the weather of the top UK locations', async () => {
            getCurrentWeatherOfLocationsMock.mockResolvedValue(UK_WEATHER);

            const result = await loadProps();

            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledTimes(1);
            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledWith(MORE_UK_TOP_SEARCH_LOCATIONS);
            expect(result).toStrictEqual({ props: { ukTopLocationsWeathers: UK_WEATHER } });
        });

        it('should fail when the weather cannot be loaded, so Next.js shows the error page', async () => {
            getCurrentWeatherOfLocationsMock.mockRejectedValue(new Error('OpenWeatherMap is down'));

            await expect(loadProps()).rejects.toThrow('OpenWeatherMap is down');
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<UkWeather ukTopLocationsWeathers={UK_WEATHER} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });

        it('should describe the page to search engines', () => {
            renderPage(<UkWeather ukTopLocationsWeathers={UK_WEATHER} />);

            expect(getMetaContent('description')).toContain(
                'Displaying weather in UK Weather, England weather, Scotland weather, Wales weather, Northern Ireland weather',
            );
            expect(getMetaContent('keywords')).toContain('UK Weather, England weather');
        });

        it('should show the heading and the weather of every location', () => {
            const { getByText } = renderPage(<UkWeather ukTopLocationsWeathers={UK_WEATHER} />);

            expect(getByText('Top UK forecasts')).toBeInTheDocument();
            expect(getByText('London')).toBeInTheDocument();
            expect(getByText('10°C')).toBeInTheDocument();
            expect(getByText('Feels like : 9°C')).toBeInTheDocument();
            expect(getByText('broken clouds')).toBeInTheDocument();
            expect(getByText('Leeds')).toBeInTheDocument();
            expect(getByText('light rain')).toBeInTheDocument();
        });

        it('should link every location to its weather page', () => {
            const { getAllByText } = renderPage(<UkWeather ukTopLocationsWeathers={UK_WEATHER} />);

            expect(getAllByText('View Weather').map((link) => link.closest('a')?.getAttribute('href'))).toEqual([
                '/weather/London, GB',
                '/weather/Leeds, GB',
            ]);
        });

        it('should show the picture of the location and the icon of the weather', () => {
            const { getByAltText, getAllByAltText } = renderPage(<UkWeather ukTopLocationsWeathers={UK_WEATHER} />);

            expect(getByAltText('London, GB')).toHaveAttribute('src', '/images/london.jpg');
            expect(getAllByAltText('weather icon').map((icon) => icon.getAttribute('src'))).toEqual([
                'https://openweathermap.org/img/wn/04d@4x.png',
                'https://openweathermap.org/img/wn/10d@4x.png',
            ]);
        });

        it('should only show the heading when there is no weather to show', () => {
            const { getByText, queryByText } = renderPage(<UkWeather ukTopLocationsWeathers={undefined as any} />);

            expect(getByText('Top UK forecasts')).toBeInTheDocument();
            expect(queryByText('View Weather')).not.toBeInTheDocument();
        });
    });
});
