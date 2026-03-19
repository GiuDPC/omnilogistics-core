# OmniLogistics Backend

API REST con NestJS para la plataforma de transporte OmniLogistics.

## Setup

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

## Variables de Entorno (`.env`)

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `MONGO_URL` | MongoDB para logs de posición |
| `REDIS_URL` | Redis para BullMQ (opcional) |
| `JWT_SECRET` | Secreto para tokens JWT |
| `JWT_EXPIRES_IN` | Expiración del token (ej: `7d`) |
| `PORT` | Puerto del servidor (default: 3000) |

## Endpoints

### Auth
| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/auth/register` | Registrar pasajero |
| `POST` | `/auth/register/driver` | Registrar conductor |
| `POST` | `/auth/login` | Iniciar sesión |
| `GET` | `/auth/profile` | Perfil del usuario (JWT) |

### Complaints
| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/complaints/submit` | Enviar queja |
| `GET` | `/complaints` | Listar quejas |

### Health
| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Estado del servidor |

### WebSocket
| Evento | Descripción |
|---|---|
| `track-driver` | Seguimiento en tiempo real |

## Estructura

```
src/
├── app.module.ts              # Módulo principal
├── main.ts                    # Bootstrap
├── logistics/
│   ├── application/           # Casos de uso, DTOs, servicios
│   ├── domain/                # Entidades, value objects, ports
│   └── infrastructure/        # Controllers, adapters, jobs, websockets
└── shared/                    # Prisma, seguridad, JWT, encriptación
```

## Stack
- **NestJS** — Framework
- **Prisma** — ORM PostgreSQL
- **Mongoose** — MongoDB
- **BullMQ** — Colas de trabajo
- **JWT** — Autenticación
- **bcrypt** — Hash de contraseñas
