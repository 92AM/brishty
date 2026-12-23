module.exports = {
  content: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  // Tailwind 2 only applied filter utilities when an element also had the `filter` class, so the `drop-shadow-lg`
  // classes on the cards of the 404, 500, about, privacy policy and thanks pages never showed anything. Tailwind 3
  // applies them. Turned off to keep the pages looking as they do today, remove this to get the shadows the classes ask for.
  corePlugins: {
    dropShadow: false,
  },
  theme: {
    extend: {
      backgroundImage: theme => ({
        'landscape': "url('/images/landscape.jpg')",
      }),
      zIndex: theme => ({
        '-10': '-10',
      })
    },
  },
  plugins: [],
}
