# OmniLogistics API

> NestJS backend with Clean Architecture for the OmniLogistics logistics platform.

![NestJS](https://img.shields.io/badge/NestJS-11.0-E30042?style=flat-square&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql)
![MongoDB](https://img.shields.io/badge/MongoDB-9-47A248?style=flat-square&logo=mongodb)

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 17+
- MongoDB 9+ (optional, for position logs)
- Redis (optional, for BullMQ)

### Installation

```bash
# From monorepo root, install all dependencies
npm install

# Or install specifically for API
cd apps/api
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Start development server
npm run start:dev
```

### Docker Quick Start

```bash
# Start database containers
docker-compose up -d

# Run migrations
npx prisma migrate deploy

# Start dev server
npm run start:dev
```

## 🔧 Environment Variables

Create a `.env` file in `apps/api/`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/omnilogistics"

# MongoDB (for position logs)
MONGO_URL="mongodb://localhost:27017/omnilogistics-logs"

# Redis (for BullMQ)
REDIS_URL="redis://localhost:6379"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000

# External APIs (optional)
GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
GEMINI_API_KEY="your-gemini-api-key"
```

## 📁 Project Structure

```
apps/api/
├── src/
│   ├── logistics/
│   │   ├── domain/
│   │   │   ├── entities/        # Core business entities
│   │   │   ├── value-objects/    # Immutable value types
│   │   │   └── ports/           # Interface definitions
│   │   ├── application/
│   │   │   ├── use-cases/       # Application business rules
│   │   │   ├── dtos/            # Data Transfer Objects
│   │   │   └── services/        # Application services
│   │   └── infrastructure/
│   │       ├── http/            # REST Controllers
│   │       │   ├── auth.controller.ts
│   │       │   ├── trip.controller.ts
│   │       │   └── complaint.controller.ts
│   │       ├── websockets/      # WebSocket Gateways
│   │       │   └── tracking.gateway.ts
│   │       ├── persistence/      # Database adapters
│   │       ├── bots/            # Background simulators
│   │       └── jobs/            # BullMQ workers
│   └── shared/
│       ├── infrastructure/
│       │   ├── persistence/     # Prisma, MongoDB modules
│       │   ├── security/       # JWT, bcrypt modules
│       │   └── queue/          # BullMQ module
│       └── application/
│           └── guards/          # Auth guards, decorators
├── test/                        # E2E tests
├── prisma/                      # Database schema
├── nest-cli.json
└── package.json
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint                | Description              |
| ------ | ----------------------- | ------------------------ |
| POST   | `/auth/register`        | Register passenger       |
| POST   | `/auth/register/driver` | Register driver          |
| POST   | `/auth/login`           | User login               |
| GET    | `/auth/profile`         | Get current user profile |
| POST   | `/auth/refresh`         | Refresh JWT token        |

### Trips

| Method | Endpoint     | Description        |
| ------ | ------------ | ------------------ |
| GET    | `/trips`     | List all trips     |
| POST   | `/trips`     | Create new trip    |
| GET    | `/trips/:id` | Get trip by ID     |
| PATCH  | `/trips/:id` | Update trip status |
| DELETE | `/trips/:id` | Cancel trip        |

### Complaints

| Method | Endpoint          | Description             |
| ------ | ----------------- | ----------------------- |
| POST   | `/complaints`     | Submit complaint        |
| GET    | `/complaints`     | List complaints         |
| GET    | `/complaints/:id` | Get complaint details   |
| PATCH  | `/complaints/:id` | Update complaint status |

### Health

| Method | Endpoint  | Description      |
| ------ | --------- | ---------------- |
| GET    | `/health` | API health check |

### WebSocket Events

| Event             | Direction       | Description                  |
| ----------------- | --------------- | ---------------------------- |
| `track-driver`    | Client → Server | Subscribe to driver location |
| `driver-location` | Server → Client | Real-time driver coordinates |
| `trip-update`     | Server → Client | Trip status changes          |

## 🏗️ Clean Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                   │
│         (Controllers, Gateways, DTOs, Guards)          │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                   Application Layer                     │
│              (Use Cases, Application Services)          │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                     Domain Layer                        │
│          (Entities, Value Objects, Ports)               │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                  Infrastructure Layer                    │
│    (Database Adapters, External Services, Workers)     │
└─────────────────────────────────────────────────────────┘
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e

# Watch mode
npm run test:watch
```

## 📚 Tech Stack

- **Framework**: NestJS 11 with TypeScript strict mode
- **ORM**: Prisma (PostgreSQL)
- **ODM**: Mongoose (MongoDB)
- **Queue**: BullMQ + Redis
- **Auth**: Passport JWT + bcrypt
- **Validation**: class-validator + class-transformer
- **API Docs**: Swagger/OpenAPI
- **Real-time**: Socket.IO
- **Testing**: Jest + Supertest

## 🔐 Security

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt (cost factor 12)
- Role-based access control (passenger, driver, admin)
- Rate limiting on auth endpoints
- Input validation on all DTOs
- SQL injection prevention via Prisma

## 🚢 Deployment

### Build

```bash
npm run build
```

### Production

```bash
# Set environment variables
export NODE_ENV=production
export DATABASE_URL="postgresql://..."

# Start production server
npm run start:prod
```

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
CMD ["node", "dist/main"]
```
