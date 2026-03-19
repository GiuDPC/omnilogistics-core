import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Spacing, BorderRadius } from '../constants/typography';

export default function ConnectionErrorScreen() {
    const router = useRouter();

    const handleRetry = () => {
        // Implement real retry logic. For now just try to backout
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(passenger)/');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>

                <View style={styles.iconCircle}>
                    <WifiOff size={40} color="#EF4444" />
                </View>

                <Text style={styles.title}>Conexión perdida</Text>
                <Text style={styles.subtitle}>
                    No se puede conectar con el servidor en tiempo real
                </Text>

                <TouchableOpacity style={styles.primaryBtn} onPress={handleRetry}>
                    <Text style={styles.primaryBtnText}>Reintentar</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.secondaryBtn} onPress={handleRetry}>
                    <Text style={styles.secondaryBtnText}>Continuar sin conexión</Text>
                </TouchableOpacity>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: '#0F172A', // Dark Slate
        alignItems: 'center', justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
    },
    card: {
        backgroundColor: '#FFFFFF',
        width: '100%',
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl,
        alignItems: 'center',
    },
    iconCircle: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: '#FEE2E2', // light red
        alignItems: 'center', justifyContent: 'center',
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: 20, fontWeight: '800', color: '#0F172A',
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: 14, color: '#64748B', textAlign: 'center',
        marginBottom: Spacing.xxl, lineHeight: 20,
    },
    primaryBtn: {
        width: '100%',
        backgroundColor: '#38BDF8',
        paddingVertical: 16,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
    secondaryBtn: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderWidth: 1.5, borderColor: '#E2E8F0',
        paddingVertical: 16,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
    },
    secondaryBtnText: { color: '#64748B', fontSize: 15, fontWeight: '600' },
});
