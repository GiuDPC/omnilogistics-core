import { Stack } from 'expo-router';
import { Colors } from '../../../constants/colors';

export default function RegisterDriverLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: Colors.background },
                animation: 'slide_from_right',
            }}
        />
    );
}
