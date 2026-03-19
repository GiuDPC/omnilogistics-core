/**
 * Servicio de rutas con OSRM (Open Source Routing Machine).
 * 100% gratuito, sin API key. Rutas reales por calles.
 *
 * Docs: https://project-osrm.org/docs/v5.24.0/api/
 */

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

export interface OSRMRoute {
    /** Coordenadas decodificadas para <Polyline> */
    coordinates: Array<{ latitude: number; longitude: number }>;
    /** Distancia en kilómetros */
    distanceKm: number;
    /** Duración en minutos */
    durationMin: number;
}

interface OSRMResponse {
    code: string;
    routes: Array<{
        geometry: string;
        distance: number; // metros
        duration: number; // segundos
    }>;
}

/**
 * Decodifica un string de polyline encoded (formato Google).
 * Implementación inline para evitar dependencias externas.
 * Ref: https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 */
function decodePolyline(encoded: string): Array<[number, number]> {
    const points: Array<[number, number]> = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
        let shift = 0;
        let result = 0;
        let byte: number;

        // Decode latitude
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);
        lat += result & 1 ? ~(result >> 1) : result >> 1;

        // Decode longitude
        shift = 0;
        result = 0;
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);
        lng += result & 1 ? ~(result >> 1) : result >> 1;

        points.push([lat / 1e5, lng / 1e5]);
    }

    return points;
}

/**
 * Obtiene la ruta real por calles entre dos puntos usando OSRM.
 * @param originLat Latitud origen
 * @param originLng Longitud origen
 * @param destLat Latitud destino
 * @param destLng Longitud destino
 * @returns Ruta con coordenadas, distancia y duración
 */
export async function getRoute(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
): Promise<OSRMRoute | null> {
    try {
        const url = `${OSRM_BASE}/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=polyline`;

        const response = await fetch(url);
        if (!response.ok) return null;

        const data: OSRMResponse = await response.json();

        if (data.code !== 'Ok' || !data.routes.length) return null;

        const route = data.routes[0];

        // Decodificar polyline → array de [lat, lng]
        const decoded = decodePolyline(route.geometry);

        const coordinates = decoded.map(([lat, lng]) => ({
            latitude: lat,
            longitude: lng,
        }));

        return {
            coordinates,
            distanceKm: route.distance / 1000,
            durationMin: route.duration / 60,
        };
    } catch (error) {
        console.warn('[OSRM] Error obteniendo ruta:', error);
        return null;
    }
}
