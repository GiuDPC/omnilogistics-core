/**
 * Servicio de búsqueda de lugares con Nominatim (OpenStreetMap).
 * 100% gratuito, sin API key. Filtrado a Venezuela.
 *
 * Docs: https://nominatim.org/release-docs/develop/api/Search/
 */

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';

export interface NominatimPlace {
    displayName: string;
    name: string;
    area: string;
    lat: number;
    lng: number;
}

interface NominatimRaw {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
    address?: {
        road?: string;
        neighbourhood?: string;
        suburb?: string;
        city?: string;
        town?: string;
        village?: string;
        state?: string;
        country?: string;
        shop?: string;
        amenity?: string;
        building?: string;
    };
    namedetails?: {
        name?: string;
    };
}

/**
 * Busca lugares en Venezuela usando Nominatim.
 * Prioriza resultados cercanos a la ubicación del usuario.
 *
 * @param query Texto de búsqueda (ej. "Las Virtudes")
 * @param userLat Latitud actual del usuario (para bias geográfico)
 * @param userLng Longitud actual del usuario (para bias geográfico)
 * @param limit Máximo de resultados (default 8)
 */
export async function searchPlaces(
    query: string,
    userLat?: number,
    userLng?: number,
    limit = 8,
): Promise<NominatimPlace[]> {
    if (!query || query.trim().length < 2) return [];

    try {
        const params = new URLSearchParams({
            q: query,
            countrycodes: 've',
            format: 'json',
            addressdetails: '1',
            limit: String(limit),
            dedupe: '1',
        });

        // Si tenemos la ubicación del usuario, crear un viewbox de ~50km alrededor
        // y activar bounded=0 para priorizar sin excluir
        if (userLat && userLng) {
            const delta = 0.5; // ~50km
            params.set('viewbox', `${userLng - delta},${userLat + delta},${userLng + delta},${userLat - delta}`);
            params.set('bounded', '0'); // Prioriza dentro del viewbox pero no excluye fuera
        }

        const response = await fetch(`${NOMINATIM_BASE}?${params}`, {
            headers: {
                'Accept-Language': 'es',
                'User-Agent': 'OmniLogistics-App/1.0',
            },
        });

        if (!response.ok) return [];

        const data: NominatimRaw[] = await response.json();

        return data.map((item) => {
            const addr = item.address || {};
            // Nombre: priorizar amenity/shop > road > neighbourhood > display_name
            const name = addr.amenity || addr.shop || addr.building || addr.road || addr.neighbourhood || item.display_name.split(',')[0] || 'Sin nombre';
            const city = addr.city || addr.town || addr.village || addr.suburb || '';
            const state = addr.state || '';
            const area = [city, state].filter(Boolean).join(', ');

            return {
                displayName: item.display_name,
                name,
                area: area || 'Venezuela',
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
            };
        });
    } catch (error) {
        console.warn('[Nominatim] Error buscando lugares:', error);
        return [];
    }
}
