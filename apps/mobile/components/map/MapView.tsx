/**
 * MapView Component - Expo Go Compatible
 * 
 * Wrapper around react-native-maps that shows a placeholder in Expo Go
 * and full functionality after prebuild
 */
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

// Only import MapView when not in Expo Go
let MapViewComponent: any = null;
let MarkerComponent: any = null;
let PolylineComponent: any = null;

try {
  const Maps = require('react-native-maps');
  MapViewComponent = Maps.default;
  MarkerComponent = Maps.Marker;
  PolylineComponent = Maps.Polyline;
} catch (e) {
  // Will use fallback
}

// Fallback component for Expo Go
function FallbackMapView({ children, style, ...props }: any) {
  return (
    <View style={[styles.fallbackContainer, style]} {...props}>
      <View style={styles.fallbackContent}>
        <Text style={styles.fallbackIcon}>🗺️</Text>
        <Text style={styles.fallbackTitle}>Mapa</Text>
        <Text style={styles.fallbackText}>
          {props.initialRegion 
            ? `${props.initialRegion.latitude?.toFixed(4)}, ${props.initialRegion.longitude?.toFixed(4)}`
            : 'Cargando mapa...'}
        </Text>
        {children}
      </View>
    </View>
  );
}

// Wrapper that uses native MapView or fallback
export default function MapView(props: any) {
  if (MapViewComponent) {
    return React.createElement(MapViewComponent, props);
  }
  return <FallbackMapView {...props} />;
}

// Export Marker if available, otherwise use View
export function Marker({ coordinate, children, ...props }: any) {
  if (MarkerComponent) {
    return React.createElement(MarkerComponent, { coordinate, ...props }, children);
  }
  return (
    <View style={styles.markerContainer}>
      <View style={styles.marker}>
        <Text style={styles.markerDot}>📍</Text>
      </View>
      {children}
    </View>
  );
}

// Export Polyline if available, otherwise use nothing
export function Polyline({ coordinates, strokeColor, strokeWidth, ...props }: any) {
  if (PolylineComponent) {
    return React.createElement(PolylineComponent, { 
      coordinates, 
      strokeColor: strokeColor || '#38BDF8', 
      strokeWidth: strokeWidth || 3,
      ...props 
    });
  }
  // Fallback: show route as simple line indicator
  return (
    <View style={styles.polylineFallback}>
      <Text style={styles.polylineText}>📍 → 📍 Ruta simulada</Text>
    </View>
  );
}

export const PROVIDER_GOOGLE = undefined;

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
  polylineFallback: {
    position: 'absolute',
    top: '50%',
    left: '20%',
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
