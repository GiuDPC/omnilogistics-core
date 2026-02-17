import { Inject, Injectable } from '@nestjs/common';
import type {
  IComplaintAnalyzer,
  ComplaintAnalysis,
} from '../../domain/ports/complaint-analyzer.port';
import { AnalyzeComplaintDto } from '../dtos/analyze-complaint.dto';

@Injectable()
export class AnalyzeComplaintUseCase {
  constructor(
    @Inject('IComplaintAnalyzer')
    private readonly analyzer: IComplaintAnalyzer,
  ) {}

  async execute(dto: AnalyzeComplaintDto): Promise<ComplaintAnalysis> {
    if (!dto.complaint || dto.complaint.trim().length < 10) {
      throw new Error('La queja debe tener al menos 10 caracteres');
    }
    return this.analyzer.analyze(dto.complaint);
  }
}
