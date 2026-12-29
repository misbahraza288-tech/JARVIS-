import React, { useState } from 'react';
import { Download, Image as ImageIcon, LoaderCircle, Sparkles, Video } from 'lucide-react';
import { GenerationResult } from '../types';
import { generateImage, generateVideo } from '../services/geminiService';

const VisionStudio: React.FC = () => {
  const [mode, setMode] = useState<'image' | 'video'>('image');
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [error, setError] = useState('');

  const create = async () => {
    const value = prompt.trim();
    if (!value || busy) return;
    setBusy(true);
    setError('');
    const id = crypto.randomUUID();
    setResults(current => [{ id, type: mode, url: '', prompt: value, status: 'loading' }, ...current]);
    try {
      const url = mode === 'image' ? await generateImage(value) : await generateVideo(value);
      setResults(current => current.map(item => item.id === id ? { ...item, url, status: 'completed' } : item));
      setPrompt('');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Generation failed. Please try again.';
      setError(message);
      setResults(current => current.map(item => item.id === id ? { ...item, status: 'error' } : item));
    } finally {
      setBusy(false);
    }
  };

  return <section className="space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8c98a9]">Make something worth sharing</p><h2 className="mt-2 font-['Manrope'] text-2xl font-bold tracking-[-0.05em] text-[#1b2b43] md:text-3xl">Vision studio</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#8490a1]">Create images or short video concepts from a prompt. Availability and usage costs depend on your Gemini API project.</p></div>
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="h-fit rounded-[24px] border border-[#e5eaf0] bg-white p-5 shadow-[0_10px_32px_rgba(31,48,73,0.045)]">
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#9aa4b2]">Creation settings</p>
        <div className="mt-4 grid grid-cols-2 rounded-xl bg-[#f3f5f8] p-1">
          <button onClick={() => setMode('image')} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${mode === 'image' ? 'bg-white text-[#294666] shadow-sm' : 'text-[#8994a4]'}`}><ImageIcon size={15} /> Image</button>
          <button onClick={() => setMode('video')} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${mode === 'video' ? 'bg-white text-[#294666] shadow-sm' : 'text-[#8994a4]'}`}><Video size={15} /> Video</button>
        </div>
        <label className="mt-5 block text-xs font-semibold text-[#53647b]" htmlFor="vision-prompt">Describe what you want</label>
        <textarea id="vision-prompt" value={prompt} onChange={event => setPrompt(event.target.value)} rows={6} maxLength={4000} placeholder={mode === 'image' ? 'A quiet modern workspace in warm morning light…' : 'A slow cinematic shot of a mountain road at sunrise…'} className="mt-2 w-full resize-y rounded-xl border border-[#e4e9ef] bg-[#fbfcfd] p-3 text-sm leading-6 text-[#26364d] outline-none transition focus:border-[#9db1c8] focus:bg-white" />
        <div className="mt-1 text-right text-[10px] text-[#a0a9b6]">{prompt.length}/4000</div>
        <button onClick={() => void create()} disabled={!prompt.trim() || busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#203a5d] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#2c4c75] disabled:cursor-not-allowed disabled:opacity-40">{busy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />} Generate {mode}</button>
        {error && <p role="alert" className="mt-3 rounded-xl border border-[#f0d9d5] bg-[#fff8f6] px-3 py-2 text-xs leading-5 text-[#a14e42]">{error}</p>}
        <p className="mt-4 text-[11px] leading-5 text-[#9aa4b2]">Generation can use paid API quota. Check your Google AI project limits before creating.</p>
      </div>
      <div className="min-h-[390px] rounded-[24px] border border-[#e5eaf0] bg-white p-4 shadow-[0_10px_32px_rgba(31,48,73,0.035)] md:p-5">
        {results.length === 0 ? <div className="grid min-h-[350px] place-items-center text-center"><div><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f0f3f7] text-[#8194aa]"><Sparkles size={24} /></div><h3 className="mt-4 text-sm font-semibold text-[#42536b]">Your creations will appear here</h3><p className="mt-1 text-xs text-[#9aa4b2]">Start with a clear prompt in the panel.</p></div></div> : <div className="grid gap-4 sm:grid-cols-2">
          {results.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-[#e8edf2] bg-[#fbfcfd]">
            <div className="relative aspect-video bg-[#f0f3f6]">
              {item.status === 'loading' ? <div className="grid h-full place-items-center text-xs text-[#8290a2]"><div className="text-center"><LoaderCircle className="mx-auto mb-2 animate-spin" size={22} />Creating {item.type}…</div></div> : item.status === 'error' ? <div className="grid h-full place-items-center text-xs text-[#a14e42]">Generation failed</div> : item.type === 'image' ? <img src={item.url} alt={item.prompt} className="h-full w-full object-cover" /> : <video src={item.url} controls playsInline className="h-full w-full object-cover" />}
            </div>
            <div className="flex items-start justify-between gap-3 p-3"><p className="line-clamp-3 text-xs leading-5 text-[#69778a]">{item.prompt}</p>{item.status === 'completed' && <a href={item.url} download={'jarvis-' + item.type + '-' + item.id} className="shrink-0 rounded-lg border border-[#e1e7ee] bg-white p-2 text-[#59718c] hover:bg-[#f3f6f9]" aria-label="Download creation"><Download size={15} /></a>}</div>
          </article>)}
        </div>}
      </div>
    </div>
  </section>;
};

export default VisionStudio;
