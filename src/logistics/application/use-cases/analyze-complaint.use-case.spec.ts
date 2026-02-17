import { AnalyzeComplaintUseCase } from './analyze-complaint.use-case';
import { IComplaintAnalyzer, ComplaintAnalysis } from '../../domain/ports/complaint-analyzer.port';

class MockComplaintAnalyzer implements IComplaintAnalyzer {
  async analyze(complaint: string): Promise<ComplaintAnalysis> {
    return {
      severity: 'high',
      category: 'driver-behavior',
      summary: 'Conductor con comportamiento inadecuado',
      suggestedAction: 'Suspension temporal del conductor',
    };
  }
}

describe('AnalyzeComplaint Use Case', () => {
  let useCase: AnalyzeComplaintUseCase;
  let mockAnalyzer: MockComplaintAnalyzer;

  beforeEach(() => {
    mockAnalyzer = new MockComplaintAnalyzer();
    useCase = new AnalyzeComplaintUseCase(mockAnalyzer);
  });

  it('should return complaint analysis with all required fields', async () => {
    const result = await useCase.execute({
      tripId: 'trip-001',
      userId: 'user-001',
      complaint: 'El conductor fue muy grosero y llego tarde',
    });

    expect(result).toHaveProperty('severity');
    expect(result).toHaveProperty('category');
    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('suggestedAction');
  });

  it('should return correct severity for a serious complaint', async () => {
    const result = await useCase.execute({
      tripId: 'trip-001',
      userId: 'user-001',
      complaint: 'El conductor fue muy grosero y llego tarde',
    });

    expect(result.severity).toBe('high');
    expect(result.category).toBe('driver-behavior');
  });

  it('should call the analyzer with the complaint text', async () => {
    const spy = jest.spyOn(mockAnalyzer, 'analyze');

    await useCase.execute({
      tripId: 'trip-002',
      userId: 'user-002',
      complaint: 'Paquete danado durante el envio',
    });

    expect(spy).toHaveBeenCalledWith('Paquete danado durante el envio');
  });

  it('should throw when complaint text is empty', async () => {
    await expect(
      useCase.execute({
        tripId: 'trip-003',
        userId: 'user-003',
        complaint: '',
      }),
    ).rejects.toThrow();
  });
});
