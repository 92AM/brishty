import {
    celsiusToFahrenheit,
    formatTemperature,
    getDefaultTemperatureUnit,
    isTemperatureUnit,
    parseTemperatureParam,
} from '../TemperatureUtility';

describe('TemperatureUtility', () => {
    describe('celsiusToFahrenheit', () => {
        it.each([
            [0, 32],
            [100, 212],
            [-40, -40],
            [37, 98.6],
            [20, 68],
            [-273.15, -459.67],
        ])('should convert %d°C to %d°F', (celsius, fahrenheit) => {
            expect(celsiusToFahrenheit(celsius)).toBeCloseTo(fahrenheit, 6);
        });
    });

    describe('formatTemperature in Celsius', () => {
        it.each([
            [12, '12°C'],
            [12.4, '12°C'],
            [12.6, '13°C'],
            [0, '0°C'],
            [-5, '-5°C'],
            [-5.4, '-5°C'],
            [-5.6, '-6°C'],
        ])('should show %d as %s', (celsius, expected) => {
            expect(formatTemperature(celsius, 'C')).toEqual(expected);
        });

        it('should show negative zero as 0 and not as -0', () => {
            expect(formatTemperature(-0, 'C')).toEqual('0°C');
            expect(formatTemperature(-0.4, 'C')).toEqual('0°C');
            expect(formatTemperature(-0.4, 'C', { showUnit: false })).toEqual('0°');
        });
    });

    describe('formatTemperature in Fahrenheit', () => {
        it.each([
            [0, '32°F'],
            [100, '212°F'],
            [-40, '-40°F'],
            [20, '68°F'],
            [10.1, '50°F'],
            [37, '99°F'],
            [-10, '14°F'],
        ])('should show %d°C as %s', (celsius, expected) => {
            expect(formatTemperature(celsius, 'F')).toEqual(expected);
        });

        it('should round after converting, not before', () => {
            // 10.4°C is 50.72°F. Rounding to 10°C first would have given 50°F.
            expect(formatTemperature(10.4, 'F')).toEqual('51°F');
        });

        it('should show negative zero as 0 and not as -0', () => {
            // -17.8°C is -0.04°F
            expect(formatTemperature(-17.8, 'F')).toEqual('0°F');
            expect(formatTemperature(-17.8, 'F', { showUnit: false })).toEqual('0°');
        });
    });

    describe('formatTemperature without the unit letter', () => {
        it('should only show the degree sign', () => {
            expect(formatTemperature(27, 'C', { showUnit: false })).toEqual('27°');
            expect(formatTemperature(27, 'F', { showUnit: false })).toEqual('81°');
        });
    });

    describe('formatTemperature with a temperature that is not a number', () => {
        it.each([[null], [undefined], [NaN], [Infinity], [-Infinity]])('should show a placeholder for %s', (value) => {
            expect(formatTemperature(value, 'C')).toEqual('--°C');
            expect(formatTemperature(value, 'F')).toEqual('--°F');
            expect(formatTemperature(value, 'C', { showUnit: false })).toEqual('--°');
        });

        it('should not turn a string into a temperature', () => {
            expect(formatTemperature('12°' as unknown as number, 'C')).toEqual('--°C');
        });
    });

    describe('isTemperatureUnit', () => {
        it.each([['C'], ['F']])('should accept %s', (value) => {
            expect(isTemperatureUnit(value)).toBe(true);
        });

        it.each([['c'], ['K'], [''], [null], [undefined], [1]])('should not accept %s', (value) => {
            expect(isTemperatureUnit(value)).toBe(false);
        });
    });

    describe('getDefaultTemperatureUnit', () => {
        it.each([['en-US'], ['es-US'], ['en-LR'], ['my-MM'], ['en-BS'], ['en-BZ'], ['en-KY'], ['en-PW']])(
            'should use Fahrenheit for %s',
            (language) => {
                expect(getDefaultTemperatureUnit(language)).toEqual('F');
            },
        );

        it.each([['en-GB'], ['en-CA'], ['fr-FR'], ['de-DE'], ['ja-JP'], ['en-AU'], ['en'], ['en-419']])(
            'should use Celsius for %s',
            (language) => {
                expect(getDefaultTemperatureUnit(language)).toEqual('C');
            },
        );

        it('should look at the region and not at the language', () => {
            expect(getDefaultTemperatureUnit('us')).toEqual('C');
            expect(getDefaultTemperatureUnit('zh-Hans-US')).toEqual('F');
        });

        it('should not care about upper and lower case', () => {
            expect(getDefaultTemperatureUnit('en-us')).toEqual('F');
        });

        it('should understand a language written with an underscore', () => {
            expect(getDefaultTemperatureUnit('en_US')).toEqual('F');
            expect(getDefaultTemperatureUnit('en_GB')).toEqual('C');
        });

        it.each([[undefined], [null], [''], ['not a locale!']])('should use Celsius for %s', (language) => {
            expect(getDefaultTemperatureUnit(language)).toEqual('C');
        });
    });

    describe('parseTemperatureParam', () => {
        it.each([
            ['27', 27],
            ['-3', -3],
            ['12.5', 12.5],
            ['0', 0],
            [' 8 ', 8],
        ])('should read %j as %d', (param, expected) => {
            expect(parseTemperatureParam(param)).toEqual(expected);
        });

        it('should still read the links that were made before temperatures were numbers', () => {
            expect(parseTemperatureParam('27°')).toEqual(27);
            expect(parseTemperatureParam('-3°')).toEqual(-3);
            expect(parseTemperatureParam(decodeURIComponent('27%C2%B0'))).toEqual(27);
            expect(parseTemperatureParam('27°C')).toEqual(27);
        });

        it.each([[undefined], [''], ['undefined'], ['hot'], ['NaN'], ['Infinity'], ['°']])(
            'should give null for %j',
            (param) => {
                expect(parseTemperatureParam(param)).toBeNull();
            },
        );
    });
});
