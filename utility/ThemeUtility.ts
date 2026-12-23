/** The two colour themes of the site. Which one a visitor sees is their choice, or else what their device is set to. */
export type Theme = 'light' | 'dark';

/** What the server (and the first render in the browser, which has to match it) uses. */
export const DEFAULT_THEME: Theme = 'light';

export const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';
