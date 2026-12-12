import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Check,
  Star,
  BarChart3,
  TrendingUp,
  Award,
  AlertTriangle,
  Globe2,
  Calendar,
  RefreshCw,
  Download,
  Printer,
  X,
  CheckCircle2,
  Eye,
  Send,
} from 'lucide-react';
import {
  PARTNER_TYPES,
  PARTNER_REGIONS,
  PARTNER_STATUSES,
  PARTNER_KPI_BASELINE,
  PARTNER_DIRECTORY_SEED,
  PARTNER_PERFORMANCE_TREND_SERIES,
  PARTNER_TYPE_PERFORMANCE_SCORES,
  PARTNER_AT_RISK_SEED,
  PARTNER_REGIONAL_SLA_SCORES,
} from './partnerData';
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

const TREND_SERIES_META = [
  { key: 'overall', label: 'Overall', color: '#1E3A5F' },
  { key: 'forwarders', label: 'Freight Forwarders', color: '#2563EB' },
  { key: 'shipping', label: 'Shipping Lines', color: '#EA580C' },
  { key: 'carriers', label: 'Carriers', color: '#16A34A' },
];

export const AdminPartnerAnalyticsView = ({
  partners,
  onInspectPartnerById,
  onNotify,
}) => {
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const [period, setPeriod] = useState('Last 6 Months');
  const [typeFilter, setTypeFilter] = useState('Partner Type');
  const [regionFilter, setRegionFilter] = useState('Region');
  const [statusFilter, setStatusFilter] = useState('Status');

  const [openMenu, setOpenMenu] = useState(null);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);
  const [visibleLines, setVisibleLines] = useState({
    overall: true,
    forwarders: true,
    shipping: true,
    carriers: true,
  });

  const [hoveredTypeKey, setHoveredTypeKey] = useState(null);
  const [hoveredRegionKey, setHoveredRegionKey] = useState(null);
  const [riskRecords, setRiskRecords] = useState(PARTNER_AT_RISK_SEED);
  const [riskModalOpen, setRiskModalOpen] = useState(false);
  const [riskFilterIssue, setRiskFilterIssue] = useState('All Issues');
  const [activeRiskDetail, setActiveRiskDetail] = useState(null);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const rootRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (e.target.closest?.('[data-kpl-dropdown-portal="true"]')) return;
      if (openMenu && rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [openMenu]);

  const kpiStats = useMemo(() => {
    const netDelta = partners.length - PARTNER_DIRECTORY_SEED.length;
    const highBase = 98 + Math.max(0, partners.filter((p) => Number(p.performanceScore || 0) >= 94).length - 7);
    const unresolvedSeedRisks = riskRecords.filter((r) => !r.resolved).length;
    const riskBase = Math.max(0, 32 - (PARTNER_AT_RISK_SEED.length - unresolvedSeedRisks));
    const avgBase =
      partners.length > 0
        ? (
            92.4 +
            (partners.reduce((s, p) => s + Number(p.performanceScore || 92.4), 0) / partners.length - 93.8) * 0.15
          ).toFixed(1)
        : '92.4';
    return {
      total: PARTNER_KPI_BASELINE.totalPartners + netDelta,
      high: highBase,
      atRisk: riskBase,
      avgScore: avgBase,
    };
  }, [partners, riskRecords]);

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      if (typeFilter !== 'Partner Type' && typeFilter !== 'All Types' && p.type !== typeFilter) return false;
      if (regionFilter !== 'Region' && regionFilter !== 'All Regions') {
        if (regionFilter === 'Others') {
          if (['Asia', 'Europe', 'North America'].includes(p.region)) return false;
        } else if (p.region !== regionFilter) {
          return false;
        }
      }
      if (statusFilter !== 'Status' && statusFilter !== 'All Status' && p.status !== statusFilter) return false;
      if (selectedKpi === 'high' && Number(p.performanceScore || 0) < 94) return false;
      return true;
    });
  }, [partners, typeFilter, regionFilter, statusFilter, selectedKpi]);

  const topPerformers = useMemo(() => {
    return [...filteredPartners]
      .sort((a, b) => Number(b.performanceScore || 0) - Number(a.performanceScore || 0))
      .slice(0, 6);
  }, [filteredPartners]);

  const displayedAtRisk = useMemo(() => {
    const fromLiveLow = partners
      .filter((p) => p.status === 'Inactive' || Number(p.performanceScore || 100) < 91)
      .map((p) => ({
        id: `live-risk-${p.id}`,
        partnerId: p.partnerId,
        name: p.name,
        type: p.type,
        region: p.region,
        issue: p.status === 'Inactive' ? 'Tariff Inactive Hold' : 'Low Performance',
        score: Number(p.performanceScore || 88),
        slaDelta: '-3.8%',
        notes: p.notes || 'SLA threshold monitoring triggered.',
        resolved: false,
      }));
    const merged = [...riskRecords.filter((r) => !r.resolved), ...fromLiveLow];
    return merged.filter((r) => {
      if (typeFilter !== 'Partner Type' && typeFilter !== 'All Types' && r.type !== typeFilter) return false;
      if (regionFilter !== 'Region' && regionFilter !== 'All Regions' && r.region !== regionFilter) return false;
      return true;
    });
  }, [riskRecords, partners, typeFilter, regionFilter]);

  const trendSeries = PARTNER_PERFORMANCE_TREND_SERIES[period] || PARTNER_PERFORMANCE_TREND_SERIES['Last 6 Months'];

  const donutR = 46;
  const donutC = 2 * Math.PI * donutR;
  const donutSlices = useMemo(() => {
    let offset = 0;
    return PARTNER_TYPE_PERFORMANCE_SCORES.map((item) => {
      const dashLen = (item.sharePct / 100) * donutC;
      const dashOffset = -(offset / 100) * donutC;
      offset += item.sharePct;
      return { ...item, dashLen, dashOffset };
    });
  }, [donutC]);

  const activeDonutItem = donutSlices.find(
    (s) => s.key === hoveredTypeKey || s.filterType === typeFilter
  );

  const handleRefresh = () => {
    setTypeFilter('Partner Type');
    setRegionFilter('Region');
    setStatusFilter('Status');
    setSelectedKpi(null);
    setHoveredMonthIdx(null);
    onNotify?.('Partner performance telemetry refreshed across all trade corridors.');
  };

  const handleExportCsv = () => {
    const header = ['Partner ID', 'Partner Name', 'Type', 'Region', 'Status', 'Performance Score %'];
    const rows = filteredPartners.map((p) => [
      p.partnerId,
      p.name,
      p.type,
      p.region,
      p.status,
      Number(p.performanceScore || 0).toFixed(1),
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kpl-partner-performance-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore sandbox download constraint
    }
    onNotify?.(`Exported Performance Scorecard CSV for ${filteredPartners.length} partner(s).`);
  };

  const handleResolveRisk = (riskId) => {
    const target = riskRecords.find((r) => r.id === riskId);
    setRiskRecords((prev) => prev.map((r) => (r.id === riskId ? { ...r, resolved: true } : r)));
    if (activeRiskDetail?.id === riskId) setActiveRiskDetail(null);
    onNotify?.(`SLA mitigation completed for ${target?.name || 'partner'}.`);
  };

  const buildPerfPrintHtml = () => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>KPL Partner Performance Scorecard</title>
<style>
  @page { size: A4 landscape; margin: 14mm; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0F172A; margin: 0; padding: 16px; }
  h1 { color: #EA580C; margin: 0 0 6px; font-size: 20px; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 11.5px; }
  th { background: #EA580C; color: #FFFFFF; padding: 8px; text-align: left; }
  td { padding: 7px 8px; border-bottom: 1px solid #E2E8F0; }
</style></head><body>
  <h1>KPL Partner Performance Analytics Scorecard (${escapeHtmlSafe(period)})</h1>
  <div>Overall Mean SLA: <strong>${kpiStats.avgScore}%</strong> · High Performers: <strong>${kpiStats.high}</strong> · At Risk: <strong>${kpiStats.atRisk}</strong></div>
  <table><thead><tr><th>Partner ID</th><th>Partner Name</th><th>Partner Type</th><th>Region</th><th>Status</th><th>Performance Score</th></tr></thead>
  <tbody>${topPerformers.map((p) => `<tr><td>${escapeHtmlSafe(p.partnerId)}</td><td>${escapeHtmlSafe(p.name)}</td><td>${escapeHtmlSafe(p.type)}</td><td>${escapeHtmlSafe(p.region)}</td><td>${escapeHtmlSafe(p.status)}</td><td>${Number(p.performanceScore || 0).toFixed(1)}%</td></tr>`).join('')}</tbody></table>
</body></html>`;

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-prt-perf-mid {
          display: grid;
          grid-template-columns: minmax(0, 1.52fr) minmax(290px, 0.96fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-perf-bottom {
          display: grid;
          grid-template-columns: minmax(320px, 1.24fr) minmax(270px, 0.98fr) minmax(250px, 0.9fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-perf-scroll {
          max-height: 215px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-prt-perf-scroll::-webkit-scrollbar { display: none; }
        @media (max-width: 1180px) {
          .kpl-prt-perf-mid,
          .kpl-prt-perf-bottom {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ROW 1: 4 WEBSITE-ORANGE KPI CARDS (NONE SELECTED BY DEFAULT) */}
      <section className="kpl-admin-kpi-grid" aria-label="Partner Performance Analytics KPIs">
        {[
          { id: 'total', label: 'Total Partners', val: kpiStats.total.toLocaleString(), trend: '↑ 6.1%', up: true, sub: 'vs last month', Icon: Users },
          { id: 'high', label: 'High Performing Partners', val: kpiStats.high.toLocaleString(), trend: '↑ 8.2%', up: true, sub: 'vs last month', Icon: Check },
          { id: 'risk', label: 'At Risk Partners', val: kpiStats.atRisk.toLocaleString(), trend: '↓ 3.1%', up: false, sub: 'vs last month', Icon: Star },
          { id: 'avg', label: 'Average Performance Score', val: `${kpiStats.avgScore}%`, trend: '↑ 1.5%', up: true, sub: 'vs last month', Icon: BarChart3 },
        ].map((card) => {
          const isSel = selectedKpi === card.id;
          const isHov = hoveredKpi === card.id;
          const IconComp = card.Icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              aria-pressed={isSel}
              whileHover={{ y: -2.5 }}
              onMouseEnter={() => setHoveredKpi(card.id)}
              onMouseLeave={() => setHoveredKpi(null)}
              onClick={() => {
                if (card.id === 'risk') {
                  setRiskModalOpen(true);
                  return;
                }
                setSelectedKpi((prev) => (prev === card.id ? null : card.id));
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
                <IconComp size={20} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {card.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '7px', marginTop: '2px' }}>
                  <span style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>{card.val}</span>
                  <span style={{ fontSize: '11.5px', fontWeight: '700', color: card.up ? '#16A34A' : '#DC2626' }}>{card.trend}</span>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#94A3B8', marginTop: '1px' }}>{card.sub}</div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* ROW 2: FILTER STRIP (PERIOD, TYPE, REGION, STATUS, REFRESH, EXPORT REPORT) */}
      <div className="kpl-admin-card" style={{ padding: '11px 14px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', overflow: 'visible' }}>
        <CustomerDropdown
          id="prt-perf-period"
          triggerAriaLabel="Select Performance Period"
          listboxAriaLabel="Performance period options"
          value={period}
          options={['Last 6 Months', 'Last 12 Months', 'Last Quarter']}
          isOpen={openMenu === 'period'}
          onToggle={() => setOpenMenu((p) => (p === 'period' ? null : 'period'))}
          onSelect={(v) => {
            setPeriod(v);
            setOpenMenu(null);
          }}
          icon={Calendar}
          minWidth="148px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-perf-type"
          triggerAriaLabel="Filter analytics by Partner Type"
          listboxAriaLabel="Partner type options"
          value={typeFilter}
          options={['Partner Type', 'All Types', ...PARTNER_TYPES]}
          isOpen={openMenu === 'type'}
          onToggle={() => setOpenMenu((p) => (p === 'type' ? null : 'type'))}
          onSelect={(v) => {
            setTypeFilter(v);
            setOpenMenu(null);
          }}
          minWidth="142px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-perf-region"
          triggerAriaLabel="Filter analytics by Region"
          listboxAriaLabel="Region options"
          value={regionFilter}
          options={['Region', 'All Regions', ...PARTNER_REGIONS]}
          isOpen={openMenu === 'region'}
          onToggle={() => setOpenMenu((p) => (p === 'region' ? null : 'region'))}
          onSelect={(v) => {
            setRegionFilter(v);
            setOpenMenu(null);
          }}
          minWidth="122px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-perf-status"
          triggerAriaLabel="Filter analytics by Status"
          listboxAriaLabel="Status options"
          value={statusFilter}
          options={['Status', 'All Status', ...PARTNER_STATUSES]}
          isOpen={openMenu === 'status'}
          onToggle={() => setOpenMenu((p) => (p === 'status' ? null : 'status'))}
          onSelect={(v) => {
            setStatusFilter(v);
            setOpenMenu(null);
          }}
          minWidth="112px"
          portalMenu
        />

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleRefresh}
            style={{
              height: '36px',
              padding: '0 16px',
              borderRadius: '9px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '12.5px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 5px 12px rgba(234, 88, 12, 0.24)',
            }}
          >
            <RefreshCw size={13.5} />
            Refresh
          </button>

          <CustomerDropdown
            id="prt-perf-export"
            triggerAriaLabel="Export Partner Performance Report"
            listboxAriaLabel="Export options"
            value="Export Report"
            options={[
              { value: 'csv', label: 'Export CSV Scorecard', icon: Download },
              { value: 'print', label: 'Print Performance Summary', icon: Printer },
            ]}
            isOpen={openMenu === 'export'}
            onToggle={() => setOpenMenu((p) => (p === 'export' ? null : 'export'))}
            onSelect={(opt) => {
              const chosen = typeof opt === 'object' ? opt.value : opt;
              setOpenMenu(null);
              if (chosen === 'csv') handleExportCsv();
              if (chosen === 'print') setPrintPreviewOpen(true);
            }}
            icon={Download}
            minWidth="148px"
            portalMenu
          />
        </div>
      </div>

      {/* ROW 3: PERFORMANCE TREND LINE CHART + PERFORMANCE BY PARTNER TYPE DONUT */}
      <div className="kpl-prt-perf-mid">
        {/* LEFT CARD: PERFORMANCE TREND MULTI-SERIES */}
        <article className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <BarChart3 size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Performance Trend
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '11px', flexWrap: 'wrap' }}>
              {TREND_SERIES_META.map((ser) => (
                <button
                  key={ser.key}
                  type="button"
                  onClick={() => setVisibleLines((p) => ({ ...p, [ser.key]: !p[ser.key] }))}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    fontSize: '11px',
                    fontWeight: '700',
                    color: visibleLines[ser.key] ? '#334155' : '#CBD5E1',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: visibleLines[ser.key] ? ser.color : '#CBD5E1' }} />
                  {ser.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ position: 'relative', minHeight: '165px' }}>
            <svg viewBox="0 0 520 165" width="100%" height="165" role="img" aria-label="Partner performance percentage trend chart">
              {[
                { label: '100%', val: 100, y: 18 },
                { label: '75%', val: 75, y: 50 },
                { label: '50%', val: 50, y: 82 },
                { label: '25%', val: 25, y: 114 },
                { label: '0%', val: 0, y: 146 },
              ].map((g) => (
                <g key={g.label}>
                  <text x="34" y={g.y + 3} textAnchor="end" fontSize="10" fill="#64748B" fontWeight="700">{g.label}</text>
                  <line x1="42" y1={g.y} x2="504" y2={g.y} stroke="#EEF2F7" strokeWidth="1" />
                </g>
              ))}

              {TREND_SERIES_META.map((ser) => {
                if (!visibleLines[ser.key]) return null;
                const count = Math.max(1, trendSeries.length - 1);
                const pts = trendSeries.map((pt, idx) => {
                  const x = 56 + (idx / count) * 432;
                  const y = 146 - (pt[ser.key] / 100) * 128;
                  return { x, y, val: pt[ser.key] };
                });
                return (
                  <g key={ser.key}>
                    <polyline
                      fill="none"
                      stroke={ser.color}
                      strokeWidth={ser.key === 'overall' ? 2.6 : 2.1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                    />
                    {pts.map((p, i) => (
                      <circle
                        key={`${ser.key}-${i}`}
                        cx={p.x}
                        cy={p.y}
                        r={hoveredMonthIdx === i ? 4.3 : 3}
                        fill="#FFFFFF"
                        stroke={ser.color}
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                );
              })}

              {trendSeries.map((pt, idx) => {
                const count = Math.max(1, trendSeries.length - 1);
                const x = 56 + (idx / count) * 432;
                return (
                  <g key={pt.month}>
                    {hoveredMonthIdx === idx && (
                      <line x1={x} y1="18" x2={x} y2="146" stroke="#FDBA74" strokeWidth="1.2" strokeDasharray="3 2" />
                    )}
                    <text x={x} y="161" textAnchor="middle" fontSize="10" fill={hoveredMonthIdx === idx ? '#EA580C' : '#64748B'} fontWeight="700">
                      {pt.month}
                    </text>
                    <rect
                      x={x - 28}
                      y="10"
                      width="56"
                      height="152"
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                      onMouseLeave={() => setHoveredMonthIdx(null)}
                      onClick={() => onNotify?.(`${pt.month}: Overall ${pt.overall}% · Forwarders ${pt.forwarders}% · Shipping ${pt.shipping}%`)}
                    />
                  </g>
                );
              })}
            </svg>

            {hoveredMonthIdx !== null && trendSeries[hoveredMonthIdx] && (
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
                  boxShadow: '0 6px 16px rgba(15,23,42,0.2)',
                }}
              >
                {trendSeries[hoveredMonthIdx].month}: Overall {trendSeries[hoveredMonthIdx].overall}% · FF {trendSeries[hoveredMonthIdx].forwarders}% · SL {trendSeries[hoveredMonthIdx].shipping}%
              </div>
            )}
          </div>
        </article>

        {/* RIGHT CARD: PERFORMANCE BY PARTNER TYPE DONUT */}
        <article className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Performance by Partner Type
              </h3>
            </div>
            {typeFilter !== 'Partner Type' && typeFilter !== 'All Types' && (
              <button
                type="button"
                onClick={() => setTypeFilter('Partner Type')}
                style={{ border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', borderRadius: '9999px', padding: '2px 8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
              >
                Clear
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flex: 1 }}>
            <svg width="144" height="144" viewBox="0 0 124 124" style={{ flexShrink: 0 }} role="img" aria-label="Performance score by partner type donut">
              <circle cx="62" cy="62" r={donutR} fill="none" stroke="#F1F5F9" strokeWidth="19" />
              <g transform="rotate(-90 62 62)">
                {donutSlices.map((sl) => {
                  const sel = hoveredTypeKey || (typeFilter !== 'Partner Type' && typeFilter !== 'All Types' ? donutSlices.find((x) => x.filterType === typeFilter)?.key : null);
                  const hi = sel === sl.key;
                  return (
                    <circle
                      key={sl.key}
                      cx="62"
                      cy="62"
                      r={donutR}
                      fill="none"
                      stroke={sl.color}
                      strokeWidth={hi ? 23 : 19}
                      strokeDasharray={`${sl.dashLen} ${donutC}`}
                      strokeDashoffset={sl.dashOffset}
                      opacity={sel && !hi ? 0.42 : 1}
                      style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease, opacity 0.16s ease' }}
                      onMouseEnter={() => setHoveredTypeKey(sl.key)}
                      onMouseLeave={() => setHoveredTypeKey(null)}
                      onClick={() => setTypeFilter((prev) => (prev === sl.filterType ? 'Partner Type' : sl.filterType))}
                    />
                  );
                })}
              </g>
              <text x="62" y="59" textAnchor="middle" style={{ fontSize: '17px', fontWeight: '800', fill: '#0F172A' }}>
                {activeDonutItem ? `${activeDonutItem.avgScore}%` : `${kpiStats.avgScore}%`}
              </text>
              <text x="62" y="73" textAnchor="middle" style={{ fontSize: '9px', fontWeight: '700', fill: '#64748B' }}>
                {activeDonutItem ? activeDonutItem.label.slice(0, 15) : 'Overall Avg'}
              </text>
            </svg>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              {donutSlices.map((sl) => {
                const active = typeFilter === sl.filterType;
                return (
                  <button
                    key={sl.key}
                    type="button"
                    onMouseEnter={() => setHoveredTypeKey(sl.key)}
                    onMouseLeave={() => setHoveredTypeKey(null)}
                    onClick={() => setTypeFilter((prev) => (prev === sl.filterType ? 'Partner Type' : sl.filterType))}
                    style={{
                      border: active ? `1px solid ${sl.color}` : '1px solid transparent',
                      background: active ? '#FFF7ED' : 'transparent',
                      borderRadius: '8px',
                      padding: '4px 7px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: sl.color, flexShrink: 0 }} />
                      {sl.label}
                    </span>
                    <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                      {sl.avgScore}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </div>

      {/* ROW 4: TOP PERFORMING PARTNERS + PARTNERS AT RISK + REGIONAL PERFORMANCE */}
      <div className="kpl-prt-perf-bottom">
        {/* BOTTOM CARD 1: TOP PERFORMING PARTNERS */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={14} color="#EA580C" />
            </span>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
              Top Performing Partners
            </h3>
          </div>

          <div className="kpl-prt-perf-scroll" style={{ border: '1px solid #EEF2F7', borderRadius: '10px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ position: 'sticky', top: 0, background: '#F8FAFC', zIndex: 2 }}>
                <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Partner Name</th>
                  <th style={{ padding: '8px 8px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Partner ID</th>
                  <th style={{ padding: '8px 8px', textAlign: 'right', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Score</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {topPerformers.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => onInspectPartnerById?.(p.partnerId)}
                    style={{ borderBottom: '1px solid #F1F5F9', cursor: 'pointer', background: '#FFFFFF' }}
                  >
                    <td style={{ padding: '9px 10px', fontSize: '12px', fontWeight: '700', color: '#0F172A', whiteSpace: 'nowrap' }}>{p.name}</td>
                    <td style={{ padding: '9px 8px', fontSize: '11.5px', fontWeight: '700', color: '#2563EB', whiteSpace: 'nowrap' }}>{p.partnerId}</td>
                    <td style={{ padding: '9px 8px', textAlign: 'right', fontSize: '12px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                      {Number(p.performanceScore || 0).toFixed(1)}%
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right' }}>
                      <svg width="46" height="16" viewBox="0 0 46 16" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                        <polyline fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" points="2,13 11,10 19,11 28,6 36,7 44,2" />
                      </svg>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* BOTTOM CARD 2: PARTNERS AT RISK */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle size={14} color="#EA580C" />
            </span>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
              Partners at Risk
            </h3>
          </div>

          <div style={{ border: '1px solid #EEF2F7', borderRadius: '10px', overflow: 'hidden', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#F8FAFC' }}>
                <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                  <th style={{ padding: '8px 9px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Partner Name</th>
                  <th style={{ padding: '8px 7px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Partner ID</th>
                  <th style={{ padding: '8px 9px', textAlign: 'right', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Issue</th>
                </tr>
              </thead>
              <tbody>
                {displayedAtRisk.slice(0, 3).map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setActiveRiskDetail(r)}
                    style={{ borderBottom: '1px solid #F1F5F9', cursor: 'pointer', background: '#FFFFFF' }}
                  >
                    <td style={{ padding: '9px 9px', fontSize: '12px', fontWeight: '700', color: '#0F172A', whiteSpace: 'nowrap' }}>{r.name}</td>
                    <td style={{ padding: '9px 7px', fontSize: '11.5px', fontWeight: '700', color: '#2563EB', whiteSpace: 'nowrap' }}>{r.partnerId}</td>
                    <td style={{ padding: '9px 9px', textAlign: 'right', fontSize: '11.5px', fontWeight: '700', color: '#C2410C', whiteSpace: 'nowrap' }}>{r.issue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => setRiskModalOpen(true)}
            style={{
              width: '100%',
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #FED7AA',
              background: '#FFF7ED',
              color: '#EA580C',
              fontSize: '12.5px',
              fontWeight: '800',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            View All At Risk Partners →
          </button>
        </article>

        {/* BOTTOM CARD 3: REGIONAL PERFORMANCE MAP */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Globe2 size={14} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Regional Performance
              </h3>
            </div>
            {regionFilter !== 'Region' && regionFilter !== 'All Regions' && (
              <button
                type="button"
                onClick={() => setRegionFilter('Region')}
                style={{ border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', borderRadius: '9999px', padding: '2px 8px', fontSize: '10.5px', fontWeight: '700', cursor: 'pointer' }}
              >
                Reset
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '10px', alignItems: 'center', flex: 1 }}>
            <div
              style={{
                position: 'relative',
                height: '132px',
                borderRadius: '11px',
                background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF4FB 100%)',
                border: '1px solid #E2E8F0',
                overflow: 'hidden',
              }}
            >
              <img
                src="/KPL_Background_Fitted.png"
                alt="Regional SLA performance world map"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }}
              />
              {PARTNER_REGIONAL_SLA_SCORES.map((reg) => {
                const active = regionFilter === reg.key || hoveredRegionKey === reg.key;
                return (
                  <button
                    key={reg.key}
                    type="button"
                    title={`${reg.label}: ${reg.score}% SLA`}
                    onMouseEnter={() => setHoveredRegionKey(reg.key)}
                    onMouseLeave={() => setHoveredRegionKey(null)}
                    onClick={() => setRegionFilter((prev) => (prev === reg.key ? 'Region' : reg.key))}
                    style={{
                      position: 'absolute',
                      left: `${reg.xPct}%`,
                      top: `${reg.yPct}%`,
                      transform: `translate(-50%, -50%) scale(${active ? 1.25 : 1})`,
                      width: active ? '14px' : '11px',
                      height: active ? '14px' : '11px',
                      borderRadius: '50%',
                      border: '2px solid #FFFFFF',
                      background: reg.color,
                      boxShadow: active ? `0 0 0 5px ${reg.color}33` : '0 2px 5px rgba(15,23,42,0.2)',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {PARTNER_REGIONAL_SLA_SCORES.map((reg) => {
                const active = regionFilter === reg.key;
                return (
                  <button
                    key={reg.key}
                    type="button"
                    onMouseEnter={() => setHoveredRegionKey(reg.key)}
                    onMouseLeave={() => setHoveredRegionKey(null)}
                    onClick={() => setRegionFilter((prev) => (prev === reg.key ? 'Region' : reg.key))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '5px',
                      padding: '4px 6px',
                      borderRadius: '7px',
                      border: active ? `1px solid ${reg.color}` : '1px solid transparent',
                      background: active ? '#FFF7ED' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: reg.color, flexShrink: 0 }} />
                      {reg.label}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                      {reg.score}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </div>

      {/* ALL AT RISK PARTNERS REMEDIATION MODAL */}
      {riskModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="All At Risk Partners Remediation Queue"
            onClick={() => setRiskModalOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.54)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}
          >
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '680px', background: '#FFFFFF', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 24px 65px rgba(15,23,42,0.28)' }}>
              <div style={{ background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', padding: '15px 20px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <AlertTriangle size={18} />
                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: '800' }}>Partners at Risk — SLA Remediation Queue</div>
                    <div style={{ fontSize: '11.5px', opacity: 0.9 }}>{displayedAtRisk.length} partner(s) flagged below target corridor SLA</div>
                  </div>
                </div>
                <button type="button" onClick={() => setRiskModalOpen(false)} style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', borderRadius: '8px', width: '30px', height: '30px', cursor: 'pointer' }}>×</button>
              </div>

              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                  {['All Issues', 'Delayed Deliveries', 'Low Performance', 'Declining Activity'].map((iss) => (
                    <button
                      key={iss}
                      type="button"
                      onClick={() => setRiskFilterIssue(iss)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '9999px',
                        border: riskFilterIssue === iss ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                        background: riskFilterIssue === iss ? '#FFF7ED' : '#FFFFFF',
                        color: riskFilterIssue === iss ? '#EA580C' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      {iss}
                    </button>
                  ))}
                </div>

                <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '9px' }}>
                  {displayedAtRisk
                    .filter((r) => riskFilterIssue === 'All Issues' || r.issue === riskFilterIssue)
                    .map((r) => (
                      <div key={r.id} style={{ padding: '12px 14px', borderRadius: '11px', border: '1px solid #E2E8F0', background: '#FAFBFD', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ minWidth: '220px', flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>
                            {r.name} <span style={{ color: '#2563EB' }}>({r.partnerId})</span>
                          </div>
                          <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#DC2626', marginTop: '2px' }}>
                            {r.issue} · SLA {r.score}% ({r.slaDelta})
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '3px' }}>{r.notes}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '7px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              onNotify?.(`Sent SLA remediation notice to ${r.name}.`);
                            }}
                            style={{ padding: '6px 11px', borderRadius: '8px', border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', fontSize: '11.5px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}
                          >
                            <Send size={12} /> Notify SLA
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveRisk(r.id)}
                            style={{ padding: '6px 11px', borderRadius: '8px', border: 'none', background: '#16A34A', color: '#FFFFFF', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                          >
                            Resolve
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* INDIVIDUAL RISK DETAIL MODAL */}
      {activeRiskDetail &&
        createPortal(
          <div role="dialog" aria-modal="true" onClick={() => setActiveRiskDetail(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '460px', background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
              <div style={{ background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14.5px', fontWeight: '800' }}>{activeRiskDetail.name} ({activeRiskDetail.partnerId})</span>
                <button type="button" onClick={() => setActiveRiskDetail(null)} style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', borderRadius: '7px', width: '28px', height: '28px', cursor: 'pointer' }}>×</button>
              </div>
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', color: '#334155' }}>
                <div><strong>Risk Issue:</strong> <span style={{ color: '#DC2626', fontWeight: '700' }}>{activeRiskDetail.issue}</span></div>
                <div><strong>Corridor Region:</strong> {activeRiskDetail.region} · SLA {activeRiskDetail.score}%</div>
                <div style={{ padding: '10px', borderRadius: '9px', background: '#FFF7ED', border: '1px solid #FED7AA' }}>{activeRiskDetail.notes}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                  <button type="button" onClick={() => setActiveRiskDetail(null)} style={{ padding: '7px 14px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>Close</button>
                  <button type="button" onClick={() => handleResolveRisk(activeRiskDetail.id)} style={{ padding: '7px 15px', borderRadius: '9px', border: 'none', background: '#16A34A', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>Mark SLA Resolved</button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* PRINT PERFORMANCE SUMMARY */}
      {printPreviewOpen &&
        createPortal(
          <div role="dialog" aria-modal="true" onClick={() => setPrintPreviewOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '500px', background: '#FFFFFF', borderRadius: '16px', padding: '20px', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>Print Performance Analytics Summary</h3>
              <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#64748B' }}>Generate formatted landscape scorecard for {topPerformers.length} top partners and {displayedAtRisk.length} at-risk flags.</p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setPrintPreviewOpen(false)} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>Close</button>
                <button
                  type="button"
                  onClick={() => {
                    printHtmlDocumentInHiddenFrame(buildPerfPrintHtml());
                    onNotify?.('Performance Summary print sheet opened cleanly.');
                    setPrintPreviewOpen(false);
                  }}
                  style={{ padding: '8px 16px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                >
                  Print Scorecard
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
