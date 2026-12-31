/**
 * A temperature in degrees Celsius, or null when the weather provider did not give one. Temperatures are kept as
 * numbers in Celsius everywhere and are shown in the unit the visitor chose with `formatTemperature`.
 */
export type Celsius = number | null;

export interface Current {
    currentTemp: Celsius;
    maxTemp: Celsius;
    minTemp: Celsius;
    weather: Weather;
    dateTime: string;
    sunrise: string;
    sunset: string;
    feelsLike: Celsius;
    pressure: string;
    humidity: string;
    uvIndex: string;
    visibility: string;
    windSpeed: string;
    windDegree: string;
    cloudiness: string;
}

export interface Weather {
    main: string;
    description: string;
    icon: string;
}

export interface Temperature {
    min: Celsius;
    max: Celsius;
    day: Celsius;
    night: Celsius;
    evening: Celsius;
    morning: Celsius;
}

export interface FeelLike {
    day: Celsius;
    night: Celsius;
    evening: Celsius;
    morning: Celsius;
}

export interface Hour {
    dateTime: string;
    weather: Weather;
    temperature: Celsius;
    probabilityOfPrecipitation: string;
}

export interface Daily {
    dateTime: string;
    sunrise: string;
    sunset: string;
    moonrise: string;
    moonset: string;
    weather: Weather;
    temperature: Temperature;
    feelsLike: FeelLike;
    probabilityOfPrecipitation: string;
    uvIndex: string;
    windDegree: string;
    windSpeed: string;
    cloudiness: string;
    pressure: string;
    humidity: string;
}

export interface Coordinate {
    latitude: string;
    longitude: string;
}

export interface LocationCurrentWeather {
    coordinate: Coordinate;
    weather: Weather;
    temperature: Celsius;
    feelsLike: Celsius;
    minTemp: Celsius;
    maxTemp: Celsius;
    locationName: string;
    countryCode: string;
    imageLink: string;
}

export interface NearbyLocation {
    type: string;
    name: string;
    country: string;
    countryCode: string;
    region: string;
    regionCode: string;
    distance: string;
    coordinate: Coordinate;
}

export interface WeatherDetails {
    locationName: string;
    latitude: string;
    longitude: string;
    timezone: string;
    current: Current;
    hourly: Hour[];
    daily: Daily[];
    nearbyLocations: NearbyLocation[];
    countryCode: string;
}

export type WeatherDetailsProps = {
    weatherDetails: WeatherDetails;
    errors?: string;
};

export type MapProps = {
    mapnikChecked: boolean;
    zoomLevel: number;
    width: string;
    height: number;
    displayMarker: boolean;
    classNames: string;
    precipitationChecked: boolean;
    displayPositionResetController: boolean;
    displayDetailedWeatherExpandMapController?: boolean;
    displayBasicMapExpandController?: boolean;
};

export interface PlaceWeather {
    temperature: Celsius;
    feelsLike: Celsius;
    maxTemp: Celsius;
    minTemp: Celsius;
    weather: Weather;
}

export interface MainLocationForMap {
    coordinate: Coordinate;
    locationName: string;
    temperature?: Celsius;
    countryCode?: string;
    // The weather details page has these too, the expanded map only has the temperature.
    weather?: Weather;
    feelsLike?: Celsius;
    maxTemp?: Celsius;
    minTemp?: Celsius;
}

export interface NearbyLocationForMap {
    locationName: string;
    countryCode: string;
    distance: string;
    coordinate: Coordinate;
}

export interface MapSize {
    height: number;
}

export interface SiteMapLinks {
    links: string[];
}

export interface GoogleAnalyticsEvent {
    action: string;
    category: string;
    label: string;
    value: number;
}
