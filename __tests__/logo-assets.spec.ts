import fs from 'fs';
import path from 'path';

const publicFile = (...parts: string[]): string => path.join(__dirname, '../public', ...parts);
const read = (...parts: string[]): Buffer => fs.readFileSync(publicFile(...parts));

describe('logo and icon files in public/', () => {
    describe.each([
        ['favicon.svg'],
        ['images/brishty-logos/brishty-mark-white.svg'],
        ['images/brishty-logos/brishty-mark-navy.svg'],
        ['images/brishty-logos/apple-touch-icon.svg'],
    ])('%s', (file) => {
        it('should be a square SVG titled Brishty', () => {
            const svg = read(file).toString('utf8');

            expect(svg).toContain('viewBox="0 0 64 64"');
            expect(svg).toContain('<title id="t">Brishty</title>');
        });
    });

    it('should have a white mark for dark backgrounds and a navy one for light backgrounds', () => {
        expect(read('images/brishty-logos/brishty-mark-white.svg').toString()).toContain('fill="#f8fafc"');
        expect(read('images/brishty-logos/brishty-mark-navy.svg').toString()).toContain('fill="#1f2937"');
    });

    it('should have a favicon that does not depend on the tab colour, so it is visible on light and dark tabs', () => {
        // a white logo on a transparent background (the old favicon) is invisible on a light browser tab
        expect(read('favicon.svg').toString()).toMatch(/<rect[^>]*fill="#1f2937"/);
    });

    it('should have an Apple touch icon that is a 180 x 180 PNG', () => {
        const png = read('apple-touch-icon.png');

        expect(png.subarray(1, 4).toString()).toEqual('PNG');
        expect(png.readUInt32BE(16)).toEqual(180);
        expect(png.readUInt32BE(20)).toEqual(180);
    });

    it('should have a favicon.ico holding 16, 32 and 48 pixel images', () => {
        const ico = read('favicon.ico');

        expect(ico.readUInt16LE(0)).toEqual(0);
        expect(ico.readUInt16LE(2)).toEqual(1); // type: icon
        const count = ico.readUInt16LE(4);
        expect(count).toEqual(3);
        const sizes = Array.from({ length: count }, (_, index) => ico.readUInt8(6 + 16 * index)).sort((a, b) => a - b);
        expect(sizes).toEqual([16, 32, 48]);
    });

    it('should no longer ship the old third party logo files', () => {
        ['B-logos.jpeg', 'B-logos_black.png', 'B-logos_transparent.png', 'B-logos_white.png', 'logo_info.txt'].forEach(
            (file) => expect(fs.existsSync(publicFile('images/brishty-logos', file))).toBe(false),
        );
    });
});
