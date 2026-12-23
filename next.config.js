// Keys come from environment variables: `.env.local` locally, Netlify environment variables when deployed.
// See `.env.example` for the names.
//
// Only list a variable in `env` below if the BROWSER needs it: Next.js copies everything in this block into the
// JavaScript sent to every visitor. Server-only secrets (openWeatherMapApiKey, geoDbCitiesApiKey, nyTimesApiKey)
// are deliberately NOT here, they are read from process.env at request time on the server instead.
module.exports = {
    env: {
        // Used in the browser (map tiles, location autocomplete), so these are public by nature.
        // Restrict them to brishty.net with the provider where possible.
        openWeatherMapApiKeyForMap: process.env.openWeatherMapApiKeyForMap,
        geoApiFyApiKey: process.env.geoApiFyApiKey,
        // Not secrets.
        useTypeaheadLocationSearch: 'true',
        googleAnalyticsTrackingId: 'G-8K19NYL1FR',
    },
    target: 'serverless',
};
