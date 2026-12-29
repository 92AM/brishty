import colors from 'tailwindcss/colors';
import tailwindConfig from '../tailwind.config';
import { COLOURS, DARK_VARIANT_SELECTORS, NAVY, themeStyles, toChannels } from '../theme/tokens';

/**
 * The colours of the site are a small set of named colours (`bg-surface`, `text-ink`, ...), each with a light and a
 * dark value. The light values are the Tailwind colours the site used before dark mode, so the light theme looks as
 * it always did; the dark values have to be readable, which is checked here with the WCAG contrast ratio.
 */

const TAILWIND_COLOUR_BEFORE_DARK_MODE: Record<string, string> = {
    page: colors.gray[100], // bg-gray-100
    surface: colors.white, // bg-white
    sunken: colors.gray[200], // bg-gray-200
    heading: colors.black, // text-black
    'ink-strong': colors.gray[900], // text-gray-900
    ink: colors.gray[800], // text-gray-800
    muted: colors.gray[700], // text-gray-700
    faint: colors.gray[500], // text-gray-500
    subtle: colors.gray[400], // text-gray-400
    line: colors.gray[300], // border-gray-300
    'line-strong': colors.gray[400], // border-gray-400
    divider: colors.gray[500], // divide-gray-500
    link: colors.blue[900], // text-blue-900
    danger: colors.red[700], // text-red-700
    'on-accent': colors.gray[800], // text on the teal hover colour
};

const luminance = (hex: string): number => {
    const [red, green, blue] = toChannels(hex)
        .split(' ')
        .map((channel) => {
            const value = Number(channel) / 255;
            return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
        });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastRatio = (first: string, second: string): number => {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
};

// Which text colour is drawn on which background in the pages. Everything is held to the AA level for body text.
const TEXT_ON_BACKGROUND: [text: string, background: string][] = [
    ['heading', 'page'],
    ['heading', 'surface'],
    ['ink-strong', 'page'],
    ['ink-strong', 'surface'],
    ['ink', 'page'],
    ['ink', 'surface'],
    ['ink', 'sunken'],
    ['muted', 'page'],
    ['muted', 'surface'],
    ['faint', 'surface'],
    ['link', 'page'],
    ['link', 'surface'],
    ['danger', 'surface'],
];
const AA = 4.5;

describe('colour tokens', () => {
    const names = Object.keys(TAILWIND_COLOUR_BEFORE_DARK_MODE);

    it('should have a light and a dark value for every colour the site uses', () => {
        expect(Object.keys(COLOURS).sort()).toEqual([...names].sort());
        names.forEach((name) => {
            expect(COLOURS[name].light).toMatch(/^#[0-9a-f]{6}$/i);
            expect(COLOURS[name].dark).toMatch(/^#[0-9a-f]{6}$/i);
        });
    });

    describe('the light theme', () => {
        it.each(names)('should keep the colour %s exactly as it was before dark mode', (name) => {
            expect(toChannels(COLOURS[name].light)).toEqual(toChannels(TAILWIND_COLOUR_BEFORE_DARK_MODE[name]));
        });

        it.each(TEXT_ON_BACKGROUND)('should be readable: %s text on %s', (text, background) => {
            expect(contrastRatio(COLOURS[text].light, COLOURS[background].light)).toBeGreaterThanOrEqual(AA);
        });

        it('should keep the light grey labels as they were, even though they are hard to read', () => {
            // A known weakness of the existing design (WeatherDescriptionItem). Kept so the light theme does not
            // change; it is the one colour pair that is allowed to be below AA, and only in the light theme.
            expect(contrastRatio(COLOURS.subtle.light, COLOURS.page.light)).toBeLessThan(AA);
        });
    });

    describe('the dark theme', () => {
        it.each(TEXT_ON_BACKGROUND)('should be readable: %s text on %s', (text, background) => {
            expect(contrastRatio(COLOURS[text].dark, COLOURS[background].dark)).toBeGreaterThanOrEqual(AA);
        });

        it('should make the grey labels readable too', () => {
            expect(contrastRatio(COLOURS.subtle.dark, COLOURS.page.dark)).toBeGreaterThanOrEqual(AA);
            expect(contrastRatio(COLOURS.subtle.dark, COLOURS.surface.dark)).toBeGreaterThanOrEqual(AA);
        });

        it('should keep the text on the teal hover colour dark, as teal is light', () => {
            expect(contrastRatio(COLOURS['on-accent'].dark, colors.teal[400])).toBeGreaterThanOrEqual(AA);
        });

        it('should make the cards stand out from the page, and the borders from the cards', () => {
            expect(COLOURS.surface.dark).not.toEqual(COLOURS.page.dark);
            expect(contrastRatio(COLOURS.line.dark, COLOURS.surface.dark)).toBeGreaterThanOrEqual(1.5);
        });
    });
});

describe('the style sheet the tokens produce', () => {
    const styles = themeStyles();
    const mediaBlock = styles['@media (prefers-color-scheme: dark)'][':root:not([data-theme="light"])'];
    const chosenBlock = styles[':root[data-theme="dark"]'];

    it('should define every colour for the light theme on the page root', () => {
        Object.entries(COLOURS).forEach(([name, value]) => {
            expect(styles[':root'][`--color-${name}`]).toEqual(toChannels(value.light));
        });
    });

    it('should define every colour for the dark theme when the visitor chose dark', () => {
        Object.entries(COLOURS).forEach(([name, value]) => {
            expect(chosenBlock[`--color-${name}`]).toEqual(toChannels(value.dark));
        });
    });

    it('should use the dark colours when the device is set to dark, unless the visitor chose light', () => {
        expect(mediaBlock).toEqual(chosenBlock);
    });

    it('should tell the browser the page is dark, so scroll bars, form fields and the canvas match', () => {
        expect(chosenBlock['color-scheme']).toEqual('dark');
        expect(styles[':root']['color-scheme']).toBeUndefined();
    });
});

describe('the Tailwind config', () => {
    const extension = tailwindConfig.theme.extend as any;

    it.each(Object.keys(COLOURS))('should offer the colour %s, that follows the theme', (name) => {
        expect(extension.colors[name]).toEqual(`rgb(var(--color-${name}) / <alpha-value>)`);
    });

    it('should turn dark mode on when the device is dark (unless light was chosen) or dark was chosen', () => {
        expect(tailwindConfig.darkMode).toEqual(['variant', DARK_VARIANT_SELECTORS]);
        expect(DARK_VARIANT_SELECTORS).toEqual([
            '@media (prefers-color-scheme: dark) { &:not([data-theme="light"] *) }',
            '&:is([data-theme="dark"] *)',
        ]);
    });

    it('should add the colour variables to the page', () => {
        expect(tailwindConfig.plugins).toHaveLength(1);
    });
});

describe('the navy of the map overlays', () => {
    // The pins, the buttons and the index on the map are all this navy blue, in the light theme and in the dark theme.
    const [red, green, blue] = toChannels(NAVY).split(' ').map(Number);

    it('should be offered by Tailwind as navy: bg-navy, fill-navy, border-navy', () => {
        expect((tailwindConfig.theme.extend as any).colors.navy).toEqual(NAVY);
    });

    it('should be a navy blue, and not the black it replaces', () => {
        // clearly more blue than red or green, as black and dark grey are not
        expect(blue).toBeGreaterThanOrEqual(red * 2);
        expect(blue - green).toBeGreaterThanOrEqual(25);
        expect(NAVY.toLowerCase()).not.toEqual('#1f2937');
    });

    it('should still be dark enough for white text, and for the light grey small print', () => {
        expect(contrastRatio('#ffffff', NAVY)).toBeGreaterThanOrEqual(12);
        expect(contrastRatio(colors.gray[100], NAVY)).toBeGreaterThanOrEqual(10);
        expect(contrastRatio(colors.gray[300], NAVY)).toBeGreaterThanOrEqual(7);
    });
});
