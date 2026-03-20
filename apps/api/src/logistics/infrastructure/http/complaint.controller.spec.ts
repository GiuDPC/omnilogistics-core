import { Test, TestingModule } from '@nestjs/testing';
import { ComplaintController, complaints } from './complaint.controller';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';
import { TrackingGateway } from '../websockets/tracking.gateway';

describe('ComplaintController', () => {
  let controller: ComplaintController;
  let trackingGateway: jest.Mocked<TrackingGateway>;

  const mockPrismaService = {
    trip: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockTrackingGateway = {
    server: {
      to: jest.fn().mockReturnValue({
        emit: jest.fn(),
      }),
    },
  };

  beforeEach(async () => {
    // Clear complaints array before each test
    complaints.length = 0;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ComplaintController],
      providers: [
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: TrackingGateway,
          useValue: mockTrackingGateway,
        },
      ],
    }).compile();

    controller = module.get<ComplaintController>(ComplaintController);
    trackingGateway = module.get(TrackingGateway);
  });

  afterEach(() => {
    // Clear complaints after each test
    complaints.length = 0;
  });

  describe('getUserComplaints', () => {
    it('should return complaints for a specific user', () => {
      // Add test complaints
      complaints.push(
        {
          id: '1',
          complaint: 'Test complaint 1',
          tripId: 'trip-1',
          userId: 'user-123',
          passengerName: 'John Doe',
          passengerEmail: 'john@example.com',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          complaint: 'Test complaint 2',
          userId: 'user-123',
          passengerName: 'John Doe',
          passengerEmail: 'john@example.com',
          status: 'resolved',
          adminResponse: 'We fixed the issue',
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          complaint: 'Test complaint 3',
          userId: 'user-456',
          passengerName: 'Jane Doe',
          passengerEmail: 'jane@example.com',
          status: 'reviewed',
          createdAt: new Date().toISOString(),
        },
      );

      const result = controller.getUserComplaints('user-123');

      expect(result.complaints).toHaveLength(2);
      expect(result.complaints[0].userId).toBe('user-123');
      expect(result.complaints[1].userId).toBe('user-123');
    });

    it('should return empty array when user has no complaints', () => {
      complaints.push({
        id: '1',
        complaint: 'Test complaint',
        userId: 'user-789',
        passengerName: 'Someone',
        passengerEmail: 'someone@example.com',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      const result = controller.getUserComplaints('user-with-no-complaints');

      expect(result.complaints).toHaveLength(0);
    });

    it('should include adminResponse in user complaints when present', () => {
      complaints.push({
        id: '1',
        complaint: 'Resolved complaint',
        userId: 'user-123',
        passengerName: 'John Doe',
        passengerEmail: 'john@example.com',
        status: 'resolved',
        adminResponse:
          'Thank you for your feedback. We have resolved the issue.',
        createdAt: new Date().toISOString(),
      });

      const result = controller.getUserComplaints('user-123');

      expect(result.complaints).toHaveLength(1);
      expect(result.complaints[0]).toHaveProperty('adminResponse');
      expect(result.complaints[0].adminResponse).toBe(
        'Thank you for your feedback. We have resolved the issue.',
      );
    });

    it('should return complaints with all enriched fields', () => {
      complaints.push({
        id: '1',
        complaint: 'Detailed complaint',
        tripId: 'trip-abc',
        userId: 'user-123',
        passengerName: 'John Doe',
        passengerEmail: 'john@example.com',
        tripRoute: 'Location A → Location B',
        vehicleType: 'car',
        rating: 4,
        status: 'pending',
        adminResponse: undefined,
        createdAt: new Date().toISOString(),
      });

      const result = controller.getUserComplaints('user-123');

      expect(result.complaints[0]).toEqual(
        expect.objectContaining({
          id: '1',
          complaint: 'Detailed complaint',
          tripId: 'trip-abc',
          userId: 'user-123',
          passengerName: 'John Doe',
          passengerEmail: 'john@example.com',
          tripRoute: 'Location A → Location B',
          vehicleType: 'car',
          rating: 4,
          status: 'pending',
        }),
      );
    });
  });

  describe('updateComplaint', () => {
    it('should update complaint status', async () => {
      complaints.push({
        id: '1',
        complaint: 'Test complaint',
        userId: 'user-123',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      const result = await controller.updateComplaint('1', {
        status: 'resolved',
      });

      expect(result.complaint?.status).toBe('resolved');
    });

    it('should update adminResponse', async () => {
      complaints.push({
        id: '1',
        complaint: 'Test complaint',
        userId: 'user-123',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      const result = await controller.updateComplaint('1', {
        status: 'resolved',
        adminResponse: 'Admin response text',
      });

      expect(result.complaint?.adminResponse).toBe('Admin response text');
      expect(result.complaint?.status).toBe('resolved');
    });

    it('should return error for non-existent complaint', async () => {
      const result = await controller.updateComplaint('non-existent', {
        status: 'resolved',
      });

      expect(result).toEqual({ error: 'Queja no encontrada' });
    });
  });

  describe('submitComplaint', () => {
    it('should enrich complaint with trip data when tripId provided', async () => {
      mockPrismaService.trip.findUnique.mockResolvedValue({
        id: 'trip-1',
        originName: 'Point A',
        destName: 'Point B',
        originLat: 10.48,
        originLng: -66.9,
        destLat: 10.5,
        destLng: -66.85,
        price: '25.00',
        vehicleType: 'car',
        driverName: 'Carlos Mendoza',
        rating: 5,
        status: 'completed',
        userId: 'user-123',
        user: {
          id: 'user-123',
          email: 'user@example.com',
          fullName: 'John Doe',
          password: 'hash',
          role: 'PASSENGER' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        complaint: null,
        createdAt: new Date(),
      });

      const result = await controller.submitComplaint({
        complaint: 'Late arrival',
        tripId: 'trip-1',
      });

      const resolvedResult = await Promise.resolve(result);
      expect(resolvedResult.complaint.tripRoute).toBe('Point A → Point B');
      expect(resolvedResult.complaint.vehicleType).toBe('car');
      expect(resolvedResult.complaint.rating).toBe(5);
    });

    it('should enrich complaint with user data when userId provided', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-123',
        email: 'user@example.com',
        fullName: 'John Doe',
        password: 'hash',
        role: 'PASSENGER' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await controller.submitComplaint({
        complaint: 'General complaint',
        userId: 'user-123',
      });

      const resolvedResult = await Promise.resolve(result);
      expect(resolvedResult.complaint.passengerName).toBe('John Doe');
      expect(resolvedResult.complaint.passengerEmail).toBe('user@example.com');
    });
  });

  describe('deleteComplaint', () => {
    it('should delete a complaint by id', () => {
      complaints.push({
        id: '1',
        complaint: 'Test complaint',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      const result = controller.deleteComplaint('1');

      expect(result).toEqual({ message: 'Queja eliminada' });
      expect(complaints).toHaveLength(0);
    });

    it('should return error for non-existent complaint', () => {
      const result = controller.deleteComplaint('non-existent');

      expect(result).toEqual({ error: 'Queja no encontrada' });
    });
  });
});
