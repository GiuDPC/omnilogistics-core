import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Phone, MessageCircle, Clock, MapPin } from 'lucide-react-native';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { useTheme } from '../../../contexts/ThemeContext';

export default function SupportScreen() {
    const router = useRouter();
    const { isDark, colors } = useTheme();

    const contactOptions = [
        {
            icon: Mail, label: 'Correo electrónico', value: 'soporte@omnilogistics.com',
            color: '#38BDF8', onPress: () => Linking.openURL('mailto:soporte@omnilogistics.com'),
        },
        {
            icon: Phone, label: 'Teléfono', value: '+58 412-000-0000',
            color: '#22C55E', onPress: () => Linking.openURL('tel:+584120000000'),
        },
        {
            icon: MessageCircle, label: 'WhatsApp', value: '+58 412-000-0000',
            color: '#25D366', onPress: () => Linking.openURL('https://wa.me/584120000000'),
        },
    ];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Contactar Soporte</Text>
            </View>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                    Estamos aquí para ayudarte. Elige el canal que prefieras para comunicarte con nuestro equipo.
                </Text>

                {contactOptions.map((opt, i) => (
                    <TouchableOpacity
                        key={i}
                        style={[styles.contactCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        onPress={opt.onPress}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.iconCircle, { backgroundColor: opt.color + '20' }]}>
                            <opt.icon size={22} color={opt.color} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={[styles.contactLabel, { color: colors.textPrimary }]}>{opt.label}</Text>
                            <Text style={[styles.contactValue, { color: colors.textMuted }]}>{opt.value}</Text>
                        </View>
                    </TouchableOpacity>
                ))}

                <View style={[styles.hoursCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Clock size={20} color="#F59E0B" style={{ marginRight: 12 }} />
                    <View>
                        <Text style={[styles.hoursTitle, { color: colors.textPrimary }]}>Horario de atención</Text>
                        <Text style={[styles.hoursText, { color: colors.textMuted }]}>Lunes a Viernes: 8:00 AM - 6:00 PM</Text>
                        <Text style={[styles.hoursText, { color: colors.textMuted }]}>Sábados: 9:00 AM - 1:00 PM</Text>
                    </View>
                </View>

                <View style={[styles.hoursCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <MapPin size={20} color="#EF4444" style={{ marginRight: 12 }} />
                    <View>
                        <Text style={[styles.hoursTitle, { color: colors.textPrimary }]}>Oficina principal</Text>
                        <Text style={[styles.hoursText, { color: colors.textMuted }]}>Punto Fijo, Estado Falcón</Text>
                        <Text style={[styles.hoursText, { color: colors.textMuted }]}>Venezuela</Text>
                    </View>
                </View>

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
    subtitle: { fontSize: 15, lineHeight: 22, marginBottom: Spacing.xl },
    contactCard: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1, borderRadius: BorderRadius.lg,
        padding: Spacing.lg, marginBottom: Spacing.md,
    },
    iconCircle: {
        width: 44, height: 44, borderRadius: 22,
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    contactInfo: { flex: 1 },
    contactLabel: { fontSize: 15, fontWeight: '700' },
    contactValue: { fontSize: 13, marginTop: 2 },
    hoursCard: {
        flexDirection: 'row', alignItems: 'flex-start',
        borderWidth: 1, borderRadius: BorderRadius.lg,
        padding: Spacing.lg, marginBottom: Spacing.md, marginTop: Spacing.sm,
    },
    hoursTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
    hoursText: { fontSize: 13, lineHeight: 20 },
});
