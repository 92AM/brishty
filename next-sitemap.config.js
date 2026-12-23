/* eslint @typescript-eslint/no-var-requires: "off" */

const siteUrl = 'https://www.brishty.net';
const staticSitemapFileName = 'sitemap.xml';

module.exports = {
    siteUrl: siteUrl,
    generateRobotsTxt: true,
    // next-sitemap 4 would otherwise write sitemap.xml as an index pointing at sitemap-0.xml (and, because of
    // additionalSitemaps below, at itself). This keeps the single sitemap.xml with all the urls that version 1 wrote.
    generateIndexSitemap: false,
    robotsTxtOptions: {
        additionalSitemaps: [`${siteUrl}/${staticSitemapFileName}`],
    },
};
