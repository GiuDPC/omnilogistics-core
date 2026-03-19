import { Tabs } from 'expo-router';
import { Home, BarChart3, Wallet, UserCircle } from 'lucide-react-native';
import { CustomTabBar } from '../../components/ui/CustomTabBar';

export default function DriverTabLayout() {
    return (
        <Tabs
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
                }}
            />
            <Tabs.Screen
                name="earnings"
                options={{
                    title: 'Ganancias',
                    tabBarIcon: ({ color, size }) => <BarChart3 size={size} color={color} />,
                }}
            />
            <Tabs.Screen
                name="wallet"
                options={{
                    title: 'Billetera',
                    tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color, size }) => <UserCircle size={size} color={color} />,
                }}
            />
            {/* Ocultar pantallas auxiliares del tab bar */}
            <Tabs.Screen name="current-ride" options={{ tabBarButton: () => null }} />
            <Tabs.Screen name="incoming-ride" options={{ tabBarButton: () => null }} />
            <Tabs.Screen name="active-ride-pickup" options={{ tabBarButton: () => null }} />
            <Tabs.Screen name="ride-completed" options={{ tabBarButton: () => null }} />
        </Tabs>
    );
}
