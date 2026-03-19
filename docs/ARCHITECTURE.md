# OmniLogistics Architecture

> System architecture and component overview for the OmniLogistics platform.

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Clients Layer                                  │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                 │
│  │   Mobile    │    │   Admin     │    │   External  │                 │
│  │   (Expo)    │    │  Dashboard  │    │    APIs     │                 │
│  └─────────────┘    └─────────────┘    └─────────────┘                 │
└─────────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API Gateway Layer                              │
│  ┌─────────────────────────────────────────────────────────────────────┐│
│  │                        NestJS API Server                             ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ ││
│  │  │   REST API   │  │  WebSocket  │  │   Swagger   │  │    Auth    │ ││
│  │  │  Controllers │  │   Gateway   │  │   (OpenAPI) │  │   Guards   │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          │                       │                       │
          ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  PostgreSQL     │    │    MongoDB      │    │     Redis       │
│  (Relational)   │    │   (Documents)   │    │   (Cache/Queue) │
│  - Users        │    │  - Position     │    │  - BullMQ       │
│  - Trips        │    │    Logs         │    │  - Session      │
│  - Complaints   │    │  - Analytics    │    │    Store        │
│  - Wallets      │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📦 Monorepo Structure

```
omnilogistics-core/
│
├── apps/                          # Deployable applications
│   ├── api/                       # NestJS Backend
│   │   ├── src/
│   │   │   ├── logistics/         # Domain & Application logic
│   │   │   │   ├── domain/        # Entities, Value Objects, Ports
│   │   │   │   ├── application/   # Use Cases, Services, DTOs
│   │   │   │   └── infrastructure/# Controllers, Adapters, Jobs
│   │   │   └── shared/            # Cross-cutting concerns
│   │   └── test/                  # E2E tests
│   │
│   ├── mobile/                    # React Native App
│   │   ├── app/                   # Expo Router screens
│   │   ├── components/            # UI components
│   │   ├── services/              # API clients
│   │   ├── store/                # Zustand state
│   │   └── constants/            # Types, configs
│   │
│   └── admin/                     # Admin Dashboard
│       ├── index.html
│       ├── styles.css
│       └── app.js
│
├── packages/                      # Shared libraries
│   ├── shared/                   # TypeScript types
│   │   └── src/
│   │       └── index.ts         # User, Trip, API_ENDPOINTS, etc.
│   │
│   ├── db/                       # Database layer
│   │   ├── schema.prisma        # PostgreSQL schema
│   │   └── package.json
│   │
│   └── config/                   # Shared configs
│       ├── eslint.config.js
│       ├── tsconfig.json
│       └── prettier.config.js
│
├── docs/                          # Documentation
│   └── ARCHITECTURE.md
│
├── turbo.json                    # Turborepo config
└── package.json                   # Workspace root
```

## 🔄 Data Flow

### Trip Lifecycle

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Passenger  │────▶│    API       │────▶│ PostgreSQL   │
│   Creates    │     │   Creates    │     │   Trip       │
│   Request    │     │   Record     │     │   Record     │
└──────────────┘     └──────────────┘     └──────────────┘
                           │
                           ▼
                     ┌──────────────┐
                     │   BullMQ     │
                     │   Queues     │
                     └──────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │  Driver      │ │ Notification │ │  Trip        │
    │  Assignment  │ │   Service    │ │  Completion  │
    └──────────────┘ └──────────────┘ └──────────────┘
```

### Real-time Tracking

```
┌──────────────┐          WebSocket          ┌──────────────┐
│    Driver    │◀────────────────────────────│    API       │
│    App       │                             │   Gateway    │
└──────────────┘                             └──────────────┘
       │                                            │
       │  GPS Location Update                       │
       │  (every 5 seconds)                        │
       ▼                                            ▼
┌──────────────┐                            ┌──────────────┐
│   MongoDB    │                            │  Passenger   │
│  (Position   │────────────────────────────▶│    App       │
│    Logs)     │                            │  (Tracking)  │
└──────────────┘                            └──────────────┘
```

## 🗄️ Database Schema

### PostgreSQL (via Prisma)

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  fullName  String
  role      UserRole @default(PASSENGER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  trips     Trip[]
}

model Trip {
  id          String   @id @default(uuid())
  originName  String
  destName    String
  originLat   Float
  originLng   Float
  destLat     Float
  destLng     Float
  price       Decimal
  vehicleType String
  driverName  String
  rating      Int      @default(0)
  status      String   @default("completed")
  userId      String?
  user        User?    @relation(...)
  createdAt   DateTime @default(now())
}

model LedgerAccount {
  id        String   @id @default(uuid())
  balance   Decimal  @default(0)
  currency  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### MongoDB Collections

```javascript
// Position Logs Collection
{
  _id: ObjectId,
  driverId: String,
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  timestamp: Date,
  speed: Number,
  heading: Number
}

// Create geospatial index
db.positionLogs.createIndex({ location: "2dsphere" })
```

## 🔐 Security Architecture

### Authentication Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Client    │────▶│    Login     │────▶│   Password   │
│              │     │   Request    │     │  Validation  │
└──────────────┘     └──────────────┘     └──────────────┘
                                                │
                                                ▼
                        ┌──────────────┐     ┌──────────────┐
                        │    JWT       │◀────│   bcrypt     │
                        │   Generation │     │   Compare    │
                        └──────────────┘     └──────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │   Client     │
                        │   Stores     │
                        │   JWT        │
                        └──────────────┘
```

### JWT Token Structure

```typescript
interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: 'passenger' | 'driver' | 'admin';
  iat: number; // Issued at
  exp: number; // Expiration
}
```

## 📱 Mobile App Architecture

### State Management (Zustand)

```typescript
// store/auth.store.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}
```

### Navigation Structure

```
Root Layout
├── Auth Gate (redirect if not authenticated)
├── Tab Navigator
│   ├── Home (Passenger/Driver based on role)
│   ├── Trips / Earnings
│   ├── Wallet
│   └── Profile
└── Stack Navigator (Modal screens)
    ├── Trip Flow
    └── Complaints
```

## 🚀 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
on:
  push:
    branches: [main]
  pull_request:
    types: [opened, synchronize]

jobs:
  # Only run on affected apps
  api:
    if: changesMatch('apps/api/**')
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run test

  mobile:
    if: changesMatch('apps/mobile/**')
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint

  admin:
    if: changesMatch('apps/admin/**')
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run typecheck
```

## 🔧 Environment Configuration

### Development

```env
# .env (root)
NODE_ENV=development

# apps/api/.env
DATABASE_URL=postgresql://localhost:5432/omnilogistics_dev
MONGO_URL=mongodb://localhost:27017/omnilogistics_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-secret-change-in-prod
PORT=3000

# apps/mobile/.env
API_URL=http://localhost:3000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-dev-key
```

### Production

```env
# Use GitHub Secrets for production
DATABASE_URL=${{ secrets.DATABASE_URL }}
JWT_SECRET=${{ secrets.JWT_SECRET }}
GEMINI_API_KEY=${{ secrets.GEMINI_API_KEY }}
```

## 📊 Monitoring & Observability

### Health Check Endpoint

```
GET /health

Response:
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "services": {
    "database": "connected",
    "mongodb": "connected",
    "redis": "connected"
  }
}
```

## 🔄 Future Enhancements

- [ ] Add Redis caching for frequent queries
- [ ] Implement GraphQL API alongside REST
- [ ] Add WebSocket authentication via Socket.IO
- [ ] Implement rate limiting per user
- [ ] Add request tracing with OpenTelemetry
- [ ] Implement distributed tracing across services
