# Tasks: Viajes en PostgreSQL

## Phase 1: Infrastructure

- [x] 1.1 Agregar modelo `Trip` a `prisma/schema.prisma` con campos: originName, destName, originLat, originLng, destLat, destLng, price, vehicleType, driverName, rating, complaint, status, userId, createdAt.
- [x] 1.2 Agregar relación `trips Trip[]` al modelo `User` en schema.prisma
- [x] 1.3 Ejecutar `npx prisma migrate dev --name add-trip-model`
- [x] 1.4 Ejecutar `npx prisma generate`

## Phase 2: Backend CRUD

- [x] 2.1 Crear `src/logistics/infrastructure/http/trip.controller.ts` con:
  - `POST /trips` — crear viaje (recibe body con datos del viaje)
  - `GET /trips?userId=X` — listar viajes filtrados por userId
  - `GET /trips/:id` — obtener viaje por ID
  - `PATCH /trips/:id` — actualizar rating y/o complaint
- [x] 2.2 Registrar `TripController` en `src/app.module.ts` (agregar a controllers array)

## Phase 3: Frontend Integration

- [x] 3.1 Modificar `omnilogistics-app/app/trip/completed.tsx`: después de `addTrip()` local, enviar `api.post('/trips', tripData)` al backend (fire-and-forget, no bloquear UX)
- [x] 3.2 Modificar `omnilogistics-app/app/(passenger)/trip-detail.tsx`: al enviar queja, también enviar `api.patch('/trips/${tripId}', { complaint })`. Al cargar, intentar `api.get('/trips/${tripId}')` para datos actualizados.

## Phase 4: Verificación

- [x] 4.1 Probar `POST /trips` con curl y verificar dato en PostgreSQL
- [x] 4.2 Probar `GET /trips?userId=X` retorna viajes correctos
- [x] 4.3 Probar `PATCH /trips/:id` actualiza rating y complaint
- [x] 4.4 Probar flujo completo en app: completar viaje → verificar en DB

## Notas de Corrección

- **Fix**: El campo `userId` era obligatorio, causando Foreign Key constraint error cuando usuarios de desarrollo (como `dev-123`) no existían en PostgreSQL.
- **Solución**: Modificado el schema para hacer `userId` opcional (`?`), y el controller ahora valida si el usuario existe antes de crear el trip.
- **Endpoint corregido**: `POST /trips` ahora funciona tanto con userId válidos como con IDs ficticios de desarrollo.
