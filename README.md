# brishty

Brishty is a web application that displays weather of a searched location (i.e. a city), the site is built using NextJS, TypeScript, ReactJS and Tailwind CSS for UI.

## Live link

https://www.brishty.net 

## Running

### API keys

Keys are read from environment variables, not committed. Copy `.env.example` to `.env.local` and fill it in. On Netlify set the same names under Site configuration > Environment variables (scope: all, so both the build and the running functions can read them). Open-Meteo needs no key.

* Server-only (never sent to the browser): `openWeatherMapApiKey`, `geoDbCitiesApiKey`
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

### Temperature units

The header has a °C / °F switch. Everywhere in the code a temperature is a number in degrees Celsius (the `Celsius` type in `interfaces/index.ts`), and it is turned into text only when it is shown, by `formatTemperature` in `utility/TemperatureUtility.ts`, in the unit from `useTemperatureUnit()` (`contexts/UnitsContext.tsx`). Pages are built ahead of time, so the server always renders Celsius and the visitor's unit is applied right after the page loads.

The choice is kept in the browser's local storage (`brishty-temperature-unit`). Without a choice, visitors whose browser language has the region US, LR, MM, BS, BZ, KY or PW start with Fahrenheit and everyone else with Celsius. Only temperatures change, wind, pressure, visibility and rain stay as they are.

The temperature in an expanded map address (`/weather/map/London/51.5/-0.1/12/GB/true`) is a number in Celsius. Older addresses that have `12°` there still work. The JSON from `/api/weather` has Celsius numbers as well (for example `12.2`, it used to be the text `12°`).

## Third-party APIs used in Brishty

* Open-Meteo (forecast: current, hourly, 7-day, no key needed) : https://open-meteo.com/en/docs
* OpenWeather (current weather and coordinates lookup by city name, map tiles) : https://openweathermap.org/api
* GeoDB Cities (nearby locations) : https://rapidapi.com/wirefreethought/api/geodb-cities
* Geoapify Autocomplete : https://www.geoapify.com/address-autocomplete

Weather icons are still OpenWeather's icon set; Open-Meteo's WMO weather codes are translated to those icon codes in `services/OpenMeteoWeatherDetailsService.ts`.
