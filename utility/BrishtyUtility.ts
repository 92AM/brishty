import querystring from 'querystring';
import { GoogleAnalyticsEvent } from '../interfaces';
import moment from 'moment';
import * as gtag from '../lib/gtag';

export const convertKelvinToCelsius = (kelvin: number): string => {
    return `${Math.round(kelvin - 273.15)}°`;
};

export const getFormattedDateTime = (dateTime: string, format: string): string => {
    return moment.unix(Number(dateTime)).format(format);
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
