import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, ShieldAlert, Lightbulb } from 'lucide-react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { Button } from '../../../components/ui/Button';

export default function AnalysisResultScreen() {
    const router = useRouter();

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.push('/(passenger)/')} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Resultado del Análisis</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Success Icon */}
            <View style={styles.iconContainer}>
                <View style={styles.iconCircle}>
                    <CheckCircle2 size={36} color="#6366F1" />
                </View>
                <Text style={styles.successLabel}>Análisis completado por Google Gemini IA</Text>
            </View>

            {/* Result Card */}
            <View style={styles.resultCard}>
                <View style={styles.badgesRow}>
                    <View style={styles.severityBadge}>
                        <View style={styles.dotRed} />
                        <Text style={styles.severityText}>Severidad: HIGH</Text>
                    </View>
                    <View style={styles.topicBadge}>
                        <Text style={styles.topicText}>📂 Retraso del conductor</Text>
                    </View>
                </View>

                <View style={styles.sectionBlock}>
                    <Text style={styles.sectionLabel}>RESUMEN</Text>
                    <Text style={styles.sectionContent}>
                        El pasajero esperó 40 minutos al conductor sin recibir información sobre el retraso.
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.sectionBlock}>
                    <Text style={styles.sectionLabel}>💡 ACCIÓN SUGERIDA</Text>
                    <Text style={styles.sectionContent}>
                        Ofrecer compensación al pasajero y revisar el desempeño del conductor.
                    </Text>
                </View>
            </View>

            {/* Registration message */}
            <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                    Tu queja ha sido registrada y será revisada por nuestro equipo. Te notificaremos cuando se resuelva.
                </Text>
            </View>

            {/* Action */}
            <Button
                title="Volver al inicio"
                onPress={() => router.push('/(passenger)/')}
                size="lg"
                style={{ marginTop: Spacing.xl }}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 40,
    },

    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: Spacing.xxl,
    },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },

    iconContainer: {
        alignItems: 'center', marginBottom: Spacing.xl,
    },
    iconCircle: {
        width: 72, height: 72, borderRadius: 36,
        backgroundColor: '#EEF2FF', // Faint indigo
        alignItems: 'center', justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    successLabel: {
        fontSize: 14, fontWeight: '700', color: '#6366F1', textAlign: 'center',
    },

    resultCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0',
        borderLeftWidth: 4, borderLeftColor: '#EF4444', // Red border left
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 1,
        marginBottom: Spacing.xl,
    },
    badgesRow: {
        flexDirection: 'column', alignItems: 'flex-start', gap: 10, marginBottom: Spacing.lg,
    },
    severityBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEE2E2',
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    },
    dotRed: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444', marginRight: 6 },
    severityText: { color: '#EF4444', fontSize: 13, fontWeight: '800' },

    topicBadge: {
        backgroundColor: '#E0F2FE',
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    },
    topicText: { color: '#38BDF8', fontSize: 13, fontWeight: '700' },

    sectionBlock: { marginBottom: Spacing.sm },
    sectionLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', marginBottom: 6, letterSpacing: 0.5 },
    sectionContent: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },

    divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: Spacing.md },

    infoBox: {
        backgroundColor: '#F0F9FF',
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
    },
    infoText: {
        color: '#0284C7', // Sky 600
        fontSize: 14, lineHeight: 20, textAlign: 'center', fontWeight: '500',
    }
});
