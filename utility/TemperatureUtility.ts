/**
 * Temperatures travel through the app as plain numbers in degrees Celsius (a number, or null when the weather
 * provider did not give one). They are only turned into text, in the unit the visitor picked, by `formatTemperature`.
 */

export type TemperatureUnit = 'C' | 'F';

export const DEFAULT_TEMPERATURE_UNIT: TemperatureUnit = 'C';

// The few places where Fahrenheit is what people use day to day (ISO 3166 region codes).
const FAHRENHEIT_REGIONS = ['US', 'LR', 'MM', 'BS', 'BZ', 'KY', 'PW'];

export const isTemperatureUnit = (value: unknown): value is TemperatureUnit => value === 'C' || value === 'F';

export const celsiusToFahrenheit = (celsius: number): number => (celsius * 9) / 5 + 32;

/** A temperature that is in Celsius, as a number in the given unit (not rounded). */
export const convertCelsius = (celsius: number, unit: TemperatureUnit): number =>
    unit === 'F' ? celsiusToFahrenheit(celsius) : celsius;

type FormatTemperatureOptions = {
    // Leave the letter out and show only the degree sign, e.g. "12°" instead of "12°C". Defaults to true.
    showUnit?: boolean;
};

/**
 * Shows a temperature that is in Celsius in the given unit, rounded to a whole degree, e.g. "12°C" or "54°F".
 * A missing or not finite temperature is shown as "--°C" so the page still looks right.
 */
export const formatTemperature = (
    celsius: number | null | undefined,
    unit: TemperatureUnit,
    { showUnit = true }: FormatTemperatureOptions = {},
): string => {
    const unitLetter = showUnit ? unit : '';

    if (typeof celsius !== 'number' || !Number.isFinite(celsius)) {
        return `--°${unitLetter}`;
    }

    const rounded = Math.round(convertCelsius(celsius, unit));
    // Math.round(-0.4) is -0, which some ways of printing a number show as "-0".
    return `${rounded === 0 ? 0 : rounded}°${unitLetter}`;
};

const getRegion = (language: string): string | undefined => {
    try {
        return new Intl.Locale(language).region?.toUpperCase();
    } catch (err) {
        // Not a valid language tag (e.g. "en_US"), so look for a region by hand.
        return /[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(language)?.[1].toUpperCase();
    }
};

/**
 * The unit to start with when the visitor has not chosen one yet, from the language of their browser
 * (`navigator.language`, e.g. "en-US"). Only the region matters: "en-US" gets Fahrenheit, "en-GB" gets Celsius.
 */
export const getDefaultTemperatureUnit = (language: string | null | undefined): TemperatureUnit => {
    const region = language ? getRegion(language) : undefined;
    return region && FAHRENHEIT_REGIONS.includes(region) ? 'F' : DEFAULT_TEMPERATURE_UNIT;
};

/**
 * Reads a temperature that was put in a link, e.g. the "27" in /weather/map/London/51.5/-0.1/27/GB/true. Links made
 * before temperatures were numbers have the text "27°" there, those are still read. The number is in Celsius.
 * Gives null when there is no temperature in it.
 */
export const parseTemperatureParam = (param: string | undefined): number | null => {
    const match = /^\s*([-+]?\d+(?:\.\d+)?)\s*°?\s*C?\s*$/i.exec(param ?? '');
    return match ? Number(match[1]) : null;
};
