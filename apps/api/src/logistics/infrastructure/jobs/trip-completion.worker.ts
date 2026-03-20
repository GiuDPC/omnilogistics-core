import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('trip_events')
export class TripCompletionWorker extends WorkerHost {
  private processedTrips = new Set<string>();

  async process(job: Job<any, any, string>): Promise<any> {
    const { tripId, amount } = job.data;

    // 1. Check de Idempotencia
    if (this.processedTrips.has(tripId)) {
      console.log(
        `[Consumer] ⚠️ El viaje ${tripId} ya fue procesado. Ignorando.`,
      );
      return { status: 'SKIPPED' };
    }

    console.log(`[Consumer Cocinando viaje ${tripId}...`);

    await this.sleep(2000);
    console.log(`[Consumer] Cobro de $${amount} realizado.`);

    this.processedTrips.add(tripId);

    return { status: 'COMPLETE' };
  }

  private sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
