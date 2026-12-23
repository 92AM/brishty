import { LocationCurrentWeather, NearbyLocation, News, WeatherDetails } from '../../interfaces';
import {
    NEARBY_LOCATIONS_PARSED_MOCK,
    WEATHER_DETAILS_BY_LOCATION_NAME_PARSED_MOCK,
    WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK,
    WORLD_NEWS_PARSED_MOCK,
} from '../../test-support/Stubs';

// The shared stubs hold what the services really return, but a few fields are numbers where the interfaces say
// string, so they need a cast. The stub also has the latitude and longitude of London the wrong way round.
export const LONDON_WEATHER_DETAILS = {
    ...WEATHER_DETAILS_BY_LOCATION_NAME_PARSED_MOCK,
    latitude: '51.5085',
    longitude: '-0.1257',
} as unknown as WeatherDetails;

export const LONDON_WEATHER_DETAILS_WITHOUT_NEARBY_LOCATIONS: WeatherDetails = {
    ...LONDON_WEATHER_DETAILS,
    nearbyLocations: [],
};

export const LONDON_CURRENT_WEATHER = WEATHER_OF_A_LOCATION_CLIENT_PARSED_MOCK as unknown as LocationCurrentWeather;

export const PARIS_CURRENT_WEATHER: LocationCurrentWeather = {
    coordinate: { latitude: '48.8534', longitude: '2.3488' },
    countryCode: 'FR',
    feelsLike: '12°',
    imageLink: '/images/paris.jpg',
    locationName: 'Paris',
    maxTemp: '15°',
    minTemp: '11°',
    temperature: '13°',
    weather: {
        description: 'light rain',
        icon: '10d',
        main: 'Rain',
    },
};

export const TOKYO_CURRENT_WEATHER: LocationCurrentWeather = {
    coordinate: { latitude: '35.6895', longitude: '139.6917' },
    countryCode: 'JP',
    feelsLike: '20°',
    imageLink: '/images/tokyo.jpg',
    locationName: 'Tokyo',
    maxTemp: '22°',
    minTemp: '17°',
    temperature: '21°',
    weather: {
        description: 'clear sky',
        icon: '01d',
        main: 'Clear',
    },
};

export const TOP_LOCATIONS_WEATHER: LocationCurrentWeather[] = [
    LONDON_CURRENT_WEATHER,
    PARIS_CURRENT_WEATHER,
    TOKYO_CURRENT_WEATHER,
];

export const WORLD_NEWS: News[] = WORLD_NEWS_PARSED_MOCK.slice(0, 2) as News[];

// `removeSourceLocationFromNearbyLocation` changes the array it is given, so hand out a fresh copy every time.
export const freshNearbyLocations = (): NearbyLocation[] => [...NEARBY_LOCATIONS_PARSED_MOCK];
