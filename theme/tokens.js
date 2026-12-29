/**
 * The colours of the site, as named colours that follow the theme: `bg-surface`, `text-ink`, `border-line` and so on.
 *
 * Each has a light and a dark value. The light values are exactly the plain Tailwind colours the site used before dark
 * mode (the comment on each says which), so the light theme looks as it always did. The dark values are chosen to be
 * readable on each other, which __tests__/theme-tokens.spec.ts checks with the WCAG contrast ratio.
 *
 * This file is the one place the colours are written down: the Tailwind config turns them into colour names and into
 * CSS variables (`--color-page` and so on) that change with the theme, and the tests read them from here too.
 */

/** @type {Record<string, { light: string, dark: string }>} */
const COLOURS = {
    // backgrounds
    page: { light: '#f3f4f6', dark: '#111827' }, // bg-gray-100: behind everything
    surface: { light: '#ffffff', dark: '#1f2937' }, // bg-white: cards, forms, the search bar
    sunken: { light: '#e5e7eb', dark: '#374151' }, // bg-gray-200: chips and placeholders on a surface

    // text
    heading: { light: '#000000', dark: '#ffffff' }, // text-black: titles of sections
    'ink-strong': { light: '#111827', dark: '#f9fafb' }, // text-gray-900: links and headings on cards
    ink: { light: '#1f2937', dark: '#f3f4f6' }, // text-gray-800: normal text
    muted: { light: '#374151', dark: '#d1d5db' }, // text-gray-700: secondary text
    faint: { light: '#6b7280', dark: '#9ca3af' }, // text-gray-500: small print
    subtle: { light: '#9ca3af', dark: '#9ca3af' }, // text-gray-400: labels (hard to read in the light theme, as before)
    link: { light: '#1e3a8a', dark: '#93c5fd' }, // text-blue-900: links in the text
    danger: { light: '#b91c1c', dark: '#f87171' }, // text-red-700: error messages
    'on-accent': { light: '#1f2937', dark: '#1f2937' }, // text-gray-800: on the teal hover colour, dark in both themes

    // lines
    line: { light: '#d1d5db', dark: '#4b5563' }, // border-gray-300: card borders
    'line-strong': { light: '#9ca3af', dark: '#6b7280' }, // border-gray-400: rules between sections
    divider: { light: '#6b7280', dark: '#6b7280' }, // divide-gray-500: dividers inside the weather details
};

/**
 * The dark navy blue of the things drawn on the map: the pins, the buttons, the index of the rain colours. It is the
 * same in the light theme and the dark theme, so it is not one of the named colours above, which follow the theme.
 * In the dark theme these things do not change colour, they get a white or light grey glow to lift them off the map.
 */
const NAVY = '#13294b';

/**
 * "Dark" for Tailwind's `dark:` variant: the device is set to dark and the visitor did not choose light, or the
 * visitor chose dark. The same two cases as the colour variables below, so they always agree.
 */
const DARK_VARIANT_SELECTORS = [
    '@media (prefers-color-scheme: dark) { &:not([data-theme="light"] *) }',
    '&:is([data-theme="dark"] *)',
];

/** '#1f2937' (or '#fff') as '31 41 55': the form Tailwind needs to be able to add an opacity (`bg-surface/90`). */
const toChannels = (hex) => {
    const digits = hex.replace('#', '');
    const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits;
    return [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16)).join(' ');
};

const variablesFor = (mode) =>
    Object.fromEntries(Object.entries(COLOURS).map(([name, value]) => [`--color-${name}`, toChannels(value[mode])]));

/**
 * The CSS variables for both themes, for Tailwind's `addBase`. Light is the default. Dark applies when the device is
 * dark (unless the visitor chose light, `data-theme="light"`) and when the visitor chose dark (`data-theme="dark"`).
 * `color-scheme: dark` makes the browser draw its own parts dark too: scroll bars, form fields and the canvas.
 *
 * @returns {Record<string, any>}
 */
const themeStyles = () => {
    const dark = { ...variablesFor('dark'), 'color-scheme': 'dark' };
    return {
        ':root': variablesFor('light'),
        '@media (prefers-color-scheme: dark)': { ':root:not([data-theme="light"])': dark },
        ':root[data-theme="dark"]': dark,
    };
};

/** The colour names for the Tailwind config: `surface` becomes `bg-surface`, `text-surface` and so on. */
const tailwindColours = () =>
    Object.fromEntries(Object.keys(COLOURS).map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`]));

module.exports = { COLOURS, DARK_VARIANT_SELECTORS, NAVY, themeStyles, tailwindColours, toChannels };
