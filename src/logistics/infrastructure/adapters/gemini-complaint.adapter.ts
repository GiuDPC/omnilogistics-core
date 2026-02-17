import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import {
  IComplaintAnalyzer,
  ComplaintAnalysis,
} from '../../domain/ports/complaint-analyzer.port';

@Injectable()
export class GeminiComplaintAdapter implements IComplaintAnalyzer {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: process.env['GEMINI_API_KEY']!,
    });
  }

  async analyze(complaintText: string): Promise<ComplaintAnalysis> {
    const prompt = `
      Eres un sistema de análisis de quejas de una empresa de logística.
      Analiza la siguiente queja y responde SOLO con un JSON válido:

      Queja: "${complaintText}"

      Responde con este formato exacto (sin markdown, sin backticks):
      {
        "severity": "LOW|MEDIUM|HIGH|CRITICAL",
        "category": "categoría de la queja",
        "summary": "resumen de 1 línea",
        "suggestedAction": "acción recomendada"
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
      });

      const text = response.text ?? '{}';
      const clean = text
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();
      return JSON.parse(clean) as ComplaintAnalysis;
    } catch (error: any) {
      console.error('Gemini API Error:', error.message);
      throw new HttpException(
        {
          message: 'Error al contactar la IA de Gemini',
          detail: error.message,
        },
        error.status === 429
          ? HttpStatus.TOO_MANY_REQUESTS
          : HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
