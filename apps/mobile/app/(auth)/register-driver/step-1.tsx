import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, User, Mail, Phone, CreditCard, Lock } from 'lucide-react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Card';

// Wrapper estable a nivel de módulo — en Android NO usa KeyboardAvoidingView
const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
const CONTAINER_STYLE = { flex: 1, backgroundColor: Colors.background } as const;
const wrapperProps = Platform.OS === 'ios'
    ? { behavior: 'padding' as const, style: CONTAINER_STYLE }
    : { style: CONTAINER_STYLE };

export default function RegisterDriverStep1() {
    const router = useRouter();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [nationalId, setNationalId] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Memoizar iconos para evitar re-renders
    const userIcon = useMemo(() => <User size={20} color={Colors.textMuted} />, []);
    const mailIcon = useMemo(() => <Mail size={20} color={Colors.textMuted} />, []);
    const phoneIcon = useMemo(() => <Phone size={20} color={Colors.textMuted} />, []);
    const cardIcon = useMemo(() => <CreditCard size={20} color={Colors.textMuted} />, []);
    const lockIcon = useMemo(() => <Lock size={20} color={Colors.textMuted} />, []);

    const validate = () => {
        const e: Record<string, string> = {};
        if (!fullName.trim()) e.fullName = 'Requerido';
        if (!email.trim()) e.email = 'Requerido';
        else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Email inválido';
        if (!phone.trim()) e.phone = 'Requerido';
        if (!nationalId.trim()) e.nationalId = 'Requerido';
        if (!password) e.password = 'Requerido';
        else if (password.length < 6) e.password = 'Mínimo 6 caracteres';
        if (password !== confirmPassword) e.confirmPassword = 'No coinciden';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleNext = () => {
        if (!validate()) return;
        router.push({
            pathname: '/(auth)/register-driver/step-2',
            params: {
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                nationalId: nationalId.trim(),
                password,
            },
        });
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
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ArrowLeft size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Registro Conductor</Text>
                        <Text style={styles.stepText}>Paso 1 de 3</Text>
                    </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: '33%' }]} />
                </View>

                <Text style={styles.sectionTitle}>Datos Personales</Text>

                {/* Form */}
                <View style={styles.form}>
                    <Input
                        label="Nombre completo"
                        placeholder="Carlos Rojas"
                        value={fullName}
                        onChangeText={setFullName}
                        icon={userIcon}
                        error={errors.fullName}
                    />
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
                    <Input
                        label="Teléfono"
                        placeholder="+58 412 1234567"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        icon={phoneIcon}
                        error={errors.phone}
                    />
                    <Input
                        label="Cédula / ID"
                        placeholder="V-12345678"
                        value={nationalId}
                        onChangeText={setNationalId}
                        icon={cardIcon}
                        error={errors.nationalId}
                    />
                    <Input
                        label="Contraseña"
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChangeText={setPassword}
                        isPassword
                        icon={lockIcon}
                        error={errors.password}
                    />
                    <Input
                        label="Confirmar contraseña"
                        placeholder="Repite tu contraseña"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        isPassword
                        icon={lockIcon}
                        error={errors.confirmPassword}
                    />

                    <Button
                        title="Siguiente →"
                        onPress={handleNext}
                        size="lg"
                        style={{ marginTop: Spacing.md }}
                    />
                </View>
            </ScrollView>
        </Wrapper>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: {
        flexGrow: 1, paddingHorizontal: Spacing.xl, paddingTop: 56, paddingBottom: 32,
    },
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
    progressFill: {
        height: '100%', backgroundColor: Colors.primary, borderRadius: 3,
    },
    sectionTitle: {
        fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.xl,
    },
    form: {},
});
