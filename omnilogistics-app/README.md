# OmniLogistics App

Aplicación móvil con React Native (Expo) para pasajeros y conductores.

## Setup

```bash
npm install
npx expo start --clear
```

## Estructura

```
app/
├── (auth)/              # Login, registro pasajero/conductor
├── (passenger)/         # Pantallas pasajero
│   ├── index.tsx        # Home con mapa y recientes
│   ├── trips.tsx        # Mis viajes (historial real)
│   ├── trip-detail.tsx  # Detalle de un viaje
│   ├── wallet.tsx       # Billetera con saldo real
│   ├── profile.tsx      # Perfil con dark mode, legal
│   ├── complaints.tsx   # Reportar problema
│   └── legal/           # Términos, privacidad, soporte
├── (driver)/            # Pantallas conductor
│   ├── index.tsx        # Home del conductor
│   ├── incoming-ride.tsx    # Viaje entrante
│   ├── active-ride-pickup.tsx # Recogiendo pasajero
│   ├── current-ride.tsx     # Viaje en curso
│   ├── ride-completed.tsx   # Viaje completado
│   ├── earnings.tsx     # Ganancias
│   ├── wallet.tsx       # Billetera conductor
│   └── profile.tsx      # Perfil conductor
├── trip/                # Flujo de viaje pasajero
│   ├── select-destination.tsx
│   ├── confirm.tsx      # Selección Carro/Moto
│   ├── searching.tsx    # Buscando conductor
│   ├── tracking.tsx     # Seguimiento en vivo
│   └── completed.tsx    # Viaje completado
├── _layout.tsx          # Layout principal + AuthGate
└── index.tsx            # Entry point

store/
├── auth.store.ts        # Zustand — autenticación
├── trips.store.ts       # Zustand — historial de viajes
└── wallet.store.ts      # Zustand — billetera
```

## Funcionalidades

- 🗺️ Mapa con vehículos cercanos (Punto Fijo)
- 🚗🏍️ Selección Carro/Moto con precios diferenciados
- 📍 Tracking en tiempo real con ruta OSRM
- 💰 Billetera con saldo persistente
- ⭐ Calificación de viajes
- 📋 Reportar problemas
- 🌙 Dark mode
- 👤 Perfil con páginas legales

## Stack
- **Expo** + **React Native**
- **expo-router** — Navegación
- **react-native-maps** — Mapas
- **zustand** + **AsyncStorage** — Estado persistente
- **axios** — HTTP client
- **lucide-react-native** — Iconos
