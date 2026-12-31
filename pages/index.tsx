import { GetServerSideProps } from 'next';
import Layout from '../components/Layout';
import React, { useEffect } from 'react';
import PageContentWrapper from '../components/PageContentWrapper';
import SearchBox from '../components/SearchBox';
import { Coordinate, LocationCurrentWeather, MainLocationForMap } from '../interfaces';
import TopLocationsWeatherPreviewsCarousel from '../components/TopLocationsWeatherPreviewsCarousel';
import { MapLoader } from '../components/MapLoader';
import { setPageModel } from '../services/PageModelService';
import { HOME_PAGE_STATIC_MAP_PROPS } from '../utility/StaticMapPropsFactory';
import {
    EUROPEAN_TOP_SEARCH_LOCATIONS,
    REST_OF_WORLD_TOP_SEARCH_LOCATIONS,
    UK_TOP_SEARCH_LOCATIONS,
} from '../utility/StaticLocationsFactory';
import { getCurrentWeatherOfLocations } from '../services/WeatherDetailsService';
import { CookieModalLoader } from '../components/CookieModalLoader';

// Each region loads on its own, so any of them can be missing when it could not be loaded.
type IndexPageProps = {
    ukTopLocationsWeathers?: LocationCurrentWeather[];
    europeTopLocationsWeathers?: LocationCurrentWeather[];
    worldTopLocationWeathers?: LocationCurrentWeather[];
};

const HomePageWeatherMap = () => {
    const mainLocationForMap: MainLocationForMap = {
        coordinate: { latitude: '51.5074', longitude: '-0.1278' } as Coordinate,
        locationName: '',
    };
    return (
        <div>
            <div className="pb-4">
                <div className="text-heading p-2 pt-10 text-3xl text-center">World Weather Map</div>
            </div>
            <div className={'p-2 z-0 relative'}>
                <MapLoader mapProps={HOME_PAGE_STATIC_MAP_PROPS} mainLocationForMap={mainLocationForMap} />
            </div>
        </div>
    );
};

const IndexPage = ({
    ukTopLocationsWeathers,
    europeTopLocationsWeathers,
    worldTopLocationWeathers,
}: IndexPageProps) => {
    useEffect(() => {
        setPageModel([ukTopLocationsWeathers, europeTopLocationsWeathers, worldTopLocationWeathers]);
    }, []);

    return (
        <Layout title="Brishty - search for weather">
            <SearchBox />
            <PageContentWrapper classNameCustomAttributes={'py-6'}>
                <HomePageWeatherMap />
            </PageContentWrapper>
            <PageContentWrapper classNameCustomAttributes={'py-6'}>
                {ukTopLocationsWeathers && (
                    <TopLocationsWeatherPreviewsCarousel items={ukTopLocationsWeathers} mainLocation={'UK'} />
                )}
                {europeTopLocationsWeathers && (
                    <TopLocationsWeatherPreviewsCarousel items={europeTopLocationsWeathers} mainLocation={'Europe'} />
                )}
                {worldTopLocationWeathers && (
                    <TopLocationsWeatherPreviewsCarousel items={worldTopLocationWeathers} mainLocation={'World'} />
                )}
            </PageContentWrapper>
            <CookieModalLoader />
        </Layout>
    );
};

// Server only, also when the visitor follows a link to this page: the OpenWeather key is not sent to the browser.
export const getServerSideProps: GetServerSideProps<IndexPageProps> = async () => {
    // A region that fails is left out, as Next.js does not accept undefined props.
    const props: IndexPageProps = {};
    const loadRegion = async (region: string, key: keyof IndexPageProps, locations: string[]) => {
        try {
            props[key] = await getCurrentWeatherOfLocations(locations);
        } catch (error) {
            console.error(`Could not load the ${region} forecasts for the home page`, error);
        }
    };

    await Promise.all([
        loadRegion('UK', 'ukTopLocationsWeathers', UK_TOP_SEARCH_LOCATIONS),
        loadRegion('Europe', 'europeTopLocationsWeathers', EUROPEAN_TOP_SEARCH_LOCATIONS),
        loadRegion('World', 'worldTopLocationWeathers', REST_OF_WORLD_TOP_SEARCH_LOCATIONS),
    ]);

    return { props };
};

export default IndexPage;
