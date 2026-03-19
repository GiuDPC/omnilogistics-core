import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Spacing } from '../../../constants/typography';
import { useTheme } from '../../../contexts/ThemeContext';

export default function PrivacyScreen() {
    const router = useRouter();
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Política de Privacidad</Text>
            </View>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={[styles.date, { color: colors.textMuted }]}>Última actualización: 1 de marzo de 2026</Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>1. Información que Recopilamos</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Recopilamos la siguiente información:{'\n'}
                    • Datos personales: nombre completo, dirección de correo electrónico{'\n'}
                    • Datos de ubicación: posición GPS durante el uso de la App{'\n'}
                    • Datos de uso: historial de viajes, preferencias, valoraciones{'\n'}
                    • Datos del dispositivo: modelo, sistema operativo, identificadores únicos
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>2. Uso de la Información</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Utilizamos su información para:{'\n'}
                    • Facilitar la prestación del servicio de transporte{'\n'}
                    • Calcular rutas y tarifas{'\n'}
                    • Mejorar la experiencia del usuario{'\n'}
                    • Comunicarnos con usted sobre su cuenta y viajes{'\n'}
                    • Garantizar la seguridad de la plataforma{'\n'}
                    • Analizar quejas usando inteligencia artificial para resolución eficiente
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>3. Protección de Datos</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Implementamos medidas de seguridad técnicas y organizativas para proteger su información
                    personal, incluyendo cifrado de datos en tránsito y en reposo, autenticación segura
                    mediante tokens JWT, y almacenamiento seguro de credenciales.
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>4. Compartir Información</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    No vendemos ni comercializamos su información personal. Compartimos datos limitados con:{'\n'}
                    • Conductores: nombre y ubicación de recogida durante un viaje activo{'\n'}
                    • Proveedores de servicios: mapas y geolocalización{'\n'}
                    • Autoridades: cuando sea requerido por ley
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>5. Sus Derechos</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Usted tiene derecho a:{'\n'}
                    • Acceder a sus datos personales{'\n'}
                    • Solicitar la corrección de datos inexactos{'\n'}
                    • Solicitar la eliminación de su cuenta y datos{'\n'}
                    • Revocar su consentimiento en cualquier momento
                </Text>

                <Text style={[styles.heading, { color: colors.textPrimary }]}>6. Contacto</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                    Para consultas relacionadas con privacidad, escriba a privacidad@omnilogistics.com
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
