import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import {
  Ship,
  Globe2,
  Package,
  TrendingUp,
  Flag,
  Clock,
  Calendar,
  Download,
  Printer,
  Search,
  RotateCcw,
  Eye,
  Award,
  CheckCircle2,
  BarChart3,
  Layers,
  X,
} from 'lucide-react';
import {
  REPORTS_KPI_BASELINE,
  GLOBAL_TRADE_REGIONS,
  SHIPMENT_TREND_SERIES,
  TRADE_BY_MODE_DATA,
  TOP_TRADING_COUNTRIES,
  REPORT_RECENT_ACTIVITIES,
  SHIPMENT_REPORTS_SEED,
  COMMODITY_ANALYTICS_MIX,
  PERFORMANCE_REPORTS_CARRIERS,
} from './reportsData';
import { AdminFloatingToast } from './AdminFloatingToast';
import { CustomDateRangePopover, formatShortDate } from './AdminDateRangePicker';
import {
  CustomerDropdown,
  escapeHtmlSafe,
  printHtmlDocumentInHiddenFrame,
} from './AdminCustomerSubViews';

const ORANGE_KPI_THEME = {
  accent: '#EA580C',
  tint: '#FFF7ED',
  border: '#FDBA74',
  iconBg: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
};

const REPORTS_HERO_COPY = {
  'reports-overview': {
    title: 'Report & Analytics',
    subtitle: 'Gain insights into your global trade performance.',
  },
  'reports-shipments': {
    title: 'Shipment Reports',
    subtitle: 'Analyze export and import corridor manifests, container margin, and transit turnarounds.',
  },
  'reports-trade': {
    title: 'Trade Analytics',
    subtitle: 'Evaluate HS commodity flow, regional tariff exposure, and trade value balance.',
  },
  'reports-performance': {
    title: 'Performance Reports',
    subtitle: 'Benchmark carrier on-time delivery compliance, port dwell times, and claims efficiency.',
  },
};

function buildCatmullRomPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  let d = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // Graceful no-op inside restricted sandbox
  }
}

export const AdminReportsAnalyticsSection = ({
  activeSubTab,
  onSelectSection,
}) => {
  const normalizedTab = REPORTS_HERO_COPY[activeSubTab] ? activeSubTab : 'reports-overview';
  const heroCopy = REPORTS_HERO_COPY[normalizedTab];

  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);
  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Overview state
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [trendMode, setTrendMode] = useState('6 Months');
  const [customRange, setCustomRange] = useState({ start: '2025-07-01', end: '2025-12-31' });
  const [customPopoverOpen, setCustomPopoverOpen] = useState(false);
  const [showExportsLine, setShowExportsLine] = useState(true);
  const [showImportsLine, setShowImportsLine] = useState(true);
  const [hoveredPointIdx, setHoveredPointIdx] = useState(null);
  const [selectedModeKey, setSelectedModeKey] = useState('');
  const [hoveredModeKey, setHoveredModeKey] = useState(null);
  const [selectedCountryDetail, setSelectedCountryDetail] = useState(null);
  const [selectedActivityDetail, setSelectedActivityDetail] = useState(null);

  const customBtnRef = useRef(null);
  const [customAnchorRect, setCustomAnchorRect] = useState(null);

  // Shipment Reports filters
  const [reportSearch, setReportSearch] = useState('');
  const [reportDirFilter, setReportDirFilter] = useState('All Directions');
  const [reportModeFilter, setReportModeFilter] = useState('All Modes');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [inspectedReport, setInspectedReport] = useState(null);

  const filteredCountries = useMemo(() => {
    if (!selectedRegion || selectedRegion === 'Others') return TOP_TRADING_COUNTRIES;
    return TOP_TRADING_COUNTRIES.filter((c) => c.region === selectedRegion);
  }, [selectedRegion]);

  const filteredShipmentReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return SHIPMENT_REPORTS_SEED.filter((r) => {
      if (reportDirFilter !== 'All Directions' && r.direction !== reportDirFilter) return false;
      if (reportModeFilter !== 'All Modes' && r.mode !== reportModeFilter) return false;
      if (q && !`${r.shipmentId} ${r.corridor} ${r.mode} ${r.status}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [reportSearch, reportDirFilter, reportModeFilter]);

  const trendPoints = SHIPMENT_TREND_SERIES[trendMode] || SHIPMENT_TREND_SERIES['6 Months'];

  const chartGeometry = useMemo(() => {
    const cnt = Math.max(1, trendPoints.length - 1);
    const expPts = trendPoints.map((pt, idx) => ({
      x: 56 + (idx / cnt) * 448,
      y: 146 - (pt.exports / 1000) * 126,
      val: pt.exports,
      label: pt.label,
    }));
    const impPts = trendPoints.map((pt, idx) => ({
      x: 56 + (idx / cnt) * 448,
      y: 146 - (pt.imports / 1000) * 126,
      val: pt.imports,
      label: pt.label,
    }));
    const expPath = buildCatmullRomPath(expPts);
    const impPath = buildCatmullRomPath(impPts);
    const expArea = expPts.length
      ? `${expPath} L${expPts[expPts.length - 1].x.toFixed(1)},146 L${expPts[0].x.toFixed(1)},146 Z`
      : '';
    const impArea = impPts.length
      ? `${impPath} L${impPts[impPts.length - 1].x.toFixed(1)},146 L${impPts[0].x.toFixed(1)},146 Z`
      : '';
    return { expPts, impPts, expPath, impPath, expArea, impArea };
  }, [trendPoints]);

  const modeDonutR = 46;
  const modeDonutC = 2 * Math.PI * modeDonutR;
  const modeSlices = useMemo(() => {
    let offset = 0;
    return TRADE_BY_MODE_DATA.map((m) => {
      const dashLen = (m.pct / 100) * modeDonutC;
      const dashOffset = -(offset / 100) * modeDonutC;
      offset += m.pct;
      return { ...m, dashLen, dashOffset };
    });
  }, [modeDonutC]);

  const activeModeObj = modeSlices.find((m) => m.key === (hoveredModeKey || selectedModeKey));

  const printExecutiveOverviewSheet = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>KPL Global Trade Report</title>
<style>@page{size:A4 landscape;margin:14mm;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;padding:16px;}h1{color:#EA580C;margin:0 0 6px;}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:12px;}th{background:#EA580C;color:#fff;padding:8px;text-align:left;}td{padding:7px 8px;border-bottom:1px solid #E2E8F0;}</style>
</head><body>
<h1>KPL Globalink Exim — Executive Report & Analytics</h1>
<div>Shipments: <strong>1,248</strong> · Trade Value: <strong>$12.5M</strong> · Exports: <strong>612</strong> · Imports: <strong>636</strong></div>
<table><thead><tr><th>Shipment ID</th><th>Direction</th><th>Mode</th><th>Corridor</th><th>Cargo Value</th><th>Margin</th><th>Status</th></tr></thead>
<tbody>${SHIPMENT_REPORTS_SEED.map((r) => `<tr><td>${escapeHtmlSafe(r.shipmentId)}</td><td>${escapeHtmlSafe(r.direction)}</td><td>${escapeHtmlSafe(r.mode)}</td><td>${escapeHtmlSafe(r.corridor)}</td><td>$${Number(r.cargoValueUsd).toLocaleString()}</td><td>${escapeHtmlSafe(r.marginPct)}</td><td>${escapeHtmlSafe(r.status)}</td></tr>`).join('')}</tbody></table>
</body></html>`;
    printHtmlDocumentInHiddenFrame(html);
    showToast('Executive Report print sheet opened cleanly.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-rpt-mid-grid {
          display: grid;
          grid-template-columns: minmax(310px, 0.98fr) minmax(0, 1.38fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-rpt-bottom-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          align-items: stretch;
        }
        .kpl-rpt-table-scroll {
          height: 300px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-rpt-table-scroll::-webkit-scrollbar { display: none; }
        @media (max-width: 1180px) {
          .kpl-rpt-mid-grid,
          .kpl-rpt-bottom-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* HERO BANNER WITH WEBSITE-ORANGE VERTICAL ACCENT BAR */}
      <section
        className="kpl-admin-card"
        style={{
          position: 'relative',
          minHeight: 'clamp(116px, 10vw, 158px)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(90deg, #FBF6F1 0%, #FAF2EA 42%, #FFF6EC 100%)',
          border: '1px solid #F3E2D2',
        }}
      >
        <img
          src={adminDashboardHeroBg}
          alt="KPL container vessel and port gantry cranes"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: 'min(100%, 1140px)',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 22%',
            maskImage: 'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          className="kpl-admin-hero-scrim"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(255, 248, 240, 0.56) 0%, rgba(255, 248, 240, 0.28) 36%, rgba(255, 248, 240, 0) 56%)',
            pointerEvents: 'none',
          }}
        />

        <div
          className="kpl-admin-hero-inner"
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            padding: '22px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '4px',
                height: '48px',
                borderRadius: '9999px',
                background: 'linear-gradient(180deg, #FF7A00 0%, #EA580C 100%)',
                flexShrink: 0,
              }}
            />
            <div>
              <h1 style={{ fontSize: '27px', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.18 }}>
                {heroCopy.title}
              </h1>
              <p style={{ fontSize: '13.5px', fontWeight: '500', color: '#475569', margin: '4px 0 0', lineHeight: 1.4 }}>
                {heroCopy.subtitle}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                downloadCsv(
                  'kpl-global-trade-report.csv',
                  ['Shipment ID', 'Direction', 'Mode', 'Corridor', 'Region', 'Cargo Value USD', 'Margin', 'Status'],
                  SHIPMENT_REPORTS_SEED.map((r) => [r.shipmentId, r.direction, r.mode, r.corridor, r.region, r.cargoValueUsd, r.marginPct, r.status])
                );
                showToast('Downloaded Global Trade Report CSV.');
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid #FED7AA',
                background: '#FFFFFF',
                color: '#C2410C',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Download size={13.5} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={printExecutiveOverviewSheet}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)',
              }}
            >
              <Printer size={13.5} />
              Print Report
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * TAB 1: OVERVIEW (REPLICATED PIXEL-FOR-PIXEL)
       * ==================================================================== */}
      {normalizedTab === 'reports-overview' && (
        <>
          {/* ROW 1: 4 WEBSITE-ORANGE KPI CARDS (NONE SELECTED BY DEFAULT) */}
          <section className="kpl-admin-kpi-grid" aria-label="Reports Overview KPIs">
            {[
              { id: 'total', label: 'Total Shipments', val: REPORTS_KPI_BASELINE.totalShipments.toLocaleString(), trend: '↑ 8.5%', up: true, sub: 'vs last month', Icon: Ship },
              { id: 'value', label: 'Total Trade Value', val: '$12.5M', trend: '↑ 12.3%', up: true, sub: 'vs last month', Icon: Globe2 },
              { id: 'exports', label: 'Export Shipments', val: REPORTS_KPI_BASELINE.exportShipments.toLocaleString(), trend: '↑ 7.1%', up: true, sub: 'vs last month', Icon: Package },
              { id: 'imports', label: 'Import Shipments', val: REPORTS_KPI_BASELINE.importShipments.toLocaleString(), trend: '↑ 9.8%', up: true, sub: 'vs last month', Icon: TrendingUp },
            ].map((card) => {
              const isSel = selectedKpi === card.id;
              const isHov = hoveredKpi === card.id;
              const CardIcon = card.Icon;
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  aria-pressed={isSel}
                  whileHover={{ y: -2.5 }}
                  onMouseEnter={() => setHoveredKpi(card.id)}
                  onMouseLeave={() => setHoveredKpi(null)}
                  onClick={() => {
                    const next = selectedKpi === card.id ? null : card.id;
                    setSelectedKpi(next);
                    if (next === 'exports') {
                      setShowExportsLine(true);
                      setShowImportsLine(false);
                    } else if (next === 'imports') {
                      setShowExportsLine(false);
                      setShowImportsLine(true);
                    } else {
                      setShowExportsLine(true);
                      setShowImportsLine(true);
                    }
                  }}
                  className="kpl-admin-card"
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    background: isSel ? `linear-gradient(180deg, ${ORANGE_KPI_THEME.tint} 0%, #FFFFFF 95%)` : '#FFFFFF',
                    border: isSel ? `1.5px solid ${ORANGE_KPI_THEME.accent}` : isHov ? `1.5px solid ${ORANGE_KPI_THEME.border}` : '1px solid #E8EDF4',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'relative',
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: ORANGE_KPI_THEME.iconBg,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      overflow: 'hidden',
                      boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)',
                    }}
                  >
                    <AnimatePresence>
                      {isHov && (
                        <motion.span
                          initial={{ x: '-120%', opacity: 0 }}
                          animate={{ x: '160%', opacity: [0, 0.72, 0] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.55 }}
                          style={{ position: 'absolute', inset: 0, width: '65%', background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)' }}
                        />
                      )}
                    </AnimatePresence>
                    <CardIcon size={20} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>{card.label}</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '7px', marginTop: '2px' }}>
                      <span style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>{card.val}</span>
                      <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#16A34A' }}>{card.trend}</span>
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: '#94A3B8', marginTop: '1px' }}>{card.sub}</div>
                  </div>
                </motion.button>
              );
            })}
          </section>

          {/* ROW 2: GLOBAL TRADE OVERVIEW (MAP + REGION LIST) + SHIPMENT TREND SPLINES */}
          <div className="kpl-rpt-mid-grid">
            {/* LEFT CARD: GLOBAL TRADE OVERVIEW */}
            <article className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Globe2 size={14} color="#EA580C" />
                  </span>
                  <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                    Global Trade Overview
                  </h2>
                </div>
                {selectedRegion && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegion('')}
                    style={{ border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', borderRadius: '9999px', padding: '2px 9px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Clear: {selectedRegion}
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.32fr 0.68fr', gap: '12px', alignItems: 'center', flex: 1 }}>
                {/* World Map with Curved Freight Route Arcs */}
                <div
                  style={{
                    position: 'relative',
                    height: '205px',
                    borderRadius: '12px',
                    background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF4FB 100%)',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src="/KPL_Background_Fitted.png"
                    alt="Global trade corridor routes map"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.72 }}
                  />
                  <svg viewBox="0 0 360 205" width="100%" height="100%" style={{ position: 'relative', zIndex: 1 }} aria-hidden="true">
                    <path d="M86,78 Q138,32 190,68" fill="none" stroke="#F97316" strokeWidth="1.5" strokeDasharray="3 3" />
                    <path d="M190,68 Q230,52 268,98" fill="none" stroke="#F97316" strokeWidth="1.5" strokeDasharray="3 3" />
                    <path d="M86,78 Q175,135 268,98" fill="none" stroke="#FB923C" strokeWidth="1.2" opacity="0.7" />
                    <path d="M268,98 Q284,132 290,152" fill="none" stroke="#EA580C" strokeWidth="1.2" opacity="0.7" />
                  </svg>
                  {GLOBAL_TRADE_REGIONS.map((reg) => {
                    const active = selectedRegion === reg.key || hoveredRegion === reg.key;
                    return (
                      <button
                        key={reg.key}
                        type="button"
                        title={`${reg.label}: ${reg.pct.toFixed(1)}% (${reg.shipments} shipments)`}
                        onMouseEnter={() => setHoveredRegion(reg.key)}
                        onMouseLeave={() => setHoveredRegion(null)}
                        onClick={() => setSelectedRegion((prev) => (prev === reg.key ? '' : reg.key))}
                        style={{
                          position: 'absolute',
                          left: `${reg.xPct}%`,
                          top: `${reg.yPct}%`,
                          transform: `translate(-50%, -50%) scale(${active ? 1.25 : 1})`,
                          width: active ? '14px' : '11px',
                          height: active ? '14px' : '11px',
                          borderRadius: '50%',
                          border: '2px solid #FFFFFF',
                          background: '#EA580C',
                          boxShadow: active ? '0 0 0 6px rgba(234, 88, 12, 0.25)' : '0 2px 6px rgba(15,23,42,0.2)',
                          cursor: 'pointer',
                          padding: 0,
                          zIndex: 2,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Regional Shares Legend */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {GLOBAL_TRADE_REGIONS.map((reg) => {
                    const active = selectedRegion === reg.key;
                    return (
                      <button
                        key={reg.key}
                        type="button"
                        onMouseEnter={() => setHoveredRegion(reg.key)}
                        onMouseLeave={() => setHoveredRegion(null)}
                        onClick={() => setSelectedRegion((prev) => (prev === reg.key ? '' : reg.key))}
                        style={{
                          border: active ? `1px solid ${reg.color}` : '1px solid #F1F5F9',
                          background: active ? '#FFF7ED' : '#FAFBFD',
                          borderRadius: '9px',
                          padding: '7px 9px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: reg.color }} />
                          {reg.label}
                        </span>
                        <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', paddingLeft: '14px' }}>
                          {reg.pct.toFixed(1)}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>

            {/* RIGHT CARD: SHIPMENT TREND MULTI-SPLINE CHART */}
            <article className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px', overflow: 'visible' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={14} color="#EA580C" />
                  </span>
                  <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                    Shipment Trend
                  </h2>
                </div>

                {/* 6 Months | 1 Year | Custom Switcher */}
                <div style={{ display: 'inline-flex', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '9px', padding: '2px', gap: '3px' }}>
                  {['6 Months', '1 Year', 'Custom'].map((modeBtn) => {
                    const active = trendMode === modeBtn;
                    return (
                      <button
                        key={modeBtn}
                        ref={modeBtn === 'Custom' ? customBtnRef : undefined}
                        type="button"
                        onClick={() => {
                          setTrendMode(modeBtn);
                          if (modeBtn === 'Custom') {
                            setCustomAnchorRect(customBtnRef.current?.getBoundingClientRect() || null);
                            setCustomPopoverOpen(true);
                          }
                        }}
                        style={{
                          border: 'none',
                          borderRadius: '7px',
                          padding: '5px 11px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          background: active ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : 'transparent',
                          color: active ? '#FFFFFF' : '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        {modeBtn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {customPopoverOpen && (
                <CustomDateRangePopover
                  anchorRect={customAnchorRect}
                  initialRange={customRange}
                  defaultRange={{ start: '2025-07-01', end: '2025-12-31' }}
                  onApply={(range) => {
                    setCustomRange(range);
                    setCustomPopoverOpen(false);
                    showToast(`Custom range applied: ${formatShortDate(range.start)} – ${formatShortDate(range.end)}`);
                  }}
                  onClose={() => setCustomPopoverOpen(false)}
                />
              )}

              <div style={{ position: 'relative', minHeight: '165px' }}>
                <svg viewBox="0 0 530 165" width="100%" height="165" role="img" aria-label="Exports and Imports monthly spline trend">
                  <defs>
                    <linearGradient id="rptExpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EA580C" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#EA580C" stopOpacity="0.01" />
                    </linearGradient>
                    <linearGradient id="rptImpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[
                    { label: '1,000', y: 20 },
                    { label: '750', y: 51.5 },
                    { label: '500', y: 83 },
                    { label: '250', y: 114.5 },
                    { label: '0', y: 146 },
                  ].map((g) => (
                    <g key={g.label}>
                      <text x="40" y={g.y + 3} textAnchor="end" fontSize="10" fill="#64748B" fontWeight="700">{g.label}</text>
                      <line x1="48" y1={g.y} x2="516" y2={g.y} stroke="#EEF2F7" strokeWidth="1" />
                    </g>
                  ))}

                  {showExportsLine && (
                    <>
                      <path d={chartGeometry.expArea} fill="url(#rptExpGrad)" />
                      <path d={chartGeometry.expPath} fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
                      {chartGeometry.expPts.map((p, i) => (
                        <circle key={`exp-${i}`} cx={p.x} cy={p.y} r={hoveredPointIdx === i ? 4.8 : 3.4} fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.6" />
                      ))}
                    </>
                  )}

                  {showImportsLine && (
                    <>
                      <path d={chartGeometry.impArea} fill="url(#rptImpGrad)" />
                      <path d={chartGeometry.impPath} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
                      {chartGeometry.impPts.map((p, i) => (
                        <circle key={`imp-${i}`} cx={p.x} cy={p.y} r={hoveredPointIdx === i ? 4.8 : 3.4} fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.6" />
                      ))}
                    </>
                  )}

                  {chartGeometry.expPts.map((p, idx) => (
                    <g key={p.label}>
                      {hoveredPointIdx === idx && (
                        <line x1={p.x} y1="20" x2={p.x} y2="146" stroke="#FDBA74" strokeWidth="1.2" strokeDasharray="3 2" />
                      )}
                      <text x={p.x} y="161" textAnchor="middle" fontSize="10.5" fill={hoveredPointIdx === idx ? '#EA580C' : '#475569'} fontWeight="700">
                        {p.label}
                      </text>
                      <rect
                        x={p.x - 32}
                        y="10"
                        width="64"
                        height="152"
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredPointIdx(idx)}
                        onMouseLeave={() => setHoveredPointIdx(null)}
                      />
                    </g>
                  ))}
                </svg>

                {hoveredPointIdx !== null && trendPoints[hoveredPointIdx] && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '8px',
                      background: '#0F172A',
                      color: '#FFFFFF',
                      padding: '4px 10px',
                      borderRadius: '7px',
                      fontSize: '10.5px',
                      fontWeight: '700',
                      pointerEvents: 'none',
                      boxShadow: '0 6px 14px rgba(15,23,42,0.22)',
                    }}
                  >
                    {trendPoints[hoveredPointIdx].label}: Exports {trendPoints[hoveredPointIdx].exports} · Imports {trendPoints[hoveredPointIdx].imports}
                  </div>
                )}
              </div>

              {/* LEGEND TOGGLES */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', borderTop: '1px solid #F1F5F9', paddingTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowExportsLine((p) => !p)}
                  style={{ border: 'none', background: 'transparent', fontSize: '11.5px', fontWeight: '700', color: showExportsLine ? '#334155' : '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#EA580C' }} /> Exports
                </button>
                <button
                  type="button"
                  onClick={() => setShowImportsLine((p) => !p)}
                  style={{ border: 'none', background: 'transparent', fontSize: '11.5px', fontWeight: '700', color: showImportsLine ? '#334155' : '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#2563EB' }} /> Imports
                </button>
              </div>
            </article>
          </div>

          {/* ROW 3: TRADE BY MODE DONUT + TOP TRADING COUNTRIES + RECENT ACTIVITIES */}
          <div className="kpl-rpt-bottom-grid">
            {/* BOTTOM CARD 1: TRADE BY MODE */}
            <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ship size={13.5} color="#EA580C" />
                  </span>
                  <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                    Trade by Mode
                  </h3>
                </div>
                {selectedModeKey && (
                  <button
                    type="button"
                    onClick={() => setSelectedModeKey('')}
                    style={{ border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', borderRadius: '9999px', padding: '2px 8px', fontSize: '10.5px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Reset
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flex: 1 }}>
                <svg width="132" height="132" viewBox="0 0 124 124" style={{ flexShrink: 0 }} role="img" aria-label="Trade volume distribution by mode donut">
                  <circle cx="62" cy="62" r={modeDonutR} fill="none" stroke="#F1F5F9" strokeWidth="19" />
                  <g transform="rotate(-90 62 62)">
                    {modeSlices.map((sl) => {
                      const activeKey = hoveredModeKey || selectedModeKey;
                      const hi = activeKey === sl.key;
                      return (
                        <circle
                          key={sl.key}
                          cx="62"
                          cy="62"
                          r={modeDonutR}
                          fill="none"
                          stroke={sl.color}
                          strokeWidth={hi ? 23 : 19}
                          strokeDasharray={`${sl.dashLen} ${modeDonutC}`}
                          strokeDashoffset={sl.dashOffset}
                          opacity={activeKey && !hi ? 0.42 : 1}
                          style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease, opacity 0.16s ease' }}
                          onMouseEnter={() => setHoveredModeKey(sl.key)}
                          onMouseLeave={() => setHoveredModeKey(null)}
                          onClick={() => setSelectedModeKey((prev) => (prev === sl.key ? '' : sl.key))}
                        />
                      );
                    })}
                  </g>
                  <text x="62" y="59" textAnchor="middle" style={{ fontSize: '17px', fontWeight: '800', fill: '#0F172A' }}>
                    {activeModeObj ? `${activeModeObj.pct.toFixed(0)}%` : '1,248'}
                  </text>
                  <text x="62" y="73" textAnchor="middle" style={{ fontSize: '9.5px', fontWeight: '700', fill: '#64748B' }}>
                    {activeModeObj ? activeModeObj.label.slice(0, 14) : 'Total'}
                  </text>
                </svg>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                  {modeSlices.map((sl) => {
                    const active = selectedModeKey === sl.key;
                    return (
                      <button
                        key={sl.key}
                        type="button"
                        onMouseEnter={() => setHoveredModeKey(sl.key)}
                        onMouseLeave={() => setHoveredModeKey(null)}
                        onClick={() => setSelectedModeKey((prev) => (prev === sl.key ? '' : sl.key))}
                        style={{
                          border: active ? `1px solid ${sl.color}` : '1px solid transparent',
                          background: active ? '#FFF7ED' : 'transparent',
                          borderRadius: '7px',
                          padding: '4px 6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '5px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                          <span style={{ width: '7.5px', height: '7.5px', borderRadius: '50%', background: sl.color }} />
                          {sl.label}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                          {sl.pct.toFixed(1)}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>

            {/* BOTTOM CARD 2: TOP TRADING COUNTRIES */}
            <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Flag size={13.5} color="#EA580C" />
                </span>
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Top Trading Countries
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', flex: 1, justifyContent: 'center' }}>
                {filteredCountries.map((c) => (
                  <button
                    key={c.country}
                    type="button"
                    onClick={() => setSelectedCountryDetail(c)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '3px 4px',
                      borderRadius: '7px',
                      display: 'grid',
                      gridTemplateColumns: '16px 104px 1fr 42px',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: '800', color: c.rank === 2 ? '#EA580C' : '#334155' }}>{c.rank}</span>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: c.rank === 2 ? '#C2410C' : '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.country}
                    </span>
                    <div style={{ height: '7px', borderRadius: '9999px', background: '#F1F5F9', overflow: 'hidden' }}>
                      <div style={{ width: `${c.barPct}%`, height: '100%', borderRadius: '9999px', background: c.color }} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                      {c.pct.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </article>

            {/* BOTTOM CARD 3: RECENT ACTIVITIES */}
            <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={13.5} color="#EA580C" />
                  </span>
                  <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                    Recent Activities
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSection?.('audit-logs')}
                  style={{ border: 'none', background: 'transparent', color: '#2563EB', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  View All →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'center' }}>
                {REPORT_RECENT_ACTIVITIES.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setSelectedActivityDetail(act)}
                    style={{
                      border: 'none',
                      background: '#FAFBFD',
                      padding: '6px 8px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EA580C', flexShrink: 0 }} />
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.text}
                      </span>
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: '500', color: '#64748B', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {act.time}
                    </span>
                  </button>
                ))}
              </div>
            </article>
          </div>
        </>
      )}

      {/* ====================================================================
       * TAB 2: SHIPMENT REPORTS
       * ==================================================================== */}
      {normalizedTab === 'reports-shipments' && (
        <section className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ship size={14} color="#EA580C" />
              </span>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                Shipment Reports Ledger
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={13.5} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="kpl-rpt-ship-search"
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Search ID, corridor..."
                  style={{ height: '35px', width: '190px', padding: '0 10px 0 30px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#F8FAFC', fontSize: '12px' }}
                />
              </div>

              <CustomerDropdown
                id="rpt-ship-dir"
                triggerAriaLabel="Filter Shipment Direction"
                listboxAriaLabel="Direction options"
                value={reportDirFilter}
                options={['All Directions', 'Export', 'Import']}
                isOpen={openDropdown === 'dir'}
                onToggle={() => setOpenDropdown((p) => (p === 'dir' ? null : 'dir'))}
                onSelect={(v) => {
                  setReportDirFilter(v);
                  setOpenDropdown(null);
                }}
                minWidth="136px"
                portalMenu
              />

              <CustomerDropdown
                id="rpt-ship-mode"
                triggerAriaLabel="Filter Freight Mode"
                listboxAriaLabel="Mode options"
                value={reportModeFilter}
                options={['All Modes', 'Ocean Freight', 'Air Freight', 'Land Freight']}
                isOpen={openDropdown === 'mode'}
                onToggle={() => setOpenDropdown((p) => (p === 'mode' ? null : 'mode'))}
                onSelect={(v) => {
                  setReportModeFilter(v);
                  setOpenDropdown(null);
                }}
                minWidth="138px"
                portalMenu
              />

              <button
                type="button"
                onClick={() => {
                  setReportSearch('');
                  setReportDirFilter('All Directions');
                  setReportModeFilter('All Modes');
                }}
                style={{ height: '35px', padding: '0 12px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          <div style={{ border: '1px solid #EEF2F7', borderRadius: '12px', overflow: 'hidden' }}>
            <div className="kpl-rpt-table-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#F8FAFC', zIndex: 2 }}>
                  <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Shipment ID</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Direction</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Mode</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Corridor</th>
                    <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Value</th>
                    <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Margin</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Inspect</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShipmentReports.map((r) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #F1F5F9', background: '#FFFFFF' }}>
                      <td style={{ padding: '11px 12px', fontSize: '12.5px', fontWeight: '800', color: '#2563EB' }}>{r.shipmentId}</td>
                      <td style={{ padding: '11px 10px', fontSize: '12px', fontWeight: '700', color: r.direction === 'Export' ? '#EA580C' : '#2563EB' }}>{r.direction}</td>
                      <td style={{ padding: '11px 10px', fontSize: '12px', color: '#334155', fontWeight: '600' }}>{r.mode}</td>
                      <td style={{ padding: '11px 10px', fontSize: '12px', color: '#0F172A', fontWeight: '700' }}>{r.corridor}</td>
                      <td style={{ padding: '11px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>${r.cargoValueUsd.toLocaleString()}</td>
                      <td style={{ padding: '11px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '800', color: '#16A34A' }}>{r.marginPct}</td>
                      <td style={{ padding: '11px 10px' }}>
                        <span style={{ padding: '2px 9px', borderRadius: '9999px', fontSize: '11px', fontWeight: '700', background: r.status === 'Delivered' || r.status === 'Cleared' ? '#ECFDF5' : '#FFF7ED', color: r.status === 'Delivered' || r.status === 'Cleared' ? '#15803D' : '#C2410C' }}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => setInspectedReport(r)}
                          style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        >
                          <Eye size={13.5} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
       * TAB 3: TRADE ANALYTICS
       * ==================================================================== */}
      {normalizedTab === 'reports-trade' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
          <article className="kpl-admin-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={16} color="#EA580C" />
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                HS Commodity Mix & Value Share
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              {COMMODITY_ANALYTICS_MIX.map((item) => (
                <div key={item.hsCode} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #EEF2F7', background: '#FAFBFD' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                      <span style={{ color: item.color, marginRight: '6px' }}>{item.hsCode}</span>
                      {item.name}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#16A34A' }}>{item.yoy}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ flex: 1, height: '8px', borderRadius: '9999px', background: '#E2E8F0', overflow: 'hidden' }}>
                      <div style={{ width: `${item.share * 2.6}%`, height: '100%', background: item.color, borderRadius: '9999px' }} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#334155', minWidth: '88px', textAlign: 'right' }}>
                      {item.share}% · {item.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="kpl-admin-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe2 size={16} color="#EA580C" />
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                Regional Trade Balance & Corridor Summary
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {GLOBAL_TRADE_REGIONS.map((r) => (
                <div key={r.key} style={{ padding: '12px 14px', borderRadius: '11px', border: '1px solid #EEF2F7', background: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A' }}>{r.label} Corridor</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{r.shipments} dispatches · {r.pct}% global share</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '15px', fontWeight: '800', color: '#EA580C' }}>{r.value}</div>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#16A34A' }}>Verified Volume</div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* ====================================================================
       * TAB 4: PERFORMANCE REPORTS
       * ==================================================================== */}
      {normalizedTab === 'reports-performance' && (
        <section className="kpl-admin-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={17} color="#EA580C" />
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                Carrier SLA & Customs Turnaround Benchmarks
              </h2>
            </div>
            <span style={{ padding: '4px 10px', borderRadius: '9999px', background: '#ECFDF5', color: '#15803D', fontSize: '11.5px', fontWeight: '800' }}>
              96.4% Composite SLA Compliance
            </span>
          </div>

          <div style={{ border: '1px solid #EEF2F7', borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#F8FAFC' }}>
                <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Carrier / Forwarder</th>
                  <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Primary Corridor</th>
                  <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>On-Time SLA %</th>
                  <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Avg Port Dwell</th>
                  <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Claims Rate</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Tier</th>
                </tr>
              </thead>
              <tbody>
                {PERFORMANCE_REPORTS_CARRIERS.map((c) => (
                  <tr key={c.carrier} style={{ borderBottom: '1px solid #F1F5F9', background: '#FFFFFF' }}>
                    <td style={{ padding: '11px 12px', fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>{c.carrier}</td>
                    <td style={{ padding: '11px 10px', fontSize: '12px', color: '#475569' }}>{c.corridor}</td>
                    <td style={{ padding: '11px 10px', textAlign: 'right', fontSize: '12.5px', fontWeight: '800', color: '#16A34A' }}>{c.onTimePct}%</td>
                    <td style={{ padding: '11px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#334155' }}>{c.dwellHrs}</td>
                    <td style={{ padding: '11px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#334155' }}>{c.claimsRate}</td>
                    <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                      <span style={{ padding: '2px 9px', borderRadius: '9999px', fontSize: '11px', fontWeight: '700', background: c.rating === 'Review' ? '#FEF2F2' : '#FFF7ED', color: c.rating === 'Review' ? '#DC2626' : '#EA580C' }}>
                        {c.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* INSPECT COUNTRY CORRIDOR DIALOG */}
      {(selectedCountryDetail || selectedActivityDetail || inspectedReport) &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => {
              setSelectedCountryDetail(null);
              setSelectedActivityDetail(null);
              setInspectedReport(null);
            }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.52)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
          >
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '460px', background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
              <div style={{ background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '15px', fontWeight: '800' }}>
                  {selectedCountryDetail
                    ? `${selectedCountryDetail.country} Trade Summary`
                    : inspectedReport
                      ? `${inspectedReport.shipmentId} Report Breakdown`
                      : `${selectedActivityDetail.ref} Event Detail`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountryDetail(null);
                    setSelectedActivityDetail(null);
                    setInspectedReport(null);
                  }}
                  style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', borderRadius: '7px', width: '28px', height: '28px', cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12.5px', color: '#334155' }}>
                {selectedCountryDetail && (
                  <>
                    <div><strong>Trade Share:</strong> {selectedCountryDetail.pct}% ({selectedCountryDetail.value})</div>
                    <div><strong>Primary Corridor:</strong> {selectedCountryDetail.topLane}</div>
                    <div><strong>Region:</strong> {selectedCountryDetail.region}</div>
                  </>
                )}
                {inspectedReport && (
                  <>
                    <div><strong>Direction / Mode:</strong> {inspectedReport.direction} · {inspectedReport.mode}</div>
                    <div><strong>Corridor:</strong> {inspectedReport.corridor}</div>
                    <div><strong>Cargo Value / Margin:</strong> ${inspectedReport.cargoValueUsd.toLocaleString()} ({inspectedReport.marginPct})</div>
                    <div><strong>Transit Time / Status:</strong> {inspectedReport.transitDays} · {inspectedReport.status}</div>
                  </>
                )}
                {selectedActivityDetail && (
                  <>
                    <div><strong>Category:</strong> {selectedActivityDetail.category} ({selectedActivityDetail.time})</div>
                    <div><strong>Summary:</strong> {selectedActivityDetail.text}</div>
                    <div style={{ padding: '10px', borderRadius: '9px', background: '#FAFBFD', border: '1px solid #E2E8F0' }}>{selectedActivityDetail.detail}</div>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      <AdminFloatingToast message={toastMsg} onDismiss={() => setToastMsg('')} />
    </div>
  );
};
