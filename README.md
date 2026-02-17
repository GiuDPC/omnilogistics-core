# OmniLogistics Core

Backend engine for intelligent logistics management. Built with NestJS following hexagonal architecture, domain-driven design, and event-driven processing.

## Technology Stack

| Category  | Technology                |
| --------- | ------------------------- |
| Runtime   | Node.js 22, TypeScript    |
| Framework | NestJS 11                 |
| ORM       | Prisma 7 (PostgreSQL)     |
| NoSQL     | Mongoose (MongoDB)        |
| Queue     | BullMQ (Redis)            |
| AI        | Google Gemini API         |
| Real-time | Socket.IO / WebSockets    |
| Auth      | Passport + JWT            |
| Docs      | Swagger / OpenAPI         |
| CI/CD     | GitHub Actions, GitLab CI |

## Project Structure

```
src/
|-- app.module.ts                            # Root module
|-- main.ts                                  # Entry point, Swagger config
|
|-- logistics/
|   |-- domain/                              # Pure business logic, zero dependencies
|   |   |-- entities/
|   |   |   |-- ledger-account.entity.ts     # Double-entry financial account
|   |   |   |-- ledger-account.entity.spec.ts
|   |   |
|   |   |-- value-objects/
|   |   |   |-- money.vo.ts                 # Immutable monetary value
|   |   |   |-- money.vo.spec.ts
|   |   |   |-- coordinates.vo.ts           # GPS coordinate validation
|   |   |   |-- coordinates.vo.spec.ts
|   |   |   |-- currency.enum.ts
|   |   |
|   |   |-- ports/
|   |       |-- ledger.repository.ts         # Repository contract
|   |       |-- complaint-analyzer.port.ts   # AI analysis contract
|   |
|   |-- application/                         # Use cases and orchestration
|   |   |-- use-cases/
|   |   |   |-- transfer-funds.use-case.ts   # Idempotent fund transfers
|   |   |   |-- transfer-funds.use-case.spec.ts
|   |   |   |-- analyze-complaint.use-case.ts # AI complaint analysis
|   |   |   |-- analyze-complaint.use-case.spec.ts
|   |   |   |-- request-ride.use-case.ts     # Ride request with geo-validation
|   |   |   |-- update-location.use-case.ts  # Driver location tracking
|   |   |
|   |   |-- dtos/
|   |   |   |-- auth.dto.ts
|   |   |   |-- request-ride.dto.ts
|   |   |   |-- update-location.dto.ts
|   |   |   |-- analyze-complaint.dto.ts
|   |   |
|   |   |-- services/
|   |       |-- auth.service.ts              # Authentication logic
|   |       |-- trip-notification.service.ts  # Async event dispatching
|   |
|   |-- infrastructure/                      # Adapters and controllers
|       |-- http/
|       |   |-- complaint.controller.ts      # POST /complaints/analyze
|       |   |-- health.controller.ts         # GET /health
|       |   |-- test.controller.ts           # Simulation endpoints
|       |
|       |-- persistence/
|       |   |-- prisma-ledger.repository.ts  # PostgreSQL adapter
|       |   |-- mongo-position.repository.ts # MongoDB telemetry adapter
|       |   |-- mongo-position.schema.ts
|       |
|       |-- adapters/
|       |   |-- gemini-complaint.adapter.ts  # Google Gemini adapter
|       |
|       |-- websockets/
|       |   |-- tracking.gateway.ts          # Real-time location gateway
|       |   |-- tracking.gateway.spec.ts
|       |   |-- tracking.module.ts
|       |
|       |-- bots/
|       |   |-- traffic-simulator.service.ts # Driver movement simulation
|       |   |-- traffic-simulator.service.spec.ts
|       |
|       |-- jobs/
|       |   |-- trip-completion.worker.ts    # BullMQ async worker
|       |
|       |-- ai.module.ts
|
|-- shared/
    |-- infrastructure/
        |-- persistence/
        |   |-- prisma.module.ts
        |   |-- prisma.service.ts
        |
        |-- security.module.ts               # Auth guards, JWT strategy
        |-- queue.module.ts                  # BullMQ configuration
        |-- mongo.module.ts                  # MongoDB connection

prisma/
|-- schema.prisma                            # Database schema

test-ws.html                                 # WebSocket visual test page
.github/workflows/ci.yml                     # GitHub Actions pipeline
.gitlab-ci.yml                               # GitLab CI pipeline
```

## Architecture

The project follows Hexagonal Architecture (Ports and Adapters):

```
                    Controllers / Gateways
                            |
                     [Application Layer]
                    Use Cases / Services
                            |
                      [Domain Layer]
                 Entities / Value Objects
                            |
                        [Ports]
                     (Interfaces)
                            |
                    [Infrastructure]
              Adapters / Repositories / APIs
```

- **Domain**: Pure business logic. Zero external dependencies. Contains entities, value objects, and port interfaces.
- **Application**: Orchestrates use cases. Depends only on domain ports.
- **Infrastructure**: Implements ports with concrete technologies (Prisma, MongoDB, Gemini, Socket.IO).

## API Endpoints

| Method | Path                     | Description                              |
| ------ | ------------------------ | ---------------------------------------- |
| GET    | `/health`                | System status and database connectivity  |
| GET    | `/api/docs`              | Swagger interactive documentation        |
| POST   | `/complaints/analyze`    | AI-powered complaint analysis via Gemini |
| POST   | `/test/finish-trip`      | Simulate async trip completion (BullMQ)  |
| POST   | `/test/start-simulation` | Start driver movement bot                |
| POST   | `/test/stop-simulation`  | Stop all simulation bots                 |

## Test Suite

27 unit tests across 7 test suites:

| Suite                     | File                                 | Tests | Coverage                                                        |
| ------------------------- | ------------------------------------ | ----- | --------------------------------------------------------------- |
| LedgerAccount Entity      | `ledger-account.entity.spec.ts`      | 3     | Entity creation, deposits, withdrawals, currency mismatch       |
| Money Value Object        | `money.vo.spec.ts`                   | 3     | Immutability, arithmetic operations, negative amounts           |
| Coordinates Value Object  | `coordinates.vo.spec.ts`             | 3     | Latitude/longitude validation, out-of-range rejection           |
| TransferFunds Use Case    | `transfer-funds.use-case.spec.ts`    | 1     | Idempotent fund transfer between accounts                       |
| AnalyzeComplaint Use Case | `analyze-complaint.use-case.spec.ts` | 4     | AI analysis delegation, field validation, empty input rejection |
| TrackingGateway           | `tracking.gateway.spec.ts`           | 5     | Room joining, event emission, disconnect handling               |
| TrafficSimulator          | `traffic-simulator.service.spec.ts`  | 6     | Interval-based movement, stop/stopAll, coordinate proximity     |

Run tests:

```bash
npx jest --verbose
npx jest --coverage
```

## Prerequisites

- Node.js >= 22
- Docker (for PostgreSQL, MongoDB, Redis)
- Google Gemini API key

## Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and GEMINI_API_KEY

# Start infrastructure
docker compose up -d

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Build and start
npx nest build
node dist/src/main.js
```

## Environment Variables

| Variable         | Description                  |
| ---------------- | ---------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string |
| `GEMINI_API_KEY` | Google Gemini API key        |
| `PORT`           | Server port (default: 3000)  |

## WebSocket Testing

1. Start the server
2. Open `test-ws.html` in a browser
3. Start driver simulations:

```bash
curl -X POST http://localhost:3000/test/start-simulation \
  -H "Content-Type: application/json" \
  -d '{"driverId":"driver-001","lat":10.4806,"lng":-66.9036}'
```

4. Real-time coordinates will appear in the browser every 2 seconds

## CI/CD

### GitHub Actions

Pipeline at `.github/workflows/ci.yml` runs on push/PR to `main`:

1. Provisions PostgreSQL, Redis, and MongoDB services
2. Installs dependencies
3. Generates Prisma client and runs migrations
4. Executes test suite with coverage
5. Builds the project

### GitLab CI

Pipeline at `.gitlab-ci.yml` runs on push/MR to `main`:

1. Provisions PostgreSQL, Redis, and MongoDB services
2. Installs dependencies
3. Generates Prisma client and runs migrations
4. Executes test suite
5. Builds the project

## License

MIT
