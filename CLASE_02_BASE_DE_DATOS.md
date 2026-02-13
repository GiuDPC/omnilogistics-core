# CLASE 02: El Corazón del Sistema (Base de Datos y Prisma)

## 1. Git: Tu Bitácora de Viaje

Mencionaste que no tenías repositorio. Acabo de ejecutar `git init`.
**¿Por qué?**
Un Senior nunca trabaja sin control de versiones. Si rompes algo en la Fase 1, `git reset --hard` te salva la vida.

- **Comando a memorizar**: `git status` (úsalo cada 5 minutos).

## 2. Docker Compose: Tu Base de Datos Virtual

En la Fase 0 creé un archivo `docker-compose.yml`. Ahora vas a usarlo.
En lugar de instalar PostgreSQL en Windows (que ensucia tu PC), vamos a "levantar" un servidor Postgres aislado.

**Tu Misión (Ejecutar en terminal):**

```bash
docker-compose up -d db
```

- `up`: Levantar.
- `-d`: Detached (en segundo plano, para que no bloquee la terminal).
- `db`: Solo levanta el servicio de base de datos (ahorramos recursos).

Esto descargará la imagen `postgis/postgis` (Postgres con poderes geográficos) y la dejará escuchando en el puerto 5432.

## 3. Prisma ORM: Hablando con la Base de Datos

Aquí es donde escribes código. Prisma es la herramienta que traduce tu TypeScript a SQL.

**Paso A: Instalación (Ejecuta tú)**

```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```

Esto creará una carpeta `prisma/` con un archivo `schema.prisma`.

**Paso B: Configuración del Schema (Tu primer código real)**
Abre `prisma/schema.prisma`. Verás un "datasource" y un "generator".
Debes modificarlo (o verificar) que apunte a tu Docker:

```prisma
datasource db {
  provider = "postgresql"
  // url removida en Prisma 7, se usa prisma.config.ts o .env directo
}
```

Y en tu archivo `.env` (que se crea solo), asegúrate que la URL coincida con lo que pusimos en `docker-compose.yml`:
`DATABASE_URL="postgresql://postgres:postgres@localhost:5432/omnilogistics?schema=public"`

**Paso C: Modelado (Lo que debes escribir)**
Debajo de eso, define tus primeros modelos. **Copia y analiza esto, no solo pegues**:

```prisma
// Un Enum define valores fijos: estricto y seguro.
enum UserRole {
  PASSENGER
  DRIVER
  ADMIN
}

model User {
  id        String   @id @default(uuid()) // UUID es mejor que ID numérico (seguridad)
  email     String   @unique
  password  String   // Aquí guardaremos el Hash, nunca el texto plano
  fullName  String
  role      UserRole @default(PASSENGER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 4. La Magia: Migraciones

Una vez tengas el schema, dile a la base de datos que se actualice:

```bash
npx prisma migrate dev --name init_users
```

**¿Qué hace esto? (Pregunta de entrevista)**

1.  Genera el SQL (`CREATE TABLE...`).
2.  Lo aplica a tu Docker Postgres.
3.  Regenera el cliente TypeScript (`node_modules/@prisma/client`) para que tengas autocompletado.

---

## 5. Explicación Profunda: ¿Qué es una Migración? (Tu duda)

Imagina que tu base de datos es un edificio.

- **Schema (`schema.prisma`)**: Son los planos del arquitecto. Dice "aquí va una pared, aquí una puerta".
- **Base de Datos (Docker)**: Es el terreno real donde construyes.
- **Migración (`migrations/`)**: Son las **instrucciones para los albañiles**.

Cuando ejecutas `prisma migrate dev`:

1.  Prisma mira tus planos nuevos (`schema.prisma`).
2.  Mira cómo está el edificio actualmente (la base de datos).
3.  Calcula la diferencia: "Falta una pared aquí".
4.  Crea un archivo SQL (la carta a los albañiles) que dice: `CREATE TABLE User (...)`.
5.  Ejecuta ese SQL en la base de datos.
6.  Guarda un historial: "El día 12/02 creamos la tabla usuarios".

**¿Por qué es vital?**
Si mañana quieres agregar un campo `phoneNumber` a los usuarios:

1.  Lo agregas en el plano (`schema.prisma`).
2.  Haces otra migración.
3.  Prisma crea un SQL: `ALTER TABLE User ADD COLUMN phoneNumber...`.
    Nunca tocas la base de datos manualmente. Todo queda registrado en código. Así, si tu compañero se baja el proyecto, corre las migraciones y tiene la base de datos idéntica a la tuya.

## 6. Siguiente Paso: Conectar NestJS con Prisma

Ya tienes la BD andando. Ahora NestJS necesita hablar con ella.

**Tarea:**
Crea un archivo nuevo en `src/prisma/prisma.service.ts` (tendrás que crear la carpeta `prisma`).
Este archivo será el "teléfono" que usa Nest para llamar a la BD.

Contenido para `src/prisma/prisma.service.ts`:

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

Luego, crea el módulo en `src/prisma/prisma.module.ts`:

```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // ¡Importante! Hace que Prisma esté disponible en toda la app sin re-importar
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Finalmente, importa este `PrismaModule` en tu `app.module.ts` principal.
