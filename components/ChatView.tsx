import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUp, AudioLines, Brain, Globe2, LoaderCircle, Mic, MicOff, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';
import { ChatMessage } from '../types';
import { generateContentWithSearch } from '../services/geminiService';

const HISTORY_KEY = 'jarvis.chat.v2';
const MEMORY_KEY = 'jarvis.memory.v1';
const suggestions = ['Explain a difficult topic in simple words', 'Research the latest AI developments', 'Help me plan a small business'];

type SpeechRecognitionResult = { 0: { transcript: string }; isFinal: boolean };
type SpeechRecognitionEvent = { resultIndex: number; results: ArrayLike<SpeechRecognitionResult> };
type SpeechRecognitionLike = {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

function loadMessages(): ChatMessage[] {
  try {
    const value = localStorage.getItem(HISTORY_KEY);
    return value ? (JSON.parse(value) as ChatMessage[]).slice(-80) : [];
  } catch { return []; }
}

const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [memory, setMemory] = useState(() => localStorage.getItem(MEMORY_KEY) || '');
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => { localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-80))); }, [messages]);
  useEffect(() => { localStorage.setItem(MEMORY_KEY, memory); }, [memory]);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const speak = (text: string) => {
    if (!voiceOutput || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 5000));
    utterance.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(voice => voice.lang.toLowerCase().startsWith('hi') && /male|google/i.test(voice.name));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  };

  const send = async (value = input) => {
    const prompt = value.trim();
    if (!prompt || busy) return;
    const history = messages.slice(-12).map(item => ({ role: item.role, content: item.content }));
    setMessages(current => [...current, { id: crypto.randomUUID(), role: 'user', content: prompt, timestamp: Date.now() }]);
    setInput('');
    setBusy(true);
    setVoiceError('');
    try {
      const answer = await generateContentWithSearch(prompt, history, memory);
      const responseText = answer.text || 'No text was returned.';
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'model', content: responseText, timestamp: Date.now(), sources: answer.sources }]);
      speak(responseText);
    } catch (error) {
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'model', content: error instanceof Error ? error.message : 'Something went wrong. Please try again.', timestamp: Date.now() }]);
    } finally { setBusy(false); }
  };

  const toggleMic = () => {
    setVoiceError('');
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceError('Voice input is not supported in this browser. Try an updated Chrome browser.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => {
      const transcript = event.results[event.resultIndex]?.[0]?.transcript || '';
      if (transcript) { setInput(current => current ? current + ' ' + transcript : transcript); }
    };
    recognition.onerror = () => { setVoiceError('Microphone recognition stopped. Check browser microphone permission.'); setListening(false); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); }
    catch { setVoiceError('Could not start voice input. Try again.'); setListening(false); }
  };

  const exportChat = () => {
    const content = messages.map(item => `${item.role === 'user' ? 'You' : 'JARVIS'}: ${item.content}`).join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'jarvis-conversation.txt'; anchor.click();
    URL.revokeObjectURL(url);
  };

  const clearChat = () => {
    if (!window.confirm('Clear the saved conversation from this browser?')) return;
    setMessages([]);
    window.speechSynthesis?.cancel();
  };

  return <section className="mx-auto flex min-h-[calc(100vh-150px)] max-w-[940px] flex-col">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8c98a9]">Your personal AI workspace</p><h2 className="mt-2 font-['Manrope'] text-2xl font-bold tracking-[-0.05em] text-[#1b2b43] md:text-3xl">How can I help today?</h2></div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setMemoryOpen(value => !value)} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${memoryOpen ? 'border-[#c8d6e6] bg-[#edf3f9] text-[#345779]' : 'border-[#e4e9ef] bg-white text-[#66768b]'}`}><Brain size={15}/> Memory</button>
        <button onClick={() => setVoiceOutput(value => { if (value) window.speechSynthesis?.cancel(); return !value; })} className="inline-flex items-center gap-2 rounded-xl border border-[#e4e9ef] bg-white px-3 py-2 text-xs font-semibold text-[#66768b]">{voiceOutput ? <Volume2 size={15}/> : <VolumeX size={15}/>} Voice {voiceOutput ? 'on' : 'off'}</button>
        <button onClick={exportChat} disabled={!messages.length} title="Export conversation" className="rounded-xl border border-[#e4e9ef] bg-white p-2 text-[#66768b] disabled:opacity-40"><ArrowDownToLine size={16}/></button>
        <button onClick={clearChat} disabled={!messages.length} title="Clear conversation" className="rounded-xl border border-[#e4e9ef] bg-white p-2 text-[#66768b] disabled:opacity-40"><Trash2 size={16}/></button>
      </div>
    </div>

    {memoryOpen && <div className="mb-4 rounded-2xl border border-[#e3eaf1] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#34465e]"><Brain size={16}/> Personal memory</div>
      <p className="mt-1 text-xs leading-5 text-[#8995a5]">Add details you want JARVIS to consider in future chats. These notes stay in this browser and are sent with your chat requests. Do not store passwords or sensitive information.</p>
      <textarea value={memory} onChange={event => setMemory(event.target.value.slice(0, 2000))} rows={3} placeholder="Example: I prefer concise Hinglish explanations…" className="mt-3 w-full rounded-xl border border-[#e4e9ef] bg-[#fbfcfd] p-3 text-sm leading-6 outline-none focus:border-[#a9bdd2]"/>
      <div className="mt-1 text-right text-[10px] text-[#9aa4b2]">{memory.length}/2000 · saved automatically on this device</div>
    </div>}

    <div className="mb-3 flex items-center gap-2 text-[11px] text-[#8c98a9]"><Globe2 size={13} className="text-[#6a8caa]"/> Web research enabled when available <span className="ml-auto">{messages.length} messages saved locally</span></div>
    <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto pb-5">
      {messages.length === 0 ? <div className="rounded-[26px] border border-[#e7ebf0] bg-white px-6 py-12 text-center shadow-[0_12px_40px_rgba(31,48,73,0.04)] md:px-12">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#edf2f8] text-[#385b82]"><Sparkles size={25}/></div>
        <h3 className="mt-5 font-['Manrope'] text-xl font-bold tracking-[-0.04em]">A clear answer starts with a good question.</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8490a1]">Ask a question, request research, or use the microphone to speak.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">{suggestions.map(item => <button key={item} onClick={() => void send(item)} className="rounded-full border border-[#e4e9ef] bg-[#fbfcfd] px-4 py-2.5 text-xs font-medium text-[#53647b] hover:bg-[#f2f6fa]">{item}</button>)}</div>
      </div> : messages.map(message => <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[90%] rounded-2xl px-4 py-3.5 md:px-5 ${message.role === 'user' ? 'rounded-br-md bg-[#203a5d] text-white' : 'rounded-bl-md border border-[#e7ebf0] bg-white text-[#34445b] shadow-[0_5px_20px_rgba(31,48,73,0.035)]'}`}>
          <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
          {!!message.sources?.length && <div className="mt-4 border-t border-[#edf0f3] pt-3"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9aa4b2]">Sources</p><div className="flex flex-wrap gap-2">{message.sources.map((source, index) => source.uri ? <a key={source.uri + index} href={source.uri} target="_blank" rel="noreferrer" className="max-w-full truncate rounded-lg border border-[#e6ebf1] bg-[#f8fafc] px-2.5 py-1.5 text-[11px] font-medium text-[#476887]">{source.title || 'Open source'} ↗</a> : null)}</div></div>}
        </div>
      </div>)}
      {busy && <div className="flex items-center gap-2 px-2 text-xs font-medium text-[#8c98a9]"><LoaderCircle size={15} className="animate-spin text-[#587b9f]"/> JARVIS is thinking…</div>}
    </div>
    {voiceError && <p role="status" className="mb-2 rounded-xl border border-[#f0d9d5] bg-[#fff8f6] px-3 py-2 text-xs text-[#a14e42]">{voiceError}</p>}
    <div className="sticky bottom-3 rounded-[22px] border border-[#dfe5ec] bg-white p-2 shadow-[0_14px_42px_rgba(31,48,73,0.09)]">
      <textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} rows={2} placeholder="Ask JARVIS anything…" className="max-h-36 min-h-[58px] w-full resize-y bg-transparent px-3 py-2 text-sm leading-6 text-[#24344b] outline-none placeholder:text-[#a5aebb]"/>
      <div className="flex items-center justify-between px-2 pb-1"><span className="text-[10px] text-[#a0a9b6]">Enter to send · Shift + Enter for new line</span><div className="flex gap-2">
        <button type="button" onClick={toggleMic} disabled={busy} title={listening ? 'Stop listening' : 'Speak to JARVIS'} className={`grid h-10 w-10 place-items-center rounded-xl border ${listening ? 'border-[#e7c7c2] bg-[#fff3f0] text-[#b65b4f]' : 'border-[#e4e9ef] bg-white text-[#58718e]'} disabled:opacity-40`}>{listening ? <MicOff size={17}/> : <Mic size={17}/>}</button>
        <button type="button" onClick={() => void send()} disabled={!input.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-[#203a5d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2c4c75] disabled:cursor-not-allowed disabled:opacity-40">Send <ArrowUp size={15}/></button>
      </div></div>
    </div>
    <p className="mt-2 flex items-center justify-center gap-1 text-[10px] text-[#a0a9b6]"><AudioLines size={11}/> Voice recognition depends on browser support and permission. Voice output uses available device voices.</p>
  </section>;
};

export default ChatView;
