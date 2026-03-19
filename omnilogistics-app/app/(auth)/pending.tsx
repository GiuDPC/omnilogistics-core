import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Hourglass, CheckCircle2, CircleDot } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/auth.store';

export default function PendingVerificationScreen() {
    const { logout } = useAuthStore();

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Icon */}
                <View style={styles.iconContainer}>
                    <View style={styles.iconCircle}>
                        <Hourglass size={48} color="#F59E0B" />
                    </View>
                </View>

                {/* Text Info */}
                <Text style={styles.title}>Tu solicitud está en revisión</Text>
                <Text style={styles.subtitle}>
                    Nuestro equipo está verificando tus documentos. Este proceso puede tomar entre 24-48 horas.
                </Text>

                {/* Progress List */}
                <View style={styles.card}>
                    <ProgressItem label="Datos personales" status="Completado" />
                    <ProgressItem label="Datos del vehículo" status="Completado" />
                    <ProgressItem label="Documentos subidos" status="Completado" />
                    <ProgressItem label="Verificación admin" status="En proceso" isLast />
                </View>

                <Text style={styles.footerNote}>
                    Te notificaremos cuando tu cuenta sea aprobada.
                </Text>

                {/* Actions */}
                <View style={styles.actionsContainer}>
                    <Button
                        title="Contactar soporte"
                        onPress={() => { }}
                        variant="outline"
                        style={{ flex: 1, marginRight: Spacing.sm, borderColor: Colors.primary }}
                        textStyle={{ color: Colors.primary }}
                    />
                    <Button
                        title="Cerrar sesión"
                        onPress={logout}
                        variant="outline"
                        style={{ flex: 1, marginLeft: Spacing.sm }}
                        textStyle={{ color: Colors.textSecondary }}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

function ProgressItem({ label, status, isLast = false }: { label: string, status: 'Completado' | 'En proceso', isLast?: boolean }) {
    const isCompleted = status === 'Completado';
    return (
        <View style={[styles.progressItem, isLast && { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {isCompleted ? (
                    <CheckCircle2 size={20} color="#22C55E" />
                ) : (
                    <CircleDot size={20} color="#38BDF8" />
                )}
                <Text style={[styles.progressLabel, isCompleted ? { color: '#22C55E' } : { color: '#38BDF8' }]}>
                    {label}
                </Text>
            </View>
            <Text style={[styles.progressStatus, isCompleted ? { color: '#22C55E' } : { color: '#38BDF8' }]}>
                — <Text style={{ fontWeight: '400' }}>{status}</Text>
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 120 : 80,
        paddingBottom: 40,
        alignItems: 'center',
    },
    iconContainer: {
        marginBottom: Spacing.xxl + 10,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 30,
        backgroundColor: '#FEF3C7', // Amber light
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: Spacing.md,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 10,
        marginBottom: Spacing.xxl + 10,
    },
    card: {
        width: '100%',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: Colors.textMuted,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        marginBottom: Spacing.xxl,
    },
    progressItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingVertical: 12,
    },
    progressLabel: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 12,
    },
    progressStatus: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
    footerNote: {
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        marginBottom: 'auto',
    },
    actionsContainer: {
        flexDirection: 'row',
        width: '100%',
        marginTop: Spacing.xxl,
    },
});
