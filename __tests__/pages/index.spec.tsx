import React from 'react';
import { GetServerSidePropsContext } from 'next';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IndexPage, { getServerSideProps } from '../../pages/index';
import { getCurrentWeatherOfLocations } from '../../services/WeatherDetailsService';
import { validateAndExecuteSearch } from '../../services/SearchService';
import { MapLoader } from '../../components/MapLoader';
import {
    EUROPEAN_TOP_SEARCH_LOCATIONS,
    REST_OF_WORLD_TOP_SEARCH_LOCATIONS,
    UK_TOP_SEARCH_LOCATIONS,
} from '../../utility/StaticLocationsFactory';
import { HOME_PAGE_STATIC_MAP_PROPS } from '../../utility/StaticMapPropsFactory';
import { LONDON_CURRENT_WEATHER, PARIS_CURRENT_WEATHER, TOKYO_CURRENT_WEATHER } from './fixtures';
import { getLastProps, renderPage } from './helpers';
import { UnitsContextProvider } from '../../contexts/UnitsContext';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../../utility/constants';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../components/MapLoader', () => jest.requireActual('./helpers').mapLoaderMock);
jest.mock('../../services/WeatherDetailsService');
jest.mock('../../services/SearchService');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const getCurrentWeatherOfLocationsMock = getCurrentWeatherOfLocations as jest.Mock;
const validateAndExecuteSearchMock = validateAndExecuteSearch as jest.Mock;
const mapLoaderMock = MapLoader as unknown as jest.Mock;

const UK_WEATHER = [LONDON_CURRENT_WEATHER];
const EUROPE_WEATHER = [PARIS_CURRENT_WEATHER];
const WORLD_WEATHER = [TOKYO_CURRENT_WEATHER];

const pageProps = {
    ukTopLocationsWeathers: UK_WEATHER,
    europeTopLocationsWeathers: EUROPE_WEATHER,
    worldTopLocationWeathers: WORLD_WEATHER,
};

describe('Index page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete (window as any).PAGE_MODEL;
    });

    describe('getServerSideProps', () => {
        const loadProps = () => getServerSideProps({} as GetServerSidePropsContext);
        let consoleError: jest.SpyInstance;

        beforeEach(() => {
            consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
            getCurrentWeatherOfLocationsMock.mockImplementation(async (locations: string[]) => {
                if (locations === UK_TOP_SEARCH_LOCATIONS) return UK_WEATHER;
                if (locations === EUROPEAN_TOP_SEARCH_LOCATIONS) return EUROPE_WEATHER;
                if (locations === REST_OF_WORLD_TOP_SEARCH_LOCATIONS) return WORLD_WEATHER;
                throw new Error(`unexpected locations ${locations}`);
            });
        });

        afterEach(() => consoleError.mockRestore());

        it('should load the weather on the server only, where the API key is', () => {
            // getInitialProps also runs in the browser when the visitor follows a link, and the key is not there.
            expect((IndexPage as any).getInitialProps).toBeUndefined();
        });

        it('should load the weather of the top UK, European and rest of the world locations', async () => {
            const result = await loadProps();

            expect(result).toStrictEqual({
                props: {
                    ukTopLocationsWeathers: UK_WEATHER,
                    europeTopLocationsWeathers: EUROPE_WEATHER,
                    worldTopLocationWeathers: WORLD_WEATHER,
                },
            });
            expect(getCurrentWeatherOfLocationsMock).toHaveBeenCalledTimes(3);
        });

        it('should still show the page, not a 404, when the weather of every region cannot be loaded', async () => {
            getCurrentWeatherOfLocationsMock.mockRejectedValue(new Error('OpenWeatherMap is down'));

            const result = await loadProps();

            expect(result).toStrictEqual({ props: {} });
        });

        it('should leave out a region that cannot be loaded and log why', async () => {
            const failure = new Error('rate limit');
            getCurrentWeatherOfLocationsMock.mockImplementation(async (locations: string[]) => {
                if (locations === UK_TOP_SEARCH_LOCATIONS) return UK_WEATHER;
                if (locations === EUROPEAN_TOP_SEARCH_LOCATIONS) throw failure;
                return WORLD_WEATHER;
            });

            const result = await loadProps();

            // Next.js fails the request on a prop that is undefined, so the key must be absent.
            expect(result).toStrictEqual({
                props: { ukTopLocationsWeathers: UK_WEATHER, worldTopLocationWeathers: WORLD_WEATHER },
            });
            expect(consoleError).toHaveBeenCalledTimes(1);
            expect(consoleError).toHaveBeenCalledWith('Could not load the Europe forecasts for the home page', failure);
        });
    });

    describe('component', () => {
        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<IndexPage {...pageProps} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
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
                },
            });
        });

        it('should space the map and the forecasts with the padding of the sections, not with an empty element', () => {
            const { container } = renderPage(<IndexPage {...pageProps} />);

            const emptySpacers = Array.from(container.querySelectorAll('div')).filter(
                (element) => element.childNodes.length === 0 && /^p[tbxy]?-\d/.test(element.className),
            );

            expect(emptySpacers).toHaveLength(0);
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

        it('should not show any news, this is a weather site', () => {
            const { queryByText } = renderPage(<IndexPage {...pageProps} />);

            expect(queryByText('World News')).not.toBeInTheDocument();
        });

        it('should keep the page model for the page, in the browser', () => {
            renderPage(<IndexPage {...pageProps} />);

            expect((window as any).PAGE_MODEL).toEqual([UK_WEATHER, EUROPE_WEATHER, WORLD_WEATHER]);
        });

        it('should still show the search and the map when the data could not be loaded', () => {
            const { getByText, queryByText, getByTestId } = renderPage(<IndexPage />);

            expect(getByText('Search for your favourite location!')).toBeInTheDocument();
            expect(getByTestId('map-loader')).toBeInTheDocument();
            expect(queryByText('Top UK forecasts')).not.toBeInTheDocument();
            expect(queryByText('Top Europe forecasts')).not.toBeInTheDocument();
            expect(queryByText('Rest of the World forecasts')).not.toBeInTheDocument();
        });
    });

    describe('temperature unit', () => {
        beforeEach(() => {
            window.localStorage.clear();
            jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
        });

        afterEach(() => {
            jest.restoreAllMocks();
            window.localStorage.clear();
        });

        it('should show the top forecasts in Fahrenheit when the visitor chose it, and in Celsius again when they switch back', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');
            render(
                <UnitsContextProvider>
                    <IndexPage {...pageProps} />
                </UnitsContextProvider>,
            );

            // London 10.1°C, Paris 13°C and Tokyo 21°C
            expect(screen.getByText('50°F')).toBeInTheDocument();
            expect(screen.getByText('55°F')).toBeInTheDocument();
            expect(screen.getByText('70°F')).toBeInTheDocument();
            expect(screen.queryByText('10°C')).not.toBeInTheDocument();

            userEvent.click(screen.getByRole('radio', { name: '°C' }));

            expect(screen.getByText('10°C')).toBeInTheDocument();
            expect(screen.getByText('13°C')).toBeInTheDocument();
            expect(screen.getByText('21°C')).toBeInTheDocument();
            expect(screen.queryByText('50°F')).not.toBeInTheDocument();
        });
    });
});
