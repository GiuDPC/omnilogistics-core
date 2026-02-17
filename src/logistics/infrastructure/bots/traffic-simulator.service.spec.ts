import { TrafficSimulatorService } from './traffic-simulator.service';
import { TrackingGateway } from '../websockets/tracking.gateway';

describe('TrafficSimulatorService', () => {
  let service: TrafficSimulatorService;
  let mockGateway: Partial<TrackingGateway>;

  beforeEach(() => {
    jest.useFakeTimers();

    mockGateway = {
      emitDriverLocation: jest.fn(),
    };

    service = new TrafficSimulatorService(mockGateway as TrackingGateway);
  });

  afterEach(() => {
    service.stopAll();
    jest.useRealTimers();
  });

  describe('startDriver', () => {
    it('should emit location after interval', () => {
      service.startDriver('driver-001', 10.48, -66.90);

      jest.advanceTimersByTime(2000);

      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(1);
      expect(mockGateway.emitDriverLocation).toHaveBeenCalledWith(
        'driver-001',
        expect.any(Number),
        expect.any(Number),
      );
    });

    it('should emit multiple times over multiple intervals', () => {
      service.startDriver('driver-001', 10.48, -66.90);

      jest.advanceTimersByTime(6000);

      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(3);
    });

    it('should emit coordinates near the starting position', () => {
      service.startDriver('driver-001', 10.48, -66.90);

      jest.advanceTimersByTime(2000);

      const call = (mockGateway.emitDriverLocation as jest.Mock).mock.calls[0];
      const lat = call[1];
      const lng = call[2];

      expect(lat).toBeCloseTo(10.48, 2);
      expect(lng).toBeCloseTo(-66.90, 2);
    });
  });

  describe('stopDriver', () => {
    it('should stop emitting after stopDriver is called', () => {
      service.startDriver('driver-001', 10.48, -66.90);

      jest.advanceTimersByTime(2000);
      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(1);

      service.stopDriver('driver-001');
      jest.advanceTimersByTime(4000);

      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(1);
    });

    it('should not throw when stopping a non-existent driver', () => {
      expect(() => service.stopDriver('non-existent')).not.toThrow();
    });
  });

  describe('stopAll', () => {
    it('should stop all running simulations', () => {
      service.startDriver('driver-001', 10.48, -66.90);
      service.startDriver('driver-002', 10.49, -66.89);
      service.startDriver('driver-003', 10.50, -66.88);

      jest.advanceTimersByTime(2000);
      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(3);

      service.stopAll();
      jest.advanceTimersByTime(4000);

      expect(mockGateway.emitDriverLocation).toHaveBeenCalledTimes(3);
    });
  });
});
