import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';

@ApiTags('System')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Estado del sistema' })
  async check() {
    const dbStatus = await this.checkDatabase();
    return {
      status: 'operational',
      timestamp: new Date(),
      services: {
        database: dbStatus,
        api: 'UP',
      },
      version: '1.0.0',
    };
  }

  private async checkDatabase(): Promise<string> {
    try {
      await this.prisma.$queryRawUnsafe('SELECT 1');
      return 'UP';
    } catch {
      return 'DOWN';
    }
  }
}
