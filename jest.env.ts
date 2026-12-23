// Fixed fake keys so tests never depend on (or use) real keys from .env.local or the CI/Netlify environment.
process.env.openWeatherMapApiKey = 'test-openweather-key';
process.env.openWeatherMapApiKeyForMap = 'test-openweather-map-key';
process.env.geoDbCitiesApiKey = 'test-geodb-key';
process.env.nyTimesApiKey = 'test-nytimes-key';
process.env.geoApiFyApiKey = 'test-geoapify-key';

export {};
