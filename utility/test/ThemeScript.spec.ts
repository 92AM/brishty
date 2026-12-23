import { THEME_INIT_SCRIPT } from '../ThemeScript';
import { THEME_STORAGE_KEY } from '../constants';

/**
 * This script runs in the head of every page, before the page is drawn, so that a dark choice does not flash white.
 * It is a string (not a function), as it is written into the page, so it is run here the way a browser would.
 */
const runScript = () => window.eval(THEME_INIT_SCRIPT);

describe('THEME_INIT_SCRIPT', () => {
    const theme = () => document.documentElement.getAttribute('data-theme');

    beforeEach(() => {
        window.localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
    });

    afterEach(() => jest.restoreAllMocks());

    it.each(['light', 'dark'])('should put the stored choice, %s, on the page', (choice) => {
        window.localStorage.setItem(THEME_STORAGE_KEY, choice);

        runScript();

        expect(theme()).toEqual(choice);
    });

    it('should leave the page alone when the visitor has not chosen, so it follows their device', () => {
        runScript();

        expect(theme()).toBeNull();
    });

    it.each(['blue', '', 'DARK', 'null'])('should ignore a stored value that is not a theme: "%s"', (value) => {
        window.localStorage.setItem(THEME_STORAGE_KEY, value);

        runScript();

        expect(theme()).toBeNull();
    });

    it('should not break the page when the storage cannot be read', () => {
        jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

        expect(runScript).not.toThrow();
        expect(theme()).toBeNull();
    });

    it('should read the same key the site writes the choice to', () => {
        expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    });
});
