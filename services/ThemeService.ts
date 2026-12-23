import { getDocument, getWindow } from './BrowserService';
import { THEME_STORAGE_KEY } from '../utility/constants';
import { isTheme, Theme } from '../utility/ThemeUtility';

// Every use of the browser storage and of `matchMedia` is wrapped in try / catch: reading or writing the storage can
// throw (Safari private mode, blocked site data) and old browsers have no `matchMedia`. The site has to work without.

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const THEME_ATTRIBUTE = 'data-theme';

export const getStoredTheme = (): Theme | undefined => {
    try {
        const storedTheme = getWindow().localStorage.getItem(THEME_STORAGE_KEY);
        return isTheme(storedTheme) ? storedTheme : undefined;
    } catch (err) {
        return undefined;
    }
};

export const storeTheme = (theme: Theme): void => {
    try {
        getWindow().localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (err) {
        // The choice only lasts until the page is closed.
    }
};

/** What the device of the visitor is set to. */
export const getSystemTheme = (): Theme => {
    try {
        return getWindow().matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
    } catch (err) {
        return 'light';
    }
};

/** Puts the theme on the page, where the style sheet picks it up: `<html data-theme="dark">`. */
export const applyTheme = (theme: Theme): void => {
    getDocument().documentElement.setAttribute(THEME_ATTRIBUTE, theme);
};

/**
 * The theme the visitor chose, if they did: the one on the page (put there by the page script, or by `applyTheme`),
 * or else the one in the storage. Nothing when they never chose.
 */
export const getChosenTheme = (): Theme | undefined => {
    const themeOnThePage = getDocument().documentElement.getAttribute(THEME_ATTRIBUTE);
    return isTheme(themeOnThePage) ? themeOnThePage : getStoredTheme();
};

/** The theme the visitor sees: their choice, or else what their device is set to. */
export const getCurrentTheme = (): Theme => getChosenTheme() ?? getSystemTheme();

/** Calls `onChange` when the device changes its colour setting. Gives back a function that stops listening. */
export const watchSystemTheme = (onChange: (theme: Theme) => void): (() => void) => {
    try {
        const query = getWindow().matchMedia(DARK_SCHEME_QUERY);
        const listener = (event: { matches: boolean }) => onChange(event.matches ? 'dark' : 'light');
        query.addEventListener('change', listener);
        return () => query.removeEventListener('change', listener);
    } catch (err) {
        return () => undefined;
    }
};
