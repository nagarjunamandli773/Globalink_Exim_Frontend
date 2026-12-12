import React, { useState, useEffect, useRef } from 'react';
import { BarChart2, Download } from 'lucide-react';
import { SHIPMENT_TREND_DATASETS } from './adminData';

const Y_TICKS = [
  { label: '8K', value: 8000 },
  { label: '6K', value: 6000 },
  { label: '4K', value: 4000 },
  { label: '2K', value: 2000 },
  { label: '0', value: 0 },
];

const DEFAULT_CHART_WIDTH = 640;
const CHART_HEIGHT = 248;
const PAD = { top: 26, right: 44, bottom: 34, left: 40 };

/**
 * Generates a smooth SVG cubic spline path across data coordinates.
 */
function buildSmoothSpline(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

/**
 * Shipment Trend Analysis card featuring segmented timeframe filters, export, and smooth dual area curves.
 */
export const ShipmentTrendChart = ({
  focusedSeries = null,
  defaultTimeframe = 'Last 6 Months',
}) => {
  const [timeframe, setTimeframe] = useState(defaultTimeframe);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [chartWidth, setChartWidth] = useState(DEFAULT_CHART_WIDTH);
  const chartWrapRef = useRef(null);

  useEffect(() => {
    const el = chartWrapRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      const next = Math.max(460, Math.round(el.getBoundingClientRect().width));
      if (next > 0) setChartWidth(next);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (SHIPMENT_TREND_DATASETS[defaultTimeframe]) {
      setTimeframe(defaultTimeframe);
    }
  }, [defaultTimeframe]);

  const dataset = SHIPMENT_TREND_DATASETS[timeframe];
  const innerWidth = chartWidth - PAD.left - PAD.right;
  const innerHeight = CHART_HEIGHT - PAD.top - PAD.bottom;

  const toPoint = (val, idx, count) => {
    const x = PAD.left + (idx / Math.max(count - 1, 1)) * innerWidth;
    const y = PAD.top + innerHeight - (val / 8000) * innerHeight;
    return { x, y, val };
  };

  const exportPoints = dataset.exports.map((v, idx) =>
    toPoint(v, idx, dataset.exports.length)
  );
  const importPoints = dataset.imports.map((v, idx) =>
    toPoint(v, idx, dataset.imports.length)
  );

  const exportPath = buildSmoothSpline(exportPoints);
  const importPath = buildSmoothSpline(importPoints);

  const baselineY = PAD.top + innerHeight;
  const exportAreaPath = `${exportPath} L ${exportPoints[exportPoints.length - 1].x.toFixed(1)} ${baselineY} L ${exportPoints[0].x.toFixed(1)} ${baselineY} Z`;
  const importAreaPath = `${importPath} L ${importPoints[importPoints.length - 1].x.toFixed(1)} ${baselineY} L ${importPoints[0].x.toFixed(1)} ${baselineY} Z`;

  const lastExport = exportPoints[exportPoints.length - 1];
  const lastImport = importPoints[importPoints.length - 1];

  const handleDownloadCsv = () => {
    const header = 'Period,Exports,Imports\n';
    const rows = dataset.labels
      .map((label, idx) => `${label},${dataset.exports[idx]},${dataset.imports[idx]}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `kpl-shipment-trend-${timeframe.toLowerCase().replace(/\s+/g, '-')}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="kpl-admin-card"
      style={{
        padding: '18px 20px 14px 20px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart2 size={18} color="#EA580C" strokeWidth={2.4} />
          <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
            Shipment Trend Analysis
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Segmented Time Filter */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '9999px',
              padding: '3px',
              gap: '2px',
            }}
          >
            {Object.keys(SHIPMENT_TREND_DATASETS).map((key) => {
              const isSelected = timeframe === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTimeframe(key)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: isSelected ? '700' : '500',
                    color: isSelected ? '#FFFFFF' : '#475569',
                    background: isSelected
                      ? 'linear-gradient(135deg, #FF7300 0%, #EA580C 100%)'
                      : 'transparent',
                    boxShadow: isSelected ? '0 3px 10px rgba(234, 88, 12, 0.25)' : 'none',
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            title="Export CSV"
            aria-label="Export shipment trend data"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
            }}
          >
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Centered Series Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginBottom: '2px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#334155',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            opacity: focusedSeries === 'imports' ? 0.42 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          <span
            style={{
              width: '9px',
              height: '9px',
              borderRadius: '50%',
              backgroundColor: '#EA580C',
              display: 'inline-block',
            }}
          />
          <span>Exports</span>
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            opacity: focusedSeries === 'exports' ? 0.42 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          <span
            style={{
              width: '9px',
              height: '9px',
              borderRadius: '50%',
              backgroundColor: '#FDBA74',
              display: 'inline-block',
            }}
          />
          <span>Imports</span>
        </span>
      </div>

      {/* Responsive SVG Chart */}
      <div ref={chartWrapRef} style={{ width: '100%', overflow: 'visible' }}>
        <svg
          viewBox={`0 0 ${chartWidth} ${CHART_HEIGHT}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          role="img"
          aria-label="Exports and Imports monthly shipment trend chart"
        >
          <defs>
            <linearGradient id="kplExportsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="kplImportsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FED7AA" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FED7AA" stopOpacity="0.04" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {Y_TICKS.map((tick) => {
            const y = PAD.top + innerHeight - (tick.value / 8000) * innerHeight;
            return (
              <g key={tick.label}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={chartWidth - PAD.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={tick.value === 0 ? undefined : '4 4'}
                />
                <text
                  x={PAD.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="500"
                  fill="#64748B"
                >
                  {tick.label}
                </text>
              </g>
            );
          })}

          {/* Vertical faint guides */}
          {exportPoints.map((pt, idx) => (
            <line
              key={`v-${idx}`}
              x1={pt.x}
              y1={PAD.top}
              x2={pt.x}
              y2={baselineY}
              stroke={hoveredIndex === idx ? '#FDBA74' : '#F1F5F9'}
              strokeWidth={hoveredIndex === idx ? '1.5' : '1'}
            />
          ))}

          {/* Area Fills */}
          <path
            d={exportAreaPath}
            fill="url(#kplExportsFill)"
            fillOpacity={focusedSeries === 'imports' ? 0.35 : 1}
            style={{ transition: 'fill-opacity 0.2s ease' }}
          />
          <path
            d={importAreaPath}
            fill="url(#kplImportsFill)"
            fillOpacity={focusedSeries === 'exports' ? 0.35 : 1}
            style={{ transition: 'fill-opacity 0.2s ease' }}
          />

          {/* Trend Curves */}
          <path
            d={importPath}
            fill="none"
            stroke="#FDBA74"
            strokeOpacity={focusedSeries === 'exports' ? 0.32 : 1}
            strokeWidth={focusedSeries === 'imports' ? '3.4' : '2.4'}
            strokeLinecap="round"
            style={{ transition: 'stroke-opacity 0.2s ease, stroke-width 0.2s ease' }}
          />
          <path
            d={exportPath}
            fill="none"
            stroke="#EA580C"
            strokeOpacity={focusedSeries === 'imports' ? 0.32 : 1}
            strokeWidth={focusedSeries === 'exports' ? '3.5' : '2.8'}
            strokeLinecap="round"
            style={{ transition: 'stroke-opacity 0.2s ease, stroke-width 0.2s ease' }}
          />

          {/* Interactive Points + X Labels */}
          {dataset.labels.map((label, idx) => {
            const ep = exportPoints[idx];
            const ip = importPoints[idx];
            const isHovered = hoveredIndex === idx;
            return (
              <g
                key={label}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={ip.x}
                  cy={ip.y}
                  r={isHovered ? 5.5 : 4.2}
                  fill="#FDBA74"
                  fillOpacity={focusedSeries === 'exports' ? 0.35 : 1}
                  stroke="#FFFFFF"
                  strokeOpacity={focusedSeries === 'exports' ? 0.45 : 1}
                  strokeWidth="1.5"
                />
                <circle
                  cx={ep.x}
                  cy={ep.y}
                  r={isHovered ? 6 : 4.6}
                  fill="#EA580C"
                  fillOpacity={focusedSeries === 'imports' ? 0.35 : 1}
                  stroke="#FFFFFF"
                  strokeOpacity={focusedSeries === 'imports' ? 0.45 : 1}
                  strokeWidth="1.8"
                />
                <text
                  x={ep.x}
                  y={CHART_HEIGHT - 8}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={idx === dataset.labels.length - 1 ? '600' : '500'}
                  fill="#64748B"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Hover Tooltip for earlier months */}
          {hoveredIndex !== null && hoveredIndex < dataset.labels.length - 1 && (
            <g
              transform={`translate(${Math.min(Math.max(exportPoints[hoveredIndex].x - 48, PAD.left), chartWidth - 130)}, ${Math.max(exportPoints[hoveredIndex].y - 52, 4)})`}
            >
              <rect
                width="96"
                height="40"
                rx="8"
                fill="#0F172A"
                fillOpacity="0.92"
              />
              <text x="48" y="16" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Exp: {dataset.exports[hoveredIndex].toLocaleString()}
              </text>
              <text x="48" y="31" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#FED7AA">
                Imp: {dataset.imports[hoveredIndex].toLocaleString()}
              </text>
            </g>
          )}

          {/* Fixed Signature Endpoint Value Pills matching reference Apr 2025 */}
          <g transform={`translate(${lastExport.x}, ${lastExport.y - 24})`}>
            <rect
              x="-30"
              y="-14"
              width="60"
              height="24"
              rx="6"
              fill="#EA580C"
            />
            <polygon points="-5,10 5,10 0,16" fill="#EA580C" />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#FFFFFF"
            >
              {dataset.endpointLabels.exports}
            </text>
          </g>

          <g transform={`translate(${lastImport.x}, ${lastImport.y + 22})`}>
            <rect
              x="-30"
              y="-12"
              width="60"
              height="24"
              rx="6"
              fill="#FED7AA"
              stroke="#FDBA74"
              strokeWidth="1"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#9A3412"
            >
              {dataset.endpointLabels.imports}
            </text>
          </g>
        </svg>
      </div>
    </section>
  );
};
