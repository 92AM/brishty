import { fetchResponseFromClientOrCache } from '../../services/CacheService';
import { OPEN_METEO_RESPONSE_MOCK } from '../../test-support/Stubs';
import { openMeteoWeatherDetailsClient } from '../OpenMeteoWeatherDetailsClient';

jest.mock('../../services/CacheService');

const fetchResponseFromClientOrCacheMock = fetchResponseFromClientOrCache as jest.Mock;

describe('openMeteoWeatherDetailsClient', () => {
    it('should retrieve weather details by coordinates, as unix times, and cache for 3 minutes', async () => {
        fetchResponseFromClientOrCacheMock.mockResolvedValue(OPEN_METEO_RESPONSE_MOCK);

        const result = await openMeteoWeatherDetailsClient('51.5085', '-0.1257');

        expect(result).toEqual(OPEN_METEO_RESPONSE_MOCK);
        const [url, cacheMs] = fetchResponseFromClientOrCacheMock.mock.calls[0];
        expect(cacheMs).toBe(180000);
        expect(url).toContain('https://api.open-meteo.com/v1/forecast?latitude=51.5085&longitude=-0.1257');
        expect(url).toContain('timeformat=unixtime');
        expect(url).toContain('timezone=auto');
        expect(url).toContain('current=temperature_2m');
        expect(url).toContain('daily=weather_code');
    });
});
