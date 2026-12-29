export enum AppView {
  INTELLIGENCE = 'intelligence',
  VISION = 'vision',
  PRESENCE = 'presence',
  TOOLS = 'tools',
}
export interface GroundingSource { title?: string; uri?: string; }
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  sources?: GroundingSource[];
}
export interface GenerationResult {
  id: string;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  status: 'loading' | 'completed' | 'error';
}
