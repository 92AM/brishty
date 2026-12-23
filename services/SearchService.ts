import { getWindow } from './BrowserService';
import { Celsius } from '../interfaces';
import { fireGoogleAnalyticsEvent } from '../utility/BrishtyUtility';
import {
    GA_EVENT_NAVIGATED_EXECUTED_EXPANDED_MAP_SEARCH_ID,
    GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_GEO_COORDINATES_ID,
    GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_LOCATION_NAME_ID,
} from '../utility/constants';

const searchWeatherByLocationName: (input: string) => void = (input: string) => {
    const windowLocation = getWindow().location;
    const url = '/weather/' + input;
    windowLocation.assign(url);
    fireGoogleAnalyticsEvent({
        action: 'searched-weather-using-location-name',
        category: 'navigated',
        label: `Navigated to : ${url}`,
        value: GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_LOCATION_NAME_ID,
    });
};

export const validateAndExecuteSearch: (input: any) => void = (input: any) => {
    try {
        if (!input) {
            throw new Error('Please insert a valid city name and search again.');
        } else {
            searchWeatherByLocationName(input);
        }
    } catch (err) {
        alert(err);
    }
};

export const searchWeatherByGeoLocation: (
    locationName: string,
    latitude: string,
    longitude: string,
    countryCode: string,
) => void = (locationName: string, latitude: string, longitude: string, countryCode: string) => {
    const windowLocation = getWindow().location;
    const url = '/weather/' + locationName + '/' + latitude + '/' + longitude + '/' + countryCode;
    windowLocation.assign(url);
    fireGoogleAnalyticsEvent({
        action: 'searched-weather-using-geo-coordinates',
        category: 'navigated',
        label: `Navigated to : ${url}`,
        value: GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_GEO_COORDINATES_ID,
    });
};

export const executeExpandedMapSearch: (
    locationName: string | undefined,
    latitude: string | undefined,
    longitude: string | undefined,
    temperature: Celsius | undefined,
    countryCode: string | undefined,
    shouldLoadDetailsPageWeather: string | undefined,
) => void = (
    locationName: string | undefined,
    latitude: string | undefined,
    longitude: string | undefined,
    temperature: Celsius | undefined,
    countryCode: string | undefined,
    shouldLoadDetailsPageWeather: string | undefined,
) => {
    const windowLocation = getWindow().location;
    // The temperature in the address is a number in Celsius, e.g. /weather/map/London/51.5/-0.1/12/GB/true. The map page
    // also still understands the older addresses that had "12°" there.
    const url =
        '/weather/map/' +
        locationName +
        '/' +
        latitude +
        '/' +
        longitude +
        '/' +
        (temperature ?? 'unknown') +
        '/' +
        countryCode +
        '/' +
        shouldLoadDetailsPageWeather;
    windowLocation.assign(url);
    fireGoogleAnalyticsEvent({
        action: 'executed-expanded-map-search',
        category: 'navigated',
        label: `Navigated to : ${url}`,
        value: GA_EVENT_NAVIGATED_EXECUTED_EXPANDED_MAP_SEARCH_ID,
    });
};
