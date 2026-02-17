import { Body, Controller, Post } from '@nestjs/common';
import { AnalyzeComplaintUseCase } from '../../application/use-cases/analyze-complaint.use-case';
import { AnalyzeComplaintDto } from '../../application/dtos/analyze-complaint.dto';

@Controller('complaints')
export class ComplaintController {
  constructor(private readonly analyzeUseCase: AnalyzeComplaintUseCase) {}

  @Post('analyze')
  async analyzeComplaint(@Body() dto: AnalyzeComplaintDto) {
    const result = await this.analyzeUseCase.execute(dto);
    return {
      message: 'Queja analizada por IA',
      analysis: result,
    };
  }
}
