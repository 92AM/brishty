import React from 'react';
import userEvent from '@testing-library/user-event';
import IndexPage from '../../pages/index';
import { getCurrentWeatherOfLocations } from '../../services/WeatherDetailsService';
import { getWorldNews } from '../../services/WorldNewsService';
import { validateAndExecuteSearch } from '../../services/SearchService';
import { MapLoader } from '../../components/MapLoader';
import {
    EUROPEAN_TOP_SEARCH_LOCATIONS,
    REST_OF_WORLD_TOP_SEARCH_LOCATIONS,
    UK_TOP_SEARCH_LOCATIONS,
} from '../../utility/StaticLocationsFactory';
import { HOME_PAGE_STATIC_MAP_PROPS } from '../../utility/StaticMapPropsFactory';
import { LONDON_CURRENT_WEATHER, PARIS_CURRENT_WEATHER, TOKYO_CURRENT_WEATHER, WORLD_NEWS } from './fixtures';
import { getLastProps, renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../components/GoogleAdComponent', () => jest.requireActual('./helpers').googleAdComponentMock);
jest.mock('../../components/MapLoader', () => jest.requireActual('./helpers').mapLoaderMock);
jest.mock('../../services/WeatherDetailsService');
jest.mock('../../services/WorldNewsService');
jest.mock('../../services/SearchService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getCurrentWeatherOfLocationsMock = getCurrentWeatherOfLocations as jest.Mock;
const getWorldNewsMock = getWorldNews as jest.Mock;
const validateAndExecuteSearchMock = validateAndExecuteSearch as jest.Mock;
const mapLoaderMock = MapLoader as unknown as jest.Mock;

const UK_WEATHER = [LONDON_CURRENT_WEATHER];
const EUROPE_WEATHER = [PARIS_CURRENT_WEATHER];
const WORLD_WEATHER = [TOKYO_CURRENT_WEATHER];

const pageProps = {
    ukTopLocationsWeathers: UK_WEATHER,
    europeTopLocationsWeathers: EUROPE_WEATHER,
    worldTopLocationWeathers: WORLD_WEATHER,
    worldNews: WORLD_NEWS,
};

describe('Index page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete (window as any).PAGE_MODEL;
    });

    describe('getInitialProps', () => {
        beforeEach(() => {
            getCurrentWeatherOfLocationsMock.mockImplementation(async (locations: string[]) => {
                if (locations === UK_TOP_SEARCH_LOCATIONS) return UK_WEATHER;
                if (locations === EUROPEAN_TOP_SEARCH_LOCATIONS) return EUROPE_WEATHER;
                if (locations === REST_OF_WORLD_TOP_SEARCH_LOCATIONS) return WORLD_WEATHER;
                throw new Error(`unexpected locations ${locations}`);
            });
            getWorldNewsMock.mockResolvedValue(WORLD_NEWS);
        });

        it('should load the weather of the top UK, European and rest of the world locations and the world news', async () => {
            const props = await IndexPage.getInitialProps();

            expect(props).toEqual({
                ukTopLocationsWeathers: UK_WEATHER,
                europeTopLocationsWeathers: EUROPE_WEATHER,
                worldTopLocationWeathers: WORLD_WEATHER,
                worldNews: WORLD_NEWS,
            });
            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledTimes(3);
            expect(getWorldNewsMock).toHaveBeenCalledTimes(1);
        });

        it('should return notFound when the weather of a region cannot be loaded', async () => {
            getCurrentWeatherOfLocationsMock.mockRejectedValue(new Error('OpenWeatherMap is down'));

            const props = await IndexPage.getInitialProps();

            expect(props).toEqual({ notFound: true });
        });

        it('should return notFound when the world news cannot be loaded', async () => {
            getWorldNewsMock.mockRejectedValue(new Error('NY Times is down'));

            const props = await IndexPage.getInitialProps();

            expect(props).toEqual({ notFound: true });
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal and an advert', () => {
            const { getByTestId } = renderPage(<IndexPage {...pageProps} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
            expect(getByTestId('google-ad')).toBeInTheDocument();
        });

        it('should invite the user to search for a location', () => {
            const { getByText, getByPlaceholderText } = renderPage(<IndexPage {...pageProps} />);

            expect(getByText('Search for your favourite location!')).toBeInTheDocument();
            expect(getByPlaceholderText('City name')).toBeInTheDocument();
        });

        it('should search for the location the user types in', () => {
            const { getByPlaceholderText, getByRole } = renderPage(<IndexPage {...pageProps} />);

            userEvent.type(getByPlaceholderText('City name'), 'Leeds');
            userEvent.click(getByRole('button', { name: 'Search' }));

            expect(validateAndExecuteSearchMock).toHaveBeenCalledTimes(1);
            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('Leeds');
        });

        it('should show the world weather map', () => {
            const { getByText, getByTestId } = renderPage(<IndexPage {...pageProps} />);

            expect(getByText('World Weather Map')).toBeInTheDocument();
            expect(getByTestId('map-loader')).toBeInTheDocument();
            expect(getLastProps(mapLoaderMock)).toEqual({
                mapProps: HOME_PAGE_STATIC_MAP_PROPS,
                mainLocationForMap: {
                    coordinate: { latitude: '51.5074', longitude: '-0.1278' },
                    locationName: '',
                    temperature: '',
                },
            });
        });

        it('should show the top forecasts of each region with a link to the weather of each location', () => {
            const { getByText, getAllByText } = renderPage(<IndexPage {...pageProps} />);

            expect(getByText('Top UK forecasts')).toBeInTheDocument();
            expect(getByText('Top Europe forecasts')).toBeInTheDocument();
            expect(getByText('Rest of the World forecasts')).toBeInTheDocument();
            expect(getByText('London')).toBeInTheDocument();
            expect(getByText('Paris')).toBeInTheDocument();
            expect(getByText('Tokyo')).toBeInTheDocument();
            expect(getAllByText('View Weather').map((link) => link.closest('a')?.getAttribute('href'))).toEqual([
                '/weather/London, GB',
                '/weather/Paris, FR',
                '/weather/Tokyo, JP',
            ]);
            expect(getAllByText('View More')).toHaveLength(3);
        });

        it('should show the world news', () => {
            const { getByText } = renderPage(<IndexPage {...pageProps} />);

            expect(getByText('World News')).toBeInTheDocument();
            WORLD_NEWS.forEach((news) => expect(getByText(news.title)).toBeInTheDocument());
        });

        it('should keep the page model for the page, in the browser', () => {
            renderPage(<IndexPage {...pageProps} />);

            expect((window as any).PAGE_MODEL).toEqual([UK_WEATHER, EUROPE_WEATHER, WORLD_WEATHER, WORLD_NEWS]);
        });

        it('should still show the search and the map when the data could not be loaded', () => {
            // This is what getInitialProps hands to the page when something failed: Next.js only treats notFound
            // as a 404 in getStaticProps and getServerSideProps, so the page renders without any data.
            const { getByText, queryByText, getByTestId } = renderPage(<IndexPage {...({ notFound: true } as any)} />);

            expect(getByText('Search for your favourite location!')).toBeInTheDocument();
            expect(getByTestId('map-loader')).toBeInTheDocument();
            expect(queryByText('Top UK forecasts')).not.toBeInTheDocument();
            expect(queryByText('Top Europe forecasts')).not.toBeInTheDocument();
            expect(queryByText('Rest of the World forecasts')).not.toBeInTheDocument();
            expect(queryByText('World News')).not.toBeInTheDocument();
        });
    });
});
