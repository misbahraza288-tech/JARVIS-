import React from 'react';
import { Activity, ArrowUpRight, Cpu, Image as ImageIcon, MessageSquare, Radio } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

const navigation = [
  { id: AppView.INTELLIGENCE, label: 'Intelligence', detail: 'Research and ask', icon: MessageSquare },
  { id: AppView.VISION, label: 'Vision studio', detail: 'Create visual media', icon: ImageIcon },
  { id: AppView.PRESENCE, label: 'Presence live', detail: 'Camera and mic check', icon: Radio },
];

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const active = navigation.find(item => item.id === activeView);

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#172033] md:flex">
      <aside className="border-b border-[#e8ebf0] bg-white md:sticky md:top-0 md:flex md:h-screen md:w-[260px] md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-5 py-5 md:px-7 md:py-8">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#172b4d] text-white shadow-sm"><Cpu size={20} strokeWidth={1.8} /></div>
          <div>
            <p className="text-[17px] font-semibold tracking-[-0.04em]">JARVIS</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8993a4]">Personal AI workspace</p>
          </div>
        </div>
        <div className="px-5 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9aa3b2] md:px-7">Workspace</div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 md:flex-col md:px-4">
          {navigation.map(item => {
            const Icon = item.icon;
            const selected = activeView === item.id;
            return <button key={item.id} type="button" onClick={() => onViewChange(item.id)} aria-current={selected ? 'page' : undefined} className={`flex min-w-max items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors md:w-full ${selected ? 'bg-[#edf2f8] text-[#19375e]' : 'text-[#778195] hover:bg-[#f5f7fa] hover:text-[#26364f]'}`}>
              <span className={`grid h-9 w-9 place-items-center rounded-lg ${selected ? 'bg-white shadow-sm' : 'bg-[#f6f7f9]'}`}><Icon size={18} strokeWidth={1.8} /></span>
              <span className="hidden md:block"><span className="block text-[13px] font-semibold">{item.label}</span><span className="mt-0.5 block text-[11px] text-[#9aa3b2]">{item.detail}</span></span>
            </button>;
          })}
        </nav>
        <div className="mt-auto hidden border-t border-[#edf0f3] px-7 py-5 md:block">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#8791a1]"><span className="h-2 w-2 rounded-full bg-[#58a887]" /> Workspace ready</div>
          <a className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#536985] hover:text-[#172b4d]" href="https://github.com/misbahraza288-tech/JARVIS-" target="_blank" rel="noreferrer">View source <ArrowUpRight size={13} /></a>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#e9edf2] bg-white/90 px-5 backdrop-blur-xl md:px-9">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#9aa3b2]">JARVIS workspace</p><h1 className="mt-0.5 text-sm font-semibold tracking-[-0.02em] text-[#27364d]">{active?.label ?? 'Workspace'}</h1></div>
          <div className="flex items-center gap-2 rounded-full border border-[#e8edf2] bg-[#fafbfd] px-3 py-1.5 text-[11px] font-medium text-[#7e899a]"><Activity size={13} className="text-[#5a9a7e}" /> Personal workspace</div>
        </header>
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-9 md:py-9">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
