import { fetchResponseFromClientOrCache } from '../services/CacheService';

const CURRENT = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'cloud_cover',
    'pressure_msl',
    'wind_speed_10m',
    'wind_direction_10m',
    'weather_code',
    'is_day',
    'visibility',
];
const HOURLY = ['temperature_2m', 'precipitation_probability', 'weather_code', 'is_day'];
const DAILY = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'apparent_temperature_max',
    'apparent_temperature_min',
    'sunrise',
    'sunset',
    'uv_index_max',
    'precipitation_probability_max',
    'wind_speed_10m_max',
    'wind_direction_10m_dominant',
    'cloud_cover_mean',
    'pressure_msl_mean',
    'relative_humidity_2m_mean',
];

// Free, keyless API: https://open-meteo.com/en/docs
export const openMeteoWeatherDetailsClient = async (
    latitude: string | string[] | undefined,
    longitude: string | string[] | undefined,
): Promise<any> => {
    // 3 minutes
    const cacheExpiryInMillisecond = 180000;

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=${CURRENT.join(',')}&hourly=${HOURLY.join(',')}&daily=${DAILY.join(',')}` +
        `&timezone=auto&timeformat=unixtime&forecast_days=7&forecast_hours=48`;

    return await fetchResponseFromClientOrCache(url, cacheExpiryInMillisecond);
};

// Only what a pop-up on the map shows, so that it is quick to ask for from the browser.
export const openMeteoCurrentWeatherClient = async (latitude: string, longitude: string): Promise<any> => {
    // 10 minutes
    const cacheExpiryInMillisecond = 600000;

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        '&current=temperature_2m,apparent_temperature,weather_code,is_day' +
        '&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1';

    return await fetchResponseFromClientOrCache(url, cacheExpiryInMillisecond);
};
