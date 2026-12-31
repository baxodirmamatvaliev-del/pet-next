import { createTheme } from '@mui/material/styles';
import type { PaletteOptions } from '@mui/material/styles';
import { colors, darkColors } from '../../libs/theme/colors';
import type { useTranslation } from '../../libs/i18n';

// Ikkala tema MUI komponentlari va SCSS uchun bir xil palette’dan olinadi.
const palette = (values: Record<keyof typeof colors, string>): PaletteOptions => ({
	divider: values.border,
	success: { main: values['success-text'] },
	warning: { main: values['warning-text'] },
	error: { main: values['error-text'] },
	info: { main: values['info-text'] },
	primary: {
		main: values.primary,
		contrastText: values['filled-action-text'],
	},
	secondary: {
		main: values.secondary,
	},
	background: {
		default: values.canvas,
		paper: values.surface,
	},
	text: {
		primary: values.ink,
		secondary: values.muted,
		disabled: values['text-disabled'],
	},
});

export const createAppTheme = (t: ReturnType<typeof useTranslation>['t']) => createTheme({
	cssVariables: { colorSchemeSelector: '[data-mui-color-scheme="%s"]' },
	colorSchemes: {
		light: { palette: palette(colors) },
		dark: { palette: palette(darkColors) },
	},
	typography: {
		fontFamily: '"Apple SD Gothic Neo", "Malgun Gothic", Arial, sans-serif',
		fontWeightRegular: 400,
		fontWeightMedium: 500,
		fontWeightBold: 700,
		body1: { fontSize: 16, lineHeight: 1.5 },
		body2: { fontSize: 14, lineHeight: 1.5 },
		h1: { fontSize: 'clamp(32px, 3vw, 48px)', fontWeight: 700, lineHeight: 1.2 },
		h2: { fontSize: 'clamp(26px, 2.5vw, 34px)', fontWeight: 700, lineHeight: 1.25 },
		h3: { fontSize: 24, fontWeight: 600, lineHeight: 1.3 },
	},
	components: {
		// Sahifalash va yulduzli bahoning screen reader matnlari ham joriy tilda.
		MuiPagination: {
			defaultProps: {
				'aria-label': t('mui.pagination'),
				getItemAriaLabel: (type, page, selected) => {
					if (type === 'page') return t(selected ? 'mui.currentPage' : 'mui.page', { page: page ?? 1 });
					if (type === 'first') return t('mui.firstPage');
					if (type === 'last') return t('mui.lastPage');
					return t(type === 'next' ? 'mui.nextPage' : 'mui.previousPage');
				},
			},
		},
		MuiRating: {
			defaultProps: {
				getLabelText: (count) => t('mui.rating', { count }),
				emptyLabelText: t('mui.emptyRating'),
			},
		},
		MuiButton: {
			styleOverrides: {
				root: {
					textTransform: 'none',
					boxShadow: 'none',
					borderRadius: 'var(--pet-radius-control)',
					minHeight: 'var(--pet-control-height-md)',
					'&:focus-visible': { outline: 'var(--pet-focus-ring)', outlineOffset: 2 },
				},
				containedPrimary: {
					backgroundColor: 'var(--pet-primary-fill)',
					color: 'var(--pet-filled-action-text)',
					'&:hover': { backgroundColor: 'var(--pet-primary-hover)' },
				},
				containedSecondary: {
					backgroundColor: 'var(--pet-secondary-fill)',
					color: 'var(--pet-on-dark)',
				},
			},
		},
		MuiOutlinedInput: {
			styleOverrides: {
				root: {
					borderRadius: 'var(--pet-radius-control)',
				},
			},
		},
		MuiCheckbox: {
			defaultProps: {
				color: 'primary',
			},
		},
		MuiPaper: {
			styleOverrides: { root: { backgroundImage: 'none' } },
		},
	},
});
