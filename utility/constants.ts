export const WEATHER_DETAILS_PAGE_MAP_HEIGHT = 400;
export const WEATHER_DETAILS_PAGE_MAP_WIDTH = '100%';
export const WEATHER_DETAILS_PAGE_MAP_ZOOM_LEVEL = 12;

export const HOMEPAGE_MAP_ZOOM_LEVEL = 3;
export const HOMEPAGE_MAP_HEIGHT = 400;
export const HOMEPAGE_MAP_WIDTH = '100%';

// The boxes Leaflet draws the markers in. The main one is [width, height] and fits "100°" with its icon, the nearby
// one is square and bigger than its dot, so that it is easy to tap.
export const MAIN_LOCATION_MARKER_SIZE: [number, number] = [90, 40];
export const NEARBY_LOCATION_MARKER_SIZE = 28;

export const NEARBY_LOCATION_RADIUS = 100;
export const NEARBY_LOCATIONS_LIMIT = 10;
export const NEARBY_LOCATION_TYPE = 'CITY';

// Google Analytics Event IDs

export const GA_EVENT_NAVIGATED_ICONS_ID = 8;
export const GA_EVENT_NAVIGATED_CONTACT_US_ID = 9;
export const GA_EVENT_NAVIGATED_ABOUT_US_ID = 10;
export const GA_EVENT_NAVIGATED_PRIVACY_POLICY_ID = 11;
export const GA_EVENT_NAVIGATED_ARKA_MITRA_WEBSITE_ID = 12;
export const GA_EVENT_OPENED_TIP_JAR_ID = 13;
// Where tips go. The footer shows no link if this is empty. Open-Meteo's free plan allows a tip jar, but not adverts
// or subscriptions.
export const TIP_JAR_URL = 'https://ko-fi.com/arkamitra';
export const GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_GEO_COORDINATES_ID = 1;
export const GA_EVENT_NAVIGATED_SEARCHED_WEATHER_USING_LOCATION_NAME_ID = 2;
export const GA_EVENT_NAVIGATED_EXECUTED_EXPANDED_MAP_SEARCH_ID = 3;

export const GA_EVENT_SEARCH_TYPE_NEARBY_LOCATION_SEARCH_ID = 4;
export const GA_EVENT_SEARCH_TYPE_LOCATION_SEARCH_USING_TYPEAHEAD_AUTOCOMPLETE_ID = 5;

export const GA_EVENT_INTERACTION_EXPAND_NAV_BAR_SEARCH_BOX_ID = 7;
export const GA_EVENT_INTERACTION_DISPLAY_HOURLY_WEATHER_MODAL_ID = 6;

// Main cookie consent name

export const COOKIE_CONSENT_NAME = 'cookie-consent-value';

// Where the visitor's choice of temperature unit (C or F) is kept in the browser's local storage

export const TEMPERATURE_UNIT_STORAGE_KEY = 'brishty-temperature-unit';

// Where the visitor's choice of colour theme (light or dark) is kept in the browser's local storage

export const THEME_STORAGE_KEY = 'brishty-theme';
