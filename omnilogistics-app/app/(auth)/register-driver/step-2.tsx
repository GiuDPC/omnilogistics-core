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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Car, Palette, Hash, Calendar } from 'lucide-react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

// Wrapper estable a nivel de módulo — en Android NO usa KeyboardAvoidingView
const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
const CONTAINER_STYLE = { flex: 1, backgroundColor: Colors.background } as const;
const wrapperProps = Platform.OS === 'ios'
    ? { behavior: 'padding' as const, style: CONTAINER_STYLE }
    : { style: CONTAINER_STYLE };

const COLORS_OPTIONS = [
    { name: 'Blanco', hex: '#FFFFFF', border: '#E2E8F0' },
    { name: 'Negro', hex: '#1A1A1A', border: '#1A1A1A' },
    { name: 'Gris', hex: '#9CA3AF', border: '#9CA3AF' },
    { name: 'Rojo', hex: '#EF4444', border: '#EF4444' },
    { name: 'Azul', hex: '#3B82F6', border: '#3B82F6' },
    { name: 'Verde', hex: '#10B981', border: '#10B981' },
    { name: 'Amarillo', hex: '#F59E0B', border: '#F59E0B' },
    { name: 'Plateado', hex: '#D1D5DB', border: '#9CA3AF' },
];

export default function RegisterDriverStep2() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const [vehicleBrand, setVehicleBrand] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [vehicleYear, setVehicleYear] = useState('');
    const [vehiclePlate, setVehiclePlate] = useState('');
    const [vehicleColor, setVehicleColor] = useState('Blanco');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Memoizar iconos para evitar re-renders del Input
    const carIcon = useMemo(() => <Car size={20} color={Colors.textMuted} />, []);
    const calendarIcon = useMemo(() => <Calendar size={20} color={Colors.textMuted} />, []);
    const hashIcon = useMemo(() => <Hash size={20} color={Colors.textMuted} />, []);

    const validate = () => {
        const e: Record<string, string> = {};
        if (!vehicleBrand.trim()) e.vehicleBrand = 'Requerido';
        if (!vehicleModel.trim()) e.vehicleModel = 'Requerido';
        if (!vehicleYear.trim()) e.vehicleYear = 'Requerido';
        else {
            const year = parseInt(vehicleYear);
            if (isNaN(year) || year < 2000 || year > 2026)
                e.vehicleYear = 'Año inválido (2000-2026)';
        }
        if (!vehiclePlate.trim()) e.vehiclePlate = 'Requerido';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleNext = () => {
        if (!validate()) return;
        router.push({
            pathname: '/(auth)/register-driver/step-3',
            params: {
                ...params,
                vehicleBrand: vehicleBrand.trim(),
                vehicleModel: vehicleModel.trim(),
                vehicleYear,
                vehiclePlate: vehiclePlate.trim().toUpperCase(),
                vehicleColor,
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
                        <Text style={styles.stepText}>Paso 2 de 3</Text>
                    </View>
                </View>

                {/* Progress */}
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: '66%' }]} />
                </View>

                <Text style={styles.sectionTitle}>Datos del Vehículo</Text>

                <View style={styles.form}>
                    <Input
                        label="Marca"
                        placeholder="Toyota, Chevrolet, Ford..."
                        value={vehicleBrand}
                        onChangeText={setVehicleBrand}
                        icon={carIcon}
                        error={errors.vehicleBrand}
                    />
                    <Input
                        label="Modelo"
                        placeholder="Corolla, Aveo, Fiesta..."
                        value={vehicleModel}
                        onChangeText={setVehicleModel}
                        error={errors.vehicleModel}
                    />
                    <Input
                        label="Año"
                        placeholder="2019"
                        value={vehicleYear}
                        onChangeText={setVehicleYear}
                        keyboardType="numeric"
                        maxLength={4}
                        icon={calendarIcon}
                        error={errors.vehicleYear}
                    />
                    <Input
                        label="Placa"
                        placeholder="ABC123"
                        value={vehiclePlate}
                        onChangeText={setVehiclePlate}
                        autoCapitalize="characters"
                        icon={hashIcon}
                        error={errors.vehiclePlate}
                    />

                    {/* Color selector */}
                    <Text style={styles.colorLabel}>Color del vehículo</Text>
                    <View style={styles.colorGrid}>
                        {COLORS_OPTIONS.map((c) => (
                            <TouchableOpacity
                                key={c.name}
                                style={[
                                    styles.colorOption,
                                    vehicleColor === c.name && styles.colorOptionSelected,
                                ]}
                                onPress={() => setVehicleColor(c.name)}
                                activeOpacity={0.7}
                            >
                                <View
                                    style={[
                                        styles.colorCircle,
                                        { backgroundColor: c.hex, borderColor: c.border },
                                    ]}
                                />
                                <Text
                                    style={[
                                        styles.colorName,
                                        vehicleColor === c.name && styles.colorNameSelected,
                                    ]}
                                >
                                    {c.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Button
                        title="Siguiente →"
                        onPress={handleNext}
                        size="lg"
                        style={{ marginTop: Spacing.xl }}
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
    progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.xl },
    form: {},
    colorLabel: {
        fontSize: 14, fontWeight: '500', color: Colors.textPrimary, marginBottom: Spacing.sm,
    },
    colorGrid: {
        flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg,
    },
    colorOption: {
        alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12,
        borderRadius: BorderRadius.sm, borderWidth: 1.5, borderColor: Colors.border,
        backgroundColor: Colors.surface, minWidth: 70,
    },
    colorOptionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryFaint },
    colorCircle: {
        width: 24, height: 24, borderRadius: 12, borderWidth: 2, marginBottom: 4,
    },
    colorName: { fontSize: 11, color: Colors.textSecondary },
    colorNameSelected: { color: Colors.primary, fontWeight: '600' },
});
