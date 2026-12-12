import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Check,
  Pause,
  Star,
  Search,
  RotateCcw,
  Calendar,
  Download,
  Printer,
  Plus,
  Eye,
  Pencil,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Globe2,
  Award,
  MapPin,
  Zap,
  UserPlus,
  TrendingUp,
  FileText,
  Clock,
  AlertTriangle,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import {
  PARTNER_TYPES,
  PARTNER_REGIONS,
  PARTNER_STATUSES,
  PARTNER_TYPE_STYLES,
  PARTNER_STATUS_STYLES,
  PARTNER_KPI_BASELINE,
  PARTNER_PERFORMANCE_TIERS,
  PARTNER_REGION_DISTRIBUTION,
  PARTNER_GROWTH_SERIES,
  PARTNER_DIRECTORY_SEED,
  formatPartnerVolumeUsd,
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
  halo: 'rgba(255, 138, 36, 0.16)',
  iconBg: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
};

const KPI_CARD_STYLES = {
  total: {
    label: 'Total Partners',
    trend: '↑ 6.1%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Users,
  },
  active: {
    label: 'Active Partners',
    trend: '↑ 5.7%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Check,
  },
  inactive: {
    label: 'Inactive Partners',
    trend: '↓ 3.8%',
    trendUp: false,
    ...ORANGE_KPI_THEME,
    Icon: Pause,
  },
  top: {
    label: 'Top Performing Partners',
    trend: '↑ 12.4%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Star,
  },
};

const ACTIVITY_ICON_CONFIG = {
  profile: { Icon: Users, bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
  rate: { Icon: FileText, bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' },
  schedule: { Icon: Clock, bg: '#FFF7ED', color: '#EA580C', border: '#FED7AA' },
  alert: { Icon: AlertTriangle, bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  segment: { Icon: Zap, bg: '#F5F3FF', color: '#7C3AED', border: '#DDD6FE' },
};

function matchesPerformanceTier(score, tierKey) {
  const num = Number(score || 0);
  if (!tierKey) return true;
  if (tierKey === 'excellent') return num >= 95;
  if (tierKey === 'good') return num >= 90 && num < 95;
  if (tierKey === 'attention') return num < 90;
  return true;
}

function buildPartnerSummaryPrintHtml({ rows, filterSummary, generatedAt, avgScore, activeCount, totalShipments }) {
  const tableRowsHtml = rows
    .map(
      (p) => `
      <tr>
        <td style="font-weight:700;color:#2563EB;">${escapeHtmlSafe(p.partnerId)}</td>
        <td style="font-weight:700;color:#0F172A;">${escapeHtmlSafe(p.name)}${p.isTopPerformer ? ' ★' : ''}</td>
        <td>${escapeHtmlSafe(p.type)}</td>
        <td>${escapeHtmlSafe(p.region)}</td>
        <td>${escapeHtmlSafe(p.email)}</td>
        <td>
          <span style="padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:700;background:${
            p.status === 'Active' ? '#ECFDF5' : '#FEF2F2'
          };color:${p.status === 'Active' ? '#15803D' : '#DC2626'};">
            ${escapeHtmlSafe(p.status)}
          </span>
        </td>
        <td style="text-align:right;font-weight:700;">${Number(p.performanceScore || 0).toFixed(1)}%</td>
        <td style="text-align:right;font-weight:700;">${escapeHtmlSafe(formatPartnerVolumeUsd(p.annualVolumeUsd))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KPL Global Partner Directory Summary Sheet</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
    body { margin: 0; padding: 18px; color: #0F172A; background: #FFFFFF; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #EA580C; padding-bottom: 12px; margin-bottom: 14px; }
    .brand { font-size: 11px; font-weight: 800; color: #EA580C; letter-spacing: 0.08em; text-transform: uppercase; }
    h1 { margin: 3px 0 2px; font-size: 20px; font-weight: 800; color: #0F172A; }
    .meta { text-align: right; font-size: 11px; color: #475569; line-height: 1.5; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
    .stat { border: 1px solid #E2E8F0; border-radius: 8px; padding: 9px 12px; background: #F8FAFC; }
    .stat-k { font-size: 10px; font-weight: 700; color: #64748B; text-transform: uppercase; }
    .stat-v { font-size: 16px; font-weight: 800; color: #0F172A; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #EA580C; color: #FFFFFF; text-align: left; padding: 8px 9px; font-weight: 700; white-space: nowrap; }
    td { padding: 7px 9px; border-bottom: 1px solid #E2E8F0; color: #334155; white-space: nowrap; vertical-align: middle; }
    tr:nth-child(even) td { background: #FAFBFD; }
    .foot { margin-top: 14px; font-size: 10px; color: #64748B; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">KPL Globalink Exim · Admin Operations</div>
      <h1>Global Partner Directory Summary Sheet</h1>
      <div style="font-size:11.5px;color:#475569;">Filter Scope: ${escapeHtmlSafe(filterSummary)}</div>
    </div>
    <div class="meta">
      <div><strong>Report Ref:</strong> KPL-PRT-RPT-2025</div>
      <div><strong>Generated:</strong> ${escapeHtmlSafe(generatedAt)}</div>
      <div><strong>Avg SLA Score:</strong> ${avgScore}%</div>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-k">Listed Partners</div><div class="stat-v">${rows.length}</div></div>
    <div class="stat"><div class="stat-k">Active Partners</div><div class="stat-v">${activeCount}</div></div>
    <div class="stat"><div class="stat-k">Mean Performance</div><div class="stat-v">${avgScore}%</div></div>
    <div class="stat"><div class="stat-k">Total Shipments</div><div class="stat-v">${totalShipments.toLocaleString()}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Partner ID</th><th>Partner Name</th><th>Partner Type</th><th>Region</th><th>Email</th><th>Status</th><th style="text-align:right;">SLA Score</th><th style="text-align:right;">Annual Volume</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
  </table>
  <div class="foot">
    <span>Confidential — KPL Globalink Exim Partner Network Directory</span>
    <span>Showing ${rows.length} partner record(s)</span>
  </div>
</body>
</html>`;
}

export const AdminPartnerViewPage = ({
  partners,
  partnerLogs,
  initialSegmentFilter = '',
  onClearInitialSegmentFilter,
  onNavigateAddPartner,
  onNavigateAnalytics,
  onInspectPartner,
  onEditPartner,
  onToggleStatus,
  onBulkUpdateStatus,
  onRequestDeletePartner,
  onExportPartnersCsv,
  onNotify,
}) => {
  const [searchDraft, setSearchDraft] = useState('');
  const [searchApplied, setSearchApplied] = useState('');
  const [typeFilter, setTypeFilter] = useState(initialSegmentFilter || 'Partner Type');
  const [statusFilter, setStatusFilter] = useState('Status');
  const [regionFilter, setRegionFilter] = useState('Region');
  const [dateRangeFilter, setDateRangeFilter] = useState('Last 12 Months');
  const [perfTierFilter, setPerfTierFilter] = useState('');
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);

  const [openDropdown, setOpenDropdown] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [rowMenuState, setRowMenuState] = useState(null);
  const [hoveredTierKey, setHoveredTierKey] = useState(null);
  const [hoveredRegionKey, setHoveredRegionKey] = useState(null);
  const [growthPeriod, setGrowthPeriod] = useState('This Year');
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [hoveredQuickKey, setHoveredQuickKey] = useState(null);

  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const rootRef = useRef(null);
  const searchInputRef = useRef(null);
  const tableCardRef = useRef(null);

  useEffect(() => {
    if (initialSegmentFilter) {
      setTypeFilter(initialSegmentFilter);
      setSelectedKpi(null);
      setPage(1);
      onClearInitialSegmentFilter?.();
    }
  }, [initialSegmentFilter, onClearInitialSegmentFilter]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (e.target.closest?.('[data-prt-portal-menu="true"]')) return;
      if (rowMenuState) {
        setRowMenuState(null);
      }
      if (openDropdown && rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [rowMenuState, openDropdown]);

  const kpiStats = useMemo(() => {
    const seedCount = PARTNER_DIRECTORY_SEED.length;
    const seedActive = PARTNER_DIRECTORY_SEED.filter((p) => p.status === 'Active').length;
    const seedInactive = PARTNER_DIRECTORY_SEED.filter((p) => p.status === 'Inactive').length;
    const seedTop = PARTNER_DIRECTORY_SEED.filter((p) => p.isTopPerformer || p.performanceScore >= 97).length;

    const currentActive = partners.filter((p) => p.status === 'Active').length;
    const currentInactive = partners.filter((p) => p.status === 'Inactive').length;
    const currentTop = partners.filter((p) => p.isTopPerformer || p.performanceScore >= 97).length;

    const netDelta = partners.length - seedCount;
    return {
      total: PARTNER_KPI_BASELINE.totalPartners + netDelta,
      active: Math.max(0, PARTNER_KPI_BASELINE.activePartners + (currentActive - seedActive)),
      inactive: Math.max(0, PARTNER_KPI_BASELINE.inactivePartners + (currentInactive - seedInactive)),
      top: Math.max(0, PARTNER_KPI_BASELINE.topPerformingPartners + (currentTop - seedTop)),
    };
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const q = searchApplied.trim().toLowerCase();
    return partners.filter((p) => {
      if (q) {
        const hay = `${p.partnerId} ${p.name} ${p.email} ${p.location} ${p.type} ${p.region}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter && typeFilter !== 'Partner Type' && typeFilter !== 'All Types' && p.type !== typeFilter) {
        return false;
      }
      if (statusFilter && statusFilter !== 'Status' && statusFilter !== 'All Status' && p.status !== statusFilter) {
        return false;
      }
      if (regionFilter && regionFilter !== 'Region' && regionFilter !== 'All Regions') {
        if (regionFilter === 'Others') {
          if (['Asia', 'Europe', 'North America'].includes(p.region)) return false;
        } else if (p.region !== regionFilter) {
          return false;
        }
      }
      if (perfTierFilter && !matchesPerformanceTier(p.performanceScore, perfTierFilter)) {
        return false;
      }
      if (selectedKpi === 'top' && !(p.isTopPerformer || p.performanceScore >= 97)) {
        return false;
      }
      return true;
    });
  }, [partners, searchApplied, typeFilter, statusFilter, regionFilter, perfTierFilter, selectedKpi]);

  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return filteredPartners.slice(start, start + rowsPerPage);
  }, [filteredPartners, safePage, rowsPerPage]);

  const hasActiveFilters = Boolean(
    searchApplied ||
      (typeFilter !== 'Partner Type' && typeFilter !== 'All Types') ||
      (statusFilter !== 'Status' && statusFilter !== 'All Status') ||
      (regionFilter !== 'Region' && regionFilter !== 'All Regions') ||
      perfTierFilter ||
      selectedKpi
  );

  const filterSummaryLabel = useMemo(() => {
    const parts = [];
    if (searchApplied) parts.push(`Query "${searchApplied}"`);
    if (typeFilter !== 'Partner Type' && typeFilter !== 'All Types') parts.push(typeFilter);
    if (statusFilter !== 'Status' && statusFilter !== 'All Status') parts.push(statusFilter);
    if (regionFilter !== 'Region' && regionFilter !== 'All Regions') parts.push(regionFilter);
    if (perfTierFilter) {
      const label = PARTNER_PERFORMANCE_TIERS.find((t) => t.key === perfTierFilter)?.label || perfTierFilter;
      parts.push(`Performance: ${label}`);
    }
    if (selectedKpi === 'top') parts.push('Top Performers');
    return parts.length > 0 ? parts.join(' · ') : `All Partners (${dateRangeFilter})`;
  }, [searchApplied, typeFilter, statusFilter, regionFilter, perfTierFilter, selectedKpi, dateRangeFilter]);

  const handleKpiClick = (kpiKey) => {
    setPage(1);
    if (selectedKpi === kpiKey) {
      setSelectedKpi(null);
      if (kpiKey === 'active' || kpiKey === 'inactive') setStatusFilter('Status');
      return;
    }
    setSelectedKpi(kpiKey);
    if (kpiKey === 'total') {
      setStatusFilter('Status');
      setPerfTierFilter('');
    } else if (kpiKey === 'active') {
      setStatusFilter('Active');
      setPerfTierFilter('');
    } else if (kpiKey === 'inactive') {
      setStatusFilter('Inactive');
      setPerfTierFilter('');
    } else if (kpiKey === 'top') {
      setStatusFilter('Status');
      setPerfTierFilter('excellent');
    }
  };

  const handleResetFilters = () => {
    setSearchDraft('');
    setSearchApplied('');
    setTypeFilter('Partner Type');
    setStatusFilter('Status');
    setRegionFilter('Region');
    setDateRangeFilter('Last 12 Months');
    setPerfTierFilter('');
    setSelectedKpi(null);
    setSelectedIds([]);
    setPage(1);
    setOpenDropdown(null);
    onNotify?.('Partner filters reset cleanly.');
  };

  const handleApplySearch = (e) => {
    e?.preventDefault?.();
    setSearchApplied(searchDraft.trim());
    setPage(1);
  };

  const toggleSelectAllOnPage = () => {
    const pageIds = paginatedRows.map((p) => p.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenRowMenu = (e, partner) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setRowMenuState((prev) =>
      prev?.partner?.id === partner.id
        ? null
        : {
            partner,
            top: Math.min(window.innerHeight - 178, rect.bottom + 6),
            left: Math.min(window.innerWidth - 190, Math.max(12, rect.right - 176)),
          }
    );
  };

  // Performance Donut metrics
  const donutRadius = 46;
  const donutCirc = 2 * Math.PI * donutRadius;
  const perfSlices = useMemo(() => {
    let offsetPct = 0;
    return PARTNER_PERFORMANCE_TIERS.map((tier) => {
      const dashLen = (tier.pct / 100) * donutCirc;
      const dashOffset = -(offsetPct / 100) * donutCirc;
      offsetPct += tier.pct;
      return { ...tier, dashLen, dashOffset };
    });
  }, [donutCirc]);

  const activePerfTier = perfSlices.find((t) => t.key === (hoveredTierKey || perfTierFilter));
  const regionSeries = PARTNER_REGION_DISTRIBUTION[dateRangeFilter] || PARTNER_REGION_DISTRIBUTION['Last 12 Months'];
  const growthSeries = PARTNER_GROWTH_SERIES[growthPeriod] || PARTNER_GROWTH_SERIES['This Year'];
  const maxGrowthVal = Math.max(200, ...growthSeries.map((d) => d.value));

  const recentThreeLogs = useMemo(() => (partnerLogs || []).slice(0, 3), [partnerLogs]);

  const startIdxDisplay = filteredPartners.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endIdxDisplay =
    !hasActiveFilters && safePage === 1 && rowsPerPage === 5
      ? 5
      : Math.min(safePage * rowsPerPage, filteredPartners.length);
  const totalCountDisplay = !hasActiveFilters ? kpiStats.total : filteredPartners.length;

  const avgScoreForPrint = useMemo(() => {
    if (filteredPartners.length === 0) return '96.4';
    const sum = filteredPartners.reduce((acc, p) => acc + Number(p.performanceScore || 0), 0);
    return (sum / filteredPartners.length).toFixed(1);
  }, [filteredPartners]);

  const pageNumbersToShow = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    const totalShownPages = !hasActiveFilters ? Math.max(totalPages, 5) : totalPages;
    for (let i = 1; i <= Math.min(maxButtons, totalShownPages); i += 1) {
      pages.push(i);
    }
    return pages;
  }, [hasActiveFilters, totalPages]);

  const quickActionsList = [
    {
      key: 'add',
      label: 'Add Partner',
      Icon: UserPlus,
      wide: false,
      onClick: () => onNavigateAddPartner?.(),
    },
    {
      key: 'view',
      label: 'View Partners',
      Icon: Search,
      wide: false,
      onClick: () => {
        searchInputRef.current?.focus();
        tableCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onNotify?.('Partner Directory ready — use search or filters above.');
      },
    },
    {
      key: 'track',
      label: 'Track Performance',
      Icon: TrendingUp,
      wide: false,
      onClick: () => onNavigateAnalytics?.(),
    },
    {
      key: 'export',
      label: 'Export Report',
      Icon: Download,
      wide: true,
      onClick: () => onExportPartnersCsv?.(filteredPartners, 'All Filtered Partners'),
    },
  ];

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-prt-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 2.08fr) minmax(280px, 0.92fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-bottom-grid {
          display: grid;
          grid-template-columns: minmax(260px, 1fr) minmax(300px, 1.15fr) minmax(260px, 1fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-table-scroll {
          height: 282px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-prt-table-scroll::-webkit-scrollbar {
          display: none;
        }
        .kpl-prt-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 720px;
        }
        .kpl-prt-table thead th {
          position: sticky;
          top: 0;
          z-index: 2;
          background: #F8FAFC;
        }
        @media (max-width: 1180px) {
          .kpl-prt-split-grid,
          .kpl-prt-bottom-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ROW 1: 4 WEBSITE-ORANGE KPI CARDS (NONE SELECTED BY DEFAULT) */}
      <section aria-label="Partner Summary Metrics" className="kpl-admin-kpi-grid">
        {[
          { id: 'total', value: kpiStats.total.toLocaleString(), sub: 'vs last month' },
          { id: 'active', value: kpiStats.active.toLocaleString(), sub: 'vs last month' },
          { id: 'inactive', value: kpiStats.inactive.toLocaleString(), sub: 'vs last month' },
          { id: 'top', value: kpiStats.top.toLocaleString(), sub: 'vs last month' },
        ].map((item) => {
          const card = KPI_CARD_STYLES[item.id];
          const isSelected = selectedKpi === item.id;
          const isHovered = hoveredKpi === item.id;
          const IconComponent = card.Icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${card.label}: ${item.value}. Click to filter partners.`}
              whileHover={{ y: -2.5 }}
              whileTap={{ scale: 0.99 }}
              onMouseEnter={() => setHoveredKpi(item.id)}
              onMouseLeave={() => setHoveredKpi((prev) => (prev === item.id ? null : prev))}
              onClick={() => handleKpiClick(item.id)}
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
                background: isSelected
                  ? `linear-gradient(180deg, ${card.tint} 0%, #FFFFFF 95%)`
                  : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
                border: isSelected
                  ? `1.5px solid ${card.accent}`
                  : isHovered
                    ? `1.5px solid ${card.border}`
                    : '1px solid #E8EDF4',
                boxShadow: isSelected
                  ? '0 10px 26px rgba(255, 122, 0, 0.16), inset 0 1px 0 #FFFFFF'
                  : isHovered
                    ? '0 14px 28px rgba(234, 88, 12, 0.12), inset 0 1px 0 #FFFFFF'
                    : '0 4px 18px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
                transition: 'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'relative',
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: card.iconBg,
                  boxShadow:
                    isHovered || isSelected
                      ? 'inset 0 2px 3px rgba(255, 255, 255, 0.48), 0 0 0 5px rgba(255, 138, 36, 0.18), 0 8px 18px rgba(255, 115, 0, 0.34)'
                      : 'inset 0 2px 3px rgba(255, 255, 255, 0.42), 0 0 0 3px rgba(255, 138, 36, 0.12), 0 6px 14px rgba(255, 115, 0, 0.24)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  overflow: 'hidden',
                  transform: isHovered || isSelected ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: '2px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    pointerEvents: 'none',
                  }}
                />
                <AnimatePresence>
                  {isHovered && (
                    <motion.span
                      initial={{ x: '-120%', opacity: 0 }}
                      animate={{ x: '160%', opacity: [0, 0.68, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.56, ease: 'easeInOut' }}
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '65%',
                        background:
                          'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.72) 50%, transparent 80%)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </AnimatePresence>
                <IconComponent size={21} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
              </span>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {card.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
                  <span style={{ fontSize: '23px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>
                    {item.value}
                  </span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: '700',
                      color: card.trendUp ? '#16A34A' : '#DC2626',
                    }}
                  >
                    {card.trend}
                  </span>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#94A3B8', marginTop: '1px' }}>
                  {item.sub}
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* ROW 2: SEARCH & FILTER TOOLBAR */}
      <form
        onSubmit={handleApplySearch}
        className="kpl-admin-card"
        style={{
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          overflow: 'visible',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 250px', minWidth: '210px' }}>
          <Search
            size={15}
            color="#94A3B8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            ref={searchInputRef}
            id="kpl-prt-search"
            type="text"
            value={searchDraft}
            onChange={(e) => {
              setSearchDraft(e.target.value);
              setSearchApplied(e.target.value.trim());
              setPage(1);
            }}
            placeholder="Search by Partner Name, Email or ID..."
            aria-label="Search partners by name, email or ID"
            style={{
              width: '100%',
              height: '38px',
              padding: '0 32px 0 36px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#0F172A',
              fontSize: '13px',
              fontWeight: '500',
              outline: 'none',
            }}
          />
          {searchDraft && (
            <button
              type="button"
              aria-label="Clear partner search"
              onClick={() => {
                setSearchDraft('');
                setSearchApplied('');
                setPage(1);
              }}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#94A3B8',
                display: 'inline-flex',
                padding: '2px',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <CustomerDropdown
          id="prt-filter-type"
          triggerAriaLabel="Filter partners by Partner Type"
          listboxAriaLabel="Partner type filter options"
          value={typeFilter}
          options={['Partner Type', 'All Types', ...PARTNER_TYPES]}
          isOpen={openDropdown === 'type'}
          onToggle={() => setOpenDropdown((p) => (p === 'type' ? null : 'type'))}
          onSelect={(val) => {
            setTypeFilter(val);
            setOpenDropdown(null);
            setPage(1);
          }}
          minWidth="148px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-filter-status"
          triggerAriaLabel="Filter partners by Status"
          listboxAriaLabel="Partner status filter options"
          value={statusFilter}
          options={['Status', 'All Status', ...PARTNER_STATUSES]}
          isOpen={openDropdown === 'status'}
          onToggle={() => setOpenDropdown((p) => (p === 'status' ? null : 'status'))}
          onSelect={(val) => {
            setStatusFilter(val);
            setSelectedKpi(null);
            setOpenDropdown(null);
            setPage(1);
          }}
          minWidth="116px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-filter-region"
          triggerAriaLabel="Filter partners by Region"
          listboxAriaLabel="Partner region filter options"
          value={regionFilter}
          options={['Region', 'All Regions', ...PARTNER_REGIONS]}
          isOpen={openDropdown === 'region'}
          onToggle={() => setOpenDropdown((p) => (p === 'region' ? null : 'region'))}
          onSelect={(val) => {
            setRegionFilter(val);
            setOpenDropdown(null);
            setPage(1);
          }}
          minWidth="122px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-filter-range"
          triggerAriaLabel="Select Partner timeframe"
          listboxAriaLabel="Timeframe options"
          value={dateRangeFilter}
          options={['Last 12 Months', 'Last 6 Months', 'Last Quarter']}
          isOpen={openDropdown === 'range'}
          onToggle={() => setOpenDropdown((p) => (p === 'range' ? null : 'range'))}
          onSelect={(val) => {
            setDateRangeFilter(val);
            setOpenDropdown(null);
          }}
          icon={Calendar}
          minWidth="146px"
          portalMenu
        />

        <button
          type="submit"
          style={{
            height: '38px',
            padding: '0 18px',
            borderRadius: '10px',
            border: 'none',
            background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            cursor: 'pointer',
            boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)',
          }}
        >
          <Search size={14} />
          Search
        </button>

        <button
          type="button"
          onClick={handleResetFilters}
          style={{
            height: '38px',
            padding: '0 14px',
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            background: '#FFFFFF',
            color: '#334155',
            fontSize: '13px',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={13.5} />
          Reset
        </button>
      </form>

      {/* ROW 3: MAIN SPLIT (LEFT DIRECTORY TABLE + RIGHT PERFORMANCE & REGION MAP) */}
      <div className="kpl-prt-split-grid">
        {/* LEFT COLUMN: PARTNER DIRECTORY */}
        <section
          ref={tableCardRef}
          className="kpl-admin-card"
          style={{
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            overflow: 'visible',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '9px',
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Users size={15} color="#EA580C" />
              </span>
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                Partner Directory
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Clear active filters"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    background: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {filterSummaryLabel}
                  <X size={11} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <CustomerDropdown
                id="prt-export-menu"
                triggerAriaLabel="Export Partner Directory"
                listboxAriaLabel="Partner export formats"
                value="Export Partners"
                options={[
                  { value: 'csv', label: 'Export CSV Report', icon: Download },
                  { value: 'print', label: 'Print Partner Summary', icon: Printer },
                ]}
                isOpen={openDropdown === 'export'}
                onToggle={() => setOpenDropdown((p) => (p === 'export' ? null : 'export'))}
                onSelect={(opt) => {
                  const chosen = typeof opt === 'object' ? opt.value : opt;
                  setOpenDropdown(null);
                  if (chosen === 'csv') {
                    onExportPartnersCsv?.(filteredPartners, filterSummaryLabel);
                  } else if (chosen === 'print') {
                    setPrintPreviewOpen(true);
                  }
                }}
                icon={Download}
                minWidth="156px"
                portalMenu
              />

              <button
                type="button"
                onClick={() => onNavigateAddPartner?.()}
                style={{
                  height: '36px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  boxShadow: '0 6px 14px rgba(234, 88, 12, 0.24)',
                }}
              >
                <Plus size={14} strokeWidth={2.5} />
                Add Partner
              </button>
            </div>
          </div>

          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#9A3412' }}>
                  {selectedIds.length} partner{selectedIds.length > 1 ? 's' : ''} selected
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkUpdateStatus?.(selectedIds, 'Active');
                      setSelectedIds([]);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1px solid #BBF7D0',
                      background: '#ECFDF5',
                      color: '#15803D',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Set Active
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkUpdateStatus?.(selectedIds, 'Inactive');
                      setSelectedIds([]);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1px solid #FECACA',
                      background: '#FEF2F2',
                      color: '#DC2626',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Set Inactive
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const rows = partners.filter((p) => selectedIds.includes(p.id));
                      onExportPartnersCsv?.(rows, `${rows.length} Selected Partners`);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'transparent',
                      color: '#64748B',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Clear
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FIXED-HEIGHT INVISIBLE-SCROLL TABLE */}
          <div style={{ border: '1px solid #EEF2F7', borderRadius: '12px', overflow: 'hidden', background: '#FFFFFF' }}>
            <div className="kpl-prt-table-scroll">
              <table className="kpl-prt-table">
                <thead>
                  <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                    <th style={{ width: '38px', padding: '10px 10px 10px 14px', textAlign: 'left' }}>
                      <input
                        type="checkbox"
                        aria-label="Select all visible partners on page"
                        checked={paginatedRows.length > 0 && paginatedRows.every((p) => selectedIds.includes(p.id))}
                        onChange={toggleSelectAllOnPage}
                        style={{ accentColor: '#EA580C', cursor: 'pointer', width: '14px', height: '14px' }}
                      />
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Partner ID
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Partner Name
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Partner Type
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Region
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Status
                    </th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Performance
                    </th>
                    <th style={{ padding: '10px 14px 10px 10px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '44px 16px', textAlign: 'center', color: '#64748B' }}>
                        <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#334155' }}>
                          No partners matched the active filters.
                        </div>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          style={{
                            marginTop: '10px',
                            padding: '6px 14px',
                            borderRadius: '9px',
                            border: '1px solid #FED7AA',
                            background: '#FFF7ED',
                            color: '#EA580C',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          Reset Partner Filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((partner) => {
                      const stStyle = PARTNER_STATUS_STYLES[partner.status] || PARTNER_STATUS_STYLES.Active;
                      const tyStyle = PARTNER_TYPE_STYLES[partner.type] || PARTNER_TYPE_STYLES['Freight Forwarder'];
                      const isRowChecked = selectedIds.includes(partner.id);
                      const scoreColor =
                        partner.performanceScore >= 96
                          ? '#0F172A'
                          : partner.performanceScore >= 93
                            ? '#1E293B'
                            : '#B45309';

                      return (
                        <tr
                          key={partner.id}
                          style={{
                            borderBottom: '1px solid #F1F5F9',
                            background: isRowChecked ? '#FFFBF7' : '#FFFFFF',
                            transition: 'background 0.14s ease',
                          }}
                        >
                          <td style={{ padding: '11px 10px 11px 14px' }}>
                            <input
                              type="checkbox"
                              aria-label={`Select partner ${partner.name}`}
                              checked={isRowChecked}
                              onChange={() => toggleRowSelect(partner.id)}
                              style={{ accentColor: '#EA580C', cursor: 'pointer', width: '14px', height: '14px' }}
                            />
                          </td>
                          <td style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={() => onInspectPartner?.(partner)}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                padding: 0,
                                color: '#2563EB',
                                fontSize: '12.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              {partner.partnerId}
                            </button>
                          </td>
                          <td style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={() => onInspectPartner?.(partner)}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                padding: 0,
                                textAlign: 'left',
                                color: '#0F172A',
                                fontSize: '12.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              {partner.name}
                              {partner.isTopPerformer && (
                                <Star size={11.5} color="#EA580C" fill="#EA580C" title="Top Performing Partner" />
                              )}
                            </button>
                          </td>
                          <td style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '3px 9px',
                                borderRadius: '9999px',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                background: tyStyle.bg,
                                border: `1px solid ${tyStyle.border}`,
                                color: tyStyle.color,
                              }}
                            >
                              {partner.type}
                            </span>
                          </td>
                          <td style={{ padding: '11px 10px', fontSize: '12.5px', fontWeight: '600', color: '#334155', whiteSpace: 'nowrap' }}>
                            {partner.region}
                          </td>
                          <td style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              title="Click to toggle Active / Inactive status"
                              onClick={() => onToggleStatus?.(partner.id)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '3px 10px',
                                borderRadius: '9999px',
                                background: stStyle.bg,
                                border: `1px solid ${stStyle.border}`,
                                color: stStyle.color,
                                fontSize: '11.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              <span
                                style={{
                                  width: '6.5px',
                                  height: '6.5px',
                                  borderRadius: '50%',
                                  background: stStyle.dot,
                                }}
                              />
                              {partner.status}
                            </button>
                          </td>
                          <td style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>
                            <span
                              style={{
                                fontSize: '12.5px',
                                fontWeight: '800',
                                color: scoreColor,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {Number(partner.performanceScore || 0).toFixed(1)}%
                            </span>
                          </td>
                          <td style={{ padding: '11px 14px 11px 10px', whiteSpace: 'nowrap', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                type="button"
                                aria-label={`View ${partner.name}`}
                                onClick={() => onInspectPartner?.(partner)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: '1px solid #E2E8F0',
                                  background: '#FFFFFF',
                                  color: '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Eye size={13.5} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${partner.name}`}
                                onClick={() => onEditPartner?.(partner)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: '1px solid #E2E8F0',
                                  background: '#FFFFFF',
                                  color: '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                aria-label={`More actions for ${partner.name}`}
                                aria-expanded={rowMenuState?.partner?.id === partner.id}
                                onClick={(e) => handleOpenRowMenu(e, partner)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: '1px solid #E2E8F0',
                                  background: rowMenuState?.partner?.id === partner.id ? '#FFF7ED' : '#FFFFFF',
                                  color: rowMenuState?.partner?.id === partner.id ? '#EA580C' : '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <MoreHorizontal size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* TABLE FOOTER PAGINATION & ROWS PER PAGE */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: 'auto' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748B' }}>
              Showing {startIdxDisplay}–{endIdxDisplay} of {totalCountDisplay} partners
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <button
                type="button"
                aria-label="First page"
                disabled={safePage <= 1}
                onClick={() => setPage(1)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: safePage <= 1 ? '#CBD5E1' : '#475569',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                }}
              >
                «
              </button>
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: safePage <= 1 ? '#CBD5E1' : '#475569',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronLeft size={13} />
              </button>
              {pageNumbersToShow.map((num) => {
                const isCurr = safePage === num;
                const isInteractivePage = num <= totalPages;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={!isInteractivePage}
                    onClick={() => isInteractivePage && setPage(num)}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      border: isCurr ? 'none' : '1px solid #E2E8F0',
                      background: isCurr
                        ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                        : '#FFFFFF',
                      color: isCurr ? '#FFFFFF' : isInteractivePage ? '#334155' : '#94A3B8',
                      fontSize: '12px',
                      fontWeight: '800',
                      cursor: isInteractivePage ? 'pointer' : 'default',
                      boxShadow: isCurr ? '0 4px 10px rgba(234, 88, 12, 0.25)' : 'none',
                    }}
                  >
                    {num}
                  </button>
                );
              })}
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: safePage >= totalPages ? '#CBD5E1' : '#475569',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                aria-label="Last page"
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: safePage >= totalPages ? '#CBD5E1' : '#475569',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                »
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748B' }}>Rows per page:</span>
              <CustomerDropdown
                id="prt-rows-per-page"
                triggerAriaLabel="Partner directory rows per page"
                listboxAriaLabel="Rows per page options"
                value={`${rowsPerPage}`}
                options={['5', '10', '20']}
                isOpen={openDropdown === 'rowsPerPage'}
                onToggle={() => setOpenDropdown((p) => (p === 'rowsPerPage' ? null : 'rowsPerPage'))}
                onSelect={(v) => {
                  setRowsPerPage(Number(v) || 5);
                  setPage(1);
                  setOpenDropdown(null);
                }}
                minWidth="62px"
                openUpward
                portalMenu
                compact
              />
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: PARTNER PERFORMANCE DONUT + PARTNER BY REGION MAP */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* CARD 1: PARTNER PERFORMANCE */}
          <article
            className="kpl-admin-card"
            style={{
              padding: '15px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              overflow: 'visible',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '8px',
                    background: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Award size={14} color="#EA580C" />
                </span>
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Partner Performance
                </h3>
              </div>
              {perfTierFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setPerfTierFilter('');
                    setSelectedKpi(null);
                    setPage(1);
                  }}
                  style={{
                    border: '1px solid #FED7AA',
                    background: '#FFF7ED',
                    color: '#EA580C',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <svg width="134" height="134" viewBox="0 0 132 132" style={{ flexShrink: 0 }} role="img" aria-label="Partner performance distribution donut chart">
                <circle cx="66" cy="66" r={donutRadius} fill="none" stroke="#F1F5F9" strokeWidth="20" />
                <g transform="rotate(-90 66 66)">
                  {perfSlices.map((slice) => {
                    const activeSelection = hoveredTierKey || perfTierFilter;
                    const isHighlighted = activeSelection === slice.key;
                    const isDimmed = Boolean(activeSelection && !isHighlighted);
                    return (
                      <circle
                        key={slice.key}
                        cx="66"
                        cy="66"
                        r={donutRadius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={isHighlighted ? 24 : 20}
                        strokeDasharray={`${slice.dashLen} ${donutCirc}`}
                        strokeDashoffset={slice.dashOffset}
                        opacity={isDimmed ? 0.42 : 1}
                        style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease, opacity 0.16s ease' }}
                        onMouseEnter={() => setHoveredTierKey(slice.key)}
                        onMouseLeave={() => setHoveredTierKey(null)}
                        onClick={() => {
                          setPerfTierFilter((prev) => (prev === slice.key ? '' : slice.key));
                          setSelectedKpi(null);
                          setPage(1);
                        }}
                      />
                    );
                  })}
                </g>
                <text x="66" y="61" textAnchor="middle" style={{ fontSize: '18px', fontWeight: '800', fill: '#0F172A' }}>
                  {activePerfTier ? `${activePerfTier.pct}%` : '96.4%'}
                </text>
                <text x="66" y="76" textAnchor="middle" style={{ fontSize: '9.5px', fontWeight: '700', fill: '#64748B' }}>
                  {activePerfTier ? activePerfTier.label : 'Overall Score'}
                </text>
              </svg>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {perfSlices.map((tier) => {
                  const isActive = perfTierFilter === tier.key;
                  const isHovered = hoveredTierKey === tier.key;
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      onMouseEnter={() => setHoveredTierKey(tier.key)}
                      onMouseLeave={() => setHoveredTierKey(null)}
                      onClick={() => {
                        setPerfTierFilter((prev) => (prev === tier.key ? '' : tier.key));
                        setSelectedKpi(null);
                        setPage(1);
                      }}
                      style={{
                        border: isActive ? `1px solid ${tier.color}` : '1px solid transparent',
                        background: isActive ? '#F8FAFC' : isHovered ? '#F8FAFC' : 'transparent',
                        borderRadius: '8px',
                        padding: '5px 7px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: tier.color, flexShrink: 0 }} />
                        {tier.label}
                      </span>
                      <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                        {tier.pct}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* CARD 2: PARTNER BY REGION (MAP + INTERACTIVE LIST) */}
          <article
            className="kpl-admin-card"
            style={{
              padding: '15px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              flex: 1,
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '8px',
                    background: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MapPin size={14} color="#EA580C" />
                </span>
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Partner by Region
                </h3>
              </div>
              {regionFilter !== 'Region' && regionFilter !== 'All Regions' && (
                <button
                  type="button"
                  onClick={() => {
                    setRegionFilter('Region');
                    setPage(1);
                  }}
                  style={{
                    border: '1px solid #FED7AA',
                    background: '#FFF7ED',
                    color: '#EA580C',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '10px', alignItems: 'center' }}>
              {/* World Dotted Map with Interactive Hub Markers */}
              <div
                style={{
                  position: 'relative',
                  height: '122px',
                  borderRadius: '11px',
                  background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF4FB 100%)',
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                }}
              >
                <img
                  src="/KPL_Background_Fitted.png"
                  alt="Partner global footprint map"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.68,
                    filter: 'saturate(0.9) hue-rotate(-10deg)',
                  }}
                />
                {regionSeries.map((reg) => {
                  const active = regionFilter === reg.key || hoveredRegionKey === reg.key;
                  return (
                    <button
                      key={reg.key}
                      type="button"
                      title={`${reg.label}: ${reg.pct.toFixed(1)}% (${reg.count} partners)`}
                      onMouseEnter={() => setHoveredRegionKey(reg.key)}
                      onMouseLeave={() => setHoveredRegionKey(null)}
                      onClick={() => {
                        setRegionFilter((prev) => (prev === reg.key ? 'Region' : reg.key));
                        setPage(1);
                      }}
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
                        boxShadow: active
                          ? `0 0 0 5px ${reg.color}33, 0 4px 10px rgba(15,23,42,0.22)`
                          : '0 2px 6px rgba(15,23,42,0.2)',
                        cursor: 'pointer',
                        transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                        padding: 0,
                      }}
                    />
                  );
                })}
              </div>

              {/* Region Breakdown List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {regionSeries.map((reg) => {
                  const isActive = regionFilter === reg.key;
                  const isHovered = hoveredRegionKey === reg.key;
                  return (
                    <button
                      key={reg.key}
                      type="button"
                      onMouseEnter={() => setHoveredRegionKey(reg.key)}
                      onMouseLeave={() => setHoveredRegionKey(null)}
                      onClick={() => {
                        setRegionFilter((prev) => (prev === reg.key ? 'Region' : reg.key));
                        setPage(1);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        padding: '4px 6px',
                        borderRadius: '7px',
                        border: isActive ? `1px solid ${reg.color}` : '1px solid transparent',
                        background: isActive ? '#EFF6FF' : isHovered ? '#F8FAFC' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: reg.color, flexShrink: 0 }} />
                        {reg.label}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                        {reg.pct.toFixed(1)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* ROW 4: BOTTOM 3-COLUMN ANALYTICS & QUICK ACTIONS */}
      <section aria-label="Partner Activity, Growth and Quick Actions" className="kpl-prt-bottom-grid">
        {/* BOTTOM CARD 1: RECENT PARTNER ACTIVITIES */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Zap size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Recent Partner Activities
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateAnalytics?.()}
              style={{
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '11.5px',
                fontWeight: '700',
                color: '#334155',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View All →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'center' }}>
            {recentThreeLogs.map((evt) => {
              const cfg = ACTIVITY_ICON_CONFIG[evt.iconType] || ACTIVITY_ICON_CONFIG.profile;
              const EvtIcon = cfg.Icon;
              const matchedPartner = partners.find((p) => p.partnerId === evt.partnerId);
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => {
                    if (matchedPartner) {
                      onInspectPartner?.(matchedPartner);
                    } else {
                      onNavigateAnalytics?.();
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '11px',
                    padding: '6px 8px',
                    borderRadius: '10px',
                    border: '1px solid transparent',
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'border-color 0.15s ease, background 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#FFF7ED';
                    e.currentTarget.style.borderColor = '#FED7AA';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#F8FAFC';
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: cfg.bg,
                      border: `1px solid ${cfg.border}`,
                      color: cfg.color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <EvtIcon size={14} />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {evt.action}
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748B', marginTop: '1px' }}>
                      {evt.timestamp}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </article>

        {/* BOTTOM CARD 2: PARTNER GROWTH TREND */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
            overflow: 'visible',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BarChart3 size={14} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Partner Growth Trend
              </h3>
            </div>

            <CustomerDropdown
              id="prt-growth-period"
              triggerAriaLabel="Select Partner Growth Trend period"
              listboxAriaLabel="Partner Growth period options"
              value={growthPeriod}
              options={['This Year', 'Last 6 Months', 'Last Quarter']}
              isOpen={openDropdown === 'growthPeriod'}
              onToggle={() => setOpenDropdown((p) => (p === 'growthPeriod' ? null : 'growthPeriod'))}
              onSelect={(v) => {
                setGrowthPeriod(v);
                setOpenDropdown(null);
              }}
              minWidth="104px"
              openUpward
              portalMenu
              compact
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '146px', paddingTop: '14px' }}>
            {/* Y-Axis Scale */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '112px',
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#94A3B8',
                textAlign: 'right',
                paddingBottom: '18px',
              }}
            >
              <span>200</span>
              <span>150</span>
              <span>100</span>
              <span>50</span>
              <span>0</span>
            </div>

            {/* Bars Plot */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div
                style={{
                  position: 'relative',
                  height: '112px',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: growthSeries.length > 6 ? '6px' : '14px',
                  borderBottom: '1px solid #E2E8F0',
                  padding: '0 4px',
                }}
              >
                {[25, 50, 75, 100].map((pct) => (
                  <span
                    key={pct}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: `${pct}%`,
                      borderTop: '1px dashed #EEF2F7',
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                {growthSeries.map((pt, idx) => {
                  const pctHeight = Math.max(8, Math.round((pt.value / maxGrowthVal) * 100));
                  const isBarHovered = hoveredBarIdx === idx;
                  return (
                    <div
                      key={pt.label}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      onClick={() => onNotify?.(`${pt.label}: ${pt.value} active partners (${pt.yoy} YoY growth)`)}
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        flex: 1,
                        height: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {isBarHovered && (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: `calc(${pctHeight}% + 6px)`,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            padding: '3px 7px',
                            borderRadius: '6px',
                            background: '#0F172A',
                            color: '#FFFFFF',
                            fontSize: '10px',
                            fontWeight: '700',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 4px 10px rgba(15,23,42,0.2)',
                            zIndex: 5,
                            pointerEvents: 'none',
                          }}
                        >
                          {pt.value} ({pt.yoy})
                        </div>
                      )}
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '22px',
                          height: `${pctHeight}%`,
                          borderRadius: '6px 6px 2px 2px',
                          background: isBarHovered
                            ? 'linear-gradient(180deg, #FFB347 0%, #EA580C 100%)'
                            : 'linear-gradient(180deg, #FF9642 0%, #F97316 55%, #EA580C 100%)',
                          boxShadow: isBarHovered ? '0 4px 12px rgba(234, 88, 12, 0.34)' : 'none',
                          transition: 'background 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease',
                          transform: isBarHovered ? 'scaleY(1.04)' : 'scaleY(1)',
                          transformOrigin: 'bottom',
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: growthSeries.length > 6 ? '6px' : '14px',
                  padding: '0 4px',
                }}
              >
                {growthSeries.map((pt) => (
                  <span
                    key={pt.label}
                    style={{
                      flex: 1,
                      textAlign: 'center',
                      fontSize: '10px',
                      fontWeight: '700',
                      color: '#64748B',
                    }}
                  >
                    {pt.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* BOTTOM CARD 3: QUICK ACTIONS */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '8px',
                background: '#FFF7ED',
                border: '1px solid #FED7AA',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={13.5} color="#EA580C" />
            </span>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
              Quick Actions
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '9px',
              flex: 1,
            }}
          >
            {quickActionsList.map((act) => {
              const ActIcon = act.Icon;
              const isHover = hoveredQuickKey === act.key;
              return (
                <button
                  key={act.key}
                  type="button"
                  onMouseEnter={() => setHoveredQuickKey(act.key)}
                  onMouseLeave={() => setHoveredQuickKey(null)}
                  onClick={act.onClick}
                  style={{
                    gridColumn: act.wide ? '1 / -1' : 'auto',
                    borderRadius: '11px',
                    border: isHover ? '1px solid #FDBA74' : '1px solid #E2E8F0',
                    background: isHover
                      ? 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)'
                      : 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
                    padding: act.wide ? '10px 14px' : '12px 8px',
                    display: 'flex',
                    flexDirection: act.wide ? 'row' : 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: act.wide ? '10px' : '8px',
                    cursor: 'pointer',
                    boxShadow: isHover ? '0 8px 18px rgba(234, 88, 12, 0.14)' : 'none',
                    transition: 'background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'relative',
                      width: act.wide ? '30px' : '36px',
                      height: act.wide ? '30px' : '36px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #FF9436 0%, #EA580C 100%)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0,
                      boxShadow: '0 4px 10px rgba(234, 88, 12, 0.25)',
                    }}
                  >
                    <AnimatePresence>
                      {isHover && (
                        <motion.span
                          initial={{ x: '-120%', opacity: 0 }}
                          animate={{ x: '160%', opacity: [0, 0.72, 0] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.52, ease: 'easeInOut' }}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            width: '70%',
                            background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                    </AnimatePresence>
                    <ActIcon size={act.wide ? 15 : 17} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: isHover ? '#C2410C' : '#0F172A',
                      textAlign: 'center',
                      lineHeight: 1.2,
                    }}
                  >
                    {act.label}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </section>

      {/* PORTALED ROW 3-DOT MENU */}
      {rowMenuState &&
        createPortal(
          <div
            data-prt-portal-menu="true"
            role="menu"
            style={{
              position: 'fixed',
              top: `${rowMenuState.top}px`,
              left: `${rowMenuState.left}px`,
              width: '180px',
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '5px',
              boxShadow: '0 18px 38px rgba(15, 23, 42, 0.16)',
              zIndex: 9999,
            }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onInspectPartner?.(rowMenuState.partner);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Eye size={13.5} color="#EA580C" />
              View Partner Profile
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onEditPartner?.(rowMenuState.partner);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Pencil size={13.5} color="#2563EB" />
              Edit Partner Details
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleStatus?.(rowMenuState.partner.id);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Power size={13.5} color="#16A34A" />
              {rowMenuState.partner.status === 'Active' ? 'Set Inactive' : 'Set Active'}
            </button>
            <div style={{ height: '1px', background: '#F1F5F9', margin: '3px 6px' }} />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onRequestDeletePartner?.(rowMenuState.partner);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '12px',
                fontWeight: '700',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Trash2 size={13.5} color="#DC2626" />
              Remove Partner
            </button>
          </div>,
          document.body
        )}

      {/* PRINT PARTNER SUMMARY PREVIEW MODAL */}
      {printPreviewOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Partner Summary Print Preview"
            onClick={() => setPrintPreviewOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '760px',
                background: '#FFFFFF',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
                border: '1px solid #E2E8F0',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                  padding: '15px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Printer size={18} />
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '800' }}>Partner Directory Print Summary</div>
                    <div style={{ fontSize: '11.5px', opacity: 0.9 }}>
                      Scope: {filterSummaryLabel} · {filteredPartners.length} partners
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close print preview"
                  onClick={() => setPrintPreviewOpen(false)}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.28)',
                    background: 'rgba(255,255,255,0.16)',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>
                  <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Listed Partners</div>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A' }}>{filteredPartners.length}</div>
                  </div>
                  <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Mean SLA Score</div>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: '#16A34A' }}>{avgScoreForPrint}%</div>
                  </div>
                  <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Active Status Count</div>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: '#EA580C' }}>
                      {filteredPartners.filter((p) => p.status === 'Active').length}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setPrintPreviewOpen(false)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const html = buildPartnerSummaryPrintHtml({
                        rows: filteredPartners,
                        filterSummary: filterSummaryLabel,
                        generatedAt: new Date().toLocaleString(),
                        avgScore: avgScoreForPrint,
                        activeCount: filteredPartners.filter((p) => p.status === 'Active').length,
                        totalShipments: filteredPartners.reduce((s, p) => s + Number(p.totalShipments || 0), 0),
                      });
                      printHtmlDocumentInHiddenFrame(html);
                      onNotify?.('Partner Summary Print Sheet opened cleanly.');
                      setPrintPreviewOpen(false);
                    }}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      cursor: 'pointer',
                    }}
                  >
                    <Printer size={14} />
                    Print Summary Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
