import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/typography';

// ============ Card ============
interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    padding?: number;
}

export function Card({ children, style, padding = Spacing.lg }: CardProps) {
    return (
        <View style={[styles.card, { padding }, style]}>
            {children}
        </View>
    );
}

// ============ Badge ============
interface BadgeProps {
    label: string;
    variant?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
    size?: 'sm' | 'md';
}

export function Badge({ label, variant = 'primary', size = 'sm' }: BadgeProps) {
    const variantStyles = {
        primary: { bg: Colors.primaryFaint, text: Colors.primaryDark },
        success: { bg: '#DCFCE7', text: '#16A34A' },
        warning: { bg: '#FEF3C7', text: '#D97706' },
        error: { bg: '#FEE2E2', text: '#DC2626' },
        info: { bg: '#EDE9FE', text: '#7C3AED' },
        neutral: { bg: Colors.borderLight, text: Colors.textSecondary },
    };

    const v = variantStyles[variant];

    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: v.bg },
                size === 'md' && styles.badgeMd,
            ]}
        >
            <Text
                style={[
                    styles.badgeText,
                    { color: v.text },
                    size === 'md' && styles.badgeTextMd,
                ]}
            >
                {label}
            </Text>
        </View>
    );
}

// ============ Divider ============
interface DividerProps {
    label?: string;
}

export function Divider({ label }: DividerProps) {
    return (
        <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            {label && <Text style={styles.dividerText}>{label}</Text>}
            <View style={styles.dividerLine} />
        </View>
    );
}

const styles = StyleSheet.create({
    // Card
    card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },

    // Badge
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: BorderRadius.pill,
        alignSelf: 'flex-start',
    },
    badgeMd: {
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    badgeTextMd: {
        fontSize: 13,
    },

    // Divider
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        marginHorizontal: Spacing.lg,
        fontSize: 13,
        color: Colors.textMuted,
    },
});
