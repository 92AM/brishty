import { getInitialTemperatureUnit, getStoredTemperatureUnit, storeTemperatureUnit } from '../TemperatureUnitService';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../../utility/constants';

describe('TemperatureUnitService', () => {
    const setLanguage = (language: string | undefined) =>
        jest.spyOn(window.navigator, 'language', 'get').mockReturnValue(language as string);

    beforeEach(() => window.localStorage.clear());

    afterEach(() => jest.restoreAllMocks());

    describe('getStoredTemperatureUnit', () => {
        it('should have nothing when the visitor has not chosen yet', () => {
            expect(getStoredTemperatureUnit()).toBeUndefined();
        });

        it.each([['C'], ['F']])('should give the unit %s that the visitor chose', (unit) => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, unit);

            expect(getStoredTemperatureUnit()).toEqual(unit);
        });

        it.each([['K'], ['f'], ['fahrenheit'], ['']])('should ignore the stored value "%s"', (value) => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, value);

            expect(getStoredTemperatureUnit()).toBeUndefined();
        });

        it('should have nothing when reading from the storage throws', () => {
            jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
                throw new Error('storage is blocked');
            });

            expect(getStoredTemperatureUnit()).toBeUndefined();
        });

        it('should have nothing when the browser does not even give out the storage', () => {
            jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
                throw new DOMException('The operation is insecure.', 'SecurityError');
            });

            expect(getStoredTemperatureUnit()).toBeUndefined();
        });
    });

    describe('storeTemperatureUnit', () => {
        it('should remember the unit', () => {
            storeTemperatureUnit('F');

            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('F');
            expect(getStoredTemperatureUnit()).toEqual('F');
        });

        it('should replace the unit that was remembered before', () => {
            storeTemperatureUnit('F');
            storeTemperatureUnit('C');

            expect(getStoredTemperatureUnit()).toEqual('C');
        });

        it('should not fail when writing to the storage throws', () => {
            jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
                throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
            });

            expect(() => storeTemperatureUnit('F')).not.toThrow();
        });

        it('should not fail when the browser does not even give out the storage', () => {
            jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
                throw new DOMException('The operation is insecure.', 'SecurityError');
            });

            expect(() => storeTemperatureUnit('F')).not.toThrow();
        });
    });

    describe('getInitialTemperatureUnit', () => {
        it('should use Celsius when nothing is stored and the language has no region that uses Fahrenheit', () => {
            setLanguage('en-GB');

            expect(getInitialTemperatureUnit()).toEqual('C');
        });

        it('should use Fahrenheit when nothing is stored and the language is from the US', () => {
            setLanguage('en-US');

            expect(getInitialTemperatureUnit()).toEqual('F');
        });

        it('should use what the visitor chose over what the language says', () => {
            setLanguage('en-US');
            storeTemperatureUnit('C');
            expect(getInitialTemperatureUnit()).toEqual('C');

            setLanguage('en-GB');
            storeTemperatureUnit('F');
            expect(getInitialTemperatureUnit()).toEqual('F');
        });

        it('should use the language when the stored value is not a unit', () => {
            setLanguage('en-US');
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'K');

            expect(getInitialTemperatureUnit()).toEqual('F');
        });

        it('should use Celsius when the browser has no language', () => {
            setLanguage(undefined);

            expect(getInitialTemperatureUnit()).toEqual('C');
        });

        it('should still use the language when the storage is blocked', () => {
            setLanguage('en-US');
            jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
                throw new DOMException('The operation is insecure.', 'SecurityError');
            });

            expect(getInitialTemperatureUnit()).toEqual('F');
        });
    });
});
