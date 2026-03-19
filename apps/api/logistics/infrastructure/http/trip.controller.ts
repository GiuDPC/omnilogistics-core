import {
  Body,
  Controller,
  Get,
  Patch,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';

class CreateTripDto {
  originName: string;
  destName: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  price: number;
  vehicleType: string;
  driverName: string;
  userId?: string;
}

class UpdateTripDto {
  rating?: number;
  complaint?: string;
}

@Controller('trips')
export class TripController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getTrips(@Query('userId') userId?: string) {
    if (userId) {
      return this.prisma.trip.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    }
    // Sin userId: retorna todos (para admin)
    return this.prisma.trip.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true, email: true } } },
    });
  }

  @Get('drivers')
  async getDrivers() {
    return this.prisma.user.findMany({
      where: { role: 'DRIVER' },
      select: { id: true, fullName: true, email: true },
      take: 10,
    });
  }

  @Get('all')
  async getAllTrips() {
    return this.prisma.trip.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true, email: true } } },
    });
  }

  @Get(':id')
  async getTrip(@Param('id') id: string) {
    return this.prisma.trip.findUnique({
      where: { id },
    });
  }

  @Post()
  async createTrip(@Body() dto: CreateTripDto) {
    // Build data object - userId will be undefined if not provided or if user doesn't exist
    const data: any = {
      originName: dto.originName,
      destName: dto.destName,
      originLat: dto.originLat,
      originLng: dto.originLng,
      destLat: dto.destLat,
      destLng: dto.destLng,
      price: dto.price,
      vehicleType: dto.vehicleType,
      driverName: dto.driverName,
      status: 'completed',
    };

    // Only add userId if it was provided and user exists in PostgreSQL
    if (dto.userId) {
      const userExists = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        select: { id: true },
      });
      if (userExists) {
        data.userId = dto.userId;
      }
    }

    return this.prisma.trip.create({
      data,
    });
  }

  @Patch(':id')
  async updateTrip(@Param('id') id: string, @Body() dto: UpdateTripDto) {
    return this.prisma.trip.update({
      where: { id },
      data: {
        ...(dto.rating !== undefined && { rating: dto.rating }),
        ...(dto.complaint !== undefined && { complaint: dto.complaint }),
      },
    });
  }
}
