import React, { createContext, useState, useContext } from 'react';

const ThemeContext = createContext();

export const lightTheme = {
  dark: false,
  colors: {
    background: '#F5F6FA',
    card: '#FFFFFF',
    text: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    primary: '#E67E22',
    primaryDark: '#D35400',
    primarySoft: '#FFF3E6',
    inputBackground: '#FFFFFF',
    success: '#16A34A',
    successBg: '#DCFCE7',
    danger: '#DC2626',
    dangerBg: '#FEE2E2',
    warning: '#D97706',
    warningBg: '#FEF3C7',
  },
};

export const darkTheme = {
  dark: true,
  colors: {
    background: '#121212',
    card: '#1E1E1E',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    border: '#334155',
    primary: '#E67E22',
    primaryDark: '#D35400',
    primarySoft: '#3B2512',
    inputBackground: '#262626',
    success: '#22C55E',
    successBg: '#143823',
    danger: '#EF4444',
    dangerBg: '#3F1818',
    warning: '#F59E0B',
    warningBg: '#3D2C0D',
  },
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
