import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    Platform,
    ActivityIndicator,
    Keyboard,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { ArrowLeft, MapPin, Search, Navigation } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { searchPlaces } from '../../services/nominatim';
import { useTheme } from '../../contexts/ThemeContext';

interface PlaceResult {
    name: string;
    area: string;
    lat: number;
    lng: number;
    distance?: string;
}

export default function SelectDestinationScreen() {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [results, setResults] = useState<PlaceResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [currentAddress, setCurrentAddress] = useState('Mi ubicación');
    const { isDark, colors } = useTheme();

    // Obtener ubicación actual para el campo de origen
    useEffect(() => {
        (async () => {
            try {
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
                setCurrentLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
                const geocode = await Location.reverseGeocodeAsync({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                });
                if (geocode[0]) {
                    const g = geocode[0];
                    setCurrentAddress(`${g.street || g.name || 'Mi ubicación'}, ${g.city || g.region || ''}`);
                }
            } catch {
                setCurrentAddress('Mi ubicación');
            }
        })();
    }, []);

    // Buscar con Nominatim (OSM) cuando escribe
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSearch = useCallback((text: string) => {
        setSearch(text);
        if (text.trim().length < 2) {
            setResults([]);
            return;
        }

        // Debounce de 400ms para no spamear Nominatim
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        searchTimeout.current = setTimeout(async () => {
            setLoading(true);
            try {
                const places = await searchPlaces(
                    text,
                    currentLocation?.lat,
                    currentLocation?.lng,
                );
                const mapped: PlaceResult[] = places.map((p) => {
                    let distance: string | undefined;
                    if (currentLocation) {
                        const d = getDistanceKm(currentLocation.lat, currentLocation.lng, p.lat, p.lng);
                        distance = `${d.toFixed(1)} km`;
                    }
                    return {
                        name: p.name,
                        area: p.area,
                        lat: p.lat,
                        lng: p.lng,
                        distance,
                    };
                });
                setResults(mapped);
            } catch {
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 400);
    }, [currentLocation]);

    // Calcular distancia entre dos coordenadas
    const getDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const selectPlace = (item: PlaceResult) => {
        Keyboard.dismiss();
        const distance = item.distance || '0 km';
        router.push({
            pathname: '/trip/confirm',
            params: {
                destName: item.name,
                destArea: item.area,
                destLat: item.lat.toString(),
                destLng: item.lng.toString(),
                distance,
                originLat: currentLocation?.lat.toString() || '10.4806',
                originLng: currentLocation?.lng.toString() || '-66.9036',
                originName: currentAddress,
            },
        });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>¿A dónde vas?</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Inputs Container */}
            <View style={styles.inputsWrapper}>
                {/* Origin */}
                <View style={[styles.inputContainer, styles.originContainer]}>
                    <Navigation size={16} color="#22C55E" style={styles.inputIcon} />
                    <Text style={styles.originText} numberOfLines={1}>{currentAddress}</Text>
                </View>

                {/* Destination */}
                <View style={[styles.inputContainer, styles.destContainer]}>
                    <Search size={16} color="#38BDF8" style={styles.inputIcon} />
                    <TextInput
                        style={styles.destInput}
                        placeholder="Escribir destino..."
                        placeholderTextColor={Colors.textMuted}
                        value={search}
                        onChangeText={handleSearch}
                        autoFocus
                        returnKeyType="search"
                    />
                    {loading && <ActivityIndicator size="small" color="#38BDF8" />}
                </View>
            </View>

            {/* Results */}
            <FlatList
                data={results}
                keyExtractor={(item, i) => `${item.lat}-${item.lng}-${i}`}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                    search.length > 1 && !loading ? (
                        <View style={styles.emptyState}>
                            <MapPin size={40} color="#CBD5E1" />
                            <Text style={styles.emptyText}>Escribe una dirección para buscar</Text>
                        </View>
                    ) : null
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.suggestionRow}
                        onPress={() => selectPlace(item)}
                    >
                        <View style={styles.suggestionIconWrapper}>
                            <MapPin size={18} color={Colors.textSecondary} />
                        </View>
                        <View style={styles.suggestionInfo}>
                            <Text style={styles.suggestionName} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.suggestionArea} numberOfLines={1}>{item.area}</Text>
                        </View>
                        {item.distance && (
                            <Text style={styles.suggestionDist}>{item.distance}</Text>
                        )}
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    backButton: {
        width: 40, height: 40,
        alignItems: 'flex-start', justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    inputsWrapper: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        height: 50,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
    },
    originContainer: {
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#DCFCE7',
    },
    destContainer: {
        backgroundColor: '#F0F9FF',
        borderWidth: 1.5,
        borderColor: '#38BDF8',
    },
    inputIcon: {
        marginRight: Spacing.sm,
    },
    originText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: Colors.textPrimary,
    },
    destInput: {
        flex: 1,
        fontSize: 14,
        color: Colors.textPrimary,
        height: '100%',
    },
    listContainer: {
        paddingHorizontal: Spacing.xl,
        paddingBottom: 100,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    suggestionIconWrapper: {
        width: 40, height: 40,
        borderRadius: 20,
        backgroundColor: '#F0F9FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    suggestionInfo: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    suggestionName: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    suggestionArea: {
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 2,
    },
    suggestionDist: {
        fontSize: 13,
        color: '#38BDF8',
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textMuted,
    },
});
