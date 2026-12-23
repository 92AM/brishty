// Fixed fake keys so tests never depend on (or use) real keys from .env.local or the CI/Netlify environment.
process.env.openWeatherMapApiKey = 'test-openweather-key';
process.env.geoDbCitiesApiKey = 'test-geodb-key';
process.env.geoApiFyApiKey = 'test-geoapify-key';

export {};
