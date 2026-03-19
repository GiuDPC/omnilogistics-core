# Tasks: Admin Panel Upgrade

## Phase 1: CSS Design System

- [x] 1.1 Reescribir `admin-panel/styles.css`: usar CSS custom properties (variables) para dark/light mode. Variables: `--bg-primary`, `--bg-secondary`, `--bg-card`, `--text-primary`, `--text-secondary`, `--border`, `--accent`. Clase `[data-theme="light"]` y `[data-theme="dark"]` en `:root`.
- [x] 1.2 Agregar estilos para theme toggle button en header (sol/luna icon SVG)
- [x] 1.3 Mejorar stat-card con subtítulo y borde accent por tipo

## Phase 2: HTML + SVG Icons

- [x] 2.1 Reescribir `admin-panel/index.html`: reemplazar TODOS los emojis (🚗📊🚨👥💰) por SVG inline de Heroicons (24x24, stroke-width 1.5). Iconos: chart-bar (dashboard), truck (viajes), exclamation-triangle (quejas), users (usuarios), currency-dollar (ingresos), sun/moon (tema).
- [x] 2.2 Agregar theme toggle en header: botón con SVG sol/luna que cambia data-theme en html
- [x] 2.3 Stats cards: agregar subtítulo descriptivo debajo del número (ej: "Viajes completados este mes", "Usuarios registrados", etc.)

## Phase 3: JavaScript + Theme Logic

- [x] 3.1 Modificar `admin-panel/app.js`: agregar initTheme() que lee de localStorage y aplica. toggleTheme() que cambia, guarda en localStorage, y swap SVG sol↔luna.
- [x] 3.2 Renderizar quejas con más detalle: fecha formateada, descripción completa visible, status con colores (pending amarillo, reviewed azul, resolved verde)

## Phase 4: Verificación

- [ ] 4.1 Verificar panel en modo oscuro — sin emojis, SVGs limpios
- [ ] 4.2 Verificar panel en modo claro — colores contrastados, legible
- [ ] 4.3 Verificar toggle persiste al refrescar página
- [ ] 4.4 Verificar modal de quejas funciona con detalle

(End of file - total 25 lines)
