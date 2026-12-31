import {
    PRECIPITATION_OVERLAY,
    PRECIPITATION_RAIN_COLOURS,
    PRECIPITATION_SCALE,
    PRECIPITATION_SNOW_COLOURS,
} from '../MapOverlays';

describe('map overlays', () => {
    describe('precipitation', () => {
        it('should be the NASA GIBS IMERG rain rate, updated every 30 minutes, with the newest data', () => {
            expect(PRECIPITATION_OVERLAY.url).toEqual(
                'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png',
            );
        });

        it('should use the tile order NASA uses, row before column', () => {
            expect(PRECIPITATION_OVERLAY.url.indexOf('{y}')).toBeLessThan(PRECIPITATION_OVERLAY.url.indexOf('{x}'));
        });

        it('should not need an API key', () => {
            expect(PRECIPITATION_OVERLAY.url).not.toMatch(/key|appid|token/i);
        });

        it('should stop at zoom 6, the most detailed level NASA has, as zoom 7 and up are not served', () => {
            expect(PRECIPITATION_OVERLAY.maxNativeZoom).toEqual(6);
        });

        it('should credit NASA GIBS', () => {
            expect(PRECIPITATION_OVERLAY.attribution).toContain('NASA GIBS');
            expect(PRECIPITATION_OVERLAY.attribution).toContain('https://earthdata.nasa.gov/gibs');
        });

        it('should say in the credit line that this is satellite data a few hours old, not a forecast', () => {
            expect(PRECIPITATION_OVERLAY.attribution).toContain('satellite, a few hours old');
        });

        it('should let the street map show through', () => {
            expect(PRECIPITATION_OVERLAY.opacity).toBeLessThan(1);
            expect(PRECIPITATION_OVERLAY.opacity).toBeGreaterThan(0.5);
        });
    });

    describe('the precipitation legend', () => {
        it('should have nine steps for rain, from green through yellow and orange to dark red', () => {
            expect(PRECIPITATION_RAIN_COLOURS).toHaveLength(9);
            expect(PRECIPITATION_RAIN_COLOURS[0]).toEqual('rgb(0, 118, 78)');
            expect(PRECIPITATION_RAIN_COLOURS[3]).toEqual('rgb(247, 217, 0)');
            expect(PRECIPITATION_RAIN_COLOURS[8]).toEqual('rgb(57, 0, 0)');
        });

        it('should have nine steps for snow, from pale cyan through blue to deep purple', () => {
            expect(PRECIPITATION_SNOW_COLOURS).toHaveLength(9);
            expect(PRECIPITATION_SNOW_COLOURS[0]).toEqual('rgb(177, 250, 238)');
            expect(PRECIPITATION_SNOW_COLOURS[8]).toEqual('rgb(63, 3, 54)');
        });

        it('should label the ends and the middle of the scale', () => {
            // every fourth of the nine steps, so the three labels sit evenly under the bar
            expect(PRECIPITATION_SCALE).toEqual(['0.1', '3', '53+']);
            expect(PRECIPITATION_SCALE).toHaveLength((PRECIPITATION_RAIN_COLOURS.length + 3) / 4);
        });
    });
});
