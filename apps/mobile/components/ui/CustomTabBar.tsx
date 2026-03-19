import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Custom Tab Bar — Floating Pill Design con Dark Mode.
 * SOLO renderiza tabs que tengan tabBarIcon definido.
 */
export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const { isDark, colors } = useTheme();

    // Filtrar: solo tabs con icono (las rutas principales)
    const visibleTabs = state.routes
        .map((route, index) => ({ route, index }))
        .filter(({ route }) => {
            const { options } = descriptors[route.key];
            if (!options.tabBarIcon) return false;
            if (options.tabBarButton && typeof options.tabBarButton === 'function') {
                const btn = options.tabBarButton({} as any);
                if (btn === null) return false;
            }
            return true;
        });

    return (
        <View style={[styles.container, { bottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 28 : 16) }]}>
            <View style={[
                styles.bar,
                {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    shadowColor: isDark ? '#000000' : '#0F172A',
                },
            ]}>
                {visibleTabs.map(({ route, index }) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    const label = typeof options.tabBarLabel === 'string'
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });
                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    const iconColor = isFocused ? '#0EA5E9' : (isDark ? '#64748B' : '#94A3B8');
                    const iconSize = 22;

                    const icon = options.tabBarIcon!({
                        focused: isFocused,
                        color: iconColor,
                        size: iconSize,
                    });

                    return (
                        <TouchableOpacity
                            key={route.key}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            activeOpacity={0.7}
                            style={[
                                styles.tab,
                                isFocused && [styles.tabActive, {
                                    backgroundColor: isDark ? '#0F172A' : '#E0F2FE',
                                }],
                            ]}
                        >
                            {icon}
                            {isFocused && (
                                <Text style={styles.label} numberOfLines={1}>
                                    {label}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 24,
        right: 24,
        alignItems: 'center',
    },
    bar: {
        flexDirection: 'row',
        borderRadius: 28,
        paddingVertical: 6,
        paddingHorizontal: 6,
        alignItems: 'center',
        justifyContent: 'space-evenly',
        width: '100%',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 10,
    },
    tab: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 22,
        flexDirection: 'row',
        gap: 6,
        minHeight: 44,
    },
    tabActive: {
        paddingHorizontal: 18,
    },
    label: {
        color: '#0EA5E9',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
});
