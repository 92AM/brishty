// Secrets come from environment variables: `.env.local` when running locally, Netlify site settings when deployed.
// See `.env.example` for the names. Next.js inlines these at build time via the `env` block.
module.exports = {
    env: {
        openWeatherMapApiKey: process.env.openWeatherMapApiKey,
        openWeatherMapApiKeyForMap: process.env.openWeatherMapApiKeyForMap,
        geoDbCitiesApiKey: process.env.geoDbCitiesApiKey,
        nyTimesApiKey: process.env.nyTimesApiKey,
        geoApiFyApiKey: process.env.geoApiFyApiKey,
        // Not secrets.
        useTypeaheadLocationSearch: 'true',
        googleAnalyticsTrackingId: 'G-8K19NYL1FR',
    },
    target: 'serverless',
};
