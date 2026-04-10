import React, { createContext, useContext, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, AppColors } from '../theme';
import { useApp } from './AppContext';

interface ThemeContextValue {
  colors: AppColors;
  isDark: boolean;
  themeMode: 'light' | 'dark';
  setThemeMode: (mode: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings, updateSettings } = useApp();

  // If themeMode is not defined, default to 'dark' for backwards compatibility
  const themeMode = settings.themeMode || 'dark';
  
  const isDark = themeMode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const setThemeMode = (mode: 'light' | 'dark') => {
    updateSettings({ themeMode: mode });
  };

  return (
    <ThemeContext.Provider value={{ colors, isDark, themeMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
}
