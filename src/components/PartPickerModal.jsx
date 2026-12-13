import React, { useMemo, useState, useEffect } from 'react';
import {
  X,
  Search,
  Check,
  Sparkles,
  ImagePlus,
  ShieldCheck,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  HardDrive
} from 'lucide-react';
import HardwareArtwork from './HardwareArtwork';
import {
  AVAILABILITY_META,
  formatPriceInr,
  normalizeAvailability
} from '../data/componentsCatalog';

const PAGE_SIZE = 40;

const AVAILABILITY_TABS = [
  { key: 'all', label: 'All' },
  { key: 'in_stock', label: 'In Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
  { key: 'discontinued', label: 'Discontinued' },
  { key: 'na', label: 'N/A' }
];

const DRIVE_TYPE_TABS = [
  { key: 'all', label: 'All Drives' },
  { key: 'ssd', label: 'SSD / NVMe' },
  { key: 'hdd', label: 'HDD (Hard Drive)' }
];

function classifyDriveType(item) {
  const hay = `${item?.name || ''} ${item?.specs || ''}`.toLowerCase();
  if (/\b(nvme|m\.2|ssd|solid state|pcie|gen3|gen4|gen5|sn850|sn770|990 pro|980 pro|970 evo|9100 pro|870 evo|t705|p3 plus|kc3000|mp700|mp600)\b/.test(hay)) {
    return 'ssd';
  }
  if (/\b(hdd|rpm|7200|5400|5900|10000|hard drive|3\.5"|3\.5-inch|barracuda|ironwolf|skyhawk|exos|ultrastar|caviar|p300|x300|n300|wd red|wd purple|wd gold)\b/.test(hay)) {
    return 'hdd';
  }
  return 'other';
}

export default function PartPickerModal({
  isOpen,
  onClose,
  slot,
  initialQuery = '',
  items = [],
  currentBuild,
  selectedPart,
  onSelect,
  onOpenPhotoOverride,
  onAddCustomPart,
  photoOverrides
}) {
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [driveTypeFilter, setDriveTypeFilter] = useState('all');
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [customSpecs, setCustomSpecs] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customStatus, setCustomStatus] = useState('na');

  const isStorageSlot = slot?.catalogKey === 'storage' || slot?.key === 'storage' || slot?.key === 'storageSecondary';

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery || '');
      setBrandFilter('ALL');
      setAvailabilityFilter('all');
      setDriveTypeFilter(initialQuery ? 'all' : slot?.defaultDriveType || 'all');
      setOnlyCompatible(false);
      setSortBy('featured');
      setPage(1);
      setShowCustomForm(false);
    }
  }, [isOpen, slot?.key, slot?.defaultDriveType, initialQuery]);

  useEffect(() => {
    setPage(1);
  }, [query, brandFilter, availabilityFilter, driveTypeFilter, onlyCompatible, sortBy]);

  const brands = useMemo(() => {
    const set = new Set(items.map((it) => it.brand).filter(Boolean));
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const statusCounts = useMemo(() => {
    const counts = { all: items.length, in_stock: 0, out_of_stock: 0, discontinued: 0, na: 0 };
    for (const it of items) {
      const st = normalizeAvailability(it);
      if (counts[st] !== undefined) counts[st] += 1;
    }
    return counts;
  }, [items]);

  const driveCounts = useMemo(() => {
    if (!isStorageSlot) return { all: 0, ssd: 0, hdd: 0 };
    const counts = { all: items.length, ssd: 0, hdd: 0 };
    for (const it of items) {
      const t = classifyDriveType(it);
      if (t === 'ssd') counts.ssd += 1;
      else if (t === 'hdd') counts.hdd += 1;
    }
    return counts;
  }, [items, isStorageSlot]);

  const checkCompatibility = (item) => {
    if (!slot) return true;
    const cpu = currentBuild?.cpu;
    const mb = currentBuild?.motherboard;
    const gpu = currentBuild?.gpu;
    const pcCase = currentBuild?.case;

    if (slot.key === 'motherboard' && cpu?.socket && item.socket) {
      return cpu.socket.toUpperCase() === item.socket.toUpperCase();
    }
    if (slot.key === 'cpu' && mb?.socket && item.socket) {
      return mb.socket.toUpperCase() === item.socket.toUpperCase();
    }
    if (slot.key === 'ram' && mb?.ramType && item.ramType) {
      return mb.ramType.toUpperCase() === item.ramType.toUpperCase();
    }
    if (slot.key === 'gpu' && pcCase?.maxGpuLengthMm && item.lengthMm) {
      return item.lengthMm <= pcCase.maxGpuLengthMm;
    }
    if (slot.key === 'case' && gpu?.lengthMm && item.maxGpuLengthMm) {
      return gpu.lengthMm <= item.maxGpuLengthMm;
    }
    return true;
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items.filter((item) => {
      if (brandFilter !== 'ALL' && item.brand !== brandFilter) return false;
      const st = normalizeAvailability(item);
      if (availabilityFilter !== 'all' && st !== availabilityFilter) return false;
      if (isStorageSlot && driveTypeFilter !== 'all') {
        if (classifyDriveType(item) !== driveTypeFilter) return false;
      }
      if (onlyCompatible && !checkCompatibility(item)) return false;
      if (q) {
        const hay = `${item.name} ${item.brand || ''} ${item.specs || ''} ${item.socket || ''} ${item.ramType || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => {
        const pa = typeof a.priceInr === 'number' && a.priceInr > 0 ? a.priceInr : Number.MAX_SAFE_INTEGER;
        const pb = typeof b.priceInr === 'number' && b.priceInr > 0 ? b.priceInr : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => {
        const pa = typeof a.priceInr === 'number' && a.priceInr > 0 ? a.priceInr : -1;
        const pb = typeof b.priceInr === 'number' && b.priceInr > 0 ? b.priceInr : -1;
        return pb - pa;
      });
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0));
    }

    return list;
  }, [items, query, brandFilter, availabilityFilter, driveTypeFilter, isStorageSlot, onlyCompatible, sortBy, currentBuild, slot]);

  if (!isOpen || !slot) return null;

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCreateCustom = (e) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const numericPrice = Number(customPrice);
    const targetCatalogKey = slot.catalogKey || slot.key;
    const newPart = {
      id: `custom-${targetCatalogKey}-${Date.now()}`,
      category: targetCatalogKey,
      name: trimmed,
      brand: customBrand.trim() || 'Custom',
      specs: customSpecs.trim() || 'Custom / User-Added Hardware Entry',
      priceInr: Number.isFinite(numericPrice) && numericPrice > 0 ? Math.round(numericPrice) : null,
      availability: customStatus,
      tdp: targetCatalogKey === 'gpu' ? 220 : targetCatalogKey === 'cpu' ? 95 : 10,
      isCustom: true
    };
    onAddCustomPart?.(targetCatalogKey, newPart);
    onSelect(slot.key, newPart);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-slate-950/80 backdrop-blur-md">
      <div className="cc-modal w-full sm:max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:rounded-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-rose-200/15 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-xl font-black text-white tracking-tight truncate">
                Select {slot.label}
              </h2>
              <span className="cc-pill text-[11px] font-bold px-2 py-0.5 rounded-full text-rose-200 shrink-0">
                {items.length.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-rose-200/70 mt-0.5 truncate">
              {isStorageSlot
                ? 'Choose SSD / NVMe or HDD — switch drive type anytime below.'
                : 'Every generation — In Stock, Out of Stock, Discontinued & N/A.'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close part picker"
            className="cc-btn-ghost p-2 rounded-xl text-rose-200 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SSD / HDD Quick Filter Row (Storage slots only) */}
        {isStorageSlot && (
          <div className="px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-rose-200/10 bg-slate-950/50 shrink-0">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5 shrink-0 mr-1">
              <HardDrive className="w-3.5 h-3.5 text-rose-400" />
              Drive Type:
            </span>
            {DRIVE_TYPE_TABS.map((tab) => {
              const active = driveTypeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setDriveTypeFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                    active ? 'cc-btn-primary text-white' : 'cc-btn-ghost text-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded-md bg-black/35 text-rose-100">
                    {(driveCounts[tab.key] ?? 0).toLocaleString('en-IN')}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Horizontally Scrollable Availability Tabs */}
        <div className="px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-rose-200/10 bg-rose-950/20 shrink-0">
          {AVAILABILITY_TABS.map((tab) => {
            const active = availabilityFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setAvailabilityFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                  active ? 'cc-btn-ice text-white' : 'cc-btn-ghost text-rose-100/75 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded-md bg-slate-950/45 text-rose-200">
                  {statusCounts[tab.key] ?? 0}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => {
              setCustomName(query);
              setShowCustomForm((v) => !v);
            }}
            className="ml-auto cc-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-200 hover:text-white flex items-center gap-1.5 shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5 text-rose-300" />
            <span>Add Custom Part</span>
          </button>
        </div>

        {/* Custom Part Quick-Add Bar */}
        {showCustomForm && (
          <form
            onSubmit={handleCreateCustom}
            className="px-4 sm:px-6 py-3.5 border-b border-rose-200/15 bg-rose-900/20 grid grid-cols-2 sm:grid-cols-12 gap-2 items-end shrink-0"
          >
            <div className="col-span-2 sm:col-span-4">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-rose-200/80 mb-1">
                Model Name *
              </label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={`e.g. Custom ${slot.shortLabel} Model`}
                className="cc-input w-full px-3 py-2 rounded-xl text-xs text-white"
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-rose-200/80 mb-1">
                Brand
              </label>
              <input
                type="text"
                value={customBrand}
                onChange={(e) => setCustomBrand(e.target.value)}
                placeholder="Seagate / Samsung"
                className="cc-input w-full px-3 py-2 rounded-xl text-xs text-white"
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-rose-200/80 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder="N/A"
                className="cc-input w-full px-3 py-2 rounded-xl text-xs text-white"
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-rose-200/80 mb-1">
                Status
              </label>
              <select
                value={customStatus}
                onChange={(e) => setCustomStatus(e.target.value)}
                className="cc-input w-full px-2.5 py-2 rounded-xl text-xs text-white"
              >
                <option value="na">N/A</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="discontinued">Discontinued</option>
                <option value="in_stock">In Stock</option>
              </select>
            </div>
            <div className="col-span-1 sm:col-span-2">
              <button
                type="submit"
                className="cc-btn-primary w-full py-2 rounded-xl text-xs font-bold text-white"
              >
                Save &amp; Select
              </button>
            </div>
          </form>
        )}

        {/* Search & Secondary Filters */}
        <div className="px-4 sm:px-6 py-3 border-b border-rose-200/10 space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center gap-2 shrink-0">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-rose-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${slot.label.toLowerCase()} by model, capacity, brand...`}
              className="cc-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder:text-rose-200/45"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="cc-input px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-100"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === 'ALL' ? 'All Brands' : b}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="cc-input px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-100"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <label className="col-span-2 sm:col-span-1 cc-pill px-3 py-2 rounded-xl flex items-center justify-center sm:justify-start gap-2 text-xs font-semibold text-rose-100 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyCompatible}
                onChange={(e) => setOnlyCompatible(e.target.checked)}
                className="accent-rose-400 rounded"
              />
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Compatible Only</span>
            </label>
          </div>
        </div>

        {/* Scrollable Parts List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-3.5 space-y-2.5">
          {pageItems.length === 0 ? (
            <div className="cc-card rounded-2xl p-6 sm:p-8 text-center">
              <SlidersHorizontal className="w-8 h-8 text-rose-300/60 mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-white">No matching components found</p>
              <p className="text-xs text-rose-200/65 mt-1 mb-4">
                Try switching Drive Type to &ldquo;All Drives&rdquo;, clear filters, or add a custom entry.
              </p>
              <button
                onClick={() => {
                  setCustomName(query);
                  setShowCustomForm(true);
                }}
                className="cc-btn-ice px-4 py-2.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Custom / N/A Part</span>
              </button>
            </div>
          ) : (
            pageItems.map((item) => {
              const isSelected = selectedPart?.id === item.id;
              const isCompat = checkCompatibility(item);
              const status = normalizeAvailability(item);
              const statusMeta = AVAILABILITY_META[status] || AVAILABILITY_META.na;
              const driveBadge = isStorageSlot ? classifyDriveType(item) : null;

              return (
                <div
                  key={item.id}
                  className={`cc-card cc-card-hover rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected ? 'ring-2 ring-rose-400/75 border-rose-300/60' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HardwareArtwork
                      item={item}
                      category={slot.catalogKey || slot.key}
                      overrides={photoOverrides}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-white leading-snug">
                          {item.name}
                        </span>
                        {driveBadge === 'ssd' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/35">
                            SSD
                          </span>
                        )}
                        {driveBadge === 'hdd' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/35">
                            HDD
                          </span>
                        )}
                        {item.isNewRelease && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/35">
                            <Sparkles className="w-2.5 h-2.5" />
                            NEW
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.short}
                        </span>
                        {!isCompat && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/35">
                            Check Compatibility
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-rose-200/70 mt-1 truncate">
                        <span className="font-semibold text-rose-100/90">{item.brand}</span>
                        {item.releaseYear ? ` • ${item.releaseYear}` : ''}
                        {item.specs ? ` • ${item.specs}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t border-white/5 sm:border-0 shrink-0">
                    <div className="text-left sm:text-right mr-1">
                      <div
                        className={`text-sm sm:text-base font-black font-mono-tech ${
                          typeof item.priceInr === 'number' && item.priceInr > 0
                            ? 'text-white'
                            : 'text-rose-300/70'
                        }`}
                      >
                        {formatPriceInr(item.priceInr)}
                      </div>
                      {item.tdp > 0 && (
                        <div className="text-[10px] text-rose-200/60 font-mono-tech">
                          {item.tdp}W TDP
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenPhotoOverride(item)}
                        title="Attach custom photo URL"
                        aria-label="Attach custom photo URL"
                        className="cc-btn-ghost p-2.5 rounded-xl text-rose-200/75 hover:text-white"
                      >
                        <ImagePlus className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          onSelect(slot.key, item);
                          onClose();
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          isSelected ? 'cc-btn-ice text-white' : 'cc-btn-primary text-white'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Selected</span>
                          </>
                        ) : (
                          <span>Select</span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-rose-200/15 bg-slate-950/60 flex items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] sm:text-xs text-rose-200/75">
            <span className="font-bold text-white">
              {filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredItems.length)}
            </span>{' '}
            of{' '}
            <span className="font-bold text-white">
              {filteredItems.length.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cc-btn-ghost px-3 py-2 rounded-xl text-xs font-semibold text-rose-100 disabled:opacity-35 flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <span className="text-xs font-mono-tech text-rose-200 px-1.5">
              {safePage}/{totalPages}
            </span>
            <button
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cc-btn-ghost px-3 py-2 rounded-xl text-xs font-semibold text-rose-100 disabled:opacity-35 flex items-center gap-1"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
