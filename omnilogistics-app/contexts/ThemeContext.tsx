import React, { createContext, useContext, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';

interface ThemeContextType {
    isDark: boolean;
    toggleTheme: () => void;
    colors: typeof lightColors;
}

const lightColors = {
    background: '#FFFFFF',
    surface: '#FFFFFF',
    card: '#F8FAFC',
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    accent: '#38BDF8',
    danger: '#EF4444',
    success: '#22C55E',
    inputBg: '#F8FAFC',
};

const darkColors = {
    background: '#0F172A',
    surface: '#1E293B',
    card: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#64748B',
    border: '#475569',
    accent: '#38BDF8',
    danger: '#F87171',
    success: '#4ADE80',
    inputBg: '#334155',
};

const ThemeContext = createContext<ThemeContextType>({
    isDark: false,
    toggleTheme: () => { },
    colors: lightColors,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const systemScheme = useColorScheme();
    const [isDark, setIsDark] = useState(false);

    const toggleTheme = useCallback(() => {
        setIsDark((prev) => !prev);
    }, []);

    const colors = isDark ? darkColors : lightColors;

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
