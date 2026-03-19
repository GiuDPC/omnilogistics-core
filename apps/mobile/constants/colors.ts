/**
 * OmniLogistics — Design System: Paleta Celeste
 */
export const Colors = {
    primary: '#38BDF8',
    primaryDark: '#0EA5E9',
    primaryLight: '#BAE6FD',
    primaryFaint: '#E0F2FE',

    secondary: '#0F172A',

    background: '#F8FAFC',
    backgroundDark: '#0F172A',

    surface: '#FFFFFF',
    surfaceDark: '#1E293B',

    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    textOnPrimary: '#FFFFFF',

    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    critical: '#DC2626',
    info: '#6366F1',

    border: '#E2E8F0',
    borderLight: '#F1F5F9',

    // Severity
    severityLow: '#10B981',
    severityMedium: '#F59E0B',
    severityHigh: '#EF4444',
    severityCritical: '#DC2626',

    // Roles
    rolePassenger: '#38BDF8',
    roleDriver: '#0EA5E9',
    roleAdmin: '#6366F1',

    // Transparencies
    overlay: 'rgba(15, 23, 42, 0.5)',
    cardShadow: 'rgba(15, 23, 42, 0.08)',
};

export const Gradients = {
    primary: ['#38BDF8', '#0EA5E9'] as const,
    primaryDark: ['#0EA5E9', '#0284C7'] as const,
    dark: ['#1E293B', '#0F172A'] as const,
};
