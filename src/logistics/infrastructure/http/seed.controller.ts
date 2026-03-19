import { Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('drivers')
  @HttpCode(HttpStatus.OK)
  async seedDrivers() {
    // Delete all drivers except John Doe (system driver)
    const deletedCount = await this.prisma.user.deleteMany({
      where: {
        role: 'DRIVER',
        email: {
          not: 'john@example.com',
        },
      },
    });

    // Create seed drivers using upsert pattern
    const seedDrivers = [
      {
        email: `carlos.mendoza.${Date.now()}@drivers.omnilogistics`,
        fullName: 'Carlos Mendoza',
        password: '$2b$10$placeholder_hash_for_seeding',
        role: 'DRIVER' as const,
      },
      {
        email: `ana.rivera.${Date.now()}@drivers.omnilogistics`,
        fullName: 'Ana Rivera',
        password: '$2b$10$placeholder_hash_for_seeding',
        role: 'DRIVER' as const,
      },
      {
        email: `miguel.torres.${Date.now()}@drivers.omnilogistics`,
        fullName: 'Miguel Torres',
        password: '$2b$10$placeholder_hash_for_seeding',
        role: 'DRIVER' as const,
      },
    ];

    const createdDrivers = [];
    for (const driver of seedDrivers) {
      // Use upsert to handle idempotency
      const existing = await this.prisma.user.findFirst({
        where: {
          fullName: driver.fullName,
          role: 'DRIVER',
        },
      });

      if (existing) {
        // Update the existing driver
        const updated = await this.prisma.user.update({
          where: { id: existing.id },
          data: { email: driver.email },
        });
        createdDrivers.push(updated);
      } else {
        const created = await this.prisma.user.create({ data: driver });
        createdDrivers.push(created);
      }
    }

    return {
      message: `Seed completed. Deleted ${deletedCount.count} drivers, ${createdDrivers.length} drivers available.`,
      createdCount: createdDrivers.length,
      drivers: createdDrivers.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        email: d.email,
      })),
    };
  }
}
