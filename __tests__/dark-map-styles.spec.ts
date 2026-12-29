import { Root } from 'postcss';
import {
    compileCustomStyles,
    darkDeclarations,
    IF_DARK_WAS_CHOSEN,
    IF_DEVICE_IS_DARK,
    selectorsOf,
} from './helpers/customStyles';

/**
 * Leaflet draws the zoom buttons, the layers menu, the pop-ups and the credit line itself, and its own style sheet makes
 * them white. styles/customStyles.css gives them a dark look. The rules are written with Tailwind's `dark:`, so they only
 * apply in dark mode and the light theme stays as Leaflet draws it. The style sheet is compiled the way the build does it
 * (see helpers/customStyles.ts), and the rules that come out are checked.
 */

const usesColour = (value: string | undefined, token: string) => (value ?? '').includes(`var(--color-${token})`);

// [what Leaflet draws, the CSS property, the colour it gets in dark mode]
const DARK_LOOK: [selector: string, property: string, token: string][] = [
    ['.leaflet-container', 'background-color', 'page'],
    ['.leaflet-bar a', 'background-color', 'surface'],
    ['.leaflet-bar a', 'color', 'ink'],
    ['.leaflet-bar a', 'border-color', 'line'],
    ['.leaflet-bar a:hover', 'background-color', 'sunken'],
    ['.leaflet-bar a:focus', 'background-color', 'sunken'],
    ['.leaflet-bar a.leaflet-disabled', 'background-color', 'sunken'],
    ['.leaflet-bar a.leaflet-disabled', 'color', 'faint'],
    ['.leaflet-control-layers', 'background-color', 'surface'],
    ['.leaflet-control-layers', 'color', 'ink'],
    ['.leaflet-control-layers-separator', 'border-color', 'line'],
    ['.leaflet-popup-content-wrapper', 'background-color', 'surface'],
    ['.leaflet-popup-content-wrapper', 'color', 'ink'],
    ['.leaflet-popup-tip', 'background-color', 'surface'],
    ['.leaflet-container a.leaflet-popup-close-button', 'color', 'faint'],
    ['.leaflet-container a.leaflet-popup-close-button:hover', 'color', 'ink'],
    ['.leaflet-container .leaflet-control-attribution', 'background-color', 'surface'],
    ['.leaflet-container .leaflet-control-attribution', 'color', 'muted'],
    ['.leaflet-container .leaflet-control-attribution a', 'color', 'link'],
];

describe('dark mode styles of the map', () => {
    let root: Root;

    beforeAll(async () => {
        root = await compileCustomStyles();
    });

    describe.each([
        ['the device is dark, and the visitor did not choose light', IF_DEVICE_IS_DARK],
        ['the visitor chose dark', IF_DARK_WAS_CHOSEN],
    ])('when %s', (_when, suffix) => {
        it.each(DARK_LOOK)(
            'should draw %s in the dark theme with its %s as the %s colour',
            (selector, property, token) => {
                expect(usesColour(darkDeclarations(root, selector, suffix)[property]?.value, token)).toBe(true);
            },
        );

        it('should turn the icon of the layers menu white, as it is a dark picture', () => {
            const toggle = darkDeclarations(root, '.leaflet-control-layers-toggle', suffix);

            expect(toggle['--tw-invert']?.value).toEqual('invert(100%)');
        });
    });

    it('should only apply in dark mode: no rule for the map widgets works in the light theme', () => {
        const lightRules: string[] = [];
        root.walkRules((rule) => {
            selectorsOf(rule)
                .filter((selector) => selector.includes('.leaflet-'))
                .filter((selector) => !selector.endsWith(IF_DEVICE_IS_DARK) && !selector.endsWith(IF_DARK_WAS_CHOSEN))
                .forEach((selector) => lightRules.push(selector));
        });

        expect(lightRules).toEqual([]);
    });

    it('should only use the dark rules for a device that is dark inside a media query for dark', () => {
        const forDarkDevices: string[] = [];
        const notInDarkMediaQuery: string[] = [];
        root.walkRules((rule) => {
            if (selectorsOf(rule).some((selector) => selector.endsWith(IF_DEVICE_IS_DARK))) {
                forDarkDevices.push(rule.selector);
                const media = rule.parent?.type === 'atrule' ? (rule.parent as any).params : undefined;
                if (media !== '(prefers-color-scheme: dark)') {
                    notInDarkMediaQuery.push(rule.selector);
                }
            }
        });

        expect(forDarkDevices.length).toBeGreaterThan(10);
        expect(notInDarkMediaQuery).toEqual([]);
    });
});
