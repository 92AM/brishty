# brishty

Brishty is a web application that displays weather of a searched location (i.e. a city), the site is built using NextJS, TypeScript, ReactJS and Tailwind CSS for UI.

## Live link

https://www.brishty.net 

## Running

### API keys

Keys are read from environment variables, not committed. Copy `.env.example` to `.env.local` and fill it in. On Netlify set the same names under Site configuration > Environment variables (scope: all, so both the build and the running functions can read them). Open-Meteo needs no key.

* Server-only (never sent to the browser): `openWeatherMapApiKey`, `geoDbCitiesApiKey`
* Public (baked into the browser JavaScript, so restrict it to brishty.net with the provider): `geoApiFyApiKey` (location autocomplete)

The map's rain layer comes from NASA GIBS, which needs no key (see `utility/MapOverlays.ts`).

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

### Colours and dark mode

The site has a light and a dark theme. The header has a sun / moon switch (also in the burger menu). Without a choice the site follows the colour setting of the device, and the choice is kept in the browser's local storage (`brishty-theme`). A small script in the head of every page (`utility/ThemeScript.ts`) puts a saved choice on the page (`<html data-theme="dark">`) before it is drawn, so dark does not flash white.

Colours in components and pages are named colours that follow the theme: `bg-page`, `bg-surface`, `bg-sunken`, `text-heading`, `text-ink`, `text-muted`, `border-line` and so on. Do not use plain Tailwind colours such as `bg-white` or `text-gray-800` there: they are the same in both themes (a test fails if you do). Each named colour has a light value, which is the Tailwind colour the site always used, and a dark value. They are written down once, in `theme/tokens.js`, and the contrast of the dark values is checked by a test.

For something that should only change in dark mode, use Tailwind's `dark:` (for example `dark:bg-sunken`). It is on when the device is dark and the visitor did not choose light, or when the visitor chose dark. The header, the footer and the search box on the home page are dark in both themes, so they use plain colours. A line with `theme-exempt` and the reason in a comment is allowed to keep a plain colour (the icons page shows each icon on a light tile on purpose).

On the map, the base map is darkened with a filter (so the rain keeps its colours) and the parts Leaflet draws itself are styled in `styles/customStyles.css`. The pins get their colour from a class on the svg in `components/SvgFactory.tsx`.

## Third-party APIs used in Brishty

* Open-Meteo (forecast: current, hourly, 7-day, no key needed) : https://open-meteo.com/en/docs
* OpenWeather (current weather and coordinates lookup by city name, map tiles) : https://openweathermap.org/api
* GeoDB Cities (nearby locations) : https://rapidapi.com/wirefreethought/api/geodb-cities
* Geoapify Autocomplete : https://www.geoapify.com/address-autocomplete

Weather icons are still OpenWeather's icon set; Open-Meteo's WMO weather codes are translated to those icon codes in `services/OpenMeteoWeatherDetailsService.ts`.
