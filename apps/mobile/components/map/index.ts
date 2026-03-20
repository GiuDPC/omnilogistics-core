/**
 * MapView Component - Expo Go Compatible
 * 
 * Wrapper around react-native-maps that shows a placeholder in Expo Go
 * and full functionality after prebuild
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Try to import native maps
let NativeMapView: any = null;
let NativeMarker: any = null;
let NativePolyline: any = null;

try {
  const Maps = require('react-native-maps');
  NativeMapView = Maps.default;
  NativeMarker = Maps.Marker;
  NativePolyline = Maps.Polyline;
} catch (e: any) {
  // Native maps not available
  console.log('[NativeMaps Fallback]', e?.message || e);
}

// Fallback component for Expo Go without native code
function FallbackMapView(props: any) {
  const { children, style, initialRegion, ...rest } = props;
  return React.createElement(
    View,
    { style: [styles.fallbackContainer, style], ...rest },
    React.createElement(
      View,
      { style: styles.fallbackContent },
      React.createElement(Text, { style: styles.fallbackIcon }, '🗺️'),
      React.createElement(Text, { style: styles.fallbackTitle }, 'Mapa'),
      React.createElement(
        Text,
        { style: styles.fallbackText },
        initialRegion
          ? `${Number(initialRegion.latitude).toFixed(4)}, ${Number(initialRegion.longitude).toFixed(4)}`
          : 'Cargando...'
      )
    ),
    children
  );
}

// Fallback Marker
function FallbackMarker(props: any) {
  const { children, ...rest } = props;
  return React.createElement(
    View,
    { style: styles.markerContainer, ...rest },
    React.createElement(
      View,
      { style: styles.marker },
      React.createElement(Text, { style: styles.markerDot }, '📍')
    ),
    children
  );
}

// Fallback Polyline
function FallbackPolyline(props: any) {
  const { coordinates } = props;
  return React.createElement(
    View,
    { style: styles.polylineContainer },
    React.createElement(
      Text,
      { style: styles.polylineText },
      `📍 → 📍 Ruta (${coordinates?.length || 0} puntos)`
    )
  );
}

// Export using native or fallback
const MapViewExport = NativeMapView || FallbackMapView;
const MarkerExport = NativeMarker || FallbackMarker;
const PolylineExport = NativePolyline || FallbackPolyline;

export const MapView = MapViewExport;
export const Marker = MarkerExport;
export const Polyline = PolylineExport;
export const PROVIDER_GOOGLE = undefined;
export default MapViewExport;

const styles = StyleSheet.create({
  fallbackContainer: {
    backgroundColor: '#E8F4FD',
    borderRadius: 12,
    overflow: 'hidden',
  },
  fallbackContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    minHeight: 200,
  },
  fallbackIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  fallbackTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  fallbackText: {
    fontSize: 12,
    color: '#64748B',
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  markerDot: {
    fontSize: 16,
  },
  polylineContainer: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: '#38BDF8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  polylineText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
});
