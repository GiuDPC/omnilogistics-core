import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class TripNotificationService {
  constructor(@InjectQueue('trip_events') private tripQueue: Queue) {}

  async notifyTripCompletion(tripId: string, amount: number) {
    await this.tripQueue.add('trip-complete', {
      tripId,
      amount,
      timestamp: new Date(),
    });
    console.log(`[Producer] Tarea enviada a la cocina para viaje ${tripId}`);
  }
}
