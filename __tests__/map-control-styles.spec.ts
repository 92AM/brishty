import { Root } from 'postcss';
import { glowLayers, isUniformLightGlow } from '../components/test/glow';
import {
    compileCustomStyles,
    darkDeclarations,
    declarationsInBothThemes,
    IF_DARK_WAS_CHOSEN,
    IF_DEVICE_IS_DARK,
} from './helpers/customStyles';

/**
 * The controls on the map are one matching set: the zoom buttons and the layers menu that Leaflet draws, and our own
 * expand and reset buttons (a .leaflet-bar group, like the zoom buttons). All dark navy with white icons, the same size
 * and corners, in both themes; only the shadow that lifts them off the map changes.
 */
const GROUP = '.leaflet-container .leaflet-control.leaflet-bar';
const LAYERS = '.leaflet-container .leaflet-control.leaflet-control-layers';
const TOGGLE = `${LAYERS} .leaflet-control-layers-toggle`;
const NAVY_CHANNELS = '19 41 75'; // #13294b
const POPUP = '.leaflet-container .leaflet-popup-content-wrapper';
const TIP = '.leaflet-container .leaflet-popup-tip';

describe('the controls on the map', () => {
    let root: Root;

    beforeAll(async () => {
        root = await compileCustomStyles();
    });

    it.each([GROUP, LAYERS])('should make %s dark navy with white content, rounded and lifted', (selector) => {
        const style = declarationsInBothThemes(root, selector);

        expect(style['background-color']?.value).toContain(NAVY_CHANNELS);
        expect(style.color?.value).toContain('255 255 255');
        expect(style['border-radius']?.value).toEqual('10px');
        expect(style['box-shadow']?.value).toContain('rgba(0, 0, 0');
    });

    it.each([`${GROUP} a`, `${GROUP} button`])('should keep %s navy, not the white Leaflet gives it', (selector) => {
        const style = declarationsInBothThemes(root, selector);

        expect(style['background-color']?.value).toContain(NAVY_CHANNELS);
        expect(style.color?.value).toContain('255 255 255');
    });

    it.each([`${GROUP} a`, `${GROUP} button`, TOGGLE])('should make %s 36px square, like the others', (selector) => {
        const style = declarationsInBothThemes(root, selector);

        expect(style.width?.value).toEqual('36px');
        expect(style.height?.value).toEqual('36px');
    });

    it('should make the pop-ups navy cards with white text and a navy tip, like the buttons', () => {
        const card = declarationsInBothThemes(root, POPUP);

        expect(card['background-color']?.value).toContain(NAVY_CHANNELS);
        expect(card.color?.value).toContain('255 255 255');
        expect(card['box-shadow']?.value).toContain('rgba(0, 0, 0');
        expect(declarationsInBothThemes(root, TIP)['background-color']?.value).toContain(NAVY_CHANNELS);
    });

    it('should draw the layers icon in white, to show on navy', () => {
        const image = declarationsInBothThemes(root, TOGGLE)['background-image']?.value;

        expect(image).toContain('data:image/svg+xml');
        expect(image).toContain("stroke='white'");
    });

    it.each([
        ['the device is dark', IF_DEVICE_IS_DARK],
        ['the visitor chose dark', IF_DARK_WAS_CHOSEN],
    ])('should stay navy when %s, with a light glow the same on every side', (_when, suffix) => {
        [GROUP, LAYERS, POPUP].forEach((selector) => {
            const dark = darkDeclarations(root, selector, suffix);

            expect(dark['background-color']).toBeUndefined();
            expect(isUniformLightGlow(glowLayers((dark['--tw-shadow']?.value ?? '').replace(/ /g, '_')))).toBe(true);
        });
    });
});
