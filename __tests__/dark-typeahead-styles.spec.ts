import { Root } from 'postcss';
import { COLOURS, toChannels } from '../theme/tokens';
import {
    compileCustomStyles,
    darkDeclarations,
    IF_DARK_WAS_CHOSEN,
    IF_DEVICE_IS_DARK,
    selectorsOf,
} from './helpers/customStyles';

/**
 * The location search draws a second, see-through input over the real one, to show the rest of the suggested text in
 * grey (`.rbt-input-hint`). The library writes its colour on the element itself, black at 54%, which is fine on a light
 * page. On a dark page that black text lands on top of the letters being typed and dims them, and the rest of the
 * suggestion is almost invisible. styles/customStyles.css gives the hint a see-through light colour in dark mode.
 * The style sheet is compiled the way the build does it (see helpers/customStyles.ts), and the rules are checked.
 */

const channels = (hex: string): number[] => toChannels(hex).split(' ').map(Number);
const luminance = (rgb: number[]): number => {
    const [red, green, blue] = rgb.map((channel) => {
        const value = channel / 255;
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (first: number[], second: number[]): number => {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
};
/** A colour with some opacity, drawn over another colour */
const over = (top: number[], opacity: number, below: number[]): number[] =>
    top.map((channel, index) => channel * opacity + below[index] * (1 - opacity));

describe('the hint in the location search, in dark mode', () => {
    let root: Root;

    beforeAll(async () => {
        root = await compileCustomStyles();
    });

    describe.each([
        ['the device is dark, and the visitor did not choose light', IF_DEVICE_IS_DARK],
        ['the visitor chose dark', IF_DARK_WAS_CHOSEN],
    ])('when %s', (_when, suffix) => {
        const colour = () => darkDeclarations(root, '.rbt-input-hint', suffix).color;
        // the opacity in rgb(var(--color-ink) / 0.6)
        const opacity = () => Number(/\/\s*([\d.]+)\)/.exec(colour()?.value ?? '')?.[1]);

        it('should draw the hint in the light text colour of the page, with some opacity', () => {
            expect(colour()?.value).toContain('var(--color-ink)');
            expect(opacity()).toBeGreaterThan(0.3);
            expect(opacity()).toBeLessThan(0.9);
        });

        it('should win over the colour the library writes on the element itself', () => {
            expect(colour()?.important).toBe(true);
        });

        it('should leave the typed letters as light as they were, as the hint is drawn over them', () => {
            // the typed text is the muted text colour, and the hint is drawn on top of it: the result must not be darker
            const typed = channels(COLOURS.muted.dark);
            const typedUnderHint = over(channels(COLOURS.ink.dark), opacity(), typed);

            expect(luminance(typedUnderHint)).toBeGreaterThanOrEqual(luminance(typed));
        });

        it('should keep the rest of the suggestion readable on the dark search box', () => {
            const box = channels(COLOURS.sunken.dark);
            const hint = over(channels(COLOURS.ink.dark), opacity(), box);

            expect(contrast(hint, box)).toBeGreaterThanOrEqual(4.5);
        });

        it('should still show the typed letters more clearly than the rest of the suggestion', () => {
            const box = channels(COLOURS.sunken.dark);
            const typed = channels(COLOURS.muted.dark);
            const hint = over(channels(COLOURS.ink.dark), opacity(), box);

            expect(contrast(typed, box)).toBeGreaterThan(contrast(hint, box));
        });
    });

    it('should only apply in dark mode: the hint is as the library draws it in the light theme', () => {
        const lightRules: string[] = [];
        root.walkRules((rule) => {
            selectorsOf(rule)
                .filter((selector) => selector.includes('.rbt-input-hint'))
                .filter((selector) => !selector.endsWith(IF_DEVICE_IS_DARK) && !selector.endsWith(IF_DARK_WAS_CHOSEN))
                .forEach((selector) => lightRules.push(selector));
        });

        expect(lightRules).toEqual([]);
    });
});
