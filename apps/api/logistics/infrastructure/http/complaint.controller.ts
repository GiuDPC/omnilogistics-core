import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';
import { TrackingGateway } from '../websockets/tracking.gateway';

class SubmitComplaintDto {
  complaint: string;
  tripId?: string;
  userId?: string;
}

class UpdateComplaintDto {
  status?: 'pending' | 'reviewed' | 'resolved';
  adminResponse?: string;
}

// In-memory complaints store (enriched with trip/user data)
const complaints: Array<{
  id: string;
  complaint: string;
  tripId?: string;
  userId?: string;
  passengerName?: string;
  passengerEmail?: string;
  tripRoute?: string;
  vehicleType?: string;
  rating?: number;
  status: 'pending' | 'reviewed' | 'resolved';
  adminResponse?: string;
  createdAt: string;
}> = [];

export { complaints };

@Controller('complaints')
export class ComplaintController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trackingGateway: TrackingGateway,
  ) {}

  @Post('submit')
  async submitComplaint(@Body() dto: SubmitComplaintDto) {
    let passengerName: string | undefined;
    let passengerEmail: string | undefined;
    let tripRoute: string | undefined;
    let vehicleType: string | undefined;
    let rating: number | undefined;

    // Enrich with trip data if tripId provided
    if (dto.tripId) {
      try {
        const trip = await this.prisma.trip.findUnique({
          where: { id: dto.tripId },
          include: { user: { select: { fullName: true, email: true } } },
        });
        if (trip) {
          passengerName = trip.user?.fullName;
          passengerEmail = trip.user?.email;
          tripRoute = `${trip.originName} → ${trip.destName}`;
          vehicleType = trip.vehicleType;
          rating = trip.rating;
        }
      } catch {
        // Trip lookup failed, continue without enrichment
      }
    }

    // If userId provided but no trip, look up user directly
    if (!passengerName && dto.userId) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { id: dto.userId },
          select: { fullName: true, email: true },
        });
        if (user) {
          passengerName = user.fullName;
          passengerEmail = user.email;
        }
      } catch {
        // User lookup failed
      }
    }

    const newComplaint = {
      id: Date.now().toString(),
      complaint: dto.complaint,
      tripId: dto.tripId,
      userId: dto.userId,
      passengerName,
      passengerEmail,
      tripRoute,
      vehicleType,
      rating,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    complaints.push(newComplaint);

    return {
      message: 'Queja registrada exitosamente.',
      complaint: newComplaint,
    };
  }

  @Get()
  getComplaints() {
    return { complaints };
  }

  @Get('user/:userId')
  getUserComplaints(@Param('userId') userId: string) {
    const userComplaints = complaints.filter((c) => c.userId === userId);
    return { complaints: userComplaints };
  }

  @Patch(':id')
  async updateComplaint(
    @Param('id') id: string,
    @Body() dto: UpdateComplaintDto,
  ) {
    const complaint = complaints.find((c) => c.id === id);
    if (!complaint) {
      return { error: 'Queja no encontrada' };
    }
    if (dto.status) complaint.status = dto.status;
    if (dto.adminResponse !== undefined)
      complaint.adminResponse = dto.adminResponse;

    // Emit socket notification (non-blocking)
    if (complaint.userId && dto.adminResponse) {
      try {
        this.trackingGateway.server
          .to(`user-${complaint.userId}`)
          .emit('complaint-update', {
            complaintId: complaint.id,
            status: complaint.status,
            adminResponse: complaint.adminResponse,
          });
      } catch (err) {
        console.error('Socket emit failed:', err);
      }
    }

    return { complaint };
  }

  @Delete(':id')
  deleteComplaint(@Param('id') id: string) {
    const index = complaints.findIndex((c) => c.id === id);
    if (index === -1) return { error: 'Queja no encontrada' };
    complaints.splice(index, 1);
    return { message: 'Queja eliminada' };
  }
}
