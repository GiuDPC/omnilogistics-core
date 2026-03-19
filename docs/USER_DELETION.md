# User Deletion Process

This document explains how to delete users completely from the OmniLogistics system.

## Option 1: Via Prisma CLI (Direct Database)

Use Prisma to delete users directly from the PostgreSQL database.

### Delete a specific user:

```bash
npx prisma studio  # Open Prisma Studio for visual editing
```

Or using raw SQL (via psql):

```sql
-- Delete user's trips first (FK constraint)
DELETE FROM "Trip" WHERE "userId" = 'user-uuid-here';

-- Delete the user
DELETE FROM "User" WHERE id = 'user-uuid-here';
```

### Delete all users of a specific role:

```sql
-- Delete all passengers
DELETE FROM "Trip" WHERE "userId" IN (SELECT id FROM "User" WHERE role = 'PASSENGER');
DELETE FROM "User" WHERE role = 'PASSENGER';

-- Delete all drivers (except John Doe if needed)
DELETE FROM "Trip" WHERE "userId" IN (SELECT id FROM "User" WHERE role = 'DRIVER');
DELETE FROM "User" WHERE role = 'DRIVER' AND email != 'john@example.com';
```

## Option 2: Via API (Admin Endpoints)

The API provides an admin endpoint for user deletion:

### Delete a user by ID:

```bash
curl -X DELETE http://localhost:3000/admin/users/{userId}
```

**Response:**

- Success: `{ "message": "Usuario eliminado" }`
- Error: `{ "error": "No se pudo eliminar el usuario" }`

**Note:** This endpoint automatically:

1. Deletes all trips associated with the user
2. Deletes the user record

## Option 3: Via Admin Panel (UI)

In the admin panel (`admin-panel/index.html`):

1. Navigate to the **Usuarios** section
2. Find the user you want to delete
3. Click **"Ver detalle"** to open the user modal
4. Look for a **"Eliminar usuario"** button
5. Confirm the deletion in the modal

**TODO:** If the delete button doesn't exist, add it:

```javascript
// In admin-panel/app.js, add to the user modal:
function showUserDetail(userId) {
  // ... existing modal code ...

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '🗑️ Eliminar usuario';
  deleteBtn.className = 'btn-danger';
  deleteBtn.onclick = async () => {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      await fetch(`/admin/users/${userId}`, { method: 'DELETE' });
      loadUsers(); // Refresh the list
      closeModal();
    }
  };
  modalContent.appendChild(deleteBtn);
}
```

## Implementation: Adding DELETE /users/:id Endpoint

If you need a dedicated user deletion endpoint (not admin-only), add this to a new or existing controller:

```typescript
// src/logistics/infrastructure/http/user.controller.ts
import {
  Controller,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../../shared/infrastructure/persistence/prisma.service';

@Controller('users')
export class UserController {
  constructor(private readonly prisma: PrismaService) {}

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteUser(@Param('id') id: string) {
    try {
      // Delete user's trips first (FK constraint)
      await this.prisma.trip.deleteMany({ where: { userId: id } });

      // Delete the user
      await this.prisma.user.delete({ where: { id } });

      return { message: 'Usuario eliminado exitosamente' };
    } catch (error) {
      return { error: 'Usuario no encontrado o no se pudo eliminar' };
    }
  }
}
```

**Important:** Remember to register the controller in `app.module.ts`.

## Safety Considerations

1. **Cascading Deletes:** Always delete related records (trips) before deleting users
2. **Backup First:** Consider backing up data before bulk deletions
3. **Soft Delete Option:** For production, consider using soft deletes (adding a `deletedAt` field)
4. **Audit Trail:** Log deletions for compliance

## Testing User Deletion

```bash
# Seed test user first
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","fullName":"Test User"}'

# Get user ID from admin/users
curl http://localhost:3000/admin/users | jq '.[] | select(.email=="test@example.com")'

# Delete the user
curl -X DELETE http://localhost:3000/admin/users/{userId}
```
