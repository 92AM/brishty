import { NextApiRequest, NextApiResponse } from 'next';
import defaultHandler, { handler } from '../../../pages/api/weather';
import {
    getWeatherDetailsByGeoLocation,
    getWeatherDetailsByLocationName,
} from '../../../services/WeatherDetailsService';
import { LONDON_WEATHER_DETAILS } from '../fixtures';

jest.mock('../../../services/WeatherDetailsService');

const getWeatherDetailsByLocationNameMock = getWeatherDetailsByLocationName as jest.Mock;
const getWeatherDetailsByGeoLocationMock = getWeatherDetailsByGeoLocation as jest.Mock;

const callHandler = async (query: Record<string, string | string[]>) => {
    const res = { status: jest.fn(), json: jest.fn() };
    res.status.mockReturnValue(res);
    await handler({ query } as unknown as NextApiRequest, res as unknown as NextApiResponse);
    return res;
};

describe('Weather API route', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should use the handler as the default export', () => {
        expect(defaultHandler).toBe(handler);
    });

    describe('when a location name is given', () => {
        it('should respond with the weather of the location', async () => {
            getWeatherDetailsByLocationNameMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            const res = await callHandler({ location: 'London' });

            expect(getWeatherDetailsByLocationNameMock).toHaveBeenCalledWith('London');
            expect(getWeatherDetailsByGeoLocationMock).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(LONDON_WEATHER_DETAILS);
        });
    });

    describe('when a location name and coordinates are given', () => {
        it('should respond with the weather at the coordinates', async () => {
            getWeatherDetailsByGeoLocationMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            const res = await callHandler({
                location: 'London',
                latitude: '51.5085',
                longitude: '-0.1257',
                countrycode: 'GB',
            });

            expect(getWeatherDetailsByGeoLocationMock).toHaveBeenCalledWith('London', '51.5085', '-0.1257', 'GB');
            expect(getWeatherDetailsByLocationNameMock).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(LONDON_WEATHER_DETAILS);
        });

        it('should not need a country code', async () => {
            getWeatherDetailsByGeoLocationMock.mockResolvedValue(LONDON_WEATHER_DETAILS);

            const res = await callHandler({ location: 'London', latitude: '51.5085', longitude: '-0.1257' });

            expect(getWeatherDetailsByGeoLocationMock).toHaveBeenCalledWith('London', '51.5085', '-0.1257', undefined);
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    describe('when the request is not valid', () => {
        it('should respond with an error when there is no location', async () => {
            const res = await callHandler({});

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                statusCode: 500,
                message: 'Please supply a valid location parameter.',
            });
            expect(getWeatherDetailsByLocationNameMock).not.toHaveBeenCalled();
            expect(getWeatherDetailsByGeoLocationMock).not.toHaveBeenCalled();
        });

        it('should respond with an error when only coordinates are given', async () => {
            const res = await callHandler({ latitude: '51.5085', longitude: '-0.1257' });

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                statusCode: 500,
                message: 'Please supply a valid location parameter.',
            });
        });

        it.each([
            ['latitude', { latitude: '51.5085' }],
            ['longitude', { longitude: '-0.1257' }],
        ])('should respond with an error when only the %s is given', async (_name, coordinate) => {
            const res = await callHandler({ location: 'London', ...coordinate });

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                statusCode: 500,
                message: 'Must supply both latitude and longitude.',
            });
            expect(getWeatherDetailsByLocationNameMock).not.toHaveBeenCalled();
            expect(getWeatherDetailsByGeoLocationMock).not.toHaveBeenCalled();
        });

        // BUG: a location with only a country code matches neither lookup, so the route answers 200 with no body.
        // It should answer with an error (or look the location up by name). Un-skip once it does.
        // eslint-disable-next-line jest/no-disabled-tests -- known bug, see the comment above
        it.skip('should not answer 200 with nothing when only a country code is given with the location', async () => {
            const res = await callHandler({ location: 'London', countrycode: 'GB' });

            expect(res.json).not.toHaveBeenCalledWith(undefined);
        });
    });

    describe('when the weather cannot be loaded', () => {
        it('should respond with the message of the error', async () => {
            getWeatherDetailsByLocationNameMock.mockRejectedValue(new Error('city not found'));

            const res = await callHandler({ location: 'Atlantis' });

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'city not found' });
        });

        it('should respond with the message of the error when looking up by coordinates', async () => {
            getWeatherDetailsByGeoLocationMock.mockRejectedValue(new Error('coordinates out of range'));

            const res = await callHandler({ location: 'Atlantis', latitude: '0', longitude: '0' });

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'coordinates out of range' });
        });

        it('should respond with a general message when what was thrown is not an error', async () => {
            getWeatherDetailsByLocationNameMock.mockRejectedValue('something broke');

            const res = await callHandler({ location: 'Atlantis' });

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'Failed to load, error occurred!' });
        });
    });
});
