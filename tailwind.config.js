module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'dark-bg-start': '#130905',
        'dark-bg-end':   '#271b12',
        'dark-accent-1': '#141723', // card/overlay
        'accent-black':  '#000000',
        'accent-gold':   '#ad7c55',
        'text-primary':  '#e0c9b8',
        'text-secondary':'#a27e6f',
      },
      backgroundImage: {
        darkgradient:   'linear-gradient(135deg, #130905 0%, #271b12 90%, #141723 100%)',
        accentgradient: 'linear-gradient(90deg, #000000 0%, #ad7c55 100%)',
      },
      keyframes: {
        fadeInUp: {
          '0%':   { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeInUp: 'fadeInUp 0.6s cubic-bezier(.52,.34,.34,1.41) forwards',
      },
    },
  },
  plugins: [],
};
