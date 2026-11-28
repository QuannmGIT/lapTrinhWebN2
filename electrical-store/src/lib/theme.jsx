/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'light',
  isLight: true,
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');

  const setTheme = () => {
    setThemeState('light');
  };

  const toggleTheme = () => {
    setThemeState('light');
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme: 'light',
        isLight: true,
        isDark: false,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
