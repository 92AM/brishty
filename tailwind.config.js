const { DARK_VARIANT_SELECTORS, NAVY, themeStyles, tailwindColours } = require('./theme/tokens');

module.exports = {
  content: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  // Dark mode follows the device unless the visitor chose a theme, see theme/tokens.js
  darkMode: ['variant', DARK_VARIANT_SELECTORS],
  // Tailwind 2 only applied filter utilities when an element also had the `filter` class, so the `drop-shadow-lg`
  // classes on the cards of the 404, 500, about, privacy policy and thanks pages never showed anything. Tailwind 3
  // applies them. Turned off to keep the pages looking as they do today, remove this to get the shadows the classes ask for.
  corePlugins: {
    dropShadow: false,
  },
  theme: {
    extend: {
      // named colours that follow the theme: bg-surface, text-ink, border-line ...
      colors: { ...tailwindColours(), navy: NAVY },
      backgroundImage: theme => ({
        'landscape': "url('/images/landscape.jpg')",
      }),
      zIndex: theme => ({
        '-10': '-10',
      }),
      // Tailwind 3 made the second layer of these shadows a little stronger than Tailwind 2. Keep the Tailwind 2 values
      // so the cards look as they did. Remove this to get the new defaults.
      boxShadow: {
        DEFAULT: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [
    // the colour variables that change with the theme
    function ({ addBase }) {
      addBase(themeStyles())
    },
  ],
}
