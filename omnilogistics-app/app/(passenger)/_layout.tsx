import { Tabs } from 'expo-router';
import { Home, MapPin, Wallet, UserCircle } from 'lucide-react-native';
import { CustomTabBar } from '../../components/ui/CustomTabBar';

export default function PassengerTabLayout() {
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
                name="trips"
                options={{
                    title: 'Viajes',
                    tabBarIcon: ({ color, size }) => <MapPin size={size} color={color} />,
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
            {/* Ocultar tabs internos que no deben aparecer en la barra */}
            <Tabs.Screen
                name="complaints"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="trip/[id]"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="trip/analysis-result"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="trip/analyze"
                options={{ href: null }}
            />
        </Tabs>
    );
}
