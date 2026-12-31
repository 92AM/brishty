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
        expect(celsius).toEqual(20);
    });

    it('should keep the decimals of the temperature, rounding is left for when it is shown', () => {
        expect(convertKelvinToCelsius(285.45)).toEqual(12.3);
        expect(convertKelvinToCelsius(283.25)).toEqual(10.1);
        expect(convertKelvinToCelsius(282.56)).toEqual(9.41);
    });

    it('should convert kelvin below the freezing point to a negative celsius', () => {
        expect(convertKelvinToCelsius(263.15)).toEqual(-10);
        expect(convertKelvinToCelsius(0)).toEqual(-273.15);
    });

    it.each([[undefined], [null], [NaN], [Infinity], ['hot']])('should give null for %s', (kelvin) => {
        expect(convertKelvinToCelsius(kelvin as unknown as number)).toBeNull();
    });

    it('should get formatted date / time', () => {
        const result = getFormattedDateTime('1678536000', 'HH:MM', 'UTC');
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

    describe('getFormattedDateTime in the time zone of a location', () => {
        const NOV_14_2023_22_13_20_UTC = '1700000000';

        it.each([
            { timeZone: 'UTC', expected: 'Tuesday 22:13' },
            { timeZone: 'Europe/London', expected: 'Tuesday 22:13' },
            { timeZone: 'America/New_York', expected: 'Tuesday 17:13' },
            { timeZone: 'Asia/Kolkata', expected: 'Wednesday 03:43' },
            { timeZone: 'Asia/Tokyo', expected: 'Wednesday 07:13' },
            { timeZone: 'Pacific/Auckland', expected: 'Wednesday 11:13' },
        ])('should show $expected in $timeZone', ({ timeZone, expected }) => {
            expect(getFormattedDateTime(NOV_14_2023_22_13_20_UTC, 'dddd HH:mm', timeZone)).toEqual(expected);
        });

        // The Node on the live server writes midnight as hour 24. That showed every day of the forecast one
        // day late, until the browser drew the page again.
        it.each([
            ['Europe/London', Date.UTC(2026, 11, 31, 0)],
            ['Asia/Tokyo', Date.UTC(2026, 11, 30, 15)],
        ])('should keep the day right at midnight in %s, when it is written as hour 24', (timeZone, midnight) => {
            const formatToParts = Intl.DateTimeFormat.prototype.formatToParts;
            const spy = jest
                .spyOn(Intl.DateTimeFormat.prototype, 'formatToParts')
                .mockImplementation(function (this: Intl.DateTimeFormat, date) {
                    return formatToParts
                        .call(this, date)
                        .map((part) =>
                            part.type === 'hour' && Number(part.value) === 0 ? { ...part, value: '24' } : part,
                        );
                });

            expect(getFormattedDateTime(String(midnight / 1000), 'dddd HH:mm', timeZone)).toEqual('Thursday 00:00');
            spy.mockRestore();
        });

        it('should follow daylight saving changes for each time, not once for the whole page', () => {
            // London switched from GMT to BST at 01:00 UTC on 31 March 2024
            const justBefore = String(Date.UTC(2024, 2, 31, 0, 30) / 1000);
            const justAfter = String(Date.UTC(2024, 2, 31, 1, 30) / 1000);

            expect(getFormattedDateTime(justBefore, 'HH:mm', 'Europe/London')).toEqual('00:30');
            expect(getFormattedDateTime(justAfter, 'HH:mm', 'Europe/London')).toEqual('02:30');
        });

        it('should fall back to the local time zone when none is given or it is not valid', () => {
            const local = getFormattedDateTime(NOV_14_2023_22_13_20_UTC, 'HH:mm');

            expect(getFormattedDateTime(NOV_14_2023_22_13_20_UTC, 'HH:mm', undefined)).toEqual(local);
            expect(getFormattedDateTime(NOV_14_2023_22_13_20_UTC, 'HH:mm', 'Not/AZone')).toEqual(local);
        });
    });
});
