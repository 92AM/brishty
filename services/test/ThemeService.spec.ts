import {
    applyTheme,
    getChosenTheme,
    getCurrentTheme,
    getStoredTheme,
    getSystemTheme,
    storeTheme,
    watchSystemTheme,
} from '../ThemeService';
import { THEME_STORAGE_KEY } from '../../utility/constants';
import { mockSystemTheme, removeMatchMedia } from '../../utility/test/systemTheme';

describe('ThemeService', () => {
    const page = document.documentElement;

    const blockTheStorage = () =>
        jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

    beforeEach(() => {
        window.localStorage.clear();
        page.removeAttribute('data-theme');
    });

    afterEach(() => {
        jest.restoreAllMocks();
        removeMatchMedia();
    });

    describe('getStoredTheme', () => {
        it.each(['light', 'dark'])('should give the stored choice, %s', (choice) => {
            window.localStorage.setItem(THEME_STORAGE_KEY, choice);

            expect(getStoredTheme()).toEqual(choice);
        });

        it('should give nothing when the visitor has not chosen', () => {
            expect(getStoredTheme()).toBeUndefined();
        });

        it.each(['blue', '', 'Dark'])('should give nothing for a stored value that is not a theme: "%s"', (value) => {
            window.localStorage.setItem(THEME_STORAGE_KEY, value);

            expect(getStoredTheme()).toBeUndefined();
        });

        it('should give nothing when the storage cannot be read', () => {
            blockTheStorage();

            expect(getStoredTheme()).toBeUndefined();
        });
    });

    describe('storeTheme', () => {
        it('should remember the choice', () => {
            storeTheme('dark');

            expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toEqual('dark');
        });

        it('should not fail when the storage cannot be written', () => {
            blockTheStorage();

            expect(() => storeTheme('dark')).not.toThrow();
        });
    });

    describe('getSystemTheme', () => {
        it('should be dark when the device is set to dark', () => {
            mockSystemTheme(true);

            expect(getSystemTheme()).toEqual('dark');
        });

        it('should be light when the device is set to light', () => {
            mockSystemTheme(false);

            expect(getSystemTheme()).toEqual('light');
        });

        it('should ask about the dark colour scheme', () => {
            mockSystemTheme(false);

            getSystemTheme();

            expect(window.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
        });

        it('should be light when the browser cannot say', () => {
            expect(window.matchMedia).toBeUndefined();

            expect(getSystemTheme()).toEqual('light');
        });

        it('should be light when asking fails', () => {
            Object.defineProperty(window, 'matchMedia', {
                configurable: true,
                value: () => {
                    throw new Error('not supported');
                },
            });

            expect(getSystemTheme()).toEqual('light');
        });
    });

    describe('applyTheme', () => {
        it.each(['light', 'dark'] as const)('should put %s on the page', (theme) => {
            applyTheme(theme);

            expect(page).toHaveAttribute('data-theme', theme);
        });

        it('should replace the theme that was there', () => {
            applyTheme('dark');
            applyTheme('light');

            expect(page).toHaveAttribute('data-theme', 'light');
        });
    });

    describe('getChosenTheme', () => {
        it('should give nothing when nobody chose', () => {
            expect(getChosenTheme()).toBeUndefined();
        });

        it('should give the theme on the page, which is what the visitor sees', () => {
            window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
            page.setAttribute('data-theme', 'dark');

            expect(getChosenTheme()).toEqual('dark');
        });

        it('should give the stored choice when the page has none, e.g. the page script did not run', () => {
            window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');

            expect(getChosenTheme()).toEqual('dark');
        });

        it('should ignore a theme on the page that is not one of ours', () => {
            page.setAttribute('data-theme', 'sepia');

            expect(getChosenTheme()).toBeUndefined();
        });
    });

    describe('getCurrentTheme', () => {
        it('should follow the device when nobody chose', () => {
            mockSystemTheme(true);

            expect(getCurrentTheme()).toEqual('dark');
        });

        it('should prefer the choice over the device', () => {
            mockSystemTheme(true);
            page.setAttribute('data-theme', 'light');

            expect(getCurrentTheme()).toEqual('light');
        });
    });

    describe('watchSystemTheme', () => {
        it('should say when the device changes to dark or back to light', () => {
            const system = mockSystemTheme(false);
            const onChange = jest.fn();
            watchSystemTheme(onChange);

            system.change(true);
            system.change(false);

            expect(onChange.mock.calls).toEqual([['dark'], ['light']]);
        });

        it('should stop listening when told to', () => {
            const system = mockSystemTheme(false);
            const onChange = jest.fn();
            const stop = watchSystemTheme(onChange);

            stop();
            system.change(true);

            expect(onChange).not.toHaveBeenCalled();
            expect(system.listenerCount()).toEqual(0);
        });

        it('should do nothing, and not fail, when the browser cannot say', () => {
            const stop = watchSystemTheme(jest.fn());

            expect(stop).not.toThrow();
        });
    });
});
