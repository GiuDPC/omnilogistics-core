# Tasks: Admin Panel Redesign

Referencia visual: dashboard moderno con sidebar limpia, cards con bordes de color izquierdo, tabs de filtro, fondo blanco/gris claro, tipografía Inter, bordes redondeados, sombras sutiles.

## Phase 1: Reescribir HTML completo

- [ ] 1.1 Reescribir `admin-panel/index.html` COMPLETO con este layout:
  - **Sidebar**: fondo blanco, logo "OmniLogistics" arriba con icono SVG truck, items con iconos SVG (no emojis): Dashboard, Viajes, Quejas, Usuarios. Item activo con fondo accent azul/púrpura con texto blanco y border-radius. Abajo: avatar del admin con "Admin" texto + botón "Log Out" con icono SVG.
  - **Header top**: fecha actual formateada ("mié 19 mar 2026"), barra de búsqueda con icono lupa SVG, icono SVG campana notificaciones, avatar círculo pequeño. Botón toggle dark/light (sol/luna SVG).
  - **Stats cards**: 3-4 cards en fila, cada una con borde izquierdo de color (verde trips, naranja pending, rojo complaints, azul revenue). Número grande + label + "Impression" porcentaje chiquito. Fondo blanco, border-radius 12px, sombra sutil.
  - **Content area**: tabs de filtro (Todos, Completados, Pendientes, Cancelados). Tabla con headers grises, rows con hover, columnas: ID, Ruta/Producto, Precio, Conductor, Calificación estrellas, Estado badge de color, Fecha.
  - **Quejas section**: tabla con columna Descripción más ancha, Estado con badges de color, botón "Gestionar" que abre modal con notas, historial de estado, y campo para agregar nota admin.
  - **Usuarios section**: tabla card-style, cada fila con avatar placeholder circle, nombre, email, rol badge, fecha, botón "Ver detalle" que muestra modal con viajes del usuario, quejas, wallet.

## Phase 2: Reescribir CSS completo

- [ ] 2.1 Reescribir `admin-panel/styles.css` COMPLETO:
  - CSS variables para dark/light: `[data-theme="light"]` fondo `#F8FAFC`, cards `#FFFFFF`, texto `#1E293B`. `[data-theme="dark"]` fondo `#0F172A`, cards `#1E293B`, texto `#F8FAFC`.
  - Sidebar: `width: 260px`, fondo blanco/dark, border-right sutil, item activo con `background: linear-gradient` accent.
  - Stats cards: `border-left: 4px solid {color}`, `border-radius: 12px`, `box-shadow: 0 1px 3px rgba(0,0,0,0.08)`.
  - Tabs: pill-style, fondo accent cuando activo.
  - Tables: header `background: #F8FAFC`, rows con `border-bottom: 1px solid #F1F5F9`, hover `background: #F8FAFC`.
  - Badges: `border-radius: 20px`, colores por tipo (green completed, yellow pending, red cancelled, blue reviewed).
  - Modal: fondo overlay oscuro, card centrada con max-width 500px, inputs estilizados.
  - Transiciones: `transition: all 0.2s ease` en todo interactivo.
  - Responsive: sidebar collapse en mobile.

## Phase 3: Reescribir JS completo

- [ ] 3.1 Reescribir `admin-panel/app.js` COMPLETO:
  - `initTheme()`: leer localStorage, aplicar `data-theme`, swap icono sol/luna.
  - `toggleTheme()`: cambiar, guardar, animar transición.
  - `formatDate()`: formato "dd MMM yyyy" en español.
  - Renderizar stats cards con datos reales de `/admin/stats`.
  - Tabs funcionales: filtrar datos en tabla sin recargar.
  - Modal de queja: cargar detalle, campo para nota admin, cambiar estado.
  - Modal de usuario: cargar viajes y quejas del usuario, mostrar resumen.
  - Búsqueda: filtrar en tiempo real en tabla activa.
  - Auto-refresh cada 30s.

## Phase 4: Verificación

- [ ] 4.1 Verificar panel en modo claro — fondo blanco, cards con bordes de color, legible
- [ ] 4.2 Verificar panel en modo oscuro — colores contrastados
- [ ] 4.3 Verificar tabs filtran correctamente
- [ ] 4.4 Verificar modal de queja funciona con detalle y notas
- [ ] 4.5 Verificar búsqueda filtra en tiempo real
- [ ] 4.6 CERO emojis en toda la UI — solo SVG inline profesionales
