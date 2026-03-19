# OmniLogistics Mobile

> React Native mobile app for passengers and drivers, built with Expo.

![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react)
![Expo](https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator (optional)
- Expo Go app on physical device

### Installation

```bash
# From monorepo root, install all dependencies
npm install

# Or install specifically for mobile app
cd apps/mobile
npm install
```

### Running the App

```bash
# Start Expo development server
cd apps/mobile
npm start

# On iOS Simulator
npm run ios

# On Android Emulator
npm run android

# On Web
npm run web
```

## 📱 App Features

### For Passengers

- 🔐 Authentication (login/register)
- 📍 Trip booking with location picker
- 🗺️ Real-time driver tracking on map
- 💳 Wallet with balance display
- 📝 Trip history
- ⚠️ Submit complaints

### For Drivers

- 🔐 Authentication (login/register)
- 📋 Incoming ride requests
- 🗺️ Navigation with current location
- 💰 Earnings dashboard
- 📊 Trip statistics

## 📁 Project Structure

```
apps/mobile/
├── app/                       # Expo Router screens
│   ├── (auth)/               # Authentication screens
│   │   ├── login-passenger.tsx
│   │   ├── login-driver.tsx
│   │   ├── register-passenger.tsx
│   │   ├── register-driver/
│   │   │   ├── step-1.tsx
│   │   │   ├── step-2.tsx
│   │   │   └── step-3.tsx
│   │   └── welcome.tsx
│   ├── (passenger)/          # Passenger screens
│   │   ├── index.tsx        # Home
│   │   ├── trips.tsx        # Trip history
│   │   ├── wallet.tsx       # Wallet
│   │   ├── profile.tsx      # Profile
│   │   └── complaints.tsx    # Complaints
│   ├── (driver)/            # Driver screens
│   │   ├── index.tsx        # Dashboard
│   │   ├── earnings.tsx      # Earnings
│   │   ├── wallet.tsx       # Wallet
│   │   └── profile.tsx       # Profile
│   └── trip/                 # Trip flow screens
│       ├── select-destination.tsx
│       ├── searching.tsx
│       ├── confirm.tsx
│       └── tracking.tsx
├── components/               # Reusable UI components
│   └── ui/
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Input.tsx
│       └── CustomTabBar.tsx
├── services/                 # API integration
│   ├── api.ts               # Axios client
│   ├── nominatim.ts         # Geocoding
│   └── osrm.ts              # Routing
├── store/                   # Zustand stores
│   ├── auth.store.ts
│   ├── ride.store.ts
│   ├── trips.store.ts
│   └── wallet.store.ts
├── constants/                # App constants
│   ├── api.ts               # API endpoints
│   ├── colors.ts            # Color palette
│   ├── typography.ts         # Font styles
│   └── types.ts             # TypeScript types
├── contexts/                 # React contexts
│   └── ThemeContext.tsx
├── app.json                 # Expo configuration
├── tsconfig.json
└── package.json
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in `apps/mobile/`:

```env
API_URL=http://localhost:3000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### Expo Configuration (app.json)

Key configurations in `app.json`:

- **Scheme**: `omnilogistics` (for deep linking)
- **Bundle ID**: `com.omnilogistics.app`
- **Permissions**: Location, Camera, Storage

## 🗺️ Maps Integration

The app uses React Native Maps with Google Maps API:

1. Install Google Maps API key in `app.json`
2. Enable Maps SDK for iOS and Android
3. Configure API restrictions in Google Cloud Console

## 📡 API Integration

All API calls go through `@omnilogistics/shared` types:

```typescript
import { API_ENDPOINTS, Trip, User } from '@omnilogistics/shared';
import { api } from '../services/api';

// Create a trip
const trip = await api.post<Trip>(API_ENDPOINTS.TRIPS.CREATE, {
  pickup: { ... },
  dropoff: { ... },
});
```

## 🔐 Authentication

The app uses JWT tokens stored securely:

```typescript
// Using expo-secure-store
import * as SecureStore from 'expo-secure-store';

// Store token
await SecureStore.setItemAsync('token', jwtToken);

// Retrieve token
const token = await SecureStore.getItemAsync('token');
```

## 📦 Tech Stack

- **Framework**: Expo SDK 54
- **Language**: TypeScript 5.9
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **API Client**: Axios + React Query
- **Maps**: React Native Maps
- **Location**: expo-location
- **Storage**: expo-secure-store + AsyncStorage
- **Real-time**: Socket.IO client
- **Styling**: StyleSheet (inline styles)

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

## 🐛 Troubleshooting

### Metro bundler issues

```bash
# Clear cache
npx expo start --clear

# Reset to default
npx expo start --reset-cache
```

### Location permissions

Ensure `NSLocationWhenInUseUsageDescription` is set in `app.json` under `ios.infoPlist`.

### Google Maps not loading

1. Verify API key in `app.json`
2. Check API restrictions in Google Cloud Console
3. Ensure Maps SDK is enabled for both iOS and Android

## 🚢 Building for Production

### iOS

```bash
npx expo build:ios
# or with EAS
eas build --platform ios
```

### Android

```bash
npx expo build:android
# or with EAS
eas build --platform android
```

### Expo Prebuild

```bash
# Generate native directories
npx expo prebuild

# Then build with native tools
cd ios && xcodebuild ...
cd android && ./gradlew assembleRelease
```
