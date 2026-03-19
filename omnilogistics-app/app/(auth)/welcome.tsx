import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, User, CarFront } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useAuthStore } from '../../store/auth.store';

export default function WelcomeScreen() {
    const router = useRouter();
    const { setSelectedRole } = useAuthStore();

    const handleRoleSelect = (role: 'PASSENGER' | 'DRIVER', isLogin: boolean) => {
        setSelectedRole(role);
        if (role === 'PASSENGER') {
            router.push(isLogin ? '/(auth)/login-passenger' : '/(auth)/register-passenger');
        } else {
            router.push(isLogin ? '/(auth)/login-driver' : '/(auth)/register-driver/');
        }
    };

    return (
        <View style={styles.container}>
            {/* Header / Logo */}
            <View style={styles.header}>
                <View style={styles.logoIcon}>
                    <MapPin size={20} color={Colors.surface} />
                </View>
                <Text style={styles.logoText}>OmniLogistics</Text>
            </View>

            {/* Illustration Area */}
            <View style={styles.illustrationContainer}>
                {/* Simulación del mapa de la imagen */}
                <View style={[styles.mapGraphic, { backgroundColor: '#E0F2FE' }]}>
                    <View style={styles.mapLineHorizontal} />
                    <View style={[styles.mapLineHorizontal, { top: '66%' }]} />
                    <View style={styles.mapLineVertical} />
                    <View style={[styles.mapLineVertical, { left: '66%' }]} />

                    {/* Target Route */}
                    <View style={styles.routeContainer}>
                        <View style={styles.routeDot} />
                        <View style={styles.routeDashedLine} />
                        <View style={styles.routeCar}>
                            <CarFront size={20} color={Colors.primary} />
                        </View>
                    </View>
                </View>
            </View>

            {/* Content Bottom */}
            <View style={styles.content}>
                <Text style={styles.title}>¿Cómo quieres usar{'\n'}OmniLogistics?</Text>

                <View style={styles.optionsContainer}>
                    {/* Botón Pasajero */}
                    <TouchableOpacity
                        style={[styles.roleCard, styles.roleCardPrimary]}
                        onPress={() => handleRoleSelect('PASSENGER', false)}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.iconBox, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                            <User size={24} color={Colors.surface} />
                        </View>
                        <View style={styles.roleTextContainer}>
                            <Text style={[styles.roleTitle, { color: Colors.surface }]}>Soy Pasajero</Text>
                            <Text style={[styles.roleDesc, { color: 'rgba(255,255,255,0.8)' }]}>
                                Solicita viajes, rastrea tu conductor en vivo
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Botón Conductor */}
                    <TouchableOpacity
                        style={styles.roleCard}
                        onPress={() => handleRoleSelect('DRIVER', false)}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.iconBox, { backgroundColor: '#F0F9FF' }]}>
                            <CarFront size={24} color={Colors.primary} />
                        </View>
                        <View style={styles.roleTextContainer}>
                            <Text style={styles.roleTitle}>Soy Conductor</Text>
                            <Text style={styles.roleDesc}>
                                Acepta viajes, genera ingresos, sé tu jefe
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Footer Login Link */}
                <View style={styles.footerLink}>
                    <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
                    <TouchableOpacity onPress={() => handleRoleSelect('PASSENGER', true)}>
                        <Text style={styles.footerLinkText}>Iniciar sesión</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // Fondo ultra claro del Figma
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.xxl,
    },
    logoIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    logoText: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.textPrimary,
        letterSpacing: -0.5,
    },
    illustrationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 220,
        marginHorizontal: Spacing.xl,
        marginVertical: Spacing.md,
    },
    mapGraphic: {
        width: '100%',
        height: '100%',
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
    },
    mapLineHorizontal: {
        position: 'absolute',
        width: '100%',
        height: 8,
        backgroundColor: '#FFFFFF',
        top: '33%',
    },
    mapLineVertical: {
        position: 'absolute',
        width: 8,
        height: '100%',
        backgroundColor: '#FFFFFF',
        left: '33%',
    },
    routeContainer: {
        position: 'absolute',
        left: '50%',
        top: '25%',
        bottom: '30%',
        alignItems: 'center',
        transform: [{ translateX: -10 }],
    },
    routeDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: Colors.error,
        borderWidth: 4,
        borderColor: '#FEF2F2',
        zIndex: 2,
    },
    routeDashedLine: {
        flex: 1,
        width: 2,
        borderWidth: 1,
        borderColor: Colors.primary,
        borderStyle: 'dashed',
        marginVertical: 4,
    },
    routeCar: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        justifyContent: 'flex-end',
        paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xxl,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: Colors.textPrimary,
        textAlign: 'center',
        marginBottom: Spacing.xl + 10,
        lineHeight: 34,
    },
    optionsContainer: {
        gap: Spacing.md,
        marginBottom: Spacing.xxl,
    },
    roleCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: Colors.textMuted,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    roleCardPrimary: {
        backgroundColor: '#38BDF8', // Cyan celeste predominante
        borderColor: '#38BDF8',
    },
    iconBox: {
        width: 50,
        height: 50,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    roleTextContainer: {
        flex: 1,
    },
    roleTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    roleDesc: {
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 18,
    },
    footerLink: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    footerLinkText: {
        fontSize: 14,
        color: '#38BDF8',
        fontWeight: '700',
    },
});
