# CLASE 01: Fundamentos de Ingeniería y Estructura del Proyecto

## 1. El Porqué de esta Estructura

Acabas de generar un proyecto con NestJS. A diferencia de un proyecto de Node.js "vanilla" donde empiezas con un archivo vacío, aquí tienes una catedral.

### Archivos Clave y su Propósito

- `src/main.ts`: **El Punto de Entrada**. Aquí se crea la aplicación (`NestFactory.create`). Es donde configuraremos Swagger, Pipes de Validación y el prefijo global `/api/v1`.
- `src/app.module.ts`: **El Cerebro**. NestJS organiza todo en módulos. Este es el módulo raíz. Aquí importaremos la Base de Datos, la Configuración y tus futuros módulos (`UsersModule`, `TripsModule`).
- `test/`: **Pruebas E2E**. No confundir con pruebas unitarias. Estas pruebas levantan toda la aplicación y hacen peticiones HTTP reales. Son tu red de seguridad.
- `.eslintrc.js` y `.prettierrc`: **Los Policías**. Reglas de estilo. En un equipo Senior, no se discute sobre espacios vs tabs; se configura el linter y se obedece.

## 2. Inyección de Dependencias (DI) - El Concepto Más Importante

Verás en `app.controller.ts`:

```typescript
constructor(private readonly appService: AppService) {}
```

**¿Por qué?**
En lugar de hacer `const service = new AppService()`, le "pides" a NestJS que te dé una instancia.

- **Beneficio 1**: Si `AppService` necesita a su vez de la Base de Datos, NestJS resuelve esa cadena por ti.
- **Beneficio 2 (Testing)**: En las pruebas, puedes pasarle un `MockAppService` falso sin cambiar una sola línea del controlador.

## 3. Próximos Pasos (Tu Tarea)

Ahora que tenemos el esqueleto, vamos a vestirlo con ropa profesional:

1.  **Docker**: Crearemos un contenedor para que la app corra aislada.
2.  **GitLab CI**: Configuraremos un pipeline que te avise si rompes el código.
3.  **Prisma**: Conectaremos la base de datos PostgreSQL real.

---

_Este documento vive en tu repositorio para que siempre recuerdes los fundamentos._
