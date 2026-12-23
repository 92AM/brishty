import { THEME_STORAGE_KEY } from './constants';

/**
 * A script for the head of every page. It runs before the page is drawn and puts the theme the visitor chose on the
 * page (`<html data-theme="dark">`), so that someone who chose dark does not see the page flash white first. With no
 * choice it does nothing, and the style sheet follows the colour setting of the device on its own, with no script.
 *
 * It is plain JavaScript in a string, as it is written straight into the page. Reading the storage can throw (blocked
 * site data), and then the page simply follows the device.
 */
export const THEME_INIT_SCRIPT =
    `(function(){try{var theme=window.localStorage.getItem('${THEME_STORAGE_KEY}');` +
    `if(theme==='light'||theme==='dark'){document.documentElement.setAttribute('data-theme',theme);}}catch(e){}})();`;
