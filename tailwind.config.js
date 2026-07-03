/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E3B34',
        inkSoft: '#1C4F47',
        accent: '#F5A623',
        accentDark: '#CE7F08',
        cream: '#EDF2EF',
        line: '#DBE4E0',
        muted: '#5E6E69',
        text: '#16211F',
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { tag: '6px 14px 14px 6px' },
    },
  },
  plugins: [],
};
