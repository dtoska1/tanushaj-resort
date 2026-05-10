import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'tn-deep': '#0c0b09',
        'tn-warm': '#1a1814',
        'tn-card': '#232019',
        'tn-hover': '#2a2720',
        'tn-sand': '#c4a97d',
        'tn-sand-lt': '#d4bc94',
        'tn-cream': '#f5f0e8',
        'tn-muted': '#8a8070',
        'tn-dim': '#5a5347',
        'tn-border': 'rgba(196, 169, 125, 0.15)',
        'tn-border-a': 'rgba(196, 169, 125, 0.4)',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
