import React, { useEffect, useState } from 'react';
import { Calculator, Clock3, ExternalLink, Globe2, RotateCcw } from 'lucide-react';

function calculate(source: string): number {
  const tokens = source.match(/\s*(?:\d+(?:\.\d*)?|\.\d+|[()+\-*/%^])\s*/g)?.map(token => token.trim()) || [];
  if (!tokens.length || tokens.join('').replace(/\s/g, '') !== source.replace(/\s/g, '')) throw new Error('Use numbers and + − × ÷ ^ ( ) only.');
  let index = 0;
  const peek = () => tokens[index];
  const take = () => tokens[index++];
  const primary = (): number => {
    if (peek() === '(') {
      take();
      const value = expression();
      if (take() !== ')') throw new Error('Missing closing bracket.');
      return value;
    }
    const token = take();
    const value = Number(token);
    if (!token || !Number.isFinite(value)) throw new Error('Enter a valid expression.');
    return value;
  };
  const unary = (): number => {
    if (peek() === '+') { take(); return unary(); }
    if (peek() === '-') { take(); return -unary(); }
    return primary();
  };
  const power = (): number => {
    const left = unary();
    if (peek() === '^') { take(); return left ** power(); }
    return left;
  };
  const term = (): number => {
    let value = power();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const operator = take();
      const right = power();
      if ((operator === '/' || operator === '%') && right === 0) throw new Error('Cannot divide by zero.');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    return value;
  };
  const expression = (): number => {
    let value = term();
    while (peek() === '+' || peek() === '-') {
      const operator = take();
      const right = term();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  };
  const result = expression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Check the expression.');
  return result;
}

const shortcuts = [
  { label: 'Google', detail: 'Search the web', url: 'https://www.google.com', icon: Globe2 },
  { label: 'YouTube', detail: 'Find videos and tutorials', url: 'https://www.youtube.com', icon: ExternalLink },
  { label: 'GitHub', detail: 'Your code workspace', url: 'https://github.com', icon: ExternalLink },
  { label: 'Google Drive', detail: 'Your cloud files', url: 'https://drive.google.com', icon: ExternalLink },
];

const ToolsHub: React.FC = () => {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const runCalculation = () => {
    try {
      const value = calculate(expression);
      setResult(new Intl.NumberFormat('en-IN', { maximumFractionDigits: 10 }).format(value));
      setError('');
    } catch (cause) {
      setResult('');
      setError(cause instanceof Error ? cause.message : 'Could not calculate.');
    }
  };

  return <section className="space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8c98a9]">Small utilities, ready when you need them</p><h2 className="mt-2 font-['Manrope'] text-2xl font-bold tracking-[-0.05em] text-[#1b2b43] md:text-3xl">Tools & utilities</h2><p className="mt-2 text-sm leading-6 text-[#8490a1]">A few fast tools built into your JARVIS workspace.</p></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-[24px] border border-[#e5eaf0] bg-white p-5 shadow-[0_10px_32px_rgba(31,48,73,0.04)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#34465e]"><Calculator size={18} className="text-[#6485a5]"/> Calculator</div>
        <p className="mt-1 text-xs text-[#8b97a6]">Supports brackets, decimals, + − × ÷, remainder and powers.</p>
        <input value={expression} onChange={event => { setExpression(event.target.value); setError(''); }} onKeyDown={event => { if (event.key === 'Enter') runCalculation(); }} placeholder="Example: (125 + 75) * 4" className="mt-5 w-full rounded-xl border border-[#e4e9ef] bg-[#fbfcfd] px-4 py-3 text-sm outline-none focus:border-[#a9bdd2]"/>
        {result && <div className="mt-3 rounded-xl bg-[#f1f5f9] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-[#8b97a6]">Result</p><p className="mt-1 break-all text-2xl font-bold text-[#263e5c]">{result}</p></div>}
        {error && <p role="alert" className="mt-3 text-xs text-[#b45e52]">{error}</p>}
        <div className="mt-4 flex gap-2"><button onClick={runCalculation} disabled={!expression.trim()} className="rounded-xl bg-[#203a5d] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40">Calculate</button><button onClick={() => { setExpression(''); setResult(''); setError(''); }} className="inline-flex items-center gap-2 rounded-xl border border-[#e4e9ef] px-4 py-2.5 text-xs font-semibold text-[#64748a]"><RotateCcw size={13}/> Clear</button></div>
      </div>
      <div className="rounded-[24px] border border-[#e5eaf0] bg-white p-5 shadow-[0_10px_32px_rgba(31,48,73,0.04)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#34465e]"><Clock3 size={18} className="text-[#6485a5]"/> Local clock</div>
        <p className="mt-1 text-xs text-[#8b97a6]">Time and date from this device.</p>
        <p className="mt-7 font-['Manrope'] text-4xl font-bold tracking-[-0.06em] text-[#203a5d] tabular-nums">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
        <p className="mt-2 text-sm text-[#718096]">{now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <div className="mt-5 rounded-xl bg-[#f7f9fb] px-3 py-3 text-xs text-[#8995a5]">Uses your device's current timezone. No location permission needed.</div>
      </div>
    </div>
    <div className="rounded-[24px] border border-[#e5eaf0] bg-white p-5 shadow-[0_10px_32px_rgba(31,48,73,0.04)]">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#34465e]"><Globe2 size={18} className="text-[#6485a5]"/> Quick websites</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {shortcuts.map(item => { const Icon = item.icon; return <a key={item.label} href={item.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-[#e9edf2] bg-[#fbfcfd] px-4 py-3 transition hover:border-[#cbd7e4] hover:bg-[#f4f7fa]"><span className="flex items-center gap-3"><Icon size={17} className="text-[#6683a2]"/><span><span className="block text-xs font-semibold text-[#42536b]">{item.label}</span><span className="mt-0.5 block text-[10px] text-[#99a3b0]">{item.detail}</span></span></span><ExternalLink size={14} className="text-[#a0a9b6]"/></a>; })}
      </div>
    </div>
  </section>;
};

export default ToolsHub;
