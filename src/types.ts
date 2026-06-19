/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AncestryEstimate {
  region: string;
  percentage: number;
  characteristics: string;
  details: string;
}

export interface AnatomyAnalysis {
  faceAndEyes: string;
  legsAndBiomechanics: string;
  trunkAndShoulders?: string; // Tronco, braços, largura de ombros
  customRequest?: string;
}

export interface AthleticProfile {
  archetype: string;
  strengths: string[];
  biomechanicsDescription: string;
  muscularModel: "Serie" | "Paralelo" | "Híbrido";
  hillModelAnalysis: string;
}

export interface AnalysisReport {
  ancestryEstimates: AncestryEstimate[];
  anatomyAnalysis: AnatomyAnalysis;
  historicalContext: string;
  athleticProfile: AthleticProfile;
  recommendations: string[];
  cognitiveHeritage?: string; // Habilidades cognitivas e saberes herdados evolutivamente
}

export interface BodyPhoto {
  id: string;
  category: "rosto" | "perna" | "tronco" | "outro";
  base64Data: string;
  label?: string;
}

export interface AnalysisRequest {
  heightCm: number;
  weightKg: number;
  regionContext?: string;
  customNotes?: string;
  faceImageBase64?: string; // mantido para legado
  bodyImageBase64?: string; // mantido para legado
  photos?: BodyPhoto[]; // Múltiplas fotos do corpo
}
