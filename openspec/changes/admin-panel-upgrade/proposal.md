# Proposal: Admin Panel Upgrade

## Intent
El panel admin actual usa emojis como iconos y solo tiene modo oscuro. Necesita SVG icons profesionales, modo claro/oscuro con toggle, tarjetas con más información, y sección de quejas más detallada.

## Scope

### In Scope
- Reemplazar TODOS los emojis por SVG icons inline (Heroicons style)
- Toggle dark/light mode con persistencia en localStorage
- Stats cards con más descripción (subtítulos, percentajes)
- Quejas: poder ver descripción completa, notas del admin, fecha formateada
- Tablas con mejor formato y más información
- Header con toggle de tema

### Out of Scope
- Login admin
- Notificaciones en tiempo real
- Gráficos/charts

## Approach
Reescribir los 3 archivos del admin panel (index.html, styles.css, app.js) manteniendo la misma estructura de endpoints pero mejorando toda la UI.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `admin-panel/index.html` | Modified | SVG icons, theme toggle, más info en cards |
| `admin-panel/styles.css` | Modified | Variables CSS para dark/light, nuevo diseño |
| `admin-panel/app.js` | Modified | Theme toggle logic, mejor renderizado |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| SVGs inline hacen el HTML muy largo | Med | Organizar con comentarios claros |

## Rollback Plan
Los archivos originales están en git. `git checkout -- admin-panel/`.

## Success Criteria
- [ ] Cero emojis — todos los iconos son SVG inline
- [ ] Toggle dark/light mode funcional con persistencia
- [ ] Stats cards con subtítulos descriptivos
- [ ] Quejas con modal detallado
- [ ] UI se ve premium en AMBOS modos
