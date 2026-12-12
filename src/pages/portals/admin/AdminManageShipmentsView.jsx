import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ship,
  Check,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  Truck,
  Anchor,
  Package,
  Eye,
  Pencil,
  MoreHorizontal,
  Calendar,
  Search,
  Filter,
  Plus,
  Download,
  Trash2,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Navigation,
  Printer,
  Box,
} from 'lucide-react';
import { CustomDateRangePopover, MONTH_INDEX_BY_SHORT, formatRangeShort } from './AdminDateRangePicker';
import {
  SHIPMENT_STATUS_OPTIONS,
  resolvePortMeta,
} from './shipmentData';

const STATUS_ICON_META = {
  Delivered: {
    bg: '#ECFDF5',
    border: '#BBF7D0',
    color: '#15803D',
    icon: CheckCircle2,
  },
  'In Transit': {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    color: '#1D4ED8',
    icon: Truck,
  },
  Delayed: {
    bg: '#FFF7ED',
    border: '#FED7AA',
    color: '#C2410C',
    icon: Clock,
  },
  'Customs Hold': {
    bg: '#FEF2F2',
    border: '#FECACA',
    color: '#B91C1C',
    icon: AlertTriangle,
  },
  Exception: {
    bg: '#FEF2F2',
    border: '#FECACA',
    color: '#DC2626',
    icon: AlertTriangle,
  },
  'At Port': {
    bg: '#F0F9FF',
    border: '#BAE6FD',
    color: '#0369A1',
    icon: Anchor,
  },
  Booked: {
    bg: '#F8FAFC',
    border: '#CBD5E1',
    color: '#475569',
    icon: Package,
  },
};

function parseShipmentDisplayDateToIso(str) {
  if (!str) return null;
  const trimmed = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (!match) return null;
  const monthIdx = MONTH_INDEX_BY_SHORT[match[1].toLowerCase()];
  if (monthIdx === undefined) return null;
  const mm = String(monthIdx + 1).padStart(2, '0');
  const dd = String(Number(match[2])).padStart(2, '0');
  return `${match[3]}-${mm}-${dd}`;
}

const ETD_PRESETS = [
  { id: 'all', label: 'All ETD Dates', range: null },
  { id: 'peak', label: 'Oct 18 – Oct 28, 2025', range: { start: '2025-10-18', end: '2025-10-28' } },
  { id: 'second-half', label: 'Oct 15 – Oct 31, 2025', range: { start: '2025-10-15', end: '2025-10-31' } },
  { id: 'first-half', label: 'Oct 01 – Oct 14, 2025', range: { start: '2025-10-01', end: '2025-10-14' } },
];

const MANAGE_ORANGE_THEME = {
  gradient: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
  shadow: 'rgba(234, 88, 12, 0.28)',
  ring: 'rgba(255, 138, 61, 0.16)',
  accent: '#EA580C',
  accentDark: '#9A3412',
  hoverBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF9F2 100%)',
  activeBg: 'linear-gradient(180deg, #FFFBF6 0%, #FFF3E6 100%)',
  borderHover: '#FDBA74',
  softBg: '#FFF7ED',
  softBorder: '#FED7AA',
};

const KPI_VARIANT_CONFIG = {
  total: {
    ...MANAGE_ORANGE_THEME,
    Icon: Ship,
  },
  delivered: {
    ...MANAGE_ORANGE_THEME,
    Icon: CheckCircle2,
  },
  transit: {
    ...MANAGE_ORANGE_THEME,
    Icon: Truck,
  },
  delayed: {
    ...MANAGE_ORANGE_THEME,
    Icon: AlertTriangle,
  },
};

const ManageShipmentKpiCard = ({ card, isSelected, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const cfg = KPI_VARIANT_CONFIG[card.variant] || KPI_VARIANT_CONFIG.total;
  const IconComp = cfg.Icon;
  const clampedPct = Math.max(5, Math.min(100, Number(card.sharePct) || 0));

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2.5 }}
      whileTap={{ scale: 0.99 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${card.value}, ${card.subtitle}. Click to filter shipments.`}
      style={{
        width: '100%',
        padding: '15px 16px',
        borderRadius: '15px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '98px',
        textAlign: 'left',
        cursor: 'pointer',
        background: isSelected
          ? cfg.activeBg
          : hovered
            ? cfg.hoverBg
            : 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%)',
        border: isSelected
          ? `1.5px solid ${cfg.accent}`
          : hovered
            ? `1.5px solid ${cfg.borderHover}`
            : '1px solid #E2E8F0',
        boxShadow: isSelected
          ? `0 10px 26px ${cfg.shadow.replace('0.28', '0.16').replace('0.26', '0.16')}, inset 0 1px 0 #FFFFFF`
          : hovered
            ? `0 14px 28px ${cfg.shadow.replace('0.28', '0.12').replace('0.26', '0.12')}, inset 0 1px 0 #FFFFFF`
            : '0 4px 16px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
        transition: 'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Left Precision Layered Medallion */}
      <div
        style={{
          position: 'relative',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
          boxShadow:
            hovered || isSelected
              ? 'inset 0 2px 3px rgba(255, 255, 255, 0.48), 0 0 0 5px rgba(255, 138, 61, 0.16), 0 8px 18px rgba(234, 88, 12, 0.28)'
              : 'inset 0 2px 3px rgba(255, 255, 255, 0.42), 0 0 0 3px rgba(255, 138, 61, 0.16), 0 5px 12px rgba(234, 88, 12, 0.28)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
          transform: hovered || isSelected ? 'scale(1.06)' : 'scale(1)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        <div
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
          {hovered && (
            <motion.span
              initial={{ x: '-120%', opacity: 0 }}
              animate={{ x: '160%', opacity: [0, 0.62, 0] }}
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
        <IconComp
          size={22}
          color="#FFFFFF"
          strokeWidth={2.25}
          style={{
            position: 'relative',
            zIndex: 1,
            filter: 'drop-shadow(0 1px 2px rgba(15, 23, 42, 0.25))',
          }}
        />
      </div>

      {/* Right Executive Content & Micro-Visualization */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: hovered || isSelected ? cfg.accentDark : '#475569',
              transition: 'color 0.18s ease',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {card.title}
          </span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: isSelected
                ? '#FFFFFF'
                : hovered
                  ? cfg.accent
                  : '#64748B',
              backgroundColor: isSelected
                ? cfg.accent
                : hovered
                  ? cfg.softBg
                  : '#F8FAFC',
              border: isSelected
                ? `1px solid ${cfg.accent}`
                : hovered
                  ? `1px solid ${cfg.softBorder}`
                  : '1px solid #E2E8F0',
              borderRadius: '9999px',
              padding: '1.5px 8px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.16s ease',
            }}
          >
            {isSelected ? (hovered ? 'Clear ×' : 'Filtering') : card.actionHint}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
          <motion.span
            key={card.value}
            initial={{ y: 3, opacity: 0.65 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              fontSize: '23px',
              fontWeight: '800',
              color: '#0F172A',
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {card.value}
          </motion.span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: '700',
              color: card.trendColor,
              backgroundColor: card.trendBg,
              border: `1px solid ${card.trendBorder}`,
              borderRadius: '9999px',
              padding: '1.5px 7px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
            }}
          >
            {card.trend}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: '500',
              color: '#64748B',
              lineHeight: 1.25,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {card.subtitle}
          </span>
          <span
            aria-hidden="true"
            style={{
              flex: 1,
              minWidth: '34px',
              height: '4px',
              borderRadius: '9999px',
              backgroundColor: '#F1F5F9',
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                display: 'block',
                height: '100%',
                width: `${clampedPct}%`,
                borderRadius: '9999px',
                backgroundColor: cfg.accent,
                opacity: hovered || isSelected ? 1 : 0.78,
                transition: 'width 0.28s ease, opacity 0.16s ease',
              }}
            />
          </span>
        </div>
      </div>
    </motion.button>
  );
};

export const AdminManageShipmentsView = ({
  shipments,
  liveMetrics,
  selectedTrackId,
  createVersion = 0,
  onSelectTrackId,
  onSwitchToTrack,
  onOpenCreateModal,
  onOpenEditModal,
  onOpenViewModal,
  onDeleteRequest,
  onQuickStatusChange,
  onAdvanceStage,
  onPrintTrackingSheet,
  onExportCsv,
  showToast,
}) => {
  // Filter states
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [portFilter, setPortFilter] = useState('All Ports');
  const [etdRange, setEtdRange] = useState(null); // { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' } | null
  const [searchQuery, setSearchQuery] = useState('');
  const [colFilters, setColFilters] = useState({
    shipmentNo: '',
    consignee: '',
    origin: '',
    destination: '',
    etd: '',
    eta: '',
    status: '',
  });
  const [activeColSearch, setActiveColSearch] = useState(null); // { key, label } | null
  const [appliedFlash, setAppliedFlash] = useState(false);

  // Table & selection states
  const [selectedIds, setSelectedIds] = useState([]);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [focusedMapId, setFocusedMapId] = useState(
    () =>
      selectedTrackId ||
      shipments.find((s) => s.status === 'In Transit')?.id ||
      shipments[0]?.id ||
      ''
  );

  // Menus & popovers
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [portMenuOpen, setPortMenuOpen] = useState(false);
  const [portSearchQuery, setPortSearchQuery] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [etdMenuOpen, setEtdMenuOpen] = useState(false);
  const [etdCalendarAnchor, setEtdCalendarAnchor] = useState(null);
  const [draftFromIso, setDraftFromIso] = useState('2025-10-15');
  const [draftToIso, setDraftToIso] = useState('2025-10-31');
  const [rowMenuState, setRowMenuState] = useState(null); // { row, top, left }

  const statusWrapRef = useRef(null);
  const portWrapRef = useRef(null);
  const exportWrapRef = useRef(null);
  const etdWrapRef = useRef(null);
  const etdTriggerRef = useRef(null);
  const colSearchInputRef = useRef(null);

  useEffect(() => {
    if (activeColSearch) {
      const raf = requestAnimationFrame(() => colSearchInputRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [activeColSearch]);

  // Jump to page 1 and focus newly created shipment on creation
  useEffect(() => {
    if (createVersion > 0 && shipments[0]) {
      setCurrentPage(1);
      setFocusedMapId(shipments[0].id);
    }
  }, [createVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clean up selected IDs if shipments get removed
  useEffect(() => {
    const validIds = new Set(shipments.map((s) => s.id));
    setSelectedIds((prev) => prev.filter((id) => validIds.has(id)));
    if (focusedMapId && !validIds.has(focusedMapId)) {
      setFocusedMapId(shipments.find((s) => s.status === 'In Transit')?.id || shipments[0]?.id || '');
    }
  }, [shipments, focusedMapId]);

  // Global outside-click & Escape listener for dropdowns
  useEffect(() => {
    const handleOutside = (e) => {
      if (statusWrapRef.current && !statusWrapRef.current.contains(e.target)) {
        setStatusMenuOpen(false);
      }
      if (portWrapRef.current && !portWrapRef.current.contains(e.target)) {
        setPortMenuOpen(false);
      }
      if (exportWrapRef.current && !exportWrapRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
      if (etdWrapRef.current && !etdWrapRef.current.contains(e.target)) {
        setEtdMenuOpen(false);
      }
      if (!e.target.closest?.('[data-kpl-manage-row-menu="true"]')) {
        setRowMenuState(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setStatusMenuOpen(false);
        setPortMenuOpen(false);
        setExportMenuOpen(false);
        setEtdMenuOpen(false);
        setRowMenuState(null);
        setActiveColSearch(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  // Unique ports with LOCODE sorted cleanly
  const uniquePorts = useMemo(() => {
    const set = new Set();
    shipments.forEach((s) => {
      if (s.origin) set.add(s.origin);
      if (s.destination) set.add(s.destination);
    });
    return Array.from(set)
      .sort((a, b) => a.localeCompare(b))
      .map((name) => ({
        name,
        code: resolvePortMeta(name)?.portCode || '',
      }));
  }, [shipments]);

  const filteredPortOptions = useMemo(() => {
    const q = portSearchQuery.trim().toLowerCase();
    if (!q) return uniquePorts;
    return uniquePorts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  }, [uniquePorts, portSearchQuery]);

  // Filtered rows
  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const colNoQ = colFilters.shipmentNo.trim().toLowerCase();
    const colConsigneeQ = colFilters.consignee.trim().toLowerCase();
    const colOriginQ = colFilters.origin.trim().toLowerCase();
    const colDestQ = colFilters.destination.trim().toLowerCase();
    const colEtdQ = colFilters.etd.trim().toLowerCase();
    const colEtaQ = colFilters.eta.trim().toLowerCase();
    const colStatusQ = colFilters.status.trim().toLowerCase();

    return shipments.filter((s) => {
      if (statusFilter !== 'All Status' && s.status !== statusFilter) return false;
      if (portFilter !== 'All Ports' && s.origin !== portFilter && s.destination !== portFilter) {
        return false;
      }
      if (etdRange?.start && etdRange?.end) {
        const etdIso = parseShipmentDisplayDateToIso(s.etd || s.milestones?.[0]?.date);
        if (etdIso && (etdIso < etdRange.start || etdIso > etdRange.end)) return false;
      }
      if (q) {
        const hay = `${s.shipmentNo} ${s.billOfLading || ''} ${s.containerNo || ''} ${s.consignee} ${s.origin} ${s.destination}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const etdText = String(s.etd || s.milestones?.[0]?.date || 'Oct 21, 2025');
      if (colNoQ && !String(s.shipmentNo || '').toLowerCase().includes(colNoQ)) return false;
      if (colConsigneeQ && !String(s.consignee || '').toLowerCase().includes(colConsigneeQ)) {
        return false;
      }
      if (colOriginQ && !String(s.origin || '').toLowerCase().includes(colOriginQ)) return false;
      if (colDestQ && !String(s.destination || '').toLowerCase().includes(colDestQ)) return false;
      if (colEtdQ && !etdText.toLowerCase().includes(colEtdQ)) return false;
      if (colEtaQ && !String(s.eta || '').toLowerCase().includes(colEtaQ)) return false;
      if (colStatusQ && !String(s.status || '').toLowerCase().includes(colStatusQ)) return false;
      return true;
    });
  }, [shipments, statusFilter, portFilter, etdRange, searchQuery, colFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredShipments.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = useMemo(
    () => filteredShipments.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage),
    [filteredShipments, safePage, rowsPerPage]
  );

  // Sync map focus if visibleRows change & current focus is empty
  const focusedMapShipment = useMemo(() => {
    return (
      shipments.find((s) => s.id === focusedMapId) ||
      filteredShipments.find((s) => s.status === 'In Transit') ||
      filteredShipments[0] ||
      shipments[0]
    );
  }, [shipments, filteredShipments, focusedMapId]);

  const allVisibleSelected =
    visibleRows.length > 0 && visibleRows.every((row) => selectedIds.includes(row.id));

  const toggleSelectAllVisible = () => {
    const visibleIds = visibleRows.map((r) => r.id);
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeColChips = useMemo(() => {
    const meta = [
      { key: 'shipmentNo', label: 'Shipment No.' },
      { key: 'consignee', label: 'Consignee' },
      { key: 'origin', label: 'Origin' },
      { key: 'destination', label: 'Destination' },
      { key: 'etd', label: 'ETD' },
      { key: 'eta', label: 'ETA' },
      { key: 'status', label: 'Status' },
    ];
    return meta
      .filter((item) => Boolean(colFilters[item.key]?.trim()))
      .map((item) => ({ ...item, val: colFilters[item.key].trim() }));
  }, [colFilters]);

  const hasColFilters = Object.values(colFilters).some((v) => String(v || '').trim() !== '');

  const hasActiveFilters =
    statusFilter !== 'All Status' ||
    portFilter !== 'All Ports' ||
    Boolean(etdRange) ||
    searchQuery.trim() !== '' ||
    hasColFilters;

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setEtdMenuOpen(false);
    setAppliedFlash(true);
    setTimeout(() => setAppliedFlash(false), 750);
    showToast?.(
      hasActiveFilters
        ? `Showing ${filteredShipments.length} matching shipments`
        : `Showing all ${shipments.length} shipments`
    );
  };

  const handleResetFilters = () => {
    setStatusFilter('All Status');
    setPortFilter('All Ports');
    setEtdRange(null);
    setSearchQuery('');
    setColFilters({
      shipmentNo: '',
      consignee: '',
      origin: '',
      destination: '',
      etd: '',
      eta: '',
      status: '',
      all: '',
    });
    setActiveColSearch(null);
    setCurrentPage(1);
    setEtdMenuOpen(false);
    showToast?.('All filters reset');
  };

  const handleKpiSelect = (preset) => {
    setCurrentPage(1);
    if (preset === 'All') {
      setStatusFilter('All Status');
      showToast?.(`Showing all ${shipments.length} shipments`);
    } else {
      const next = statusFilter === preset ? 'All Status' : preset;
      setStatusFilter(next);
      if (next === 'All Status') {
        showToast?.(`Showing all ${shipments.length} shipments`);
      } else {
        const count = shipments.filter((s) => s.status === next).length;
        showToast?.(`Filtered ${count} ${next} shipments`);
      }
    }
  };

  const handleExportSelection = (scope) => {
    setExportMenuOpen(false);
    let rowsToExport = filteredShipments;
    let label = 'filtered shipments';
    if (scope === 'selected') {
      rowsToExport = shipments.filter((s) => selectedIds.includes(s.id));
      label = 'selected shipments';
    } else if (scope === 'all') {
      rowsToExport = shipments;
      label = 'all shipments';
    }
    if (rowsToExport.length === 0) {
      showToast?.('Select at least one shipment row to export selected');
      return;
    }
    onExportCsv?.(rowsToExport, label);
  };

  const openRowMoreMenu = (e, row) => {
    e.stopPropagation();
    if (rowMenuState?.row?.id === row.id) {
      setRowMenuState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 188;
    const menuHeight = 205;
    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const left = Math.max(12, Math.min(rect.right - menuWidth, vw - menuWidth - 12));
    const top =
      rect.bottom + 6 + menuHeight <= vh - 12
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuHeight - 6);
    setRowMenuState({ row, top, left });
  };

  // KPI cards matching exact reference image order & semantic colors
  const kpiCards = useMemo(
    () => [
      {
        id: 'shp-kpi-total',
        variant: 'total',
        title: 'Total Shipments',
        value: liveMetrics.total.toLocaleString(),
        trend: '↑ 12.5%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: 'vs last month',
        sharePct: 100,
        actionHint: 'All',
        statusPreset: 'All',
      },
      {
        id: 'shp-kpi-delivered',
        variant: 'delivered',
        title: 'Delivered Shipments',
        value: liveMetrics.delivered.toLocaleString(),
        trend: '↑ 14.2%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: `${liveMetrics.deliveredPct}% Success Rate`,
        sharePct: Number(liveMetrics.deliveredPct),
        actionHint: 'Filter',
        statusPreset: 'Delivered',
      },
      {
        id: 'shp-kpi-transit',
        variant: 'transit',
        title: 'In Transit',
        value: liveMetrics.inTransit.toLocaleString(),
        trend: '↓ 3.1%',
        trendColor: '#DC2626',
        trendBg: '#FEF2F2',
        trendBorder: '#FECACA',
        subtitle: `${liveMetrics.inTransitPct}% of Total`,
        sharePct: Number(liveMetrics.inTransitPct),
        actionHint: 'Track',
        statusPreset: 'In Transit',
      },
      {
        id: 'shp-kpi-delayed',
        variant: 'delayed',
        title: 'Delayed Shipments',
        value: liveMetrics.delayed.toLocaleString(),
        trend: '↓ 8.6%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: `${liveMetrics.delayedPct}% of Total`,
        sharePct: Number(liveMetrics.delayedPct),
        actionHint: 'Review',
        statusPreset: 'Delayed',
      },
    ],
    [liveMetrics]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <style>{`
        .kpl-manage-dropdown-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
        }
        .kpl-manage-dropdown-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .kpl-manage-dropdown-scroll::-webkit-scrollbar-track {
          background: transparent;
          border-radius: 9999px;
        }
        .kpl-manage-dropdown-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 9999px;
        }
        .kpl-manage-dropdown-scroll::-webkit-scrollbar-thumb:hover {
          background: #94A3B8;
        }
        .kpl-manage-filter-bar {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 10px 13px;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }
        .kpl-manage-control {
          height: 36px;
          border-radius: 9px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          color: #1E293B;
          font-size: 12.5px;
          font-weight: 500;
          transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
        }
        .kpl-manage-control:hover {
          border-color: #CBD5E1;
          background: #FFFFFF;
        }
        .kpl-manage-control:focus-within,
        .kpl-manage-control:focus {
          border-color: #FB923C;
          background: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.11);
          outline: none;
        }
        .kpl-manage-table-row {
          border-bottom: 1px solid #F1F5F9;
          transition: background-color 0.14s ease;
          cursor: pointer;
        }
        .kpl-manage-table-row:hover {
          background-color: #FFFBF7;
        }
        .kpl-manage-action-icon {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          border: 1px solid #E2E8F0;
          background: #FFFFFF;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .kpl-manage-action-icon:hover {
          border-color: #FDBA74;
          background: #FFF7ED;
          color: #C2410C;
        }
        .kpl-manage-chips-strip,
        .kpl-manage-table-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-manage-chips-strip::-webkit-scrollbar,
        .kpl-manage-table-scroll::-webkit-scrollbar {
          display: none;
        }
        .kpl-manage-search-shell {
          border: 1px solid #E2E8F0;
          background-color: #FFFFFF;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
        }
        .kpl-manage-search-shell:hover {
          border-color: #FDBA74;
          background-color: #FFFDF9;
          box-shadow: 0 2px 8px rgba(234, 88, 12, 0.08);
        }
        .kpl-manage-search-shell:focus-within,
        .kpl-manage-search-shell[data-search-active="true"] {
          border-color: #FB923C;
          background-color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(251, 146, 60, 0.15), 0 2px 8px rgba(234, 88, 12, 0.1);
        }
        .kpl-manage-search-trigger {
          transition: background-color 0.14s ease, color 0.14s ease, transform 0.14s ease;
        }
        .kpl-manage-search-shell:hover .kpl-manage-search-trigger,
        .kpl-manage-search-shell:focus-within .kpl-manage-search-trigger,
        .kpl-manage-search-trigger:hover {
          background-color: #FFF7ED !important;
          color: #EA580C !important;
        }
        .kpl-manage-search-trigger:hover {
          transform: scale(1.06);
        }
        .kpl-manage-search-clear {
          transition: background-color 0.14s ease, color 0.14s ease;
        }
        .kpl-manage-search-clear:hover {
          background-color: #FFF7ED !important;
          color: #EA580C !important;
        }
      `}</style>

      {/* ================================================================
          ROW 2: 4 SEMANTIC INTERACTIVE KPI SUMMARY CARDS
          ================================================================ */}
      <section aria-label="Manage Shipments Metrics" className="kpl-admin-kpi-grid">
        {kpiCards.map((card) => (
          <ManageShipmentKpiCard
            key={card.id}
            card={card}
            isSelected={card.statusPreset !== 'All' && statusFilter === card.statusPreset}
            onSelect={(selected) => handleKpiSelect(selected.statusPreset)}
          />
        ))}
      </section>

      {/* ================================================================
          ROW 3: UNIFIED HORIZONTAL FILTER STRIP BAR
          ================================================================ */}
      <section aria-label="Shipment Filters" className="kpl-manage-filter-bar">
        {/* All Status Custom Scrollable Dropdown */}
        <div ref={statusWrapRef} style={{ position: 'relative' }}>
          <button
            type="button"
            aria-label="Filter by Status"
            aria-haspopup="listbox"
            aria-expanded={statusMenuOpen}
            onClick={() => {
              setStatusMenuOpen((p) => !p);
              setPortMenuOpen(false);
              setEtdMenuOpen(false);
            }}
            className="kpl-manage-control"
            style={{
              minWidth: '132px',
              padding: '0 11px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              cursor: 'pointer',
              fontWeight: statusFilter !== 'All Status' ? '700' : '500',
              borderColor:
                statusMenuOpen || statusFilter !== 'All Status' ? '#FDBA74' : '#E2E8F0',
              backgroundColor: statusFilter !== 'All Status' ? '#FFF7ED' : '#F8FAFC',
              color: statusFilter !== 'All Status' ? '#C2410C' : '#1E293B',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  backgroundColor:
                    statusFilter === 'All Status'
                      ? '#94A3B8'
                      : STATUS_ICON_META[statusFilter]?.color || '#EA580C',
                }}
              />
              <span>{statusFilter}</span>
            </span>
            <ChevronDown
              size={13.5}
              color="#64748B"
              style={{
                transform: statusMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.16s ease',
              }}
            />
          </button>

          {statusMenuOpen && (
            <div
              role="listbox"
              aria-label="Status Options"
              style={{
                position: 'absolute',
                top: 'calc(100% + 7px)',
                left: 0,
                width: '206px',
                backgroundColor: '#FFFFFF',
                borderRadius: '13px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                padding: '6px',
                zIndex: 80,
              }}
            >
              <div
                className="kpl-manage-dropdown-scroll"
                style={{
                  maxHeight: '220px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {['All Status', ...SHIPMENT_STATUS_OPTIONS].map((opt) => {
                  const isSelected = statusFilter === opt;
                  const meta = STATUS_ICON_META[opt];
                  const dotColor = opt === 'All Status' ? '#64748B' : meta?.color || '#EA580C';
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setStatusFilter(opt);
                        setCurrentPage(1);
                        setStatusMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: isSelected ? '#FFF7ED' : 'transparent',
                        color: isSelected ? '#C2410C' : '#1E293B',
                        fontSize: '12.5px',
                        fontWeight: isSelected ? '700' : '500',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '9999px',
                            backgroundColor: dotColor,
                          }}
                        />
                        <span>{opt}</span>
                      </span>
                      {isSelected && <Check size={13.5} color="#EA580C" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* All Ports Custom Scrollable Dropdown */}
        <div ref={portWrapRef} style={{ position: 'relative' }}>
          <button
            type="button"
            aria-label="Filter by Port"
            aria-haspopup="listbox"
            aria-expanded={portMenuOpen}
            onClick={() => {
              setPortMenuOpen((p) => !p);
              setPortSearchQuery('');
              setStatusMenuOpen(false);
              setEtdMenuOpen(false);
            }}
            className="kpl-manage-control"
            style={{
              minWidth: '142px',
              padding: '0 11px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              cursor: 'pointer',
              fontWeight: portFilter !== 'All Ports' ? '700' : '500',
              borderColor:
                portMenuOpen || portFilter !== 'All Ports' ? '#FDBA74' : '#E2E8F0',
              backgroundColor: portFilter !== 'All Ports' ? '#FFF7ED' : '#F8FAFC',
              color: portFilter !== 'All Ports' ? '#C2410C' : '#1E293B',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <MapPin
                size={13.5}
                color={portFilter !== 'All Ports' ? '#EA580C' : '#64748B'}
              />
              <span>{portFilter}</span>
            </span>
            <ChevronDown
              size={13.5}
              color="#64748B"
              style={{
                transform: portMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.16s ease',
              }}
            />
          </button>

          {portMenuOpen && (
            <div
              role="listbox"
              aria-label="Port Options"
              style={{
                position: 'absolute',
                top: 'calc(100% + 7px)',
                left: 0,
                width: '248px',
                backgroundColor: '#FFFFFF',
                borderRadius: '13px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                padding: '8px',
                zIndex: 80,
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              {/* Compact Port Search Input */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  height: '32px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  padding: '0 8px',
                }}
              >
                <Search size={13} color="#94A3B8" />
                <input
                  type="text"
                  aria-label="Search ports"
                  value={portSearchQuery}
                  onChange={(e) => setPortSearchQuery(e.target.value)}
                  placeholder="Search port city or code..."
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: 'none',
                    background: 'transparent',
                    fontSize: '12px',
                    color: '#0F172A',
                    outline: 'none',
                  }}
                />
                {portSearchQuery && (
                  <button
                    type="button"
                    aria-label="Clear port search"
                    onClick={() => setPortSearchQuery('')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#64748B',
                      display: 'inline-flex',
                      padding: 0,
                      cursor: 'pointer',
                    }}
                  >
                    <X size={12.5} />
                  </button>
                )}
              </div>

              {/* Scrollable Port List (neat fixed maxHeight with thin scrollbar) */}
              <div
                className="kpl-manage-dropdown-scroll"
                style={{
                  maxHeight: '212px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  paddingRight: '2px',
                }}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={portFilter === 'All Ports'}
                  onClick={() => {
                    setPortFilter('All Ports');
                    setCurrentPage(1);
                    setPortMenuOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: portFilter === 'All Ports' ? '#FFF7ED' : 'transparent',
                    color: portFilter === 'All Ports' ? '#C2410C' : '#0F172A',
                    fontSize: '12.5px',
                    fontWeight: portFilter === 'All Ports' ? '700' : '600',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>All Ports</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '10.5px',
                        color: '#64748B',
                        backgroundColor: '#F1F5F9',
                        borderRadius: '9999px',
                        padding: '1px 7px',
                        fontWeight: '600',
                      }}
                    >
                      {uniquePorts.length}
                    </span>
                    {portFilter === 'All Ports' && (
                      <Check size={13.5} color="#EA580C" strokeWidth={2.5} />
                    )}
                  </span>
                </button>

                {filteredPortOptions.length === 0 ? (
                  <div
                    style={{
                      padding: '14px 10px',
                      textAlign: 'center',
                      fontSize: '12px',
                      color: '#64748B',
                    }}
                  >
                    No ports match &ldquo;{portSearchQuery}&rdquo;
                  </div>
                ) : (
                  filteredPortOptions.map((port) => {
                    const isSelected = portFilter === port.name;
                    return (
                      <button
                        key={port.name}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setPortFilter(port.name);
                          setCurrentPage(1);
                          setPortMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: isSelected ? '#FFF7ED' : 'transparent',
                          color: isSelected ? '#C2410C' : '#1E293B',
                          fontSize: '12.5px',
                          fontWeight: isSelected ? '700' : '500',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                          <MapPin
                            size={12}
                            color={isSelected ? '#EA580C' : '#94A3B8'}
                          />
                          <span>{port.name}</span>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {port.code && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: '700',
                                color: isSelected ? '#C2410C' : '#64748B',
                                backgroundColor: isSelected ? '#FFEDD5' : '#F1F5F9',
                                borderRadius: '5px',
                                padding: '1px 5px',
                                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                              }}
                            >
                              {port.code}
                            </span>
                          )}
                          {isSelected && <Check size={13.5} color="#EA580C" strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* ETD Range Selector Popover */}
        <div ref={etdWrapRef} style={{ position: 'relative' }}>
          <button
            ref={etdTriggerRef}
            type="button"
            data-custom-cal-trigger="true"
            aria-label="ETD Date Range"
            aria-expanded={etdMenuOpen}
            onClick={() => setEtdMenuOpen((prev) => !prev)}
            className="kpl-manage-control"
            style={{
              padding: '0 12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              cursor: 'pointer',
              minWidth: '124px',
              borderColor: etdRange ? '#FDBA74' : '#E2E8F0',
              backgroundColor: etdRange ? '#FFF7ED' : '#F8FAFC',
              color: etdRange ? '#C2410C' : '#1E293B',
              fontWeight: etdRange ? '700' : '500',
            }}
          >
            <Calendar size={13.5} color={etdRange ? '#EA580C' : '#64748B'} />
            <span>{etdRange ? formatRangeShort(etdRange, '2025') : 'ETD Range'}</span>
            {etdRange ? (
              <X
                size={12.5}
                onClick={(ev) => {
                  ev.stopPropagation();
                  setEtdRange(null);
                  setCurrentPage(1);
                }}
              />
            ) : (
              <ChevronDown size={13} color="#64748B" />
            )}
          </button>

          {etdMenuOpen && (
            <div
              role="dialog"
              aria-label="Select ETD Range"
              style={{
                position: 'absolute',
                top: 'calc(100% + 7px)',
                left: 0,
                width: '272px',
                backgroundColor: '#FFFFFF',
                borderRadius: '13px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                padding: '10px',
                zIndex: 75,
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: '700',
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '2px 4px',
                }}
              >
                Departure Window (ETD)
              </div>
              {ETD_PRESETS.map((preset) => {
                const isSelected =
                  (!etdRange && !preset.range) ||
                  (etdRange &&
                    preset.range &&
                    etdRange.start === preset.range.start &&
                    etdRange.end === preset.range.end);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setEtdRange(preset.range);
                      if (preset.range) {
                        setDraftFromIso(preset.range.start);
                        setDraftToIso(preset.range.end);
                      }
                      setCurrentPage(1);
                      setEtdMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: isSelected ? '1px solid #FDBA74' : '1px solid transparent',
                      backgroundColor: isSelected ? '#FFF7ED' : '#F8FAFC',
                      color: isSelected ? '#C2410C' : '#1E293B',
                      fontSize: '12px',
                      fontWeight: isSelected ? '700' : '500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{preset.label}</span>
                    {isSelected && <Check size={13} color="#EA580C" />}
                  </button>
                );
              })}

              <div
                style={{
                  borderTop: '1px solid #F1F5F9',
                  marginTop: '3px',
                  paddingTop: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="date"
                    aria-label="ETD From Date"
                    value={draftFromIso}
                    onChange={(e) => setDraftFromIso(e.target.value)}
                    style={{
                      height: '30px',
                      borderRadius: '7px',
                      border: '1px solid #E2E8F0',
                      fontSize: '11px',
                      padding: '0 6px',
                      color: '#1E293B',
                    }}
                  />
                  <input
                    type="date"
                    aria-label="ETD To Date"
                    value={draftToIso}
                    onChange={(e) => setDraftToIso(e.target.value)}
                    style={{
                      height: '30px',
                      borderRadius: '7px',
                      border: '1px solid #E2E8F0',
                      fontSize: '11px',
                      padding: '0 6px',
                      color: '#1E293B',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (draftFromIso && draftToIso) {
                        const start = draftFromIso <= draftToIso ? draftFromIso : draftToIso;
                        const end = draftFromIso <= draftToIso ? draftToIso : draftFromIso;
                        setEtdRange({ start, end });
                        setCurrentPage(1);
                      }
                      setEtdMenuOpen(false);
                    }}
                    style={{
                      flex: 1,
                      height: '30px',
                      borderRadius: '8px',
                      backgroundColor: '#EA580C',
                      color: '#FFFFFF',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    Apply Dates
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEtdMenuOpen(false);
                      setEtdCalendarAnchor(etdTriggerRef.current?.getBoundingClientRect() || null);
                    }}
                    style={{
                      height: '30px',
                      padding: '0 9px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Calendar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Input */}
        <div
          className="kpl-manage-control"
          style={{
            flex: '1 1 230px',
            display: 'flex',
            alignItems: 'center',
            padding: '0 10px',
            gap: '7px',
          }}
        >
          <Search size={14} color="#94A3B8" style={{ flexShrink: 0 }} />
          <input
            type="text"
            aria-label="Search shipments"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyFilters();
            }}
            placeholder="Search by Shipment No., BOL, Consignee..."
            style={{
              flex: 1,
              minWidth: 0,
              border: 'none',
              background: 'transparent',
              fontSize: '12.5px',
              color: '#0F172A',
              outline: 'none',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#64748B',
                display: 'inline-flex',
                cursor: 'pointer',
                padding: '2px',
              }}
            >
              <X size={13.5} />
            </button>
          )}
        </div>

        {/* Apply Filters CTA */}
        <button
          type="button"
          onClick={handleApplyFilters}
          style={{
            height: '36px',
            padding: '0 16px',
            borderRadius: '9px',
            border: 'none',
            background: 'linear-gradient(135deg, #FF7324 0%, #EA580C 100%)',
            color: '#FFFFFF',
            fontSize: '12.5px',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
            transition: 'transform 0.14s ease',
          }}
        >
          <Filter size={13.5} strokeWidth={2.2} />
          <span>Apply Filters</span>
        </button>

        {/* Reset Button */}
        <button
          type="button"
          onClick={handleResetFilters}
          style={{
            height: '36px',
            padding: '0 13px',
            borderRadius: '9px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            color: hasActiveFilters ? '#0F172A' : '#475569',
            fontSize: '12.5px',
            fontWeight: '600',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={13} color="#64748B" />
          <span>Reset</span>
        </button>
      </section>

      {/* ================================================================
          ROW 4: SHIPMENTS LIST INTERACTIVE TABLE CARD
          ================================================================ */}
      <section
        aria-label="Shipments List"
        className="kpl-admin-card"
        style={{
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          borderColor: appliedFlash ? '#FDBA74' : undefined,
          transition: 'border-color 0.25s ease',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'nowrap',
            gap: '10px',
            minHeight: '34px',
          }}
        >
          <div
            className="kpl-manage-chips-strip"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              flex: '1 1 0%',
              minWidth: 0,
              overflowX: 'auto',
              flexWrap: 'nowrap',
            }}
          >
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%)',
                border: '1px solid #FDBA74',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Box size={16} color="#EA580C" strokeWidth={2.2} />
            </div>
            <h2
              style={{
                fontSize: '15.5px',
                fontWeight: '800',
                color: '#0F172A',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              <span>Shipments List</span>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#C2410C',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  borderRadius: '9999px',
                  padding: '1px 8px',
                }}
              >
                ({filteredShipments.length})
              </span>
            </h2>

            {selectedIds.length > 0 && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FDBA74',
                  borderRadius: '9999px',
                  padding: '3px 10px',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  color: '#9A3412',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{selectedIds.length} selected</span>
                <button
                  type="button"
                  onClick={() => handleExportSelection('selected')}
                  style={{
                    border: 'none',
                    background: '#EA580C',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '11px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Clear
                </button>
              </div>
            )}

            {activeColChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  setColFilters((prev) => ({ ...prev, [chip.key]: '' }));
                  setCurrentPage(1);
                }}
                title={`Remove ${chip.label} filter`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2.5px 9px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  color: '#C2410C',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  flexShrink: 0,
                  maxWidth: '140px',
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {chip.label}: {chip.val}
                </span>
                <X size={11} style={{ flexShrink: 0 }} />
              </button>
            ))}

            {activeColChips.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setColFilters({
                    shipmentNo: '',
                    consignee: '',
                    origin: '',
                    destination: '',
                    etd: '',
                    eta: '',
                    status: '',
                  });
                  setActiveColSearch(null);
                  setCurrentPage(1);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2.5px 9px',
                  borderRadius: '9999px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  color: '#475569',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <RotateCcw size={10} />
                <span>Clear All</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap', flexShrink: 0 }}>
            {/* Column-Filter Inline Search Box (appears left of Export strictly when user activates a column filter) */}
            {activeColSearch &&
              (() => {
                const activeSearchVal = colFilters[activeColSearch.key] || '';
                const handleTriggerColSearch = () => {
                  colSearchInputRef.current?.focus();
                  if (activeSearchVal.trim()) {
                    setCurrentPage(1);
                    if (filteredShipments.length > 0) {
                      setFocusedMapId(filteredShipments[0].id);
                      onSelectTrackId?.(filteredShipments[0].id);
                      showToast?.(
                        `Showing ${filteredShipments.length} matching shipment${
                          filteredShipments.length === 1 ? '' : 's'
                        }`
                      );
                    } else {
                      showToast?.(`No shipments match "${activeSearchVal.trim()}"`);
                    }
                  }
                };
                return (
                  <motion.div
                    key="manage-inline-col-search"
                    data-kpl-manage-inline-search="true"
                    data-search-active="true"
                    className="kpl-manage-search-shell"
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      width: '196px',
                      height: '34px',
                      padding: '0 6px 0 4px',
                      borderRadius: '9999px',
                      flexShrink: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Search column filter"
                      title={
                        activeSearchVal.trim()
                          ? 'Search & focus top matching shipment'
                          : `Filter ${activeColSearch.label}`
                      }
                      onClick={handleTriggerColSearch}
                      className="kpl-manage-search-trigger"
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: '#FFF7ED',
                        color: '#EA580C',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <Search size={12.5} strokeWidth={2.25} />
                    </button>
                    <input
                      ref={colSearchInputRef}
                      id="kpl-manage-col-inline-search"
                      type="text"
                      value={activeSearchVal}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setColFilters((prev) => ({ ...prev, [activeColSearch.key]: nextVal }));
                        setCurrentPage(1);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleTriggerColSearch();
                        }
                      }}
                      placeholder={`Search ${activeColSearch.label}...`}
                      aria-label={`Search ${activeColSearch.label}`}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        height: '100%',
                        border: 'none',
                        background: 'transparent',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        color: '#0F172A',
                        outline: 'none',
                        padding: 0,
                      }}
                    />
                    {activeSearchVal.trim() && (
                      <span
                        data-kpl-manage-search-count="true"
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#C2410C',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FED7AA',
                          borderRadius: '9999px',
                          padding: '1px 5px',
                          lineHeight: 1.2,
                          fontVariantNumeric: 'tabular-nums',
                          flexShrink: 0,
                        }}
                      >
                        {filteredShipments.length}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Close column search"
                      title="Close column search"
                      onClick={() => {
                        const key = activeColSearch.key;
                        setColFilters((prev) => ({ ...prev, [key]: '' }));
                        setActiveColSearch(null);
                        setCurrentPage(1);
                      }}
                      className="kpl-manage-search-clear"
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: 'none',
                        background: 'transparent',
                        color: '#64748B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        flexShrink: 0,
                        cursor: 'pointer',
                      }}
                    >
                      <X size={11.5} strokeWidth={2.3} />
                    </button>
                  </motion.div>
                );
              })()}
            {/* Export Dropdown */}
            <div ref={exportWrapRef} style={{ position: 'relative' }}>
              <button
                type="button"
                aria-expanded={exportMenuOpen}
                onClick={() => setExportMenuOpen((p) => !p)}
                style={{
                  height: '34px',
                  padding: '0 13px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  fontSize: '12.5px',
                  fontWeight: '600',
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

              {exportMenuOpen && (
                <div
                  role="menu"
                  aria-label="Export Shipments Options"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: '205px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '11px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.14)',
                    padding: '6px',
                    zIndex: 70,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExportSelection('filtered')}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#0F172A',
                      fontSize: '12px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Export Filtered CSV</span>
                    <span style={{ color: '#64748B', fontSize: '11px' }}>
                      {filteredShipments.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExportSelection('selected')}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: selectedIds.length ? '#0F172A' : '#94A3B8',
                      fontSize: '12px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Export Selected Rows</span>
                    <span style={{ fontSize: '11px' }}>{selectedIds.length}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExportSelection('all')}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#0F172A',
                      fontSize: '12px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Export Full Directory</span>
                    <span style={{ color: '#64748B', fontSize: '11px' }}>{shipments.length}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Primary Create Shipment CTA */}
            <button
              type="button"
              onClick={onOpenCreateModal}
              style={{
                height: '34px',
                padding: '0 15px',
                borderRadius: '9px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF7324 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Create Shipment</span>
            </button>
          </div>
        </div>

        {/* Table Container (fixed viewport height prevents expand/contract shifts when filtering) */}
        <div
          className="kpl-manage-table-scroll"
          style={{
            overflowX: 'auto',
            overflowY: 'auto',
            height: rowsPerPage === 6 ? '332px' : undefined,
            minHeight: '332px',
            border: '1px solid #F1F5F9',
            borderRadius: '11px',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '820px',
              textAlign: 'left',
            }}
          >
            <thead style={{ position: 'sticky', top: 0, zIndex: 2, backgroundColor: '#F8FAFC' }}>
              <tr
                style={{
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <th style={{ padding: '10px 10px 10px 14px', width: '34px' }}>
                  <input
                    type="checkbox"
                    aria-label="Select all visible shipments"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    style={{
                      width: '15px',
                      height: '15px',
                      accentColor: '#EA580C',
                      cursor: 'pointer',
                    }}
                  />
                </th>
                {[
                  { key: 'shipmentNo', label: 'Shipment No.', align: 'left' },
                  { key: 'consignee', label: 'Consignee', align: 'left' },
                  { key: 'origin', label: 'Origin', align: 'left' },
                  { key: 'destination', label: 'Destination', align: 'left' },
                  { key: 'etd', label: 'ETD', align: 'left' },
                  { key: 'eta', label: 'ETA', align: 'left' },
                  { key: 'status', label: 'Status', align: 'left' },
                  { key: 'actions', label: 'Actions', align: 'right', isActionCol: true },
                ].map((col) => {
                  if (col.isActionCol) {
                    return (
                      <th
                        key={col.key}
                        style={{
                          padding: '10px 11px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          color: '#334155',
                          textAlign: col.align,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span>{col.label}</span>
                      </th>
                    );
                  }
                  const isFiltered =
                    col.key === 'status'
                      ? statusFilter !== 'All Status' || Boolean(colFilters.status)
                      : Boolean(colFilters[col.key]);
                  const isSearchActive = activeColSearch?.key === col.key;
                  return (
                    <th
                      key={col.key}
                      style={{
                        padding: '10px 11px',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        color: isFiltered || isSearchActive ? '#EA580C' : '#334155',
                        textAlign: col.align,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <button
                        type="button"
                        data-kpl-manage-col-trigger="true"
                        aria-label={`Filter ${col.label} column`}
                        aria-expanded={isSearchActive}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveColSearch((prev) =>
                            prev?.key === col.key ? null : { key: col.key, label: col.label }
                          );
                        }}
                        style={{
                          border: 'none',
                          background: isSearchActive
                            ? '#FFEDD5'
                            : isFiltered
                              ? '#FFF7ED'
                              : 'transparent',
                          borderRadius: '6px',
                          padding: '2px 4px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          color: 'inherit',
                          cursor: 'pointer',
                          transition: 'background 0.14s ease, color 0.14s ease',
                        }}
                      >
                        <span>{col.label}</span>
                        <Filter
                          size={10}
                          color={isFiltered || isSearchActive ? '#EA580C' : '#94A3B8'}
                          strokeWidth={isFiltered || isSearchActive ? 2.6 : 2}
                        />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    style={{
                      padding: '32px 16px',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <Package size={24} color="#94A3B8" />
                      <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#334155' }}>
                        No shipments match these filter criteria
                      </div>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '9999px',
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
                    </div>
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const isChecked = selectedIds.includes(row.id);
                  const isMapFocused = focusedMapShipment?.id === row.id;
                  const st = STATUS_ICON_META[row.status] || STATUS_ICON_META.Booked;
                  const StIcon = st.icon;
                  const etdText = row.etd || row.milestones?.[0]?.date || 'Oct 21, 2025';
                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        setFocusedMapId(row.id);
                        onSelectTrackId?.(row.id);
                      }}
                      className="kpl-manage-table-row"
                      style={{
                        backgroundColor: isMapFocused ? '#FFFBF6' : '#FFFFFF',
                        boxShadow: isMapFocused ? 'inset 3px 0 0 #EA580C' : 'none',
                      }}
                    >
                      <td
                        style={{ padding: '10px 10px 10px 14px' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Select ${row.shipmentNo}`}
                          checked={isChecked}
                          onChange={() => toggleSelectRow(row.id)}
                          style={{
                            width: '15px',
                            height: '15px',
                            accentColor: '#EA580C',
                            cursor: 'pointer',
                          }}
                        />
                      </td>
                      <td style={{ padding: '10px 11px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedMapId(row.id);
                            onSelectTrackId?.(row.id);
                          }}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            padding: 0,
                            color: '#1D56C8',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          {row.shipmentNo}
                        </button>
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          fontSize: '12.5px',
                          fontWeight: '600',
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.consignee}
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          fontSize: '12.5px',
                          color: '#334155',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.origin}
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          fontSize: '12.5px',
                          color: '#334155',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.destination}
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          fontSize: '12px',
                          color: '#475569',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {etdText}
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          fontSize: '12px',
                          color: '#0F172A',
                          fontWeight: '500',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.eta}
                      </td>
                      <td style={{ padding: '10px 11px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            backgroundColor: st.bg,
                            border: `1px solid ${st.border}`,
                            color: st.color,
                            fontSize: '11px',
                            fontWeight: '700',
                          }}
                        >
                          <StIcon size={11.5} strokeWidth={2.4} />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td
                        style={{
                          padding: '10px 11px',
                          textAlign: 'right',
                          whiteSpace: 'nowrap',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <button
                            type="button"
                            title="View Details"
                            aria-label={`Inspect ${row.shipmentNo}`}
                            onClick={() => onOpenViewModal?.(row)}
                            className="kpl-manage-action-icon"
                          >
                            <Eye size={13.5} />
                          </button>
                          <button
                            type="button"
                            title="Edit Shipment"
                            aria-label={`Edit ${row.shipmentNo}`}
                            onClick={() => onOpenEditModal?.(row)}
                            className="kpl-manage-action-icon"
                          >
                            <Pencil size={13.5} />
                          </button>
                          <button
                            type="button"
                            data-kpl-manage-row-menu="true"
                            title="More actions"
                            aria-label="More actions"
                            aria-expanded={rowMenuState?.row?.id === row.id}
                            onClick={(e) => openRowMoreMenu(e, row)}
                            className="kpl-manage-action-icon"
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

        {/* Clean Pagination Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            paddingTop: '2px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '500' }}>
              Showing{' '}
              <strong style={{ color: '#0F172A' }}>
                {filteredShipments.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}
                –{Math.min(safePage * rowsPerPage, filteredShipments.length)}
              </strong>{' '}
              of <strong style={{ color: '#0F172A' }}>{filteredShipments.length}</strong> shipments
            </span>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                color: '#64748B',
              }}
            >
              <span>Rows</span>
              <select
                aria-label="Rows per page"
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                style={{
                  height: '28px',
                  borderRadius: '7px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  padding: '0 6px',
                  fontSize: '12px',
                  color: '#0F172A',
                  fontWeight: '600',
                }}
              >
                {[6, 8, 12].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                height: '30px',
                padding: '0 10px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: safePage <= 1 ? '#CBD5E1' : '#334155',
                fontSize: '12px',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={13} />
              <span>Prev</span>
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const isCurrent = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    border: isCurrent ? '1px solid #EA580C' : '1px solid #E2E8F0',
                    backgroundColor: isCurrent ? '#EA580C' : '#FFFFFF',
                    color: isCurrent ? '#FFFFFF' : '#475569',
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
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              style={{
                height: '30px',
                padding: '0 10px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: safePage >= totalPages ? '#CBD5E1' : '#334155',
                fontSize: '12px',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              <span>Next</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* Portal Floating Row Action Menu (never clipped inside table container) */}
      {rowMenuState &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-kpl-manage-row-menu="true"
            role="menu"
            aria-label={`Actions for ${rowMenuState.row.shipmentNo}`}
            style={{
              position: 'fixed',
              top: `${rowMenuState.top}px`,
              left: `${rowMenuState.left}px`,
              width: '188px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
              padding: '6px',
              zIndex: 1400,
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSelectTrackId?.(rowMenuState.row.id);
                onSwitchToTrack?.();
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Navigation size={13.5} color="#EA580C" />
              <span>Track Live Journey</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onAdvanceStage?.(rowMenuState.row);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <CheckCircle2 size={13.5} color="#16A34A" />
              <span>Advance Stage</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onQuickStatusChange?.(rowMenuState.row, 'Delivered');
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Check size={13.5} color="#15803D" />
              <span>Mark Delivered</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onQuickStatusChange?.(rowMenuState.row, 'Delayed');
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <AlertTriangle size={13.5} color="#D97706" />
              <span>Flag Delay</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPrintTrackingSheet?.(rowMenuState.row);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Printer size={13.5} color="#64748B" />
              <span>Print Sheet</span>
            </button>
            <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '3px 4px' }} />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDeleteRequest?.(rowMenuState.row);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#DC2626',
                fontSize: '12px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Trash2 size={13.5} color="#DC2626" />
              <span>Remove Shipment</span>
            </button>
          </div>,
          document.body
        )}

      {/* Optional Full Calendar Popover for ETD Range */}
      {etdCalendarAnchor && (
        <CustomDateRangePopover
          anchorRect={etdCalendarAnchor}
          initialRange={etdRange || { start: '2025-10-01', end: '2025-10-31' }}
          defaultRange={{ start: '2025-10-01', end: '2025-10-31' }}
          onApply={(picked) => {
            setEtdRange(picked);
            setDraftFromIso(picked.start);
            setDraftToIso(picked.end);
            setCurrentPage(1);
            setEtdCalendarAnchor(null);
          }}
          onClose={() => setEtdCalendarAnchor(null)}
        />
      )}
    </div>
  );
};
