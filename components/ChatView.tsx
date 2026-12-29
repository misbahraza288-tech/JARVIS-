import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Globe2, LoaderCircle, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';
import { generateContentWithSearch } from '../services/geminiService';

const suggestions = ['Explain a difficult topic in simple words', 'Research the latest AI developments', 'Help me plan a small business'];

const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  const send = async (value = input) => {
    const prompt = value.trim();
    if (!prompt || busy) return;
    setMessages(current => [...current, { id: crypto.randomUUID(), role: 'user', content: prompt, timestamp: Date.now() }]);
    setInput('');
    setBusy(true);
    try {
      const answer = await generateContentWithSearch(prompt);
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'model', content: answer.text || 'No text was returned.', timestamp: Date.now(), sources: answer.sources }]);
    } catch (error) {
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'model', content: error instanceof Error ? error.message : 'Something went wrong. Please try again.', timestamp: Date.now() }]);
    } finally {
      setBusy(false);
    }
  };

  return <section className="mx-auto flex min-h-[calc(100vh-150px)] max-w-[900px] flex-col">
    <div className="mb-7 flex items-center justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8c98a9]">Ask. Explore. Understand.</p><h2 className="mt-2 font-['Manrope'] text-2xl font-bold tracking-[-0.05em] text-[#1b2b43] md:text-3xl">What are we working on?</h2></div>
      <div className="hidden items-center gap-2 rounded-full border border-[#e4e9ef] bg-white px-3 py-2 text-[11px] font-medium text-[#758397] sm:flex"><Globe2 size={14} className="text-[#6a8caa]" /> Search grounding enabled</div>
    </div>
    <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto pb-6">
      {messages.length === 0 ? <div className="rounded-[26px] border border-[#e7ebf0] bg-white px-6 py-12 text-center shadow-[0_12px_40px_rgba(31,48,73,0.04)] md:px-12">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#edf2f8] text-[#385b82]"><Sparkles size={25} /></div>
        <h3 className="mt-5 font-['Manrope'] text-xl font-bold tracking-[-0.04em]">A clear answer starts with a good question.</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8490a1]">Ask for an explanation, research, an idea, or a practical next step. JARVIS can use Google Search grounding when available.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">{suggestions.map(item => <button key={item} onClick={() => void send(item)} className="rounded-full border border-[#e4e9ef] bg-[#fbfcfd] px-4 py-2.5 text-xs font-medium text-[#53647b] transition hover:border-[#c7d3e1] hover:bg-[#f2f6fa]">{item}</button>)}</div>
      </div> : messages.map(message => <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[88%] rounded-2xl px-4 py-3.5 md:px-5 ${message.role === 'user' ? 'rounded-br-md bg-[#203a5d] text-white' : 'rounded-bl-md border border-[#e7ebf0] bg-white text-[#34445b] shadow-[0_5px_20px_rgba(31,48,73,0.035)]'}`}>
          <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
          {!!message.sources?.length && <div className="mt-4 border-t border-[#edf0f3] pt-3"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9aa4b2]">Sources</p><div className="flex flex-wrap gap-2">{message.sources.map((source, index) => source.uri ? <a key={source.uri + index} href={source.uri} target="_blank" rel="noreferrer" className="max-w-full truncate rounded-lg border border-[#e6ebf1] bg-[#f8fafc] px-2.5 py-1.5 text-[11px] font-medium text-[#476887] hover:bg-[#eef3f8]">{source.title || 'Open source'} ↗</a> : null)}</div></div>}
        </div>
      </div>)}
      {busy && <div className="flex items-center gap-2 px-2 text-xs font-medium text-[#8c98a9]"><LoaderCircle size={15} className="animate-spin text-[#587b9f]" /> JARVIS is thinking…</div>}
    </div>
    <div className="sticky bottom-3 rounded-[22px] border border-[#dfe5ec] bg-white p-2 shadow-[0_14px_42px_rgba(31,48,73,0.09)]">
      <textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} rows={2} placeholder="Ask JARVIS anything…" className="max-h-36 min-h-[58px] w-full resize-y bg-transparent px-3 py-2 text-sm leading-6 text-[#24344b] outline-none placeholder:text-[#a5aebb]" />
      <div className="flex items-center justify-between px-2 pb-1"><span className="text-[10px] text-[#a0a9b6]">Enter to send · Shift + Enter for a new line</span><button type="button" onClick={() => void send()} disabled={!input.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-[#203a5d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2c4c75] disabled:cursor-not-allowed disabled:opacity-40">Send <ArrowUp size={15} /></button></div>
    </div>
  </section>;
};

export default ChatView;
