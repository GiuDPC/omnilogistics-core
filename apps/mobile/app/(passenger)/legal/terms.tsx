import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Spacing } from '../../../constants/typography';
import { useTheme } from '../../../contexts/ThemeContext';

export default function TermsScreen() {
    const router = useRouter();
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Términos y Condiciones</Text>
            </View>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={[styles.date, { color: colors.textMuted }]}>Última actualización: 1 de marzo de 2026</Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>1. Aceptación de los Términos</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Al descargar, instalar o utilizar la aplicación OmniLogistics ("la App"), usted acepta estos
                    Términos y Condiciones en su totalidad. Si no está de acuerdo con alguno de estos términos,
                    no debe utilizar la App.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>2. Descripción del Servicio</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    OmniLogistics es una plataforma tecnológica que conecta a usuarios que necesitan servicios de
                    transporte ("Pasajeros") con proveedores de servicios de transporte ("Conductores"). OmniLogistics
                    no es una empresa de transporte ni provee servicios de transporte directamente.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>3. Registro y Cuenta</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Para utilizar la App, usted debe crear una cuenta proporcionando información veraz y completa.
                    Usted es responsable de mantener la confidencialidad de sus credenciales de acceso y de todas
                    las actividades realizadas bajo su cuenta. Debe notificar inmediatamente cualquier uso no
                    autorizado de su cuenta.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>4. Uso del Servicio</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    El usuario se compromete a utilizar la App de forma lícita y de acuerdo con estos Términos.
                    Queda prohibido: {'\n'}• Proporcionar información falsa o engañosa{'\n'}
                    • Interferir con el funcionamiento normal de la App{'\n'}
                    • Utilizar la App para fines ilegales{'\n'}
                    • Acosar, amenazar o intimidar a otros usuarios o conductores{'\n'}
                    • Crear múltiples cuentas para evadir restricciones
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>5. Tarifas y Pagos</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Las tarifas se calculan en base a la distancia recorrida, el tiempo estimado y el tipo de
                    vehículo seleccionado. Los precios mostrados antes de confirmar un viaje son estimados y pueden
                    variar según las condiciones de la ruta. Los pagos se procesan a través de la billetera
                    integrada en la App.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>6. Cancelaciones</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Los pasajeros pueden cancelar un viaje en cualquier momento antes de que el conductor llegue
                    al punto de recogida. Las cancelaciones frecuentes pueden resultar en restricciones temporales
                    de la cuenta.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>7. Limitación de Responsabilidad</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    OmniLogistics actúa como intermediario tecnológico y no asume responsabilidad por los servicios
                    de transporte prestados por los conductores. En la medida permitida por la ley, OmniLogistics
                    no será responsable por daños indirectos, incidentales o consecuentes derivados del uso de la App.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>8. Contacto</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Si tiene preguntas sobre estos términos, puede contactarnos a través de soporte@omnilogistics.com
                    o mediante la sección de soporte dentro de la App.
                </Text>

                <View style={{ height: 60 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md,
    },
    backBtn: { marginRight: Spacing.md },
    title: { fontSize: 20, fontWeight: '800' },
    content: { paddingHorizontal: Spacing.xl },
    date: { fontSize: 13, marginBottom: Spacing.lg },
    heading: { fontSize: 16, fontWeight: '700', marginTop: Spacing.lg, marginBottom: Spacing.sm },
    body: { fontSize: 14, lineHeight: 22 },
});
