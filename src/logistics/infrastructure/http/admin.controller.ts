import { Controller, Get, Delete, Param } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';
import { complaints } from './complaint.controller';

@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) { }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    try {
      // Delete user's trips first (FK constraint)
      await this.prisma.trip.deleteMany({ where: { userId: id } });
      await this.prisma.user.delete({ where: { id } });
      return { message: 'Usuario eliminado' };
    } catch {
      return { error: 'No se pudo eliminar el usuario' };
    }
  }

  @Get('stats')
  async getStats() {
    const [totalTrips, totalUsers, totalDrivers, totalPassengers] =
      await Promise.all([
        this.prisma.trip.count(),
        this.prisma.user.count(),
        this.prisma.user.count({ where: { role: 'DRIVER' } }),
        this.prisma.user.count({ where: { role: 'PASSENGER' } }),
      ]);

    const trips = await this.prisma.trip.findMany({
      select: { price: true, rating: true },
    });

    const totalRevenue = trips.reduce(
      (sum: number, trip: { price: unknown }) => {
        const price =
          typeof trip.price === 'string'
            ? parseFloat(trip.price)
            : Number(trip.price);
        return sum + price;
      },
      0,
    );

    const ratedTrips = trips.filter(
      (t: { rating: number | null }) => t.rating && t.rating > 0,
    );
    const avgRating =
      ratedTrips.length > 0
        ? ratedTrips.reduce(
          (sum: number, t: { rating: number | null }) =>
            sum + (t.rating ?? 0),
          0,
        ) / ratedTrips.length
        : 0;

    const pendingComplaints = complaints.filter(
      (c) => c.status === 'pending',
    ).length;

    return {
      totalTrips,
      totalUsers,
      totalDrivers,
      totalPassengers,
      totalComplaints: complaints.length,
      pendingComplaints,
      avgRating: Math.round(avgRating * 10) / 10,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
    };
  }

  @Get('users')
  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        _count: {
          select: { trips: true },
        },
      },
    });
  }
}
