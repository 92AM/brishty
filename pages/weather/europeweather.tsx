import React from 'react';
import { GetServerSideProps } from 'next';
import { LocationCurrentWeather } from '../../interfaces';
import PageContentWrapper from '../../components/PageContentWrapper';
import TopLocationsWeatherPreviews from '../../components/TopLocationsWeatherPreviews';
import Layout from '../../components/Layout';
import { getCurrentWeatherOfLocations } from '../../services/WeatherDetailsService';
import { MORE_EUROPEAN_TOP_SEARCH_LOCATIONS } from '../../utility/StaticLocationsFactory';
import { CookieModalLoader } from '../../components/CookieModalLoader';

type EuropeWeatherProps = {
    europeTopLocationsWeathers: LocationCurrentWeather[];
};

const EuropeWeather = ({ europeTopLocationsWeathers }: EuropeWeatherProps) => {
    const searchTerms = 'Europe Weather, european weather';
    return (
        <Layout title="Brishty - search for weather" searchTerm={searchTerms}>
            <PageContentWrapper classNameCustomAttributes={'px-4 pt-24 pb-20 min-h-screen'}>
                <span className="block pt-3 text-center text-2xl text-ink">Top Europe forecasts</span>
                {europeTopLocationsWeathers && <TopLocationsWeatherPreviews items={europeTopLocationsWeathers} />}
            </PageContentWrapper>
            <CookieModalLoader />
        </Layout>
    );
};

// Server only: the OpenWeather key is not sent to the browser.
export const getServerSideProps: GetServerSideProps<EuropeWeatherProps> = async () => ({
    props: {
        europeTopLocationsWeathers: await getCurrentWeatherOfLocations(MORE_EUROPEAN_TOP_SEARCH_LOCATIONS),
    },
});

export default EuropeWeather;
