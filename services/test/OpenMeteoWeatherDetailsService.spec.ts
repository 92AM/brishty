import {
    mapToCurrentWeatherOpenMeteo,
    mapToDailyWeatherOpenMeteo,
    mapToHourlyWeatherOpenMeteo,
    mapWeatherCodeToWeather,
} from '../OpenMeteoWeatherDetailsService';
import { OPEN_METEO_NOW as NOW, OPEN_METEO_RESPONSE_MOCK } from '../../test-support/Stubs';

describe('OpenMeteoWeatherDetailsService', () => {
    describe('mapWeatherCodeToWeather', () => {
        it.each([
            [0, 1, 'Clear', 'clear sky', '01d'],
            [0, 0, 'Clear', 'clear sky', '01n'],
            [2, 1, 'Clouds', 'partly cloudy', '03d'],
            [3, 0, 'Clouds', 'overcast', '04n'],
            [45, 1, 'Fog', 'fog', '50d'],
            [53, 1, 'Drizzle', 'moderate drizzle', '09d'],
            [63, 1, 'Rain', 'moderate rain', '10d'],
            [81, 0, 'Rain', 'rain showers', '09n'],
            [73, 1, 'Snow', 'moderate snow', '13d'],
            [95, 0, 'Thunderstorm', 'thunderstorm', '11n'],
        ])('maps WMO code %i (is_day=%i) to %s', (code, isDay, main, description, icon) => {
            expect(mapWeatherCodeToWeather(code, isDay)).toEqual({ main, description, icon });
        });

        it('falls back to a safe default for unknown codes', () => {
            expect(mapWeatherCodeToWeather(1234, 1)).toEqual({ main: 'Clouds', description: 'unknown', icon: '04d' });
        });
    });

    describe('mapToCurrentWeatherOpenMeteo', () => {
        it('maps into the shape the UI already consumes', () => {
            expect(mapToCurrentWeatherOpenMeteo(OPEN_METEO_RESPONSE_MOCK)).toEqual({
                currentTemp: 11.6,
                maxTemp: 12.4,
                minTemp: 6.2,
                weather: { main: 'Rain', description: 'light rain', icon: '10n' },
                dateTime: NOW,
                sunrise: 1700030000,
                sunset: 1700060000,
                feelsLike: 9.4,
                pressure: 1012.3,
                humidity: 81,
                uvIndex: 1.5,
                visibility: 9000,
                windSpeed: 4.2,
                windDegree: 230,
                cloudiness: 75,
            });
        });
    });

    describe('mapToHourlyWeatherOpenMeteo', () => {
        it('starts from the current hour, with precipitation as a 0-1 fraction', () => {
            const result = mapToHourlyWeatherOpenMeteo(OPEN_METEO_RESPONSE_MOCK);

            expect(result.map((h) => h.dateTime)).toEqual([NOW + 1800, NOW + 5400, NOW + 9000]);
            expect(result[0]).toEqual({
                dateTime: NOW + 1800,
                temperature: 10.4,
                weather: { main: 'Clouds', description: 'partly cloudy', icon: '03n' },
                probabilityOfPrecipitation: 0.2,
            });
        });
    });

    describe('mapToDailyWeatherOpenMeteo', () => {
        it('maps each day with its exact Celsius temperatures and a 0-1 precipitation fraction', () => {
            const result = mapToDailyWeatherOpenMeteo(OPEN_METEO_RESPONSE_MOCK);

            expect(result).toHaveLength(2);
            expect(result[0]).toMatchObject({
                dateTime: 1700000000,
                sunrise: 1700030000,
                sunset: 1700060000,
                temperature: { min: 6.2, max: 12.4 },
                feelsLike: { day: 10.2, night: 4.1 },
                weather: { main: 'Rain', description: 'moderate rain', icon: '10d' },
                probabilityOfPrecipitation: 0.55,
                uvIndex: 1.5,
                windSpeed: 8.1,
                windDegree: 200,
                cloudiness: 90,
                pressure: 1010.4,
                humidity: 85,
            });
        });
    });

    describe('a temperature that Open-Meteo leaves out', () => {
        const withMissingTemperatures = {
            ...OPEN_METEO_RESPONSE_MOCK,
            current: { ...OPEN_METEO_RESPONSE_MOCK.current, temperature_2m: null, apparent_temperature: undefined },
            hourly: { ...OPEN_METEO_RESPONSE_MOCK.hourly, temperature_2m: [8, 9, null, 11.5, 12] },
            daily: {
                ...OPEN_METEO_RESPONSE_MOCK.daily,
                temperature_2m_max: [null, 13.5],
                apparent_temperature_min: ['', 5.5],
            },
        };

        it('should be null, and not NaN', () => {
            const current = mapToCurrentWeatherOpenMeteo(withMissingTemperatures);
            const [firstHour] = mapToHourlyWeatherOpenMeteo(withMissingTemperatures);
            const [firstDay] = mapToDailyWeatherOpenMeteo(withMissingTemperatures);

            expect(current.currentTemp).toBeNull();
            expect(current.feelsLike).toBeNull();
            expect(current.maxTemp).toBeNull();
            expect(current.minTemp).toEqual(6.2);
            expect(firstHour.temperature).toBeNull();
            expect(firstDay.temperature).toMatchObject({ max: null, day: null, min: 6.2 });
            expect(firstDay.feelsLike).toMatchObject({ day: 10.2, night: null });
        });

        it('should still be something Next.js can send to the browser as JSON', () => {
            const weather = {
                current: mapToCurrentWeatherOpenMeteo(withMissingTemperatures),
                hourly: mapToHourlyWeatherOpenMeteo(withMissingTemperatures),
                daily: mapToDailyWeatherOpenMeteo(withMissingTemperatures),
            };

            expect(JSON.parse(JSON.stringify(weather))).toEqual(weather);
        });
    });
});
