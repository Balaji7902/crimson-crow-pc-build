import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Fan,
  Gauge,
  Layers,
  Plus,
  Check,
  Thermometer,
  Wind,
  Zap
} from 'lucide-react';

const WORKLOADS = {
  quiet: { label: 'Quiet', factor: 0.62, rpm: 950, fanSpeed: '1.5s', gpuFanSpeed: '1.8s', airSpeed: '2.0s' },
  gaming: { label: 'Gaming', factor: 0.82, rpm: 1550, fanSpeed: '0.72s', gpuFanSpeed: '0.68s', airSpeed: '1.15s' },
  heavy: { label: 'Heavy load', factor: 1, rpm: 2250, fanSpeed: '0.36s', gpuFanSpeed: '0.34s', airSpeed: '0.7s' }
};

function FanUnit({ x, y, radius = 34, speed = '0.72s', ringColor = '#e0445e' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={radius + 4} fill="#15171c" stroke="#69707b" strokeWidth="2" />
      <circle r={radius - 2} fill="#0b0d11" stroke={ringColor} strokeOpacity="0.85" strokeWidth="2" />
      <g className="cc-fan-blades" style={{ '--fan-speed': speed }}>
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d={`M 0 -4 C 7 -${radius * 0.24} ${radius * 0.22} -${radius * 0.78} ${radius * 0.48} -${radius * 0.62} C ${radius * 0.5} -${radius * 0.16} ${radius * 0.2} 0 0 3 Z`}
            fill="#64707f"
            stroke="#cbd5e1"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <circle r="6" fill="#1f232b" stroke={ringColor} strokeWidth="1.6" />
    </g>
  );
}

function PartSummary({ label, part, fallback }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/8 py-2.5 last:border-0">
      <span className="text-xs font-semibold text-slate-400 shrink-0">{label}</span>
      <span className="text-xs text-right font-semibold text-slate-100 leading-5">
        {part?.name || fallback || 'Not selected'}
      </span>
    </div>
  );
}

export default function VisualizerPage({ build, totalWatts, onBackToBuilder }) {
  const [workload, setWorkload] = useState('gaming');
  const [showAirflow, setShowAirflow] = useState(true);
  const [topFansInstalled, setTopFansInstalled] = useState(false);
  const profile = WORKLOADS[workload];

  const gpuLength = build.gpu?.lengthMm || 320;
  const gpuWidth = Math.min(365, Math.max(270, Math.round((gpuLength / 400) * 365)));

  const estimates = useMemo(() => {
    const cpuTdp = Number(build.cpu?.tdp || 105);
    const gpuTdp = Number(build.gpu?.tdp || 250);
    const coolerBonus = build.cooler?.coolerType === 'AIO' ? 7 : build.cooler ? 3 : 0;
    const topFanCpuBonus = topFansInstalled ? 5 : 0;
    const topFanGpuBonus = topFansInstalled ? 3 : 0;
    const cpu = Math.round(35 + (cpuTdp / 170) * 28 * profile.factor - coolerBonus - topFanCpuBonus);
    const gpu = Math.round(33 + (gpuTdp / 575) * 35 * profile.factor - topFanGpuBonus);
    return { cpu: Math.max(28, cpu), gpu: Math.max(28, gpu) };
  }, [build, profile.factor, topFansInstalled]);

  const activeFanCount = 4 + (topFansInstalled ? 2 : 0);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <section className="cc-panel rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <button
            onClick={onBackToBuilder}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 hover:text-rose-200 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to PC Builder
          </button>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-rose-400 shrink-0" />
            <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white">
              2D PC Build &amp; Thermal Airflow View
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tracks cool intake air from the 3 front fans into your GPU &amp; CPU, then vents warm exhaust out the rear and optional top fans.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">Workload</span>
          {Object.entries(WORKLOADS).map(([key, option]) => (
            <button
              key={key}
              type="button"
              onClick={() => setWorkload(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                workload === key ? 'cc-btn-primary text-white' : 'cc-btn-ghost text-slate-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-8 cc-panel rounded-2xl p-3 sm:p-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <div>
              <p className="text-sm font-bold text-white">Live Airflow &amp; Component Layout</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {activeFanCount} case fans active ({topFansInstalled ? '3 Front + 1 Rear + 2 Top' : '3 Front + 1 Rear'})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTopFansInstalled((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                  topFansInstalled ? 'cc-btn-primary text-white' : 'cc-btn-ice text-white'
                }`}
              >
                {topFansInstalled ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>2 Top Fans Installed</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Install 2 Top Fans</span>
                  </>
                )}
              </button>

              <span className="text-[11px] font-semibold text-slate-300 cc-pill px-3 py-1.5 rounded-full">
                {build.case?.name || 'Standard ATX Case'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0a0c10] overflow-hidden">
            <svg
              viewBox="0 0 900 580"
              role="img"
              aria-label="2D side-view diagram of a PC build tracking cool intake air from 3 front fans through GPU fans and CPU out to warm exhaust fans"
              className="w-full h-auto block"
            >
              <defs>
                <marker id="cc-cool-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
                  <path d="M0 0 L6 3 L0 6 Z" fill="#38bdf8" />
                </marker>
                <marker id="cc-warm-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
                  <path d="M0 0 L6 3 L0 6 Z" fill="#f43f5e" />
                </marker>
                <linearGradient id="cc-gpu-heat-rise" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#fb923c" />
                  <stop offset="55%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#f43f5e" />
                </linearGradient>
                <linearGradient id="cc-case-metal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#343943" />
                  <stop offset="1" stopColor="#15181e" />
                </linearGradient>
              </defs>

              <rect width="900" height="580" fill="#0b0d11" />
              <path d="M0 530 H900" stroke="#22262e" strokeWidth="2" />

              {/* Case Exterior & Interior */}
              <rect x="82" y="52" width="736" height="476" rx="20" fill="url(#cc-case-metal)" stroke="#858b96" strokeWidth="3" />
              <rect x="104" y="74" width="692" height="432" rx="12" fill="#0c0f14" stroke="#424852" strokeWidth="2" />
              <rect x="118" y="88" width="664" height="404" rx="8" fill="#10141a" stroke="#292f38" />

              {/* Rear Exhaust Fan */}
              <FanUnit x={152} y={196} radius={40} speed={profile.fanSpeed} ringColor="#f43f5e" />

              {/* Top 2 Exhaust Fans (Optional Toggle) */}
              {topFansInstalled ? (
                <>
                  <FanUnit x={355} y={114} radius={29} speed={profile.fanSpeed} ringColor="#f43f5e" />
                  <FanUnit x={455} y={114} radius={29} speed={profile.fanSpeed} ringColor="#f43f5e" />
                  <text x="405" y="70" textAnchor="middle" fill="#fda4af" fontSize="9" fontWeight="800" letterSpacing="1">
                    TOP 2× EXHAUST ACTIVE
                  </text>
                </>
              ) : (
                <g opacity="0.55">
                  <rect x="320" y="94" width="70" height="32" rx="6" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
                  <rect x="420" y="94" width="70" height="32" rx="6" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
                  <text x="405" y="114" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700">
                    OPTIONAL TOP 2-FAN MOUNT
                  </text>
                </g>
              )}

              {/* Motherboard & CPU */}
              <rect x="226" y="152" width="370" height="282" rx="10" fill="#17202a" stroke="#68717e" strokeWidth="2" />
              <rect x="244" y="168" width="46" height="114" rx="5" fill="#232d38" stroke="#68717e" />
              <text x="267" y="226" textAnchor="middle" fill="#d6dbe2" fontSize="10" fontWeight="700" transform="rotate(-90 267 226)">I/O</text>

              <rect x="318" y="192" width="105" height="86" rx="7" fill="#252d38" stroke="#c34a60" strokeWidth="2" />
              <rect x="330" y="204" width="81" height="62" rx="4" fill="#11161d" stroke="#8e394b" />
              <text x="370" y="236" textAnchor="middle" fill="#f1d8de" fontSize="13" fontWeight="800">CPU</text>
              <text x="370" y="252" textAnchor="middle" fill="#9ca3af" fontSize="9">{build.cpu?.brand || 'PROCESSOR'}</text>

              {/* RAM Sticks */}
              {[445, 463, 481, 499].map((x, index) => (
                <g key={x}>
                  <rect x={x} y="185" width="11" height="130" rx="3" fill="#202934" stroke="#87909d" />
                  <rect x={x + 2} y="191" width="7" height="117" rx="2" fill={index % 2 === 0 ? '#b83d56' : '#747d8a'} />
                </g>
              ))}
              <text x="472" y="331" textAnchor="middle" fill="#aeb6c1" fontSize="9.5" fontWeight="700">MEMORY</text>

              {/* Primary M.2 SSD Slot */}
              <rect
                x="328"
                y="296"
                width="92"
                height="18"
                rx="3"
                fill={build.storage ? '#1d364d' : '#29323d'}
                stroke={build.storage ? '#38bdf8' : '#66707d'}
              />
              <text x="374" y="308" textAnchor="middle" fill={build.storage ? '#bae6fd' : '#94a3b8'} fontSize="8" fontWeight="700">
                {build.storage ? 'PRIMARY SSD' : 'M.2 SLOT 1'}
              </text>

              {/* Graphics Card with Spinning GPU Fans */}
              <rect x="254" y="356" width={gpuWidth} height="68" rx="8" fill="#252c35" stroke="#d34b63" strokeWidth="2" />
              <rect x="266" y="366" width={gpuWidth - 24} height="46" rx="5" fill="#171c23" stroke="#626c78" />
              {[0, 1, 2].map((n) => {
                const cx = 304 + n * 82;
                if (cx > 254 + gpuWidth - 26) return null;
                return (
                  <g key={n} transform={`translate(${cx} 389)`}>
                    <circle r="17" fill="#0c1015" stroke="#94a3b8" strokeWidth="1.5" />
                    <g className="cc-fan-blades" style={{ '--fan-speed': profile.gpuFanSpeed }}>
                      {[0, 72, 144, 216, 288].map((ang) => (
                        <path
                          key={ang}
                          d="M 0 -2 L 4 -12 L 0 -14 L -3 -6 Z"
                          fill="#94a3b8"
                          transform={`rotate(${ang})`}
                        />
                      ))}
                    </g>
                    <circle r="4" fill="#e11d48" />
                  </g>
                );
              })}
              <text x={254 + gpuWidth / 2} y="419" textAnchor="middle" fill="#f1d8de" fontSize="9.5" fontWeight="800">
                GPU FANS ({build.gpu?.brand || 'GRAPHICS CARD'})
              </text>

              {/* PSU Shroud + Secondary HDD Bay */}
              <rect x="126" y="448" width="445" height="36" rx="5" fill="#20252d" stroke="#4b535f" />
              <text x="348" y="470" textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="700" letterSpacing="2">
                PSU CHAMBER ({build.psu?.wattage ? `${build.psu.wattage}W` : 'POWER SUPPLY'})
              </text>

              <rect
                x="582"
                y="448"
                width="186"
                height="36"
                rx="5"
                fill={build.storageSecondary ? '#2e2418' : '#1b2028'}
                stroke={build.storageSecondary ? '#f59e0b' : '#4b535f'}
              />
              <text
                x="675"
                y="470"
                textAnchor="middle"
                fill={build.storageSecondary ? '#fde68a' : '#94a3b8'}
                fontSize="9"
                fontWeight="700"
              >
                {build.storageSecondary ? 'SECONDARY HDD BAY' : '3.5" DRIVE CAGE'}
              </text>

              {/* 3 Main Front Intake Fans (Cool Cyan Rings) */}
              <FanUnit x={744} y={182} radius={35} speed={profile.fanSpeed} ringColor="#38bdf8" />
              <FanUnit x={744} y={282} radius={35} speed={profile.fanSpeed} ringColor="#38bdf8" />
              <FanUnit x={744} y={382} radius={35} speed={profile.fanSpeed} ringColor="#38bdf8" />

              {/* Cool Air -> GPU Fans -> Warm Air Exhaust Tracking */}
              {showAirflow && (
                <g fill="none" strokeLinecap="round" style={{ '--air-speed': profile.airSpeed }}>
                  {/* 1. Cool Outside Air entering Front 3 Fans */}
                  <g stroke="#38bdf8" strokeWidth="3" markerEnd="url(#cc-cool-arrow)" opacity="0.9">
                    <path d="M 852 182 L 792 182" className="cc-airflow-line" />
                    <path d="M 852 282 L 792 282" className="cc-airflow-line" />
                    <path d="M 852 382 L 792 382" className="cc-airflow-line" />
                  </g>

                  {/* 2. Cool Air Stream: Bottom Front Fan -> Directly into GPU Fans */}
                  <path
                    d="M 702 388 C 635 398, 560 436, 465 434 C 405 433, 360 426, 330 410"
                    stroke="#38bdf8"
                    strokeWidth="3.2"
                    markerEnd="url(#cc-cool-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 3. Cool Air Stream: Middle Front Fan -> GPU Intake & Mid-Board */}
                  <path
                    d="M 702 286 C 630 292, 565 322, 480 356"
                    stroke="#38bdf8"
                    strokeWidth="3"
                    markerEnd="url(#cc-cool-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 4. Cool Air Stream: Top Front Fan -> RAM & CPU Cooler */}
                  <path
                    d="M 702 182 C 620 182, 540 198, 434 222"
                    stroke="#38bdf8"
                    strokeWidth="3"
                    markerEnd="url(#cc-cool-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 5. Warm Air Rising off GPU Fans -> Rear Exhaust */}
                  <path
                    d="M 335 352 C 325 304, 285 272, 240 242 C 218 228, 206 218, 196 210"
                    stroke="url(#cc-gpu-heat-rise)"
                    strokeWidth="3.2"
                    markerEnd="url(#cc-warm-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 6. Warm Air from CPU -> Rear Exhaust Fan */}
                  <path
                    d="M 314 222 C 266 212, 232 204, 198 198"
                    stroke="#f43f5e"
                    strokeWidth="3.2"
                    markerEnd="url(#cc-warm-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 7. Hot Air Exiting Out Rear Exhaust Fan */}
                  <path
                    d="M 110 196 L 44 196"
                    stroke="#f43f5e"
                    strokeWidth="3.5"
                    markerEnd="url(#cc-warm-arrow)"
                    className="cc-airflow-line"
                  />

                  {/* 8. Optional Warm Air Rising Through 2 Top Fans */}
                  {topFansInstalled && (
                    <>
                      <path
                        d="M 442 352 C 455 275, 456 205, 455 148"
                        stroke="url(#cc-gpu-heat-rise)"
                        strokeWidth="3"
                        markerEnd="url(#cc-warm-arrow)"
                        className="cc-airflow-line"
                      />
                      <path
                        d="M 365 188 C 360 172, 356 160, 355 148"
                        stroke="#f43f5e"
                        strokeWidth="3"
                        markerEnd="url(#cc-warm-arrow)"
                        className="cc-airflow-line"
                      />
                      <path
                        d="M 355 82 L 355 18"
                        stroke="#f43f5e"
                        strokeWidth="3.2"
                        markerEnd="url(#cc-warm-arrow)"
                        className="cc-airflow-line"
                      />
                      <path
                        d="M 455 82 L 455 18"
                        stroke="#f43f5e"
                        strokeWidth="3.2"
                        markerEnd="url(#cc-warm-arrow)"
                        className="cc-airflow-line"
                      />
                    </>
                  )}
                </g>
              )}

              {/* Zone Labels */}
              <text x="744" y="438" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="800">
                COOL INTAKE (3×)
              </text>
              <text x="152" y="254" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="800">
                WARM EXIT
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Cool Intake Air
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-400" /> GPU Heat Exchange
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Warm Exhaust Air
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAirflow((value) => !value)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 ${
                showAirflow ? 'cc-btn-ice text-white' : 'cc-btn-ghost text-slate-300'
              }`}
            >
              <Wind className="w-3.5 h-3.5" /> {showAirflow ? 'Hide airflow' : 'Show airflow'}
            </button>
          </div>
        </section>

        <aside className="xl:col-span-4 space-y-4">
          <section className="cc-panel rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <Gauge className="w-4 h-4 text-rose-400" /> Estimated thermal profile
              </h2>
              <p className="text-[11px] text-slate-400 mt-1">
                {topFansInstalled
                  ? 'With 2 top exhaust fans installed for improved warm-air clearance.'
                  : 'Install 2 top exhaust fans to lower estimated peak temps.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Thermometer className="w-3.5 h-3.5 text-rose-400" /> CPU estimate
                </div>
                <p className="text-2xl font-black text-white mt-1">{estimates.cpu}°C</p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" /> GPU estimate
                </div>
                <p className="text-2xl font-black text-white mt-1">{estimates.gpu}°C</p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Fan className="w-3.5 h-3.5 text-sky-400" /> Fan speed
                </div>
                <p className="text-xl font-black text-white mt-1">
                  {profile.rpm.toLocaleString('en-IN')} RPM
                </p>
              </div>
              <div className="cc-card rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Estimated draw
                </div>
                <p className="text-xl font-black text-white mt-1">{totalWatts || 0} W</p>
              </div>
            </div>
            <p className="text-[10px] leading-4 text-slate-500">
              Planning estimates based on component TDP and airflow configuration. Actual thermals depend on case mesh, cooler, and room temperature.
            </p>
          </section>

          <section className="cc-panel rounded-2xl p-5">
            <h2 className="text-sm font-black text-white mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-400" /> Selected components
            </h2>
            <PartSummary label="CPU" part={build.cpu} />
            <PartSummary label="Motherboard" part={build.motherboard} />
            <PartSummary label="Graphics card" part={build.gpu} />
            <PartSummary label="Memory" part={build.ram} />
            <PartSummary label="Primary SSD" part={build.storage} />
            <PartSummary label="Secondary HDD" part={build.storageSecondary} fallback="None" />
            <PartSummary label="Cooler" part={build.cooler} />
            <PartSummary label="Case" part={build.case} />
            <PartSummary
              label="Top Fans"
              part={null}
              fallback={topFansInstalled ? '2× 120mm Exhaust Installed' : 'Not installed'}
            />
          </section>
        </aside>
      </div>
    </div>
  );
}
