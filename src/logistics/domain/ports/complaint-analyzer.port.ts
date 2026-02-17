export interface ComplaintAnalysis {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: string;
  summary: string;
  suggestedAction: string;
}

export interface IComplaintAnalyzer {
  analyze(text: string): Promise<ComplaintAnalysis>;
}
