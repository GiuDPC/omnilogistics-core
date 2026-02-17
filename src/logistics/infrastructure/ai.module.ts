import { Module } from '@nestjs/common';
import { GeminiComplaintAdapter } from './adapters/gemini-complaint.adapter';
import { AnalyzeComplaintUseCase } from '../application/use-cases/analyze-complaint.use-case';
import { ComplaintController } from './http/complaint.controller';

@Module({
  controllers: [ComplaintController],
  providers: [
    {
      provide: 'IComplaintAnalyzer',
      useClass: GeminiComplaintAdapter,
    },
    AnalyzeComplaintUseCase,
  ],
  exports: [AnalyzeComplaintUseCase],
})
export class AIModule {}
