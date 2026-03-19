import { Body, Controller, Post } from '@nestjs/common';
import { TripNotificationService } from '../../application/services/trip-notification.service';
import { TrafficSimulatorService } from '../bots/traffic-simulator.service';

@Controller('test')
export class TestController {
  constructor(
    private readonly tripService: TripNotificationService,
    private readonly simulator: TrafficSimulatorService,
  ) {}

  @Post('finish-trip')
  async simulateTripFinish(@Body() body: { tripId: string; amount: number }) {
    await this.tripService.notifyTripCompletion(body.tripId, body.amount);
    return { message: 'Evento enviado a la cola. Revisa la terminal.' };
  }

  @Post('start-simulation')
  startSimulation(@Body() body: { driverId: string; lat: number; lng: number }) {
    this.simulator.startDriver(body.driverId, body.lat, body.lng);
    return { message: `Conductor ${body.driverId} simulando movimiento` };
  }

  @Post('stop-simulation')
  stopSimulation() {
    this.simulator.stopAll();
    return { message: 'Todas las simulaciones detenidas' };
  }
}
