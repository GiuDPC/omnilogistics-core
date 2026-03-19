# Design: Viajes en PostgreSQL

## Architecture Decision

Seguimos la hexagonal architecture existente. El `TripController` es infraestructura HTTP directa (como `ComplaintController`) sin use-case intermedio, ya que es CRUD simple.

## Data Model

```prisma
model Trip {
  id          String   @id @default(uuid())
  originName  String
  destName    String
  originLat   Float
  originLng   Float
  destLat     Float
  destLng     Float
  price       Decimal  @db.Decimal(10, 2)
  vehicleType String   // 'car' | 'moto'
  driverName  String
  rating      Int      @default(0)
  complaint   String?
  status      String   @default("completed") // completed | cancelled
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
}
```

## API Design

```
POST   /trips          → Crear viaje (body: trip data)
GET    /trips?userId=X → Listar viajes del usuario
GET    /trips/:id      → Detalle de un viaje
PATCH  /trips/:id      → Actualizar rating/complaint
```

## Sequence: Completar Viaje

```mermaid
sequenceDiagram
    participant App
    participant AsyncStorage
    participant Backend
    participant PostgreSQL
    
    App->>AsyncStorage: guardar viaje (offline-first)
    App->>Backend: POST /trips
    Backend->>PostgreSQL: INSERT trip
    Backend-->>App: { id, ...trip }
```

## Sequence: Actualizar Rating/Queja

```mermaid
sequenceDiagram
    participant App
    participant Backend
    participant PostgreSQL
    
    App->>Backend: PATCH /trips/:id { rating: 5 }
    Backend->>PostgreSQL: UPDATE trip SET rating = 5
    Backend-->>App: { ...updated trip }
```

## Frontend Integration

- `completed.tsx`: después de guardar en AsyncStorage, envía `POST /trips` al backend (fire-and-forget, no bloquea UX)
- `trip-detail.tsx`: al enviar queja o al cargar, sincroniza con `PATCH /trips/:id`
- El ID del trip de backend se guarda en el store local para referencia
