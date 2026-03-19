# Tasks: Panel Administrativo

## Phase 1: Backend Endpoints

- [x] 1.1 Habilitar CORS en `src/main.ts`: agregar `app.enableCors()` antes de `app.listen()`
- [x] 1.2 Crear `src/logistics/infrastructure/http/admin.controller.ts` con:
  - `GET /admin/stats` — retorna `{ totalTrips, totalUsers, totalComplaints, totalRevenue }`
  - `GET /admin/users` — retorna todos los users (sin password)
- [x] 1.3 Registrar `AdminController` en `src/app.module.ts`
- [x] 1.4 Modificar `src/logistics/infrastructure/http/trip.controller.ts`: agregar `GET /trips/all` que retorna TODOS los viajes (para admin, sin filtro userId)
- [x] 1.5 Modificar `src/logistics/infrastructure/http/complaint.controller.ts`: agregar `PATCH /complaints/:id` para actualizar status (pending → reviewed → resolved)

## Phase 2: Frontend Dashboard

- [x] 2.1 Crear `admin-panel/index.html` — SPA con sidebar (Dashboard, Viajes, Quejas, Usuarios), stats cards, tabla principal. Font Inter de Google Fonts.
- [x] 2.2 Crear `admin-panel/styles.css` — Design system dark premium: fondo `#0F172A`, cards `#1E293B`, accent `#38BDF8`, glassmorphism sidebar, hover transitions, responsive tables.
- [x] 2.3 Crear `admin-panel/app.js` — Fetch desde backend, renderizar stats cards con números reales, renderizar tablas de viajes/quejas/usuarios, navegación SPA entre secciones, botones de acción para cambiar estado de quejas.

## Phase 3: Verificación

- [ ] 3.1 Abrir dashboard en browser, verificar que stats cards muestran datos reales
- [ ] 3.2 Verificar tabla de viajes con datos de PostgreSQL
- [ ] 3.3 Verificar que cambiar estado de queja se refleja en backend
- [ ] 3.4 Verificar diseño es premium y no genérico (dark mode, glassmorphism, animaciones)
