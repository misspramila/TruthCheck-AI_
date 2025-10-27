export enum Classification {
  REAL = 'REAL',
  FAKE = 'FAKE',
  UNCERTAIN = 'UNCERTAIN',
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface AnalysisResult {
  classification: Classification;
  reasoning: string;
  topic?: string;
  keywords?: string[];
  sources?: GroundingSource[];
}
