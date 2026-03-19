import { Module } from '@nestjs/common';
import { TrackingGateway } from './tracking.gateway';
import { TrafficSimulatorService } from '../bots/traffic-simulator.service';

@Module({
  providers: [TrackingGateway, TrafficSimulatorService],
  exports: [TrackingGateway, TrafficSimulatorService],
})
export class TrackingModule {}
