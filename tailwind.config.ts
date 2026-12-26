import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/pages/**/*.{js,ts,jsx,tsx,mdx}', './src/components/**/*.{js,ts,jsx,tsx,mdx}', './src/app/**/*.{js,ts,jsx,tsx,mdx}'],
  plugins: [require('@tailwindcss/typography'), require('daisyui')],
  daisyui: {
    themes: [
      {
        dark: {
          primary: '#f9d72f',

          secondary: '#e0a82e',

          accent: '#dc8850',

          neutral: '#1f2024',

          // near black, with cards and bars stepping slightly lighter so they stay visible
          'base-100': '#0b0b0d',

          'base-200': '#151518',

          'base-300': '#212126',

          'base-content': '#e4e4e7',

          info: '#3abff8',

          success: '#36d399',

          warning: '#fbbd23',

          error: '#f87272'
        }
      },
      {
        light: {
          ...require('daisyui/src/theming/themes')['bumblebee'],
          neutral: '#36393e',
          'base-100': '#e7e5e4'
        }
      }
    ]
  }
};
export default config;
