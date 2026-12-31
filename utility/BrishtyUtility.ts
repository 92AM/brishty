import querystring from 'querystring';
import { Celsius, GoogleAnalyticsEvent } from '../interfaces';
import moment from 'moment';
import * as gtag from '../lib/gtag';

// Keeps two decimals (so 285.45 K is 12.3 and not 12.299999999999955). The temperature is rounded to a whole degree
// only when it is shown, in whatever unit the visitor picked.
export const convertKelvinToCelsius = (kelvin: number): Celsius => {
    if (typeof kelvin !== 'number' || !Number.isFinite(kelvin)) {
        return null;
    }
    return Math.round((kelvin - 273.15) * 100) / 100;
};

// How many minutes the given time zone is ahead of UTC at this exact moment (so daylight saving is respected).
const getUtcOffsetInMinutes = (unixSeconds: number, timeZone: string): number | undefined => {
    try {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour12: false,
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
        }).formatToParts(new Date(unixSeconds * 1000));
        const part = (type: string) => Number(parts.find((each) => each.type === type)?.value);
        const asIfUtc = Date.UTC(
            part('year'),
            part('month') - 1,
            part('day'),
            // Some versions of Node, including the one the live server runs, write midnight as hour 24. Left as it is,
            // that counts as the next day.
            part('hour') % 24,
            part('minute'),
            part('second'),
        );
        return Math.round((asIfUtc - unixSeconds * 1000) / 60000);
    } catch (err) {
        // Not a time zone this browser knows about.
        return undefined;
    }
};

/**
 * Formats a unix time (seconds) with moment. When a time zone (e.g. 'Asia/Tokyo') is given the time is shown in that
 * zone, i.e. the local time at the weather location, otherwise in the time zone of whoever is viewing.
 */
export const getFormattedDateTime = (dateTime: string, format: string, timeZone?: string): string => {
    const unixSeconds = Number(dateTime);
    const time = moment.unix(unixSeconds);
    const offset = timeZone ? getUtcOffsetInMinutes(unixSeconds, timeZone) : undefined;

    return (offset === undefined ? time : time.utcOffset(offset)).format(format);
};

const COMPASS_POINTS = [
    'n',
    'nne',
    'ne',
    'ene',
    'e',
    'ese',
    'se',
    'sse',
    's',
    'ssw',
    'sw',
    'wsw',
    'w',
    'wnw',
    'nw',
    'nnw',
];

// 16-point compass, each point covers 22.5 degrees centred on its heading (north is 348.75 to 11.25).
export const windDegreeToText = (windDegree: number): string => {
    const degreeInCircle = ((windDegree % 360) + 360) % 360;
    return COMPASS_POINTS[Math.round(degreeInCircle / 22.5) % COMPASS_POINTS.length];
};

export const sanitiseCoordinate = (coordinate: string | string[] | undefined): string => {
    const coordinateStr = String(coordinate);
    return (coordinateStr.indexOf('-') > -1 ? coordinateStr : '+' + coordinateStr).toString();
};

export const parseSearchedLocationNameOrDefault = (searchedLocationName: string | undefined): string => {
    const defaultValue = '';
    const decodedParameter = querystring.unescape(searchedLocationName ?? defaultValue);

    if (!decodedParameter) {
        return defaultValue;
    }
    return decodedParameter.replace(/[&\\#!^=;`|@+()$€£~%.'":*?<>{}]/g, '') ?? defaultValue;
};

export const parseBooleanStringOrDefault = (booleanAsString: string | undefined): boolean => {
    const defaultValue = false;

    if (!booleanAsString) {
        return defaultValue;
    }

    return booleanAsString.toLowerCase() === 'true';
};

export const fireGoogleAnalyticsEvent = (googleAnalyticsEvent: GoogleAnalyticsEvent): void => {
    gtag.event({ ...googleAnalyticsEvent });
};
