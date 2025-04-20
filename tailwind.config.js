export default {
	darkMode: ["class"],
	content: [
		"./src/**/*.{js,ts,jsx,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			backgroundColor: {
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: 'hsl(var(--primary))',
				secondary: 'hsl(var(--secondary))',
				muted: 'hsl(var(--muted))',
				accent: 'hsl(var(--accent))',
				popover: 'hsl(var(--popover))',
				card: 'hsl(var(--card))',
				header: '#212a39',
				'main-bg': '#1a1e2b',
				'card-bg': '#242d3d',
				'feature-bg': '#12151c',
			},
			textColor: {
				foreground: 'hsl(var(--foreground))',
				primary: '#bf3c1f',
				secondary: '#959ba8',
				white: '#f8fafc',
				muted: 'hsl(var(--muted))',
				'muted-foreground': 'hsl(var(--muted-foreground))',
				accent: 'hsl(var(--accent))',
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: '#bf3c1f',
					foreground: '#f8fafc'
				},
				secondary: {
					DEFAULT: '#959ba8',
					foreground: '#f8fafc'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				proxymarket: {
					50: '#fdf4f2',
					100: '#fae6e2',
					200: '#f5c7be',
					300: '#eda193',
					400: '#e26e59',
					500: '#bf3c1f',
					600: '#a32e15',
					700: '#862413',
					800: '#6e1d12',
					900: '#5b1a13',
					950: '#320b08',
				},
				dark: {
					DEFAULT: '#1a1e2b',
					100: '#12151c',
					200: '#1a1e2b',
					300: '#212a39',
					400: '#242d3d',
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")]
};
