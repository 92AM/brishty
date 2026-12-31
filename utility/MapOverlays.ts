/**
 * The weather layers that can be switched on over the map.
 *
 * Rain comes from NASA GIBS (https://nasa-gibs.github.io/gibs-api-docs/), which needs no key. It is the IMERG
 * satellite rain rate, updated every 30 minutes with the newest data NASA has, a few hours old, not a forecast.
 * Rain and snow share one layer, they only differ in colour.
 */
export interface MapOverlay {
    displayName: string;
    /** Tile URL: NASA wants the row ({y}) before the column ({x}). */
    url: string;
    /** The most detailed zoom level there are tiles for, Leaflet stretches these tiles when zoomed in further. */
    maxNativeZoom: number;
    opacity: number;
    attribution: string;
}

export const PRECIPITATION_OVERLAY: MapOverlay = {
    displayName: 'Precipitation',
    url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png',
    maxNativeZoom: 6,
    opacity: 0.8,
    attribution: 'Rain: <a href="https://earthdata.nasa.gov/gibs">NASA GIBS</a> (IMERG satellite, a few hours old)',
};

// The colours of NASA's colour scales for the satellite rain rate (IMERG), from light on the left to a downpour on the
// right. They are 9 evenly spaced steps of a scale that goes up by about five times every two steps, 0.1 to 53 mm/h.
export const PRECIPITATION_RAIN_COLOURS = [
    'rgb(0, 118, 78)',
    'rgb(9, 170, 0)',
    'rgb(123, 209, 0)',
    'rgb(247, 217, 0)',
    'rgb(255, 122, 26)',
    'rgb(255, 32, 32)',
    'rgb(187, 0, 0)',
    'rgb(113, 0, 0)',
    'rgb(57, 0, 0)',
];

export const PRECIPITATION_SNOW_COLOURS = [
    'rgb(177, 250, 238)',
    'rgb(121, 205, 232)',
    'rgb(89, 144, 209)',
    'rgb(70, 92, 204)',
    'rgb(72, 56, 218)',
    'rgb(106, 37, 232)',
    'rgb(123, 9, 172)',
    'rgb(105, 5, 110)',
    'rgb(63, 3, 54)',
];

export const PRECIPITATION_SCALE = ['0.1', '3', '53+'];
