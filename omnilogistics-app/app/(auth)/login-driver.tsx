import React, { useState, useMemo } from 'react';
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
import { Mail, Lock, CarFront, ArrowLeft } from 'lucide-react-native';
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

export default function LoginDriverScreen() {
    const router = useRouter();
    const { login } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    // Memoizar iconos para que React.memo del Input no se invalide
    const mailIcon = useMemo(() => <Mail size={20} color={Colors.textMuted} />, []);
    const lockIcon = useMemo(() => <Lock size={20} color={Colors.textMuted} />, []);

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!email.trim()) newErrors.email = 'El email es requerido';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email inválido';
        if (!password.trim()) newErrors.password = 'La contraseña es requerida';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            await login(email.trim(), password);
            // AuthGate handles redirect
        } catch (error: any) {
            const message = error?.response?.data?.message || 'Error al iniciar sesión';
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Wrapper {...wrapperProps}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="always"
                showsVerticalScrollIndicator={false}
                bounces={false}
                overScrollMode="never"
            >
                {/* Header (Figma) */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ArrowLeft size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Iniciar Sesión</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Conductor</Text>
                    </View>
                </View>

                {/* Icon (Figma) */}
                <View style={styles.iconContainer}>
                    <View style={styles.iconCircle}>
                        <CarFront size={36} color={Colors.primary} />
                    </View>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Input
                        label="Email"
                        placeholder="carlos@email.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        icon={mailIcon}
                        error={errors.email}
                    />

                    <View style={{ marginBottom: Spacing.xl }}>
                        <Input
                            label="Contraseña"
                            placeholder="••••••••••••"
                            value={password}
                            onChangeText={setPassword}
                            isPassword
                            icon={lockIcon}
                            error={errors.password}
                        />

                        {/* Forgot Password inside form container per Figma */}
                        <TouchableOpacity style={styles.forgotLink}>
                            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                        </TouchableOpacity>
                    </View>

                    <Button
                        title="Iniciar Sesión"
                        onPress={handleLogin}
                        loading={loading}
                        size="lg"
                    />



                </View>

                {/* Register link */}
                <View style={styles.registerLink}>
                    <Text style={styles.registerText}>¿No tienes cuenta? </Text>
                    <TouchableOpacity onPress={() => router.push('/(auth)/register-driver')}>
                        <Text style={styles.registerLinkText}>Regístrate como conductor</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Wrapper>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // Fondo claro de Figma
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
        marginBottom: Spacing.xxl + 20,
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
        backgroundColor: '#38BDF8', // Cyan
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    badgeText: {
        color: Colors.surface, // Blanco
        fontSize: 13,
        fontWeight: '700',
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: Spacing.xxl + 10,
    },
    iconCircle: {
        width: 76,
        height: 76,
        borderRadius: 22,
        backgroundColor: '#E0F2FE',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#BAE6FD',
    },
    form: {
        flex: 1,
        marginBottom: Spacing.xl,
    },
    forgotLink: {
        alignSelf: 'flex-end',
        marginTop: -Spacing.sm,
    },
    forgotText: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: '600',
    },
    socialIconG: {
        fontSize: 18,
        fontWeight: '700',
        color: '#EA4335', // Google Red
    },
    socialIconGH: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.surface,
    },
    socialButton: {
        marginBottom: Spacing.md,
        backgroundColor: Colors.surface,
        borderColor: Colors.border,
        borderWidth: 1.5,
    },
    socialButtonDark: {
        marginBottom: Spacing.md,
        backgroundColor: '#1E293B', // Slate 800 (Github ish)
        borderColor: '#1E293B',
    },
    registerLink: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 'auto',
        paddingTop: 20,
    },
    registerText: {
        fontSize: 14,
        color: '#64748B',
    },
    registerLinkText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
    },
});
