import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  User,
  Lock,
  Moon,
  Bell,
  Globe,
  FileText,
  Shield,
  Phone,
  LogOut,
  Camera,
  ChevronRight,
  UserCircle,
  MessageCircle,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useAuthStore } from '../../store/auth.store';
import { useTheme } from '../../contexts/ThemeContext';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { isDark, toggleTheme, colors } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: 'destructive', onPress: logout },
      ],
    );
  };

  const handleEditProfile = () => {
    Alert.alert(
      'Próximamente',
      'La edición de perfil estará disponible pronto.',
    );
  };

  const handleChangePassword = () => {
    Alert.alert(
      'Próximamente',
      'El cambio de contraseña estará disponible pronto.',
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <User size={24} color="#0F172A" style={{ marginRight: 8 }} />
        <Text style={styles.title}>Mi Perfil</Text>
      </View>

      {/* Profile Info */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <UserCircle size={56} color="#FFFFFF" />
          </View>
          <View style={styles.cameraIcon}>
            <Camera size={12} color="#FFFFFF" />
          </View>
        </View>
        <Text style={[styles.userName, { color: colors.textPrimary }]}>
          {user?.fullName || 'María López'}
        </Text>
        <Text style={styles.userEmail}>{user?.email || 'maria@email.com'}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>PASAJERO</Text>
        </View>
        <Text style={styles.joinDate}>Miembro desde: Feb 2026</Text>
      </View>

      {/* Menu List */}
      <View
        style={[
          styles.menuContainer,
          { borderTopColor: colors.border, borderBottomColor: colors.border },
        ]}
      >
        {/* Information */}
        <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
          <User size={20} color="#38BDF8" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Editar información personal
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleChangePassword}
        >
          <Lock size={20} color="#38BDF8" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Cambiar contraseña
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(passenger)/my-complaints')}
        >
          <MessageCircle size={20} color="#EF4444" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Mis Quejas
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        {/* Preferences */}
        <View style={styles.menuItemToggle}>
          <Moon size={20} color="#F59E0B" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Modo oscuro
          </Text>
          <View style={{ flex: 1 }} />
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: '#E2E8F0', true: '#BAE6FD' }}
            thumbColor={isDark ? '#38BDF8' : '#FFFFFF'}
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
            thumbColor={notifications ? '#38BDF8' : '#FFFFFF'}
          />
        </View>

        <TouchableOpacity style={styles.menuItem}>
          <Globe size={20} color="#38BDF8" style={{ width: 30 }} />
          <Text style={styles.menuLabel}>Idioma: Español</Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        {/* Docs & Support */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(passenger)/legal/terms')}
        >
          <FileText size={20} color="#94A3B8" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Términos y condiciones
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(passenger)/legal/privacy')}
        >
          <Shield size={20} color="#F59E0B" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Política de privacidad
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(passenger)/legal/support')}
        >
          <Phone size={20} color="#475569" style={{ width: 30 }} />
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Contactar soporte
          </Text>
          <View style={{ flex: 1 }} />
          <ChevronRight size={18} color="#CBD5E1" />
        </TouchableOpacity>
      </View>

      {/* Logout and Delete */}
      <View style={styles.dangerZone}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={16} color="#EF4444" style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Eliminar cuenta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },

  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#38BDF8',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  roleBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  roleText: { color: '#38BDF8', fontSize: 11, fontWeight: '800' },
  joinDate: { fontSize: 12, color: '#94A3B8' },

  menuContainer: {
    paddingHorizontal: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuItemToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },

  dangerZone: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xl,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#EF4444',
  },
  deleteBtn: {},
  deleteText: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '500',
  },
});
