import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
    ArrowLeft,
    Camera,
    Check,
    Upload,
    FileText,
    Car,
    Shield,
    CreditCard,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../../constants/colors';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { Button } from '../../../components/ui/Button';
import { useAuthStore } from '../../../store/auth.store';

interface DocItem {
    key: string;
    label: string;
    icon: React.ReactNode;
    uri: string | null;
}

export default function RegisterDriverStep3() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { registerDriver } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [acceptVeracity, setAcceptVeracity] = useState(false);

    const [documents, setDocuments] = useState<DocItem[]>([
        { key: 'idDocument', label: 'Foto de la cédula', icon: <CreditCard size={20} color={Colors.primary} />, uri: null },
        { key: 'license', label: 'Licencia de conducir', icon: <FileText size={20} color={Colors.primary} />, uri: null },
        { key: 'insurance', label: 'Seguro del vehículo', icon: <Shield size={20} color={Colors.primary} />, uri: null },
        { key: 'vehiclePhoto', label: 'Foto del vehículo (frontal)', icon: <Car size={20} color={Colors.primary} />, uri: null },
    ]);

    const pickImage = async (index: number) => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            const updated = [...documents];
            updated[index] = { ...updated[index], uri: result.assets[0].uri };
            setDocuments(updated);
        }
    };

    const uploadedCount = documents.filter((d) => d.uri !== null).length;

    const handleSubmit = async () => {
        if (!acceptTerms || !acceptVeracity) {
            Alert.alert('Error', 'Debes aceptar ambos checkbox para continuar');
            return;
        }

        setLoading(true);
        try {
            await registerDriver({
                fullName: params.fullName as string,
                email: params.email as string,
                password: params.password as string,
                phone: params.phone as string,
                nationalId: params.nationalId as string,
                vehicleBrand: params.vehicleBrand as string,
                vehicleModel: params.vehicleModel as string,
                vehicleYear: parseInt(params.vehicleYear as string),
                vehiclePlate: params.vehiclePlate as string,
                vehicleColor: params.vehicleColor as string,
            });
            // AuthGate will redirect to pending screen
        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Error al registrarse');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Registro Conductor</Text>
                    <Text style={styles.stepText}>Paso 3 de 3</Text>
                </View>
            </View>

            {/* Progress */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '100%' }]} />
            </View>

            <Text style={styles.sectionTitle}>Sube tus documentos</Text>

            {/* Document cards */}
            {documents.map((doc, index) => (
                <TouchableOpacity
                    key={doc.key}
                    style={styles.docCard}
                    onPress={() => pickImage(index)}
                    activeOpacity={0.7}
                >
                    <View style={styles.docIconContainer}>{doc.icon}</View>
                    <View style={styles.docInfo}>
                        <Text style={styles.docLabel}>{doc.label}</Text>
                        <View style={styles.docStatusRow}>
                            {doc.uri ? (
                                <>
                                    <Check size={14} color={Colors.success} />
                                    <Text style={styles.docStatusDone}>Subido</Text>
                                </>
                            ) : (
                                <>
                                    <Upload size={14} color={Colors.textMuted} />
                                    <Text style={styles.docStatusPending}>Pendiente</Text>
                                </>
                            )}
                        </View>
                    </View>
                    <Text style={[styles.docAction, doc.uri ? { color: Colors.success } : {}]}>
                        {doc.uri ? 'Ver' : 'Subir foto'}
                    </Text>
                </TouchableOpacity>
            ))}

            <Text style={styles.uploadCount}>
                {uploadedCount}/4 documentos subidos
            </Text>

            {/* Checkboxes */}
            <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setAcceptTerms(!acceptTerms)}
            >
                <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
                    {acceptTerms && <Check size={14} color={Colors.textOnPrimary} />}
                </View>
                <Text style={styles.checkboxText}>
                    Acepto los <Text style={styles.link}>términos y condiciones</Text>
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setAcceptVeracity(!acceptVeracity)}
            >
                <View style={[styles.checkbox, acceptVeracity && styles.checkboxChecked]}>
                    {acceptVeracity && <Check size={14} color={Colors.textOnPrimary} />}
                </View>
                <Text style={styles.checkboxText}>
                    Confirmo que mis datos son verídicos
                </Text>
            </TouchableOpacity>

            <Button
                title="Enviar solicitud"
                onPress={handleSubmit}
                loading={loading}
                size="lg"
                disabled={!acceptTerms || !acceptVeracity}
                style={{ marginTop: Spacing.xl, marginBottom: Spacing.xxl }}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: Spacing.xl, paddingTop: 56, paddingBottom: 32 },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg },
    backButton: {
        width: 40, height: 40, borderRadius: BorderRadius.sm,
        backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', elevation: 1,
    },
    headerCenter: { flex: 1, alignItems: 'center', marginRight: 40 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
    stepText: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
    progressBar: {
        height: 6, backgroundColor: Colors.border, borderRadius: 3, marginBottom: Spacing.xl,
    },
    progressFill: { height: '100%', backgroundColor: Colors.success, borderRadius: 3 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.xl },

    docCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.md,
        borderWidth: 1.5, borderColor: Colors.border,
    },
    docIconContainer: {
        width: 44, height: 44, borderRadius: BorderRadius.sm,
        backgroundColor: Colors.primaryFaint, alignItems: 'center', justifyContent: 'center',
    },
    docInfo: { flex: 1, marginLeft: Spacing.md },
    docLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
    docStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    docStatusDone: { fontSize: 12, color: Colors.success },
    docStatusPending: { fontSize: 12, color: Colors.textMuted },
    docAction: { fontSize: 13, fontWeight: '600', color: Colors.primary },

    uploadCount: {
        fontSize: 13, color: Colors.textSecondary, textAlign: 'center',
        marginVertical: Spacing.lg,
    },

    checkboxRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md,
    },
    checkbox: {
        width: 22, height: 22, borderRadius: 6, borderWidth: 2,
        borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm,
    },
    checkboxChecked: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    checkboxText: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
    link: { color: Colors.primary, fontWeight: '500' },
});
