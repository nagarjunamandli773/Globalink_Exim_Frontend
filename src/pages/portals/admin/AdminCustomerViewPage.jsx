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
  ChevronDown,
  BarChart3,
  Globe2,
  PieChart,
  Building2,
  ShieldCheck,
  Power,
  Trash2,
  Filter,
  ArrowUpDown,
  X,
} from 'lucide-react';
import {
  CUSTOMER_TYPE_STYLES,
  CUSTOMER_STATUS_STYLES,
  CUSTOMER_REGIONS,
  CUSTOMER_TYPES,
  CUSTOMER_GROWTH_SERIES,
  CUSTOMER_REGION_SERIES,
  CUSTOMER_SEGMENT_SERIES,
  formatCurrencyUsd,
} from './customerData';
import { CustomerDropdown, CustomerProfileCard } from './AdminCustomerSubViews';
import { CustomDateRangePopover, MONTH_SHORT, formatRangeShort } from './AdminDateRangePicker';

const CUSTOMER_CHART_DEFAULT_RANGE = { start: '2026-01-01', end: '2026-12-12' };

function buildCustomCustomerGrowthSeries(range) {
  if (!range?.start || !range?.end) return CUSTOMER_GROWTH_SERIES['This Year'];
  const s = new Date(`${range.start}T00:00:00`);
  const e = new Date(`${range.end}T00:00:00`);
  const [startDt, endDt] = s <= e ? [s, e] : [e, s];
  const daySpan = Math.max(1, Math.round((endDt - startDt) / 86400000) + 1);
  const baseMonths = [
    ...CUSTOMER_GROWTH_SERIES['This Year'],
    { label: 'Dec', customers: 2920, growth: '+2.5%' },
  ];
  const yearScale = endDt.getFullYear() < 2025 ? 0.86 : endDt.getFullYear() === 2025 ? 0.94 : 1;

  if (startDt.getFullYear() === endDt.getFullYear() && startDt.getMonth() === endDt.getMonth()) {
    const mData = baseMonths[startDt.getMonth()] || baseMonths[10];
    const mShort = MONTH_SHORT[startDt.getMonth()];
    const target = Math.round(mData.customers * yearScale);
    const stepCount = Math.min(6, Math.max(4, Math.ceil(daySpan / 5)));
    const pts = [];
    for (let i = 0; i < stepCount; i += 1) {
      const ratio = stepCount === 1 ? 1 : i / (stepCount - 1);
      const dayNum = Math.round(startDt.getDate() + (endDt.getDate() - startDt.getDate()) * ratio);
      const customers = Math.round(target * (0.76 + 0.24 * ratio));
      pts.push({
        label: `${mShort} ${String(dayNum).padStart(2, '0')}`,
        customers,
        growth: i === 0 ? '+1.8%' : `+${(2.4 + (i % 3) * 1.4).toFixed(1)}%`,
      });
    }
    return pts;
  }

  const pts = [];
  let cur = new Date(startDt.getFullYear(), startDt.getMonth(), 1);
  const endMonth = new Date(endDt.getFullYear(), endDt.getMonth(), 1);
  while (cur <= endMonth && pts.length < 12) {
    const mIdx = cur.getMonth();
    const yrFactor = cur.getFullYear() < 2025 ? 0.86 : cur.getFullYear() === 2025 ? 0.94 : 1;
    const base = baseMonths[mIdx] || baseMonths[10];
    pts.push({
      label: MONTH_SHORT[mIdx],
      customers: Math.round(base.customers * yrFactor),
      growth: base.growth,
    });
    cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  }
  return pts.length ? pts : CUSTOMER_GROWTH_SERIES['This Year'];
}

function buildCustomCustomerRegionSeries(range) {
  if (!range?.start || !range?.end) return CUSTOMER_REGION_SERIES['This Year'];
  const s = new Date(`${range.start}T00:00:00`);
  const e = new Date(`${range.end}T00:00:00`);
  const [startDt, endDt] = s <= e ? [s, e] : [e, s];
  const daySpan = Math.max(1, Math.round((endDt - startDt) / 86400000) + 1);
  const seed = startDt.getMonth() * 3 + endDt.getMonth() * 5 + startDt.getDate();
  const shift = ((seed % 5) - 2) * 0.9;
  const asiaPct = +(42.1 + shift).toFixed(1);
  const europePct = +(34.7 - shift * 0.55).toFixed(1);
  const naPct = +(15.8 - shift * 0.35).toFixed(1);
  const othersPct = Math.max(2.0, +(100 - asiaPct - europePct - naPct).toFixed(1));
  const yearScale = endDt.getFullYear() < 2025 ? 0.84 : endDt.getFullYear() === 2025 ? 0.95 : 1;
  const total = Math.max(480, Math.round(2850 * (0.42 + 0.58 * Math.min(1, daySpan / 300)) * yearScale));
  return [
    { label: 'Asia', pct: asiaPct, color: '#16A34A' },
    { label: 'Europe', pct: europePct, color: '#1E3A8A' },
    { label: 'North America', pct: naPct, color: '#EA580C' },
    { label: 'Others', pct: othersPct, color: '#D97706' },
  ].map((r) => ({ ...r, count: Math.round((r.pct / 100) * total) }));
}

function buildCustomCustomerSegmentSeries(range) {
  if (!range?.start || !range?.end) return CUSTOMER_SEGMENT_SERIES['This Year'];
  const s = new Date(`${range.start}T00:00:00`);
  const e = new Date(`${range.end}T00:00:00`);
  const [startDt, endDt] = s <= e ? [s, e] : [e, s];
  const daySpan = Math.max(1, Math.round((endDt - startDt) / 86400000) + 1);
  const seed = startDt.getMonth() * 4 + endDt.getDate();
  const corpShift = ((seed % 5) - 2) * 1.1;
  const corpPct = +(60.2 + corpShift).toFixed(1);
  const smePct = +(32.1 - corpShift * 0.7).toFixed(1);
  const indPct = Math.max(3.5, +(100 - corpPct - smePct).toFixed(1));
  const yearScale = endDt.getFullYear() < 2025 ? 0.84 : endDt.getFullYear() === 2025 ? 0.95 : 1;
  const total = Math.max(480, Math.round(2850 * (0.42 + 0.58 * Math.min(1, daySpan / 300)) * yearScale));
  return [
    { label: 'Corporate', pct: corpPct, color: '#1E3A8A' },
    { label: 'SME', pct: smePct, color: '#F97316' },
    { label: 'Individual', pct: indPct, color: '#DC2626' },
  ].map((sItem) => ({ ...sItem, count: Math.round((sItem.pct / 100) * total) }));
}

const ORANGE_KPI_THEME = {
  accent: '#EA580C',
  tint: '#FFF7ED',
  border: '#FDBA74',
  halo: 'rgba(255, 138, 36, 0.16)',
  iconBg: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
  iconShadow: 'rgba(234, 88, 12, 0.28)',
};

const KPI_CARD_STYLES = {
  total: {
    label: 'Total Customers',
    trend: '↑ 8.2%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Users,
  },
  active: {
    label: 'Active Customers',
    trend: '↑ 6.5%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Check,
  },
  inactive: {
    label: 'Inactive Customers',
    trend: '↓ 4.1%',
    trendUp: false,
    ...ORANGE_KPI_THEME,
    Icon: Pause,
  },
  premium: {
    label: 'Premium Customers',
    trend: '↑ 12.3%',
    trendUp: true,
    ...ORANGE_KPI_THEME,
    Icon: Star,
  },
};

const PRIMARY_CHART_REGIONS = new Set(['Asia', 'Europe', 'North America']);

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildPieSlicePath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

export const AdminCustomerViewPage = ({
  customers,
  kpiMetrics,
  selectedCustomerId,
  onSelectCustomer,
  onOpenModal,
  onNavigateAddCustomer,
  onRequestDelete,
  onToggleStatus,
  onTogglePremium,
  onBulkUpdateStatus,
  onExportCsv,
  onOpenPrintSummary,
  onCopyEmail,
  showToast,
}) => {
  // Top KPI cards MUST start unselected on initial load (only highlight on user click)
  const [activeKpi, setActiveKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [hoveredRowId, setHoveredRowId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'asc' });
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [regionFilter, setRegionFilter] = useState('All Regions');
  const [timeframeFilter, setTimeframeFilter] = useState('Last 12 Months');
  const [openFilterMenu, setOpenFilterMenu] = useState(null);

  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [rowMenuState, setRowMenuState] = useState(null); // { customer, top, left }
  const exportBtnRef = useRef(null);
  const filterBarRef = useRef(null);
  const rowMenuRef = useRef(null);
  const searchInputRef = useRef(null);

  const [growthPeriod, setGrowthPeriod] = useState('This Year');
  const [growthCustomRange, setGrowthCustomRange] = useState(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [regionPeriod, setRegionPeriod] = useState('This Year');
  const [regionCustomRange, setRegionCustomRange] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [segmentPeriod, setSegmentPeriod] = useState('This Year');
  const [segmentCustomRange, setSegmentCustomRange] = useState(null);
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [chartMenu, setChartMenu] = useState(null);
  const [customChartCalTarget, setCustomChartCalTarget] = useState(null); // 'growth' | 'region' | 'segment' | null

  // Close menus on outside click / scroll / Escape
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (
        !e.target.closest?.('[role="listbox"]') &&
        !e.target.closest?.('[aria-haspopup="listbox"]') &&
        (!filterBarRef.current || !filterBarRef.current.contains(e.target))
      ) {
        setOpenFilterMenu(null);
        setChartMenu(null);
      }
      if (rowMenuRef.current && !rowMenuRef.current.contains(e.target) && !e.target.closest?.('[data-cust-more-btn]')) {
        setRowMenuState(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpenFilterMenu(null);
        setChartMenu(null);
        setRowMenuState(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const kpiCards = useMemo(() => {
    const total = Math.max(1, kpiMetrics.totalCustomers);
    const activeShareNum = (kpiMetrics.activeCustomers / total) * 100;
    const inactiveShareNum = (kpiMetrics.inactiveCustomers / total) * 100;
    const premiumShareNum = (kpiMetrics.premiumCustomers / total) * 100;

    return [
      { id: 'total', ...KPI_CARD_STYLES.total, value: kpiMetrics.totalCustomers.toLocaleString('en-US'), sub: 'vs last month', shareBadge: 'All', fillPct: 100 },
      { id: 'active', ...KPI_CARD_STYLES.active, value: kpiMetrics.activeCustomers.toLocaleString('en-US'), sub: `${activeShareNum.toFixed(1)}% of total`, shareBadge: `${activeShareNum.toFixed(1)}%`, fillPct: activeShareNum },
      { id: 'inactive', ...KPI_CARD_STYLES.inactive, value: kpiMetrics.inactiveCustomers.toLocaleString('en-US'), sub: `${inactiveShareNum.toFixed(1)}% of total`, shareBadge: `${inactiveShareNum.toFixed(1)}%`, fillPct: inactiveShareNum },
      { id: 'premium', ...KPI_CARD_STYLES.premium, value: kpiMetrics.premiumCustomers.toLocaleString('en-US'), sub: `${premiumShareNum.toFixed(1)}% of total`, shareBadge: `${premiumShareNum.toFixed(1)}%`, fillPct: premiumShareNum },
    ];
  }, [kpiMetrics]);

  const handleKpiClick = (kpiId) => {
    setPage(1);
    setActiveKpi((prev) => {
      const next = prev === kpiId ? null : kpiId;
      if (next === 'total') {
        setStatusFilter('All Statuses');
        setTypeFilter('All Types');
        setRegionFilter('All Regions');
      } else if (next === 'active') {
        setStatusFilter('Active');
      } else if (next === 'inactive') {
        setStatusFilter('Inactive');
      } else if (prev === 'active' || prev === 'inactive') {
        setStatusFilter('All Statuses');
      }
      return next;
    });
  };

  const hasActiveFilters = useMemo(() => (
    Boolean(activeKpi) ||
    Boolean(searchQuery.trim()) ||
    typeFilter !== 'All Types' ||
    statusFilter !== 'All Statuses' ||
    regionFilter !== 'All Regions' ||
    timeframeFilter !== 'Last 12 Months'
  ), [activeKpi, searchQuery, typeFilter, statusFilter, regionFilter, timeframeFilter]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (activeKpi === 'active' && c.status !== 'Active') return false;
      if (activeKpi === 'inactive' && c.status !== 'Inactive') return false;
      if (activeKpi === 'premium' && !c.isPremium) return false;

      if (typeFilter !== 'All Types' && c.type !== typeFilter) return false;
      if (statusFilter !== 'All Statuses' && c.status !== statusFilter) return false;

      if (regionFilter === 'Others') {
        if (PRIMARY_CHART_REGIONS.has(c.region)) return false;
      } else if (regionFilter !== 'All Regions' && c.region !== regionFilter) {
        return false;
      }

      if (timeframeFilter === 'Q4 2025' && !String(c.lastShipment || '').includes('Oct')) {
        return false;
      }

      if (q) {
        const hay = `${c.customerId} ${c.name} ${c.email} ${c.location} ${c.region} ${c.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, activeKpi, typeFilter, statusFilter, regionFilter, timeframeFilter, searchQuery]);

  const sortedCustomers = useMemo(() => {
    if (!sortConfig.key) return filteredCustomers;
    const copy = [...filteredCustomers];
    const mult = sortConfig.dir === 'asc' ? 1 : -1;
    copy.sort((a, b) => {
      const va = String(a[sortConfig.key] || '').toLowerCase();
      const vb = String(b[sortConfig.key] || '').toLowerCase();
      return va.localeCompare(vb, undefined, { numeric: true }) * mult;
    });
    return copy;
  }, [filteredCustomers, sortConfig]);

  const directoryTelemetry = useMemo(() => ({
    totalSpendUsd: filteredCustomers.reduce((sum, c) => sum + Number(c.totalSpendUsd || 0), 0),
    totalShipments: filteredCustomers.reduce((sum, c) => sum + Number(c.totalShipments || 0), 0),
    vipCount: filteredCustomers.filter((c) => c.isPremium).length,
  }), [filteredCustomers]);

  const totalPages = Math.max(1, Math.ceil(sortedCustomers.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedCustomers = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return sortedCustomers.slice(start, start + rowsPerPage);
  }, [sortedCustomers, safePage, rowsPerPage]);

  const handleToggleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: 'asc' };
    });
  };

  const selectedCustomer = useMemo(() => (
    customers.find((c) => c.id === selectedCustomerId) ||
    pagedCustomers[0] ||
    filteredCustomers[0] ||
    customers[0] ||
    null
  ), [customers, selectedCustomerId, pagedCustomers, filteredCustomers]);

  const handleResetFilters = () => {
    setActiveKpi(null);
    setSearchQuery('');
    setTypeFilter('All Types');
    setStatusFilter('All Statuses');
    setRegionFilter('All Regions');
    setTimeframeFilter('Last 12 Months');
    setOpenFilterMenu(null);
    setPage(1);
    showToast('Reset customer filters to full directory view.');
  };

  const handleToggleSelectAllVisible = () => {
    const visibleIds = pagedCustomers.map((c) => c.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedRowIds.includes(id));
    if (allSelected) {
      setSelectedRowIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedRowIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleToggleRowCheckbox = (id) => {
    setSelectedRowIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenRowMenu = (e, cust) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setRowMenuState((prev) =>
      prev?.customer?.id === cust.id
        ? null
        : {
          customer: cust,
          top: Math.min(window.innerHeight - 210, rect.bottom + 6),
          left: Math.max(12, Math.min(window.innerWidth - 205, rect.right - 188)),
        }
    );
  };

  const startIdx = filteredCustomers.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endIdx = Math.min(filteredCustomers.length, safePage * rowsPerPage);
  const directoryCountDisplay = hasActiveFilters
    ? `${filteredCustomers.length} matching customer${filteredCustomers.length === 1 ? '' : 's'}`
    : `${kpiMetrics.totalCustomers.toLocaleString('en-US')} customers`;

  const growthData = useMemo(
    () => (growthCustomRange ? buildCustomCustomerGrowthSeries(growthCustomRange) : CUSTOMER_GROWTH_SERIES['This Year']),
    [growthCustomRange]
  );
  const regionData = useMemo(
    () => (regionCustomRange ? buildCustomCustomerRegionSeries(regionCustomRange) : CUSTOMER_REGION_SERIES['This Year']),
    [regionCustomRange]
  );
  const segmentData = useMemo(
    () => (segmentCustomRange ? buildCustomCustomerSegmentSeries(segmentCustomRange) : CUSTOMER_SEGMENT_SERIES['This Year']),
    [segmentCustomRange]
  );
  const regionTotalCount = useMemo(
    () => regionData.reduce((sum, item) => sum + Number(item.count || 0), 0),
    [regionData]
  );

  const buildChartPeriodOptions = (customRange) => [
    { value: 'This Year', selected: !customRange },
    {
      value: 'Custom',
      meta: customRange ? formatRangeShort(customRange) : 'Select dates',
      highlight: Boolean(customRange),
      selected: Boolean(customRange),
    },
  ];

  const handleChartPeriodSelect = (cardKey, selectedVal) => {
    setChartMenu(null);
    if (selectedVal === 'Custom') {
      setCustomChartCalTarget(cardKey);
      return;
    }
    if (cardKey === 'growth') {
      setGrowthCustomRange(null);
      setGrowthPeriod('This Year');
      setHoveredBarIdx(null);
    } else if (cardKey === 'region') {
      setRegionCustomRange(null);
      setRegionPeriod('This Year');
      setHoveredRegion(null);
    } else if (cardKey === 'segment') {
      setSegmentCustomRange(null);
      setSegmentPeriod('This Year');
      setHoveredSegment(null);
    }
  };

  // Donut SVG math (r=44, circumference = 2 * PI * 44)
  const donutRadius = 42;
  const donutCirc = 2 * Math.PI * donutRadius;
  const regionDonutSlices = useMemo(() => {
    let offsetPct = 0;
    return regionData.map((item) => {
      const dashLen = (item.pct / 100) * donutCirc;
      const dashOffset = -(offsetPct / 100) * donutCirc;
      offsetPct += item.pct;
      return { ...item, dashLen, dashOffset };
    });
  }, [regionData, donutCirc]);

  // Pie SVG math
  const segmentPieSlices = useMemo(() => {
    let angle = 0;
    return segmentData.map((item) => {
      const sweep = (item.pct / 100) * 360;
      const startAngle = angle;
      const endAngle = angle + sweep;
      const midAngle = startAngle + sweep / 2;
      angle = endAngle;
      return {
        ...item,
        startAngle,
        endAngle,
        midAngle,
        path: buildPieSlicePath(64, 64, 52, startAngle, endAngle),
      };
    });
  }, [segmentData]);

  const activeBarPoint = hoveredBarIdx !== null ? growthData[hoveredBarIdx] : growthData[growthData.length - 1];
  const allVisibleChecked = pagedCustomers.length > 0 && pagedCustomers.every((c) => selectedRowIds.includes(c.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <style>{`
        .kpl-cust-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 2.08fr) minmax(304px, 0.92fr);
          gap: 15px;
          align-items: stretch;
        }
        .kpl-cust-charts-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          align-items: stretch;
        }
        .kpl-cust-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .kpl-cust-table-scroll {
          height: 282px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          overscroll-behavior: contain;
        }
        .kpl-cust-table-scroll::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }
        @media (max-width: 1180px) {
          .kpl-cust-split-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .kpl-cust-charts-grid {
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          }
        }
        @media (max-width: 900px) {
          .kpl-cust-table {
            min-width: 640px;
          }
        }
      `}</style>

      {/* ROW 1: 4 Round-Medallion KPI Cards (none pre-selected on initial load, zero background watermark icons) */}
      <section aria-label="Customer Portfolio Summary" className="kpl-admin-kpi-grid">
        {kpiCards.map((card) => {
          const isSelected = activeKpi === card.id;
          const isHovered = hoveredKpi === card.id;
          const IconComponent = card.Icon;

          return (
            <motion.button
              key={card.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${card.label}: ${card.value}, ${card.sub}. Click to filter customers.`}
              whileHover={{ y: -2.5 }}
              whileTap={{ scale: 0.99 }}
              onMouseEnter={() => setHoveredKpi(card.id)}
              onMouseLeave={() => setHoveredKpi((prev) => (prev === card.id ? null : prev))}
              onClick={() => handleKpiClick(card.id)}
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
              {/* Premium Circular Medallion Icon Badge with Hover Shine Sweep */}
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
                      animate={{ x: '160%', opacity: [0, 0.65, 0] }}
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
                <IconComponent
                  size={21}
                  color="#FFFFFF"
                  strokeWidth={2.3}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
                  }}
                />
              </span>

              {/* Clean Metric Content + Proportion Bar */}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                    {card.label}
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      color: isSelected ? card.accent : isHovered ? card.accent : '#64748B',
                      backgroundColor: isSelected ? '#FFFFFF' : isHovered ? card.tint : '#F8FAFC',
                      border: `1px solid ${isSelected ? card.border : isHovered ? card.border : '#E2E8F0'}`,
                      padding: '1px 7px',
                      borderRadius: '9999px',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    {isSelected ? 'Filtering ×' : isHovered ? 'Filter ↗' : card.shareBadge}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '23px',
                      fontWeight: '800',
                      color: '#0F172A',
                      lineHeight: 1.05,
                      letterSpacing: '-0.02em',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {card.value}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      color: card.trendUp ? '#15803D' : '#DC2626',
                      backgroundColor: card.trendUp ? '#ECFDF5' : '#FEF2F2',
                      border: `1px solid ${card.trendUp ? '#BBF7D0' : '#FECACA'}`,
                      padding: '1.5px 7px',
                      borderRadius: '9999px',
                      lineHeight: 1.3,
                    }}
                  >
                    {card.trend}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '500', color: '#64748B', whiteSpace: 'nowrap' }}>
                    {card.sub}
                  </span>
                  <div
                    aria-hidden="true"
                    style={{
                      flex: 1,
                      maxWidth: '64px',
                      height: '4px',
                      borderRadius: '9999px',
                      backgroundColor: '#EEF2F6',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.max(8, Math.min(100, card.fillPct))}%`,
                        height: '100%',
                        borderRadius: '9999px',
                        background: card.iconBg,
                        transition: 'width 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* ROW 2: Search & Unified Capsule Filter Toolbar */}
      <section
        ref={filterBarRef}
        aria-label="Customer Filter Toolbar"
        className="kpl-admin-card"
        style={{
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          overflow: 'visible',
          position: 'relative',
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            flexWrap: 'wrap',
          }}
        >
          {/* Search Input */}
          <div
            style={{
              flex: '1 1 250px',
              minWidth: '215px',
              height: '42px',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '0 12px',
              borderRadius: '11px',
              border: isSearchFocused ? '1px solid #FB923C' : '1px solid #E2E8F0',
              backgroundColor: isSearchFocused ? '#FFFFFF' : '#FAFBFD',
              boxShadow: isSearchFocused ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
              transition: 'border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <Search size={15} color={isSearchFocused || searchQuery ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Search customers by name, email, or customer ID"
              placeholder="Search by Name, Email, or Customer ID..."
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setPage(1);
                  showToast(`Found ${filteredCustomers.length} matching customer record(s).`);
                }
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              style={{
                border: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '12.5px',
                fontWeight: '500',
                color: '#0F172A',
                outline: 'none',
              }}
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => { setSearchQuery(''); setPage(1); searchInputRef.current?.focus(); }}
                style={{
                  border: 'none',
                  background: '#F1F5F9',
                  color: '#475569',
                  borderRadius: '9999px',
                  width: '20px',
                  height: '20px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <X size={12} />
              </button>
            ) : null}
          </div>

          {/* Unified Capsule Filter Dropdowns (zero repetitive words) */}
          <CustomerDropdown
            id="filter-cust-type"
            label="Customer Type"
            triggerAriaLabel="Filter by Customer Type"
            listboxAriaLabel="Customer Type options"
            value={typeFilter}
            leadingIcon={Building2}
            options={['All Types', ...CUSTOMER_TYPES]}
            isOpen={openFilterMenu === 'type'}
            onToggle={() => setOpenFilterMenu((prev) => (prev === 'type' ? null : 'type'))}
            onSelect={(val) => { setTypeFilter(val); setOpenFilterMenu(null); setPage(1); }}
            minWidth="148px"
            capsule
          />

          <CustomerDropdown
            id="filter-cust-status"
            label="Status"
            triggerAriaLabel="Filter by Customer Status"
            listboxAriaLabel="Status options"
            value={statusFilter}
            leadingIcon={ShieldCheck}
            options={['All Statuses', 'Active', 'Inactive']}
            isOpen={openFilterMenu === 'status'}
            onToggle={() => setOpenFilterMenu((prev) => (prev === 'status' ? null : 'status'))}
            onSelect={(val) => {
              setStatusFilter(val);
              if (activeKpi === 'active' || activeKpi === 'inactive') setActiveKpi(null);
              setOpenFilterMenu(null);
              setPage(1);
            }}
            minWidth="136px"
            capsule
          />

          <CustomerDropdown
            id="filter-cust-region"
            label="Region"
            triggerAriaLabel="Filter by Customer Region"
            listboxAriaLabel="Region options"
            value={regionFilter}
            leadingIcon={Globe2}
            options={[
              'All Regions',
              ...Array.from(new Set([...CUSTOMER_REGIONS, ...customers.map((c) => c.region).filter(Boolean)])),
              'Others',
            ]}
            isOpen={openFilterMenu === 'region'}
            onToggle={() => setOpenFilterMenu((prev) => (prev === 'region' ? null : 'region'))}
            onSelect={(val) => { setRegionFilter(val); setOpenFilterMenu(null); setPage(1); }}
            minWidth="142px"
            capsule
          />

          <CustomerDropdown
            id="filter-cust-timeframe"
            label="Timeframe"
            triggerAriaLabel="Filter by Timeframe"
            listboxAriaLabel="Timeframe options"
            value={timeframeFilter}
            leadingIcon={Calendar}
            options={['Last 12 Months', 'Last 6 Months', 'Q4 2025', 'This Year']}
            isOpen={openFilterMenu === 'timeframe'}
            onToggle={() => setOpenFilterMenu((prev) => (prev === 'timeframe' ? null : 'timeframe'))}
            onSelect={(val) => { setTimeframeFilter(val); setOpenFilterMenu(null); setPage(1); }}
            minWidth="162px"
            capsule
          />

          <motion.button
            type="button"
            whileHover={{ y: -1, boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)' }}
            whileTap={{ scale: 0.985 }}
            onClick={() => {
              setOpenFilterMenu(null);
              setPage(1);
              showToast(`Showing ${filteredCustomers.length} matching customer record(s).`);
            }}
            style={{
              height: '42px',
              padding: '0 17px',
              borderRadius: '11px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '12.5px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Search size={14} />
            <span>Search</span>
          </motion.button>

          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
            style={{
              height: '42px',
              padding: '0 13px',
              borderRadius: '11px',
              border: hasActiveFilters ? '1px solid #FDBA74' : '1px solid #E2E8F0',
              backgroundColor: hasActiveFilters ? '#FFF7ED' : '#FFFFFF',
              color: hasActiveFilters ? '#C2410C' : '#64748B',
              fontSize: '12.5px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: hasActiveFilters ? 'pointer' : 'default',
              opacity: hasActiveFilters ? 1 : 0.72,
              flexShrink: 0,
              transition: 'all 0.15s ease',
            }}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>

        {/* Interactive Active Filter Chips Strip */}
        {hasActiveFilters && (
          <div
            aria-label="Active customer filters"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              paddingTop: '8px',
              borderTop: '1px solid #F1F5F9',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Active filters:</span>
              {activeKpi && (
                <button
                  type="button"
                  onClick={() => handleKpiClick(activeKpi)}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #FED7AA',
                    backgroundColor: '#FFF7ED',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>KPI: {KPI_CARD_STYLES[activeKpi]?.label}</span>
                  <X size={11} />
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setPage(1); }}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #FED7AA',
                    backgroundColor: '#FFF7ED',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Query: "{searchQuery.trim()}"</span>
                  <X size={11} />
                </button>
              )}
              {typeFilter !== 'All Types' && (
                <button
                  type="button"
                  onClick={() => { setTypeFilter('All Types'); setPage(1); }}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #BFDBFE',
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Type: {typeFilter}</span>
                  <X size={11} />
                </button>
              )}
              {statusFilter !== 'All Statuses' && (
                <button
                  type="button"
                  onClick={() => { setStatusFilter('All Statuses'); if (activeKpi === 'active' || activeKpi === 'inactive') setActiveKpi(null); setPage(1); }}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #BBF7D0',
                    backgroundColor: '#ECFDF5',
                    color: '#15803D',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Status: {statusFilter}</span>
                  <X size={11} />
                </button>
              )}
              {regionFilter !== 'All Regions' && (
                <button
                  type="button"
                  onClick={() => { setRegionFilter('All Regions'); setPage(1); }}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #FED7AA',
                    backgroundColor: '#FFF7ED',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Region: {regionFilter}</span>
                  <X size={11} />
                </button>
              )}
              {timeframeFilter !== 'Last 12 Months' && (
                <button
                  type="button"
                  onClick={() => { setTimeframeFilter('Last 12 Months'); setPage(1); }}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #DDD6FE',
                    backgroundColor: '#F5F3FF',
                    color: '#6D28D9',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Period: {timeframeFilter}</span>
                  <X size={11} />
                </button>
              )}
            </div>

            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>
              {filteredCustomers.length} matching result{filteredCustomers.length === 1 ? '' : 's'}
            </span>
          </div>
        )}
      </section>

      {/* ROW 3: Split Main Section (Left Customer List Table + Right Customer Profile) */}
      <div className="kpl-cust-split-grid">
        {/* LEFT: Customer List Card (matched stretch height, full unclipped columns) */}
        <section
          aria-label="Customer List Table"
          className="kpl-admin-card"
          style={{
            padding: '16px 18px',
            overflow: 'visible',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            {/* Header Row with Quick Segment Pills */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      backgroundColor: '#FFF7ED',
                      border: '1px solid #FED7AA',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Users size={15} color="#EA580C" />
                  </span>
                  <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                    Customer List
                  </h2>
                </div>

                {/* Quick Status Switcher Pills */}
                <div
                  role="tablist"
                  aria-label="Customer directory quick filter tabs"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    padding: '3px',
                    borderRadius: '9px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'inactive', label: 'Inactive' },
                    { id: 'vip', label: 'VIP' },
                  ].map((tab) => {
                    const isTabActive =
                      (tab.id === 'all' && statusFilter === 'All Statuses' && activeKpi !== 'premium') ||
                      (tab.id === 'active' && statusFilter === 'Active' && activeKpi !== 'premium') ||
                      (tab.id === 'inactive' && statusFilter === 'Inactive' && activeKpi !== 'premium') ||
                      (tab.id === 'vip' && activeKpi === 'premium');

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isTabActive}
                        onClick={() => {
                          setPage(1);
                          if (tab.id === 'all') {
                            setStatusFilter('All Statuses');
                            if (activeKpi === 'active' || activeKpi === 'inactive' || activeKpi === 'premium') setActiveKpi(null);
                          } else if (tab.id === 'active') {
                            setStatusFilter('Active');
                            setActiveKpi('active');
                          } else if (tab.id === 'inactive') {
                            setStatusFilter('Inactive');
                            setActiveKpi('inactive');
                          } else if (tab.id === 'vip') {
                            setStatusFilter('All Statuses');
                            setActiveKpi('premium');
                          }
                        }}
                        style={{
                          padding: '3.5px 9px',
                          borderRadius: '6.5px',
                          border: 'none',
                          backgroundColor: isTabActive ? '#FFFFFF' : 'transparent',
                          color: isTabActive ? '#EA580C' : '#64748B',
                          boxShadow: isTabActive ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                          fontSize: '11px',
                          fontWeight: isTabActive ? '800' : '600',
                          cursor: 'pointer',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
                {/* Export Dropdown */}
                <div ref={exportBtnRef} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    aria-expanded={openFilterMenu === 'export'}
                    onClick={() => setOpenFilterMenu((prev) => (prev === 'export' ? null : 'export'))}
                    style={{
                      height: '34px',
                      padding: '0 12px',
                      borderRadius: '9px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#1E293B',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Download size={13.5} color="#475569" />
                    <span>Export</span>
                    <ChevronDown size={13} color="#64748B" />
                  </button>

                  {openFilterMenu === 'export' && (
                    <div
                      role="listbox"
                      aria-label="Customer export options"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 5px)',
                        right: 0,
                        width: '185px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 12px 26px rgba(15, 23, 42, 0.14)',
                        padding: '5px',
                        zIndex: 80,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onExportCsv(sortedCustomers);
                          setOpenFilterMenu(null);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          border: 'none',
                          borderRadius: '7px',
                          backgroundColor: 'transparent',
                          color: '#0F172A',
                          fontSize: '12px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Download size={13.5} color="#EA580C" /> Export Filtered CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenFilterMenu(null);
                          const scopeParts = [];
                          if (activeKpi) scopeParts.push(KPI_CARD_STYLES[activeKpi]?.label);
                          if (typeFilter !== 'All Types') scopeParts.push(typeFilter);
                          if (statusFilter !== 'All Statuses') scopeParts.push(statusFilter);
                          if (regionFilter !== 'All Regions') scopeParts.push(regionFilter);
                          if (timeframeFilter !== 'Last 12 Months') scopeParts.push(timeframeFilter);
                          if (searchQuery.trim()) scopeParts.push(`"${searchQuery.trim()}"`);
                          onOpenPrintSummary?.({
                            rows: sortedCustomers,
                            filterSummary: scopeParts.length ? scopeParts.join(' · ') : 'All Customer Directory Records',
                          });
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          border: 'none',
                          borderRadius: '7px',
                          backgroundColor: 'transparent',
                          color: '#0F172A',
                          fontSize: '12px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Printer size={13.5} color="#2563EB" /> Print Summary Sheet
                      </button>
                    </div>
                  )}
                </div>

                <motion.button
                  type="button"
                  whileHover={{ y: -1, boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)' }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => (onNavigateAddCustomer ? onNavigateAddCustomer() : onOpenModal('create', null))}
                  style={{
                    height: '34px',
                    padding: '0 13px',
                    borderRadius: '9px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={14} />
                  <span>Add Customer</span>
                </motion.button>
              </div>
            </div>

            {/* Bulk Action Strip when rows selected */}
            {selectedRowIds.length > 0 && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#9A3412' }}>
                  {selectedRowIds.length} customer{selectedRowIds.length > 1 ? 's' : ''} selected
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkUpdateStatus(selectedRowIds, 'Active');
                      setSelectedRowIds([]);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '7px',
                      border: '1px solid #BBF7D0',
                      backgroundColor: '#ECFDF5',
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
                      onBulkUpdateStatus(selectedRowIds, 'Inactive');
                      setSelectedRowIds([]);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '7px',
                      border: '1px solid #FECACA',
                      backgroundColor: '#FEF2F2',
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
                    onClick={() => setSelectedRowIds([])}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '7px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#475569',
                      fontSize: '11.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Table with Fixed Height, Invisible Internal Scrollbar & Sticky Header */}
            <div
              data-cust-table-scroll="true"
              className="kpl-cust-table-scroll"
              style={{ borderRadius: '11px', border: '1px solid #EEF2F6', backgroundColor: '#FFFFFF' }}
            >
              <table className="kpl-cust-table">
                <colgroup>
                  <col style={{ width: '30px' }} />
                  <col style={{ width: '80px' }} />
                  <col />
                  <col />
                  <col style={{ width: '82px' }} />
                  <col style={{ width: '104px' }} />
                  <col style={{ width: '78px' }} />
                  <col style={{ width: '92px' }} />
                </colgroup>
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#F8FAFC',
                      borderBottom: '1px solid #E2E8F0',
                      position: 'sticky',
                      top: 0,
                      zIndex: 5,
                      boxShadow: 'inset 0 -1px 0 #E2E8F0',
                    }}
                  >
                    <th style={{ padding: '10px 4px 10px 8px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        aria-label="Select all visible customers"
                        checked={allVisibleChecked}
                        onChange={handleToggleSelectAllVisible}
                        style={{ width: '14px', height: '14px', accentColor: '#EA580C', cursor: 'pointer' }}
                      />
                    </th>
                    <th style={{ padding: '10px 5px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleSort('customerId')}
                        style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '11.5px', fontWeight: '700', color: sortConfig.key === 'customerId' ? '#EA580C' : '#334155', cursor: 'pointer' }}
                      >
                        <span>ID</span>
                        <ArrowUpDown size={11} />
                      </button>
                    </th>
                    <th style={{ padding: '10px 6px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleSort('name')}
                        style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', fontWeight: '700', color: sortConfig.key === 'name' ? '#EA580C' : '#334155', cursor: 'pointer' }}
                      >
                        <span>Customer Name</span>
                        <ArrowUpDown size={11} />
                      </button>
                    </th>
                    <th style={{ padding: '10px 6px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      Email
                    </th>
                    <th style={{ padding: '10px 4px', textAlign: 'center', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      Type
                    </th>
                    <th style={{ padding: '10px 6px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleSort('region')}
                        style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '11.5px', fontWeight: '700', color: sortConfig.key === 'region' ? '#EA580C' : '#334155', cursor: 'pointer' }}
                      >
                        <span>Region</span>
                        <ArrowUpDown size={11} />
                      </button>
                    </th>
                    <th style={{ padding: '10px 6px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      Status
                    </th>
                    <th style={{ padding: '10px 8px 10px 4px', textAlign: 'center', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '32px 16px', textAlign: 'center', color: '#64748B' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                          No customers match your current filter criteria.
                        </div>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          style={{
                            marginTop: '6px',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #FDBA74',
                            backgroundColor: '#FFF7ED',
                            color: '#C2410C',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          Reset All Filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    pagedCustomers.map((cust) => {
                      const isFocused = selectedCustomer?.id === cust.id;
                      const isHovered = hoveredRowId === cust.id;
                      const isChecked = selectedRowIds.includes(cust.id);
                      const typeStyle = CUSTOMER_TYPE_STYLES[cust.type] || CUSTOMER_TYPE_STYLES.Corporate;
                      const statusStyle = CUSTOMER_STATUS_STYLES[cust.status] || CUSTOMER_STATUS_STYLES.Active;

                      return (
                        <tr
                          key={cust.id}
                          onMouseEnter={() => setHoveredRowId(cust.id)}
                          onMouseLeave={() => setHoveredRowId((prev) => (prev === cust.id ? null : prev))}
                          onClick={() => onSelectCustomer(cust.id)}
                          style={{
                            borderBottom: '1px solid #F1F5F9',
                            backgroundColor: isFocused ? '#FFF8F1' : isHovered ? '#F8FAFC' : '#FFFFFF',
                            cursor: 'pointer',
                            transition: 'background-color 0.14s ease',
                          }}
                        >
                          <td
                            style={{
                              padding: '11px 4px 11px 8px',
                              textAlign: 'center',
                              boxShadow: isFocused ? 'inset 3px 0 0 #EA580C' : 'none',
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Select ${cust.customerId}`}
                              checked={isChecked}
                              onChange={() => handleToggleRowCheckbox(cust.id)}
                              style={{ width: '14px', height: '14px', accentColor: '#EA580C', cursor: 'pointer' }}
                            />
                          </td>

                          <td style={{ padding: '11px 5px', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectCustomer(cust.id);
                                onOpenModal('view', cust);
                              }}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                padding: 0,
                                color: '#2563EB',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              {cust.customerId}
                            </button>
                          </td>

                          <td
                            title={cust.name}
                            style={{
                              padding: '11px 6px',
                              fontWeight: '700',
                              color: '#0F172A',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {cust.name}
                              </span>
                              {cust.isPremium && <Star size={11} fill="#F59E0B" color="#F59E0B" style={{ flexShrink: 0 }} title="Premium VIP" />}
                            </div>
                          </td>

                          <td
                            title={cust.email}
                            style={{
                              padding: '11px 6px',
                              color: '#475569',
                              fontSize: '12px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {cust.email}
                          </td>

                          <td style={{ padding: '11px 4px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: '68px',
                                padding: '2.5px 8px',
                                borderRadius: '7px',
                                backgroundColor: typeStyle.bg,
                                color: typeStyle.color,
                                border: `1px solid ${typeStyle.border}`,
                                fontSize: '11px',
                                fontWeight: '700',
                              }}
                            >
                              {cust.type}
                            </span>
                          </td>

                          <td
                            title={cust.region}
                            style={{
                              padding: '11px 6px',
                              color: '#1E293B',
                              fontSize: '12px',
                              fontWeight: '600',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {cust.region}
                          </td>

                          <td style={{ padding: '11px 5px', whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              title={`Status: ${cust.status} (click to toggle)`}
                              onClick={() => {
                                onSelectCustomer(cust.id);
                                onToggleStatus(cust);
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '2.5px 8px',
                                borderRadius: '9999px',
                                backgroundColor: statusStyle.bg,
                                color: statusStyle.color,
                                border: `1px solid ${statusStyle.border}`,
                                fontSize: '11px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              <span style={{ width: '5.5px', height: '5.5px', borderRadius: '9999px', backgroundColor: statusStyle.dot }} />
                              <span>{cust.status}</span>
                            </button>
                          </td>

                          <td
                            style={{ padding: '8px 8px 8px 4px', textAlign: 'center', whiteSpace: 'nowrap' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <button
                                type="button"
                                aria-label={`View ${cust.customerId}`}
                                title="View Details"
                                onClick={() => {
                                  onSelectCustomer(cust.id);
                                  onOpenModal('view', cust);
                                }}
                                style={{
                                  width: '25px',
                                  height: '25px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#FAFBFD',
                                  color: '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Eye size={12.5} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${cust.customerId}`}
                                title="Edit Customer"
                                onClick={() => {
                                  onSelectCustomer(cust.id);
                                  onOpenModal('edit', cust);
                                }}
                                style={{
                                  width: '25px',
                                  height: '25px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#FAFBFD',
                                  color: '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                data-cust-more-btn="true"
                                aria-label={`More actions for ${cust.customerId}`}
                                aria-expanded={rowMenuState?.customer?.id === cust.id}
                                onClick={(e) => handleOpenRowMenu(e, cust)}
                                style={{
                                  width: '25px',
                                  height: '25px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: rowMenuState?.customer?.id === cust.id ? '#FFF7ED' : '#FAFBFD',
                                  color: rowMenuState?.customer?.id === cust.id ? '#EA580C' : '#334155',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <MoreHorizontal size={13} />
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

          {/* Bottom Ledger Telemetry + Pagination Footer Anchored Flush With Right Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
            <div
              aria-label="Filtered Directory Telemetry"
              style={{
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #EEF2F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                fontSize: '11.5px',
                color: '#475569',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <span>
                  Filtered Portfolio: <strong style={{ color: '#0F172A' }}>{filteredCustomers.length}</strong> accounts
                </span>
                <span>
                  Combined Spend: <strong style={{ color: '#0F172A' }}>{formatCurrencyUsd(directoryTelemetry.totalSpendUsd)}</strong>
                </span>
                <span>
                  Total Shipments: <strong style={{ color: '#0F172A' }}>{directoryTelemetry.totalShipments}</strong>
                </span>
              </div>

              {selectedCustomer && (
                <button
                  type="button"
                  onClick={() => onOpenModal('view', selectedCustomer)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    fontSize: '11.5px',
                    fontWeight: '700',
                    color: '#EA580C',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>Inspecting: {selectedCustomer.customerId}</span>
                  <span>→</span>
                </button>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                fontSize: '12px',
                color: '#475569',
              }}
            >
              <div>
                Showing <strong style={{ color: '#0F172A' }}>{startIdx}–{endIdx}</strong> of{' '}
                <strong style={{ color: '#0F172A' }}>{directoryCountDisplay}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button
                    type="button"
                    aria-label="Previous customer page"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '7px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: safePage <= 1 ? '#CBD5E1' : '#334155',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                    const active = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        aria-label={`Customer list page ${pageNum}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setPage(pageNum)}
                        style={{
                          minWidth: '28px',
                          height: '28px',
                          padding: '0 6px',
                          borderRadius: '7px',
                          border: active ? '1px solid #EA580C' : '1px solid #E2E8F0',
                          backgroundColor: active ? '#EA580C' : '#FFFFFF',
                          color: active ? '#FFFFFF' : '#334155',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    aria-label="Next customer page"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '7px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: safePage >= totalPages ? '#CBD5E1' : '#334155',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#475569' }}>Rows per page:</span>
                  <CustomerDropdown
                    id="customer-rows-per-page"
                    triggerAriaLabel="Select customer rows per page"
                    listboxAriaLabel="Rows per page options"
                    value={`${rowsPerPage}`}
                    options={['5', '8', '12']}
                    isOpen={openFilterMenu === 'rpp'}
                    onToggle={() => setOpenFilterMenu((prev) => (prev === 'rpp' ? null : 'rpp'))}
                    onSelect={(val) => {
                      setRowsPerPage(Number(val));
                      setPage(1);
                      setOpenFilterMenu(null);
                    }}
                    minWidth="62px"
                    openUpward
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: Interactive Customer Profile Panel */}
        <CustomerProfileCard
          customer={selectedCustomer}
          onViewDetails={(cust) => onOpenModal('view', cust)}
          onEditCustomer={(cust) => onOpenModal('edit', cust)}
          onToggleStatus={onToggleStatus}
          onTogglePremium={onTogglePremium}
          onCopyEmail={onCopyEmail}
          onCopyPhone={(phone) => {
            navigator.clipboard?.writeText?.(phone).catch(() => { });
            showToast(`Copied ${phone} to clipboard.`);
          }}
        />
      </div>

      {/* ROW 4: 3 Bottom Interactive Analytics Cards */}
      <section aria-label="Customer Portfolio Analytics" className="kpl-cust-charts-grid">
        {/* CHART 1: Customer Growth Trend */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '11px',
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
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BarChart3 size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Customer Growth Trend
              </h3>
            </div>
            <CustomerDropdown
              id="chart-growth-period"
              triggerAriaLabel="Select Customer Growth Trend period"
              listboxAriaLabel="Growth period options"
              value={growthCustomRange ? formatRangeShort(growthCustomRange) : growthPeriod}
              options={buildChartPeriodOptions(growthCustomRange)}
              isOpen={chartMenu === 'growth'}
              onToggle={() => setChartMenu((p) => (p === 'growth' ? null : 'growth'))}
              onSelect={(v) => handleChartPeriodSelect('growth', v)}
              minWidth="104px"
              portalMenu
              alignRight
              compact
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11.5px',
              color: '#64748B',
              padding: '5px 9px',
              borderRadius: '8px',
              backgroundColor: '#FAFBFD',
              border: '1px solid #F1F5F9',
            }}
          >
            <span>
              <strong style={{ color: '#0F172A' }}>{activeBarPoint?.label}:</strong>{' '}
              <strong style={{ color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                {Number(activeBarPoint?.customers || 0).toLocaleString('en-US')}
              </strong>{' '}
              accounts
            </span>
            <span
              style={{
                padding: '1px 7px',
                borderRadius: '9999px',
                backgroundColor: String(activeBarPoint?.growth).startsWith('-') ? '#FEF2F2' : '#ECFDF5',
                color: String(activeBarPoint?.growth).startsWith('-') ? '#DC2626' : '#15803D',
                fontSize: '10.5px',
                fontWeight: '700',
              }}
            >
              {activeBarPoint?.growth} MoM
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '138px', paddingTop: '12px', position: 'relative' }}>
            {/* Y-Axis Scale */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '106px', fontSize: '10px', fontWeight: '600', color: '#94A3B8', paddingBottom: '18px' }}>
              <span>3K</span>
              <span>2K</span>
              <span>1K</span>
              <span>0</span>
            </div>

            {/* Bars + Subtle Horizontal Dashed Guide Lines */}
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${growthData.length}, minmax(0, 1fr))`, gap: '5px', alignItems: 'end', height: '116px', position: 'relative' }}>
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: '0 0 18px 0',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  pointerEvents: 'none',
                }}
              >
                {[0, 1, 2, 3].map((g) => (
                  <div key={g} style={{ borderTop: '1px dashed #EEF2F6', width: '100%' }} />
                ))}
              </div>

              {growthData.map((pt, idx) => {
                const heightPct = Math.max(18, Math.min(100, (pt.customers / 3000) * 100));
                const isActiveBar = hoveredBarIdx === idx || (hoveredBarIdx === null && idx === growthData.length - 1);
                return (
                  <button
                    key={pt.label}
                    type="button"
                    aria-label={`${pt.label}: ${pt.customers} customers`}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    onClick={() => setHoveredBarIdx((prev) => (prev === idx ? null : idx))}
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      height: '100%',
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    {hoveredBarIdx === idx && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-16px',
                          padding: '1px 5px',
                          borderRadius: '5px',
                          backgroundColor: '#0F172A',
                          color: '#FFFFFF',
                          fontSize: '9px',
                          fontWeight: '700',
                          whiteSpace: 'nowrap',
                          pointerEvents: 'none',
                        }}
                      >
                        {(pt.customers / 1000).toFixed(2)}k
                      </span>
                    )}
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '17px',
                        height: `${heightPct * 0.9}px`,
                        borderRadius: '5px 5px 2px 2px',
                        background: isActiveBar
                          ? 'linear-gradient(180deg, #FB923C 0%, #EA580C 100%)'
                          : 'linear-gradient(180deg, #FED7AA 0%, #F97316 100%)',
                        boxShadow: isActiveBar ? '0 4px 10px rgba(234, 88, 12, 0.28)' : 'none',
                        transition: 'transform 0.16s ease, background 0.16s ease',
                        transform: isActiveBar ? 'scaleY(1.04)' : 'scaleY(1)',
                        transformOrigin: 'bottom',
                      }}
                    />
                    <span style={{ fontSize: '9.5px', fontWeight: isActiveBar ? '800' : '600', color: isActiveBar ? '#EA580C' : '#64748B' }}>
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Range Gain: <strong style={{ color: '#15803D' }}>+{(growthData[growthData.length - 1]?.customers - growthData[0]?.customers || 0).toLocaleString('en-US')}</strong></span>
            <span>Peak: <strong style={{ color: '#0F172A' }}>{growthData[growthData.length - 1]?.label} ({growthData[growthData.length - 1]?.customers?.toLocaleString('en-US')})</strong></span>
          </div>
        </article>

        {/* CHART 2: Customer by Region (Interactive Donut) */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '11px',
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
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Globe2 size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Customer by Region
              </h3>
            </div>
            <CustomerDropdown
              id="chart-region-period"
              triggerAriaLabel="Select Customer by Region period"
              listboxAriaLabel="Region period options"
              value={regionCustomRange ? formatRangeShort(regionCustomRange) : regionPeriod}
              options={buildChartPeriodOptions(regionCustomRange)}
              isOpen={chartMenu === 'region'}
              onToggle={() => setChartMenu((p) => (p === 'region' ? null : 'region'))}
              onSelect={(v) => handleChartPeriodSelect('region', v)}
              minWidth="104px"
              portalMenu
              alignRight
              compact
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flex: 1 }}>
            <svg width="126" height="126" viewBox="0 0 124 124" style={{ flexShrink: 0 }} role="img" aria-label="Customer distribution by region donut chart">
              <circle cx="62" cy="62" r={donutRadius} fill="none" stroke="#F1F5F9" strokeWidth="19" />
              <g transform="rotate(-90 62 62)">
                {regionDonutSlices.map((slice) => {
                  const activeSelection = hoveredRegion || (regionFilter !== 'All Regions' ? regionFilter : null);
                  const isHighlighted = activeSelection === slice.label;
                  const isDimmed = Boolean(activeSelection && !isHighlighted);
                  return (
                    <circle
                      key={slice.label}
                      cx="62"
                      cy="62"
                      r={donutRadius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={isHighlighted ? 23 : 19}
                      strokeDasharray={`${slice.dashLen} ${donutCirc}`}
                      strokeDashoffset={slice.dashOffset}
                      opacity={isDimmed ? 0.45 : 1}
                      style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease, opacity 0.16s ease' }}
                      onMouseEnter={() => setHoveredRegion(slice.label)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      onClick={() => {
                        setRegionFilter((prev) => (prev === slice.label ? 'All Regions' : slice.label));
                        setPage(1);
                      }}
                    />
                  );
                })}
              </g>
              <text x="62" y="57" textAnchor="middle" style={{ fontSize: '14.5px', fontWeight: '800', fill: '#0F172A' }}>
                {hoveredRegion
                  ? `${regionData.find((r) => r.label === hoveredRegion)?.pct}%`
                  : regionFilter !== 'All Regions'
                    ? `${regionData.find((r) => r.label === regionFilter)?.pct || '100'}%`
                    : regionTotalCount.toLocaleString('en-US')}
              </text>
              <text x="62" y="71" textAnchor="middle" style={{ fontSize: '9px', fontWeight: '700', fill: '#64748B' }}>
                {hoveredRegion || (regionFilter !== 'All Regions' ? regionFilter : 'Global Share')}
              </text>
            </svg>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {regionData.map((slice) => {
                const active = regionFilter === slice.label;
                const hovered = hoveredRegion === slice.label;
                return (
                  <button
                    key={slice.label}
                    type="button"
                    aria-label={`Filter customer table by region ${slice.label} (${slice.pct}%)`}
                    onMouseEnter={() => setHoveredRegion(slice.label)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    onClick={() => {
                      setRegionFilter((prev) => (prev === slice.label ? 'All Regions' : slice.label));
                      setPage(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      padding: '5px 8px',
                      borderRadius: '8px',
                      border: active ? '1px solid #FB923C' : hovered ? '1px solid #E2E8F0' : '1px solid transparent',
                      backgroundColor: active ? '#FFF7ED' : hovered ? '#F8FAFC' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: active ? '700' : '600', color: active ? '#C2410C' : '#1E293B', minWidth: 0 }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: slice.color, flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{slice.label}</span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
                        {slice.count.toLocaleString('en-US')}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: active ? '#C2410C' : '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                        {slice.pct}%
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>
              Top Corridor: <strong style={{ color: '#0F172A' }}>{regionData[0]?.label} ({regionData[0]?.pct}%)</strong>
            </span>
            {regionFilter !== 'All Regions' ? (
              <button
                type="button"
                onClick={() => { setRegionFilter('All Regions'); setPage(1); }}
                style={{ border: 'none', background: 'transparent', padding: 0, fontSize: '11px', fontWeight: '700', color: '#EA580C', cursor: 'pointer' }}
              >
                Clear {regionFilter} ×
              </button>
            ) : (
              <span>Click region to filter</span>
            )}
          </div>
        </article>

        {/* CHART 3: Customer Segments (Interactive Pie Chart) */}
        <article
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '11px',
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
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <PieChart size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Customer Segments
              </h3>
            </div>
            <CustomerDropdown
              id="chart-segment-period"
              triggerAriaLabel="Select Customer Segments period"
              listboxAriaLabel="Segment period options"
              value={segmentCustomRange ? formatRangeShort(segmentCustomRange) : segmentPeriod}
              options={buildChartPeriodOptions(segmentCustomRange)}
              isOpen={chartMenu === 'segment'}
              onToggle={() => setChartMenu((p) => (p === 'segment' ? null : 'segment'))}
              onSelect={(v) => handleChartPeriodSelect('segment', v)}
              minWidth="104px"
              portalMenu
              alignRight
              compact
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flex: 1 }}>
            <svg width="128" height="128" viewBox="0 0 128 128" style={{ flexShrink: 0 }} role="img" aria-label="Customer segments distribution pie chart">
              {segmentPieSlices.map((slice) => {
                const activeTarget = hoveredSegment || (typeFilter !== 'All Types' ? typeFilter : null);
                const isActive = activeTarget === slice.label;
                const isDimmed = Boolean(activeTarget && !isActive);
                const rad = ((slice.midAngle - 90) * Math.PI) / 180;
                const tx = isActive ? Math.cos(rad) * 5 : 0;
                const ty = isActive ? Math.sin(rad) * 5 : 0;
                return (
                  <path
                    key={slice.label}
                    d={slice.path}
                    fill={slice.color}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    opacity={isDimmed ? 0.55 : 1}
                    transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)})`}
                    style={{ cursor: 'pointer', transition: 'transform 0.18s ease, opacity 0.16s ease' }}
                    onMouseEnter={() => setHoveredSegment(slice.label)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    onClick={() => {
                      setTypeFilter((prev) => (prev === slice.label ? 'All Types' : slice.label));
                      setPage(1);
                    }}
                  />
                );
              })}
            </svg>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {segmentData.map((slice) => {
                const active = typeFilter === slice.label;
                const hovered = hoveredSegment === slice.label;
                return (
                  <button
                    key={slice.label}
                    type="button"
                    aria-label={`Filter customer table by segment ${slice.label} (${slice.pct}%)`}
                    onMouseEnter={() => setHoveredSegment(slice.label)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    onClick={() => {
                      setTypeFilter((prev) => (prev === slice.label ? 'All Types' : slice.label));
                      setPage(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      padding: '5px 8px',
                      borderRadius: '8px',
                      border: active ? '1px solid #FB923C' : hovered ? '1px solid #E2E8F0' : '1px solid transparent',
                      backgroundColor: active ? '#FFF7ED' : hovered ? '#F8FAFC' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: active ? '700' : '600', color: active ? '#C2410C' : '#1E293B' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '9999px', backgroundColor: slice.color, flexShrink: 0 }} />
                      <span>{slice.label}</span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
                        {slice.count.toLocaleString('en-US')}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: active ? '#C2410C' : '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                        {slice.pct}%
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>
              Primary Tier: <strong style={{ color: '#0F172A' }}>{segmentData[0]?.label} ({segmentData[0]?.pct}%)</strong>
            </span>
            {typeFilter !== 'All Types' ? (
              <button
                type="button"
                onClick={() => { setTypeFilter('All Types'); setPage(1); }}
                style={{ border: 'none', background: 'transparent', padding: 0, fontSize: '11px', fontWeight: '700', color: '#EA580C', cursor: 'pointer' }}
              >
                Clear {typeFilter} ×
              </button>
            ) : (
              <span>Click segment to filter</span>
            )}
          </div>
        </article>
      </section>

      {/* Portaled Row Actions Menu */}
      {rowMenuState && typeof document !== 'undefined' && createPortal(
        <div
          ref={rowMenuRef}
          role="menu"
          aria-label={`Actions for ${rowMenuState.customer.customerId}`}
          style={{
            position: 'fixed',
            top: rowMenuState.top,
            left: rowMenuState.left,
            width: '196px',
            backgroundColor: '#FFFFFF',
            borderRadius: '11px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
            padding: '5px',
            zIndex: 960,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = rowMenuState.customer;
              setRowMenuState(null);
              onSelectCustomer(target.id);
              onOpenModal('view', target);
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#0F172A',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Eye size={13.5} color="#2563EB" /> View Profile
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = rowMenuState.customer;
              setRowMenuState(null);
              onSelectCustomer(target.id);
              onOpenModal('edit', target);
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#0F172A',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Pencil size={13.5} color="#EA580C" /> Edit Customer
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = rowMenuState.customer;
              setRowMenuState(null);
              onToggleStatus(target);
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#0F172A',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Power size={13.5} color={rowMenuState.customer.status === 'Active' ? '#D97706' : '#16A34A'} />
            {rowMenuState.customer.status === 'Active' ? 'Mark Inactive' : 'Activate Account'}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = rowMenuState.customer;
              setRowMenuState(null);
              onTogglePremium(target);
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#0F172A',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Star size={13.5} color="#7C3AED" />
            {rowMenuState.customer.isPremium ? 'Remove VIP Tier' : 'Upgrade to VIP'}
          </button>

          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '3px 4px' }} />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = rowMenuState.customer;
              setRowMenuState(null);
              onRequestDelete(target);
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#DC2626',
              fontSize: '12px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Trash2 size={13.5} color="#DC2626" /> Remove Customer
          </button>
        </div>,
        document.body
      )}

      {/* Centered Custom Date Picker for Customer Growth / Region / Segments Analytics */}
      {customChartCalTarget && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          <CustomDateRangePopover
            centered
            modalTitle={
              customChartCalTarget === 'growth'
                ? 'Customer Growth Trend — Custom Date Range'
                : customChartCalTarget === 'region'
                  ? 'Customer by Region — Custom Date Range'
                  : 'Customer Segments — Custom Date Range'
            }
            modalSubtitle="Select custom year, month, and start-to-end dates"
            initialRange={
              (customChartCalTarget === 'growth'
                ? growthCustomRange
                : customChartCalTarget === 'region'
                  ? regionCustomRange
                  : segmentCustomRange) || CUSTOMER_CHART_DEFAULT_RANGE
            }
            defaultRange={CUSTOMER_CHART_DEFAULT_RANGE}
            onApply={(pickedRange) => {
              const target = customChartCalTarget;
              if (target === 'growth') {
                setGrowthCustomRange(pickedRange);
                setGrowthPeriod('Custom');
                setHoveredBarIdx(null);
              } else if (target === 'region') {
                setRegionCustomRange(pickedRange);
                setRegionPeriod('Custom');
                setHoveredRegion(null);
              } else if (target === 'segment') {
                setSegmentCustomRange(pickedRange);
                setSegmentPeriod('Custom');
                setHoveredSegment(null);
              }
              setCustomChartCalTarget(null);
              showToast?.(`Applied custom range (${formatRangeShort(pickedRange)})`);
            }}
            onClose={() => setCustomChartCalTarget(null)}
          />
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
