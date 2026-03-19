import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, Switch, Alert } from 'react-native';
import { User, UserCircle, Camera, Car, FileText, CheckCircle2, Lock, Moon, Bell, LogOut, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useAuthStore } from '../../store/auth.store';
import { useTheme } from '../../contexts/ThemeContext';

export default function DriverProfileScreen() {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { isDark, toggleTheme } = useTheme();
    const [notifications, setNotifications] = useState(true);

    const handleLogout = () => {
        Alert.alert('Cerrar sesión', '¿Estás seguro?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Cerrar sesión', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/welcome'); } },
        ]);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <User size={24} color="#0F172A" style={{ marginRight: 8 }} />
                <Text style={styles.title}>Mi Perfil</Text>
            </View>

            {/* Profile Info */}
            <View style={styles.profileHero}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <UserCircle size={56} color="#FFFFFF" />
                    </View>
                    <View style={styles.cameraIcon}>
                        <Camera size={12} color="#FFFFFF" />
                    </View>
                </View>
                <Text style={styles.userName}>{user?.fullName || 'Conductor'}</Text>
                <Text style={styles.userEmail}>{user?.email || ''}</Text>

                <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>CONDUCTOR</Text>
                </View>

                <View style={styles.ratingRow}>
                    <Text style={styles.star}>★</Text>
                    <Text style={styles.ratingText}>4.8 - 148 viajes</Text>
                </View>
            </View>

            {/* Vehicles Card */}
            <View style={styles.cardSection}>
                <View style={styles.cardHeader}>
                    <Car size={18} color="#0EA5E9" style={{ marginRight: 8 }} />
                    <Text style={styles.cardTitle}>Mi Vehículo</Text>
                </View>
                <View style={styles.vehicleInfoRow}>
                    <View style={styles.vCol}>
                        <Text style={styles.vLabel}>Modelo</Text>
                        <Text style={styles.vValue}>Toyota Corolla 2019</Text>
                    </View>
                    <View style={styles.vCol}>
                        <Text style={styles.vLabel}>Placa</Text>
                        <Text style={styles.vPlaca}>ABC123</Text>
                    </View>
                    <View style={styles.vCol}>
                        <Text style={styles.vLabel}>Color</Text>
                        <Text style={styles.vValue}>Blanco</Text>
                    </View>
                </View>
            </View>

            {/* Documents Card */}
            <View style={styles.cardSection}>
                <View style={styles.cardHeader}>
                    <FileText size={18} color="#94A3B8" style={{ marginRight: 8 }} />
                    <Text style={styles.cardTitleGray}>Mis Documentos</Text>
                </View>

                {['Cédula', 'Licencia de conducir', 'Seguro del vehículo', 'Foto del vehículo'].map((doc, idx) => (
                    <View key={idx} style={styles.docRow}>
                        <Text style={styles.docName}>{doc}</Text>
                        <View style={styles.verifiedBadge}>
                            <CheckCircle2 size={12} color="#10B981" style={{ marginRight: 4 }} />
                            <Text style={styles.verifiedText}>Verificado</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Settings Menu */}
            <View style={styles.menuContainer}>
                <TouchableOpacity style={styles.menuItem}>
                    <User size={20} color="#0EA5E9" style={{ width: 30 }} />
                    <Text style={styles.menuLabel}>Editar información personal</Text>
                    <View style={{ flex: 1 }} />
                    <ChevronRight size={18} color="#CBD5E1" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <Lock size={20} color="#F59E0B" style={{ width: 30 }} />
                    <Text style={styles.menuLabel}>Cambiar contraseña</Text>
                    <View style={{ flex: 1 }} />
                    <ChevronRight size={18} color="#CBD5E1" />
                </TouchableOpacity>

                <View style={styles.menuDivider} />

                {/* Toggles */}
                <View style={styles.menuItemToggle}>
                    <Moon size={20} color="#F59E0B" style={{ width: 30 }} />
                    <Text style={styles.menuLabel}>Modo oscuro</Text>
                    <View style={{ flex: 1 }} />
                    <Switch
                        value={isDark}
                        onValueChange={toggleTheme}
                        trackColor={{ false: '#E2E8F0', true: '#BAE6FD' }}
                        thumbColor={isDark ? '#0EA5E9' : '#FFFFFF'}
                    />
                </View>

                <View style={styles.menuItemToggle}>
                    <Bell size={20} color="#F59E0B" style={{ width: 30 }} />
                    <Text style={styles.menuLabel}>Notificaciones</Text>
                    <View style={{ flex: 1 }} />
                    <Switch
                        value={notifications}
                        onValueChange={setNotifications}
                        trackColor={{ false: '#E2E8F0', true: '#BAE6FD' }}
                        thumbColor={notifications ? '#0EA5E9' : '#FFFFFF'}
                    />
                </View>

            </View>

            {/* Logout */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <LogOut size={16} color="#EF4444" style={{ marginRight: 8 }} />
                <Text style={styles.logoutText}>Cerrar sesión</Text>
            </TouchableOpacity>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg,
        flexDirection: 'row', alignItems: 'center',
    },
    title: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },

    profileHero: { alignItems: 'center', marginBottom: Spacing.xl },
    avatarContainer: { position: 'relative', marginBottom: Spacing.md },
    avatar: {
        width: 80, height: 80, borderRadius: 40, backgroundColor: '#0EA5E9',
        alignItems: 'center', justifyContent: 'center',
    },
    cameraIcon: {
        position: 'absolute', bottom: 0, right: 0,
        backgroundColor: '#38BDF8', width: 24, height: 24, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#FFFFFF',
    },
    userName: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginBottom: 2 },
    userEmail: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.sm },

    roleBadge: {
        backgroundColor: '#0EA5E9', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12,
        marginBottom: Spacing.sm,
    },
    roleText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },

    ratingRow: { flexDirection: 'row', alignItems: 'center' },
    star: { color: '#F59E0B', fontSize: 14, marginRight: 4 },
    ratingText: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },

    cardSection: {
        marginHorizontal: Spacing.xl, marginBottom: Spacing.lg,
        backgroundColor: '#FFFFFF', borderRadius: BorderRadius.lg,
        borderWidth: 1, borderColor: '#E2E8F0',
        padding: Spacing.lg,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    cardTitle: { fontSize: 14, fontWeight: '700', color: '#0EA5E9' },
    cardTitleGray: { fontSize: 14, fontWeight: '700', color: '#64748B' },

    vehicleInfoRow: { flexDirection: 'row', justifyContent: 'space-between' },
    vCol: {},
    vLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 2 },
    vValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
    vPlaca: { fontSize: 13, fontWeight: '800', color: '#0EA5E9' },

    docRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
    },
    docName: { fontSize: 13, color: '#475569', fontWeight: '500' },
    verifiedBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5',
        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    },
    verifiedText: { fontSize: 10, fontWeight: '700', color: '#10B981' },

    menuContainer: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xxl },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
    menuItemToggle: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    menuLabel: { fontSize: 15, fontWeight: '500', color: Colors.textPrimary },
    menuDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 4 },

    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 16, marginHorizontal: Spacing.xl,
    },
    logoutText: { color: '#EF4444', fontSize: 15, fontWeight: '700' },
});
