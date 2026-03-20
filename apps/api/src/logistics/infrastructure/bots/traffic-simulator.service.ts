import { Injectable } from '@nestjs/common';
import { TrackingGateway } from '../websockets/tracking.gateway';

@Injectable()
export class TrafficSimulatorService {
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  constructor(private readonly tracking: TrackingGateway) {}

  startDriver(driverId: string, startLat: number, startLng: number) {
    let lat = startLat;
    let lng = startLng;

    const interval = setInterval(() => {
      lat += (Math.random() - 0.5) * 0.001;
      lng += (Math.random() - 0.5) * 0.001;

      this.tracking.emitDriverLocation(driverId, lat, lng);
      console.log(`${driverId} → ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    }, 2000);

    this.intervals.set(driverId, interval);
  }

  stopDriver(driverId: string) {
    const interval = this.intervals.get(driverId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(driverId);
    }
  }

  stopAll() {
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals.clear();
  }
}
