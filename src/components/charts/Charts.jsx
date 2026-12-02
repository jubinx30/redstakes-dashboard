import { useState } from 'react';

/**
 * Highlander-inspired Catalog & Studio Valuation Bar Chart
 * Styled with Red Stakes Golf's Hazard Red & Radar Emerald glass gradients
 */
export function CategoryValuationChart({
  data,
  unitSingular = 'item',
  unitPlural = 'items',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(maxVal * ratio));

  const formatK = (val) => {
    if (val >= 1000) return `$${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    return `$${val}`;
  };

  return (
    <div className="relative w-full pt-4 pb-2 select-none">
      <div className="flex gap-3 sm:gap-5 items-stretch h-[250px]">
        {/* Y-Axis */}
        <div className="flex flex-col justify-between text-right pr-2 py-1 text-xs font-mono-tech text-[var(--text-muted)] shrink-0">
          {ticks.map((t, i) => (
            <span key={i}>{formatK(t)}</span>
          ))}
        </div>

        {/* Plot Area */}
        <div className="relative flex-1 flex items-end justify-around gap-2 sm:gap-4 border-b border-[var(--border-subtle)] pb-1">
          {/* Horizontal grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {ticks.map((_, i) => (
              <div
                key={i}
                className="w-full border-t border-dashed border-[var(--border-subtle)]"
              />
            ))}
          </div>

          {/* Bars */}
          {data.map((item, idx) => {
            const heightPct = Math.max((item.value / maxVal) * 100, 4);
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={item.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative z-10 flex-1 max-w-[64px] h-full flex flex-col justify-end items-center group cursor-pointer"
              >
                {/* Floating Tooltip */}
                {isHovered && (
                  <div className="absolute -top-14 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium bg-[#0f172a] text-white border border-white/15 shadow-xl pointer-events-none">
                    <div className="font-semibold">{item.label}</div>
                    <div className="font-mono-tech text-[#34d399]">
                      ${item.value.toLocaleString()} ({item.count}{' '}
                      {item.count === 1 ? unitSingular : unitPlural})
                    </div>
                  </div>
                )}

                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-xl transition-all duration-300 relative overflow-hidden ${isHovered ? 'brightness-110 scale-[1.03]' : ''
                    }`}
                >
                  <div
                    className="w-full h-full rounded-t-xl"
                    style={{
                      background:
                        idx === 0
                          ? 'linear-gradient(180deg, #ef4444 0%, #b91c1c 65%, #7f1d1d 100%)'
                          : idx === 1
                            ? 'linear-gradient(180deg, #34d399 0%, #10b981 60%, #065f46 100%)'
                            : idx === 2
                              ? 'linear-gradient(180deg, #22d3ee 0%, #06b6d4 60%, #155e75 100%)'
                              : 'linear-gradient(180deg, #64748b 0%, #334155 70%, #1e293b 100%)',
                      boxShadow: isHovered
                        ? '0 0 22px rgba(239, 68, 68, 0.35)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.28)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* X-Axis Labels */}
      <div className="flex gap-3 sm:gap-5 mt-3">
        <div className="w-9 shrink-0" />
        <div className="flex-1 flex justify-around gap-2 sm:gap-4">
          {data.map((item, idx) => (
            <div
              key={item.label}
              className={`flex-1 max-w-[72px] text-center text-xs font-medium truncate transition-colors ${hoveredIdx === idx ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              title={item.label}
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Revenue & Settlements Trend Chart
 * Stacked daily bars showing Settled (Paid) vs. Pipeline (In Production / Pending)
 */
export function RevenueSettlementsChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(...data.map((d) => d.total), 1);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(maxVal * ratio));

  const formatK = (val) => {
    if (val >= 1000) return `$${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    return `$${val}`;
  };

  if (!data || data.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center text-sm text-[var(--text-muted)]">
        No settlement transactions recorded yet.
      </div>
    );
  }

  return (
    <div className="relative w-full pt-4 pb-2 select-none">
      <div className="flex gap-3 sm:gap-5 items-stretch h-[250px]">
        {/* Y-Axis */}
        <div className="flex flex-col justify-between text-right pr-2 py-1 text-xs font-mono-tech text-[var(--text-muted)] shrink-0">
          {ticks.map((t, i) => (
            <span key={i}>{formatK(t)}</span>
          ))}
        </div>

        {/* Plot Area */}
        <div className="relative flex-1 flex items-end justify-around gap-2 sm:gap-4 border-b border-[var(--border-subtle)] pb-1">
          {/* Horizontal grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {ticks.map((_, i) => (
              <div
                key={i}
                className="w-full border-t border-dashed border-[var(--border-subtle)]"
              />
            ))}
          </div>

          {/* Stacked Bars */}
          {data.map((item, idx) => {
            const totalPct = Math.max((item.total / maxVal) * 100, 4);
            const settledRatio = item.total > 0 ? (item.settled / item.total) * 100 : 0;
            const pipelineRatio = item.total > 0 ? (item.pipeline / item.total) * 100 : 0;
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative z-10 flex-1 max-w-[56px] h-full flex flex-col justify-end items-center group cursor-pointer"
              >
                {/* Floating Tooltip */}
                {isHovered && (
                  <div className="absolute -top-20 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium bg-[#0f172a] text-white border border-white/15 shadow-xl pointer-events-none">
                    <div className="font-semibold text-slate-200 mb-1">
                      {item.label} • {item.count} {item.count === 1 ? 'order' : 'orders'}
                    </div>
                    <div className="font-mono-tech text-[#34d399]">
                      Settled: ${item.settled.toLocaleString()}
                    </div>
                    {item.pipeline > 0 && (
                      <div className="font-mono-tech text-[#fbbf24]">
                        Pipeline: ${item.pipeline.toLocaleString()}
                      </div>
                    )}
                  </div>
                )}

                <div
                  style={{ height: `${totalPct}%` }}
                  className={`w-full rounded-t-xl overflow-hidden flex flex-col justify-end transition-all duration-300 ${isHovered ? 'brightness-110 scale-[1.03]' : ''
                    }`}
                >
                  {/* Pipeline (In Production / Pending) - Top segment */}
                  {item.pipeline > 0 && (
                    <div
                      style={{
                        height: `${pipelineRatio}%`,
                        background:
                          'linear-gradient(180deg, #fbbf24 0%, #f59e0b 65%, #b45309 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)',
                      }}
                      className="w-full"
                    />
                  )}
                  {/* Settled (Paid) - Bottom segment */}
                  {item.settled > 0 && (
                    <div
                      style={{
                        height: `${settledRatio}%`,
                        background:
                          'linear-gradient(180deg, #34d399 0%, #10b981 60%, #065f46 100%)',
                        boxShadow:
                          item.pipeline === 0 ? 'inset 0 1px 0 rgba(255,255,255,0.28)' : 'none',
                      }}
                      className="w-full"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* X-Axis Labels */}
      <div className="flex gap-3 sm:gap-5 mt-3">
        <div className="w-9 shrink-0" />
        <div className="flex-1 flex justify-around gap-2 sm:gap-4">
          {data.map((item, idx) => (
            <div
              key={item.key}
              className={`flex-1 max-w-[64px] text-center text-xs font-mono-tech truncate transition-colors ${hoveredIdx === idx ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              title={item.label}
            >
              {item.shortLabel}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Precision Clubface Impact Radar SVG for Telemetry & AI Coach
 */
export function ImpactRadarSVG({ offsetX = 0, offsetY = 0 }) {
  const cx = 110 + offsetX * 1.8;
  const cy = 70 - offsetY * 1.8;

  return (
    <svg viewBox="0 0 220 140" className="w-full max-w-[240px] mx-auto">
      {/* Clubface silhouette */}
      <rect
        x="22"
        y="18"
        width="176"
        height="104"
        rx="24"
        fill="rgba(15, 23, 42, 0.55)"
        stroke="rgba(255, 255, 255, 0.16)"
        strokeWidth="1.5"
      />
      {/* Grooves */}
      {[42, 56, 70, 84, 98].map((y) => (
        <line
          key={y}
          x1="46"
          y1={y}
          x2="174"
          y2={y}
          stroke="rgba(148, 163, 184, 0.22)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
      {/* Center crosshair */}
      <line x1="110" y1="26" x2="110" y2="114" stroke="rgba(6, 182, 212, 0.35)" strokeDasharray="3 3" />
      <line x1="34" y1="70" x2="186" y2="70" stroke="rgba(6, 182, 212, 0.35)" strokeDasharray="3 3" />
      {/* Impact Zone Rings */}
      <circle cx={cx} cy={cy} r="18" fill="rgba(239, 68, 68, 0.18)" />
      <circle cx={cx} cy={cy} r="10" fill="rgba(239, 68, 68, 0.35)" stroke="#ef4444" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="4" fill="#ffffff" />
    </svg>
  );
}
