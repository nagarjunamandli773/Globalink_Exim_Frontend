import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ship,
  Check,
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertCircle,
  BarChart2,
  Globe,
  Package,
  MapPin,
  Truck,
  Anchor,
  Flag,
  Eye,
  Calendar,
  ArrowRight,
  Search,
  Filter,
  Plus,
  Pencil,
  MoreVertical,
  Download,
  Trash2,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plane,
  TrainFront,
  Printer,
  Link2,
  FileText,
  ArrowLeftRight,
  Building2,
  RefreshCw,
  ShieldCheck,
  Copy,
  Lock,
} from 'lucide-react';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import { AdminFloatingToast } from './AdminFloatingToast';
import {
  CustomDateRangePopover,
  formatRangeShort,
  buildSmoothSpline,
  formatShortDate,
  MONTH_INDEX_BY_SHORT,
} from './AdminDateRangePicker';
import {
  DEFAULT_SHIPMENT_CUSTOM_RANGE,
  SHIPMENT_OVERVIEW_BASELINE,
  SHIPMENT_STATUS_OPTIONS,
  SHIPMENT_MODE_OPTIONS,
  SHIPMENT_STATUS_STYLES,
  SHIPMENT_OVERVIEW_DATASETS,
  SHIPMENTS_SEED,
  SHIPPING_SCHEDULES_SEED,
  buildCustomShipmentDataset,
  PORT_GEO_COORDS,
  resolvePortMeta,
} from './shipmentData';
import { AdminTrackShipmentView } from './AdminTrackShipmentView';
import { AdminManageShipmentsView } from './AdminManageShipmentsView';
import { AdminShippingSchedulesView } from './AdminShippingSchedulesView';
import { AdminBookShipmentView } from './AdminBookShipmentView';

const MODE_ICON_MAP = {
  'Ocean Freight': Ship,
  'Air Cargo': Plane,
  'Inland Rail': TrainFront,
};

const MILESTONE_ICONS = [Package, Truck, Anchor, Flag];

const HERO_COPY_BY_SUBTAB = {
  'shipments-overview': {
    title: 'Shipment Management',
    subtitle: 'Track, manage and monitor your international shipments with complete visibility.',
  },
  'shipments-track': {
    title: 'Track Shipment',
    subtitle: 'Real-time visibility of your international shipments across the globe.',
  },
  'shipments-manage': {
    title: 'Manage Shipments',
    subtitle: 'Monitor, manage and control your shipments with ease.',
  },
  'shipments-schedules': {
    title: 'Shipping Schedules',
    subtitle: 'View and manage upcoming vessel sailings across global routes.',
  },
  'shipments-book': {
    title: 'Book Shipment',
    subtitle: 'Reserve cargo space with ease. Choose a schedule, compare rates and book your shipment.',
  },
};

function resolveSubTabId(subTab) {
  if (subTab === 'shipments-customs' || subTab === 'shipments-all') return 'shipments-manage';
  if (subTab === 'shipments-transit') return 'shipments-track';
  if (HERO_COPY_BY_SUBTAB[subTab]) return subTab;
  return 'shipments-overview';
}

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadCsvFile(filename, headers, rows) {
  const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Resolves vertical Y coordinates for multiple right-aligned chart callouts so pills never overlap.
 */
function resolveNonOverlappingBadges(items, minY, maxY, minGap = 22) {
  const sorted = items
    .map((item, idx) => ({ ...item, origIdx: idx, yPos: Math.min(Math.max(item.rawY, minY), maxY) }))
    .sort((a, b) => a.yPos - b.yPos);

  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].yPos - sorted[i - 1].yPos < minGap) {
      sorted[i].yPos = sorted[i - 1].yPos + minGap;
    }
  }
  if (sorted.length > 0 && sorted[sorted.length - 1].yPos > maxY) {
    sorted[sorted.length - 1].yPos = maxY;
    for (let i = sorted.length - 2; i >= 0; i -= 1) {
      if (sorted[i + 1].yPos - sorted[i].yPos < minGap) {
        sorted[i].yPos = Math.max(minY, sorted[i + 1].yPos - minGap);
      }
    }
  }
  const byKey = {};
  sorted.forEach((entry) => {
    byKey[entry.key] = entry.yPos;
  });
  return byKey;
}

const ShipmentHeroBanner = ({ subTab }) => {
  const copy = HERO_COPY_BY_SUBTAB[subTab] || HERO_COPY_BY_SUBTAB['shipments-overview'];
  return (
    <section
      className="kpl-admin-card"
      style={{
        position: 'relative',
        minHeight: 'clamp(118px, 10vw, 168px)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(90deg, #FBF6F1 0%, #FAF2EA 42%, #FFF6EC 100%)',
        border: '1px solid #F3E2D2',
      }}
    >
      <img
        src={adminDashboardHeroBg}
        alt="KPL container vessel and port gantry cranes at sunset"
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
            'linear-gradient(90deg, rgba(255, 248, 240, 0.48) 0%, rgba(255, 248, 240, 0.22) 32%, rgba(255, 248, 240, 0) 52%)',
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
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span
            aria-hidden="true"
            style={{
              width: '4px',
              height: '50px',
              borderRadius: '9999px',
              background: 'linear-gradient(180deg, #FF7A00 0%, #EA580C 100%)',
              flexShrink: 0,
            }}
          />
          <div>
            <h1
              style={{
                fontSize: '27px',
                fontWeight: '800',
                color: '#0F172A',
                letterSpacing: '-0.02em',
                margin: 0,
                lineHeight: 1.18,
              }}
            >
              {copy.title}
            </h1>
            <p
              style={{
                fontSize: '13.5px',
                fontWeight: '400',
                color: '#475569',
                margin: '5px 0 0 0',
                maxWidth: subTab === 'shipments-book' ? '440px' : undefined,
              }}
            >
              {copy.subtitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const ShipmentKpiCard = ({ card, isSelected, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const IconComp = card.icon;
  const isNegativeColor = card.badgeTone === 'red';
  const trendPalette = isNegativeColor
    ? { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' }
    : { bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' };
  const clampedPct = Math.max(4, Math.min(100, Number(card.sharePct) || 0));

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.992 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${card.displayValue}, ${card.subText}. Click to filter shipments.`}
      className="kpl-admin-card"
      style={{
        width: '100%',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '13px',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '96px',
        textAlign: 'left',
        cursor: 'pointer',
        background: isSelected
          ? 'linear-gradient(180deg, #FFFBF6 0%, #FFF7EE 100%)'
          : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
        border: isSelected
          ? '1.5px solid #FF7A00'
          : hovered
            ? '1.5px solid #FDBA74'
            : '1px solid #EFECE8',
        boxShadow: isSelected
          ? '0 10px 26px rgba(255, 122, 0, 0.16), inset 0 1px 0 #FFFFFF'
          : hovered
            ? '0 14px 28px rgba(234, 88, 12, 0.11), inset 0 1px 0 #FFFFFF'
            : '0 4px 18px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
        transition: 'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Left 3D Medallion */}
      <div
        style={{
          position: 'relative',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
          boxShadow:
            hovered || isSelected
              ? 'inset 0 2px 3px rgba(255, 255, 255, 0.45), 0 0 0 5px rgba(255, 138, 36, 0.18), 0 8px 18px rgba(255, 115, 0, 0.34)'
              : 'inset 0 2px 3px rgba(255, 255, 255, 0.4), 0 0 0 3px rgba(255, 138, 36, 0.1), 0 6px 14px rgba(255, 115, 0, 0.24)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
          transform: hovered || isSelected ? 'scale(1.06)' : 'scale(1)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ x: '-120%', opacity: 0 }}
              animate={{ x: '160%', opacity: [0, 0.62, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.58, ease: 'easeInOut' }}
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '65%',
                background: 'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.72) 50%, transparent 80%)',
                pointerEvents: 'none',
              }}
            />
          )}
        </AnimatePresence>

        <IconComp
          size={21}
          color="#FFFFFF"
          strokeWidth={2.25}
          style={{
            position: 'relative',
            zIndex: 1,
            filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
          }}
        />
      </div>

      {/* Balanced Typography, Interactive Action Pill & Share Progress Micro-Bar */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: hovered || isSelected ? '#9A3412' : '#475569',
              transition: 'color 0.18s ease',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {card.title}
          </span>

          <span
            data-ship-kpi-pill="true"
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: isSelected
                ? '#FFFFFF'
                : hovered
                  ? '#EA580C'
                  : '#64748B',
              backgroundColor: isSelected
                ? '#FF7A00'
                : hovered
                  ? '#FFF7ED'
                  : '#F8FAFC',
              border: isSelected
                ? '1px solid #FF7A00'
                : hovered
                  ? '1px solid #FED7AA'
                  : '1px solid #E2E8F0',
              borderRadius: '9999px',
              padding: '1.5px 8px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.16s ease',
            }}
          >
            {isSelected ? 'Filtering' : card.actionHint}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
          <motion.span
            key={card.displayValue}
            initial={{ y: 3, opacity: 0.65 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              fontSize: '23px',
              fontWeight: '800',
              color: '#0F172A',
              letterSpacing: '-0.025em',
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {card.displayValue}
          </motion.span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: '700',
              color: trendPalette.color,
              backgroundColor: trendPalette.bg,
              border: `1px solid ${trendPalette.border}`,
              borderRadius: '9999px',
              padding: '2px 8px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
            }}
          >
            {card.trendText}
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
            {card.subText}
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
                backgroundColor: card.barColor || '#EA580C',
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

const SHIPMENT_CHART_SERIES = [
  { key: 'total', label: 'Total Shipments', color: '#EA580C', textColor: '#FFFFFF' },
  { key: 'delivered', label: 'Delivered', color: '#2563EB', textColor: '#FFFFFF' },
  { key: 'inTransit', label: 'In Transit', color: '#16A34A', textColor: '#FFFFFF' },
  { key: 'delayed', label: 'Delayed', color: '#7C3AED', textColor: '#FFFFFF' },
];

const ShipmentOverviewChartCard = ({
  timeframe,
  customRange,
  liveMetrics,
  onChangeTimeframe,
  onApplyCustomRange,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [focusedSeries, setFocusedSeries] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarAnchorRect, setCalendarAnchorRect] = useState(null);
  const [chartWidth, setChartWidth] = useState(640);
  const wrapRef = useRef(null);
  const calendarTriggerRef = useRef(null);

  useEffect(() => {
    setHoveredIdx(null);
  }, [timeframe, customRange?.start, customRange?.end]);

  const toggleCalendarPopover = () => {
    if (isCalendarOpen) {
      setIsCalendarOpen(false);
      return;
    }
    const rect = calendarTriggerRef.current?.getBoundingClientRect();
    if (rect) setCalendarAnchorRect(rect);
    setIsCalendarOpen(true);
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const measure = () => {
      const w = Math.max(420, Math.round(el.getBoundingClientRect().width));
      if (w > 0) setChartWidth(w);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const baseDataset =
    timeframe === 'Custom'
      ? buildCustomShipmentDataset(customRange)
      : SHIPMENT_OVERVIEW_DATASETS[timeframe] || SHIPMENT_OVERVIEW_DATASETS['Last 30 Days'];

  // Sync rightmost point on Last 30 Days with live state edits so KPIs and chart stay aligned
  const dataset = useMemo(() => {
    if (timeframe !== 'Last 30 Days' || !liveMetrics) return baseDataset;
    const next = {
      ...baseDataset,
      total: [...baseDataset.total],
      delivered: [...baseDataset.delivered],
      inTransit: [...baseDataset.inTransit],
      delayed: [...baseDataset.delayed],
    };
    const last = next.total.length - 1;
    next.total[last] = liveMetrics.total;
    next.delivered[last] = liveMetrics.delivered;
    next.inTransit[last] = liveMetrics.inTransit;
    next.delayed[last] = liveMetrics.delayed;
    const maxVal = Math.max(...next.total, 1280);
    if (maxVal > next.maxY) next.maxY = maxVal + 120;
    return next;
  }, [baseDataset, timeframe, liveMetrics]);

  const chartHeight = 210;
  const pad = { top: 18, right: 62, bottom: 28, left: 42 };
  const innerW = chartWidth - pad.left - pad.right;
  const innerH = chartHeight - pad.top - pad.bottom;

  const toPt = (val, i, totalLen) => ({
    x: pad.left + (i / Math.max(totalLen - 1, 1)) * innerW,
    y: pad.top + innerH - (val / dataset.maxY) * innerH,
    val,
  });

  const ptsBySeries = {
    total: dataset.total.map((v, i) => toPt(v, i, dataset.total.length)),
    delivered: dataset.delivered.map((v, i) => toPt(v, i, dataset.delivered.length)),
    inTransit: dataset.inTransit.map((v, i) => toPt(v, i, dataset.inTransit.length)),
    delayed: dataset.delayed.map((v, i) => toPt(v, i, dataset.delayed.length)),
  };

  const paths = {
    total: buildSmoothSpline(ptsBySeries.total),
    delivered: buildSmoothSpline(ptsBySeries.delivered),
    inTransit: buildSmoothSpline(ptsBySeries.inTransit),
    delayed: buildSmoothSpline(ptsBySeries.delayed),
  };

  const baselineY = pad.top + innerH;
  const areaTotal = `${paths.total} L ${ptsBySeries.total[ptsBySeries.total.length - 1].x.toFixed(1)} ${baselineY} L ${ptsBySeries.total[0].x.toFixed(1)} ${baselineY} Z`;
  const areaDelivered = `${paths.delivered} L ${ptsBySeries.delivered[ptsBySeries.delivered.length - 1].x.toFixed(1)} ${baselineY} L ${ptsBySeries.delivered[0].x.toFixed(1)} ${baselineY} Z`;

  const focusIdx =
    hoveredIdx !== null && hoveredIdx < ptsBySeries.total.length
      ? hoveredIdx
      : ptsBySeries.total.length - 1;
  const focusX = ptsBySeries.total[focusIdx].x;
  const isAtRightEdge = focusIdx === ptsBySeries.total.length - 1;
  const badgeCenterX = isAtRightEdge
    ? Math.min(chartWidth - 28, focusX + 30)
    : Math.min(Math.max(focusX + 32, pad.left + 32), chartWidth - 28);

  const badgePositions = resolveNonOverlappingBadges(
    SHIPMENT_CHART_SERIES.map((s) => ({
      key: s.key,
      rawY: ptsBySeries[s.key][focusIdx].y,
    })),
    pad.top + 8,
    baselineY - 8,
    22
  );

  // Adaptive X-axis label sparsity so 7-8 points never collide
  const xTickVisible = (i, len) => {
    if (len <= 6) return true;
    return i === 0 || i === len - 1 || i === Math.floor(len / 3) || i === Math.floor((len * 2) / 3);
  };

  return (
    <section
      aria-label="Shipment Overview"
      className="kpl-admin-card"
      style={{
        padding: '17px 20px 14px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minWidth: 0,
        height: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <BarChart2 size={17} color="#EA580C" strokeWidth={2.3} />
          <h2 style={{ fontSize: '15.5px', fontWeight: '700', color: '#0F172A', margin: 0, whiteSpace: 'nowrap' }}>
            Shipment Overview
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '9999px',
              padding: '2.5px',
              gap: '2px',
            }}
          >
            {['Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Custom'].map((tf) => {
              const active = timeframe === tf;
              const isCustomBtn = tf === 'Custom';
              return (
                <button
                  key={tf}
                  type="button"
                  aria-pressed={active}
                  data-custom-cal-trigger={isCustomBtn ? 'true' : undefined}
                  onClick={() => {
                    if (isCustomBtn) {
                      toggleCalendarPopover();
                      if (timeframe !== 'Custom') onChangeTimeframe('Custom');
                    } else {
                      setIsCalendarOpen(false);
                      onChangeTimeframe(tf);
                    }
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    fontSize: '11.5px',
                    fontWeight: active ? '700' : '500',
                    color: active ? '#FFFFFF' : '#475569',
                    background: active ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)' : 'transparent',
                    boxShadow: active ? '0 3px 10px rgba(234, 88, 12, 0.25)' : 'none',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  {tf}
                </button>
              );
            })}
          </div>

          <button
            ref={calendarTriggerRef}
            type="button"
            data-custom-cal-trigger="true"
            aria-label="Custom date range"
            aria-expanded={isCalendarOpen}
            title={timeframe === 'Custom' ? `Custom: ${formatRangeShort(customRange)}` : 'Open custom date picker'}
            onClick={toggleCalendarPopover}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              border: timeframe === 'Custom' || isCalendarOpen ? '1px solid #FDBA74' : '1px solid #E2E8F0',
              backgroundColor: timeframe === 'Custom' || isCalendarOpen ? '#FFF7ED' : '#FFFFFF',
              color: timeframe === 'Custom' || isCalendarOpen ? '#EA580C' : '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Calendar size={13.5} />
          </button>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isCalendarOpen && (
              <CustomDateRangePopover
                anchorRect={calendarAnchorRect}
                initialRange={customRange}
                defaultRange={DEFAULT_SHIPMENT_CUSTOM_RANGE}
                onApply={(nextRange) => onApplyCustomRange(nextRange)}
                onClose={() => setIsCalendarOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Interactive Series Legend + Custom Date Pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
        {SHIPMENT_CHART_SERIES.map((s) => {
          const activeFocus = focusedSeries === s.key;
          const muted = focusedSeries && !activeFocus;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setFocusedSeries((prev) => (prev === s.key ? null : s.key))}
              title={`Click to ${activeFocus ? 'show all series' : `isolate ${s.label}`}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5.5px',
                padding: '2px 7px',
                borderRadius: '9999px',
                backgroundColor: activeFocus ? '#FFF7ED' : 'transparent',
                border: activeFocus ? '1px solid #FED7AA' : '1px solid transparent',
                fontSize: '11.5px',
                fontWeight: activeFocus ? '700' : '600',
                color: '#334155',
                opacity: muted ? 0.42 : 1,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: s.color }} />
              <span>{s.label}</span>
            </button>
          );
        })}

        {timeframe === 'Custom' && (
          <button
            type="button"
            data-active-custom-range="true"
            data-custom-cal-trigger="true"
            onClick={toggleCalendarPopover}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '2px 9px',
              borderRadius: '9999px',
              backgroundColor: '#FFF7ED',
              border: '1px solid #FED7AA',
              color: '#C2410C',
              fontSize: '11px',
              fontWeight: '700',
              fontVariantNumeric: 'tabular-nums',
              cursor: 'pointer',
            }}
          >
            <Calendar size={11} color="#EA580C" />
            <span>{formatRangeShort(customRange)}</span>
          </button>
        )}
      </div>

      <div ref={wrapRef} style={{ width: '100%', position: 'relative', flex: 1 }}>
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          onMouseLeave={() => setHoveredIdx(null)}
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="kplShipTotalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="kplShipDelivFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {dataset.ticks.map((tick) => {
            const y = pad.top + innerH - (tick.value / dataset.maxY) * innerH;
            return (
              <g key={tick.label}>
                <line x1={pad.left} y1={y} x2={chartWidth - pad.right} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                <text x={pad.left - 10} y={y + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#64748B">
                  {tick.label}
                </text>
              </g>
            );
          })}

          {/* Vertical Hover Crosshair & Subtle Guides */}
          {ptsBySeries.total.map((pt, i) => (
            <line
              key={`sv-${i}`}
              x1={pt.x}
              y1={pad.top}
              x2={pt.x}
              y2={baselineY}
              stroke={hoveredIdx === i ? '#FDBA74' : '#F8FAFC'}
              strokeWidth={hoveredIdx === i ? '1.5' : '1'}
              strokeDasharray={hoveredIdx === i ? '3 3' : undefined}
            />
          ))}

          {/* Area Fills */}
          <path
            d={areaTotal}
            fill="url(#kplShipTotalFill)"
            opacity={focusedSeries && focusedSeries !== 'total' ? 0.16 : 1}
          />
          <path
            d={areaDelivered}
            fill="url(#kplShipDelivFill)"
            opacity={focusedSeries && focusedSeries !== 'delivered' ? 0.16 : 1}
          />

          {/* 4 Series Smooth Curves */}
          {SHIPMENT_CHART_SERIES.map((s) => {
            const isDimmed = focusedSeries && focusedSeries !== s.key;
            return (
              <path
                key={s.key}
                d={paths[s.key]}
                fill="none"
                stroke={s.color}
                strokeWidth={focusedSeries === s.key ? '2.8' : '2.2'}
                strokeLinecap="round"
                opacity={isDimmed ? 0.2 : 1}
                style={{ transition: 'opacity 0.16s ease' }}
              />
            );
          })}

          {/* Interactive Data Points + X Labels + Hit Columns */}
          {ptsBySeries.total.map((pt, i) => {
            const hitWidth = innerW / Math.max(ptsBySeries.total.length, 1);
            return (
              <g key={`spt-${i}`}>
                {SHIPMENT_CHART_SERIES.map((s) => {
                  const p = ptsBySeries[s.key][i];
                  const isDimmed = focusedSeries && focusedSeries !== s.key;
                  return (
                    <circle
                      key={`${s.key}-${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={focusIdx === i ? 4.3 : 3.2}
                      fill={s.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      opacity={isDimmed ? 0.2 : 1}
                    />
                  );
                })}
                {xTickVisible(i, dataset.labels.length) && (
                  <text
                    x={pt.x}
                    y={chartHeight - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={focusIdx === i ? '700' : '500'}
                    fill={focusIdx === i ? '#0F172A' : '#64748B'}
                  >
                    {dataset.labels[i]}
                  </text>
                )}
                <rect
                  x={pt.x - hitWidth / 2}
                  y={pad.top}
                  width={hitWidth}
                  height={innerH + 22}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIdx(i)}
                />
              </g>
            );
          })}

          {/* Crisp Non-Overlapping Value Callout Badges */}
          <g style={{ pointerEvents: 'none' }}>
            {SHIPMENT_CHART_SERIES.map((s) => {
              if (focusedSeries && focusedSeries !== s.key) return null;
              const valText = ptsBySeries[s.key][focusIdx].val.toLocaleString();
              const pillW = valText.length >= 5 ? 46 : valText.length === 3 ? 34 : 28;
              const pillY = badgePositions[s.key] - 10;
              return (
                <g key={`badge-${s.key}`}>
                  <rect
                    x={badgeCenterX - pillW / 2}
                    y={pillY}
                    width={pillW}
                    height="20"
                    rx="6"
                    fill={s.color}
                    style={{ filter: 'drop-shadow(0 3px 6px rgba(15, 23, 42, 0.16))' }}
                  />
                  <text
                    x={badgeCenterX}
                    y={pillY + 13.5}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill={s.textColor}
                  >
                    {valText}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </section>
  );
};

const ShipmentStatusDonutCard = ({
  metrics,
  statusFilter,
  statusDateRange,
  onToggleStatus,
  onApplyDateRange,
  onClearDateRange,
}) => {
  const [hoveredKey, setHoveredKey] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarAnchorRect, setCalendarAnchorRect] = useState(null);
  const calendarTriggerRef = useRef(null);

  const toggleCalendarPopover = () => {
    if (isCalendarOpen) {
      setIsCalendarOpen(false);
      return;
    }
    const rect = calendarTriggerRef.current?.getBoundingClientRect();
    setCalendarAnchorRect(
      rect
        ? { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
        : { top: 280, bottom: 308, left: 1120, right: 1360 }
    );
    setIsCalendarOpen(true);
  };

  const scopedMetrics = useMemo(() => {
    if (!statusDateRange?.start || !statusDateRange?.end) {
      return metrics;
    }
    const ds = buildCustomShipmentDataset(statusDateRange);
    const len = Math.max(ds.total.length, 1);
    const avgTotal = ds.total.reduce((acc, v) => acc + v, 0) / len;
    const avgDelivered = ds.delivered.reduce((acc, v) => acc + v, 0) / len;
    const avgTransit = ds.inTransit.reduce((acc, v) => acc + v, 0) / len;
    const msStart = new Date(`${statusDateRange.start}T00:00:00`).getTime();
    const msEnd = new Date(`${statusDateRange.end}T00:00:00`).getTime();
    const inclusiveDays = Math.max(1, Math.round(Math.abs(msEnd - msStart) / 86400000) + 1);
    const scale = inclusiveDays === 1 ? 0.16 : Math.min(2.6, Math.max(0.32, inclusiveDays / 26));
    const total = Math.max(12, Math.round(avgTotal * scale));
    const delivered = Math.max(1, Math.round((avgDelivered / Math.max(avgTotal, 1)) * total));
    const inTransit = Math.max(1, Math.round((avgTransit / Math.max(avgTotal, 1)) * total));
    const delayed = Math.max(1, total - delivered - inTransit);
    return {
      ...metrics,
      total,
      delivered,
      inTransit,
      delayed,
    };
  }, [metrics, statusDateRange]);

  const segments = useMemo(() => {
    const total = Math.max(scopedMetrics.total, 1);
    return [
      {
        id: 'Delivered',
        label: 'Delivered',
        count: scopedMetrics.delivered,
        pct: Number(((scopedMetrics.delivered / total) * 100).toFixed(1)),
        color: '#22C55E',
        accent: '#16A34A',
        softBg: '#ECFDF5',
        softBorder: '#86EFAC',
        softText: '#15803D',
      },
      {
        id: 'In Transit',
        label: 'In Transit',
        count: scopedMetrics.inTransit,
        pct: Number(((scopedMetrics.inTransit / total) * 100).toFixed(1)),
        color: '#3B82F6',
        accent: '#2563EB',
        softBg: '#EFF6FF',
        softBorder: '#93C5FD',
        softText: '#1D4ED8',
      },
      {
        id: 'Delayed',
        label: 'Delayed',
        count: scopedMetrics.delayed,
        pct: Number(((scopedMetrics.delayed / total) * 100).toFixed(1)),
        color: '#8B5CF6',
        accent: '#7C3AED',
        softBg: '#F5F3FF',
        softBorder: '#C4B5FD',
        softText: '#6D28D9',
      },
    ];
  }, [scopedMetrics]);

  const size = 136;
  const strokeWidth = 21;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const arcs = segments.map((seg) => {
    const startPct = cumulativePct;
    cumulativePct += seg.pct;
    const dashLen = (seg.pct / 100) * circumference;
    const rotation = -90 + (startPct / 100) * 360;
    return { ...seg, dashLen, rotation };
  });

  const focusedSeg =
    arcs.find((s) => s.id === hoveredKey) ||
    arcs.find((s) => s.id === statusFilter && statusFilter !== 'All') ||
    null;

  return (
    <section
      aria-label="Shipment Status"
      className="kpl-admin-card"
      style={{
        padding: '17px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minWidth: 0,
        height: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minHeight: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
          <Globe size={17} color="#EA580C" strokeWidth={2.2} style={{ flexShrink: 0 }} />
          <h2 style={{ fontSize: '15.5px', fontWeight: '700', color: '#0F172A', margin: 0, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
            Shipment Status
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, flexWrap: 'nowrap' }}>
          {statusFilter !== 'All' ? (
            <button
              type="button"
              onClick={() => onToggleStatus('All')}
              title="Clear status filter"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: '9999px',
                border: `1px solid ${focusedSeg?.softBorder || '#FDBA74'}`,
                backgroundColor: focusedSeg?.softBg || '#FFF7ED',
                color: focusedSeg?.softText || '#C2410C',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{statusFilter}</span>
              <X size={11} />
            </button>
          ) : statusDateRange ? (
            <button
              type="button"
              data-status-date-badge="true"
              onClick={() => onClearDateRange?.()}
              title="Reset Shipment Status custom date range"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: '9999px',
                border: '1px solid #FED7AA',
                backgroundColor: '#FFF7ED',
                color: '#C2410C',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                maxWidth: '122px',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {formatRangeShort(statusDateRange)}
              </span>
              <X size={10.5} style={{ flexShrink: 0 }} />
            </button>
          ) : (
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                color: focusedSeg ? focusedSeg.softText : '#64748B',
                backgroundColor: focusedSeg ? focusedSeg.softBg : '#F8FAFC',
                border: focusedSeg ? `1px solid ${focusedSeg.softBorder}` : '1px solid #E2E8F0',
                borderRadius: '9999px',
                padding: '2.5px 9px',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              {focusedSeg ? `${focusedSeg.pct.toFixed(1)}% share` : '3 Tiers'}
            </span>
          )}

          <button
            ref={calendarTriggerRef}
            type="button"
            data-status-cal-trigger="true"
            aria-label="Custom date range for shipment status"
            aria-expanded={isCalendarOpen}
            title={
              statusDateRange
                ? `Custom: ${formatRangeShort(statusDateRange)}`
                : 'Filter status by custom date range'
            }
            onClick={toggleCalendarPopover}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              border: statusDateRange || isCalendarOpen ? '1px solid #FDBA74' : '1px solid #E2E8F0',
              backgroundColor: statusDateRange || isCalendarOpen ? '#FFF7ED' : '#FFFFFF',
              color: statusDateRange || isCalendarOpen ? '#EA580C' : '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.15s ease',
            }}
          >
            <Calendar size={13.5} />
          </button>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isCalendarOpen && (
              <CustomDateRangePopover
                anchorRect={calendarAnchorRect}
                initialRange={statusDateRange || DEFAULT_SHIPMENT_CUSTOM_RANGE}
                defaultRange={DEFAULT_SHIPMENT_CUSTOM_RANGE}
                onApply={(nextRange) => {
                  onApplyDateRange?.(nextRange);
                  setIsCalendarOpen(false);
                }}
                onClose={() => setIsCalendarOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', width: `${size + 24}px`, height: `${size + 24}px`, flexShrink: 0 }}>
          <svg
            width={size + 24}
            height={size + 24}
            viewBox={`-12 -12 ${size + 24} ${size + 24}`}
            role="img"
            aria-label="Shipment status breakdown donut chart"
            style={{ display: 'block' }}
          >
            <defs>
              <linearGradient id="kplDonutGreen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ADE80" />
                <stop offset="100%" stopColor="#16A34A" />
              </linearGradient>
            </defs>
            {arcs.map((seg) => {
              const isFocused = focusedSeg?.id === seg.id;
              return (
                <circle
                  key={seg.id}
                  data-status-arc={seg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.id === 'Delivered' ? 'url(#kplDonutGreen)' : seg.color}
                  strokeWidth={isFocused ? strokeWidth + 4 : focusedSeg ? strokeWidth - 2 : strokeWidth}
                  strokeDasharray={`${Math.max(1, seg.dashLen - 2)} ${circumference - Math.max(1, seg.dashLen - 2)}`}
                  transform={`rotate(${seg.rotation} ${size / 2} ${size / 2})`}
                  style={{
                    cursor: 'pointer',
                    opacity: 1,
                    transition: 'stroke-width 0.18s ease',
                  }}
                  onMouseEnter={() => setHoveredKey(seg.id)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => onToggleStatus(statusFilter === seg.id ? 'All' : seg.id)}
                />
              );
            })}
            {focusedSeg && (() => {
              const accentRadius = radius + strokeWidth / 2 + 5;
              const accentCircumference = 2 * Math.PI * accentRadius;
              const accentDash = Math.max(2, (focusedSeg.pct / 100) * accentCircumference - 2.5);
              return (
                <circle
                  data-status-accent={focusedSeg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={accentRadius}
                  fill="none"
                  stroke={focusedSeg.accent || focusedSeg.color}
                  strokeWidth={2.5}
                  strokeLinecap="butt"
                  strokeDasharray={`${accentDash} ${accentCircumference}`}
                  transform={`rotate(${focusedSeg.rotation} ${size / 2} ${size / 2})`}
                  style={{ pointerEvents: 'none', opacity: 1, transition: 'all 0.18s ease' }}
                />
              );
            })()}
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              textAlign: 'center',
              padding: '0 24px',
            }}
          >
            <span style={{ fontSize: '19px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
              {(focusedSeg ? focusedSeg.count : scopedMetrics.total).toLocaleString()}
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: focusedSeg ? '700' : '600',
                color: focusedSeg ? focusedSeg.softText : '#64748B',
                marginTop: '2px',
              }}
            >
              {focusedSeg ? focusedSeg.label : 'Total'}
            </span>
          </div>
        </div>

        {/* Crisp Interactive Status Legend Cards */}
        <div style={{ flex: '1 1 132px', display: 'flex', flexDirection: 'column', gap: '7px', minWidth: '124px' }}>
          {segments.map((seg) => {
            const isPicked = statusFilter === seg.id;
            const isHighlighted = isPicked || hoveredKey === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                data-status-legend={seg.id}
                data-highlighted={isHighlighted ? 'true' : 'false'}
                onMouseEnter={() => setHoveredKey(seg.id)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => onToggleStatus(statusFilter === seg.id ? 'All' : seg.id)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                  padding: '7.5px 10px',
                  borderRadius: '11px',
                  backgroundColor: isHighlighted ? seg.softBg : '#FFFFFF',
                  border: isHighlighted ? `1px solid ${seg.softBorder}` : '1px solid #EEF2F6',
                  boxShadow: isHighlighted
                    ? '0 4px 12px rgba(15, 23, 42, 0.06)'
                    : '0 1px 2px rgba(15, 23, 42, 0.02)',
                  transform: isHighlighted ? 'translateX(2px)' : 'translateX(0)',
                  opacity: 1,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', width: '100%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    <span
                      style={{
                        width: '10px',
                        height: '5px',
                        borderRadius: '9999px',
                        backgroundColor: seg.accent || seg.color,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: isHighlighted ? seg.softText : '#0F172A',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {seg.label}
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: '700',
                      color: isHighlighted ? seg.softText : '#334155',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {seg.pct.toFixed(1)}%
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '500',
                      color: '#64748B',
                      fontVariantNumeric: 'tabular-nums',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {seg.count.toLocaleString()} {isPicked ? '· Active' : ''}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: 1,
                      height: '3.5px',
                      borderRadius: '9999px',
                      backgroundColor: '#F1F5F9',
                      overflow: 'hidden',
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        height: '100%',
                        width: `${Math.max(8, seg.pct)}%`,
                        borderRadius: '9999px',
                        backgroundColor: seg.accent || seg.color,
                        opacity: isHighlighted ? 1 : 0.72,
                        transition: 'opacity 0.15s ease',
                      }}
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const INCOTERMS_OPTIONS = ['CIF', 'FOB', 'DDP', 'EXW'];

const PORT_SUGGESTIONS = Object.keys(PORT_GEO_COORDS)
  .map((k) => {
    const label = k
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return { name: label, code: PORT_GEO_COORDS[k].portCode, country: PORT_GEO_COORDS[k].country };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const MODE_DEFAULT_CARRIER = {
  'Ocean Freight': 'KPL Global Line · MV Meridian',
  'Air Cargo': 'Emirates SkyCargo · Boeing 777F',
  'Inland Rail': 'DHL Intermodal Rail · Block Express',
};

const MODAL_STATUS_DOTS = {
  Delivered: '#16A34A',
  'In Transit': '#2563EB',
  Delayed: '#EA580C',
  'Customs Hold': '#DC2626',
  Exception: '#DC2626',
  'At Port': '#0284C7',
  Booked: '#64748B',
};

function computeApproxCorridorKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.max(250, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
}

function parseModalDisplayToIso(str) {
  if (!str) return '';
  const trimmed = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (!match) return '';
  const monthIdx = MONTH_INDEX_BY_SHORT[match[1].toLowerCase()];
  if (monthIdx === undefined) return '';
  return `${match[3]}-${String(monthIdx + 1).padStart(2, '0')}-${String(Number(match[2])).padStart(2, '0')}`;
}

function formatIsoToModalDisplay(isoOrText, fallbackText) {
  const trimmed = String(isoOrText || '').trim();
  if (!trimmed) return fallbackText;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return formatShortDate(trimmed, true);
  return trimmed;
}

function extractManualCountryHint(rawPortText) {
  const parts = String(rawPortText || '').split(',').map((s) => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : parts[0] || '';
}

const PortSuggestPopover = ({
  side,
  suggestions,
  currentValue,
  onSelectPort,
  onApplyCustom,
}) => {
  const [customMode, setCustomMode] = useState(false);
  const [customCountry, setCustomCountry] = useState('');
  const [customCity, setCustomCity] = useState('');
  const customCountryInputRef = useRef(null);

  useEffect(() => {
    if (customMode) {
      requestAnimationFrame(() => customCountryInputRef.current?.focus());
    }
  }, [customMode]);

  const handleConfirmCustom = () => {
    const ctry = customCountry.trim();
    const city = customCity.trim();
    if (!ctry && !city) return;
    const combined = city && ctry ? `${city}, ${ctry}` : city || ctry;
    onApplyCustom(combined);
    setCustomMode(false);
  };

  return (
    <div
      role="listbox"
      aria-label={`${side === 'origin' ? 'Origin' : 'Destination'} port options`}
      style={{
        position: 'absolute',
        top: 'calc(100% + 5px)',
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderRadius: '11px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.15)',
        overflow: 'hidden',
        zIndex: 55,
      }}
    >
      {!customMode ? (
        <>
          <div
            style={{
              maxHeight: '154px',
              overflowY: 'auto',
              padding: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: '1px',
            }}
          >
            {suggestions.length === 0 ? (
              <div
                style={{
                  padding: '10px 8px',
                  fontSize: '11.5px',
                  color: '#64748B',
                  textAlign: 'center',
                }}
              >
                No preset hub matches &ldquo;{currentValue}&rdquo;
              </div>
            ) : (
              suggestions.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  role="option"
                  aria-selected={currentValue.trim().toLowerCase() === p.name.toLowerCase()}
                  onMouseDown={(ev) => {
                    ev.preventDefault();
                    onSelectPort(p.name);
                  }}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: '7px',
                    border: 'none',
                    backgroundColor:
                      currentValue.trim().toLowerCase() === p.name.toLowerCase()
                        ? '#FFF7ED'
                        : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    fontSize: '11.5px',
                    color: '#0F172A',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <strong style={{ fontWeight: '600' }}>{p.name}</strong>
                    <span style={{ color: '#64748B', fontSize: '10.5px', marginLeft: '5px' }}>
                      {p.country}
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      color: '#64748B',
                      fontFamily: 'ui-monospace, monospace',
                      flexShrink: 0,
                    }}
                  >
                    {p.code}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Pinned "Other" Manual Country / Port Option */}
          <div style={{ borderTop: '1px solid #F1F5F9', padding: '5px', backgroundColor: '#FAFBFD' }}>
            <button
              type="button"
              onMouseDown={(ev) => {
                ev.preventDefault();
                setCustomCity(currentValue.trim());
                setCustomCountry('');
                setCustomMode(true);
              }}
              style={{
                width: '100%',
                padding: '6px 8px',
                borderRadius: '7px',
                border: '1px dashed #FDBA74',
                backgroundColor: '#FFF7ED',
                color: '#C2410C',
                fontSize: '11.5px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <Plus size={12} strokeWidth={2.5} />
              <span>Other (Enter Country manually)</span>
            </button>
          </div>
        </>
      ) : (
        <div style={{ padding: '9px', display: 'flex', flexDirection: 'column', gap: '7px', backgroundColor: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#0F172A' }}>
              Other Country / Port
            </span>
            <button
              type="button"
              onClick={() => setCustomMode(false)}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#64748B',
                fontSize: '10.5px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              ← Back to list
            </button>
          </div>
          <input
            ref={customCountryInputRef}
            type="text"
            aria-label={`Enter custom ${side} country`}
            placeholder="Country (e.g. Sri Lanka, Brazil)"
            value={customCountry}
            onChange={(e) => setCustomCountry(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                handleConfirmCustom();
              }
            }}
            style={{
              width: '100%',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #FDBA74',
              backgroundColor: '#FFFBF7',
              padding: '0 8px',
              fontSize: '12px',
              color: '#0F172A',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <input
            type="text"
            aria-label={`Enter optional ${side} city or port`}
            placeholder="City / Port optional (e.g. Colombo)"
            value={customCity}
            onChange={(e) => setCustomCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                handleConfirmCustom();
              }
            }}
            style={{
              width: '100%',
              height: '30px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              padding: '0 8px',
              fontSize: '11.5px',
              color: '#0F172A',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <button
            type="button"
            onClick={handleConfirmCustom}
            disabled={!customCountry.trim() && !customCity.trim()}
            style={{
              width: '100%',
              height: '30px',
              borderRadius: '8px',
              border: 'none',
              background:
                customCountry.trim() || customCity.trim()
                  ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                  : '#E2E8F0',
              color: customCountry.trim() || customCity.trim() ? '#FFFFFF' : '#94A3B8',
              fontSize: '11.5px',
              fontWeight: '700',
              cursor: customCountry.trim() || customCity.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Apply {side === 'origin' ? 'Origin' : 'Destination'}
          </button>
        </div>
      )}
    </div>
  );
};

const ShipmentModal = ({
  modalState,
  liveShipment,
  copiedTrackId,
  onClose,
  onSave,
  onTrackLive,
  onSwitchToEdit,
  onCopyTrackId,
  onPrintSheet,
  onAdvanceStage,
  onQuickStatusChange,
}) => {
  const isView = modalState?.mode === 'view';
  const isCreate = modalState?.mode === 'create';
  const isModeLocked = !isCreate;
  const target = liveShipment || modalState?.shipment || null;

  const [shipmentNo, setShipmentNo] = useState('');
  const [consignee, setConsignee] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [mode, setMode] = useState('Ocean Freight');
  const [carrier, setCarrier] = useState('');
  const [containerNo, setContainerNo] = useState('');
  const [weight, setWeight] = useState('');
  const [incoterms, setIncoterms] = useState('CIF');
  const [status, setStatus] = useState('Booked');
  const [etd, setEtd] = useState('');
  const [eta, setEta] = useState('');
  const [error, setError] = useState('');
  const [activePortSuggest, setActivePortSuggest] = useState(null); // 'origin' | 'dest' | null
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [selectedMilestoneIdx, setSelectedMilestoneIdx] = useState(null);

  const firstRef = useRef(null);
  const originSuggestRef = useRef(null);
  const destSuggestRef = useRef(null);
  const statusDropdownRef = useRef(null);
  const subMenuOpenRef = useRef(false);

  useEffect(() => {
    subMenuOpenRef.current = Boolean(statusMenuOpen || activePortSuggest);
  }, [statusMenuOpen, activePortSuggest]);

  useEffect(() => {
    if (!modalState) return undefined;
    setShipmentNo(target?.shipmentNo || '');
    setConsignee(target?.consignee || '');
    setOrigin(target?.origin || '');
    setDestination(target?.destination || '');
    setMode(target?.mode || 'Ocean Freight');
    setCarrier(target?.carrier || '');
    setContainerNo(target?.containerNo || '');
    setWeight(target?.weight || '');
    setIncoterms(target?.incoterms || 'CIF');
    setStatus(target?.status || 'Booked');
    setEtd(parseModalDisplayToIso(target?.etd) || '');
    setEta(parseModalDisplayToIso(target?.eta) || '');
    setActivePortSuggest(null);
    setStatusMenuOpen(false);
    setSelectedMilestoneIdx(null);
    setError('');

    const raf = !isView ? requestAnimationFrame(() => firstRef.current?.focus()) : null;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (subMenuOpenRef.current) {
          setStatusMenuOpen(false);
          setActivePortSuggest(null);
        } else {
          onClose();
        }
      }
    };
    const onOutside = (e) => {
      if (originSuggestRef.current && !originSuggestRef.current.contains(e.target)) {
        setActivePortSuggest((prev) => (prev === 'origin' ? null : prev));
      }
      if (destSuggestRef.current && !destSuggestRef.current.contains(e.target)) {
        setActivePortSuggest((prev) => (prev === 'dest' ? null : prev));
      }
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [modalState, target, isView, onClose]);

  if (!modalState) return null;

  const badge = SHIPMENT_STATUS_STYLES[status] || SHIPMENT_STATUS_STYLES['In Transit'];
  const stageIdxByStatus =
    status === 'Delivered' ? 3 : status === 'Delayed' ? 2 : status === 'In Transit' ? 1 : 0;
  const ActiveModeIcon = MODE_ICON_MAP[mode] || Ship;
  const originMeta = origin.trim()
    ? resolvePortMeta(origin, extractManualCountryHint(origin))
    : null;
  const destMeta = destination.trim()
    ? resolvePortMeta(destination, extractManualCountryHint(destination))
    : null;
  const approxDistanceKm =
    originMeta && destMeta
      ? computeApproxCorridorKm(originMeta.lat, originMeta.lon, destMeta.lat, destMeta.lon)
      : null;

  const filteredOriginSuggest = PORT_SUGGESTIONS.filter((p) => {
    const q = origin.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const filteredDestSuggest = PORT_SUGGESTIONS.filter((p) => {
    const q = destination.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const handleModeSwitch = (nextMode) => {
    if (isModeLocked) return;
    setMode(nextMode);
  };

  const handleSwapPorts = () => {
    const prevO = origin;
    const prevD = destination;
    setOrigin(prevD);
    setDestination(prevO);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!shipmentNo.trim() || !consignee.trim() || !origin.trim() || !destination.trim()) {
      setError('Please complete Shipment No., Consignee, Origin Port, and Destination Port.');
      return;
    }
    if (etd && eta && eta < etd) {
      setError('ETA Date cannot be earlier than Departure (ETD Date).');
      return;
    }
    const cleanNo = shipmentNo.trim();
    const finalMode = isCreate ? mode : target?.mode || mode;
    const cleanEtd = formatIsoToModalDisplay(etd, target?.etd || 'Oct 29, 2025');
    const cleanEta = formatIsoToModalDisplay(eta, target?.eta || 'Nov 08, 2025');
    const milestones = target?.milestones || [
      { label: 'Picked Up', date: cleanEtd, time: '09:00 AM', detail: `Cargo gated in at ${origin.trim()} terminal` },
      { label: 'In Transit', date: cleanEtd, time: '02:30 PM', detail: `Dispatched via ${carrier.trim() || finalMode}` },
      { label: 'At Port', date: cleanEta, time: '08:45 AM', detail: `Scheduled arrival at ${destination.trim()} port` },
      { label: 'Delivered', date: status === 'Delivered' ? cleanEta : 'Expected', time: cleanEta, detail: `Final handoff to ${consignee.trim()}` },
    ];
    onSave({
      ...(target || {}),
      id: target?.id || `shp-${Date.now()}`,
      shipmentNo: cleanNo,
      consignee: consignee.trim(),
      origin: origin.trim(),
      destination: destination.trim(),
      mode: finalMode,
      carrier: carrier.trim() || MODE_DEFAULT_CARRIER[finalMode] || 'KPL Global Line',
      containerNo: containerNo.trim() || (finalMode === 'Air Cargo' ? 'AWB-176-482910' : 'KPLU-448210-3'),
      weight: weight.trim() || '16,500 kg · 2x 40ft GP',
      incoterms: incoterms || 'CIF',
      status,
      eta: cleanEta,
      etd: cleanEtd,
      currentStageIndex: target ? (status === 'Delivered' ? 3 : status === 'Booked' ? 0 : Math.min(target.currentStageIndex ?? stageIdxByStatus, 2)) : stageIdxByStatus,
      customsStatus:
        status === 'Delivered'
          ? `Cleared · ${destination.trim()}`
          : status === 'Delayed'
            ? 'Secondary Inspection Hold'
            : status === 'Booked'
              ? 'Booking Confirmed'
              : 'Pre-Arrival Cleared',
      milestones,
    });
  };

  const getFieldBoxStyle = (fieldKey, hasPaddingRight = false) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    height: '38px',
    borderRadius: '10px',
    border: focusedField === fieldKey ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
    backgroundColor: focusedField === fieldKey ? '#FFFFFF' : '#F8FAFC',
    boxShadow: focusedField === fieldKey ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
    padding: hasPaddingRight ? '0 8px 0 10px' : '0 10px',
    transition: 'all 0.15s ease',
  });

  const innerInputStyle = {
    flex: 1,
    width: '100%',
    minWidth: 0,
    border: 'none',
    background: 'transparent',
    fontSize: '12.5px',
    fontWeight: '500',
    color: '#0F172A',
    outline: 'none',
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isView ? `Shipment Details ${shipmentNo}` : isCreate ? 'Create Shipment' : 'Edit Shipment'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.52)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 430, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: isView ? '560px' : '596px',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 28px 64px rgba(15, 23, 42, 0.25), 0 8px 24px rgba(234, 88, 12, 0.09)',
        }}
      >
        {/* Top Modal Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #F3E5D8',
            background: 'linear-gradient(135deg, #FFFBF7 0%, #FFF3E6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <span
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.45), 0 0 0 3px rgba(255, 138, 36, 0.16), 0 6px 14px rgba(234, 88, 12, 0.26)',
                flexShrink: 0,
              }}
            >
              <ActiveModeIcon size={19} color="#FFFFFF" strokeWidth={2.2} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                  {isView ? target?.shipmentNo || shipmentNo : isCreate ? 'Create New Shipment' : 'Edit Shipment Details'}
                </h3>
                {isView && (
                  <button
                    type="button"
                    aria-label={`Copy ${target?.shipmentNo || shipmentNo}`}
                    onClick={() => onCopyTrackId?.(target?.shipmentNo || shipmentNo)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      border: copiedTrackId === (target?.shipmentNo || shipmentNo) ? '1px solid #BBF7D0' : '1px solid #E2E8F0',
                      backgroundColor: copiedTrackId === (target?.shipmentNo || shipmentNo) ? '#ECFDF5' : '#FFFFFF',
                      color: copiedTrackId === (target?.shipmentNo || shipmentNo) ? '#15803D' : '#475569',
                      fontSize: '10.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {copiedTrackId === (target?.shipmentNo || shipmentNo) ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedTrackId === (target?.shipmentNo || shipmentNo) ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '700',
                    color: (SHIPMENT_STATUS_STYLES[target?.status || status] || badge).color,
                    backgroundColor: (SHIPMENT_STATUS_STYLES[target?.status || status] || badge).bg,
                    border: `1px solid ${(SHIPMENT_STATUS_STYLES[target?.status || status] || badge).border}`,
                    borderRadius: '9999px',
                    padding: '2px 8px',
                  }}
                >
                  {isView ? target?.status || status : status}
                </span>
              </div>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isView
                  ? `${origin} → ${destination} · ${carrier}`
                  : 'Configure live trade lane, carrier booking, and customs parameters.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9999px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={15} />
          </button>
        </div>

        {isView && target ? (
          (() => {
            const viewMilestones = target.milestones || [
              { label: 'Picked Up', date: target.etd || 'Oct 24, 2025', time: '09:00 AM', detail: `Cargo gated in at ${target.origin}` },
              { label: 'In Transit', date: target.etd || 'Oct 25, 2025', time: '02:30 PM', detail: `Dispatched via ${target.carrier}` },
              { label: 'At Port', date: target.eta || 'Oct 28, 2025', time: '08:15 AM', detail: `Arrived at ${target.destination}` },
              { label: 'Delivered', date: target.eta || 'Expected', time: '04:00 PM', detail: `POD handoff to ${target.consignee}` },
            ];
            const activeStage = target.currentStageIndex ?? (target.status === 'Delivered' ? 3 : target.status === 'Delayed' ? 2 : 1);
            const focusedStageIdx = selectedMilestoneIdx ?? activeStage;
            const activeCheckpoint = viewMilestones[focusedStageIdx] || viewMilestones[0];
            const progressPct = Math.round((Math.min(3, Math.max(0, activeStage)) / 3) * 100);
            const isDelayed = target.status === 'Delayed' || target.status === 'Customs Hold' || target.status === 'Exception';
            const specCards = [
              { label: 'Consignee', val: target.consignee, icon: Building2, iconColor: '#EA580C' },
              { label: 'Incoterms', val: target.incoterms || 'CIF', icon: ShieldCheck, iconColor: '#16A34A' },
              { label: 'Container / AWB', val: target.containerNo, icon: Truck, iconColor: '#2563EB', mono: true },
              { label: 'Carrier & Vessel', val: target.carrier, icon: Anchor, iconColor: '#475569' },
              { label: 'Customs State', val: target.customsStatus || 'Cleared', icon: isDelayed ? AlertTriangle : CheckCircle2, iconColor: isDelayed ? '#DC2626' : '#16A34A' },
              { label: 'Cargo Weight', val: target.weight || '—', icon: Package, iconColor: '#EA580C' },
              { label: 'Departure (ETD)', val: target.etd || viewMilestones[0]?.date || '—', icon: Calendar, iconColor: '#64748B' },
              { label: 'Estimated Arrival', val: target.eta || '—', icon: Clock, iconColor: '#EA580C' },
            ];

            return (
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Route Corridor Summary Strip with Country & LOCODE */}
                <div
                  style={{
                    padding: '11px 14px',
                    borderRadius: '13px',
                    background: 'linear-gradient(135deg, #F8FAFC 0%, #FFFBF7 100%)',
                    border: '1px solid #E2E8F0',
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>
                      <MapPin size={10.5} color="#2563EB" />
                      <span>Origin Port</span>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A', marginTop: '1px' }}>{target.origin}</div>
                    {originMeta && (
                      <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#475569', marginTop: '1px' }}>
                        {originMeta.portCode} · {originMeta.country}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        color: '#C2410C',
                        backgroundColor: '#FFF7ED',
                        border: '1px solid #FED7AA',
                        borderRadius: '9999px',
                        padding: '3px 10px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <ActiveModeIcon size={12} color="#EA580C" />
                      <span>{target.mode}</span>
                    </span>
                    {approxDistanceKm && (
                      <span style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', whiteSpace: 'nowrap' }}>
                        ~{approxDistanceKm.toLocaleString()} km
                      </span>
                    )}
                  </div>

                  <div style={{ minWidth: 0, textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>
                      <span>Destination Port</span>
                      <Flag size={10.5} color="#16A34A" />
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A', marginTop: '1px' }}>{target.destination}</div>
                    {destMeta && (
                      <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#475569', marginTop: '1px' }}>
                        {destMeta.portCode} · {destMeta.country}
                      </div>
                    )}
                  </div>
                </div>

                {/* Interactive Live Milestone Stepper Card */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '13px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>
                      Journey Progress · Stage {activeStage + 1} of 4
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {activeStage < 3 && onAdvanceStage && (
                        <button
                          type="button"
                          onClick={() => {
                            onAdvanceStage(target);
                            setSelectedMilestoneIdx(null);
                          }}
                          style={{
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            border: '1px solid #FED7AA',
                            backgroundColor: '#FFF7ED',
                            color: '#C2410C',
                            fontSize: '10.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          Advance Stage →
                        </button>
                      )}
                      {target.status !== 'Delivered' && onQuickStatusChange && (
                        <button
                          type="button"
                          onClick={() => {
                            onQuickStatusChange(target, 'Delivered');
                            setSelectedMilestoneIdx(3);
                          }}
                          style={{
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            border: '1px solid #BBF7D0',
                            backgroundColor: '#ECFDF5',
                            color: '#15803D',
                            fontSize: '10.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ position: 'relative', padding: '2px 8px' }}>
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: '15px',
                        left: '34px',
                        right: '34px',
                        height: '3px',
                        borderRadius: '9999px',
                        backgroundColor: '#E2E8F0',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${progressPct}%`,
                          borderRadius: '9999px',
                          background: 'linear-gradient(90deg, #FB923C 0%, #EA580C 100%)',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', position: 'relative', zIndex: 1 }}>
                      {viewMilestones.map((m, idx) => {
                        const MsIcon = MILESTONE_ICONS[idx] || Package;
                        const reached = idx <= activeStage;
                        const isInspected = idx === focusedStageIdx;
                        return (
                          <button
                            key={m.label}
                            type="button"
                            onClick={() => setSelectedMilestoneIdx(idx)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: '0',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '5px',
                              cursor: 'pointer',
                            }}
                          >
                            <span
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: isInspected
                                  ? '#EA580C'
                                  : reached
                                    ? '#FFF7ED'
                                    : '#F8FAFC',
                                border: isInspected
                                  ? '2px solid #EA580C'
                                  : reached
                                    ? '1.5px solid #FB923C'
                                    : '1.5px solid #CBD5E1',
                                boxShadow: isInspected ? '0 0 0 4px rgba(234, 88, 12, 0.16)' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <MsIcon
                                size={13}
                                color={isInspected ? '#FFFFFF' : reached ? '#EA580C' : '#94A3B8'}
                              />
                            </span>
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: isInspected ? '800' : '600',
                                color: isInspected ? '#C2410C' : reached ? '#0F172A' : '#64748B',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {m.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeCheckpoint && (
                    <div
                      style={{
                        padding: '7px 10px',
                        borderRadius: '9px',
                        backgroundColor: '#FFFBF7',
                        border: '1px solid #FED7AA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontSize: '11.5px',
                      }}
                    >
                      <span style={{ color: '#0F172A', fontWeight: '600', minWidth: 0 }}>
                        <strong style={{ color: '#C2410C' }}>{activeCheckpoint.label}:</strong> {activeCheckpoint.detail}
                      </span>
                      <span style={{ color: '#64748B', fontWeight: '600', fontSize: '10.5px', whiteSpace: 'nowrap' }}>
                        {activeCheckpoint.date} · {activeCheckpoint.time}
                      </span>
                    </div>
                  )}
                </div>

                {/* Spec Grid with Icons */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                  {specCards.map((item) => {
                    const SpecIc = item.icon;
                    return (
                      <div
                        key={item.label}
                        style={{
                          padding: '8px 11px',
                          borderRadius: '10px',
                          border: '1px solid #EEF2F6',
                          backgroundColor: '#FAFBFD',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <SpecIc size={13.5} color={item.iconColor} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748B' }}>{item.label}</div>
                          <div
                            style={{
                              fontSize: '12px',
                              fontWeight: '700',
                              color: '#0F172A',
                              marginTop: '1px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              fontFamily: item.mono ? 'ui-monospace, SFMono-Regular, monospace' : 'inherit',
                            }}
                          >
                            {item.val}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Balanced Footer Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    paddingTop: '10px',
                    borderTop: '1px solid #F1F5F9',
                  }}
                >
                  {onPrintSheet ? (
                    <button
                      type="button"
                      onClick={() => onPrintSheet(target)}
                      style={{
                        padding: '8px 13px',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <Printer size={13.5} />
                      <span>Print Sheet</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    {onSwitchToEdit && (
                      <button
                        type="button"
                        onClick={onSwitchToEdit}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '10px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: '#334155',
                          fontSize: '12.5px',
                          fontWeight: '600',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <Pencil size={13} />
                        <span>Edit Details</span>
                      </button>
                    )}
                    {onTrackLive && (
                      <button
                        type="button"
                        onClick={() => onTrackLive(target)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '10px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                          color: '#FFFFFF',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
                          cursor: 'pointer',
                        }}
                      >
                        <MapPin size={13.5} />
                        <span>Open Live Tracker</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {error && (
                <div
                  role="alert"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              {/* 1. Transport Mode Segmented Selector (Locked once shipment is booked) */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Transport Mode
                  </span>
                  {isModeLocked && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '10.5px',
                        fontWeight: '600',
                        color: '#64748B',
                      }}
                    >
                      <Lock size={10.5} color="#94A3B8" />
                      <span>Fixed once booked</span>
                    </span>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>
                  {SHIPMENT_MODE_OPTIONS.map((m) => {
                    const ModeIc = MODE_ICON_MAP[m] || Ship;
                    const isActive = mode === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        disabled={isModeLocked}
                        aria-disabled={isModeLocked}
                        aria-pressed={isActive}
                        title={
                          isModeLocked
                            ? 'Transport mode cannot be changed once a shipment is booked'
                            : `Select ${m}`
                        }
                        onClick={() => handleModeSwitch(m)}
                        style={{
                          height: '38px',
                          borderRadius: '10px',
                          border: isActive ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                          backgroundColor: isActive
                            ? '#FFF7ED'
                            : isModeLocked
                              ? '#F1F5F9'
                              : '#F8FAFC',
                          color: isActive ? '#C2410C' : isModeLocked ? '#94A3B8' : '#475569',
                          fontSize: '12px',
                          fontWeight: isActive ? '700' : '600',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '7px',
                          cursor: isModeLocked ? 'not-allowed' : 'pointer',
                          opacity: isModeLocked && !isActive ? 0.55 : 1,
                          boxShadow: isActive ? '0 3px 10px rgba(234, 88, 12, 0.14)' : 'none',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <ModeIc size={14} color={isActive ? '#EA580C' : isModeLocked ? '#94A3B8' : '#64748B'} />
                        <span>{m}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Identification & Parties (Symmetric 2-Column) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-no" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Shipment No. *
                  </label>
                  <div style={getFieldBoxStyle('shipmentNo', true)}>
                    <Package size={13.5} color="#EA580C" />
                    <input
                      ref={firstRef}
                      id="kpl-shp-no"
                      type="text"
                      placeholder="Enter or generate ID"
                      value={shipmentNo}
                      onFocus={() => setFocusedField('shipmentNo')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setShipmentNo(e.target.value);
                        if (error) setError('');
                      }}
                      style={{ ...innerInputStyle, fontWeight: shipmentNo ? '700' : '500' }}
                    />
                    {isCreate && shipmentNo && (
                      <button
                        type="button"
                        title="Clear Shipment No."
                        aria-label="Clear Shipment No"
                        onClick={() => setShipmentNo('')}
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '9999px',
                          border: 'none',
                          backgroundColor: '#F1F5F9',
                          color: '#64748B',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <X size={11} />
                      </button>
                    )}
                    {isCreate && (
                      <button
                        type="button"
                        title="Auto-generate Shipment No."
                        aria-label="Generate new Shipment No"
                        onClick={() => {
                          setShipmentNo(`SHP-2025-1029-${String(Math.floor(100 + Math.random() * 899))}`);
                          if (error) setError('');
                        }}
                        style={{
                          height: '24px',
                          padding: '0 8px',
                          borderRadius: '7px',
                          border: '1px solid #FED7AA',
                          backgroundColor: '#FFF7ED',
                          color: '#C2410C',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          flexShrink: 0,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <RefreshCw size={10.5} />
                        <span>Generate</span>
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-consignee" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Consignee *
                  </label>
                  <div style={getFieldBoxStyle('consignee')}>
                    <Building2 size={13.5} color="#64748B" />
                    <input
                      id="kpl-shp-consignee"
                      type="text"
                      placeholder="e.g. Global Imports Ltd"
                      value={consignee}
                      onFocus={() => setFocusedField('consignee')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setConsignee(e.target.value);
                        if (error) setError('');
                      }}
                      style={innerInputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* 3. Flush Aligned Origin Port <-> Swap <-> Destination Port */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 34px minmax(0, 1fr)', gap: '8px', alignItems: 'end' }}>
                  <div ref={originSuggestRef} style={{ position: 'relative', minWidth: 0 }}>
                    <label htmlFor="kpl-shp-origin" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                      Origin Port / City *
                    </label>
                    <div style={getFieldBoxStyle('origin', true)}>
                      <MapPin size={13.5} color="#2563EB" />
                      <input
                        id="kpl-shp-origin"
                        type="text"
                        placeholder="e.g. Mumbai"
                        value={origin}
                        onFocus={() => {
                          setFocusedField('origin');
                          setActivePortSuggest('origin');
                        }}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => {
                          setOrigin(e.target.value);
                          setActivePortSuggest('origin');
                          if (error) setError('');
                        }}
                        style={innerInputStyle}
                      />
                      {originMeta?.portCode && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            color: '#1D4ED8',
                            backgroundColor: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            borderRadius: '5px',
                            padding: '1px 5px',
                            fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                            flexShrink: 0,
                          }}
                        >
                          {originMeta.portCode}
                        </span>
                      )}
                    </div>
                    {activePortSuggest === 'origin' && (
                      <PortSuggestPopover
                        side="origin"
                        suggestions={filteredOriginSuggest}
                        currentValue={origin}
                        onSelectPort={(name) => {
                          setOrigin(name);
                          setActivePortSuggest(null);
                          if (error) setError('');
                        }}
                        onApplyCustom={(customVal) => {
                          setOrigin(customVal);
                          setActivePortSuggest(null);
                          if (error) setError('');
                        }}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    title="Swap Origin & Destination"
                    aria-label="Swap Origin and Destination ports"
                    onClick={handleSwapPorts}
                    style={{
                      width: '34px',
                      height: '38px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#64748B',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ArrowLeftRight size={13.5} />
                  </button>

                  <div ref={destSuggestRef} style={{ position: 'relative', minWidth: 0 }}>
                    <label htmlFor="kpl-shp-dest" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                      Destination Port / City *
                    </label>
                    <div style={getFieldBoxStyle('dest', true)}>
                      <Flag size={13.5} color="#16A34A" />
                      <input
                        id="kpl-shp-dest"
                        type="text"
                        placeholder="e.g. Rotterdam"
                        value={destination}
                        onFocus={() => {
                          setFocusedField('dest');
                          setActivePortSuggest('dest');
                        }}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          setActivePortSuggest('dest');
                          if (error) setError('');
                        }}
                        style={innerInputStyle}
                      />
                      {destMeta?.portCode && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            color: '#15803D',
                            backgroundColor: '#ECFDF5',
                            border: '1px solid #BBF7D0',
                            borderRadius: '5px',
                            padding: '1px 5px',
                            fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                            flexShrink: 0,
                          }}
                        >
                          {destMeta.portCode}
                        </span>
                      )}
                    </div>
                    {activePortSuggest === 'dest' && (
                      <PortSuggestPopover
                        side="dest"
                        suggestions={filteredDestSuggest}
                        currentValue={destination}
                        onSelectPort={(name) => {
                          setDestination(name);
                          setActivePortSuggest(null);
                          if (error) setError('');
                        }}
                        onApplyCustom={(customVal) => {
                          setDestination(customVal);
                          setActivePortSuggest(null);
                          if (error) setError('');
                        }}
                      />
                    )}
                  </div>
                </div>

                {approxDistanceKm && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      color: '#C2410C',
                      backgroundColor: '#FFF7ED',
                      border: '1px solid #FED7AA',
                      borderRadius: '8px',
                      padding: '5px 10px',
                      fontWeight: '600',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Globe size={12} color="#EA580C" />
                      <span>{originMeta?.portCode || origin} → {destMeta?.portCode || destination} Active Trade Lane</span>
                    </span>
                    <span style={{ fontWeight: '700' }}>~{approxDistanceKm.toLocaleString()} km</span>
                  </div>
                )}
              </div>

              {/* 4. Carrier & Status (Symmetric 2-Column) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-carrier" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Carrier &amp; Vessel / Flight
                  </label>
                  <div style={getFieldBoxStyle('carrier')}>
                    <Anchor size={13.5} color="#64748B" />
                    <input
                      id="kpl-shp-carrier"
                      type="text"
                      placeholder={`e.g. ${MODE_DEFAULT_CARRIER[mode] || 'KPL Global Line'}`}
                      value={carrier}
                      onFocus={() => setFocusedField('carrier')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => setCarrier(e.target.value)}
                      style={innerInputStyle}
                    />
                  </div>
                </div>

                <div ref={statusDropdownRef} style={{ position: 'relative', minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Shipment Status
                  </span>
                  <button
                    type="button"
                    aria-label="Shipment Status"
                    aria-haspopup="listbox"
                    aria-expanded={statusMenuOpen}
                    onClick={() => setStatusMenuOpen((p) => !p)}
                    style={{
                      ...getFieldBoxStyle('status', true),
                      width: '100%',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      borderColor: statusMenuOpen ? '#FB923C' : '#E2E8F0',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '9999px',
                          backgroundColor: MODAL_STATUS_DOTS[status] || '#64748B',
                        }}
                      />
                      <span style={{ fontSize: '12.5px', fontWeight: '600', color: '#0F172A' }}>{status}</span>
                    </span>
                    <ChevronDown
                      size={13.5}
                      color="#64748B"
                      style={{
                        transform: statusMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.15s ease',
                      }}
                    />
                  </button>

                  {statusMenuOpen && (
                    <div
                      role="listbox"
                      aria-label="Modal Status Options"
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 5px)',
                        left: 0,
                        right: 0,
                        maxHeight: '196px',
                        overflowY: 'auto',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '11px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
                        padding: '5px',
                        zIndex: 50,
                      }}
                    >
                      {SHIPMENT_STATUS_OPTIONS.map((stOpt) => {
                        const isSel = status === stOpt;
                        return (
                          <button
                            key={stOpt}
                            type="button"
                            role="option"
                            aria-selected={isSel}
                            onClick={() => {
                              setStatus(stOpt);
                              setStatusMenuOpen(false);
                            }}
                            style={{
                              width: '100%',
                              padding: '6.5px 9px',
                              borderRadius: '7px',
                              border: 'none',
                              backgroundColor: isSel ? '#FFF7ED' : 'transparent',
                              color: isSel ? '#C2410C' : '#0F172A',
                              fontSize: '12px',
                              fontWeight: isSel ? '700' : '500',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                              <span
                                style={{
                                  width: '7px',
                                  height: '7px',
                                  borderRadius: '9999px',
                                  backgroundColor: MODAL_STATUS_DOTS[stOpt] || '#64748B',
                                }}
                              />
                              <span>{stOpt}</span>
                            </span>
                            {isSel && <Check size={13} color="#EA580C" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 5. Departure (ETD) & Arrival (ETA) Interactive Date Pickers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-etd" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Departure (ETD Date)
                  </label>
                  <div style={getFieldBoxStyle('etd')}>
                    <Calendar size={13.5} color="#64748B" />
                    <input
                      id="kpl-shp-etd"
                      type="date"
                      value={etd}
                      onFocus={() => setFocusedField('etd')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setEtd(e.target.value);
                        if (error) setError('');
                      }}
                      style={innerInputStyle}
                    />
                  </div>
                </div>

                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-eta" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Estimated Arrival (ETA)
                  </label>
                  <div style={getFieldBoxStyle('eta')}>
                    <Calendar size={13.5} color="#EA580C" />
                    <input
                      id="kpl-shp-eta"
                      type="date"
                      value={eta}
                      onFocus={() => setFocusedField('eta')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setEta(e.target.value);
                        if (error) setError('');
                      }}
                      style={innerInputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* 6. Container / AWB & Cargo Weight (Symmetric 2-Column) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-container" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Container / AWB No.
                  </label>
                  <div style={getFieldBoxStyle('containerNo')}>
                    <Truck size={13.5} color="#64748B" />
                    <input
                      id="kpl-shp-container"
                      type="text"
                      placeholder={mode === 'Air Cargo' ? 'e.g. AWB-176-482910' : 'e.g. KPLU-448210-3'}
                      value={containerNo}
                      onFocus={() => setFocusedField('containerNo')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => setContainerNo(e.target.value)}
                      style={innerInputStyle}
                    />
                  </div>
                </div>

                <div style={{ minWidth: 0 }}>
                  <label htmlFor="kpl-shp-weight" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Cargo Weight &amp; Packaging
                  </label>
                  <div style={getFieldBoxStyle('weight')}>
                    <Package size={13.5} color="#64748B" />
                    <input
                      id="kpl-shp-weight"
                      type="text"
                      placeholder="e.g. 16,500 kg · 2x 40ft GP"
                      value={weight}
                      onFocus={() => setFocusedField('weight')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => setWeight(e.target.value)}
                      style={innerInputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* 7. Clean Horizontal Incoterms Strip */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '8px 12px',
                  borderRadius: '11px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                  <ShieldCheck size={14} color="#EA580C" />
                  <span>Incoterms (Shipping Terms)</span>
                </div>
                <div style={{ display: 'inline-flex', gap: '6px' }}>
                  {INCOTERMS_OPTIONS.map((term) => {
                    const active = incoterms === term;
                    return (
                      <button
                        key={term}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setIncoterms(term)}
                        style={{
                          height: '30px',
                          minWidth: '48px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: active ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                          backgroundColor: active ? '#FFF7ED' : '#FFFFFF',
                          color: active ? '#C2410C' : '#475569',
                          fontSize: '11.5px',
                          fontWeight: active ? '800' : '600',
                          cursor: 'pointer',
                        }}
                      >
                        {term}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div
              style={{
                padding: '13px 20px',
                backgroundColor: '#FAFBFD',
                borderTop: '1px solid #F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: '500' }}>
                * Required to generate tracking manifest
              </span>
              <div style={{ display: 'inline-flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#475569',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 17px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    boxShadow: '0 4px 14px rgba(234, 88, 12, 0.28)',
                    cursor: 'pointer',
                  }}
                >
                  {isCreate ? <Plus size={14} strokeWidth={2.5} /> : <Check size={14} strokeWidth={2.5} />}
                  <span>{isCreate ? 'Create Shipment' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>,
    document.body
  );
};

const DeleteShipmentConfirmModal = ({ shipment, onClose, onConfirm }) => {
  useEffect(() => {
    if (!shipment) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shipment, onClose]);

  if (!shipment) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delete Shipment"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.48)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 28px 64px rgba(15, 23, 42, 0.24)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '15px 20px',
            borderBottom: '1px solid #FEE2E2',
            background: 'linear-gradient(135deg, #FFFBFB 0%, #FEF2F2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #F87171 0%, #DC2626 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Trash2 size={16} color="#FFFFFF" />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                Remove Shipment
              </h3>
              <p style={{ margin: '1px 0 0 0', fontSize: '11.5px', color: '#64748B' }}>
                This removes the booking from the shipment directory.
              </p>
            </div>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose} style={{ color: '#64748B' }}>
            <X size={15} />
          </button>
        </div>
        <div style={{ padding: '16px 20px', fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
          Remove <strong style={{ color: '#0F172A' }}>{shipment.shipmentNo}</strong> ({shipment.consignee} ·{' '}
          {shipment.origin} to {shipment.destination})?
        </div>
        <div
          style={{
            padding: '12px 20px',
            backgroundColor: '#FAFBFD',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '7px 14px',
              borderRadius: '9px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              fontSize: '12px',
              fontWeight: '600',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(shipment)}
            style={{
              padding: '7px 14px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: '700',
            }}
          >
            Remove Shipment
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export const AdminShipmentManagementSection = ({
  activeSubTab = 'shipments-overview',
  onSelectSection,
  sessionCacheRef,
}) => {
  const cached = sessionCacheRef?.current;
  const resolvedTab = resolveSubTabId(activeSubTab);

  const [shipments, setShipments] = useState(cached?.shipments || SHIPMENTS_SEED);
  const [schedules, setSchedules] = useState(cached?.schedules || SHIPPING_SCHEDULES_SEED);
  const [selectedTrackId, setSelectedTrackId] = useState(cached?.selectedTrackId || SHIPMENTS_SEED[1].id);

  // Overview state
  const [overviewStatusFilter, setOverviewStatusFilter] = useState('All');
  const [recentColFilters, setRecentColFilters] = useState({
    shipmentNo: '',
    consignee: '',
    origin: '',
    destination: '',
    status: '',
    eta: '',
    all: '',
  });
  const [activeRecentSearchCol, setActiveRecentSearchCol] = useState(null);
  const recentInlineInputRef = useRef(null);
  const [timeframe, setTimeframe] = useState(cached?.timeframe || 'Last 30 Days');
  const [customRange, setCustomRange] = useState(cached?.customRange || DEFAULT_SHIPMENT_CUSTOM_RANGE);
  const [statusCustomRange, setStatusCustomRange] = useState(null);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(null);

  // Manage shipments create notification tick (resets directory table to page 1)
  const [manageCreateVersion, setManageCreateVersion] = useState(0);

  // Schedule -> Book Shipment prefill handoff state
  const [prefillBookingSchedule, setPrefillBookingSchedule] = useState(null);

  // Shared modals & toast
  const [modalState, setModalState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedTrackId, setCopiedTrackId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    if (sessionCacheRef) {
      sessionCacheRef.current = {
        shipments,
        schedules,
        selectedTrackId,
        timeframe,
        customRange,
      };
    }
  }, [sessionCacheRef, shipments, schedules, selectedTrackId, timeframe, customRange]);

  useEffect(() => {
    if (activeRecentSearchCol) {
      const raf = requestAnimationFrame(() => recentInlineInputRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [activeRecentSearchCol]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && activeRecentSearchCol) setActiveRecentSearchCol(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [activeRecentSearchCol]);

  useEffect(() => {
    if (resolvedTab !== 'shipments-book') {
      setPrefillBookingSchedule(null);
    }
  }, [resolvedTab]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  };

  const handleCopyTrackNo = (shipmentNo) => {
    if (!shipmentNo) return;
    navigator.clipboard?.writeText?.(shipmentNo).catch(() => {});
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedTrackId(shipmentNo);
    copyTimerRef.current = setTimeout(() => setCopiedTrackId(null), 1600);
    showToast(`Copied tracking ID ${shipmentNo}`);
  };

  const switchSubTab = (nextSubTab) => {
    onSelectSection?.('shipments', nextSubTab);
  };

  // Compute live delta on top of baseline metrics so edits/adds reflect cleanly while starting exact to spec
  const liveMetrics = useMemo(() => {
    const seedCounts = SHIPMENTS_SEED.reduce(
      (acc, s) => {
        if (s.status === 'Delivered') acc.delivered += 1;
        else if (s.status === 'In Transit') acc.inTransit += 1;
        else if (s.status === 'Delayed') acc.delayed += 1;
        return acc;
      },
      { total: SHIPMENTS_SEED.length, delivered: 0, inTransit: 0, delayed: 0 }
    );
    const currCounts = shipments.reduce(
      (acc, s) => {
        if (s.status === 'Delivered') acc.delivered += 1;
        else if (s.status === 'In Transit') acc.inTransit += 1;
        else if (s.status === 'Delayed') acc.delayed += 1;
        return acc;
      },
      { total: shipments.length, delivered: 0, inTransit: 0, delayed: 0 }
    );
    const total = Math.max(0, SHIPMENT_OVERVIEW_BASELINE.total + (currCounts.total - seedCounts.total));
    const delivered = Math.max(0, SHIPMENT_OVERVIEW_BASELINE.delivered + (currCounts.delivered - seedCounts.delivered));
    const inTransit = Math.max(0, SHIPMENT_OVERVIEW_BASELINE.inTransit + (currCounts.inTransit - seedCounts.inTransit));
    const delayed = Math.max(0, SHIPMENT_OVERVIEW_BASELINE.delayed + (currCounts.delayed - seedCounts.delayed));
    const denom = Math.max(total, 1);
    return {
      total,
      delivered,
      inTransit,
      delayed,
      deliveredPct: ((delivered / denom) * 100).toFixed(1),
      inTransitPct: ((inTransit / denom) * 100).toFixed(1),
      delayedPct: ((delayed / denom) * 100).toFixed(1),
    };
  }, [shipments]);

  const activeTrackedShipment = useMemo(
    () => shipments.find((s) => s.id === selectedTrackId) || shipments[0] || SHIPMENTS_SEED[0],
    [shipments, selectedTrackId]
  );

  const recentActiveColChips = useMemo(() => {
    const chips = [];
    if (overviewStatusFilter !== 'All') {
      chips.push({ key: 'statusDropdown', label: 'Status', val: overviewStatusFilter });
    }
    if (recentColFilters.shipmentNo) {
      chips.push({ key: 'shipmentNo', label: 'Shipment No.', val: recentColFilters.shipmentNo });
    }
    if (recentColFilters.consignee) {
      chips.push({ key: 'consignee', label: 'Consignee', val: recentColFilters.consignee });
    }
    if (recentColFilters.origin) {
      chips.push({ key: 'origin', label: 'Origin', val: recentColFilters.origin });
    }
    if (recentColFilters.destination) {
      chips.push({ key: 'destination', label: 'Destination', val: recentColFilters.destination });
    }
    if (recentColFilters.status) {
      chips.push({ key: 'status', label: 'Status', val: recentColFilters.status });
    }
    if (recentColFilters.eta) {
      chips.push({ key: 'eta', label: 'ETA', val: recentColFilters.eta });
    }
    if (recentColFilters.all) {
      chips.push({ key: 'all', label: 'Search', val: recentColFilters.all });
    }
    return chips;
  }, [overviewStatusFilter, recentColFilters]);

  const handleResetAllRecentFilters = () => {
    setOverviewStatusFilter('All');
    setRecentColFilters({
      shipmentNo: '',
      consignee: '',
      origin: '',
      destination: '',
      status: '',
      eta: '',
      all: '',
    });
    setActiveRecentSearchCol(null);
  };

  const overviewRecentShipments = useMemo(() => {
    const list = shipments.filter((s) => {
      if (overviewStatusFilter !== 'All' && s.status !== overviewStatusFilter) return false;
      if (
        recentColFilters.shipmentNo &&
        !String(s.shipmentNo || '').toLowerCase().includes(recentColFilters.shipmentNo.toLowerCase())
      ) {
        return false;
      }
      if (
        recentColFilters.consignee &&
        !String(s.consignee || '').toLowerCase().includes(recentColFilters.consignee.toLowerCase())
      ) {
        return false;
      }
      if (
        recentColFilters.origin &&
        !String(s.origin || '').toLowerCase().includes(recentColFilters.origin.toLowerCase())
      ) {
        return false;
      }
      if (
        recentColFilters.destination &&
        !String(s.destination || '').toLowerCase().includes(recentColFilters.destination.toLowerCase())
      ) {
        return false;
      }
      if (
        recentColFilters.status &&
        !String(s.status || '').toLowerCase().includes(recentColFilters.status.toLowerCase())
      ) {
        return false;
      }
      if (
        recentColFilters.eta &&
        !String(s.eta || '').toLowerCase().includes(recentColFilters.eta.toLowerCase())
      ) {
        return false;
      }
      if (recentColFilters.all) {
        const q = recentColFilters.all.toLowerCase();
        const hay = `${s.shipmentNo} ${s.consignee} ${s.origin} ${s.destination} ${s.status} ${s.eta}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.slice(0, 5);
  }, [shipments, overviewStatusFilter, recentColFilters]);

  const handleScheduleStatusChange = (sch, nextStatus) => {
    setSchedules((prev) =>
      prev.map((item) => (item.id === sch.id ? { ...item, status: nextStatus } : item))
    );
    showToast(`${sch.voyageNo} (${sch.vessel}) marked ${nextStatus}`);
  };

  const handleSaveShipment = (saved) => {
    const exists = shipments.some((s) => s.id === saved.id);
    if (exists) {
      setShipments((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      showToast(`Updated shipment ${saved.shipmentNo}`);
    } else {
      setShipments((prev) => [saved, ...prev]);
      setSelectedTrackId(saved.id);
      setManageCreateVersion((v) => v + 1);
      showToast(`Created shipment ${saved.shipmentNo}`);
    }
    setModalState(null);
  };

  const handleConfirmDeleteShipment = (target) => {
    const nextList = shipments.filter((s) => s.id !== target.id);
    setShipments(nextList);
    if (selectedTrackId === target.id && nextList[0]) {
      setSelectedTrackId(nextList[0].id);
    }
    setDeleteTarget(null);
    showToast(`Removed shipment ${target.shipmentNo}`);
  };

  const handleQuickStatusChange = (shipment, nextStatus) => {
    const nextStage =
      nextStatus === 'Delivered' ? 3 : nextStatus === 'Delayed' ? 2 : nextStatus === 'In Transit' ? 1 : 0;
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id
          ? {
              ...s,
              status: nextStatus,
              currentStageIndex: nextStage,
              customsStatus:
                nextStatus === 'Delivered'
                  ? `Cleared · ${s.destination}`
                  : nextStatus === 'Delayed'
                    ? 'Inspection Delay Active'
                    : 'Transit Active',
            }
          : s
      )
    );
    showToast(`${shipment.shipmentNo} marked as ${nextStatus}`);
  };

  const handleAdvanceMilestone = (shipment) => {
    const nextIdx = Math.min(3, (shipment.currentStageIndex ?? 0) + 1);
    const nextStatus = nextIdx === 3 ? 'Delivered' : 'In Transit';
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id
          ? {
              ...s,
              currentStageIndex: nextIdx,
              status: nextStatus,
              customsStatus: nextIdx === 3 ? `Cleared · ${s.destination}` : s.customsStatus,
            }
          : s
      )
    );
    showToast(
      nextIdx === 3
        ? `${shipment.shipmentNo} marked Delivered`
        : `${shipment.shipmentNo} advanced to ${shipment.milestones?.[nextIdx]?.label || 'next stage'}`
    );
  };

  const handleRedirectToBookSchedule = (sch) => {
    if (!sch) return;
    setPrefillBookingSchedule(sch);
    switchSubTab('shipments-book');
    showToast(`Loaded schedule ${sch.voyageNo} (${sch.origin} → ${sch.destination}) into Book Shipment`);
  };

  const handleCreateDirectBooking = (payload) => {
    const newShipment = {
      id: `shp-${Date.now()}`,
      shipmentNo: `SHP-2025-${String(1030 + shipments.length)}-${String(Math.floor(100 + Math.random() * 899))}`,
      consignee: payload.consignee || 'Global Trade Imports',
      shipper: 'KPL Globalink Logistics',
      origin: payload.origin,
      originCountry: payload.originCountry || '',
      originCode: payload.originCode || '',
      destination: payload.destination,
      destinationCountry: payload.destinationCountry || '',
      destinationCode: payload.destinationCode || '',
      mode: payload.mode,
      carrier: payload.carrier,
      containerNo: `${payload.voyageNo || 'KPLU'}-${payload.containerCount || 1}`,
      billOfLading: payload.bookingRef,
      weight: payload.weightKg,
      goodsType: payload.commodityType,
      incoterms: payload.incoterms || 'CIF',
      status: 'Booked',
      etd: payload.etd,
      eta: payload.eta,
      currentStageIndex: 0,
      customsStatus: `Confirmed · ${payload.bookingRef}`,
      milestones: [
        { label: 'Picked Up', date: payload.etd, time: '09:00 AM', detail: `Cargo space allocated (${payload.containerCount}x ${payload.containerLabel})` },
        { label: 'In Transit', date: payload.etd, time: '06:00 PM', detail: `Scheduled departure from ${payload.origin}` },
        { label: 'At Port', date: payload.eta, time: '08:00 AM', detail: `Expected arrival at ${payload.destination}` },
        { label: 'Delivered', date: 'Expected', time: payload.eta, detail: 'Final customs clearance & warehouse release' },
      ],
    };
    setShipments((prev) => [newShipment, ...prev]);
    if (payload.scheduleSourceId || payload.voyageNo) {
      setSchedules((prev) =>
        prev.map((item) =>
          item.id === payload.scheduleSourceId || item.voyageNo === payload.voyageNo
            ? { ...item, capacityPct: Math.min(100, item.capacityPct + 3) }
            : item
        )
      );
    }
    setSelectedTrackId(newShipment.id);
    setManageCreateVersion((v) => v + 1);
    showToast(`Confirmed booking ${payload.bookingRef} (${newShipment.shipmentNo})`);
    return newShipment;
  };

  const handlePrintTrackingSheet = (shipment) => {
    const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeHtml(shipment.shipmentNo)}</title>
      <style>body{font-family:sans-serif;margin:24px;color:#0F172A}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #CBD5E1;padding:8px;text-align:left;font-size:12px}th{background:#F8FAFC}</style>
      </head><body>
      <h1>KPL Globalink · Tracking Sheet (${escapeHtml(shipment.shipmentNo)})</h1>
      <p><strong>Consignee:</strong> ${escapeHtml(shipment.consignee)} | <strong>Route:</strong> ${escapeHtml(shipment.origin)} &rarr; ${escapeHtml(shipment.destination)} | <strong>Status:</strong> ${escapeHtml(shipment.status)}</p>
      <table><thead><tr><th>Stage</th><th>Date</th><th>Time</th><th>Checkpoint</th></tr></thead><tbody>
      ${(shipment.milestones || []).map((m, idx) => `<tr><td>${idx + 1}. ${escapeHtml(m.label)}</td><td>${escapeHtml(m.date)}</td><td>${escapeHtml(m.time)}</td><td>${escapeHtml(m.detail)}</td></tr>`).join('')}
      </tbody></table></body></html>`;
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.position = 'fixed';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    document.body.appendChild(frame);
    const doc = frame.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        try {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        } finally {
          setTimeout(() => document.body.removeChild(frame), 1000);
        }
      }, 140);
      showToast(`Prepared tracking sheet for ${shipment.shipmentNo}`);
    } else {
      document.body.removeChild(frame);
    }
  };

  const overviewKpiCards = useMemo(
    () => [
      {
        id: 'shp-kpi-total',
        title: 'Total Shipments',
        displayValue: liveMetrics.total.toLocaleString(),
        trendText: '↑ 12.5%',
        badgeTone: 'green',
        subText: 'vs last month',
        icon: Ship,
        barColor: '#EA580C',
        sharePct: 100,
        statusPreset: 'All',
        actionHint: 'All',
      },
      {
        id: 'shp-kpi-delivered',
        title: 'Delivered Shipments',
        displayValue: liveMetrics.delivered.toLocaleString(),
        trendText: '↑ 14.2%',
        badgeTone: 'green',
        subText: `${liveMetrics.deliveredPct}% Success Rate`,
        icon: Check,
        barColor: '#16A34A',
        sharePct: liveMetrics.deliveredPct,
        statusPreset: 'Delivered',
        actionHint: 'Filter',
      },
      {
        id: 'shp-kpi-transit',
        title: 'In Transit',
        displayValue: liveMetrics.inTransit.toLocaleString(),
        trendText: '↓ 3.1%',
        badgeTone: 'red',
        subText: `${liveMetrics.inTransitPct}% of Total`,
        icon: Clock,
        barColor: '#2563EB',
        sharePct: liveMetrics.inTransitPct,
        statusPreset: 'In Transit',
        actionHint: 'Track',
      },
      {
        id: 'shp-kpi-delayed',
        title: 'Delayed Shipments',
        displayValue: liveMetrics.delayed.toLocaleString(),
        trendText: '↓ 8.6%',
        badgeTone: 'green',
        subText: `${liveMetrics.delayedPct}% of Total`,
        icon: AlertTriangle,
        barColor: '#7C3AED',
        sharePct: liveMetrics.delayedPct,
        statusPreset: 'Delayed',
        actionHint: 'Review',
      },
    ],
    [liveMetrics]
  );

  const scopedStyles = `
    .kpl-ship-split-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.88fr) minmax(305px, 1fr);
      gap: 16px;
      align-items: stretch;
    }
    .kpl-ship-track-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.75fr) minmax(290px, 1fr);
      gap: 16px;
      align-items: stretch;
    }
    .kpl-ship-row-selected {
      background-color: #FFFBF7 !important;
      box-shadow: inset 3px 0 0 #EA580C;
    }
    .kpl-recent-ship-scroll {
      height: 252px;
      min-height: 252px;
      overflow-y: auto;
      overflow-x: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .kpl-recent-ship-scroll::-webkit-scrollbar {
      display: none;
    }
    .kpl-recent-chips-strip {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .kpl-recent-chips-strip::-webkit-scrollbar {
      display: none;
    }
    .kpl-recent-search-shell {
      border: 1px solid #E2E8F0;
      background-color: #FFFFFF;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
    }
    .kpl-recent-search-shell:hover {
      border-color: #FDBA74;
      background-color: #FFFDF9;
      box-shadow: 0 2px 8px rgba(234, 88, 12, 0.08);
    }
    .kpl-recent-search-shell:focus-within,
    .kpl-recent-search-shell[data-search-active="true"] {
      border-color: #FB923C;
      background-color: #FFFFFF;
      box-shadow: 0 0 0 3px rgba(251, 146, 60, 0.15), 0 2px 8px rgba(234, 88, 12, 0.1);
    }
    .kpl-recent-search-trigger {
      transition: background-color 0.14s ease, color 0.14s ease, transform 0.14s ease;
    }
    .kpl-recent-search-shell:hover .kpl-recent-search-trigger,
    .kpl-recent-search-shell:focus-within .kpl-recent-search-trigger,
    .kpl-recent-search-trigger:hover {
      background-color: #FFF7ED !important;
      color: #EA580C !important;
    }
    .kpl-recent-search-trigger:hover {
      transform: scale(1.06);
    }
    .kpl-recent-search-clear {
      transition: background-color 0.14s ease, color 0.14s ease;
    }
    .kpl-recent-search-clear:hover {
      background-color: #FFF7ED !important;
      color: #EA580C !important;
    }
    .kpl-ship-stage-btn {
      transition: transform 0.16s ease;
    }
    .kpl-ship-stage-btn:hover {
      transform: translateY(-2px);
    }
    .kpl-ship-nav-btn {
      transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .kpl-ship-nav-btn:hover:not(:disabled) {
      background-color: #FFF7ED !important;
      border-color: #FDBA74 !important;
      color: #EA580C !important;
    }
    @media (max-width: 1180px) {
      .kpl-ship-split-grid,
      .kpl-ship-track-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  const trackedMilestones = activeTrackedShipment?.milestones || [];
  const stageIdx = activeTrackedShipment?.currentStageIndex ?? 1;
  const focusedMilestone =
    trackedMilestones[activeMilestoneIdx ?? stageIdx] || trackedMilestones[0] || null;

  return (
    <motion.div
      key={resolvedTab}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
    >
      <style>{scopedStyles}</style>

      {/* Row 1: Hero Header Banner */}
      <ShipmentHeroBanner subTab={resolvedTab} />

      {/* ================================================================
          VIEW 1: SHIPMENTS OVERVIEW (Replicates reference faithfully)
          ================================================================ */}
      {resolvedTab === 'shipments-overview' && (
        <>
          {/* Row 2: 4 Interactive KPI Summary Cards */}
          <section aria-label="Shipment Metrics" className="kpl-admin-kpi-grid">
            {overviewKpiCards.map((card) => (
              <ShipmentKpiCard
                key={card.id}
                card={card}
                isSelected={card.statusPreset !== 'All' && overviewStatusFilter === card.statusPreset}
                onSelect={(c) => {
                  const next =
                    c.statusPreset === 'All'
                      ? 'All'
                      : overviewStatusFilter === c.statusPreset
                        ? 'All'
                        : c.statusPreset;
                  setOverviewStatusFilter(next);
                  showToast(
                    next === 'All'
                      ? 'Showing all recent shipments'
                      : `Filtered recent shipments by ${next}`
                  );
                }}
              />
            ))}
          </section>

          {/* Row 3: Shipment Overview Multi-Series Chart + Shipment Status Donut */}
          <div className="kpl-ship-split-grid">
            <ShipmentOverviewChartCard
              timeframe={timeframe}
              customRange={customRange}
              liveMetrics={liveMetrics}
              onChangeTimeframe={(tf) => setTimeframe(tf)}
              onApplyCustomRange={(nextRange) => {
                setCustomRange(nextRange);
                setTimeframe('Custom');
                showToast(`Updated range: ${formatRangeShort(nextRange)}`);
              }}
            />
            <ShipmentStatusDonutCard
              metrics={liveMetrics}
              statusFilter={overviewStatusFilter}
              statusDateRange={statusCustomRange}
              onToggleStatus={(next) => {
                setOverviewStatusFilter(next);
                showToast(
                  next === 'All'
                    ? 'Cleared shipment status filter'
                    : `Filtered Recent Shipments: ${next}`
                );
              }}
              onApplyDateRange={(nextRange) => {
                setStatusCustomRange(nextRange);
                showToast(`Shipment Status updated for ${formatRangeShort(nextRange)}`);
              }}
              onClearDateRange={() => {
                setStatusCustomRange(null);
                showToast('Reset Shipment Status to overall period');
              }}
            />
          </div>

          {/* Row 4: Recent Shipments Table + Full-Height Live Tracking Card */}
          <div className="kpl-ship-split-grid">
            {/* Bottom-Left: Recent Shipments Table */}
            <section
              aria-label="Recent Shipments"
              className="kpl-admin-card"
              style={{
                padding: '17px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                gap: '12px',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'nowrap',
                  gap: '10px',
                  height: '34px',
                  minHeight: '34px',
                }}
              >
                <div
                  className="kpl-recent-chips-strip"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    flex: '1 1 0%',
                    minWidth: 0,
                    overflowX: 'auto',
                    flexWrap: 'nowrap',
                  }}
                >
                  <Package size={17} color="#EA580C" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                  <h2 style={{ fontSize: '15.5px', fontWeight: '700', color: '#0F172A', margin: 0, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    Recent Shipments
                  </h2>
                  {recentActiveColChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => {
                        if (chip.key === 'statusDropdown') {
                          setOverviewStatusFilter('All');
                        } else {
                          setRecentColFilters((prev) => ({ ...prev, [chip.key]: '' }));
                        }
                      }}
                      title={`Remove ${chip.label} filter`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        backgroundColor: '#FFF7ED',
                        border: '1px solid #FED7AA',
                        color: '#C2410C',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        flexShrink: 0,
                        maxWidth: '122px',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {chip.key === 'statusDropdown' ? chip.val : `${chip.label}: ${chip.val}`}
                      </span>
                      <X size={11} style={{ flexShrink: 0 }} />
                    </button>
                  ))}
                  {recentActiveColChips.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetAllRecentFilters}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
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
                  {(() => {
                    const activeSearchVal = activeRecentSearchCol
                      ? recentColFilters[activeRecentSearchCol.key] || ''
                      : recentColFilters.all || '';
                    const isSearchActive = Boolean(activeRecentSearchCol || activeSearchVal);
                    const handleTriggerRecentSearch = () => {
                      recentInlineInputRef.current?.focus();
                      if (activeSearchVal.trim()) {
                        if (overviewRecentShipments.length > 0) {
                          setSelectedTrackId(overviewRecentShipments[0].id);
                          setActiveMilestoneIdx(null);
                          showToast(
                            `Showing ${overviewRecentShipments.length} matching shipment${
                              overviewRecentShipments.length === 1 ? '' : 's'
                            }`
                          );
                        } else {
                          showToast(`No shipments match "${activeSearchVal.trim()}"`);
                        }
                      }
                    };
                    return (
                      <div
                        data-kpl-recent-inline-search="true"
                        data-search-active={isSearchActive ? 'true' : 'false'}
                        className="kpl-recent-search-shell"
                        style={{
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          width: '198px',
                          height: '32px',
                          padding: '0 6px 0 4px',
                          borderRadius: '9999px',
                          flexShrink: 0,
                          boxSizing: 'border-box',
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Search recent shipments"
                          title={
                            activeSearchVal.trim()
                              ? 'Search & focus top matching shipment'
                              : 'Focus shipments search'
                          }
                          onClick={handleTriggerRecentSearch}
                          className="kpl-recent-search-trigger"
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: isSearchActive ? '#FFF7ED' : '#F8FAFC',
                            color: isSearchActive ? '#EA580C' : '#64748B',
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
                          ref={recentInlineInputRef}
                          id="kpl-recent-col-inline-search"
                          type="text"
                          value={activeSearchVal}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            const filterKey = activeRecentSearchCol ? activeRecentSearchCol.key : 'all';
                            setRecentColFilters((prev) => ({ ...prev, [filterKey]: nextVal }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleTriggerRecentSearch();
                            }
                          }}
                          placeholder={
                            activeRecentSearchCol
                              ? `Search ${activeRecentSearchCol.label}...`
                              : 'Search shipments...'
                          }
                          aria-label={
                            activeRecentSearchCol
                              ? `Search ${activeRecentSearchCol.label}`
                              : 'Search overall shipments'
                          }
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
                            data-kpl-recent-search-count="true"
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
                            {overviewRecentShipments.length}
                          </span>
                        )}
                        {isSearchActive && (
                          <button
                            type="button"
                            aria-label={activeRecentSearchCol ? 'Reset to overall search' : 'Clear search'}
                            title={activeRecentSearchCol ? 'Reset column search' : 'Clear search'}
                            onClick={() => {
                              if (activeRecentSearchCol) {
                                const key = activeRecentSearchCol.key;
                                setRecentColFilters((prev) => ({ ...prev, [key]: '' }));
                                setActiveRecentSearchCol(null);
                              } else {
                                setRecentColFilters((prev) => ({ ...prev, all: '' }));
                              }
                              recentInlineInputRef.current?.focus();
                            }}
                            className="kpl-recent-search-clear"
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
                        )}
                      </div>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() => switchSubTab('shipments-manage')}
                    className="kpl-admin-um-btn"
                    style={{
                      height: '32px',
                      padding: '0 13px',
                      borderRadius: '9999px',
                      border: '1px solid #FED7AA',
                      backgroundColor: '#FFF7ED',
                      color: '#C2410C',
                      fontSize: '12px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <span>View All Shipments</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              <div className="kpl-admin-table-scroll kpl-recent-ship-scroll" style={{ flex: '1 0 252px' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    tableLayout: 'fixed',
                    minWidth: '500px',
                  }}
                >
                  <colgroup>
                    <col style={{ width: '22%' }} />
                    <col style={{ width: '18.5%' }} />
                    <col style={{ width: '11%' }} />
                    <col style={{ width: '14.5%' }} />
                    <col style={{ width: '12.5%' }} />
                    <col style={{ width: '12.5%' }} />
                    <col style={{ width: '9%' }} />
                  </colgroup>
                  <thead style={{ position: 'sticky', top: 0, zIndex: 2, backgroundColor: '#FAFBFD' }}>
                    <tr style={{ backgroundColor: '#FAFBFD', borderTop: '1px solid #EEF2F6', borderBottom: '1px solid #EEF2F6' }}>
                      {[
                        { key: 'shipmentNo', label: 'Shipment No.', align: 'left' },
                        { key: 'consignee', label: 'Consignee', align: 'left' },
                        { key: 'origin', label: 'Origin', align: 'left' },
                        { key: 'destination', label: 'Destination', align: 'left' },
                        { key: 'status', label: 'Status', align: 'center' },
                        { key: 'eta', label: 'ETA', align: 'left' },
                        { key: 'action', label: 'Action', align: 'center', isActionCol: true },
                      ].map((col) => {
                        if (col.isActionCol) {
                          return (
                            <th
                              key={col.key}
                              style={{
                                padding: '8px 2px',
                                fontSize: '11px',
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
                            ? overviewStatusFilter !== 'All' || Boolean(recentColFilters.status)
                            : Boolean(recentColFilters[col.key]);
                        const isSearchActive = activeRecentSearchCol?.key === col.key;
                        return (
                          <th
                            key={col.key}
                            style={{
                              padding: '8px 3px',
                              fontSize: '11px',
                              fontWeight: '700',
                              color: isFiltered || isSearchActive ? '#EA580C' : '#334155',
                              textAlign: col.align,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <button
                              type="button"
                              data-kpl-recent-col-trigger="true"
                              aria-label={`Filter ${col.label} column`}
                              aria-expanded={isSearchActive}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveRecentSearchCol((prev) =>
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
                                padding: '2px 2px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: col.align === 'center' ? 'center' : 'flex-start',
                                gap: '2.5px',
                                fontSize: '11px',
                                fontWeight: '700',
                                color: 'inherit',
                                cursor: 'pointer',
                                transition: 'background 0.14s ease, color 0.14s ease',
                              }}
                            >
                              <span>{col.label}</span>
                              <Filter
                                size={9.5}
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
                    {overviewRecentShipments.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '32px 12px', textAlign: 'center', fontSize: '13px', color: '#64748B' }}>
                          No shipments match active column filters.{' '}
                          <button
                            type="button"
                            onClick={handleResetAllRecentFilters}
                            style={{ color: '#EA580C', fontWeight: '700', cursor: 'pointer', border: 'none', background: 'transparent' }}
                          >
                            Reset filters
                          </button>
                        </td>
                      </tr>
                    ) : (
                      overviewRecentShipments.map((row) => {
                        const isLiveSelected = activeTrackedShipment?.id === row.id;
                        const st = SHIPMENT_STATUS_STYLES[row.status] || SHIPMENT_STATUS_STYLES['In Transit'];
                        return (
                          <tr
                            key={row.id}
                            onClick={() => {
                              setSelectedTrackId(row.id);
                              setActiveMilestoneIdx(null);
                            }}
                            className={`kpl-admin-user-row ${isLiveSelected ? 'kpl-ship-row-selected' : ''}`}
                            style={{ borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}
                          >
                            <td style={{ padding: '9px 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              <span
                                style={{
                                  fontSize: '11.5px',
                                  fontWeight: '700',
                                  color: '#2563EB',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {row.shipmentNo}
                              </span>
                            </td>
                            <td
                              title={row.consignee}
                              style={{
                                padding: '9px 4px',
                                fontSize: '12px',
                                fontWeight: '600',
                                color: '#0F172A',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {row.consignee}
                            </td>
                            <td
                              style={{
                                padding: '9px 4px',
                                fontSize: '12px',
                                color: '#475569',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {row.origin}
                            </td>
                            <td
                              style={{
                                padding: '9px 4px',
                                fontSize: '12px',
                                color: '#475569',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {row.destination}
                            </td>
                            <td style={{ padding: '9px 3px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  minWidth: '68px',
                                  padding: '2.5px 8px',
                                  borderRadius: '9999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  backgroundColor: st.bg,
                                  color: st.color,
                                  border: `1px solid ${st.border}`,
                                }}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: '9px 4px',
                                fontSize: '11.5px',
                                color: '#475569',
                                fontVariantNumeric: 'tabular-nums',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {row.eta}
                            </td>
                            <td style={{ padding: '9px 3px', textAlign: 'center' }}>
                              <button
                                type="button"
                                aria-label={`Inspect ${row.shipmentNo}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTrackId(row.id);
                                  setModalState({ mode: 'view', shipment: row });
                                }}
                                className="kpl-admin-table-action-btn"
                              >
                                <Eye size={15} color="#2563EB" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Bottom-Right: Interactive Executive Live Tracking Card */}
            <section
              aria-label="Live Tracking"
              className="kpl-admin-card"
              style={{
                padding: '15px 17px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px',
                minWidth: 0,
                height: '100%',
              }}
            >
              {(() => {
                const trackPool = overviewRecentShipments.length > 0 ? overviewRecentShipments : shipments.slice(0, 5);
                const currTrackIdx = Math.max(
                  0,
                  trackPool.findIndex((s) => s.id === activeTrackedShipment?.id)
                );
                const goRelativeTrack = (delta) => {
                  if (trackPool.length === 0) return;
                  const nextIdx = (currTrackIdx + delta + trackPool.length) % trackPool.length;
                  setSelectedTrackId(trackPool[nextIdx].id);
                  setActiveMilestoneIdx(null);
                };
                const trackSt =
                  SHIPMENT_STATUS_STYLES[activeTrackedShipment?.status] ||
                  SHIPMENT_STATUS_STYLES['In Transit'];
                const inspectedIdx = activeMilestoneIdx ?? stageIdx;
                const stageBadgeMeta =
                  inspectedIdx < stageIdx
                    ? { label: 'Completed', bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' }
                    : inspectedIdx === stageIdx
                      ? activeTrackedShipment?.status === 'Delivered'
                        ? { label: 'Delivered', bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' }
                        : { label: 'Active Stage', bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' }
                      : { label: 'Scheduled', bg: '#F8FAFC', color: '#475569', border: '#E2E8F0' };
                const isCopied = copiedTrackId && copiedTrackId === activeTrackedShipment?.shipmentNo;

                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                        <span
                          aria-hidden="true"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
                            border: '1px solid #FED7AA',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <MapPin size={14.5} color="#EA580C" strokeWidth={2.3} />
                        </span>
                        <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#0F172A', margin: 0, whiteSpace: 'nowrap' }}>
                          Live Tracking
                        </h2>
                        {activeTrackedShipment && (
                          <span
                            style={{
                              minWidth: '74px',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              fontSize: '10.5px',
                              fontWeight: '700',
                              backgroundColor: trackSt.bg,
                              color: trackSt.color,
                              border: `1px solid ${trackSt.border}`,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              whiteSpace: 'nowrap',
                              boxSizing: 'border-box',
                            }}
                          >
                            <span
                              style={{
                                width: '5.5px',
                                height: '5.5px',
                                borderRadius: '50%',
                                backgroundColor: trackSt.dot,
                                flexShrink: 0,
                              }}
                            />
                            {activeTrackedShipment.status}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            padding: '2px',
                            borderRadius: '9999px',
                            backgroundColor: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            opacity: trackPool.length <= 1 ? 0.55 : 1,
                          }}
                        >
                          <button
                            type="button"
                            aria-label="Previous tracked shipment"
                            disabled={trackPool.length <= 1}
                            onClick={() => goRelativeTrack(-1)}
                            className="kpl-ship-nav-btn"
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              border: '1px solid transparent',
                              backgroundColor: '#FFFFFF',
                              color: '#475569',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: trackPool.length <= 1 ? 'default' : 'pointer',
                            }}
                          >
                            <ChevronLeft size={12.5} />
                          </button>
                          <span
                            data-live-track-counter="true"
                            style={{
                              minWidth: '28px',
                              textAlign: 'center',
                              fontSize: '10.5px',
                              fontWeight: '700',
                              color: '#475569',
                              padding: '0 3px',
                              fontVariantNumeric: 'tabular-nums',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {trackPool.length > 0 ? `${currTrackIdx + 1}/${trackPool.length}` : '0/0'}
                          </span>
                          <button
                            type="button"
                            aria-label="Next tracked shipment"
                            disabled={trackPool.length <= 1}
                            onClick={() => goRelativeTrack(1)}
                            className="kpl-ship-nav-btn"
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              border: '1px solid transparent',
                              backgroundColor: '#FFFFFF',
                              color: '#475569',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: trackPool.length <= 1 ? 'default' : 'pointer',
                            }}
                          >
                            <ChevronRight size={12.5} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => switchSubTab('shipments-track')}
                          className="kpl-admin-um-btn"
                          style={{
                            height: '28px',
                            padding: '0 10px',
                            borderRadius: '9999px',
                            border: '1px solid #FED7AA',
                            backgroundColor: '#FFF7ED',
                            color: '#C2410C',
                            fontSize: '11px',
                            fontWeight: '700',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            cursor: 'pointer',
                          }}
                        >
                          <span>Track More</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Interactive Consignment Telemetry Card (Fixed 2-line geometry) */}
                    {activeTrackedShipment && (
                      <div
                        data-live-telemetry-card="true"
                        style={{
                          padding: '9px 11px',
                          borderRadius: '11px',
                          backgroundColor: '#FAFBFD',
                          border: '1px solid #EEF2F6',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'nowrap', minHeight: '22px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                            <button
                              type="button"
                              aria-label="Copy shipment tracking number"
                              title="Click to copy tracking number"
                              onClick={() => handleCopyTrackNo(activeTrackedShipment.shipmentNo)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '10.5px',
                                fontWeight: '700',
                                color: isCopied ? '#15803D' : '#C2410C',
                                backgroundColor: isCopied ? '#ECFDF5' : '#FFF7ED',
                                border: isCopied ? '1px solid #BBF7D0' : '1px solid #FED7AA',
                                borderRadius: '9999px',
                                padding: '2px 8px',
                                fontVariantNumeric: 'tabular-nums',
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                                cursor: 'pointer',
                                transition: 'all 0.14s ease',
                              }}
                            >
                              <span>{activeTrackedShipment.shipmentNo}</span>
                              {isCopied ? <Check size={10.5} /> : <Link2 size={10.5} />}
                            </button>

                            <span
                              title={activeTrackedShipment.consignee}
                              style={{
                                fontSize: '12px',
                                fontWeight: '700',
                                color: '#0F172A',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0,
                              }}
                            >
                              {activeTrackedShipment.consignee}
                            </span>
                          </div>

                          <button
                            type="button"
                            aria-label="Open live shipment details"
                            title="Inspect full booking sheet"
                            onClick={() => setModalState({ mode: 'view', shipment: activeTrackedShipment })}
                            className="kpl-ship-nav-btn"
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '6px',
                              border: '1px solid #E2E8F0',
                              backgroundColor: '#FFFFFF',
                              color: '#2563EB',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              cursor: 'pointer',
                            }}
                          >
                            <Eye size={12} />
                          </button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '11px', flexWrap: 'nowrap', minHeight: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0, flex: 1 }}>
                            <span style={{ fontWeight: '700', color: '#EA580C', whiteSpace: 'nowrap', flexShrink: 0 }}>
                              {activeTrackedShipment.origin} → {activeTrackedShipment.destination}
                            </span>
                            <span aria-hidden="true" style={{ color: '#CBD5E1', flexShrink: 0 }}>·</span>
                            <span
                              title={`${activeTrackedShipment.carrier || activeTrackedShipment.mode}${activeTrackedShipment.customsStatus ? ` · ${activeTrackedShipment.customsStatus}` : ''}`}
                              style={{
                                color: '#64748B',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0,
                              }}
                            >
                              {activeTrackedShipment.carrier || activeTrackedShipment.mode}
                            </span>
                          </div>
                          <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', fontWeight: '600', color: '#475569', flexShrink: 0 }}>
                            ETA {activeTrackedShipment.eta}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Horizontal 4-Stage Interactive Milestone Stepper */}
                    <div style={{ position: 'relative', padding: '4px 0' }}>
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          top: '21px',
                          left: '12.5%',
                          right: '12.5%',
                          height: '2.5px',
                          backgroundColor: '#E2E8F0',
                          borderRadius: '9999px',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${(stageIdx / 3) * 100}%`,
                            background: 'linear-gradient(90deg, #FB923C 0%, #EA580C 100%)',
                            borderRadius: '9999px',
                            transition: 'width 0.25s ease',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '4px', position: 'relative', zIndex: 1 }}>
                        {trackedMilestones.map((m, idx) => {
                          const StageIcon = MILESTONE_ICONS[idx] || Package;
                          const isCurrent = idx === stageIdx;
                          const isCompleted = idx < stageIdx;
                          const isInspected = inspectedIdx === idx;
                          return (
                            <button
                              key={m.label}
                              type="button"
                              data-track-stage={idx}
                              aria-pressed={isInspected}
                              onClick={() => setActiveMilestoneIdx(idx === stageIdx && activeMilestoneIdx === idx ? null : idx)}
                              className="kpl-ship-stage-btn"
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                background: 'none',
                                padding: '0 2px',
                                cursor: 'pointer',
                              }}
                            >
                              <span
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '50%',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: isCurrent
                                    ? 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)'
                                    : isCompleted
                                      ? '#FFF7ED'
                                      : '#F8FAFC',
                                  border: isCurrent
                                    ? '2px solid #FFFFFF'
                                    : isInspected
                                      ? '2px solid #EA580C'
                                      : isCompleted
                                        ? '1.5px solid #FB923C'
                                        : '1.5px solid #E2E8F0',
                                  boxShadow: isCurrent
                                    ? '0 0 0 4px rgba(251, 146, 60, 0.22), 0 6px 14px rgba(234, 88, 12, 0.30)'
                                    : isInspected
                                      ? '0 0 0 4px rgba(234, 88, 12, 0.14)'
                                      : 'none',
                                  transition: 'all 0.16s ease',
                                }}
                              >
                                <StageIcon
                                  size={15}
                                  color={isCurrent ? '#FFFFFF' : isCompleted || isInspected ? '#EA580C' : '#475569'}
                                  strokeWidth={2.2}
                                />
                              </span>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: isCurrent || isInspected ? '800' : '700',
                                  color: isCurrent || isInspected ? '#C2410C' : '#0F172A',
                                  marginTop: '6px',
                                  lineHeight: 1.2,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {m.label}
                              </span>
                              <span style={{ fontSize: '9.5px', color: '#64748B', marginTop: '2px', fontVariantNumeric: 'tabular-nums', lineHeight: 1.25, whiteSpace: 'nowrap' }}>
                                {m.date}
                              </span>
                              <span style={{ fontSize: '9.5px', color: '#64748B', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                                {m.time}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Focused Milestone Telemetry Card (Fixed height slot across shipments) */}
                    {focusedMilestone && (
                      <motion.div
                        key={`${activeTrackedShipment?.id}-${inspectedIdx}`}
                        initial={{ opacity: 0.45 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.14, ease: 'easeOut' }}
                        data-live-milestone-card="true"
                        style={{
                          marginTop: 'auto',
                          padding: '9px 11px',
                          borderRadius: '11px',
                          backgroundColor: '#FFFBF7',
                          border: '1px solid #FED7AA',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'nowrap', minHeight: '18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0, flex: 1 }}>
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: '700',
                                color: '#C2410C',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                minWidth: 0,
                              }}
                            >
                              Stage {inspectedIdx + 1} of {trackedMilestones.length} · {focusedMilestone.label}
                            </span>
                            <span
                              style={{
                                padding: '1px 6px',
                                borderRadius: '9999px',
                                fontSize: '9px',
                                fontWeight: '700',
                                backgroundColor: stageBadgeMeta.bg,
                                color: stageBadgeMeta.color,
                                border: `1px solid ${stageBadgeMeta.border}`,
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                              }}
                            >
                              {stageBadgeMeta.label}
                            </span>
                          </div>
                          <span style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {focusedMilestone.date} · {focusedMilestone.time}
                          </span>
                        </div>
                        <div
                          title={focusedMilestone.detail}
                          style={{
                            fontSize: '11.5px',
                            fontWeight: '500',
                            color: '#334155',
                            lineHeight: 1.4,
                            minHeight: '32px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {focusedMilestone.detail}
                        </div>
                      </motion.div>
                    )}
                  </>
                );
              })()}
            </section>
          </div>
        </>
      )}

      {/* ================================================================
          VIEW 2: TRACK SHIPMENT
          ================================================================ */}
      {resolvedTab === 'shipments-track' && (
        <AdminTrackShipmentView
          shipments={shipments}
          activeShipment={activeTrackedShipment}
          onSelectShipment={(id) => {
            setSelectedTrackId(id);
            setActiveMilestoneIdx(null);
          }}
          onOpenModal={(target) => setModalState({ mode: 'view', shipment: target })}
          onAdvanceMilestone={handleAdvanceMilestone}
          onQuickStatusChange={handleQuickStatusChange}
          onPrintSheet={handlePrintTrackingSheet}
          onCopyLink={(target) => {
            navigator.clipboard?.writeText(`${window.location.origin}/track/${target.shipmentNo}`).catch(() => {});
            showToast(`Copied tracking link for ${target.shipmentNo}`);
          }}
          showToast={showToast}
        />
      )}

      {/* ================================================================
          VIEW 3: MANAGE SHIPMENTS (Replicated Premium Command Center)
          ================================================================ */}
      {resolvedTab === 'shipments-manage' && (
        <AdminManageShipmentsView
          shipments={shipments}
          liveMetrics={liveMetrics}
          selectedTrackId={selectedTrackId}
          createVersion={manageCreateVersion}
          onSelectTrackId={(id) => setSelectedTrackId(id)}
          onSwitchToTrack={() => switchSubTab('shipments-track')}
          onOpenCreateModal={() => setModalState({ mode: 'create', shipment: null })}
          onOpenEditModal={(row) => setModalState({ mode: 'edit', shipment: row })}
          onOpenViewModal={(row) => setModalState({ mode: 'view', shipment: row })}
          onDeleteRequest={(row) => setDeleteTarget(row)}
          onQuickStatusChange={handleQuickStatusChange}
          onAdvanceStage={handleAdvanceMilestone}
          onPrintTrackingSheet={handlePrintTrackingSheet}
          onExportCsv={(rows, label) => {
            downloadCsvFile(
              'kpl-shipments-directory.csv',
              ['Shipment No.', 'Consignee', 'Origin', 'Destination', 'Mode', 'ETD', 'ETA', 'Status'],
              rows.map((s) => [
                s.shipmentNo,
                s.consignee,
                s.origin,
                s.destination,
                s.mode,
                s.etd || s.milestones?.[0]?.date || '',
                s.eta,
                s.status,
              ])
            );
            showToast(`Exported ${rows.length} ${label || 'shipments'} to CSV`);
          }}
          showToast={showToast}
        />
      )}

      {/* ================================================================
          VIEW 4: SHIPPING SCHEDULES (Replicated Command Center)
          ================================================================ */}
      {resolvedTab === 'shipments-schedules' && (
        <AdminShippingSchedulesView
          schedules={schedules}
          onBookSchedule={handleRedirectToBookSchedule}
          onStatusChange={handleScheduleStatusChange}
          onExportCsv={(rows) => {
            downloadCsvFile(
              'kpl-shipping-schedules.csv',
              ['Schedule No.', 'Vessel Name', 'Carrier', 'Mode', 'Origin', 'Destination', 'Departure', 'Arrival', 'Capacity %', 'Status'],
              rows.map((s) => [
                s.voyageNo,
                s.vessel,
                s.carrier,
                s.mode,
                s.origin,
                s.destination,
                `${s.etd} (${s.etdTime || '14:00 UTC'})`,
                `${s.eta} (${s.etaTime || '08:00 UTC'})`,
                s.capacityPct,
                s.status,
              ])
            );
            showToast(`Exported ${rows.length} vessel schedules to CSV`);
          }}
          showToast={showToast}
        />
      )}

      {resolvedTab === 'shipments-book' && (
        <motion.div
          key={prefillBookingSchedule?.id ? `book-${prefillBookingSchedule.id}` : 'book-default'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <AdminBookShipmentView
            schedules={schedules}
            initialSchedule={prefillBookingSchedule}
            onClearPrefill={() => setPrefillBookingSchedule(null)}
            onNavigateSchedules={() => switchSubTab('shipments-schedules')}
            onConfirmBooking={handleCreateDirectBooking}
            onTrackBooking={(shp) => {
              if (shp?.id) setSelectedTrackId(shp.id);
              switchSubTab('shipments-track');
            }}
            onManageBookings={() => switchSubTab('shipments-manage')}
            showToast={showToast}
          />
        </motion.div>
      )}

      {/* Shared Modals */}
      <ShipmentModal
        modalState={modalState}
        liveShipment={
          modalState?.shipment
            ? shipments.find((s) => s.id === modalState.shipment.id) || modalState.shipment
            : null
        }
        copiedTrackId={copiedTrackId}
        onClose={() => setModalState(null)}
        onSave={handleSaveShipment}
        onCopyTrackId={handleCopyTrackNo}
        onPrintSheet={handlePrintTrackingSheet}
        onAdvanceStage={handleAdvanceMilestone}
        onQuickStatusChange={handleQuickStatusChange}
        onSwitchToEdit={() =>
          setModalState((prev) =>
            prev?.shipment
              ? {
                  mode: 'edit',
                  shipment: shipments.find((s) => s.id === prev.shipment.id) || prev.shipment,
                }
              : null
          )
        }
        onTrackLive={(shp) => {
          setModalState(null);
          setSelectedTrackId(shp.id);
          switchSubTab('shipments-track');
        }}
      />

      <DeleteShipmentConfirmModal
        shipment={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteShipment}
      />

      {/* Unified Frosted Bottom-Right Floating Toast */}
      <AdminFloatingToast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </motion.div>
  );
};
