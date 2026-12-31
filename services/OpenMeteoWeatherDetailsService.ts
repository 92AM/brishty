/* eslint-disable  @typescript-eslint/explicit-module-boundary-types */

import { Celsius, Current, Daily, Hour, Weather } from '../interfaces';

/**
 * Open-Meteo reports a numeric WMO weather code. The UI was built around OpenWeather's
 * { main, description, icon } so we translate to that shape (icons are the OWM "10d" style codes).
 * https://open-meteo.com/en/docs#weathervariables
 */
const WMO_CODE_TO_WEATHER: Record<number, { main: string; description: string; icon: string }> = {
    0: { main: 'Clear', description: 'clear sky', icon: '01' },
    1: { main: 'Clear', description: 'mainly clear', icon: '02' },
    2: { main: 'Clouds', description: 'partly cloudy', icon: '03' },
    3: { main: 'Clouds', description: 'overcast', icon: '04' },
    45: { main: 'Fog', description: 'fog', icon: '50' },
    48: { main: 'Fog', description: 'depositing rime fog', icon: '50' },
    51: { main: 'Drizzle', description: 'light drizzle', icon: '09' },
    53: { main: 'Drizzle', description: 'moderate drizzle', icon: '09' },
    55: { main: 'Drizzle', description: 'dense drizzle', icon: '09' },
    56: { main: 'Drizzle', description: 'light freezing drizzle', icon: '09' },
    57: { main: 'Drizzle', description: 'dense freezing drizzle', icon: '09' },
    61: { main: 'Rain', description: 'light rain', icon: '10' },
    63: { main: 'Rain', description: 'moderate rain', icon: '10' },
    65: { main: 'Rain', description: 'heavy rain', icon: '10' },
    66: { main: 'Rain', description: 'light freezing rain', icon: '13' },
    67: { main: 'Rain', description: 'heavy freezing rain', icon: '13' },
    71: { main: 'Snow', description: 'light snow', icon: '13' },
    73: { main: 'Snow', description: 'moderate snow', icon: '13' },
    75: { main: 'Snow', description: 'heavy snow', icon: '13' },
    77: { main: 'Snow', description: 'snow grains', icon: '13' },
    80: { main: 'Rain', description: 'light rain showers', icon: '09' },
    81: { main: 'Rain', description: 'rain showers', icon: '09' },
    82: { main: 'Rain', description: 'violent rain showers', icon: '09' },
    85: { main: 'Snow', description: 'light snow showers', icon: '13' },
    86: { main: 'Snow', description: 'heavy snow showers', icon: '13' },
    95: { main: 'Thunderstorm', description: 'thunderstorm', icon: '11' },
    96: { main: 'Thunderstorm', description: 'thunderstorm with slight hail', icon: '11' },
    99: { main: 'Thunderstorm', description: 'thunderstorm with heavy hail', icon: '11' },
};

const UNKNOWN_WEATHER = { main: 'Clouds', description: 'unknown', icon: '04' };

export const mapWeatherCodeToWeather = (weatherCode: number, isDay: number): Weather => {
    const weather = WMO_CODE_TO_WEATHER[weatherCode] ?? UNKNOWN_WEATHER;
    return {
        main: weather.main,
        description: weather.description,
        icon: weather.icon + (isDay ? 'd' : 'n'),
    };
};

// Open-Meteo gives temperatures in Celsius already, they stay numbers (null when one is missing). Rounding and the
// choice of Celsius or Fahrenheit happen when the temperature is shown, see `formatTemperature`.
export const toCelsius = (temperature: unknown): Celsius =>
    typeof temperature === 'number' && Number.isFinite(temperature) ? temperature : null;

// Open-Meteo gives a percentage, the UI multiplies by 100 (OpenWeather style fraction).
const percentageToFraction = (percentage: number | undefined): number => (percentage ?? 0) / 100;

export const mapToCurrentWeatherOpenMeteo = (weatherDetailsJson: any): Current => {
    const { current, daily } = weatherDetailsJson;

    return {
        currentTemp: toCelsius(current.temperature_2m),
        maxTemp: toCelsius(daily.temperature_2m_max[0]),
        minTemp: toCelsius(daily.temperature_2m_min[0]),
        weather: mapWeatherCodeToWeather(current.weather_code, current.is_day),
        dateTime: current.time,
        sunrise: daily.sunrise[0],
        sunset: daily.sunset[0],
        feelsLike: toCelsius(current.apparent_temperature),
        pressure: current.pressure_msl,
        humidity: current.relative_humidity_2m,
        uvIndex: daily.uv_index_max[0],
        visibility: current.visibility,
        windSpeed: current.wind_speed_10m,
        windDegree: current.wind_direction_10m,
        cloudiness: current.cloud_cover,
    } as unknown as Current;
};

const HOURS_TO_RETURN = 48;
const ONE_HOUR_IN_SECONDS = 3600;

export const mapToHourlyWeatherOpenMeteo = (weatherDetailsJson: any): Hour[] => {
    const { hourly, current } = weatherDetailsJson;

    // Open-Meteo returns whole days starting at midnight, so drop the hours already gone.
    const firstIndex = Math.max(
        0,
        hourly.time.findIndex((time: number) => time > current.time - ONE_HOUR_IN_SECONDS),
    );

    return hourly.time.slice(firstIndex, firstIndex + HOURS_TO_RETURN).map((time: number, offset: number) => {
        const index = firstIndex + offset;
        return {
            dateTime: time,
            temperature: toCelsius(hourly.temperature_2m[index]),
            weather: mapWeatherCodeToWeather(hourly.weather_code[index], hourly.is_day[index]),
            probabilityOfPrecipitation: percentageToFraction(hourly.precipitation_probability?.[index]),
        };
    }) as unknown as Hour[];
};

export const mapToDailyWeatherOpenMeteo = (weatherDetailsJson: any): Daily[] => {
    const { daily } = weatherDetailsJson;

    return daily.time.map((time: number, index: number) => {
        const max = toCelsius(daily.temperature_2m_max[index]);
        const min = toCelsius(daily.temperature_2m_min[index]);
        const feelsLikeMax = toCelsius(daily.apparent_temperature_max[index]);
        const feelsLikeMin = toCelsius(daily.apparent_temperature_min[index]);

        return {
            dateTime: time,
            sunrise: daily.sunrise[index],
            sunset: daily.sunset[index],
            // Not provided by Open-Meteo and not displayed anywhere in the UI.
            moonrise: '',
            moonset: '',
            temperature: { min, max, day: max, night: min, evening: min, morning: min },
            feelsLike: { day: feelsLikeMax, night: feelsLikeMin, evening: feelsLikeMin, morning: feelsLikeMin },
            weather: mapWeatherCodeToWeather(daily.weather_code[index], 1),
            probabilityOfPrecipitation: percentageToFraction(daily.precipitation_probability_max?.[index]),
            uvIndex: daily.uv_index_max[index],
            windSpeed: daily.wind_speed_10m_max[index],
            windDegree: daily.wind_direction_10m_dominant[index],
            cloudiness: daily.cloud_cover_mean[index],
            pressure: daily.pressure_msl_mean[index],
            humidity: daily.relative_humidity_2m_mean[index],
        };
    }) as unknown as Daily[];
};
