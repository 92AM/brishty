import { openMeteoCurrentWeatherClient } from '../apis/OpenMeteoWeatherDetailsClient';
import { PlaceWeather } from '../interfaces';
import { mapWeatherCodeToWeather, toCelsius } from './OpenMeteoWeatherDetailsService';

/**
 * The weather at a place right now, for the pop-ups on the map. It runs in the browser: Open-Meteo needs no key, so
 * there is nothing to keep on the server.
 */
export const getCurrentWeatherAt = async (latitude: string, longitude: string): Promise<PlaceWeather> => {
    const response = await openMeteoCurrentWeatherClient(latitude, longitude);
    if (!response.current) {
        throw new Error(`Open-Meteo request failed: ${response.reason}`);
    }

    const { current, daily } = response;
    return {
        temperature: toCelsius(current.temperature_2m),
        feelsLike: toCelsius(current.apparent_temperature),
        maxTemp: toCelsius(daily.temperature_2m_max[0]),
        minTemp: toCelsius(daily.temperature_2m_min[0]),
        weather: mapWeatherCodeToWeather(current.weather_code, current.is_day),
    };
};
