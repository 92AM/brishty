# brishty

Brishty is a web application that displays weather of a searched location (i.e. a city), the site is built using NextJS, TypeScript, ReactJS and Tailwind CSS for UI.

## Live link

https://www.brishty.net 

## Running

### API keys

Keys are read from environment variables, not committed. Copy `.env.example` to `.env.local` and fill it in. On Netlify set the same names under Site configuration > Environment variables (scope: all, so both the build and the running functions can read them). Open-Meteo needs no key.

* Server-only (never sent to the browser): `openWeatherMapApiKey`, `geoDbCitiesApiKey`, `nyTimesApiKey`
* Public (baked into the browser JavaScript, so restrict them to brishty.net with the provider): `openWeatherMapApiKeyForMap` (map tiles), `geoApiFyApiKey` (location autocomplete)

`openWeatherMapApiKeyForMap` should be a separate OpenWeather key used only for the map tiles, so tile traffic doesn't use up the rate limit of the key used for weather lookups.

### Starting locally

`npm run dev`

The app should start locally here : http://localhost:3000/

Example weather page : http://localhost:3000/weather/London

### Building in production

`npm run build && next start`

### Running lint / lint fix command

Running with Eslint : `npm run lint`

Fixing lint issues : `npm run lint:fix`

### Running tests

`npm run test`

## Third-party APIs used in Brishty

* Open-Meteo (forecast: current, hourly, 7-day, no key needed) : https://open-meteo.com/en/docs
* OpenWeather (current weather and coordinates lookup by city name, map tiles) : https://openweathermap.org/api
* GeoDB Cities (nearby locations) : https://rapidapi.com/wirefreethought/api/geodb-cities
* Geoapify Autocomplete : https://www.geoapify.com/address-autocomplete
* NY Times Top Stories : https://developer.nytimes.com/docs/top-stories-product/1/overview

Weather icons are still OpenWeather's icon set; Open-Meteo's WMO weather codes are translated to those icon codes in `services/OpenMeteoWeatherDetailsService.ts`.
