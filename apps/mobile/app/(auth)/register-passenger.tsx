import React, { useState, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, User, ArrowLeft, CheckSquare, Square } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Divider } from '../../components/ui/Card';
import { useAuthStore } from '../../store/auth.store';

// Wrapper estable a nivel de módulo — evita unmount/remount al re-renderizar
const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
const CONTAINER_STYLE = { flex: 1, backgroundColor: '#F8FAFC' } as const;
const wrapperProps = Platform.OS === 'ios'
    ? { behavior: 'padding' as const, style: CONTAINER_STYLE }
    : { style: CONTAINER_STYLE };

export default function RegisterPassengerScreen() {
    const router = useRouter();
    const { register } = useAuthStore();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!fullName.trim()) newErrors.fullName = 'El nombre es requerido';
        if (!email.trim()) newErrors.email = 'El email es requerido';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email inválido';
        if (!password) newErrors.password = 'La contraseña es requerida';
        else if (password.length < 6) newErrors.password = 'Mínimo 6 caracteres';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Las contraseñas no coinciden';
        if (!acceptedTerms) newErrors.terms = 'Debes aceptar los términos';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) {
            if (errors.terms) Alert.alert('Términos', errors.terms);
            return;
        }
        setLoading(true);
        try {
            await register({
                fullName: fullName.trim(),
                email: email.trim(),
                password,
            });
            // AuthGate maneja el redirect a la app principal
        } catch (error: any) {
            let message = 'Error al registrarse';
            if (error?.response?.data?.message) {
                // Backend respondió con error (email duplicado, validación, etc.)
                message = Array.isArray(error.response.data.message)
                    ? error.response.data.message.join('\n')
                    : error.response.data.message;
            } else if (error?.code === 'ERR_NETWORK' || error?.message?.includes('Network')) {
                message = 'No se pudo conectar al servidor. Verifica que el backend esté corriendo y que estés en la misma red WiFi.';
            } else if (error?.code === 'ECONNABORTED') {
                message = 'Tiempo de espera agotado. Verifica tu conexión a internet.';
            }
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    const getPasswordStrength = () => {
        if (!password) return { label: '', color: 'transparent', width: '0%' };
        if (password.length < 6) return { label: 'Contraseña débil', color: Colors.error, width: '33%' };
        if (password.length < 10) return { label: 'Contraseña moderada', color: '#F59E0B', width: '66%' }; // Amber
        return { label: 'Contraseña fuerte', color: Colors.success, width: '100%' };
    };

    const strength = getPasswordStrength();

    // Memoizar iconos para evitar re-renders (causa principal del bucle)
    const userIcon = useMemo(() => <User size={20} color={Colors.textMuted} />, []);
    const mailIcon = useMemo(() => <Mail size={20} color={Colors.textMuted} />, []);
    const lockIcon = useMemo(() => <Lock size={20} color={Colors.textMuted} />, []);

    return (
        <Wrapper {...wrapperProps}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="always"
                showsVerticalScrollIndicator={false}
                bounces={false}
                overScrollMode="never"
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ArrowLeft size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Crear Cuenta</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Pasajero</Text>
                    </View>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Input
                        label="Nombre completo"
                        placeholder="María López"
                        value={fullName}
                        onChangeText={setFullName}
                        icon={userIcon}
                        error={errors.fullName}
                    />

                    <Input
                        label="Email"
                        placeholder="maria@email.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        icon={mailIcon}
                        error={errors.email}
                    />

                    <View style={styles.passwordContainer}>
                        <Input
                            label="Contraseña"
                            placeholder="••••••••••••"
                            value={password}
                            onChangeText={setPassword}
                            isPassword
                            icon={lockIcon}
                            error={errors.password}
                        />
                        {/* Indicador de fuerza */}
                        {password.length > 0 && (
                            <View style={styles.strengthWrapper}>
                                <View style={styles.strengthBarContainer}>
                                    <View style={[styles.strengthBar, { backgroundColor: strength.color, width: strength.width as any }]} />
                                </View>
                                <Text style={[styles.strengthLabel, { color: strength.color }]}>
                                    {strength.label}
                                </Text>
                            </View>
                        )}
                    </View>

                    <Input
                        label="Confirmar contraseña"
                        placeholder="••••••••••••"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        isPassword
                        icon={lockIcon}
                        error={errors.confirmPassword}
                    />

                    {/* Checkbox */}
                    <TouchableOpacity
                        style={styles.checkboxContainer}
                        activeOpacity={0.7}
                        onPress={() => setAcceptedTerms(!acceptedTerms)}
                    >
                        {acceptedTerms ? (
                            <CheckSquare size={20} color={Colors.primary} />
                        ) : (
                            <Square size={20} color={Colors.textMuted} />
                        )}
                        <Text style={styles.checkboxLabel}>
                            Acepto los <Text style={styles.linkText}>términos y condiciones</Text>
                        </Text>
                    </TouchableOpacity>

                    <Button
                        title="Crear cuenta de pasajero"
                        onPress={handleRegister}
                        loading={loading}
                        size="lg"
                    />



                </View>

                {/* Login link */}
                <View style={styles.loginLinkContainer}>
                    <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
                    <TouchableOpacity onPress={() => router.push('/(auth)/login-passenger')}>
                        <Text style={styles.loginLinkText}>Iniciar sesión</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Wrapper>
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
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.xxl + 10,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    badge: {
        backgroundColor: '#E0F2FE',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    badgeText: {
        color: Colors.primary,
        fontSize: 13,
        fontWeight: '700',
    },
    form: {
        flex: 1,
        marginBottom: Spacing.xl,
    },
    passwordContainer: {
        marginBottom: 0,
    },
    strengthWrapper: {
        marginTop: -16, // pull up slightly because of Input padding
        marginBottom: Spacing.lg,
    },
    strengthBarContainer: {
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        flexDirection: 'row',
        overflow: 'hidden',
    },
    strengthBar: {
        height: '100%',
        borderRadius: 2,
    },
    strengthLabel: {
        fontSize: 11,
        marginTop: 4,
        fontWeight: '500',
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xl,
        marginTop: -Spacing.sm,
    },
    checkboxLabel: {
        marginLeft: Spacing.sm,
        fontSize: 14,
        color: Colors.textSecondary,
    },
    linkText: {
        color: '#38BDF8',
        fontWeight: '500',
    },
    socialRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    socialIconG: {
        fontSize: 18,
        fontWeight: '700',
        color: '#EA4335',
    },
    socialIconGH: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.surface,
    },
    socialButton: {
        backgroundColor: Colors.surface,
        borderColor: Colors.border,
        borderWidth: 1.5,
    },
    socialButtonDark: {
        backgroundColor: '#1E293B',
        borderColor: '#1E293B',
    },
    loginLinkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 'auto',
        paddingTop: 20,
    },
    loginText: {
        fontSize: 14,
        color: '#64748B',
    },
    loginLinkText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#38BDF8',
    },
});
