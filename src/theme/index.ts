/**
 * CleanXpress Design System
 * Dark-themed robotics dashboard palette
 */

export const darkColors = {
  // Core surfaces
  background: '#0A0A0F',
  surface: '#14141C',
  surfaceLight: '#1E1E2A',
  surfaceBorder: '#2A2A3A',

  // Accent palette
  accent: '#00E5A0',
  accentDim: 'rgba(0, 229, 160, 0.15)',
  accentAlt: '#00B4D8',
  accentAltDim: 'rgba(0, 180, 216, 0.15)',

  // Semantic
  warning: '#FFB347',
  warningDim: 'rgba(255, 179, 71, 0.15)',
  critical: '#FF5C5C',
  criticalDim: 'rgba(255, 92, 92, 0.15)',
  info: '#5CA0FF',
  infoDim: 'rgba(92, 160, 255, 0.15)',
  success: '#00E5A0',

  // Text
  text: '#F0F0F5',
  textSecondary: '#8A8A9A',
  textMuted: '#55556A',

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const lightColors: typeof darkColors = {
  // Core surfaces
  background: '#F0F0F5',
  surface: '#FFFFFF',
  surfaceLight: '#F8F8FA',
  surfaceBorder: '#E0E0E8',

  // Accent palette
  accent: '#00C88C', // Slightly darker for light mode text contrast
  accentDim: 'rgba(0, 200, 140, 0.15)',
  accentAlt: '#009EBE',
  accentAltDim: 'rgba(0, 158, 190, 0.15)',

  // Semantic
  warning: '#F59E0B',
  warningDim: 'rgba(245, 158, 11, 0.15)',
  critical: '#EF4444',
  criticalDim: 'rgba(239, 68, 68, 0.15)',
  info: '#3B82F6',
  infoDim: 'rgba(59, 130, 246, 0.15)',
  success: '#00C88C',

  // Text
  text: '#111118',
  textSecondary: '#66667A',
  textMuted: '#9999AA',

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export type AppColors = typeof darkColors;

// Fallback for gradual migration
export const colors = darkColors;

// Maps robot states to colors
export const stateColors: Record<string, string> = {
  idle: '#8A8A9A',
  searching: '#00B4D8',
  detecting: '#FFB347',
  approaching: '#A78BFA',
  collecting: '#00E5A0',
  disposing: '#F472B6',
  charging: '#FBBF24',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const typography = {
  hero: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 40,
    letterSpacing: -1,
  },
  h1: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 28,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 22,
  },
  h3: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 18,
  },
  body: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 15,
  },
  bodyBold: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 15,
  },
  caption: {
    fontFamily: 'Outfit_500Medium',
    fontSize: 12,
  },
  small: {
    fontFamily: 'Outfit_500Medium',
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
};
