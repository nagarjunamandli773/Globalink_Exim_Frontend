import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ship,
  Plane,
  TrainFront,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  BarChart2,
  Globe,
  ArrowRight,
  Check,
  RotateCcw,
  X,
  Anchor,
  Package,
} from 'lucide-react';
import oceanFreightImg from '../../../../Images/Ocean Freight.png';
import airFreightImg from '../../../../Images/Air freight.png';
import inlandFreightImg from '../../../../Images/Inland.png';
import {
  CustomDateRangePopover,
  MONTH_INDEX_BY_SHORT,
  MONTH_SHORT,
  formatShortDate,
  formatRangeShort,
  buildSmoothSpline,
} from './AdminDateRangePicker';
import { WorldBaseMapLayer } from './WorldShipmentRouteMap';
import {
  SCHEDULE_BASELINE,
  SHIPPING_SCHEDULES_SEED,
  SCHEDULE_STATUS_STYLES,
  resolvePortMeta,
} from './shipmentData';

const MODE_THUMB_IMG = {
  'Ocean Freight': oceanFreightImg,
  'Air Cargo': airFreightImg,
  'Inland Rail': inlandFreightImg,
};

const MODE_BANNER_POS = {
  'Ocean Freight': 'center 32%',
  'Air Cargo': 'center 22%',
  'Inland Rail': 'center 38%',
};

const MODE_ICON_LOOKUP = {
  'Ocean Freight': Ship,
  'Air Cargo': Plane,
  'Inland Rail': TrainFront,
};

const SCHED_KPI_CONFIG = {
  total: {
    gradient: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
    shadow: 'rgba(234, 88, 12, 0.26)',
    ring: 'rgba(255, 138, 61, 0.16)',
    accent: '#EA580C',
    accentDark: '#9A3412',
    hoverBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF9F2 100%)',
    activeBg: 'linear-gradient(180deg, #FFFBF6 0%, #FFF3E6 100%)',
    borderHover: '#FDBA74',
    softBg: '#FFF7ED',
    softBorder: '#FED7AA',
    Icon: Ship,
  },
  upcoming: {
    gradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 62%, #1D4ED8 100%)',
    shadow: 'rgba(37, 99, 235, 0.25)',
    ring: 'rgba(59, 130, 246, 0.16)',
    accent: '#2563EB',
    accentDark: '#1E3A8A',
    hoverBg: 'linear-gradient(180deg, #FFFFFF 0%, #F2F7FF 100%)',
    activeBg: 'linear-gradient(180deg, #F5F9FF 0%, #E6F0FF 100%)',
    borderHover: '#93C5FD',
    softBg: '#EFF6FF',
    softBorder: '#BFDBFE',
    Icon: Calendar,
  },
  ontime: {
    gradient: 'linear-gradient(135deg, #34D399 0%, #16A34A 62%, #15803D 100%)',
    shadow: 'rgba(22, 163, 74, 0.25)',
    ring: 'rgba(34, 197, 94, 0.16)',
    accent: '#16A34A',
    accentDark: '#14532D',
    hoverBg: 'linear-gradient(180deg, #FFFFFF 0%, #F2FDF7 100%)',
    activeBg: 'linear-gradient(180deg, #F4FEF8 0%, #E7FCEE 100%)',
    borderHover: '#86EFAC',
    softBg: '#ECFDF5',
    softBorder: '#BBF7D0',
    Icon: CheckCircle2,
  },
  delayed: {
    gradient: 'linear-gradient(135deg, #FB7185 0%, #DC2626 62%, #B91C1C 100%)',
    shadow: 'rgba(220, 38, 38, 0.25)',
    ring: 'rgba(239, 68, 68, 0.16)',
    accent: '#DC2626',
    accentDark: '#7F1D1D',
    hoverBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF5F5 100%)',
    activeBg: 'linear-gradient(180deg, #FFF7F7 0%, #FEE8E8 100%)',
    borderHover: '#FCA5A5',
    softBg: '#FEF2F2',
    softBorder: '#FECACA',
    Icon: Clock,
  },
};

function parseSchedDateToIso(str) {
  if (!str) return null;
  const trimmed = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (!match) return null;
  const mIdx = MONTH_INDEX_BY_SHORT[match[1].toLowerCase()];
  if (mIdx === undefined) return null;
  return `${match[3]}-${String(mIdx + 1).padStart(2, '0')}-${String(Number(match[2])).padStart(2, '0')}`;
}

function getScheduleCurve(originMeta, destMeta) {
  const dist = Math.hypot(destMeta.x - originMeta.x, destMeta.y - originMeta.y) || 1;
  const arch = Math.min(84, Math.max(26, dist * 0.23));
  const ctrl = {
    x: (originMeta.x + destMeta.x) / 2,
    y: Math.max(20, Math.min(originMeta.y, destMeta.y) - arch),
  };
  return {
    ctrl,
    path: `M ${originMeta.x} ${originMeta.y} Q ${ctrl.x} ${ctrl.y} ${destMeta.x} ${destMeta.y}`,
  };
}

const DATE_PRESETS = [
  { id: 'next-30', label: 'Next 30 Days', range: null },
  { id: 'oct-18-31', label: 'Oct 18 – Oct 31, 2025', range: { start: '2025-10-18', end: '2025-10-31' } },
  { id: 'oct-15-24', label: 'Oct 15 – Oct 24, 2025', range: { start: '2025-10-15', end: '2025-10-24' } },
  { id: 'all', label: 'All Dates', range: null },
];

const ANALYTICS_SERIES_BY_WINDOW = {
  '7D': [
    { day: 'Oct 22', onTime: 84.5, delayed: 15.5, sailings: 18, capAvg: 74, note: 'Typhoon buffer off Okinawa' },
    { day: 'Oct 23', onTime: 88.2, delayed: 11.8, sailings: 19, capAvg: 77, note: 'Normal berth throughput' },
    { day: 'Oct 24', onTime: 93.4, delayed: 6.6, sailings: 20, capAvg: 81, note: 'All trans-Pacific loops clear' },
    { day: 'Oct 25', onTime: 87.8, delayed: 12.2, sailings: 18, capAvg: 76, note: 'Rotterdam fog gate hold' },
    { day: 'Oct 26', onTime: 94.1, delayed: 5.9, sailings: 20, capAvg: 82, note: 'Peak container loading synced' },
    { day: 'Oct 27', onTime: 95.4, delayed: 4.6, sailings: 21, capAvg: 85, note: 'Zero port congestion delays' },
    { day: 'Oct 28', onTime: 96.2, delayed: 3.8, sailings: 22, capAvg: 88, note: 'Weekly peak reliability', isPeak: true },
  ],
  '14D': [
    { day: 'Oct 15', onTime: 81.4, delayed: 18.6, sailings: 15, capAvg: 70, note: 'Mid-month dry-dock stagger' },
    { day: 'Oct 17', onTime: 86.0, delayed: 14.0, sailings: 17, capAvg: 73, note: 'Recovered Suez transit window' },
    { day: 'Oct 19', onTime: 84.8, delayed: 15.2, sailings: 16, capAvg: 72, note: 'Dubai Customs audit queue' },
    { day: 'Oct 21', onTime: 89.5, delayed: 10.5, sailings: 18, capAvg: 76, note: 'Added extra feeder capacity' },
    { day: 'Oct 24', onTime: 93.4, delayed: 6.6, sailings: 20, capAvg: 81, note: 'All trans-Pacific loops clear' },
    { day: 'Oct 26', onTime: 94.8, delayed: 5.2, sailings: 21, capAvg: 84, note: 'High terminal crane efficiency' },
    { day: 'Oct 28', onTime: 96.2, delayed: 3.8, sailings: 22, capAvg: 88, note: '14-day peak on-time rate', isPeak: true },
  ],
  '30D': [
    { day: 'Sep 30', onTime: 82.0, delayed: 18.0, sailings: 14, capAvg: 68, note: 'Month-end rollover' },
    { day: 'Oct 05', onTime: 85.4, delayed: 14.6, sailings: 16, capAvg: 71, note: 'Steady Atlantic corridor' },
    { day: 'Oct 10', onTime: 89.2, delayed: 10.8, sailings: 17, capAvg: 75, note: 'Busan feeder turnarounds fast' },
    { day: 'Oct 15', onTime: 86.5, delayed: 13.5, sailings: 18, capAvg: 74, note: 'North Sea wind slow-down' },
    { day: 'Oct 20', onTime: 91.8, delayed: 8.2, sailings: 19, capAvg: 79, note: 'Priority berthing activated' },
    { day: 'Oct 24', onTime: 94.4, delayed: 5.6, sailings: 21, capAvg: 83, note: 'All mainliners on schedule' },
    { day: 'Oct 28', onTime: 96.2, delayed: 3.8, sailings: 22, capAvg: 88, note: 'Monthly high reliability', isPeak: true },
  ],
};

const ScheduleKpiCard = ({ card, isSelected, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const variantCfg = SCHED_KPI_CONFIG[card.variant] || SCHED_KPI_CONFIG.total;
  const cfg = { ...SCHED_KPI_CONFIG.total, Icon: variantCfg.Icon };
  const IconComp = cfg.Icon;
  const clampedPct = Math.max(6, Math.min(100, Number(card.sharePct) || 0));

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2.5 }}
      whileTap={{ scale: 0.99 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${card.value}, ${card.subtitle}.`}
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
          ? `0 10px 26px ${cfg.shadow}, inset 0 1px 0 #FFFFFF`
          : hovered
            ? `0 14px 28px ${cfg.shadow.replace('0.26', '0.12').replace('0.25', '0.12')}, inset 0 1px 0 #FFFFFF`
            : '0 4px 16px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
        transition: 'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Round Layered Jewel Medallion */}
      <div
        style={{
          position: 'relative',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
          boxShadow:
            hovered || isSelected
              ? 'inset 0 2px 3px rgba(255, 255, 255, 0.48), 0 0 0 5px rgba(255, 138, 61, 0.16), 0 8px 18px rgba(234, 88, 12, 0.26)'
              : 'inset 0 2px 3px rgba(255, 255, 255, 0.42), 0 0 0 3px rgba(255, 138, 61, 0.16), 0 5px 12px rgba(234, 88, 12, 0.26)',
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
          size={21}
          color="#FFFFFF"
          strokeWidth={2.25}
          style={{ position: 'relative', zIndex: 1 }}
        />
      </div>

      {/* Balanced Executive Copy + Micro-Bar */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: hovered || isSelected ? cfg.accentDark : '#475569',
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
              color: isSelected ? '#FFFFFF' : hovered ? cfg.accent : '#64748B',
              backgroundColor: isSelected ? cfg.accent : hovered ? cfg.softBg : '#F8FAFC',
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
            }}
          >
            {isSelected ? 'Filtering' : card.actionHint}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
          <motion.span
            key={card.value}
            initial={{ y: 3, opacity: 0.65 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.22 }}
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
            }}
          >
            {card.subtitle}
          </span>
          <span
            aria-hidden="true"
            style={{
              flex: 1,
              minWidth: '30px',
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
                transition: 'width 0.28s ease',
              }}
            />
          </span>
        </div>
      </div>
    </motion.button>
  );
};

/**
 * Interactive tactile analytics filter card inside Schedule Analytics.
 * Reuses SCHED_KPI_CONFIG tokens for consistent round specular jewel finish & hover physics.
 */
const ScheduleMiniAnalyticsCard = ({ stat, isActive, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const cfg = SCHED_KPI_CONFIG[stat.variant] || SCHED_KPI_CONFIG.total;
  const IconComp = cfg.Icon;

  return (
    <motion.button
      type="button"
      aria-pressed={isActive}
      aria-label={`${stat.label}: ${stat.val} (${stat.trend}). ${stat.metaSub}. Click to filter schedule view.`}
      title={stat.tooltip}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2.5 }}
      whileTap={{ scale: 0.98 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '8px 9px',
        borderRadius: '12px',
        border: isActive
          ? `1.5px solid ${cfg.accent}`
          : hovered
            ? `1.5px solid ${cfg.borderHover}`
            : '1px solid #E2E8F0',
        background: isActive
          ? cfg.activeBg
          : hovered
            ? cfg.hoverBg
            : 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%)',
        boxShadow: isActive
          ? `0 8px 20px ${cfg.shadow.replace('0.26', '0.18').replace('0.25', '0.18')}, inset 0 1px 0 #FFFFFF`
          : hovered
            ? `0 10px 22px ${cfg.shadow.replace('0.26', '0.11').replace('0.25', '0.11')}, inset 0 1px 0 #FFFFFF`
            : '0 2px 8px rgba(15, 23, 42, 0.03), inset 0 1px 0 #FFFFFF',
        textAlign: 'left',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        transition: 'border-color 0.16s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Subtle Ambient Watermark Icon */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '-4px',
          bottom: '-6px',
          opacity: isActive ? 0.09 : hovered ? 0.07 : 0.03,
          transform: hovered || isActive ? 'scale(1.06) rotate(-6deg)' : 'scale(1)',
          transition: 'opacity 0.2s ease, transform 0.2s ease',
          pointerEvents: 'none',
        }}
      >
        <IconComp size={36} color={cfg.accent} />
      </span>

      {/* Header Row: Title + Interactive Status Chip */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '3px', position: 'relative', zIndex: 1 }}>
        <span
          style={{
            fontSize: '10px',
            fontWeight: isActive || hovered ? '700' : '600',
            color: isActive ? cfg.accentDark : '#475569',
            letterSpacing: '-0.015em',
            whiteSpace: 'nowrap',
          }}
        >
          {stat.label}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2.5px',
            fontSize: '8.5px',
            fontWeight: '700',
            color: isActive ? '#FFFFFF' : hovered ? cfg.accent : '#64748B',
            backgroundColor: isActive ? cfg.accent : hovered ? cfg.softBg : '#FFFFFF',
            border: isActive
              ? `1px solid ${cfg.accent}`
              : `1px solid ${hovered ? cfg.softBorder : '#E2E8F0'}`,
            borderRadius: '9999px',
            padding: '1px 5px',
            flexShrink: 0,
            transition: 'all 0.16s ease',
          }}
        >
          {isActive && (
            <span
              aria-hidden="true"
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
              }}
            />
          )}
          <span>{isActive ? 'Active' : hovered ? stat.hoverHint : stat.hint}</span>
        </span>
      </div>

      {/* Hero Row: Round Specular Jewel Medallion + Tabular Number + Delta Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', position: 'relative', zIndex: 1 }}>
        <span
          style={{
            position: 'relative',
            overflow: 'hidden',
            width: '25px',
            height: '25px',
            borderRadius: '50%',
            background: cfg.gradient,
            boxShadow:
              hovered || isActive
                ? `inset 0 1.5px 2px rgba(255,255,255,0.48), 0 0 0 3px ${cfg.ring}, 0 4px 10px ${cfg.shadow}`
                : `inset 0 1.5px 2px rgba(255,255,255,0.4), 0 2px 6px ${cfg.shadow.replace('0.26', '0.18').replace('0.25', '0.18')}`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transform: hovered || isActive ? 'scale(1.07)' : 'scale(1)',
            transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          }}
        >
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ x: '-130%', opacity: 0 }}
                animate={{ x: '160%', opacity: [0, 0.65, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '70%',
                  background:
                    'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.72) 50%, transparent 80%)',
                  pointerEvents: 'none',
                }}
              />
            )}
          </AnimatePresence>
          <IconComp size={12} color="#FFFFFF" />
        </span>

        <span style={{ fontSize: '16.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>
          {stat.val}
        </span>

        <span
          style={{
            fontSize: '8.5px',
            fontWeight: '700',
            color: stat.trendColor,
            backgroundColor: stat.trendBg,
            borderRadius: '9999px',
            padding: '1px 4px',
            whiteSpace: 'nowrap',
            marginLeft: 'auto',
          }}
        >
          {stat.trend}
        </span>
      </div>

      {/* Footer Row: Progress Bar + Live Share / Row Context */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative', zIndex: 1 }}>
        <div style={{ height: '4px', borderRadius: '9999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${stat.share}%`,
              background: cfg.gradient,
              borderRadius: '9999px',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', fontSize: '9px', fontWeight: '600', color: '#64748B', whiteSpace: 'nowrap' }}>
          <span>{stat.metaSub}</span>
          <span style={{ color: isActive || hovered ? cfg.accent : '#94A3B8', fontWeight: '700' }}>
            {stat.rowLabel}
          </span>
        </div>
      </div>
    </motion.button>
  );
};

/**
 * Shared Origin / Destination port dropdown filter with inline custom "Other" port search.
 */
const SchedulePortFilterDropdown = ({
  menuKey,
  label,
  triggerAriaLabel,
  listboxAriaLabel,
  searchPlaceholder,
  customHeading,
  customPlaceholder,
  customAriaLabel,
  value,
  options,
  isOpen,
  onToggle,
  portQuery,
  onPortQueryChange,
  isCustomMode,
  onEnterCustomMode,
  onExitCustomMode,
  customValue,
  onCustomValueChange,
  onSelect,
}) => {
  const customInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const isActive = value !== 'All Ports';
  const isCustomSelected = isActive && !options.includes(value);
  const qLower = portQuery.trim().toLowerCase();
  const matchingPorts = options.filter((p) => !qLower || p.toLowerCase().includes(qLower));
  const customQ = customValue.trim().toLowerCase();
  const quickHints = customQ
    ? options.filter((p) => p.toLowerCase().includes(customQ)).slice(0, 3)
    : [];

  useEffect(() => {
    if (!isOpen) return;
    if (isCustomMode) {
      requestAnimationFrame(() => customInputRef.current?.focus());
    } else {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [isOpen, isCustomMode]);

  const handleSubmitCustom = (e) => {
    e?.preventDefault?.();
    const cleaned = customValue.trim();
    if (!cleaned) return;
    onSelect(cleaned);
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-label={triggerAriaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="kpl-sched-trigger"
        style={{
          minWidth: '132px',
          maxWidth: '188px',
          borderColor: isOpen || isActive ? '#FDBA74' : '#E2E8F0',
          backgroundColor: isActive ? '#FFF7ED' : '#F8FAFC',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', textAlign: 'left', minWidth: 0, overflow: 'hidden' }}>
          <MapPin size={14} color={isActive ? '#EA580C' : '#475569'} style={{ flexShrink: 0 }} />
          <span style={{ minWidth: 0, overflow: 'hidden' }}>
            <span style={{ display: 'block', fontSize: '9.5px', fontWeight: '600', color: '#64748B', lineHeight: 1.1 }}>
              {label}
            </span>
            <span
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: isActive ? '#C2410C' : '#0F172A',
                lineHeight: 1.25,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {value}
            </span>
          </span>
        </span>
        <ChevronDown size={13} color="#64748B" style={{ flexShrink: 0 }} />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={listboxAriaLabel}
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            width: '240px',
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
            padding: '7px',
            zIndex: 80,
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
          }}
        >
          {!isCustomMode ? (
            <>
              <input
                ref={searchInputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={portQuery}
                onChange={(e) => onPortQueryChange(e.target.value)}
                style={{
                  height: '30px',
                  borderRadius: '7px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  padding: '0 8px',
                  fontSize: '12px',
                  outline: 'none',
                }}
              />
              <div
                className="kpl-sched-scroll"
                style={{ maxHeight: '192px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}
              >
                {['All Ports', ...(isCustomSelected && (!qLower || value.toLowerCase().includes(qLower)) ? [value] : []), ...matchingPorts].map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="option"
                    aria-selected={value === p}
                    onClick={() => onSelect(p)}
                    style={{
                      width: '100%',
                      padding: '6px 9px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: value === p ? '#FFF7ED' : 'transparent',
                      color: value === p ? '#C2410C' : '#0F172A',
                      fontSize: '12px',
                      fontWeight: value === p ? '700' : '500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p}</span>
                    {value === p && <Check size={13} color="#EA580C" style={{ flexShrink: 0 }} />}
                  </button>
                ))}
              </div>
              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '4px', marginTop: '1px' }}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCustomSelected}
                  onClick={() => onEnterCustomMode(menuKey)}
                  style={{
                    width: '100%',
                    padding: '6px 9px',
                    borderRadius: '7px',
                    border: 'none',
                    backgroundColor: isCustomSelected ? '#FFF7ED' : '#F8FAFC',
                    color: '#0F172A',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Search size={12.5} color="#EA580C" />
                    <span>Other</span>
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      color: '#C2410C',
                      backgroundColor: '#FFF7ED',
                      border: '1px solid #FED7AA',
                      borderRadius: '9999px',
                      padding: '1px 6px',
                    }}
                  >
                    Port search
                  </span>
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmitCustom} style={{ display: 'flex', flexDirection: 'column', gap: '7px', padding: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#0F172A' }}>
                  {customHeading}
                </span>
                <button
                  type="button"
                  onClick={onExitCustomMode}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '11px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    padding: '1px 4px',
                  }}
                >
                  <ChevronLeft size={12} /> Back
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  ref={customInputRef}
                  type="text"
                  aria-label={customAriaLabel}
                  placeholder={customPlaceholder}
                  value={customValue}
                  onChange={(e) => onCustomValueChange(e.target.value)}
                  style={{
                    width: '100%',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1.5px solid #FDBA74',
                    backgroundColor: '#FFFFFF',
                    padding: customValue ? '0 26px 0 9px' : '0 9px',
                    fontSize: '12px',
                    color: '#0F172A',
                    outline: 'none',
                    boxShadow: '0 0 0 2px rgba(249, 115, 22, 0.12)',
                  }}
                />
                {customValue && (
                  <button
                    type="button"
                    aria-label="Clear custom port"
                    onClick={() => {
                      onCustomValueChange('');
                      customInputRef.current?.focus();
                    }}
                    style={{
                      position: 'absolute',
                      right: '6px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      padding: '2px',
                      cursor: 'pointer',
                      color: '#94A3B8',
                      display: 'inline-flex',
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              {quickHints.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {quickHints.map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      onClick={() => onSelect(hint)}
                      style={{
                        fontSize: '10.5px',
                        fontWeight: '600',
                        color: '#C2410C',
                        backgroundColor: '#FFF7ED',
                        border: '1px solid #FED7AA',
                        borderRadius: '9999px',
                        padding: '2px 7px',
                        cursor: 'pointer',
                      }}
                    >
                      {hint}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="submit"
                disabled={!customValue.trim()}
                style={{
                  height: '30px',
                  borderRadius: '8px',
                  border: 'none',
                  background: customValue.trim()
                    ? 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)'
                    : '#F1F5F9',
                  color: customValue.trim() ? '#FFFFFF' : '#94A3B8',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: customValue.trim() ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                }}
              >
                <Search size={12} /> Search Port
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

const SAILING_YEARS_GRID = [
  2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032,
];

/**
 * Compact 3-tab (Year / Month / Date) modal window matching reference Filter layout
 * styled cleanly with KPL website orange & light surfaces.
 */
const SailingCustomCalendarModal = ({
  initialYear,
  initialMonth,
  initialRange,
  schedules,
  onApply,
  onClear,
  onClose,
}) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayIso = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const [activeTab, setActiveTab] = useState('year'); // 'year' | 'month' | 'date'
  const [draftYear, setDraftYear] = useState(
    SAILING_YEARS_GRID.includes(initialYear) ? initialYear : currentYear
  );
  const [draftMonth, setDraftMonth] = useState(
    typeof initialMonth === 'number' ? initialMonth : currentMonth
  );
  const [draftStart, setDraftStart] = useState(initialRange?.start || '');
  const [draftEnd, setDraftEnd] = useState(initialRange?.end || '');
  const [pickingEnd, setPickingEnd] = useState(false);
  const [hoverIso, setHoverIso] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const scheduleCounts = useMemo(() => {
    const byYear = {};
    const byMonthByYear = {};
    const byDayInDraft = {};

    schedules.forEach((s) => {
      const iso = parseSchedDateToIso(s.etd);
      if (!iso) return;
      const y = Number(iso.slice(0, 4));
      const m = Number(iso.slice(5, 7)) - 1;
      byYear[y] = (byYear[y] || 0) + 1;
      byMonthByYear[`${y}-${m}`] = (byMonthByYear[`${y}-${m}`] || 0) + 1;
    });

    // Ensure current operational year & month also reflect active recurring schedule count
    if (!byYear[currentYear] && schedules.length > 0) {
      byYear[currentYear] = schedules.length;
      byMonthByYear[`${currentYear}-${currentMonth}`] = schedules.length;
    }

    const daysInDraft = new Date(draftYear, draftMonth + 1, 0).getDate();
    const draftPrefix = `${draftYear}-${String(draftMonth + 1).padStart(2, '0')}`;
    const hasExactDraft = schedules.some((s) =>
      (parseSchedDateToIso(s.etd) || '').startsWith(draftPrefix)
    );
    schedules.forEach((s) => {
      const iso = parseSchedDateToIso(s.etd);
      if (!iso) return;
      if (hasExactDraft) {
        if (iso.startsWith(draftPrefix)) {
          byDayInDraft[iso] = (byDayInDraft[iso] || 0) + 1;
        }
      } else {
        const d = Math.min(daysInDraft, Math.max(1, Number(iso.slice(8, 10)) || 1));
        const keyIso = `${draftPrefix}-${String(d).padStart(2, '0')}`;
        byDayInDraft[keyIso] = (byDayInDraft[keyIso] || 0) + 1;
      }
    });

    return { byYear, byMonthByYear, byDayInDraft };
  }, [schedules, currentYear, currentMonth, draftYear, draftMonth]);

  const monthCells = useMemo(() => {
    const firstWeekday = new Date(draftYear, draftMonth, 1).getDay();
    const daysInMonth = new Date(draftYear, draftMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${draftYear}-${String(draftMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    while (cells.length < 42) cells.push(null);
    return cells;
  }, [draftYear, draftMonth]);

  const effectiveEnd = pickingEnd && hoverIso ? hoverIso : draftEnd || draftStart;
  const visualStart =
    draftStart && effectiveEnd
      ? draftStart <= effectiveEnd
        ? draftStart
        : effectiveEnd
      : draftStart;
  const visualEnd =
    draftStart && effectiveEnd
      ? draftStart <= effectiveEnd
        ? effectiveEnd
        : draftStart
      : draftStart;

  const handleDaySelect = (iso) => {
    if (!pickingEnd) {
      setDraftStart(iso);
      setDraftEnd(iso);
      setPickingEnd(true);
      setHoverIso(iso);
    } else {
      const nextStart = iso < draftStart ? iso : draftStart;
      const nextEnd = iso < draftStart ? draftStart : iso;
      setDraftStart(nextStart);
      setDraftEnd(nextEnd);
      setPickingEnd(false);
      setHoverIso(null);
    }
  };

  const handleApplySelection = () => {
    let range = null;
    if (draftStart) {
      const s = visualStart || draftStart;
      const e = visualEnd || visualStart || draftStart;
      const prefix = `${draftYear}-${String(draftMonth + 1).padStart(2, '0')}`;
      const lastDay = String(new Date(draftYear, draftMonth + 1, 0).getDate()).padStart(2, '0');
      const isFullDraftMonth = s === `${prefix}-01` && e === `${prefix}-${lastDay}`;
      if (!isFullDraftMonth) {
        range = { start: s, end: e };
      }
    }
    onApply({
      year: draftYear,
      month: draftMonth,
      range,
    });
  };

  const handleManualRangeInput = (bound, value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const yr = Number(value.slice(0, 4));
    const mo = Number(value.slice(5, 7)) - 1;
    setDraftYear(yr);
    setDraftMonth(mo);
    if (bound === 'start') {
      const nextEnd = draftEnd && draftEnd >= value ? draftEnd : value;
      setDraftStart(value);
      setDraftEnd(nextEnd);
    } else {
      const nextStart = draftStart && draftStart <= value ? draftStart : value;
      setDraftStart(nextStart);
      setDraftEnd(value);
    }
    setPickingEnd(false);
    setHoverIso(null);
  };

  return (
    <div
      data-kpl-custom-cal-backdrop="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1400,
        backgroundColor: 'rgba(15, 23, 42, 0.46)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Custom Sailing Calendar"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 6 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        style={{
          width: '396px',
          maxWidth: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #FED7AA',
          boxShadow: '0 24px 56px rgba(15, 23, 42, 0.24), 0 4px 16px rgba(234, 88, 12, 0.12)',
          overflow: 'hidden',
        }}
      >
        {/* Clean Header */}
        <div
          style={{
            padding: '16px 18px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 3px 9px rgba(234, 88, 12, 0.24)',
              }}
            >
              <Calendar size={14.5} strokeWidth={2.2} />
            </div>
            <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
              Custom Calendar
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* 3-Tab Switcher (Year | Month | Date) */}
        <div
          role="tablist"
          aria-label="Custom Calendar Modes"
          style={{
            margin: '0 18px 12px',
            padding: '4px',
            borderRadius: '11px',
            backgroundColor: '#F1F5F9',
            border: '1px solid #E2E8F0',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '4px',
          }}
        >
          {[
            { id: 'year', label: 'Year' },
            { id: 'month', label: 'Month' },
            { id: 'date', label: 'Date' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  height: '32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isActive
                    ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)'
                    : 'transparent',
                  color: isActive ? '#FFFFFF' : '#475569',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: isActive ? '0 3px 8px rgba(234, 88, 12, 0.24)' : 'none',
                  transition: 'all 0.14s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Recessed Interactive Picker Body (fixed height eliminates modal jump across tabs & months) */}
        <div
          style={{
            margin: '0 18px 15px',
            padding: '13px',
            borderRadius: '12px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            height: '298px',
            minHeight: '298px',
            maxHeight: '298px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          {activeTab === 'year' && (
            <div
              data-cal-tab-panel="year"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '11px',
                  fontWeight: '700',
                  letterSpacing: '0.07em',
                  color: '#64748B',
                  textTransform: 'uppercase',
                  marginBottom: '14px',
                }}
              >
                SELECT YEAR
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: '10px',
                }}
              >
                {SAILING_YEARS_GRID.map((yr) => {
                  const isSel = draftYear === yr;
                  const count = scheduleCounts.byYear[yr] || 0;
                  return (
                    <button
                      key={yr}
                      type="button"
                      data-cal-year={yr}
                      aria-pressed={isSel}
                      onClick={() => {
                        setDraftYear(yr);
                        setDraftStart('');
                        setDraftEnd('');
                        setPickingEnd(false);
                      }}
                      style={{
                        position: 'relative',
                        height: '44px',
                        borderRadius: '9px',
                        border: isSel ? '1px solid #EA580C' : '1px solid #E2E8F0',
                        backgroundColor: isSel ? '#FFF7ED' : '#FFFFFF',
                        color: isSel ? '#C2410C' : '#334155',
                        fontSize: '13px',
                        fontWeight: isSel ? '800' : '600',
                        cursor: 'pointer',
                        boxShadow: isSel
                          ? 'inset 0 0 0 1px #EA580C, 0 3px 10px rgba(234, 88, 12, 0.14)'
                          : '0 1px 2px rgba(15, 23, 42, 0.03)',
                        transition: 'background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease',
                      }}
                    >
                      {yr}
                      {count > 0 && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            minWidth: '18px',
                            height: '18px',
                            borderRadius: '9999px',
                            backgroundColor: '#EA580C',
                            color: '#FFFFFF',
                            fontSize: '9.5px',
                            fontWeight: '800',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 4px',
                            border: '2px solid #FFFFFF',
                            boxShadow: '0 2px 5px rgba(234, 88, 12, 0.28)',
                          }}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'month' && (
            <div
              data-cal-tab-panel="month"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '11px',
                  fontWeight: '700',
                  letterSpacing: '0.07em',
                  color: '#64748B',
                  textTransform: 'uppercase',
                  marginBottom: '14px',
                }}
              >
                SELECT MONTH ({draftYear})
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: '10px',
                }}
              >
                {MONTH_SHORT.map((mLabel, mIdx) => {
                  const isSel = draftMonth === mIdx;
                  const mCount = scheduleCounts.byMonthByYear[`${draftYear}-${mIdx}`] || 0;
                  return (
                    <button
                      key={mLabel}
                      type="button"
                      data-cal-month={mIdx}
                      aria-pressed={isSel}
                      onClick={() => {
                        setDraftMonth(mIdx);
                        setDraftStart('');
                        setDraftEnd('');
                        setPickingEnd(false);
                      }}
                      style={{
                        position: 'relative',
                        height: '44px',
                        borderRadius: '9px',
                        border: isSel ? '1px solid #EA580C' : '1px solid #E2E8F0',
                        backgroundColor: isSel ? '#FFF7ED' : '#FFFFFF',
                        color: isSel ? '#C2410C' : '#334155',
                        fontSize: '13px',
                        fontWeight: isSel ? '800' : '600',
                        cursor: 'pointer',
                        boxShadow: isSel
                          ? 'inset 0 0 0 1px #EA580C, 0 3px 10px rgba(234, 88, 12, 0.14)'
                          : '0 1px 2px rgba(15, 23, 42, 0.03)',
                        transition: 'background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease',
                      }}
                    >
                      {mLabel}
                      {mCount > 0 && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            minWidth: '18px',
                            height: '18px',
                            borderRadius: '9999px',
                            backgroundColor: '#EA580C',
                            color: '#FFFFFF',
                            fontSize: '9.5px',
                            fontWeight: '800',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 4px',
                            border: '2px solid #FFFFFF',
                          }}
                        >
                          {mCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'date' && (
            <div data-cal-tab-panel="date" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  marginBottom: '8px',
                  height: '22px',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    color: '#64748B',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {MONTH_SHORT[draftMonth]} {draftYear} · Start – End
                </span>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '700',
                    color: visualStart ? '#C2410C' : '#64748B',
                    backgroundColor: visualStart ? '#FFF7ED' : '#FFFFFF',
                    border: visualStart ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                    borderRadius: '9999px',
                    padding: '1.5px 8px',
                    minWidth: '102px',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                  }}
                >
                  {visualStart
                    ? visualStart === visualEnd
                      ? formatShortDate(visualStart, true)
                      : `${formatShortDate(visualStart)} – ${formatShortDate(visualEnd)}`
                    : 'All month days'}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '6px',
                  marginBottom: '8px',
                  flexShrink: 0,
                }}
              >
                <input
                  type="date"
                  aria-label="Start date"
                  value={visualStart || ''}
                  min="2021-01-01"
                  max="2032-12-31"
                  onChange={(e) => handleManualRangeInput('start', e.target.value)}
                  style={{
                    height: '28px',
                    borderRadius: '7px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '0 7px',
                    outline: 'none',
                  }}
                />
                <input
                  type="date"
                  aria-label="End date"
                  value={visualEnd || ''}
                  min="2021-01-01"
                  max="2032-12-31"
                  onChange={(e) => handleManualRangeInput('end', e.target.value)}
                  style={{
                    height: '28px',
                    borderRadius: '7px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '0 7px',
                    outline: 'none',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                  marginBottom: '3px',
                  flexShrink: 0,
                }}
              >
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
                  <div
                    key={w}
                    style={{
                      textAlign: 'center',
                      fontSize: '10px',
                      fontWeight: '700',
                      color: '#94A3B8',
                    }}
                  >
                    {w}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                  gridTemplateRows: 'repeat(6, 28px)',
                  rowGap: '3px',
                  columnGap: '2px',
                  flexShrink: 0,
                }}
              >
                {monthCells.map((cell, idx) => {
                  if (!cell) return <div key={`blank-${idx}`} style={{ height: '28px' }} />;
                  const isStart = visualStart && cell.iso === visualStart;
                  const isEnd = visualEnd && cell.iso === visualEnd;
                  const isInRange =
                    visualStart && visualEnd && cell.iso >= visualStart && cell.iso <= visualEnd;
                  const hasSailings = (scheduleCounts.byDayInDraft[cell.iso] || 0) > 0;
                  const isToday = cell.iso === todayIso;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      data-cal-date={cell.iso}
                      aria-pressed={Boolean(isStart || isEnd)}
                      onMouseEnter={() => {
                        if (pickingEnd) setHoverIso(cell.iso);
                      }}
                      onClick={() => handleDaySelect(cell.iso)}
                      style={{
                        position: 'relative',
                        height: '28px',
                        borderRadius:
                          isStart || isEnd
                            ? '7px'
                            : isInRange
                              ? '4px'
                              : '7px',
                        border:
                          isToday && !isStart && !isEnd
                            ? '1px solid #FDBA74'
                            : '1px solid transparent',
                        background:
                          isStart || isEnd
                            ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)'
                            : isInRange
                              ? '#FFEDD5'
                              : '#FFFFFF',
                        color:
                          isStart || isEnd
                            ? '#FFFFFF'
                            : isInRange
                              ? '#9A3412'
                              : '#1E293B',
                        fontSize: '11.5px',
                        fontWeight: isStart || isEnd || hasSailings ? '700' : '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {cell.day}
                      {hasSailings && !isStart && !isEnd && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '2px',
                            width: '4px',
                            height: '4px',
                            borderRadius: '50%',
                            backgroundColor: '#EA580C',
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Footer (Clear / Apply matching Img 2) */}
        <div
          style={{
            padding: '0 18px 16px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              onClear?.();
            }}
            style={{
              height: '38px',
              borderRadius: '10px',
              border: '1px solid #FCA5A5',
              backgroundColor: '#FFF5F5',
              color: '#DC2626',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleApplySelection}
            style={{
              height: '38px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: '700',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
              cursor: 'pointer',
            }}
          >
            Apply
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export const AdminShippingSchedulesView = ({
  schedules,
  onBookSchedule,
  onStatusChange,
  onExportCsv,
  showToast,
}) => {
  // Filter Strip State
  const [fromPort, setFromPort] = useState('All Ports');
  const [toPort, setToPort] = useState('All Ports');
  const [dateFilterId, setDateFilterId] = useState('next-30');
  const [customRange, setCustomRange] = useState(null);
  const [vesselFilter, setVesselFilter] = useState('All Vessels');
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown popovers state
  const [openFilterMenu, setOpenFilterMenu] = useState(null); // 'from' | 'to' | 'date' | 'vessel' | null
  const [portQuery, setPortQuery] = useState('');
  const [customPortMode, setCustomPortMode] = useState(null); // 'from' | 'to' | null
  const [customPortInput, setCustomPortInput] = useState('');
  const [calendarAnchor, setCalendarAnchor] = useState(null);
  const [actionMenuState, setActionMenuState] = useState(null); // { sch, top, left }

  // Table / Tab / Calendar state
  const [scheduleTab, setScheduleTab] = useState('upcoming'); // 'upcoming' | 'past' | 'all'
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'calendar'
  const [sailingCalYear, setSailingCalYear] = useState(() => new Date().getFullYear());
  const [sailingCalMonth, setSailingCalMonth] = useState(() => new Date().getMonth());
  const [sailingCalCustomRange, setSailingCalCustomRange] = useState(null); // { start, end } | null
  const [sailingCalPopupAnchor, setSailingCalPopupAnchor] = useState(null);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [focusedScheduleId, setFocusedScheduleId] = useState(
    () => schedules[0]?.id || 'sch-1'
  );
  const [hoveredCalScheduleId, setHoveredCalScheduleId] = useState(null);
  const [calendarSelectionLocked, setCalendarSelectionLocked] = useState(false);
  const [hoveredChipHintId, setHoveredChipHintId] = useState(null);
  const [calendarPinnedTableId, setCalendarPinnedTableId] = useState(null);

  // Analytics interactive states (no card pre-selected until user clicks)
  const [activeTopKpiId, setActiveTopKpiId] = useState(null);
  const [activeAnalyticsCard, setActiveAnalyticsCard] = useState(null);
  const [analyticsWindow, setAnalyticsWindow] = useState('7D');
  const [analyticsMetricMode, setAnalyticsMetricMode] = useState('rate'); // 'rate' | 'volume'
  const [showOnTimeLine, setShowOnTimeLine] = useState(true);
  const [showDelayedLine, setShowDelayedLine] = useState(true);
  const [hoveredPointIdx, setHoveredPointIdx] = useState(null);
  const [pinnedPointIdx, setPinnedPointIdx] = useState(null);

  const filterBarRef = useRef(null);
  const dateBtnRef = useRef(null);
  const sailingCustomCalBtnRef = useRef(null);
  const directorySectionRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target)) {
        setOpenFilterMenu(null);
        setCustomPortMode(null);
      }
      if (!e.target.closest?.('[data-kpl-sched-action-menu="true"]')) {
        setActionMenuState(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenFilterMenu(null);
        setCustomPortMode(null);
        setActionMenuState(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const uniqueOriginPorts = useMemo(
    () =>
      Array.from(new Set(schedules.map((s) => s.origin).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [schedules]
  );
  const uniqueDestPorts = useMemo(
    () =>
      Array.from(new Set(schedules.map((s) => s.destination).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [schedules]
  );
  const uniqueVessels = useMemo(
    () =>
      Array.from(new Set(schedules.map((s) => s.vessel).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [schedules]
  );

  // Live metrics synchronized cleanly with baseline & schedule state
  const liveSchedMetrics = useMemo(() => {
    const seedDelayed = SHIPPING_SCHEDULES_SEED.filter((s) => s.status === 'Delayed').length;
    const currDelayed = schedules.filter((s) => s.status === 'Delayed').length;
    const seedUpcoming = SHIPPING_SCHEDULES_SEED.filter((s) => s.bucket !== 'past').length;
    const currUpcoming = schedules.filter((s) => s.bucket !== 'past').length;
    const total = Math.max(0, SCHEDULE_BASELINE.totalSchedules + (schedules.length - SHIPPING_SCHEDULES_SEED.length));
    const upcoming = Math.max(0, SCHEDULE_BASELINE.upcomingDepartures + (currUpcoming - seedUpcoming));
    const delayed = Math.max(0, SCHEDULE_BASELINE.delayedSchedules + (currDelayed - seedDelayed));
    const onTimeRate = Math.max(
      70,
      Math.min(99.9, Number((SCHEDULE_BASELINE.onTimeRatePct - (currDelayed - seedDelayed) * 0.4).toFixed(1)))
    );
    return { total, upcoming, delayed, onTimeRate };
  }, [schedules]);

  const bucketCounts = useMemo(() => {
    const upcoming = schedules.filter((s) => s.bucket !== 'past').length;
    const past = schedules.filter((s) => s.bucket === 'past').length;
    const totalShownUpcoming = Math.max(upcoming, liveSchedMetrics.upcoming);
    return { upcoming, past, all: schedules.length, totalShownUpcoming };
  }, [schedules, liveSchedMetrics.upcoming]);

  const filteredSchedules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeDatePreset = DATE_PRESETS.find((d) => d.id === dateFilterId);
    const activeRange = customRange || activeDatePreset?.range || null;

    return schedules.filter((sch) => {
      if (scheduleTab === 'upcoming' && sch.bucket === 'past') return false;
      if (scheduleTab === 'past' && sch.bucket !== 'past') return false;
      if (statusFilter !== 'All Status' && sch.status !== statusFilter) return false;
      if (fromPort !== 'All Ports' && !(sch.origin || '').toLowerCase().includes(fromPort.trim().toLowerCase())) return false;
      if (toPort !== 'All Ports' && !(sch.destination || '').toLowerCase().includes(toPort.trim().toLowerCase())) return false;
      if (vesselFilter !== 'All Vessels' && sch.vessel !== vesselFilter) return false;
      if (activeRange?.start && activeRange?.end) {
        const etdIso = parseSchedDateToIso(sch.etd);
        if (etdIso && (etdIso < activeRange.start || etdIso > activeRange.end)) return false;
      }
      if (q) {
        const hay = `${sch.voyageNo} ${sch.vessel} ${sch.carrier} ${sch.origin} ${sch.destination} ${sch.mode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [schedules, scheduleTab, statusFilter, fromPort, toPort, vesselFilter, dateFilterId, customRange, searchQuery]);

  const tableSchedules = useMemo(
    () =>
      calendarPinnedTableId
        ? filteredSchedules.filter((s) => s.id === calendarPinnedTableId)
        : filteredSchedules,
    [filteredSchedules, calendarPinnedTableId]
  );

  const pinnedTableSchedule = calendarPinnedTableId ? tableSchedules[0] || null : null;
  const totalPages = Math.max(1, Math.ceil(tableSchedules.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = useMemo(
    () => tableSchedules.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage),
    [tableSchedules, safePage, rowsPerPage]
  );

  useEffect(() => {
    setCalendarPinnedTableId(null);
  }, [fromPort, toPort, vesselFilter, dateFilterId, customRange, statusFilter, searchQuery]);

  const activeSpotlightId =
    !calendarSelectionLocked && hoveredCalScheduleId ? hoveredCalScheduleId : focusedScheduleId;
  const focusedSchedule = useMemo(
    () =>
      schedules.find((s) => s.id === activeSpotlightId) ||
      filteredSchedules[0] ||
      schedules[0],
    [schedules, filteredSchedules, activeSpotlightId]
  );

  const hasActiveFilters =
    fromPort !== 'All Ports' ||
    toPort !== 'All Ports' ||
    vesselFilter !== 'All Vessels' ||
    dateFilterId !== 'next-30' ||
    Boolean(customRange) ||
    statusFilter !== 'All Status' ||
    searchQuery.trim() !== '';

  const clearScheduleFiltersState = (presetId = 'next-30') => {
    setFromPort('All Ports');
    setToPort('All Ports');
    setDateFilterId(presetId);
    setCustomRange(null);
    setVesselFilter('All Vessels');
    setStatusFilter('All Status');
    setSearchQuery('');
    setCurrentPage(1);
    setOpenFilterMenu(null);
    setCustomPortMode(null);
    setCustomPortInput('');
    setActiveTopKpiId(null);
    setActiveAnalyticsCard(null);
    setShowOnTimeLine(true);
    setShowDelayedLine(true);
    setCalendarPinnedTableId(null);
    setCalendarSelectionLocked(false);
    setHoveredCalScheduleId(null);
    setHoveredChipHintId(null);
    setSailingCalPopupAnchor(null);
  };

  const handleResetFilters = () => {
    clearScheduleFiltersState('next-30');
    showToast?.('Schedule filters reset');
  };

  const handleViewAllSchedules = () => {
    clearScheduleFiltersState('all');
    setViewMode('table');
    setScheduleTab('all');
    setRowsPerPage(14);
    const dirEl = directorySectionRef.current;
    if (dirEl) {
      dirEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const tblScroll = dirEl.querySelector('.kpl-sched-table-scroll');
      if (tblScroll) tblScroll.scrollTop = 0;
    }
    showToast?.(`Showing all ${schedules.length} schedules`);
  };

  const kpiCards = useMemo(
    () => [
      {
        id: 'sch-kpi-total',
        variant: 'total',
        title: 'Total Schedules',
        value: liveSchedMetrics.total.toLocaleString(),
        trend: '↑ 12.5%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: 'vs last month',
        sharePct: 100,
        actionHint: 'All',
        preset: 'all',
      },
      {
        id: 'sch-kpi-upcoming',
        variant: 'upcoming',
        title: 'Upcoming Departures',
        value: liveSchedMetrics.upcoming.toLocaleString(),
        trend: '↑ 8.3%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: 'Next 30 Days',
        sharePct: Math.round((liveSchedMetrics.upcoming / Math.max(liveSchedMetrics.total, 1)) * 100),
        actionHint: 'Upcoming',
        preset: 'upcoming',
      },
      {
        id: 'sch-kpi-ontime',
        variant: 'ontime',
        title: 'On-Time Rate',
        value: `${liveSchedMetrics.onTimeRate}%`,
        trend: '↑ 1.4%',
        trendColor: '#15803D',
        trendBg: '#ECFDF5',
        trendBorder: '#BBF7D0',
        subtitle: 'Target ≥ 95%',
        sharePct: liveSchedMetrics.onTimeRate,
        actionHint: 'Filter',
        preset: 'On Time',
      },
      {
        id: 'sch-kpi-delayed',
        variant: 'delayed',
        title: 'Delayed Schedules',
        value: liveSchedMetrics.delayed.toLocaleString(),
        trend: '↓ 2.1%',
        trendColor: '#DC2626',
        trendBg: '#FEF2F2',
        trendBorder: '#FECACA',
        subtitle: 'This Month',
        sharePct: Math.max(7, Math.round((liveSchedMetrics.delayed / Math.max(liveSchedMetrics.total, 1)) * 100)),
        actionHint: 'Review',
        preset: 'Delayed',
      },
    ],
    [liveSchedMetrics]
  );

  const openBookActionMenu = (e, sch) => {
    e.stopPropagation();
    if (actionMenuState?.sch?.id === sch.id) {
      setActionMenuState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const mw = 186;
    const mh = 176;
    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const left = Math.max(12, Math.min(rect.right - mw, vw - mw - 12));
    const top = rect.bottom + 6 + mh <= vh - 12 ? rect.bottom + 6 : Math.max(12, rect.top - mh - 6);
    setActionMenuState({ sch, top, left });
  };

  // Live Schedule Analytics mini metrics synced consistently with baseline
  const analyticsStats = useMemo(() => {
    const seedOnTime = SHIPPING_SCHEDULES_SEED.filter((s) => s.status === 'On Time').length;
    const seedDelayed = SHIPPING_SCHEDULES_SEED.filter((s) => s.status === 'Delayed').length;
    const currOnTime = schedules.filter((s) => s.status === 'On Time').length;
    const currDelayed = schedules.filter((s) => s.status === 'Delayed').length;
    const onTimeCount = Math.max(0, 122 + (currOnTime - seedOnTime));
    const delayedCount = Math.max(0, 6 + (currDelayed - seedDelayed));
    const totalCount = onTimeCount + delayedCount;
    const onTimeShare = totalCount ? Math.round((onTimeCount / totalCount) * 100) : 95;
    const delayedShare = totalCount ? Math.round((delayedCount / totalCount) * 100) : 5;
    return {
      totalCount,
      onTimeCount,
      delayedCount,
      onTimeShare,
      delayedShare,
      tableTotalCount: schedules.length,
      tableOnTimeCount: currOnTime,
      tableDelayedCount: currDelayed,
    };
  }, [schedules]);

  const activeAnalyticsSeries = ANALYTICS_SERIES_BY_WINDOW[analyticsWindow] || ANALYTICS_SERIES_BY_WINDOW['7D'];

  // Smooth SVG spline & gradient area polygons for Schedule Analytics chart
  const chartGeom = useMemo(() => {
    const padL = 14;
    const padR = 14;
    const width = 420;
    const topPad = 18;
    const bottomY = 108;
    const plotH = bottomY - topPad;
    const spanX = (width - padL - padR) / Math.max(1, activeAnalyticsSeries.length - 1);

    const onTimePts = activeAnalyticsSeries.map((d, i) => {
      const valY = analyticsMetricMode === 'volume'
        ? topPad + ((25 - d.sailings) / 25) * plotH
        : topPad + ((100 - d.onTime) / 100) * plotH;
      return {
        ...d,
        x: padL + i * spanX,
        y: Math.max(topPad, Math.min(bottomY, valY)),
      };
    });
    const delayedPts = activeAnalyticsSeries.map((d, i) => {
      const delayedVolume = Math.max(1, Math.round((d.delayed / 100) * d.sailings));
      const valY = analyticsMetricMode === 'volume'
        ? topPad + ((25 - delayedVolume) / 25) * plotH
        : topPad + ((100 - d.delayed) / 100) * plotH;
      return {
        ...d,
        delayedVolume,
        x: padL + i * spanX,
        y: Math.max(topPad, Math.min(bottomY, valY)),
      };
    });
    const onTimePath = buildSmoothSpline(onTimePts);
    const delayedPath = buildSmoothSpline(delayedPts);
    const firstX = onTimePts[0]?.x ?? padL;
    const lastX = onTimePts[onTimePts.length - 1]?.x ?? width - padR;

    return {
      width,
      height: 118,
      bottomY,
      onTimePts,
      delayedPts,
      onTimePath,
      delayedPath,
      onTimeArea: `${onTimePath} L ${lastX.toFixed(1)} ${bottomY} L ${firstX.toFixed(1)} ${bottomY} Z`,
      delayedArea: `${delayedPath} L ${lastX.toFixed(1)} ${bottomY} L ${firstX.toFixed(1)} ${bottomY} Z`,
      peakPt: onTimePts[onTimePts.length - 1],
      ticks: analyticsMetricMode === 'volume' ? ['25', '18', '12', '6', '0'] : ['100%', '75%', '50%', '25%', '0%'],
    };
  }, [activeAnalyticsSeries, analyticsMetricMode]);

  const activeFocusIdx = hoveredPointIdx ?? pinnedPointIdx ?? activeAnalyticsSeries.length - 1;
  const activeDaySnapshot =
    activeAnalyticsSeries[activeFocusIdx] || activeAnalyticsSeries[activeAnalyticsSeries.length - 1];

  // Dynamic interactive Sailing Calendar grid defaulting to current month & supporting Custom Calendar date spans
  const sailingCalendarMeta = useMemo(() => {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const daysInMonth = new Date(sailingCalYear, sailingCalMonth + 1, 0).getDate();
    const firstWeekday = new Date(sailingCalYear, sailingCalMonth, 1).getDay();
    const monthPrefix = `${sailingCalYear}-${String(sailingCalMonth + 1).padStart(2, '0')}`;
    const hasExactMonthEntries = filteredSchedules.some((s) =>
      (parseSchedDateToIso(s.etd) || '').startsWith(monthPrefix)
    );

    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      const rawItems = filteredSchedules
        .filter((s) => {
          const etdIso = parseSchedDateToIso(s.etd);
          if (!etdIso) return false;
          if (hasExactMonthEntries) return etdIso === iso;
          const projectedDay = Math.min(daysInMonth, Math.max(1, Number(etdIso.slice(8, 10)) || 1));
          return projectedDay === d;
        })
        .map((s) =>
          hasExactMonthEntries
            ? s
            : {
                ...s,
                etd: `${shortMonths[sailingCalMonth]} ${String(d).padStart(2, '0')}, ${sailingCalYear}`,
              }
        );

      const hasRange = Boolean(sailingCalCustomRange?.start && sailingCalCustomRange?.end);
      const isInRange = hasRange
        ? iso >= sailingCalCustomRange.start && iso <= sailingCalCustomRange.end
        : false;
      const isRangeStart = hasRange && iso === sailingCalCustomRange.start;
      const isRangeEnd = hasRange && iso === sailingCalCustomRange.end;
      const items = hasRange && !isInRange ? [] : rawItems;

      cells.push({
        day: d,
        iso,
        items,
        isToday: iso === todayIso,
        hasRange,
        isInRange,
        isRangeStart,
        isRangeEnd,
      });
    }
    const targetSlots = cells.length <= 35 ? 35 : 42;
    while (cells.length < targetSlots) cells.push(null);

    return {
      title: `${monthNames[sailingCalMonth]} ${sailingCalYear} Sailing Calendar`,
      isCurrentMonth:
        sailingCalYear === now.getFullYear() && sailingCalMonth === now.getMonth(),
      todayIso,
      cells,
    };
  }, [filteredSchedules, sailingCalYear, sailingCalMonth, sailingCalCustomRange]);

  const dateTriggerLabel = customRange
    ? formatRangeShort(customRange, '2025')
    : DATE_PRESETS.find((d) => d.id === dateFilterId)?.label || 'Next 30 Days';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <style>{`
        .kpl-sched-filter-bar {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 9px 13px;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
        }
        .kpl-sched-trigger {
          min-height: 40px;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          padding: 4px 11px;
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          cursor: pointer;
          transition: border-color 0.16s ease, background-color 0.16s ease;
        }
        .kpl-sched-trigger:hover {
          border-color: #CBD5E1;
          background: #FFFFFF;
        }
        .kpl-sched-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
        }
        .kpl-sched-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .kpl-sched-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 9999px;
        }
        .kpl-sched-table-scroll {
          height: 304px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-sched-table-scroll::-webkit-scrollbar {
          display: none;
        }
        .kpl-sched-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.92fr) minmax(305px, 1fr);
          gap: 15px;
          align-items: stretch;
        }
        @media (max-width: 1120px) {
          .kpl-sched-split-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ================================================================
          ROW 2: 4 SEMANTIC ROUND KPI CARDS
          ================================================================ */}
      <section aria-label="Shipping Schedules Metrics" className="kpl-admin-kpi-grid">
        {kpiCards.map((card) => {
          const isSelected = activeTopKpiId === card.id;
          return (
            <ScheduleKpiCard
              key={card.id}
              card={card}
              isSelected={isSelected}
              onSelect={(selected) => {
                const togglingOff = activeTopKpiId === selected.id;
                setActiveAnalyticsCard(null);
                setShowOnTimeLine(true);
                setShowDelayedLine(true);
                setCurrentPage(1);
                if (togglingOff) {
                  setActiveTopKpiId(null);
                  setScheduleTab('upcoming');
                  setStatusFilter('All Status');
                  showToast?.('Cleared KPI selection');
                  return;
                }
                setActiveTopKpiId(selected.id);
                if (selected.preset === 'all') {
                  setScheduleTab('all');
                  setStatusFilter('All Status');
                  showToast?.('Showing all schedules');
                } else if (selected.preset === 'upcoming') {
                  setScheduleTab('upcoming');
                  setStatusFilter('All Status');
                  showToast?.('Showing Upcoming Schedules');
                } else {
                  setStatusFilter(selected.preset);
                  showToast?.(`Filtered ${selected.preset} schedules`);
                }
              }}
            />
          );
        })}
      </section>

      {/* ================================================================
          ROW 3: UNIFIED MULTI-FILTER TOOLBAR (From / To / Date / Vessel / Search)
          ================================================================ */}
      <section
        ref={filterBarRef}
        aria-label="Schedule Filters"
        className="kpl-sched-filter-bar"
      >
        {/* From Port Dropdown */}
        <SchedulePortFilterDropdown
          menuKey="from"
          label="From Port"
          triggerAriaLabel="From Port Filter"
          listboxAriaLabel="From Port Options"
          searchPlaceholder="Search origin port..."
          customHeading="Enter Origin Port"
          customPlaceholder="Type origin port to search..."
          customAriaLabel="Enter custom From Port"
          value={fromPort}
          options={uniqueOriginPorts}
          isOpen={openFilterMenu === 'from'}
          onToggle={() => {
            setOpenFilterMenu((p) => (p === 'from' ? null : 'from'));
            setPortQuery('');
            setCustomPortMode(null);
          }}
          portQuery={portQuery}
          onPortQueryChange={setPortQuery}
          isCustomMode={customPortMode === 'from'}
          onEnterCustomMode={(key) => {
            setCustomPortMode(key);
            setCustomPortInput(
              fromPort !== 'All Ports' && !uniqueOriginPorts.includes(fromPort) ? fromPort : portQuery
            );
          }}
          onExitCustomMode={() => setCustomPortMode(null)}
          customValue={customPortInput}
          onCustomValueChange={setCustomPortInput}
          onSelect={(val) => {
            setFromPort(val);
            setCurrentPage(1);
            setCustomPortMode(null);
            setOpenFilterMenu(null);
          }}
        />

        {/* To Port Dropdown */}
        <SchedulePortFilterDropdown
          menuKey="to"
          label="To Port"
          triggerAriaLabel="To Port Filter"
          listboxAriaLabel="To Port Options"
          searchPlaceholder="Search destination port..."
          customHeading="Enter Destination Port"
          customPlaceholder="Type destination port to search..."
          customAriaLabel="Enter custom To Port"
          value={toPort}
          options={uniqueDestPorts}
          isOpen={openFilterMenu === 'to'}
          onToggle={() => {
            setOpenFilterMenu((p) => (p === 'to' ? null : 'to'));
            setPortQuery('');
            setCustomPortMode(null);
          }}
          portQuery={portQuery}
          onPortQueryChange={setPortQuery}
          isCustomMode={customPortMode === 'to'}
          onEnterCustomMode={(key) => {
            setCustomPortMode(key);
            setCustomPortInput(
              toPort !== 'All Ports' && !uniqueDestPorts.includes(toPort) ? toPort : portQuery
            );
          }}
          onExitCustomMode={() => setCustomPortMode(null)}
          customValue={customPortInput}
          onCustomValueChange={setCustomPortInput}
          onSelect={(val) => {
            setToPort(val);
            setCurrentPage(1);
            setCustomPortMode(null);
            setOpenFilterMenu(null);
          }}
        />

        {/* Date Range Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            ref={dateBtnRef}
            type="button"
            data-custom-cal-trigger="true"
            aria-label="Date Range Filter"
            aria-expanded={openFilterMenu === 'date'}
            onClick={() => setOpenFilterMenu((p) => (p === 'date' ? null : 'date'))}
            className="kpl-sched-trigger"
            style={{
              minWidth: '146px',
              borderColor:
                openFilterMenu === 'date' || customRange || dateFilterId !== 'next-30'
                  ? '#FDBA74'
                  : '#E2E8F0',
              backgroundColor:
                customRange || dateFilterId !== 'next-30' ? '#FFF7ED' : '#F8FAFC',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', textAlign: 'left' }}>
              <Calendar size={14} color={customRange || dateFilterId !== 'next-30' ? '#EA580C' : '#475569'} />
              <span>
                <span style={{ display: 'block', fontSize: '9.5px', fontWeight: '600', color: '#64748B', lineHeight: 1.1 }}>
                  Date Range
                </span>
                <span style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: customRange || dateFilterId !== 'next-30' ? '#C2410C' : '#0F172A', lineHeight: 1.25 }}>
                  {dateTriggerLabel}
                </span>
              </span>
            </span>
            <ChevronDown size={13} color="#64748B" />
          </button>

          {openFilterMenu === 'date' && (
            <div
              role="menu"
              aria-label="Date Window Options"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: '220px',
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                padding: '6px',
                zIndex: 80,
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              {DATE_PRESETS.map((preset) => {
                const active = !customRange && dateFilterId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDateFilterId(preset.id);
                      setCustomRange(null);
                      if (preset.id === 'all') setScheduleTab('all');
                      setCurrentPage(1);
                      setOpenFilterMenu(null);
                    }}
                    style={{
                      width: '100%',
                      padding: '7px 9px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: active ? '#FFF7ED' : 'transparent',
                      color: active ? '#C2410C' : '#0F172A',
                      fontSize: '12px',
                      fontWeight: active ? '700' : '500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{preset.label}</span>
                    {active && <Check size={13} color="#EA580C" />}
                  </button>
                );
              })}
              <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '3px 0' }} />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenFilterMenu(null);
                  setCalendarAnchor(dateBtnRef.current?.getBoundingClientRect() || null);
                }}
                style={{
                  width: '100%',
                  padding: '7px 9px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#FAFBFD',
                  color: '#EA580C',
                  fontSize: '12px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Custom Calendar…</span>
                <Calendar size={12.5} color="#EA580C" />
              </button>
            </div>
          )}
        </div>

        {/* Vessel Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            aria-label="Vessel Filter"
            aria-haspopup="listbox"
            aria-expanded={openFilterMenu === 'vessel'}
            onClick={() => setOpenFilterMenu((p) => (p === 'vessel' ? null : 'vessel'))}
            className="kpl-sched-trigger"
            style={{
              minWidth: '142px',
              borderColor:
                openFilterMenu === 'vessel' || vesselFilter !== 'All Vessels'
                  ? '#FDBA74'
                  : '#E2E8F0',
              backgroundColor: vesselFilter !== 'All Vessels' ? '#FFF7ED' : '#F8FAFC',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', textAlign: 'left' }}>
              <Ship size={14} color={vesselFilter !== 'All Vessels' ? '#EA580C' : '#475569'} />
              <span>
                <span style={{ display: 'block', fontSize: '9.5px', fontWeight: '600', color: '#64748B', lineHeight: 1.1 }}>
                  Vessel
                </span>
                <span style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: vesselFilter !== 'All Vessels' ? '#C2410C' : '#0F172A', lineHeight: 1.25 }}>
                  {vesselFilter}
                </span>
              </span>
            </span>
            <ChevronDown size={13} color="#64748B" />
          </button>

          {openFilterMenu === 'vessel' && (
            <div
              role="listbox"
              aria-label="Vessel Options"
              className="kpl-sched-scroll"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: '232px',
                maxHeight: '220px',
                overflowY: 'auto',
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                padding: '6px',
                zIndex: 80,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              {['All Vessels', ...uniqueVessels].map((v) => (
                <button
                  key={v}
                  type="button"
                  role="option"
                  aria-selected={vesselFilter === v}
                  onClick={() => {
                    setVesselFilter(v);
                    setCurrentPage(1);
                    setOpenFilterMenu(null);
                  }}
                  style={{
                    width: '100%',
                    padding: '6.5px 9px',
                    borderRadius: '7px',
                    border: 'none',
                    backgroundColor: vesselFilter === v ? '#FFF7ED' : 'transparent',
                    color: vesselFilter === v ? '#C2410C' : '#0F172A',
                    fontSize: '12px',
                    fontWeight: vesselFilter === v ? '700' : '500',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <span>{v}</span>
                  {vesselFilter === v && <Check size={13} color="#EA580C" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Input */}
        <div
          style={{
            flex: '1 1 220px',
            height: '40px',
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#F8FAFC',
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <Search size={14} color="#94A3B8" style={{ flexShrink: 0 }} />
          <input
            type="text"
            aria-label="Search schedules"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Vessel, Route or Schedule No."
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
              onClick={() => setSearchQuery('')}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#64748B',
                display: 'inline-flex',
                cursor: 'pointer',
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Primary Search CTA */}
        <button
          type="button"
          onClick={() => {
            setCurrentPage(1);
            setOpenFilterMenu(null);
            showToast?.(`Showing ${filteredSchedules.length} matching schedules`);
          }}
          style={{
            height: '40px',
            padding: '0 16px',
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
            boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
          }}
        >
          <Search size={13.5} strokeWidth={2.3} />
          <span>Search</span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            title="Reset all filters"
            aria-label="Reset schedule filters"
            onClick={handleResetFilters}
            style={{
              height: '40px',
              padding: '0 10px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              fontSize: '12px',
              fontWeight: '600',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={12.5} />
            <span>Reset</span>
          </button>
        )}
      </section>

      {/* ================================================================
          ROW 4: PAIRED SPLIT GRID — SCHEDULES DIRECTORY | NEXT DEPARTURE
          ================================================================ */}
      <div className="kpl-sched-split-grid">
        {/* LEFT CARD: Upcoming / Past / All Schedules Table or Calendar View */}
        <section
          ref={directorySectionRef}
          aria-label="Shipping Schedules Directory"
          className="kpl-admin-card"
          style={{
            padding: '15px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            height: '100%',
            minWidth: 0,
          }}
        >
            {/* Header Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              {/* Segmented Bucket Tabs */}
              <div
                style={{
                  display: 'inline-flex',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '3px',
                  gap: '2px',
                  flexWrap: 'wrap',
                }}
              >
                {[
                  { id: 'upcoming', label: `Upcoming Schedules (${bucketCounts.totalShownUpcoming})` },
                  { id: 'past', label: 'Past Schedules' },
                  { id: 'all', label: 'All Schedules' },
                ].map((tab) => {
                  const active = scheduleTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setScheduleTab(tab.id);
                        setCalendarPinnedTableId(null);
                        setCalendarSelectionLocked(false);
                        setHoveredCalScheduleId(null);
                        setCurrentPage(1);
                      }}
                      style={{
                        height: '30px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: active
                          ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                          : 'transparent',
                        color: active ? '#FFFFFF' : '#475569',
                        fontSize: '12px',
                        fontWeight: active ? '700' : '600',
                        cursor: 'pointer',
                        boxShadow: active ? '0 3px 10px rgba(234, 88, 12, 0.22)' : 'none',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Export Schedule + View Calendar */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => onExportCsv?.(tableSchedules)}
                  style={{
                    height: '33px',
                    padding: '0 12px',
                    borderRadius: '9px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={13.5} color="#475569" />
                  <span>Export Schedule</span>
                </button>

                <button
                  type="button"
                  aria-pressed={viewMode === 'calendar'}
                  onClick={() => {
                    const next = viewMode === 'table' ? 'calendar' : 'table';
                    if (next === 'calendar') {
                      const now = new Date();
                      setSailingCalYear(now.getFullYear());
                      setSailingCalMonth(now.getMonth());
                      setSailingCalCustomRange(null);
                      setCalendarPinnedTableId(null);
                      setCalendarSelectionLocked(false);
                    } else {
                      if (calendarSelectionLocked && focusedScheduleId) {
                        setCalendarPinnedTableId(focusedScheduleId);
                        setCurrentPage(1);
                      } else {
                        setCalendarPinnedTableId(null);
                      }
                      setCalendarSelectionLocked(false);
                    }
                    setHoveredCalScheduleId(null);
                    setHoveredChipHintId(null);
                    setSailingCalPopupAnchor(null);
                    setViewMode(next);
                  }}
                  style={{
                    height: '33px',
                    padding: '0 12px',
                    borderRadius: '9px',
                    border: viewMode === 'calendar' ? '1px solid #EA580C' : '1px solid #E2E8F0',
                    boxShadow: viewMode === 'calendar' ? 'inset 0 0 0 0.5px #EA580C' : 'none',
                    backgroundColor: viewMode === 'calendar' ? '#FFF7ED' : '#FFFFFF',
                    color: viewMode === 'calendar' ? '#C2410C' : '#1E293B',
                    fontSize: '12px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <Calendar size={13.5} color={viewMode === 'calendar' ? '#EA580C' : '#475569'} />
                  <span>{viewMode === 'calendar' ? 'Table View' : 'View Calendar'}</span>
                </button>
              </div>
            </div>

            {/* Table vs Interactive Sailing Calendar View (locked height matches Table View 1:1 so Row 4 cards never expand) */}
            {viewMode === 'calendar' ? (
              <div
                aria-label="Sailing Calendar View"
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '11px',
                  padding: '9px 10px',
                  backgroundColor: '#FAFBFD',
                  height: '346px',
                  minHeight: '346px',
                  maxHeight: '346px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'nowrap',
                    gap: '8px',
                    height: '29px',
                    minHeight: '29px',
                    maxHeight: '29px',
                    marginBottom: '6px',
                    flexShrink: 0,
                  }}
                >
                  <div
                    className="kpl-sched-table-scroll"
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
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                      <button
                        type="button"
                        aria-label="Previous sailing month"
                        onClick={() => {
                          const d = new Date(sailingCalYear, sailingCalMonth - 1, 1);
                          setSailingCalYear(d.getFullYear());
                          setSailingCalMonth(d.getMonth());
                        }}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: '#334155',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next sailing month"
                        onClick={() => {
                          const d = new Date(sailingCalYear, sailingCalMonth + 1, 1);
                          setSailingCalYear(d.getFullYear());
                          setSailingCalMonth(d.getMonth());
                        }}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: '#334155',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>

                    <span
                      data-sailing-cal-heading="true"
                      style={{
                        fontSize: '13px',
                        fontWeight: '800',
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {sailingCalendarMeta.title}
                    </span>

                    {sailingCalCustomRange ? (
                      <button
                        type="button"
                        data-sailing-cal-range-chip="true"
                        onClick={() => {
                          const now = new Date();
                          setSailingCalCustomRange(null);
                          setSailingCalYear(now.getFullYear());
                          setSailingCalMonth(now.getMonth());
                          showToast?.('Cleared custom sailing calendar range');
                        }}
                        title="Clear custom calendar range"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2.5px 9px',
                          borderRadius: '9999px',
                          border: '1px solid #FED7AA',
                          backgroundColor: '#FFF7ED',
                          color: '#C2410C',
                          fontSize: '11px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        <span>{formatRangeShort(sailingCalCustomRange)}</span>
                        <X size={11} />
                      </button>
                    ) : !sailingCalendarMeta.isCurrentMonth ? (
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          setSailingCalYear(now.getFullYear());
                          setSailingCalMonth(now.getMonth());
                        }}
                        style={{
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          border: '1px solid #FED7AA',
                          backgroundColor: '#FFF7ED',
                          color: '#C2410C',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        Today
                      </button>
                    ) : null}
                  </div>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexShrink: 0, flexWrap: 'nowrap' }}>
                    <button
                      ref={sailingCustomCalBtnRef}
                      type="button"
                      data-sailing-custom-cal-trigger="true"
                      data-custom-cal-trigger="true"
                      aria-label="Custom Calendar"
                      aria-expanded={Boolean(sailingCalPopupAnchor)}
                      onClick={() => {
                        if (sailingCalPopupAnchor) {
                          setSailingCalPopupAnchor(null);
                          return;
                        }
                        const r = sailingCustomCalBtnRef.current?.getBoundingClientRect();
                        setSailingCalPopupAnchor(
                          r
                            ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width }
                            : { top: 410, bottom: 440, left: 780, right: 900, width: 120 }
                        );
                      }}
                      style={{
                        height: '29px',
                        padding: '0 11px',
                        borderRadius: '8px',
                        border: '1px solid #FED7AA',
                        backgroundColor:
                          sailingCalCustomRange || sailingCalPopupAnchor ? '#FFEDD5' : '#FFF7ED',
                        color: '#C2410C',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow:
                          sailingCalCustomRange || sailingCalPopupAnchor
                            ? 'inset 0 0 0 1px #EA580C, 0 2px 8px rgba(234, 88, 12, 0.16)'
                            : 'none',
                        transition: 'background-color 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <Calendar size={12.5} color="#EA580C" />
                      <span>Custom Calendar</span>
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '3px', marginBottom: '4px', flexShrink: 0 }}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} style={{ textAlign: 'center', fontSize: '10px', fontWeight: '700', color: '#64748B', padding: '1px 0' }}>
                      {d}
                    </div>
                  ))}
                </div>
                <div
                  className="kpl-sched-table-scroll"
                  style={{
                    flex: '1 1 0%',
                    minHeight: 0,
                    overflowY: 'auto',
                  }}
                >
                  <div
                    onMouseLeave={() => {
                      setHoveredCalScheduleId(null);
                      setHoveredChipHintId(null);
                    }}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                      gridAutoRows: '51px',
                      gap: '3px',
                    }}
                  >
                  {sailingCalendarMeta.cells.map((cell, idx) =>
                    !cell ? (
                      <div key={`pad-${idx}`} style={{ height: '51px' }} />
                    ) : (
                      (() => {
                        const hasFocusedChip = cell.items.some((item) => item.id === focusedSchedule?.id);
                        return (
                      <div
                        key={cell.iso}
                        data-sailing-cal-cell={cell.iso}
                        data-in-range={cell.isInRange ? 'true' : 'false'}
                        data-focused-day={hasFocusedChip ? 'true' : 'false'}
                        onMouseEnter={() => {
                          if (!calendarSelectionLocked && cell.items.length && !hasFocusedChip) {
                            setHoveredCalScheduleId(cell.items[0].id);
                          }
                        }}
                        onClick={() => {
                          if (cell.items.length) {
                            setFocusedScheduleId(cell.items[0].id);
                            setCalendarSelectionLocked(true);
                            setHoveredCalScheduleId(null);
                          }
                        }}
                        style={{
                          height: '51px',
                          minHeight: '51px',
                          maxHeight: '51px',
                          overflow: 'hidden',
                          boxSizing: 'border-box',
                          backgroundColor:
                            cell.isRangeStart || cell.isRangeEnd
                              ? '#FFF7ED'
                              : hasFocusedChip
                                ? '#FFFBF5'
                                : cell.isInRange
                                  ? '#FFFBF6'
                                  : '#FFFFFF',
                          border:
                            cell.isRangeStart || cell.isRangeEnd
                              ? '1px solid #EA580C'
                              : hasFocusedChip
                                ? '1px solid #FB923C'
                                : cell.isInRange || cell.items.length
                                  ? '1px solid #FED7AA'
                                  : cell.isToday
                                    ? '1px solid #FB923C'
                                    : '1px solid #F1F5F9',
                          boxShadow:
                            cell.isRangeStart || cell.isRangeEnd
                              ? 'inset 0 0 0 1px #EA580C'
                              : 'none',
                          opacity: cell.hasRange && !cell.isInRange ? 0.45 : 1,
                          borderRadius: '7px',
                          padding: '3px 4px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                          transition: 'border-color 0.14s ease, background-color 0.14s ease',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', lineHeight: 1.1 }}>
                          <span
                            style={{
                              fontSize: '9.5px',
                              fontWeight: '700',
                              color:
                                cell.isRangeStart || cell.isRangeEnd || cell.isToday
                                  ? '#EA580C'
                                  : cell.items.length
                                    ? '#C2410C'
                                    : '#94A3B8',
                            }}
                          >
                            {cell.day}
                          </span>
                          {cell.isToday && (
                            <span
                              style={{
                                fontSize: '8px',
                                fontWeight: '800',
                                color: '#EA580C',
                                backgroundColor: '#FFF7ED',
                                border: '1px solid #FED7AA',
                                borderRadius: '9999px',
                                padding: '0 4px',
                                lineHeight: 1.25,
                              }}
                            >
                              Today
                            </span>
                          )}
                        </div>
                        {cell.items.slice(0, 2).map((sch) => {
                          const isHighlighted = focusedSchedule?.id === sch.id;
                          const isSelected = calendarSelectionLocked && focusedScheduleId === sch.id;
                          const isHoveredHint = !isHighlighted && hoveredChipHintId === sch.id;
                          return (
                            <button
                              key={sch.id}
                              type="button"
                              data-sailing-chip-id={sch.id}
                              data-selected={isSelected ? 'true' : 'false'}
                              aria-pressed={isSelected}
                              aria-label={`${sch.vessel} — ${sch.origin} to ${sch.destination}`}
                              onMouseEnter={() => {
                                setHoveredChipHintId(sch.id);
                                if (!calendarSelectionLocked) {
                                  setHoveredCalScheduleId(sch.id);
                                }
                              }}
                              onMouseLeave={() => {
                                setHoveredChipHintId((prev) => (prev === sch.id ? null : prev));
                              }}
                              onFocus={() => {
                                if (!calendarSelectionLocked) {
                                  setHoveredCalScheduleId(sch.id);
                                }
                              }}
                              onBlur={() => setHoveredCalScheduleId(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setFocusedScheduleId(sch.id);
                                setCalendarSelectionLocked(true);
                                setHoveredCalScheduleId(null);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '1px 4px',
                                borderRadius: '4px',
                                border: 'none',
                                backgroundColor: isHighlighted
                                  ? '#EA580C'
                                  : isHoveredHint
                                    ? '#FFEDD5'
                                    : '#FFF7ED',
                                color: isHighlighted
                                  ? '#FFFFFF'
                                  : isHoveredHint
                                    ? '#9A3412'
                                    : '#C2410C',
                                boxShadow: isHighlighted
                                  ? '0 2px 6px rgba(234, 88, 12, 0.25)'
                                  : isSelected
                                    ? 'inset 0 0 0 1px #EA580C'
                                    : 'none',
                                fontSize: '9px',
                                lineHeight: 1.25,
                                fontWeight: '700',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                cursor: 'pointer',
                                transition: 'background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease',
                              }}
                            >
                              {sch.vessel}
                            </button>
                          );
                        })}
                      </div>
                        );
                      })()
                    )
                  )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="kpl-sched-table-scroll"
                  style={{
                    border: '1px solid #F1F5F9',
                    borderRadius: '11px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      tableLayout: 'fixed',
                      minWidth: '610px',
                      textAlign: 'left',
                    }}
                  >
                    <colgroup>
                      <col style={{ width: '17%' }} />
                      <col style={{ width: '19%' }} />
                      <col style={{ width: '18%' }} />
                      <col style={{ width: '12%' }} />
                      <col style={{ width: '11.5%' }} />
                      <col style={{ width: '11%' }} />
                      <col style={{ width: '11.5%' }} />
                    </colgroup>
                    <thead>
                      <tr>
                        {[
                          'Schedule No.',
                          'Vessel Name',
                          'Route',
                          'Departure',
                          'Arrival',
                          'Status',
                          'Actions',
                        ].map((col, idx) => (
                          <th
                            key={col}
                            style={{
                              padding: '9px 7px',
                              fontSize: '11px',
                              fontWeight: '700',
                              color: '#334155',
                              textAlign: idx === 5 || idx === 6 ? 'center' : 'left',
                              whiteSpace: 'nowrap',
                              position: 'sticky',
                              top: 0,
                              zIndex: 3,
                              backgroundColor: '#F8FAFC',
                              boxShadow: 'inset 0 -1px 0 #E2E8F0',
                            }}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ padding: '72px 14px', textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                              <Ship size={22} color="#94A3B8" />
                              <span style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>
                                No sailings match these criteria
                              </span>
                              <button
                                type="button"
                                onClick={handleResetFilters}
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: '9999px',
                                  border: '1px solid #FDBA74',
                                  backgroundColor: '#FFF7ED',
                                  color: '#C2410C',
                                  fontSize: '11.5px',
                                  fontWeight: '700',
                                  cursor: 'pointer',
                                }}
                              >
                                Reset Filters
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        visibleRows.map((sch) => {
                          const isFocused = focusedSchedule?.id === sch.id;
                          const thumb = MODE_THUMB_IMG[sch.mode] || oceanFreightImg;
                          const st = SCHEDULE_STATUS_STYLES[sch.status] || SCHEDULE_STATUS_STYLES['On Time'];
                          const isPastOrFull = sch.status === 'Departed' || sch.capacityPct >= 100;
                          return (
                            <tr
                              key={sch.id}
                              onClick={() => setFocusedScheduleId(sch.id)}
                              style={{
                                height: '53px',
                                borderBottom: '1px solid #F1F5F9',
                                backgroundColor: isFocused ? '#FFFBF6' : '#FFFFFF',
                                boxShadow: isFocused ? 'inset 3px 0 0 #EA580C' : 'none',
                                cursor: 'pointer',
                                transition: 'background-color 0.14s ease',
                              }}
                            >
                              <td style={{ padding: '7px 7px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                  <img
                                    src={thumb}
                                    alt=""
                                    style={{
                                      width: '26px',
                                      height: '18px',
                                      borderRadius: '4px',
                                      objectFit: 'cover',
                                      border: '1px solid #E2E8F0',
                                      flexShrink: 0,
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: '11.5px',
                                      fontWeight: '700',
                                      color: '#1D56C8',
                                      fontVariantNumeric: 'tabular-nums',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {sch.voyageNo}
                                  </span>
                                </div>
                              </td>
                              <td style={{ padding: '7px 7px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                                <div style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {sch.vessel}
                                </div>
                                <div style={{ fontSize: '10px', color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {sch.carrier} · {sch.capacityPct}%
                                </div>
                              </td>
                              <td style={{ padding: '7px 7px', whiteSpace: 'nowrap', overflow: 'hidden', fontSize: '11.5px', fontWeight: '600', color: '#1E293B', textOverflow: 'ellipsis' }}>
                                {sch.origin} → {sch.destination}
                              </td>
                              <td style={{ padding: '7px 7px', whiteSpace: 'nowrap', fontSize: '11px', color: '#0F172A' }}>
                                <div style={{ fontWeight: '600' }}>{sch.etd}</div>
                                <div style={{ fontSize: '10px', color: '#64748B' }}>({(sch.etdTime || '14:00').replace(' UTC', '')})</div>
                              </td>
                              <td style={{ padding: '7px 7px', whiteSpace: 'nowrap', fontSize: '11px', color: '#0F172A' }}>
                                <div style={{ fontWeight: '600' }}>{sch.eta}</div>
                                <div style={{ fontSize: '10px', color: '#64748B' }}>({(sch.etaTime || '08:00').replace(' UTC', '')})</div>
                              </td>
                              <td style={{ padding: '7px 4px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2.5px 7px',
                                    borderRadius: '9999px',
                                    backgroundColor: st.bg,
                                    border: `1px solid ${st.border}`,
                                    color: st.color,
                                    fontSize: '10.5px',
                                    fontWeight: '700',
                                  }}
                                >
                                  <span style={{ width: '5.5px', height: '5.5px', borderRadius: '9999px', backgroundColor: st.color }} />
                                  <span>{sch.status}</span>
                                </span>
                              </td>
                              <td
                                style={{ padding: '7px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div style={{ display: 'inline-flex', borderRadius: '7px', border: isPastOrFull ? '1px solid #E2E8F0' : '1px solid #FED7AA', overflow: 'hidden' }}>
                                  <button
                                    type="button"
                                    disabled={isPastOrFull}
                                    onClick={() => onBookSchedule?.(sch)}
                                    style={{
                                      height: '27px',
                                      padding: '0 7px',
                                      border: 'none',
                                      backgroundColor: isPastOrFull ? '#F8FAFC' : '#FFF7ED',
                                      color: isPastOrFull ? '#94A3B8' : '#C2410C',
                                      fontSize: '10.5px',
                                      fontWeight: '700',
                                      cursor: isPastOrFull ? 'not-allowed' : 'pointer',
                                    }}
                                  >
                                    {sch.status === 'Departed' ? 'Closed' : 'Book'}
                                  </button>
                                  <button
                                    type="button"
                                    data-kpl-sched-action-menu="true"
                                    aria-label={`Schedule actions for ${sch.voyageNo}`}
                                    aria-expanded={actionMenuState?.sch?.id === sch.id}
                                    onClick={(e) => openBookActionMenu(e, sch)}
                                    style={{
                                      width: '20px',
                                      height: '27px',
                                      border: 'none',
                                      borderLeft: isPastOrFull ? '1px solid #E2E8F0' : '1px solid #FED7AA',
                                      backgroundColor: isPastOrFull ? '#F8FAFC' : '#FFEDD5',
                                      color: isPastOrFull ? '#64748B' : '#C2410C',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <ChevronDown size={11} />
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

                {/* Pagination Bar anchored cleanly to card bottom */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginTop: 'auto',
                  }}
                >
                  {pinnedTableSchedule ? (
                    <div
                      data-calendar-pinned-banner="true"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}
                    >
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '500' }}>
                        Selected: <strong style={{ color: '#0F172A' }}>{pinnedTableSchedule.vessel}</strong>
                      </span>
                      <button
                        type="button"
                        data-clear-calendar-selection="true"
                        onClick={() => {
                          setCalendarPinnedTableId(null);
                          setCurrentPage(1);
                        }}
                        style={{
                          height: '24px',
                          padding: '0 9px',
                          borderRadius: '9999px',
                          border: '1px solid #FDBA74',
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
                        <span>Show All</span>
                        <X size={11} />
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '500' }}>
                      Showing{' '}
                      <strong style={{ color: '#0F172A' }}>
                        {tableSchedules.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}
                        –{Math.min(safePage * rowsPerPage, tableSchedules.length)}
                      </strong>{' '}
                      of <strong style={{ color: '#0F172A' }}>{scheduleTab === 'upcoming' && !hasActiveFilters ? bucketCounts.totalShownUpcoming : tableSchedules.length}</strong> schedules
                    </span>
                  )}

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                        <ChevronLeft size={13} />
                      </button>
                      {Array.from({ length: totalPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        const active = pageNum === safePage;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setCurrentPage(pageNum)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '7px',
                              border: active ? '1px solid #EA580C' : '1px solid #E2E8F0',
                              backgroundColor: active ? '#EA580C' : '#FFFFFF',
                              color: active ? '#FFFFFF' : '#475569',
                              fontSize: '11.5px',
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
                        aria-label="Next page"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
                        <ChevronRight size={13} />
                      </button>
                    </div>

                    <select
                      aria-label="Schedules per page"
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
                        padding: '0 7px',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        color: '#334155',
                      }}
                    >
                      {[5, 8, 14].map((n) => (
                        <option key={n} value={n}>
                          {n} / page
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
          </section>

        {/* RIGHT CARD (ROW 4): Next Departure Spotlight aligned flush with Directory */}
        {focusedSchedule ? (
          (() => {
            const spotlightList = filteredSchedules.length ? filteredSchedules : schedules;
            const currentIdx = Math.max(
              0,
              spotlightList.findIndex((item) => item.id === focusedSchedule.id)
            );
            const totalSpotlight = spotlightList.length;
            const stepSpotlight = (delta) => {
              if (!spotlightList.length) return;
              const nextIdx = (currentIdx + delta + spotlightList.length) % spotlightList.length;
              setCalendarPinnedTableId(null);
              setHoveredCalScheduleId(null);
              setFocusedScheduleId(spotlightList[nextIdx].id);
            };
            const orgMeta = resolvePortMeta(focusedSchedule.origin);
            const dstMeta = resolvePortMeta(focusedSchedule.destination);
            const ModeIcon = MODE_ICON_LOOKUP[focusedSchedule.mode] || Ship;
            const st = SCHEDULE_STATUS_STYLES[focusedSchedule.status] || SCHEDULE_STATUS_STYLES['On Time'];
            const freePct = Math.max(0, 100 - (focusedSchedule.capacityPct || 0));

            return (
              <section
                aria-label="Next Departure"
                className="kpl-admin-card"
                style={{
                  padding: '13px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '8px',
                  height: '100%',
                  minWidth: 0,
                }}
              >
                {/* Header with Prev/Next Switcher & View All */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '7px',
                        backgroundColor: '#FFF7ED',
                        border: '1px solid #FED7AA',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ModeIcon size={13} color="#EA580C" />
                    </span>
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                      Next Departure
                    </h3>
                  </div>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid #E2E8F0',
                        borderRadius: '9999px',
                        backgroundColor: '#F8FAFC',
                        padding: '1px 3px',
                        gap: '2px',
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Previous sailing"
                        onClick={() => stepSpotlight(-1)}
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: '#475569',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronLeft size={12} />
                      </button>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: '#475569', fontVariantNumeric: 'tabular-nums', padding: '0 2px' }}>
                        {currentIdx + 1}/{totalSpotlight}
                      </span>
                      <button
                        type="button"
                        aria-label="Next sailing"
                        onClick={() => stepSpotlight(1)}
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: '#475569',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronRight size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      data-next-dep-view-all="true"
                      aria-label="View all schedules"
                      onClick={handleViewAllSchedules}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#FFF7ED';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      style={{
                        border: 'none',
                        backgroundColor: 'transparent',
                        color: '#EA580C',
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '3px 7px',
                        borderRadius: '9999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '2px',
                        whiteSpace: 'nowrap',
                        cursor: 'pointer',
                        transition: 'background-color 0.14s ease',
                      }}
                    >
                      <span>View All</span>
                      <ArrowRight size={11} />
                    </button>
                  </div>
                </div>

                {/* Vessel Visual Banner with Tuned Mode Focal Alignment */}
                <div
                  style={{
                    borderRadius: '11px',
                    overflow: 'hidden',
                    height: '116px',
                    border: '1px solid #E2E8F0',
                    position: 'relative',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={MODE_THUMB_IMG[focusedSchedule.mode] || oceanFreightImg}
                    alt={focusedSchedule.vessel}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: MODE_BANNER_POS[focusedSchedule.mode] || 'center 32%',
                      display: 'block',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, rgba(15,23,42,0.04) 0%, rgba(15,23,42,0.16) 52%, rgba(15,23,42,0.68) 100%)',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      backgroundColor: 'rgba(15, 23, 42, 0.82)',
                      color: '#FFFFFF',
                      fontSize: '10px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                    }}
                  >
                    {focusedSchedule.voyageNo}
                  </span>
                  <span
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      backgroundColor: st.bg,
                      color: st.color,
                      border: `1px solid ${st.border}`,
                      fontSize: '10px',
                      fontWeight: '700',
                    }}
                  >
                    {focusedSchedule.status}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '7px',
                      left: '10px',
                      right: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      color: '#FFFFFF',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '14.5px',
                        fontWeight: '800',
                        textShadow: '0 1px 4px rgba(0,0,0,0.45)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        minWidth: 0,
                      }}
                    >
                      {focusedSchedule.vessel}
                    </span>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: '600',
                        color: '#E2E8F0',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {focusedSchedule.carrier}
                    </span>
                  </div>
                </div>

                {/* Corridor LOCODE Summary Strip */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    padding: '7px 10px',
                    borderRadius: '10px',
                    backgroundColor: '#FAFBFD',
                    border: '1px solid #EEF2F6',
                  }}
                >
                  <div style={{ minWidth: 0, maxWidth: '38%' }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '800',
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {focusedSchedule.origin}
                    </div>
                    <div style={{ fontSize: '9.5px', fontWeight: '700', color: '#2563EB', fontFamily: 'ui-monospace, monospace' }}>
                      {orgMeta.portCode}
                    </div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '5px', minWidth: '58px' }}>
                    <span style={{ flex: 1, borderTop: '1.5px dashed #CBD5E1' }} />
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: '700',
                        color: '#C2410C',
                        backgroundColor: '#FFF7ED',
                        border: '1px solid #FED7AA',
                        borderRadius: '9999px',
                        padding: '1.5px 7px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {focusedSchedule.transitDays}
                    </span>
                    <span style={{ flex: 1, borderTop: '1.5px dashed #CBD5E1' }} />
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 0, maxWidth: '38%' }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '800',
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {focusedSchedule.destination}
                    </div>
                    <div style={{ fontSize: '9.5px', fontWeight: '700', color: '#16A34A', fontFamily: 'ui-monospace, monospace' }}>
                      {dstMeta.portCode}
                    </div>
                  </div>
                </div>

                {/* Departure, Arrival & Gate Cut-off Grid */}
                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: '10px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '9.5px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>
                        Departure (ETD)
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>
                        {focusedSchedule.etd}
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>{focusedSchedule.etdTime || '14:00 UTC'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '9.5px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>
                        Arrival (ETA)
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>
                        {focusedSchedule.eta}
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>{focusedSchedule.etaTime || '08:00 UTC'}</div>
                    </div>
                  </div>
                  <div
                    style={{
                      paddingTop: '5px',
                      borderTop: '1px dashed #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '10.5px',
                    }}
                  >
                    <span style={{ color: '#64748B', fontWeight: '600' }}>Gate Cut-off:</span>
                    <span style={{ color: '#0F172A', fontWeight: '700' }}>{focusedSchedule.cutoffDate}</span>
                  </div>
                </div>

                {/* Space Allocation Progress Gauge */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span style={{ fontWeight: '600', color: '#475569' }}>Container Space Allocation</span>
                    <span style={{ fontWeight: '700', color: focusedSchedule.capacityPct >= 90 ? '#DC2626' : '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                      {focusedSchedule.capacityPct}% Booked · {freePct}% Open
                    </span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '9999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${focusedSchedule.capacityPct}%`,
                        borderRadius: '9999px',
                        background:
                          focusedSchedule.capacityPct >= 90
                            ? 'linear-gradient(90deg, #F87171, #DC2626)'
                            : 'linear-gradient(90deg, #FFA229, #EA580C)',
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={focusedSchedule.status === 'Departed' || focusedSchedule.capacityPct >= 100}
                  onClick={() => onBookSchedule?.(focusedSchedule)}
                  style={{
                    width: '100%',
                    height: '38px',
                    borderRadius: '10px',
                    border: 'none',
                    background:
                      focusedSchedule.status === 'Departed'
                        ? '#E2E8F0'
                        : 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: focusedSchedule.status === 'Departed' ? '#64748B' : '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: focusedSchedule.status === 'Departed' ? 'not-allowed' : 'pointer',
                    boxShadow:
                      focusedSchedule.status === 'Departed'
                        ? 'none'
                        : '0 4px 12px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  <span>{focusedSchedule.status === 'Departed' ? 'Voyage Closed' : 'Book This Schedule'}</span>
                  {focusedSchedule.status !== 'Departed' && <ArrowRight size={13.5} />}
                </button>
              </section>
            );
          })()
        ) : (
          <div />
        )}
      </div>

      {/* ================================================================
          ROW 5: PAIRED SPLIT GRID — SCHEDULE ANALYTICS | GLOBAL SHIPPING ROUTES
          ================================================================ */}
      <div className="kpl-sched-split-grid">
        {/* LEFT CARD (ROW 5): Schedule Analytics Interactive Telemetry Console */}
        <section
          aria-label="Schedule Analytics"
          className="kpl-admin-card"
          style={{
            padding: '15px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            height: '100%',
            minWidth: 0,
          }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <BarChart2 size={16} color="#EA580C" strokeWidth={2.2} />
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Schedule Analytics
                </h3>
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '2px',
                    gap: '2px',
                  }}
                >
                  {['7D', '14D', '30D'].map((win) => {
                    const active = analyticsWindow === win;
                    return (
                      <button
                        key={win}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setAnalyticsWindow(win);
                          setHoveredPointIdx(null);
                          setPinnedPointIdx(null);
                        }}
                        style={{
                          padding: '2px 7px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: active ? '#EA580C' : 'transparent',
                          color: active ? '#FFFFFF' : '#64748B',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {win}
                      </button>
                    );
                  })}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '2px',
                    gap: '2px',
                  }}
                >
                  {[
                    { id: 'rate', label: 'Rate %' },
                    { id: 'volume', label: 'Sailings' },
                  ].map((mOpt) => {
                    const active = analyticsMetricMode === mOpt.id;
                    return (
                      <button
                        key={mOpt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAnalyticsMetricMode(mOpt.id)}
                        style={{
                          padding: '2px 7px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: active ? '#0F172A' : 'transparent',
                          color: active ? '#FFFFFF' : '#64748B',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {mOpt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  aria-pressed={showOnTimeLine}
                  onClick={() => setShowOnTimeLine((p) => !p)}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    border: showOnTimeLine ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
                    backgroundColor: showOnTimeLine ? '#EFF6FF' : '#F8FAFC',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11px',
                    fontWeight: '700',
                    color: showOnTimeLine ? '#1D4ED8' : '#94A3B8',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '9999px', backgroundColor: '#2563EB', opacity: showOnTimeLine ? 1 : 0.4 }} />
                  <span>On Time</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showDelayedLine}
                  onClick={() => setShowDelayedLine((p) => !p)}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    border: showDelayedLine ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                    backgroundColor: showDelayedLine ? '#FFF7ED' : '#F8FAFC',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11px',
                    fontWeight: '700',
                    color: showDelayedLine ? '#C2410C' : '#94A3B8',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '9999px', backgroundColor: '#F97316', opacity: showDelayedLine ? 1 : 0.4 }} />
                  <span>Delayed</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(358px, 1.04fr) minmax(0, 1fr)', gap: '10px', alignItems: 'center' }}>
              {/* 3 Interactive Click-to-Filter & Chart-Sync Premium Analytics Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(132px, 1.24fr) minmax(106px, 1fr) minmax(106px, 1fr)', gap: '7px' }}>
                {[
                  {
                    variant: 'total',
                    label: 'Total Departures',
                    val: analyticsStats.totalCount,
                    trend: '↑ 10.8%',
                    trendColor: '#15803D',
                    trendBg: '#ECFDF5',
                    share: 100,
                    hint: 'All',
                    hoverHint: 'Reset',
                    preset: 'All Status',
                    metaSub: '100% share',
                    rowLabel: `${analyticsStats.tableTotalCount} live`,
                    tooltip: 'Show all sailings & compare both On-Time and Delayed series',
                  },
                  {
                    variant: 'ontime',
                    label: 'On Time',
                    val: analyticsStats.onTimeCount,
                    trend: '↑ 11.5%',
                    trendColor: '#15803D',
                    trendBg: '#ECFDF5',
                    share: analyticsStats.onTimeShare,
                    hint: 'Filter',
                    hoverHint: 'Focus',
                    preset: 'On Time',
                    metaSub: `${analyticsStats.onTimeShare}%`,
                    rowLabel: `${analyticsStats.tableOnTimeCount} live ↗`,
                    tooltip: 'Filter table to On Time sailings & highlight On Time curve',
                  },
                  {
                    variant: 'delayed',
                    label: 'Delayed',
                    val: analyticsStats.delayedCount,
                    trend: '↓ 1.2%',
                    trendColor: '#DC2626',
                    trendBg: '#FEF2F2',
                    share: Math.max(8, analyticsStats.delayedShare),
                    hint: 'Review',
                    hoverHint: 'Inspect',
                    preset: 'Delayed',
                    metaSub: `${analyticsStats.delayedShare}%`,
                    rowLabel: `${analyticsStats.tableDelayedCount} live ↗`,
                    tooltip: 'Filter table to Delayed sailings & isolate Delayed curve',
                  },
                ].map((stat) => {
                  const isActive = activeAnalyticsCard === stat.label;
                  return (
                    <ScheduleMiniAnalyticsCard
                      key={stat.label}
                      stat={stat}
                      isActive={isActive}
                      onClick={() => {
                        setActiveTopKpiId(null);
                        setCurrentPage(1);
                        if (activeAnalyticsCard === stat.label) {
                          setActiveAnalyticsCard(null);
                          setStatusFilter('All Status');
                          setShowOnTimeLine(true);
                          setShowDelayedLine(true);
                          showToast?.('Cleared selection · showing all sailings');
                          return;
                        }
                        setActiveAnalyticsCard(stat.label);
                        if (stat.preset === 'All Status') {
                          setStatusFilter('All Status');
                          setShowOnTimeLine(true);
                          setShowDelayedLine(true);
                          showToast?.('Showing all departures & both telemetry curves');
                        } else {
                          setStatusFilter(stat.preset);
                          if (stat.preset === 'On Time') {
                            setShowOnTimeLine(true);
                            setShowDelayedLine(false);
                            showToast?.(`Filtered ${analyticsStats.tableOnTimeCount} On Time sailings`);
                          } else {
                            setShowOnTimeLine(false);
                            setShowDelayedLine(true);
                            showToast?.(`Reviewing ${analyticsStats.tableDelayedCount} Delayed sailings`);
                          }
                        }
                      }}
                    />
                  );
                })}
              </div>

              {/* Dual-Line Smooth Spline Area Chart */}
              <div style={{ position: 'relative', display: 'flex', gap: '6px', minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    paddingBottom: '16px',
                    fontSize: '9.5px',
                    fontWeight: '600',
                    color: '#94A3B8',
                    width: '30px',
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {chartGeom.ticks.map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <svg
                    viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
                    style={{ width: '100%', height: '112px', display: 'block', overflow: 'visible' }}
                    role="img"
                    aria-label="On Time vs Delayed Schedule Trend"
                  >
                    <defs>
                      <linearGradient id="kplSchedOnTimeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="kplSchedDelayedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F97316" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {[20, 42, 64, 86, 108].map((yPos) => (
                      <line
                        key={yPos}
                        x1="8"
                        y1={yPos}
                        x2={chartGeom.width - 8}
                        y2={yPos}
                        stroke="#F1F5F9"
                        strokeWidth="1"
                      />
                    ))}

                    {activeFocusIdx !== null && chartGeom.onTimePts[activeFocusIdx] && (
                      <line
                        x1={chartGeom.onTimePts[activeFocusIdx].x}
                        y1="14"
                        x2={chartGeom.onTimePts[activeFocusIdx].x}
                        y2={chartGeom.bottomY}
                        stroke="#CBD5E1"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    )}

                    {showOnTimeLine && (
                      <>
                        <path d={chartGeom.onTimeArea} fill="url(#kplSchedOnTimeGrad)" />
                        <path
                          d={chartGeom.onTimePath}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        {chartGeom.onTimePts.map((pt, i) => (
                          <circle
                            key={`on-${pt.day}`}
                            cx={pt.x}
                            cy={pt.y}
                            r={activeFocusIdx === i ? 5 : 3.2}
                            fill="#FFFFFF"
                            stroke="#2563EB"
                            strokeWidth="2.2"
                          />
                        ))}
                      </>
                    )}

                    {showDelayedLine && (
                      <>
                        <path d={chartGeom.delayedArea} fill="url(#kplSchedDelayedGrad)" />
                        <path
                          d={chartGeom.delayedPath}
                          fill="none"
                          stroke="#F97316"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        {chartGeom.delayedPts.map((pt, i) => (
                          <circle
                            key={`del-${pt.day}`}
                            cx={pt.x}
                            cy={pt.y}
                            r={activeFocusIdx === i ? 4.5 : 3}
                            fill="#FFFFFF"
                            stroke="#F97316"
                            strokeWidth="2"
                          />
                        ))}
                      </>
                    )}

                    {/* Floating Interactive Callout Pill */}
                    {(() => {
                      const focusDelayedOnly = !showOnTimeLine && showDelayedLine;
                      const pt = focusDelayedOnly
                        ? chartGeom.delayedPts[activeFocusIdx] || chartGeom.delayedPts[chartGeom.delayedPts.length - 1]
                        : chartGeom.onTimePts[activeFocusIdx] || chartGeom.peakPt;
                      if (!pt || (!showOnTimeLine && !showDelayedLine)) return null;
                      const badgeText = focusDelayedOnly
                        ? analyticsMetricMode === 'volume'
                          ? `${pt.delayedVolume} del`
                          : `${pt.delayed}%`
                        : analyticsMetricMode === 'volume'
                          ? `${pt.sailings} sail`
                          : `${pt.onTime}%`;
                      const pillBg = hoveredPointIdx !== null
                        ? '#0F172A'
                        : focusDelayedOnly
                          ? '#EA580C'
                          : '#2563EB';
                      const tx = Math.max(28, Math.min(pt.x, chartGeom.width - 28));
                      return (
                        <g transform={`translate(${tx}, ${Math.max(17, pt.y - 17)})`}>
                          <rect x="-27" y="-12" width="54" height="21" rx="6.5" fill={pillBg} />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="11"
                            fontWeight="800"
                          >
                            {badgeText}
                          </text>
                        </g>
                      );
                    })()}

                    {/* Clickable + Hoverable Interactive Hit Targets */}
                    {chartGeom.onTimePts.map((pt, i) => (
                      <rect
                        key={`hit-${pt.day}`}
                        x={pt.x - 24}
                        y="0"
                        width="48"
                        height={chartGeom.height}
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredPointIdx(i)}
                        onMouseLeave={() => setHoveredPointIdx(null)}
                        onClick={() => setPinnedPointIdx((prev) => (prev === i ? null : i))}
                      />
                    ))}
                  </svg>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 2px 0 2px',
                      gap: '3px',
                      fontSize: '9.5px',
                      fontWeight: '600',
                      color: '#64748B',
                    }}
                  >
                    {activeAnalyticsSeries.map((d, idx) => (
                      <span
                        key={d.day}
                        style={{
                          color: activeFocusIdx === idx ? '#EA580C' : '#64748B',
                          fontWeight: activeFocusIdx === idx ? '800' : '600',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {d.day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Informative Selected Day Telemetry Breakdown Strip */}
            {activeDaySnapshot && (
              <div
                aria-label="Selected Schedule Day Telemetry"
                style={{
                  padding: '6px 11px',
                  borderRadius: '9px',
                  backgroundColor: '#FAFBFD',
                  border: '1px solid #EEF2F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '11px',
                }}
              >
                <span style={{ fontWeight: '700', color: '#0F172A' }}>
                  <span style={{ color: '#EA580C' }}>{activeDaySnapshot.day}:</span>{' '}
                  {activeDaySnapshot.sailings} Sailings · {activeDaySnapshot.onTime}% On-Time · {activeDaySnapshot.delayed}% Delayed
                </span>
                <span style={{ color: '#64748B', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>
                    Avg Capacity <strong style={{ color: '#0F172A' }}>{activeDaySnapshot.capAvg}%</strong> · {activeDaySnapshot.note}
                  </span>
                  {(statusFilter === 'On Time' || statusFilter === 'Delayed') && (
                    <button
                      type="button"
                      onClick={() => directorySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      style={{
                        border: statusFilter === 'Delayed' ? '1px solid #FECACA' : '1px solid #BBF7D0',
                        backgroundColor: statusFilter === 'Delayed' ? '#FEF2F2' : '#ECFDF5',
                        color: statusFilter === 'Delayed' ? '#DC2626' : '#15803D',
                        borderRadius: '9999px',
                        padding: '1.5px 8px',
                        fontSize: '10px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                    >
                      <span>View {statusFilter} rows ↑</span>
                    </button>
                  )}
                </span>
              </div>
            )}
        </section>

        {/* RIGHT CARD (ROW 5): Global Shipping Routes Map aligned flush with Schedule Analytics */}
        <section
          aria-label="Global Shipping Routes"
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            height: '100%',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Globe size={15} color="#EA580C" />
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Global Shipping Routes
              </h3>
            </div>
            {focusedSchedule && (
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: '700',
                  color: '#C2410C',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  borderRadius: '9999px',
                  padding: '2px 8px',
                  whiteSpace: 'nowrap',
                }}
              >
                {focusedSchedule.origin} → {focusedSchedule.destination}
              </span>
            )}
          </div>

          <div
            style={{
              flex: 1,
              minHeight: '140px',
              borderRadius: '11px',
              overflow: 'hidden',
              border: '1px solid #E2E8F0',
              background: 'linear-gradient(180deg, #EAF3FD 0%, #D9E9FB 100%)',
              position: 'relative',
            }}
          >
            <svg
              viewBox="0 0 1000 420"
              preserveAspectRatio="xMidYMid slice"
              style={{ width: '100%', height: '100%', display: 'block' }}
              role="img"
              aria-label="Global Shipping Routes World Map"
            >
              <WorldBaseMapLayer routeMode="live" />

              {/* Subtle secondary trade corridors */}
              {schedules.slice(0, 6).map((s) => {
                if (s.id === focusedSchedule?.id) return null;
                const org = resolvePortMeta(s.origin);
                const dst = resolvePortMeta(s.destination);
                const { path } = getScheduleCurve(org, dst);
                return (
                  <g key={`arc-${s.id}`} style={{ cursor: 'pointer' }} onClick={() => setFocusedScheduleId(s.id)}>
                    <path d={path} fill="none" stroke="#93C5FD" strokeWidth="2.2" strokeDasharray="5 5" opacity="0.65" />
                    <circle cx={org.x} cy={org.y} r="4.5" fill="#64748B" opacity="0.5" />
                  </g>
                );
              })}

              {/* Highlighted Active Focused Route */}
              {focusedSchedule &&
                (() => {
                  const org = resolvePortMeta(focusedSchedule.origin);
                  const dst = resolvePortMeta(focusedSchedule.destination);
                  const { path } = getScheduleCurve(org, dst);
                  return (
                    <g>
                      <path
                        d={path}
                        fill="none"
                        stroke="#EA580C"
                        strokeWidth="3.5"
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                      />
                      <circle cx={org.x} cy={org.y} r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
                      <circle cx={dst.x} cy={dst.y} r="8" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
                    </g>
                  );
                })()}
            </svg>
          </div>
        </section>
      </div>

      {/* Portaled Row Actions Dropdown Menu */}
      {actionMenuState &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-kpl-sched-action-menu="true"
            role="menu"
            aria-label={`Schedule actions menu ${actionMenuState.sch.voyageNo}`}
            style={{
              position: 'fixed',
              top: `${actionMenuState.top}px`,
              left: `${actionMenuState.left}px`,
              width: '186px',
              backgroundColor: '#FFFFFF',
              borderRadius: '11px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)',
              padding: '5px',
              zIndex: 1400,
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <button
              type="button"
              role="menuitem"
              disabled={actionMenuState.sch.status === 'Departed'}
              onClick={() => {
                onBookSchedule?.(actionMenuState.sch);
                setActionMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 9px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: 'transparent',
                color: actionMenuState.sch.status === 'Departed' ? '#94A3B8' : '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                cursor: actionMenuState.sch.status === 'Departed' ? 'not-allowed' : 'pointer',
              }}
            >
              <Package size={13} color="#EA580C" />
              <span>Reserve Cargo Slot</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setFocusedScheduleId(actionMenuState.sch.id);
                setActionMenuState(null);
              }}
              style={{
                width: '100%',
                padding: '7px 9px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                cursor: 'pointer',
              }}
            >
              <Globe size={13} color="#2563EB" />
              <span>Inspect Route on Map</span>
            </button>
            <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '2px 4px' }} />
            {['On Time', 'Scheduled', 'Delayed'].map((stLabel) => (
              <button
                key={stLabel}
                type="button"
                role="menuitem"
                onClick={() => {
                  onStatusChange?.(actionMenuState.sch, stLabel);
                  setActionMenuState(null);
                }}
                style={{
                  width: '100%',
                  padding: '6px 9px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#334155',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                }}
              >
                <Anchor size={12} color="#64748B" />
                <span>Mark {stLabel}</span>
              </button>
            ))}
          </div>,
          document.body
        )}

      {/* Custom Date Range Calendar Popup Window (Top Filter Bar) */}
      {calendarAnchor &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            <CustomDateRangePopover
              anchorRect={calendarAnchor}
              initialRange={customRange || { start: '2025-10-18', end: '2025-10-31' }}
              defaultRange={{ start: '2025-10-18', end: '2025-10-31' }}
              allowFutureDates
              centered
              modalTitle="Schedule Date Range"
              modalSubtitle="Filter departures by year, month & start-to-end dates"
              onApply={(picked) => {
                setCustomRange(picked);
                setCurrentPage(1);
                setCalendarAnchor(null);
                showToast?.(`Filtered schedules: ${formatRangeShort(picked)}`);
              }}
              onClose={() => setCalendarAnchor(null)}
            />
          </AnimatePresence>,
          document.body
        )}

      {/* Sailing Calendar 3-Tab Custom Calendar Popup Window (Year / Month / Start-End Date Selection) */}
      {sailingCalPopupAnchor &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            <SailingCustomCalendarModal
              initialYear={sailingCalYear}
              initialMonth={sailingCalMonth}
              initialRange={sailingCalCustomRange}
              schedules={filteredSchedules}
              onApply={({ year, month, range }) => {
                setSailingCalYear(year);
                setSailingCalMonth(month);
                setSailingCalCustomRange(range);
                setSailingCalPopupAnchor(null);
                showToast?.(
                  range
                    ? `Filtered sailing calendar: ${formatRangeShort(range)}`
                    : `Showing sailings for ${MONTH_SHORT[month]} ${year}`
                );
              }}
              onClear={() => {
                const now = new Date();
                setSailingCalCustomRange(null);
                setSailingCalYear(now.getFullYear());
                setSailingCalMonth(now.getMonth());
                setSailingCalPopupAnchor(null);
                showToast?.('Reset sailing calendar to current month');
              }}
              onClose={() => setSailingCalPopupAnchor(null)}
            />
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
