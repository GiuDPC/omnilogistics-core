# Proposal: Panel Administrativo

## Intent

No existe forma de ver los datos del sistema desde fuera de la app. Las quejas se envían pero nadie las revisa. Un panel admin web permite visualizar viajes, quejas, usuarios y métricas en un dashboard premium.

## Scope

### In Scope
- Dashboard web con estadísticas generales (viajes, usuarios, ingresos)
- Tabla de viajes con filtros y búsqueda
- Tabla de quejas con estados (pendiente, revisada, resuelta)
- Lista de usuarios registrados
- Diseño premium dark mode (no genérico)

### Out of Scope
- Edición de usuarios (ban, promote)
- Sistema de notificaciones admin
- Chat en vivo con usuarios
- Autenticación admin separada (se accede local, no requiere login)

## Approach

Dashboard web standalone en `admin-panel/` usando HTML + CSS + JS vanilla (sin framework — máximo impacto visual, mínimo setup). Consume los endpoints del backend NestJS via fetch. Diseño oscuro premium con glassmorphism.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `admin-panel/` | New | Directorio completo del dashboard web |
| `admin-panel/index.html` | New | Dashboard principal |
| `admin-panel/styles.css` | New | Diseño premium dark |
| `admin-panel/app.js` | New | Fetch de datos y renderizado |
| `src/logistics/infrastructure/http/trip.controller.ts` | Modified | Endpoint `GET /trips/all` (sin filtro userId para admin) |
| `src/logistics/infrastructure/http/complaint.controller.ts` | Modified | Endpoint `PATCH /complaints/:id` para cambiar estado |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| CORS bloqueando fetch | Med | Habilitar CORS en main.ts |
| Sin auth admin es inseguro | Low | Es proyecto personal/demo, no producción |

## Rollback Plan

Eliminar directorio `admin-panel/`. No modifica datos ni estructura existente.

## Success Criteria

- [ ] Dashboard muestra métricas: total viajes, usuarios, ingresos
- [ ] Tabla de viajes con datos reales de PostgreSQL
- [ ] Tabla de quejas con estados actualizables
- [ ] Diseño premium oscuro, no genérico
