#!/bin/bash
# Seed data script for OmniLogistics Core
# Run after setup-local.sh to populate demo data

set -e

echo "🌱 Seeding demo data..."

# Check if API is running
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo "❌ API not running. Start it first: cd apps/api && npm run start:dev"
    exit 1
fi

# Seed some demo trips
echo "📝 Creating demo trips..."

# Trip 1
curl -s -X POST http://localhost:3000/trips \
  -H "Content-Type: application/json" \
  -d '{
    "originName": "Centro Comercial Saya",
    "destName": "Playa El Agua",
    "originLat": 11.6947,
    "originLng": -70.1933,
    "destLat": 11.6900,
    "destLng": -70.1980,
    "price": 15.50,
    "vehicleType": "car",
    "driverName": "Carlos Mendoza",
    "userId": null
  }' > /dev/null

# Trip 2
curl -s -X POST http://localhost:3000/trips \
  -H "Content-Type: application/json" \
  -d '{
    "originName": "Aeropuerto Internacional",
    "destName": "Hotel Maria",
    "originLat": 11.7000,
    "originLng": -70.1900,
    "destLat": 11.6850,
    "destLng": -70.1950,
    "price": 25.00,
    "vehicleType": "car",
    "driverName": "Juan Pérez",
    "userId": null
  }' > /dev/null

# Trip 3
curl -s -X POST http://localhost:3000/trips \
  -H "Content-Type: application/json" \
  -d '{
    "originName": "Universidad de Margarita",
    "destName": "Plaza Bolívar",
    "originLat": 11.6920,
    "originLng": -70.1880,
    "destLat": 11.6890,
    "destLng": -70.1920,
    "price": 8.00,
    "vehicleType": "moto",
    "driverName": "Pedro García",
    "userId": null
  }' > /dev/null

echo "✅ Demo trips created!"

# Verify
TRIP_COUNT=$(curl -s http://localhost:3000/trips/all | grep -o '"id"' | wc -l)
echo "📊 Total trips in DB: $TRIP_COUNT"

echo ""
echo "🎉 Seed complete! Visit http://localhost:5173/admin to see the admin panel."
