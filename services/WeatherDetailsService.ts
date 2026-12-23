/* eslint-disable  @typescript-eslint/explicit-module-boundary-types */

import { openWeatherMapLocationDetailsClient } from '../apis/OpenWeatherMapLocationDetailsClient';
import { Coordinate, LocationCurrentWeather, NearbyLocation, Weather, WeatherDetails } from '../interfaces';
import { convertKelvinToCelsius } from '../utility/BrishtyUtility';
import { NEARBY_LOCATION_RADIUS, NEARBY_LOCATION_TYPE, NEARBY_LOCATIONS_LIMIT } from '../utility/constants';
import { getNearbyLocations, removeSourceLocationFromNearbyLocation } from './NearbyLocationsService';
import {
    mapToCurrentWeatherOpenMeteo,
    mapToDailyWeatherOpenMeteo,
    mapToHourlyWeatherOpenMeteo,
} from './OpenMeteoWeatherDetailsService';
import { openMeteoWeatherDetailsClient } from '../apis/OpenMeteoWeatherDetailsClient';

const mapToWeather = (weather: any): Weather => {
    return {
        main: weather.main,
        description: weather.description,
        icon: weather.icon,
    } as Weather;
};

export const mapToCoordinate = (coordinate: any): Coordinate => {
    return {
        latitude: coordinate.lat,
        longitude: coordinate.lon,
    } as Coordinate;
};

const mapLocationDetailsJsonToLocationCurrentWeather = (locationDetailsJson: any): LocationCurrentWeather => {
    const imageLink = '/images/' + locationDetailsJson.name.toLowerCase().replace(/\s/g, '') + '.jpg';

    return {
        coordinate: mapToCoordinate(locationDetailsJson.coord),
        weather: mapToWeather(locationDetailsJson.weather[0]),
        temperature: convertKelvinToCelsius(locationDetailsJson.main.temp),
        feelsLike: convertKelvinToCelsius(locationDetailsJson.main.feels_like),
        minTemp: convertKelvinToCelsius(locationDetailsJson.main.temp_min),
        maxTemp: convertKelvinToCelsius(locationDetailsJson.main.temp_max),
        locationName: locationDetailsJson.name,
        countryCode: locationDetailsJson.sys.country,
        imageLink: imageLink,
    } as LocationCurrentWeather;
};

const mapWeatherDetailsJsonToWeatherDetailsObject = (
    locationName: string | string[] | undefined,
    weatherDetailsJson: any,
    nearbyLocations: NearbyLocation[],
    countryCode: string | undefined | string[],
): WeatherDetails => {
    const currentWeather = mapToCurrentWeatherOpenMeteo(weatherDetailsJson);
    const hourly = mapToHourlyWeatherOpenMeteo(weatherDetailsJson);
    const daily = mapToDailyWeatherOpenMeteo(weatherDetailsJson);

    return {
        locationName: locationName,
        latitude: weatherDetailsJson.latitude,
        longitude: weatherDetailsJson.longitude,
        timezone: weatherDetailsJson.timezone,
        current: currentWeather,
        hourly: hourly,
        daily: daily,
        nearbyLocations: nearbyLocations,
        countryCode: countryCode,
    } as WeatherDetails;
};

const getLocationCurrentWeather = async (
    locationName: string | string[] | undefined,
): Promise<LocationCurrentWeather> => {
    const locationDetailsAsJson = await openWeatherMapLocationDetailsClient(locationName);
    return mapLocationDetailsJsonToLocationCurrentWeather(locationDetailsAsJson);
};

export const getCurrentWeatherOfLocations = async (locations: string[]): Promise<LocationCurrentWeather[]> => {
    const currentWeatherOfLocations = [];

    for await (const locationName of locations) {
        currentWeatherOfLocations.push(await getLocationCurrentWeather(locationName));
    }

    return currentWeatherOfLocations;
};

export const getWeatherDetailsByLocationName = async (
    locationName: string | string[] | undefined,
): Promise<WeatherDetails> => {
    const searchedLocationCurrentWeather = await getLocationCurrentWeather(locationName);
    const weatherDetailForGivenLocationAsJson = await openMeteoWeatherDetailsClient(
        searchedLocationCurrentWeather.coordinate.latitude,
        searchedLocationCurrentWeather.coordinate.longitude,
    );

    const nearbyLocations = await getNearbyLocations(
        searchedLocationCurrentWeather.coordinate.latitude,
        searchedLocationCurrentWeather.coordinate.longitude,
        NEARBY_LOCATION_RADIUS,
        NEARBY_LOCATIONS_LIMIT,
        searchedLocationCurrentWeather.countryCode,
        NEARBY_LOCATION_TYPE,
    );

    const nearbyLocationsWithSourceRemoved = removeSourceLocationFromNearbyLocation(nearbyLocations, locationName);

    return mapWeatherDetailsJsonToWeatherDetailsObject(
        locationName,
        weatherDetailForGivenLocationAsJson,
        nearbyLocationsWithSourceRemoved,
        searchedLocationCurrentWeather.countryCode,
    );
};

export const getWeatherDetailsByGeoLocation = async (
    locationName: string | string[] | undefined,
    latitude: string | string[] | undefined,
    longitude: string | string[] | undefined,
    countryCode: string | string[] | undefined,
): Promise<WeatherDetails> => {
    const weatherDetailForGivenLocationAsJson = await openMeteoWeatherDetailsClient(latitude, longitude);
    const nearbyLocations = await getNearbyLocations(
        latitude,
        longitude,
        NEARBY_LOCATION_RADIUS,
        NEARBY_LOCATIONS_LIMIT,
        countryCode,
        NEARBY_LOCATION_TYPE,
    );

    const nearbyLocationsWithSourceRemoved = removeSourceLocationFromNearbyLocation(nearbyLocations, locationName);

    return mapWeatherDetailsJsonToWeatherDetailsObject(
        locationName,
        weatherDetailForGivenLocationAsJson,
        nearbyLocationsWithSourceRemoved,
        countryCode,
    );
};
