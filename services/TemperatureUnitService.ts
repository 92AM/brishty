import { getWindow } from './BrowserService';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../utility/constants';
import { getDefaultTemperatureUnit, isTemperatureUnit, TemperatureUnit } from '../utility/TemperatureUtility';

// Every use of the browser storage is wrapped in try / catch: reading or writing can throw (Safari private mode,
// blocked site data, a full disk) and the site has to work without it.

export const getStoredTemperatureUnit = (): TemperatureUnit | undefined => {
    try {
        const storedUnit = getWindow().localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY);
        return isTemperatureUnit(storedUnit) ? storedUnit : undefined;
    } catch (err) {
        return undefined;
    }
};

export const storeTemperatureUnit = (unit: TemperatureUnit): void => {
    try {
        getWindow().localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, unit);
    } catch (err) {
        // The choice only lasts until the page is closed.
    }
};

const getBrowserLanguage = (): string | undefined => {
    try {
        return getWindow().navigator.language;
    } catch (err) {
        return undefined;
    }
};

/** What the visitor chose before, or when they have not chosen, the usual unit for the language of their browser. */
export const getInitialTemperatureUnit = (): TemperatureUnit =>
    getStoredTemperatureUnit() ?? getDefaultTemperatureUnit(getBrowserLanguage());
