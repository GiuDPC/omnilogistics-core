import { TrackingGateway } from './tracking.gateway';
import { Server, Socket } from 'socket.io';

describe('TrackingGateway', () => {
  let gateway: TrackingGateway;
  let mockServer: Partial<Server>;
  let mockClient: Partial<Socket>;

  beforeEach(() => {
    gateway = new TrackingGateway();

    mockServer = {
      to: jest.fn().mockReturnValue({
        emit: jest.fn(),
      }),
    };

    mockClient = {
      id: 'client-123',
      join: jest.fn(),
    };

    gateway.server = mockServer as Server;
  });

  describe('handleTrackDriver', () => {
    it('should join the client to the correct driver room', () => {
      const data = { driverId: 'driver-001' };
      gateway.handleTrackDriver(data, mockClient as Socket);

      expect(mockClient.join).toHaveBeenCalledWith('driver-driver-001');
    });

    it('should return tracking-started event with driver ID', () => {
      const data = { driverId: 'driver-042' };
      const result = gateway.handleTrackDriver(data, mockClient as Socket);

      expect(result).toEqual({
        event: 'tracking-started',
        driverId: 'driver-042',
      });
    });
  });

  describe('emitDriverLocation', () => {
    it('should emit driver-moved event to the correct room', () => {
      gateway.emitDriverLocation('driver-001', 10.48, -66.90);

      expect(mockServer.to).toHaveBeenCalledWith('driver-driver-001');
      expect((mockServer.to as jest.Mock)('driver-driver-001').emit).toHaveBeenCalledWith(
        'driver-moved',
        expect.objectContaining({
          driverId: 'driver-001',
          lat: 10.48,
          lng: -66.90,
          timestamp: expect.any(Date),
        }),
      );
    });

    it('should include a timestamp in the emitted data', () => {
      gateway.emitDriverLocation('driver-002', 10.50, -66.88);

      const emitMock = (mockServer.to as jest.Mock)('driver-driver-002').emit;
      const emittedData = emitMock.mock.calls[0][1];
      expect(emittedData.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('handleDisconnect', () => {
    it('should not throw on disconnect', () => {
      expect(() => {
        gateway.handleDisconnect(mockClient as Socket);
      }).not.toThrow();
    });
  });
});
