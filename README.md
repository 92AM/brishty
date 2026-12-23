# brishty

Brishty is a web application that displays weather of a searched location (i.e. a city), the site is built using NextJS, TypeScript, ReactJS and Tailwind CSS for UI.

## Live link

https://www.brishty.net 

## Running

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
