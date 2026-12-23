import {
    getCurrentWeatherOfLocations,
    getWeatherDetailsByGeoLocation,
    getWeatherDetailsByLocationName,
    mapToCoordinate,
} from '../WeatherDetailsService';
import { Coordinate } from '../../interfaces';
import {
    NEARBY_LOCATIONS_PARSED_MOCK,
    OPEN_METEO_RESPONSE_MOCK,
    WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK,
    WEATHER_OF_A_LOCATION_CLIENT_RESPONSE_MOCK,
} from '../../test-support/Stubs';
import { openWeatherMapLocationDetailsClient } from '../../apis/OpenWeatherMapLocationDetailsClient';
import { openMeteoWeatherDetailsClient } from '../../apis/OpenMeteoWeatherDetailsClient';
import { getNearbyLocations, removeSourceLocationFromNearbyLocation } from '../NearbyLocationsService';

jest.mock('../../apis/OpenWeatherMapLocationDetailsClient');
jest.mock('../../apis/OpenMeteoWeatherDetailsClient');
jest.mock('../NearbyLocationsService');

const openWeatherMapLocationDetailsClientMock = openWeatherMapLocationDetailsClient as jest.Mock;
const openMeteoWeatherDetailsClientMock = openMeteoWeatherDetailsClient as jest.Mock;
const getNearbyLocationsMock = getNearbyLocations as jest.Mock;
const removeSourceLocationFromNearbyLocationMock = removeSourceLocationFromNearbyLocation as jest.Mock;

const nearbyLocationsExcludingSourceMock = NEARBY_LOCATIONS_PARSED_MOCK.splice(1, 1);

describe('WeatherDetailsService', () => {
    it('should map to coordinate', async () => {
        const expectedCoordinates = {
            latitude: '51.50848',
            longitude: '-0.12493',
        } as Coordinate;

        const result = mapToCoordinate({ lat: '51.50848', lon: '-0.12493' });

        expect(result).toEqual(expectedCoordinates);
    });

    it('should get current weather of locations', async () => {
        openWeatherMapLocationDetailsClientMock.mockResolvedValue(WEATHER_OF_A_LOCATION_CLIENT_RESPONSE_MOCK);

        const result = await getCurrentWeatherOfLocations(['London']);

        expect(result).toEqual([WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK]);
    });

    it('should get full weather details by location', async () => {
        openWeatherMapLocationDetailsClientMock.mockResolvedValue(WEATHER_OF_A_LOCATION_CLIENT_RESPONSE_MOCK);
        openMeteoWeatherDetailsClientMock.mockResolvedValue(OPEN_METEO_RESPONSE_MOCK);
        getNearbyLocationsMock.mockResolvedValue(NEARBY_LOCATIONS_PARSED_MOCK);
        removeSourceLocationFromNearbyLocationMock.mockReturnValue(nearbyLocationsExcludingSourceMock);

        const result = await getWeatherDetailsByLocationName('London');

        expect(openMeteoWeatherDetailsClientMock).toHaveBeenCalledWith(51.5085, -0.1257);
        expect(result).toMatchObject({
            locationName: 'London',
            latitude: 51.5,
            longitude: -0.12,
            timezone: 'Europe/London',
            countryCode: 'GB',
            nearbyLocations: nearbyLocationsExcludingSourceMock,
        });
        expect(result.current.currentTemp).toBe('12°');
        expect(result.hourly).toHaveLength(3);
        expect(result.daily).toHaveLength(2);
    });

    it('should get full weather details by geo location', async () => {
        openMeteoWeatherDetailsClientMock.mockResolvedValue(OPEN_METEO_RESPONSE_MOCK);
        getNearbyLocationsMock.mockResolvedValue(NEARBY_LOCATIONS_PARSED_MOCK);
        removeSourceLocationFromNearbyLocationMock.mockReturnValue(nearbyLocationsExcludingSourceMock);

        const result = await getWeatherDetailsByGeoLocation('London', '51.5085', '-0.1257', 'GB');

        expect(openMeteoWeatherDetailsClientMock).toHaveBeenCalledWith('51.5085', '-0.1257');
        expect(result).toMatchObject({ locationName: 'London', countryCode: 'GB', timezone: 'Europe/London' });
        expect(result.daily).toHaveLength(2);
    });
});
