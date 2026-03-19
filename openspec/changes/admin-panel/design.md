# Design: Panel Administrativo

## Architecture Decision

Dashboard web estático (HTML/CSS/JS) que consume la API REST del backend. Sin framework — vanilla JS con fetch. Esto evita complejidad de build y dependencias. Se sirve como archivos estáticos o con `npx serve`.

## UI Layout

```
┌─────────────────────────────────────────────────┐
│  🚗 OmniLogistics Admin              Dark Mode  │
├────────┬────────────────────────────────────────│
│        │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐   │
│  Nav   │ │Viajes│ │Usuar.│ │Quejas│ │Ingres│   │
│        │ │  42  │ │  18  │ │   5  │ │$320  │   │
│ 📊 Dash│ └──────┘ └──────┘ └──────┘ └──────┘   │
│ 🚗 Trip│                                        │
│ 🚨 Quej│  ┌─────────────────────────────────┐   │
│ 👥 User│  │  Tabla de Viajes                │   │
│        │  │  Filtros | Búsqueda             │   │
│        │  │  ──────────────────────────────  │   │
│        │  │  ID | Origen→Destino | $ | ⭐   │   │
│        │  │  ────────────────────────────── │   │
│        │  └─────────────────────────────────┘   │
└────────┴────────────────────────────────────────┘
```

## Design System

- **Fondo**: `#0F172A` (dark navy)
- **Cards**: `#1E293B` con `border: 1px solid #334155`
- **Accent**: `#38BDF8` (sky blue)
- **Text**: `#F8FAFC` primary, `#94A3B8` muted
- **Font**: Inter (Google Fonts)
- **Glassmorphism**: `backdrop-filter: blur(12px)` en sidebar
- **Animaciones**: hover transitions, fade-in cards

## API Endpoints Required

| Frontend | Backend | Notes |
|----------|---------|-------|
| Dashboard stats | `GET /admin/stats` | New — retorna counts y totales |
| Trips table | `GET /trips/all` | Modified — no requiere userId |
| Complaints table | `GET /complaints` | Existing |
| Update complaint | `PATCH /complaints/:id` | New — cambiar status |
| Users list | `GET /admin/users` | New — listar todos los users |

## File Structure

```
admin-panel/
├── index.html     ← SPA con sidebar navigation
├── styles.css     ← Design system dark premium
└── app.js         ← Fetch data, render tables, handle nav
```

## Backend Changes

- Agregar `AdminController` con: `GET /admin/stats`, `GET /admin/users`
- Habilitar CORS en `main.ts`: `app.enableCors()`
- Agregar `PATCH /complaints/:id` al `ComplaintController`
