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
        temperature: '',
    };
    return (
        <div className="pb-8">
            <div className="pb-4">
                <div className="text-black p-2 pt-10 text-3xl text-center">World Weather Map</div>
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
            <div className={'pb-8'}></div>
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

IndexPage.getInitialProps = async () => {
    // Each region is loaded on its own, so one that fails (e.g. a rate limit) does not hide the others.
    const [uk, europe, world] = await Promise.allSettled([
        getCurrentWeatherOfLocations(UK_TOP_SEARCH_LOCATIONS),
        getCurrentWeatherOfLocations(EUROPEAN_TOP_SEARCH_LOCATIONS),
        getCurrentWeatherOfLocations(REST_OF_WORLD_TOP_SEARCH_LOCATIONS),
    ]);
    const valueOf = (result: PromiseSettledResult<LocationCurrentWeather[]>) =>
        result.status === 'fulfilled' ? result.value : undefined;

    if ([uk, europe, world].every((result) => result.status === 'rejected')) {
        return {
            notFound: true,
        };
    }
    return {
        ukTopLocationsWeathers: valueOf(uk),
        europeTopLocationsWeathers: valueOf(europe),
        worldTopLocationWeathers: valueOf(world),
    };
};

export default IndexPage;
