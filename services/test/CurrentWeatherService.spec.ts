import { getCurrentWeatherAt } from '../CurrentWeatherService';
import { openMeteoCurrentWeatherClient } from '../../apis/OpenMeteoWeatherDetailsClient';

jest.mock('../../apis/OpenMeteoWeatherDetailsClient');

const clientMock = openMeteoCurrentWeatherClient as jest.Mock;

describe('getCurrentWeatherAt', () => {
    it('should give the current weather of a place, with the high and low of the day', async () => {
        clientMock.mockResolvedValue({
            current: { temperature_2m: 7.2, apparent_temperature: 4.1, weather_code: 3, is_day: 1 },
            daily: { temperature_2m_max: [7.4], temperature_2m_min: [4] },
        });

        const result = await getCurrentWeatherAt('51.5', '-0.1');

        expect(clientMock).toHaveBeenCalledWith('51.5', '-0.1');
        expect(result).toEqual({
            temperature: 7.2,
            feelsLike: 4.1,
            maxTemp: 7.4,
            minTemp: 4,
            weather: { main: 'Clouds', description: 'overcast', icon: '04d' },
        });
    });

    it('should fail with the reason Open-Meteo gives', async () => {
        clientMock.mockResolvedValue({ error: true, reason: 'Daily API request limit exceeded' });

        await expect(getCurrentWeatherAt('51.5', '-0.1')).rejects.toThrow('Daily API request limit exceeded');
    });
});
