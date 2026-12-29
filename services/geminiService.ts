export interface GroundingSource {
  title?: string;
  uri?: string;
}
export interface ChatTurn {
  role: 'user' | 'model';
  content: string;
}
export interface ChatResponse {
  text: string;
  sources: GroundingSource[];
}
async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'The request could not be completed.');
  return payload as T;
}
export function generateContentWithSearch(prompt: string, history: ChatTurn[] = [], memory = ''): Promise<ChatResponse> {
  return post<ChatResponse>('/api/chat', { prompt, history, memory });
}
export async function generateImage(prompt: string): Promise<string> {
  const result = await post<{ dataUrl: string }>('/api/image', { prompt });
  return result.dataUrl;
}
export async function generateVideo(prompt: string): Promise<string> {
  const response = await fetch('/api/video', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(typeof payload.error === 'string' ? payload.error : 'Video generation failed.');
  }
  return URL.createObjectURL(await response.blob());
}
