import React from 'react';
import { Bird, Cpu, Wind, FolderHeart, RotateCcw } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, savedCount, onOpenSaved, onClearBuild }) {
  return (
    <header className="sticky top-0 z-40 cc-nav">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setActiveTab('builder')}
            className="flex items-center gap-2.5 group text-left min-w-0"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl cc-btn-primary flex items-center justify-center shrink-0">
              <Bird className="w-5 h-5 text-white" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm sm:text-base font-black tracking-[0.08em] text-white truncate">
                CRIMSON CROW
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-400 truncate">
                REHEARSE BEFORE YOU BUY
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={onOpenSaved}
              className="cc-btn-ghost px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-200 flex items-center gap-1.5 min-h-[40px]"
              aria-label={`Saved builds: ${savedCount}`}
            >
              <FolderHeart className="w-4 h-4 text-rose-300" />
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-rose-500/15 text-rose-200 border border-rose-400/20">
                {savedCount}
              </span>
            </button>
            <button
              onClick={onClearBuild}
              title="Clear all parts"
              aria-label="Clear all parts"
              className="cc-btn-ghost p-2 rounded-lg text-slate-300 hover:text-rose-300 min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Main navigation"
          className="grid grid-cols-2 md:flex items-center gap-1 p-1 rounded-xl cc-pill w-full md:w-auto"
        >
          <button
            onClick={() => setActiveTab('builder')}
            aria-current={activeTab === 'builder' ? 'page' : undefined}
            className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'builder'
                ? 'cc-btn-primary text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span>PC Builder</span>
          </button>
          <button
            onClick={() => setActiveTab('visualizer')}
            aria-current={activeTab === 'visualizer' ? 'page' : undefined}
            className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'visualizer'
                ? 'cc-btn-ice text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Wind className="w-4 h-4 shrink-0" />
            <span>2D Build View</span>
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={onOpenSaved}
            className="cc-btn-ghost px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 flex items-center gap-1.5"
            aria-label={`Saved builds: ${savedCount}`}
          >
            <FolderHeart className="w-4 h-4 text-rose-300" />
            <span>Saved Builds</span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-rose-500/15 text-rose-200 border border-rose-400/20">
              {savedCount}
            </span>
          </button>
          <button
            onClick={onClearBuild}
            title="Clear all parts"
            aria-label="Clear all parts"
            className="cc-btn-ghost p-2 rounded-lg text-slate-300 hover:text-rose-300"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
