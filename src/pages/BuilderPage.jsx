import React, { useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Download,
  BookmarkPlus,
  Wind,
  Zap,
  Sparkles,
  Wifi,
  Search,
  Eye,
  ShieldCheck,
  ArrowDown
} from 'lucide-react';
import HardwareArtwork from '../components/HardwareArtwork';
import {
  AVAILABILITY_META,
  COMPONENT_SLOTS,
  formatPriceInr,
  normalizeAvailability
} from '../data/componentsCatalog';

export default function BuilderPage({
  build,
  catalog,
  catalogMeta,
  buildName,
  setBuildName,
  onOpenPicker,
  onQuickSelectPart,
  onRemovePart,
  issues,
  totalWatts,
  totalInr,
  unpricedCount,
  onSaveBuild,
  onExportPdf,
  onOpenVisualizer,
  photoOverrides
}) {
  const [globalQuery, setGlobalQuery] = useState('');
  const selectedCount = COMPONENT_SLOTS.filter((s) => Boolean(build[s.key])).length;

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const matches = [];
    const seenCatalogKeys = new Set();

    for (const slot of COMPONENT_SLOTS) {
      const catKey = slot.catalogKey || slot.key;
      if (seenCatalogKeys.has(catKey)) continue;
      seenCatalogKeys.add(catKey);

      const list = catalog?.[catKey] || [];
      for (const item of list) {
        const hay = `${item.name} ${item.brand || ''} ${item.specs || ''} ${item.socket || ''} ${item.ramType || ''}`.toLowerCase();
        if (hay.includes(q)) {
          matches.push({ slot, catKey, item });
          if (matches.length >= 12) return matches;
        }
      }
    }
    return matches;
  }, [globalQuery, catalog]);

  const scrollToConfigurator = () => {
    document.getElementById('build-configurator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6">
      {/* Intro Hero Banner with PC Build Showcase */}
      <section className="cc-panel rounded-3xl overflow-hidden border border-rose-400/20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center p-5 sm:p-7">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 cc-pill px-3 py-1 rounded-full text-[11px] font-bold text-rose-200">
              <Eye className="w-3.5 h-3.5 text-rose-400" />
              <span>PRE-PURCHASE PC BUILD REHEARSAL STUDIO</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Rehearse what you&apos;re buying.{' '}
              <span className="text-rose-400">Preview the final PC</span> before you spend.
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Crimson Crow lets you test-assemble your dream PC from scratch—search every released
              generation of components, catch socket, RAM, PSU, or case clearance conflicts early,
              and preview your final build layout and airflow before ordering a single part.
            </p>

            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-rose-100/90">
              <span className="cc-pill px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Zero Auto-Selection — 100% Manual Control
              </span>
              <span className="cc-pill px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                {(catalogMeta?.totalModels || 0).toLocaleString('en-IN')}+ Market Models Loaded
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                onClick={scrollToConfigurator}
                className="cc-btn-primary px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2"
              >
                <span>Start Searching Components</span>
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenVisualizer}
                className="cc-btn-ice px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2"
              >
                <Wind className="w-4 h-4" />
                <span>Preview Final 2D Build</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-rose-400/25 bg-gradient-to-br from-rose-950/35 via-[#0c0e13] to-[#090a0d] shadow-2xl">
              <img
                src="/hardware-media/hero-crimson-pc.png"
                alt="Custom Crimson Crow gaming PC build preview"
                className="w-full h-auto object-cover block"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 sm:p-4 flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-bold text-white">
                  Final Rig Rehearsal Preview
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/40 text-rose-100">
                  {selectedCount}/{COMPONENT_SLOTS.length} Parts Chosen
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Search Across All Categories */}
      <section id="build-configurator" className="cc-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-black text-white">
              Search Any Component in the Market
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Type any CPU, GPU, motherboard, RAM, SSD, HDD, case, or cooler to add it directly—or
              pick by slot below.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-rose-200/80">
            {catalogMeta?.liveSynced ? 'Full Open-DB Synced' : 'Multi-Gen Archive Active'}
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-rose-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder="Search e.g. RTX 5090, Ryzen 7 9800X3D, Barracuda 2TB, 990 PRO, B650, DDR5..."
            className="cc-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
          />
        </div>

        {globalQuery.trim().length >= 2 && (
          <div className="space-y-2 pt-1">
            {globalResults.length === 0 ? (
              <div className="cc-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-300">
                  No direct match for &ldquo;{globalQuery}&rdquo; in the loaded archive. Open any
                  category below and click <strong className="text-white">Add Custom Part</strong> to add it.
                </p>
                <button
                  onClick={() => onOpenPicker(COMPONENT_SLOTS[0], globalQuery)}
                  className="cc-btn-ice px-3.5 py-2 rounded-lg text-xs font-bold text-white shrink-0"
                >
                  Open Part Picker
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {globalResults.map(({ slot, catKey, item }) => (
                  <div
                    key={`${catKey}-${item.id}`}
                    className="cc-card rounded-xl p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        {catKey === 'storage' ? 'Storage (SSD / HDD)' : slot.shortLabel}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-white truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {item.brand} {item.specs ? `• ${item.specs}` : ''}
                      </p>
                    </div>
                    {catKey === 'storage' ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            onQuickSelectPart('storage', item);
                            setGlobalQuery('');
                          }}
                          className="cc-btn-primary px-2.5 py-2 rounded-lg text-[11px] font-bold text-white"
                        >
                          + Primary
                        </button>
                        <button
                          onClick={() => {
                            onQuickSelectPart('storageSecondary', item);
                            setGlobalQuery('');
                          }}
                          className="cc-btn-ice px-2.5 py-2 rounded-lg text-[11px] font-bold text-white"
                        >
                          + Secondary
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          onQuickSelectPart(slot.key, item);
                          setGlobalQuery('');
                        }}
                        className="cc-btn-primary px-3 py-2 rounded-lg text-xs font-bold text-white shrink-0"
                      >
                        Add
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Build Name & Action Bar */}
      <div className="cc-panel rounded-3xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 cc-pill px-3 py-1 rounded-full text-[11px] font-bold text-rose-200">
            <Sparkles className="w-3.5 h-3.5 text-rose-300" />
            <span>
              YOUR REHEARSAL BUILD • {selectedCount}/{COMPONENT_SLOTS.length} SELECTED
            </span>
          </div>
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            placeholder="Name your custom PC build..."
            aria-label="Build name"
            spellCheck={false}
            className="cc-build-name-input text-xl sm:text-3xl font-black tracking-tight focus:outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenVisualizer}
            className="cc-btn-ice px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2"
          >
            <Wind className="w-4 h-4" />
            <span>2D Build View</span>
          </button>
          <button
            onClick={onSaveBuild}
            className="cc-btn-ghost px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-rose-100 flex items-center justify-center gap-2"
          >
            <BookmarkPlus className="w-4 h-4 text-rose-300" />
            <span>Save Build</span>
          </button>
          <button
            onClick={onExportPdf}
            className="cc-btn-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Metric Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Estimated Build Cost</p>
            <p className="text-xl sm:text-2xl font-black text-white font-mono-tech mt-0.5">
              {totalInr > 0 ? formatPriceInr(totalInr) : '₹0'}
            </p>
            {unpricedCount > 0 && (
              <p className="text-[11px] text-rose-300/80 mt-0.5">
                + {unpricedCount} unpriced / N/A part{unpricedCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl cc-pill flex items-center justify-center text-rose-300 font-black">
            ₹
          </div>
        </div>

        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Estimated Power Draw</p>
            <p className="text-xl sm:text-2xl font-black text-white font-mono-tech mt-0.5">
              {totalWatts} W
            </p>
            <p className="text-[11px] text-rose-200/65 mt-0.5">
              {build.psu?.wattage
                ? `PSU: ${build.psu.wattage}W (${Math.round((totalWatts / build.psu.wattage) * 100)}% load)`
                : 'Select a PSU to check headroom'}
            </p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl cc-pill flex items-center justify-center text-amber-300">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="cc-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-rose-200/70">Compatibility Engine</p>
            <p
              className={`text-base sm:text-lg font-black mt-1 ${
                issues.length === 0 ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {selectedCount === 0
                ? 'Ready to Rehearse'
                : issues.length === 0
                  ? 'All Checks Passed'
                  : `${issues.length} Advisory Alert${issues.length > 1 ? 's' : ''}`}
            </p>
            <p className="text-[11px] text-rose-200/65 mt-0.5">
              Socket • DDR • GPU Fit • PSU • Wi-Fi
            </p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl cc-pill flex items-center justify-center">
            {issues.length === 0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-300" />
            )}
          </div>
        </div>
      </div>

      {/* Compatibility Warnings Banner */}
      {issues.length > 0 && (
        <div className="cc-panel rounded-2xl p-4 border-amber-400/35 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Compatibility &amp; Hardware Advisories
          </div>
          <ul className="space-y-1.5">
            {issues.map((issue, idx) => (
              <li key={idx} className="text-xs text-rose-100/90 flex items-start gap-2">
                <span
                  className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                    issue.level === 'error' ? 'bg-rose-400' : 'bg-amber-300'
                  }`}
                />
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Component Slots */}
      <div className="space-y-3">
        {COMPONENT_SLOTS.map((slot) => {
          const part = build[slot.key];
          const status = part ? normalizeAvailability(part) : null;
          const statusMeta = status ? AVAILABILITY_META[status] : null;
          const slotCount = catalog?.[slot.catalogKey || slot.key]?.length || 0;

          return (
            <div
              key={slot.key}
              className="cc-card cc-card-hover rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <HardwareArtwork
                  item={part}
                  category={slot.catalogKey || slot.key}
                  overrides={photoOverrides}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300/90">
                      {slot.label}
                    </span>
                    {slot.required && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-400/10 text-rose-200/80 border border-rose-300/20">
                        Core
                      </span>
                    )}
                    {statusMeta && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.short}
                      </span>
                    )}
                    {slot.key === 'motherboard' && part && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full cc-pill text-rose-200 inline-flex items-center gap-1">
                        <Wifi className="w-2.5 h-2.5" />
                        {part.hasWifi ? 'Built-in Wi-Fi' : 'Wired LAN'}
                      </span>
                    )}
                  </div>

                  {part ? (
                    <>
                      <h3 className="text-sm sm:text-base font-bold text-white mt-1 truncate">
                        {part.name}
                      </h3>
                      <p className="text-xs text-rose-200/70 truncate mt-0.5">
                        {part.brand} {part.specs ? `• ${part.specs}` : ''}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Tap to manually search {slotCount.toLocaleString('en-IN')} {slot.shortLabel} models
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t border-white/5 md:border-0 shrink-0">
                {part ? (
                  <div className="text-left md:text-right">
                    <div className="text-sm sm:text-base font-black font-mono-tech text-white">
                      {formatPriceInr(part.priceInr)}
                    </div>
                    {part.tdp > 0 && (
                      <div className="text-[11px] font-mono-tech text-rose-200/60">
                        {part.tdp}W TDP
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-500 md:hidden">Not selected</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenPicker(slot)}
                    className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
                      part ? 'cc-btn-ice text-white' : 'cc-btn-primary text-white'
                    }`}
                  >
                    {part ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Change</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Search {slot.shortLabel}</span>
                      </>
                    )}
                  </button>

                  {part && (
                    <button
                      onClick={() => onRemovePart(slot.key)}
                      title={`Remove ${slot.shortLabel}`}
                      aria-label={`Remove ${slot.shortLabel}`}
                      className="cc-btn-ghost p-2.5 rounded-xl text-rose-200/70 hover:text-rose-300 min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
