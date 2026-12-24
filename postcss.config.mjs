/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // the files of app/styles become one before Tailwind reads them, so that they share its layers
    "postcss-import": {},
    tailwindcss: {},
  },
}

export default config
