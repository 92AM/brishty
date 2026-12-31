import React from 'react';
import { Coordinate, MainLocationForMap, NearbyLocationForMap, WeatherDetailsProps } from '../interfaces';
import Layout from './Layout';
import PageContentWrapper from './PageContentWrapper';
import BasicCurrentAndHourlyWeather from './BasicCurrentAndHourlyWeather';
import NearbyLocations from './NearbyLocations';
import TodaysWeatherDescription from './TodaysWeatherDescription';
import DetailedCurrentWeather from './DetailedCurrentWeather';
import SevenDayWeather from './SevenDayWeather';
import { MapLoader } from './MapLoader';
import Link from 'next/link';
import { WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS } from '../utility/StaticMapPropsFactory';
import { LeftArrowSvg } from './SvgFactory';
import { CookieModalLoader } from './CookieModalLoader';

const WeatherLocationDetails = ({ weatherDetails }: WeatherDetailsProps) => {
    const mainLocationForMap: MainLocationForMap = {
        coordinate: { latitude: weatherDetails?.latitude, longitude: weatherDetails?.longitude } as Coordinate,
        locationName: weatherDetails.locationName,
        temperature: weatherDetails.current.currentTemp,
        countryCode: weatherDetails.countryCode,
        weather: weatherDetails.current.weather,
        feelsLike: weatherDetails.current.feelsLike,
        maxTemp: weatherDetails.current.maxTemp,
        minTemp: weatherDetails.current.minTemp,
    };

    const nearbyLocationsForMap: NearbyLocationForMap[] = weatherDetails?.nearbyLocations.map((location) => ({
        coordinate: location.coordinate,
        locationName: location.name,
        distance: location.distance,
        countryCode: location.countryCode,
    }));

    return (
        <Layout
            title={`Brishty - ${weatherDetails && weatherDetails.locationName} weather`}
            searchTerm={weatherDetails.locationName}
        >
            <PageContentWrapper>
                <span className={'text-ink-strong hover:underline'}>
                    <Link href={'/'} className={'flex flex-row'}>
                        <span className={'pt-4'}>
                            <LeftArrowSvg className={'h-7 w-7'} viewBox={'0 0 24 24'} />
                        </span>
                        <span className={'pl-2 pt-4 text-xl'}>{`Back to home`}</span>
                    </Link>
                </span>
                {weatherDetails && <BasicCurrentAndHourlyWeather item={weatherDetails} />}
            </PageContentWrapper>
            {mainLocationForMap && (
                <div className={'z-0 relative'}>
                    <MapLoader
                        mainLocationForMap={mainLocationForMap}
                        mapProps={WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS}
                        nearbyLocationsForMap={nearbyLocationsForMap}
                    />
                </div>
            )}
            {weatherDetails?.nearbyLocations && weatherDetails?.nearbyLocations.length != 0 ? (
                <NearbyLocations items={weatherDetails?.nearbyLocations} />
            ) : (
                <div className="bg-gray-800 border border-gray-100 pt-1" />
            )}
            <PageContentWrapper classNameCustomAttributes={'py-8 px-2'}>
                {weatherDetails && <TodaysWeatherDescription item={weatherDetails} />}
            </PageContentWrapper>
            {weatherDetails && <DetailedCurrentWeather item={weatherDetails} />}
            <PageContentWrapper classNameCustomAttributes={'py-8 px-2'}>
                {weatherDetails && <SevenDayWeather item={weatherDetails.daily} timeZone={weatherDetails.timezone} />}
            </PageContentWrapper>
            <CookieModalLoader />
        </Layout>
    );
};

export default WeatherLocationDetails;
