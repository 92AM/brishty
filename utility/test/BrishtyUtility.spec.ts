import {
    convertKelvinToCelsius,
    fireGoogleAnalyticsEvent,
    getFormattedDateTime,
    parseBooleanStringOrDefault,
    parseSearchedLocationNameOrDefault,
    sanitiseCoordinate,
    windDegreeToText,
} from '../BrishtyUtility';
import * as gtag from '../../lib/gtag';

jest.mock('../../lib/gtag');

const gtagSpy = jest.spyOn(gtag, 'event');

describe('GenericUtilityService', () => {
    it('should convert kelvin to celsius', () => {
        const celsius = convertKelvinToCelsius(293.15);
        expect(celsius).toEqual('20°');
    });

    it('should get formatted date / time', () => {
        const result = getFormattedDateTime('1678536000', 'HH:MM');
        expect(result).toEqual('12:03');
    });

    it('should sanitise coordinate', () => {
        const result = sanitiseCoordinate('51.513333333');
        expect(result).toEqual('+51.513333333');
    });

    it('should fire GA event', () => {
        fireGoogleAnalyticsEvent({ action: 'fake-action', category: 'fake-category', label: 'fake-label', value: 1 });

        expect(gtagSpy).toHaveBeenCalledWith({
            action: 'fake-action',
            category: 'fake-category',
            label: 'fake-label',
            value: 1,
        });
    });

    it.each([
        { locationName: 'London', expectedResult: 'London' },
        { locationName: undefined, expectedResult: '' },
        { locationName: '()":*?London<>{}', expectedResult: 'London' },
        { locationName: 'this " is escaped', expectedResult: 'this  is escaped' },
    ])('should parse searched location', ({ locationName, expectedResult }) => {
        const actualResult = parseSearchedLocationNameOrDefault(locationName);

        expect(actualResult).toEqual(expectedResult);
    });

    it.each([
        { input: 'true', expectedResult: true },
        { input: 'false', expectedResult: false },
        { input: undefined, expectedResult: false },
        { input: 'some-rubbish-string', expectedResult: false },
    ])('should parse boolean string', ({ input, expectedResult }) => {
        const actualResult = parseBooleanStringOrDefault(input);

        expect(actualResult).toEqual(expectedResult);
    });

    // Standard 16-point compass: each point covers 22.5 degrees centred on its heading (north is 348.75 to 11.25).
    it.each([
        { windDegree: 0, expectedResult: 'n' },
        { windDegree: 11, expectedResult: 'n' },
        { windDegree: 23, expectedResult: 'nne' },
        { windDegree: 45, expectedResult: 'ne' },
        { windDegree: 68, expectedResult: 'ene' },
        { windDegree: 90, expectedResult: 'e' },
        { windDegree: 113, expectedResult: 'ese' },
        { windDegree: 135, expectedResult: 'se' },
        { windDegree: 158, expectedResult: 'sse' },
        { windDegree: 180, expectedResult: 's' },
        { windDegree: 203, expectedResult: 'ssw' },
        { windDegree: 225, expectedResult: 'sw' },
        { windDegree: 248, expectedResult: 'wsw' },
        { windDegree: 270, expectedResult: 'w' },
        { windDegree: 293, expectedResult: 'wnw' },
        { windDegree: 315, expectedResult: 'nw' },
        { windDegree: 338, expectedResult: 'nnw' },
        { windDegree: 349, expectedResult: 'n' },
        { windDegree: 359, expectedResult: 'n' },
        { windDegree: 360, expectedResult: 'n' },
        { windDegree: -45, expectedResult: 'nw' },
    ])('should convert wind degree to text', ({ windDegree, expectedResult }) => {
        const actualResult = windDegreeToText(windDegree);

        expect(actualResult).toEqual(expectedResult);
    });
});
