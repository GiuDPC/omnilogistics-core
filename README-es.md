#  OmniLogistics Core — Plataforma Logística Demostrativa

> **Aviso de Proyecto**
>
> Este proyecto es una prueba de concepto arquitectónica desarrollada para demostrar la implementación de Clean Architecture, patrones de diseño avanzados y tecnologías modernas de desarrollo full-stack en entornos distribuidos.
>
> **Estado Actual:** El módulo core y las APIs principales están estructuradas para ilustrar flujos reales y prácticas de ingeniería, sirviendo como una referencia técnica sólida (no como un producto MVP final).

---

## ¿Qué es esto?

**OmniLogistics Core** es una plataforma logística de demostración que ejemplifica:

-  **Clean Architecture** aplicada en NestJS (Domain-Driven Design)
-  **Monorepo** con Turborepo para gestionar múltiples apps y paquetes
-  **Mobile-first** con React Native (Expo) y navegación por archivos
-  **Patrones de estado** con Zustand para gestión global
-  **Tiempo real** con WebSockets (Socket.IO)
-  **Bases de datos múltiples** (PostgreSQL + MongoDB) para diferentes necesidades
-  **Autenticación JWT** con roles múltiples (pasajero, conductor, admin)
-  **Colas de trabajos** con BullMQ para procesos en segundo plano

### Propósito

Este proyecto sirve como:
- **Referencia arquitectónica** para implementar plataformas logísticas
- **Material educativo** sobre Clean Architecture, monorepos, y TypeScript avanzado
- **Punto de partida** para prototipos de apps de delivery/transporte
- **Demostración técnica** de capacidades y decisiones de arquitectura de software

---

## Arquitectura del Proyecto

```
omnilogistics-core/
│
├── apps/                          # Aplicaciones del monorepo
│   ├── api/                       #  Backend NestJS
│   │   ├── src/
│   │   │   ├── logistics/        # Módulo principal
│   │   │   │   ├── domain/        # Entidades, Value Objects, Puertos (interfaces)
│   │   │   │   ├── application/   # Casos de Uso, DTOs, Servicios
│   │   │   │   └── infrastructure/# Controladores, Adaptadores
│   │   │   └── shared/            # Funcionalidades transversales
│   │   └── test/                  # Tests de integración
│   │
│   ├── mobile/                    #  App Móvil (Pasajero y Conductor)
│   │   ├── app/                   # Pantallas (Expo Router)
│   │   │   ├── (auth)/            # Login, registro
│   │   │   ├── (passenger)/       # Pantallas pasajero
│   │   │   └── (driver)/          # Pantallas conductor
│   │   ├── components/            # Componentes UI reutilizables
│   │   ├── services/              # Integración con API
│   │   ├── store/                 # Stores Zustand
│   │   └── constants/             # Constantes de la app
│   │
│   └── admin/                     #  Dashboard Administrativo
│
├── packages/                      # Paquetes compartidos
│   ├── shared/                    # Tipos TypeScript compartidos
│   ├── db/                        # Schema de Prisma (PostgreSQL)
│   └── config/                    # Configuraciones compartidas
│
├── docs/                          # Documentación de arquitectura
├── scripts/                       # Scripts de utilidad
├── screenshots/                   #  Capturas de pantalla del proyecto
└── turbo.json                     # Configuración de Turborepo
```

---

## Stack Tecnológico

### Backend
| Tecnología | Propósito |
|------------|-----------|
| **NestJS 11** | Framework Node.js con TypeScript |
| **TypeScript** | Tipado estático |
| **PostgreSQL 16** | Base de datos relacional (Prisma) |
| **MongoDB 7** | Base de datos de documentos (geoespacial) |
| **Redis** | Cache y pub/sub |
| **BullMQ** | Colas de trabajos |
| **Socket.IO** | Comunicación en tiempo real |
| **Passport JWT** | Autenticación |

### Mobile
| Tecnología | Propósito |
|------------|-----------|
| **Expo SDK 54** | Framework React Native |
| **React Native** | UI nativa |
| **Expo Router** | Navegación basada en archivos |
| **Zustand** | Gestión de estado |
| **React Query** | Fetching de datos |
| **Axios** | Cliente HTTP |

### DevOps
| Tecnología | Propósito |
|------------|-----------|
| **Turborepo 2.4** | Orquestación del monorepo |
| **ESLint 9** | Linting (flat config) |
| **Prettier** | Formateo de código |
| **Husky** | Git hooks |
| **Commitlint** | Conventional commits |

---

## Guía de Instalación

### Requisitos Previos

- **Node.js** 20+ 
- **npm** 10+
- **Docker** y **Docker Compose**
- **Git**

### Paso 1: Clonar el Repositorio

```bash
git clone https://github.com/TU_USUARIO/omnilogistics-core.git
cd omnilogistics-core
```

### Paso 2: Iniciar Servicios con Docker

```bash
docker compose up -d
```

Esto levanta:
| Servicio | Puerto | Credenciales |
|----------|--------|--------------|
| PostgreSQL | 5432 | `postgres:postgres` |
| MongoDB | 27017 | `mongo:mongo` |
| Redis | 6379 | Sin auth |

### Paso 3: Instalar Dependencias

```bash
npm install
```

### Paso 4: Configurar Variables de Entorno

```bash
cp .env.example .env
```

O verifica que `.env` tenga:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/omnilogistics?schema=public
MONGODB_URL=mongodb://mongo:mongo@localhost:27017
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=tu-secret-aqui
```

### Paso 5: Generar Cliente Prisma y Migrar

```bash
cd packages/db
npx prisma generate
npx prisma migrate deploy
cd ../..
```

### Paso 6: ¡Listo!

```bash
# Desarrollo completo
npm run dev

# O individual
npm run dev --filter=api      # API en http://localhost:3000
npm run dev --filter=admin    # Admin en http://localhost:5173
cd apps/mobile && npm start   # Expo en http://localhost:8081
```

---

## Guía de las Aplicaciones

### API (apps/api)

Backend NestJS con arquitectura limpia.

**Estructura:**
```
logistics/
├── domain/           # Core business logic
│   ├── entities/     # Trip, User, Driver, etc.
│   ├── value-objects/# Money, Coordinates, etc.
│   └── ports/        # Interfaces para repositorios externos
│
├── application/      # Casos de uso
│   ├── use-cases/    # CreateTrip, AcceptTrip, etc.
│   ├── dtos/         # Data Transfer Objects
│   └── services/     # TripService, WalletService, etc.
│
└── infrastructure/   # Implementaciones
    ├── controllers/  # REST endpoints
    ├── gateways/     # MongoDB, PostgreSQL adapters
    └── websocket/    # Socket.IO handlers
```

**Endpoints principales:**
- `POST /auth/login` — Login de usuario
- `POST /auth/register` — Registro
- `GET/POST /trips` — Gestión de viajes
- `WS /tracking` — Tracking en tiempo real
- `POST /complaints` — Registrar reclamo
- `GET /wallet/balance` — Balance de billetera

### App Móvil (apps/mobile)

Disponible para **Pasajero** y **Conductor**.

**Roles:**
- **Pasajero**: Solicitar viajes, rastrear conductor, ver historial, hacer reclamos
- **Conductor**: Aceptar viajes, navegar, actualizar estado, ver ganancias

**Navegación (Expo Router):**
```
app/
├── (auth)/           # Rutas de autenticación
│   ├── login.tsx
│   └── register.tsx
│
├── (passenger)/      # Rutas de pasajero
│   ├── index.tsx     # Home del pasajero
│   ├── request-trip.tsx
│   └── trip-history.tsx
│
└── (driver)/         # Rutas de conductor
    ├── index.tsx     # Home del conductor
    ├── active-trip.tsx
    └── earnings.tsx
```

**Estado (Zustand):**
- `useAuthStore` — Usuario autenticado
- `useTripStore` — Viaje activo
- `useLocationStore` — Ubicación en tiempo real

### Dashboard Admin (apps/admin)

Panel administrativo para gestionar:
- Usuarios (pasajeros, conductores)
- Viajes
- Reclamos
- Finanzas (billetera)

---

## Screenshots

A continuación se presentan algunas vistas de la plataforma:

### Aplicación Móvil
- **Inicio de Sesión**: ![Login](screenshots/mobile/login.jpeg)
- **Inicio Pasajero**: ![Inicio Usuario](screenshots/mobile/Inicio-usuario.jpeg)
- **Registro**: ![Registro](screenshots/mobile/Registro-pasajero.jpeg)
- **Solicitar Viaje**: ![Escoger Vehiculo](screenshots/mobile/Escojer-vehiculo.jpeg)
- **En Ruta**: ![Ruta iniciada](screenshots/mobile/Ruta-iniciada.jpeg)
- **Inicio Conductor**: ![Inicio Conductor](screenshots/mobile/Inicio-Conductor.jpeg)
- **Ganancias**: ![Ganancias](screenshots/mobile/Ganacias-conductor.jpeg)

### Dashboard Administrativo
- **Resumen Estadístico**: ![Dashboard](screenshots/admin/Admin1.png)
- **Gestión de Usuarios**: ![Gestión](screenshots/admin/Admin2.png)
- **Monitor de Viajes**: ![Viajes](screenshots/admin/Admin3.png)

---

## Video Demostrativo

[Enlace al video de demostración](#) — *(Agregar link cuando esté disponible)*

### ¿Qué muestra el video?
1. Setup del proyecto desde cero
2. Funcionalidades principales de la app móvil
3. Tracking en tiempo real
4. Dashboard administrativo

---

## Cómo Contribuir

Este es un proyecto **demostrativo**. Si querés usarlo como base o contribuir:

1. **Fork** el repositorio
2. **Branch** con describe tu feature: `git checkout -b feature/nueva-funcionalidad`
3. **Commit** siguiendo conventional commits: `git commit -m 'feat: descripción'`
4. **Push** a tu branch: `git push origin feature/nueva-funcionalidad`
5. Abre un **Pull Request**

### Convenciones

- **Commits**: Usamos [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` Nueva funcionalidad
  - `fix:` Corrección de bug
  - `docs:` Documentación
  - `refactor:` Refactorización
  - `test:` Tests
  - `chore:` Mantenimiento

- **TypeScript**: Modo estricto habilitado
- **Código**: ESLint + Prettier

---

## Limitaciones del Prototipo

-  **No tiene tests de integración E2E**
-  **No tiene CI/CD configurado**
-  **No tiene rate limiting robusto**
-  **No tiene caché de API implementado**
-  **Seguridad básica (no production-ready)**
-  **Documentación incompleta en algunos módulos**

---

## Recursos de Aprendizaje

Si querés aprender las tecnologías usadas:

- [Clean Architecture en NestJS](docs/ARCHITECTURE.md)
- [Documentación de Turborepo](https://turbo.build/repo)
- [Expo Router](https://expo.github.io/router/)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [NestJS + Prisma](https://docs.nestjs.com/recipes/prisma)

---

## Licencia

**Propiedad de [TU_NOMBRE/EMPRESA]** — Todos los derechos reservados.

Este es un proyecto demostrativo. Ver LICENSE para más detalles.

---

## Créditos

Desarrollado como proyecto de demostración técnica.

**Stack principal:**
- [NestJS](https://nestjs.com/)
- [React Native + Expo](https://expo.dev/)
- [Turborepo](https://turbo.build/)
- [Prisma](https://www.prisma.io/)

---

*¿Tenés preguntas? Abrí un issue o contactame.*
