
export interface Shipment {
  id: string;
  type: string;
  [key: string]: string;
}

export interface GeminiAnalysis {
  handlingInstructions: string;
  emoji: string;
  priorityLevel: string;
}

export enum AppState {
  SETUP = 'SETUP',
  SCANNING = 'SCANNING',
  RESULT = 'RESULT',
}
