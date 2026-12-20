import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'Segoe UI', 'system-ui', 'sans-serif'],
        display: ['var(--font-sora)', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['var(--font-dm-mono)', 'ui-monospace', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'q-sm': '0 1px 2px rgba(28,27,25,0.04), 0 2px 8px rgba(28,27,25,0.04)',
        'q-md': '0 6px 20px rgba(28,27,25,0.10), 0 1px 3px rgba(28,27,25,0.05)',
        'q-lg': '0 16px 40px rgba(23,23,27,0.16), 0 4px 10px rgba(23,23,27,0.08)',
        'q-nav': '0 -4px 20px rgba(28,27,25,0.06)',
        'q-accent': '0 8px 20px rgba(227,168,43,0.40)',
        'q-focus': '0 0 0 2px #FAF8F4, 0 0 0 4px #E3A82B',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        'q-lg': '20px',
        'q-xl': '28px',
      },
      colors: {
        ink: {
          50: '#F2F2F4',
          100: '#E6E6EA',
          200: '#C9C9D1',
          400: '#7A7A86',
          600: '#3A3A42',
          800: '#232329',
          900: '#17171B',
        },
        turmeric: {
          50: '#FDF6E3',
          100: '#FBEFD0',
          200: '#F5D98F',
          400: '#EBBE4E',
          500: '#E3A82B',
          600: '#C48D1C',
          800: '#7A560E',
          900: '#4A3408',
          ink: '#1C1B19',
        },
        bone: '#F5F3EE',
        surface: { 0: '#FAF8F4', 1: '#F3F0E9' },
        tint: {
          sand: '#FBF1DC',
          peach: '#FDE6D8',
          sky: '#E4EEF8',
          lilac: '#EEE7F6',
          rose: '#FBE5E8',
          butter: '#FFF4C7',
        },
        success: { 100: '#E3EBFA', 500: '#2456C7', 800: '#12327D' },
        warning: { 100: '#FBE9D8', 500: '#B8631B', 800: '#6B3708' },
        info: { 100: '#ECEDF2', 500: '#5B6478', 800: '#343A4A' },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
