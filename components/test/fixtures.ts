import moment from 'moment';
import {
    Daily,
    Hour,
    LocationCurrentWeather,
    MainLocationForMap,
    MapProps,
    NearbyLocation,
    NearbyLocationForMap,
    News,
    WeatherDetails,
} from '../../interfaces';
import {
    NEARBY_LOCATIONS_PARSED_MOCK,
    WEATHER_DETAILS_BY_LOCATION_NAME_PARSED_MOCK,
    WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK,
    WORLD_NEWS_PARSED_MOCK,
} from '../../test-support/Stubs';

/*
 * Shared fixtures for the component specs.
 *
 * The parsed stubs keep some numbers as numbers (cloudiness, humidity, ...) while the interfaces say string.
 * React renders both the same way, so we only widen the type here instead of changing the stubs.
 */

export const weatherDetails = WEATHER_DETAILS_BY_LOCATION_NAME_PARSED_MOCK as unknown as WeatherDetails;

export const hourly: Hour[] = weatherDetails.hourly;

export const daily: Daily[] = weatherDetails.daily;

export const nearbyLocations: NearbyLocation[] = NEARBY_LOCATIONS_PARSED_MOCK;

export const locationCurrentWeather = WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK as unknown as LocationCurrentWeather;

export const secondLocationCurrentWeather: LocationCurrentWeather = {
    ...locationCurrentWeather,
    locationName: 'Paris',
    countryCode: 'FR',
    imageLink: '/images/paris.jpg',
    temperature: '14°',
    feelsLike: '12°',
    weather: { main: 'Rain', description: 'light rain', icon: '10d' },
};

export const worldNews: News[] = WORLD_NEWS_PARSED_MOCK as News[];

export const newsWithOnlyRequiredFields: News = {
    title: 'A very short news item',
    publishedDate: 'Mon Mar 13 2023',
    facets: [],
};

export const mainLocationForMap: MainLocationForMap = {
    coordinate: { latitude: '51.5085', longitude: '-0.1257' },
    locationName: 'London',
    temperature: '10°',
    countryCode: 'GB',
};

export const nearbyLocationsForMap: NearbyLocationForMap[] = [
    {
        locationName: 'Charing Cross',
        countryCode: 'GB',
        distance: '0',
        coordinate: { latitude: '51.50848', longitude: '-0.12493' },
    },
    {
        locationName: 'Westminster',
        countryCode: 'GB',
        distance: '1.2',
        coordinate: { latitude: '51.4975', longitude: '-0.1357' },
    },
];

export const mapProps: MapProps = {
    mapnikChecked: true,
    zoomLevel: 10,
    width: '100%',
    height: 400,
    displayMarker: false,
    classNames: 'test-map-class',
    temperatureChecked: false,
    cloudsChecked: false,
    precipitationChecked: false,
    pressureChecked: false,
    windChecked: false,
    displayPositionResetController: false,
    displayDetailedWeatherExpandMapController: false,
    displayBasicMapExpandController: false,
};

/** Formats a unix timestamp the same way the components do, in the machine's local time zone. */
export const formatLocal = (unixSeconds: number | string, format: string): string =>
    moment.unix(Number(unixSeconds)).format(format);
