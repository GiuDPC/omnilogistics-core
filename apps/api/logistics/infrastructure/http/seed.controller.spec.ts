import { Test, TestingModule } from '@nestjs/testing';
import { SeedController } from './seed.controller';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';

describe('SeedController', () => {
  let controller: SeedController;
  let prismaService: jest.Mocked<PrismaService>;

  const mockPrismaService = {
    user: {
      deleteMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SeedController],
      providers: [
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    controller = module.get<SeedController>(SeedController);
    prismaService = module.get(PrismaService);
  });

  describe('seedDrivers', () => {
    it('should delete all drivers except John Doe', async () => {
      mockPrismaService.user.deleteMany.mockResolvedValue({ count: 5 });
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      await controller.seedDrivers();

      expect(prismaService.user.deleteMany).toHaveBeenCalledWith({
        where: {
          role: 'DRIVER',
          email: {
            not: 'john@example.com',
          },
        },
      });
    });

    it('should create 3 drivers: Carlos Mendoza, Ana Rivera, Miguel Torres', async () => {
      mockPrismaService.user.deleteMany.mockResolvedValue({ count: 5 });
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      // Prisma create receives { data: driver }, so we need to extract data.data
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      const result = await controller.seedDrivers();

      expect(result.createdCount).toBe(3);
      expect(result.drivers).toHaveLength(3);

      const driverNames = result.drivers.map((d) => d.fullName);
      expect(driverNames).toContain('Carlos Mendoza');
      expect(driverNames).toContain('Ana Rivera');
      expect(driverNames).toContain('Miguel Torres');
    });

    it('should preserve John Doe driver', async () => {
      mockPrismaService.user.deleteMany.mockResolvedValue({ count: 0 });
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      await controller.seedDrivers();

      // John Doe has email 'john@example.com' which should NOT be deleted
      expect(prismaService.user.deleteMany).toHaveBeenCalledWith({
        where: {
          role: 'DRIVER',
          email: {
            not: 'john@example.com',
          },
        },
      });
    });

    it('should use upsert pattern for existing drivers', async () => {
      mockPrismaService.user.deleteMany.mockResolvedValue({ count: 5 });

      // Simulate existing driver found
      mockPrismaService.user.findFirst.mockResolvedValueOnce({
        id: 'existing-carlos-id',
        email: 'old-email@drivers.omnilogistics',
        fullName: 'Carlos Mendoza',
        password: 'old-hash',
        role: 'DRIVER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockPrismaService.user.update.mockResolvedValue({
        id: 'existing-carlos-id',
        email: 'carlos.mendoza.123@drivers.omnilogistics',
        fullName: 'Carlos Mendoza',
        password: 'placeholder_hash',
        role: 'DRIVER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // For new drivers
      mockPrismaService.user.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });
      mockPrismaService.user.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      const result = await controller.seedDrivers();

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'existing-carlos-id' },
        data: expect.objectContaining({ email: expect.any(String) }),
      });
    });

    it('should return driver details with id, fullName, and email', async () => {
      mockPrismaService.user.deleteMany.mockResolvedValue({ count: 5 });
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      mockPrismaService.user.create.mockImplementation((params: any) => {
        const id = `mock-id-${Date.now()}-${Math.random().toString(36)}`;
        const driverData = params.data || params;
        return Promise.resolve({
          id,
          email: driverData.email,
          fullName: driverData.fullName,
          password: driverData.password,
          role: driverData.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      const result = await controller.seedDrivers();

      result.drivers.forEach((driver) => {
        expect(driver).toHaveProperty('id');
        expect(driver).toHaveProperty('fullName');
        expect(driver).toHaveProperty('email');
      });
    });
  });
});
