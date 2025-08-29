import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'ass-gradient': 'linear-gradient(138deg, #17193F 26.48%, rgba(25, 27, 68, 0.50) 48.68%, rgba(60, 65, 165, 0.70) 81.92%)'
      },
      backgroundColor: {
        'ass-button': 'rgba(136, 208, 209, 0.80)'
      },
      fontFamily: {
        outfit: ['var(--font-outfit)', 'sans-serif'],
        oswald: ['var(--font-oswald)', 'sans-serif'],
        aBeeZee: ['var(--font-ABeeZee)', 'sans-serif'],
        parisienne: ['var(--font-parisienne)', 'sans-serif'],
        nicoMoji: ['var(--font-nicomoji)', 'sans-serif'],
        metal: ['var(--font-metal)', 'sans-serif'],
        imprintMTShadow: ['var(--font-imprintMTShadow)', 'sans-serif'],
        'geist-sans': ['var(--font-geist-sans)', 'sans-serif'],
      },
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        brand: '#88D0D1',
        brandAlt: '#17193F'
      },
      boxShadow: {
        'brand-glow': '0 0 25px 0 rgba(136,208,209,0.35)'
      }
    }
  },
  plugins: [],
};

export default config;
