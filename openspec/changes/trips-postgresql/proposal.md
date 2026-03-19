# Proposal: Viajes en PostgreSQL

## Intent

Los viajes actualmente se guardan solo en AsyncStorage (local). Esto significa que no hay registro real en el backend, no se pueden consultar desde un panel admin, y se pierden si el usuario reinstala la app. Necesitamos persistir viajes en PostgreSQL via Prisma.

## Scope

### In Scope
- Modelo `Trip` en Prisma con relaciones a `User`
- Endpoint CRUD: `POST /trips`, `GET /trips`, `GET /trips/:id`
- App envía viaje al backend al completar (además de AsyncStorage local)
- Endpoint `PATCH /trips/:id` para actualizar rating y complaint

### Out of Scope
- Tracking GPS en tiempo real guardado en DB
- Pagos reales / pasarela
- Matching conductor-pasajero real

## Approach

1. Agregar modelo `Trip` al schema Prisma con campos: origin, destination, price, vehicleType, driverName, rating, complaint, status, userId
2. Crear `TripController` con CRUD endpoints
3. Desde `completed.tsx`, enviar POST al backend con datos del viaje
4. Desde `trip-detail.tsx`, enviar PATCH para actualizar rating/complaint

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `prisma/schema.prisma` | Modified | Agregar modelo Trip |
| `src/logistics/infrastructure/http/trip.controller.ts` | New | CRUD controller |
| `src/app.module.ts` | Modified | Registrar TripController |
| `omnilogistics-app/app/trip/completed.tsx` | Modified | POST al backend |
| `omnilogistics-app/app/(passenger)/trip-detail.tsx` | Modified | PATCH rating/complaint |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Migración DB rompe datos existentes | Low | Prisma migrate con `--create-only` primero |
| App offline no puede guardar | Med | Mantener AsyncStorage como fallback |

## Rollback Plan

Revertir migración Prisma (`prisma migrate reset`). Datos locales en AsyncStorage siguen intactos.

## Success Criteria

- [ ] `POST /trips` crea viaje en PostgreSQL
- [ ] `GET /trips?userId=X` retorna viajes del usuario
- [ ] `PATCH /trips/:id` actualiza rating y complaint
- [ ] App envía viaje al completar y actualiza desde trip-detail
