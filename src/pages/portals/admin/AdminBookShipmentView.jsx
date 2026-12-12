import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ship,
  Plane,
  TrainFront,
  MapPin,
  ChevronDown,
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeftRight,
  Package,
  Box,
  Minus,
  Plus,
  ShieldCheck,
  RotateCcw,
  Check,
  CheckCircle2,
  Search,
  X,
  Receipt,
  ChevronLeft,
} from 'lucide-react';
import {
  BOOK_PORT_DIRECTORY,
  BOOK_CONTAINER_TYPES_BY_MODE,
  BOOK_COMMODITY_TYPES,
  BOOK_WEIGHT_PRESETS,
  BOOK_DEFAULT_OCEAN_SCHEDULES,
  resolvePortMeta,
} from './shipmentData';

const MODE_OPTIONS = [
  { id: 'Ocean', label: 'Ocean', modeFull: 'Ocean Freight', Icon: Ship },
  { id: 'Air', label: 'Air', modeFull: 'Air Cargo', Icon: Plane },
  { id: 'Land', label: 'Land', modeFull: 'Inland Rail', Icon: TrainFront },
];

const WIZARD_STEPS = [
  { id: 1, title: 'Select Route' },
  { id: 2, title: 'Choose Schedule' },
  { id: 3, title: 'Enter Cargo Details' },
  { id: 4, title: 'Review & Confirm' },
];

const POPULAR_CORRIDORS = [
  { id: 'sha-nyc', label: 'SHA → NYC', origin: 'Shanghai, China', dest: 'New York, USA' },
  { id: 'bom-rtm', label: 'BOM → RTM', origin: 'Mumbai, India', dest: 'Rotterdam, Netherlands' },
  { id: 'dxb-lon', label: 'DXB → LON', origin: 'Dubai, UAE', dest: 'London, UK' },
  { id: 'sin-lax', label: 'SIN → LAX', origin: 'Singapore', dest: 'Los Angeles, USA' },
];

const BookSectionIconBadge = ({ Icon }) => (
  <span
    style={{
      width: '28px',
      height: '28px',
      borderRadius: '9px',
      background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.4), 0 3px 8px rgba(234, 88, 12, 0.22)',
      flexShrink: 0,
    }}
  >
    <Icon size={14} color="#FFFFFF" />
  </span>
);

function formatUsd(amount) {
  return `$ ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function splitPortLabel(rawLabel) {
  const clean = String(rawLabel || '').trim();
  if (!clean) return { city: '', country: '' };
  const parts = clean.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { city: parts[0], country: parts.slice(1).join(', ') };
  }
  const found = BOOK_PORT_DIRECTORY.find(
    (p) => p.city.toLowerCase() === clean.toLowerCase()
  );
  return { city: clean, country: found?.country || '' };
}

function resolveDirectoryPortLabel(city) {
  const clean = String(city || '').trim();
  if (!clean) return 'Shanghai, China';
  const found = BOOK_PORT_DIRECTORY.find(
    (p) => p.city.toLowerCase() === clean.toLowerCase() || p.label.toLowerCase() === clean.toLowerCase()
  );
  return found?.label || clean;
}

function resolveBookModeId(modeFull) {
  const low = String(modeFull || '').toLowerCase();
  if (low.includes('air')) return 'Air';
  if (low.includes('rail') || low.includes('land') || low.includes('road')) return 'Land';
  return 'Ocean';
}

function formatPrefillScheduleRow(sch, modeId) {
  const laneHash = `${sch.origin}-${sch.destination}-${modeId}`
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const baseRate = modeId === 'Air'
    ? 3850 + (laneHash % 6) * 110
    : modeId === 'Land'
      ? 1620 + (laneHash % 5) * 85
      : sch.origin.toLowerCase() === 'shanghai' && sch.destination.toLowerCase() === 'new york'
        ? 2450
        : 1980 + (laneHash % 7) * 90;

  return {
    id: `live-${sch.id}`,
    sourceId: sch.id,
    voyageNo: sch.voyageNo,
    vessel: sch.vessel,
    carrier: sch.carrier,
    origin: sch.origin,
    destination: sch.destination,
    mode: modeId,
    etd: sch.etd,
    eta: sch.eta,
    transitLabel: sch.transitDays || (modeId === 'Air' ? '2 – 3 Days' : modeId === 'Land' ? '5 – 8 Days' : '12 – 16 Days'),
    capacityLabel: modeId === 'Air' ? `${100 - (sch.capacityPct || 70)} MT Open` : `${Math.max(250, 1200 - (sch.capacityPct || 75) * 8)} TEU`,
    rateUsd: baseRate,
  };
}

function buildDynamicSchedules(originLabel, destLabel, modeId, liveSchedules, prefillSchedule = null) {
  const { city: origCity } = splitPortLabel(originLabel);
  const { city: destCity } = splitPortLabel(destLabel);
  const origNorm = origCity.toLowerCase();
  const destNorm = destCity.toLowerCase();

  const hasMatchingPrefill =
    prefillSchedule &&
    prefillSchedule.origin?.toLowerCase() === origNorm &&
    prefillSchedule.destination?.toLowerCase() === destNorm &&
    resolveBookModeId(prefillSchedule.mode) === modeId;

  const pinnedEntry = hasMatchingPrefill
    ? formatPrefillScheduleRow(prefillSchedule, modeId)
    : null;

  // Exact showcase sailings for default Shanghai -> New York Ocean corridor
  if (modeId === 'Ocean' && origNorm === 'shanghai' && destNorm === 'new york') {
    if (!pinnedEntry) return BOOK_DEFAULT_OCEAN_SCHEDULES;
    const dedupedDefaults = BOOK_DEFAULT_OCEAN_SCHEDULES.filter(
      (s) => s.vessel.toLowerCase() !== pinnedEntry.vessel.toLowerCase()
    );
    return [pinnedEntry, ...dedupedDefaults].slice(0, 4);
  }

  // Pull any matching real schedules first
  const modeFull = MODE_OPTIONS.find((m) => m.id === modeId)?.modeFull || 'Ocean Freight';
  const matchedRaw = (liveSchedules || [])
    .filter(
      (s) =>
        s.bucket !== 'past' &&
        (!origNorm || s.origin.toLowerCase() === origNorm) &&
        (!destNorm || s.destination.toLowerCase() === destNorm) &&
        s.mode === modeFull &&
        (!pinnedEntry || s.id !== prefillSchedule.id)
    )
    .map((s) => formatPrefillScheduleRow(s, modeId));

  const matched = pinnedEntry ? [pinnedEntry, ...matchedRaw] : matchedRaw;

  if (matched.length >= 3) return matched.slice(0, 4);

  // Deterministic dynamic carrier options for selected lane & transport mode
  const laneHash = `${origNorm}-${destNorm}-${modeId}`
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (modeId === 'Air') {
    const airCarriers = [
      { vessel: 'KPL SkyCargo 77F', carrier: 'KPL Aviation', days: '2 – 3 Days', cap: '102 MT Cargo', etd: 'Dec 09, 2025', eta: 'Dec 11, 2025', delta: 0 },
      { vessel: 'Emirates Freighter EK-992', carrier: 'Emirates SkyCargo', days: '2 – 4 Days', cap: '94 MT Cargo', etd: 'Dec 11, 2025', eta: 'Dec 14, 2025', delta: 140 },
      { vessel: 'Lufthansa Cargo LH-8401', carrier: 'Lufthansa Cargo', days: '3 – 4 Days', cap: '88 MT Cargo', etd: 'Dec 13, 2025', eta: 'Dec 16, 2025', delta: 95 },
      { vessel: 'Cathay Cargo CX-2090', carrier: 'Cathay Pacific', days: '2 – 4 Days', cap: '98 MT Cargo', etd: 'Dec 15, 2025', eta: 'Dec 18, 2025', delta: 185 },
    ];
    const baseAirRate = 3850 + (laneHash % 6) * 110;
    return [
      ...matched,
      ...airCarriers.slice(0, 4 - matched.length).map((c, idx) => ({
        id: `dyn-air-${origNorm}-${destNorm}-${idx}`,
        voyageNo: `AIR-2025-${410 + idx}`,
        vessel: c.vessel,
        carrier: c.carrier,
        origin: origCity || 'Origin',
        destination: destCity || 'Destination',
        mode: 'Air',
        etd: c.etd,
        eta: c.eta,
        transitLabel: c.days,
        capacityLabel: c.cap,
        rateUsd: baseAirRate + c.delta,
      })),
    ];
  }

  if (modeId === 'Land') {
    const landFleets = [
      { vessel: 'KPL EuroRail Express #14', carrier: 'KPL Intermodal', days: '5 – 8 Days', cap: '820 TEU', etd: 'Dec 09, 2025', eta: 'Dec 15, 2025', delta: 0 },
      { vessel: 'Trans-Continental Freight #08', carrier: 'DB Cargo Corridor', days: '6 – 9 Days', cap: '760 TEU', etd: 'Dec 12, 2025', eta: 'Dec 19, 2025', delta: 65 },
      { vessel: 'Atlas Intermodal Convoy #22', carrier: 'EuroRail Freight', days: '5 – 7 Days', cap: '680 TEU', etd: 'Dec 15, 2025', eta: 'Dec 21, 2025', delta: 110 },
      { vessel: 'Prime Rail Shuttle #05', carrier: 'SNCF Logistics', days: '6 – 8 Days', cap: '740 TEU', etd: 'Dec 18, 2025', eta: 'Dec 25, 2025', delta: 45 },
    ];
    const baseLandRate = 1620 + (laneHash % 5) * 85;
    return [
      ...matched,
      ...landFleets.slice(0, 4 - matched.length).map((c, idx) => ({
        id: `dyn-land-${origNorm}-${destNorm}-${idx}`,
        voyageNo: `LND-2025-${710 + idx}`,
        vessel: c.vessel,
        carrier: c.carrier,
        origin: origCity || 'Origin',
        destination: destCity || 'Destination',
        mode: 'Land',
        etd: c.etd,
        eta: c.eta,
        transitLabel: c.days,
        capacityLabel: c.cap,
        rateUsd: baseLandRate + c.delta,
      })),
    ];
  }

  const oceanFleets = [
    { vessel: 'MV Ocean Dream', carrier: 'KPL Maritime Line', days: '14 – 18 Days', cap: '1,200 TEU', etd: 'Dec 10, 2025', eta: 'Dec 26, 2025', delta: 0 },
    { vessel: 'MV Global Star', carrier: 'Maersk Alliance', days: '15 – 19 Days', cap: '1,200 TEU', etd: 'Dec 14, 2025', eta: 'Dec 31, 2025', delta: 30 },
    { vessel: 'MV Pacific Trader', carrier: 'COSCO Maritime', days: '15 – 20 Days', cap: '1,100 TEU', etd: 'Dec 17, 2025', eta: 'Jan 03, 2026', delta: 20 },
    { vessel: 'MV Sunrise', carrier: 'ONE Alliance', days: '16 – 20 Days', cap: '1,100 TEU', etd: 'Dec 20, 2025', eta: 'Jan 06, 2026', delta: 10 },
  ];
  const baseOceanRate = 1980 + (laneHash % 7) * 90;
  return [
    ...matched,
    ...oceanFleets.slice(0, 4 - matched.length).map((c, idx) => ({
      id: `dyn-ocn-${origNorm}-${destNorm}-${idx}`,
      voyageNo: `SCH-2025-${1210 + idx * 3}`,
      vessel: c.vessel,
      carrier: c.carrier,
      origin: origCity || 'Origin',
      destination: destCity || 'Destination',
      mode: 'Ocean',
      etd: c.etd,
      eta: c.eta,
      transitLabel: c.days,
      capacityLabel: c.cap,
      rateUsd: baseOceanRate + c.delta,
    })),
  ];
}

/**
 * Reusable custom searchable dropdown with inline "Other" manual port entry.
 */
const BookPortDropdown = ({
  id,
  label,
  triggerAriaLabel,
  listboxAriaLabel,
  roleColor = '#EA580C',
  roleSoftBg = '#FFF7ED',
  roleSoftBorder = '#FED7AA',
  value,
  isOpen,
  onToggle,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customPort, setCustomPort] = useState('');
  const searchRef = useRef(null);
  const customRef = useRef(null);
  const activeMeta = BOOK_PORT_DIRECTORY.find(
    (p) => p.label.toLowerCase() === String(value || '').trim().toLowerCase() ||
      p.city.toLowerCase() === splitPortLabel(value).city.toLowerCase()
  );
  const portLocode = activeMeta?.code || 'CUSTOM';

  useEffect(() => {
    if (!isOpen) {
      setCustomMode(false);
      setQuery('');
      return;
    }
    requestAnimationFrame(() => {
      if (customMode) customRef.current?.focus();
      else searchRef.current?.focus();
    });
  }, [isOpen, customMode]);

  const filtered = BOOK_PORT_DIRECTORY.filter((p) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      p.label.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  });

  const handleSubmitCustom = (e) => {
    e?.preventDefault?.();
    const cleaned = customPort.trim();
    if (!cleaned) return;
    onSelect(cleaned);
    setCustomMode(false);
    setCustomPort('');
  };

  return (
    <div style={{ position: 'relative', minWidth: 0 }}>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          fontSize: '12px',
          fontWeight: '700',
          color: '#0F172A',
          marginBottom: '6px',
        }}
      >
        {label} <span style={{ color: '#EA580C' }}>*</span>
      </label>
      <button
        id={id}
        type="button"
        aria-label={triggerAriaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="kpl-book-input-btn"
        style={{
          borderColor: isOpen ? '#FB923C' : '#E2E8F0',
          boxShadow: isOpen ? '0 0 0 3px rgba(249, 115, 22, 0.14)' : 'none',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0, overflow: 'hidden', flex: 1 }}>
          <MapPin size={14.5} color={roleColor} style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: '12.5px',
              fontWeight: '700',
              color: '#0F172A',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {value}
          </span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          <span
            style={{
              fontSize: '9px',
              fontWeight: '800',
              letterSpacing: '0.02em',
              color: roleColor,
              backgroundColor: roleSoftBg,
              border: `1px solid ${roleSoftBorder}`,
              borderRadius: '5px',
              padding: '1px 4px',
            }}
          >
            {portLocode}
          </span>
          <ChevronDown
            size={13}
            color="#64748B"
            style={{
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.16s ease',
            }}
          />
        </span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={listboxAriaLabel}
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            width: '100%',
            minWidth: '236px',
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.15)',
            padding: '8px',
            zIndex: 90,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {!customMode ? (
            <>
              <input
                ref={searchRef}
                type="text"
                placeholder="Search port or country..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && onClose?.()}
                style={{
                  height: '32px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  padding: '0 9px',
                  fontSize: '12px',
                  outline: 'none',
                }}
              />
              <div
                className="kpl-book-scroll"
                style={{ maxHeight: '198px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}
              >
                {filtered.map((item) => {
                  const selected = value === item.label;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => onSelect(item.label)}
                      style={{
                        width: '100%',
                        padding: '7px 9px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: selected ? '#FFF7ED' : 'transparent',
                        color: selected ? '#C2410C' : '#0F172A',
                        fontSize: '12.5px',
                        fontWeight: selected ? '700' : '500',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.label}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                        <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '600' }}>
                          {item.code}
                        </span>
                        {selected && <Check size={13} color="#EA580C" />}
                      </span>
                    </button>
                  );
                })}
                {filtered.length === 0 && (
                  <div style={{ padding: '10px', fontSize: '11.5px', color: '#64748B', textAlign: 'center' }}>
                    No preset port matches "{query}"
                  </div>
                )}
              </div>
              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '5px' }}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    setCustomMode(true);
                    setCustomPort(query);
                  }}
                  style={{
                    width: '100%',
                    padding: '6px 9px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#F8FAFC',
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
                      padding: '1px 7px',
                    }}
                  >
                    Enter port
                  </span>
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmitCustom} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#0F172A' }}>
                  Enter Custom Port
                </span>
                <button
                  type="button"
                  onClick={() => setCustomMode(false)}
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
                  }}
                >
                  <ChevronLeft size={12} /> Back
                </button>
              </div>
              <input
                ref={customRef}
                type="text"
                aria-label={`Enter custom ${label}`}
                placeholder="e.g. Yokohama, Japan"
                value={customPort}
                onChange={(e) => setCustomPort(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && onClose?.()}
                style={{
                  height: '33px',
                  borderRadius: '8px',
                  border: '1.5px solid #FB923C',
                  padding: '0 9px',
                  fontSize: '12px',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={!customPort.trim()}
                style={{
                  height: '30px',
                  borderRadius: '8px',
                  border: 'none',
                  background: customPort.trim()
                    ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                    : '#F1F5F9',
                  color: customPort.trim() ? '#FFFFFF' : '#94A3B8',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: customPort.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                Apply Port
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Reusable custom scrollable dropdown for Commodity Type and Container Type.
 */
const BookOptionDropdown = ({
  id,
  label,
  triggerAriaLabel,
  listboxAriaLabel,
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
  renderSubtleMeta,
}) => (
  <div style={{ position: 'relative', minWidth: 0 }}>
    <label
      htmlFor={id}
      style={{
        display: 'block',
        fontSize: '11.5px',
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: '6px',
        whiteSpace: 'nowrap',
      }}
    >
      {label} <span style={{ color: '#EA580C' }}>*</span>
    </label>
    <button
      id={id}
      type="button"
      aria-label={triggerAriaLabel}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      onClick={onToggle}
      className="kpl-book-input-btn"
      style={{
        height: '38px',
        borderColor: isOpen ? '#FB923C' : '#E2E8F0',
        boxShadow: isOpen ? '0 0 0 3px rgba(249, 115, 22, 0.14)' : 'none',
      }}
    >
      <span
        style={{
          fontSize: '12.5px',
          fontWeight: '600',
          color: '#0F172A',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </span>
      <ChevronDown
        size={13.5}
        color="#64748B"
        style={{
          flexShrink: 0,
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.16s ease',
        }}
      />
    </button>

    {isOpen && (
      <div
        role="listbox"
        aria-label={listboxAriaLabel}
        className="kpl-book-scroll"
        style={{
          position: 'absolute',
          bottom: 'calc(100% + 6px)',
          left: 0,
          width: '100%',
          minWidth: '198px',
          maxHeight: '210px',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '11px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.15)',
          padding: '6px',
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        {options.map((opt) => {
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          const active = value === optLabel;
          return (
            <button
              key={optLabel}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => onSelect(opt)}
              style={{
                width: '100%',
                padding: '6px 9px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: active ? '#FFF7ED' : 'transparent',
                color: active ? '#C2410C' : '#0F172A',
                fontSize: '12px',
                fontWeight: active ? '700' : '500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{optLabel}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {renderSubtleMeta?.(opt)}
                {active && <Check size={12.5} color="#EA580C" />}
              </span>
            </button>
          );
        })}
      </div>
    )}
  </div>
);

export const AdminBookShipmentView = ({
  schedules,
  initialSchedule = null,
  onClearPrefill,
  onNavigateSchedules,
  onConfirmBooking,
  onTrackBooking,
  onManageBookings,
  showToast,
}) => {
  const [originPort, setOriginPort] = useState(() =>
    initialSchedule ? resolveDirectoryPortLabel(initialSchedule.origin) : 'Shanghai, China'
  );
  const [destPort, setDestPort] = useState(() =>
    initialSchedule ? resolveDirectoryPortLabel(initialSchedule.destination) : 'New York, USA'
  );
  const [transportMode, setTransportMode] = useState(() =>
    initialSchedule ? resolveBookModeId(initialSchedule.mode) : 'Ocean'
  );
  const [selectedScheduleId, setSelectedScheduleId] = useState(() =>
    initialSchedule ? `live-${initialSchedule.id}` : BOOK_DEFAULT_OCEAN_SCHEDULES[0].id
  );
  const [commodityType, setCommodityType] = useState(BOOK_COMMODITY_TYPES[0]);
  const [weightKg, setWeightKg] = useState('10,000');
  const [containerTypeId, setContainerTypeId] = useState('20ft-gp');
  const [containerCount, setContainerCount] = useState(1);

  const [openMenu, setOpenMenu] = useState(null); // 'origin' | 'dest' | 'commodity' | 'container' | 'weight' | null
  const [activeStep, setActiveStep] = useState(() => (initialSchedule ? 3 : 1));
  const [swapCount, setSwapCount] = useState(0);
  const [scheduleSort, setScheduleSort] = useState('default'); // 'default' | 'lowest-rate' | 'earliest'
  const [reviewPending, setReviewPending] = useState(null);
  const [reviewConsignee, setReviewConsignee] = useState('Global Trade Imports');
  const [reviewIncoterms, setReviewIncoterms] = useState('CIF');
  const [reviewInsurance, setReviewInsurance] = useState(false);
  const [reviewVerified, setReviewVerified] = useState(true);
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);

  const rootRef = useRef(null);
  const routeRef = useRef(null);
  const schedRef = useRef(null);
  const cargoRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (rootRef.current && !e.target.closest?.('[data-kpl-book-popover-scope="true"]')) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setReviewPending(null);
        setConfirmedReceipt(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const containerOptions = useMemo(
    () => BOOK_CONTAINER_TYPES_BY_MODE[transportMode] || BOOK_CONTAINER_TYPES_BY_MODE.Ocean,
    [transportMode]
  );

  // Sync container type cleanly when mode changes
  useEffect(() => {
    if (!containerOptions.some((c) => c.id === containerTypeId)) {
      setContainerTypeId(containerOptions[0].id);
    }
  }, [containerOptions, containerTypeId]);

  const baseAvailableSchedules = useMemo(
    () => buildDynamicSchedules(originPort, destPort, transportMode, schedules, initialSchedule),
    [originPort, destPort, transportMode, schedules, initialSchedule]
  );

  // Re-sync if an alternate initialSchedule is injected cleanly
  useEffect(() => {
    if (!initialSchedule) return;
    setOriginPort(resolveDirectoryPortLabel(initialSchedule.origin));
    setDestPort(resolveDirectoryPortLabel(initialSchedule.destination));
    setTransportMode(resolveBookModeId(initialSchedule.mode));
    setSelectedScheduleId(`live-${initialSchedule.id}`);
    setActiveStep(3);
  }, [initialSchedule]);

  const availableSchedules = useMemo(() => {
    if (scheduleSort === 'lowest-rate') {
      return [...baseAvailableSchedules].sort((a, b) => a.rateUsd - b.rateUsd);
    }
    return baseAvailableSchedules;
  }, [baseAvailableSchedules, scheduleSort]);

  const lowestRateUsd = useMemo(
    () => Math.min(...baseAvailableSchedules.map((s) => Number(s.rateUsd || 999999))),
    [baseAvailableSchedules]
  );
  const earliestScheduleId = baseAvailableSchedules[0]?.id || '';

  // Keep selected schedule synced when route or mode updates
  useEffect(() => {
    if (!availableSchedules.some((s) => s.id === selectedScheduleId)) {
      setSelectedScheduleId(availableSchedules[0]?.id || '');
    }
  }, [availableSchedules, selectedScheduleId]);

  const selectedSchedule = useMemo(
    () =>
      availableSchedules.find((s) => s.id === selectedScheduleId) ||
      availableSchedules[0],
    [availableSchedules, selectedScheduleId]
  );

  const activeContainerMeta = useMemo(
    () =>
      containerOptions.find((c) => c.id === containerTypeId) || containerOptions[0],
    [containerOptions, containerTypeId]
  );

  // Derived weight vs container payload utilization
  const numericWeightKg = Math.max(0, Number(String(weightKg).replace(/[^\d.]/g, '')) || 0);
  const totalMaxPayloadKg = Math.max(1, (activeContainerMeta?.maxPayloadKg || 24000) * Math.max(1, Number(containerCount || 1)));
  const payloadUtilPct = Math.round((numericWeightKg / totalMaxPayloadKg) * 100);
  const isOverweight = numericWeightKg > totalMaxPayloadKg;

  // Pricing breakdown
  const pricing = useMemo(() => {
    const baseRate = Number(selectedSchedule?.rateUsd || 2450);
    const mult = Number(activeContainerMeta?.multiplier || 1);
    const qty = Math.max(1, Number(containerCount || 1));
    const freightCharge = Math.round(baseRate * mult * qty);
    const docFee = 50;
    return {
      freightCharge,
      docFee,
      totalAmount: freightCharge + docFee,
    };
  }, [selectedSchedule, activeContainerMeta, containerCount]);

  // Resolve origin & destination port codes/labels cleanly for booking payload
  const routeGeo = useMemo(() => {
    const origParsed = splitPortLabel(originPort);
    const destParsed = splitPortLabel(destPort);
    const oMeta = resolvePortMeta(origParsed.city || 'Shanghai');
    const dMeta = resolvePortMeta(destParsed.city || 'New York');
    const oDir = BOOK_PORT_DIRECTORY.find(
      (p) => p.city.toLowerCase() === origParsed.city.toLowerCase()
    );
    const dDir = BOOK_PORT_DIRECTORY.find(
      (p) => p.city.toLowerCase() === destParsed.city.toLowerCase()
    );

    return {
      originCode: oDir?.iso2 || oMeta.iso2 || 'CN',
      destCode: dDir?.iso2 || dMeta.iso2 || 'US',
      originLocode: oDir?.code || 'ORIGIN',
      destLocode: dDir?.code || 'DEST',
      originCity: origParsed.city || 'Origin',
      originCountry: origParsed.country || oDir?.country || '',
      destCity: destParsed.city || 'Destination',
      destCountry: destParsed.country || dDir?.country || '',
    };
  }, [originPort, destPort]);

  const samePortConflict =
    splitPortLabel(originPort).city.toLowerCase() ===
    splitPortLabel(destPort).city.toLowerCase();

  const activeModeObj =
    MODE_OPTIONS.find((m) => m.id === transportMode) || MODE_OPTIONS[0];

  const handleSwapPorts = () => {
    const nextOrigin = destPort;
    const nextDest = originPort;
    setOriginPort(nextOrigin);
    setDestPort(nextDest);
    setSwapCount((n) => n + 1);
    setOpenMenu(null);
    setActiveStep(2);
    showToast?.(`Swapped lane: ${splitPortLabel(nextOrigin).city} → ${splitPortLabel(nextDest).city}`);
  };

  const handleStepJump = (stepId) => {
    setActiveStep(stepId);
    const targetRef =
      stepId === 1
        ? routeRef
        : stepId === 2
          ? schedRef
          : stepId === 3
            ? cargoRef
            : summaryRef;
    targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleResetForm = () => {
    onClearPrefill?.();
    setOriginPort('Shanghai, China');
    setDestPort('New York, USA');
    setTransportMode('Ocean');
    setSelectedScheduleId(BOOK_DEFAULT_OCEAN_SCHEDULES[0].id);
    setCommodityType(BOOK_COMMODITY_TYPES[0]);
    setWeightKg('10,000');
    setContainerTypeId('20ft-gp');
    setContainerCount(1);
    setScheduleSort('default');
    setOpenMenu(null);
    setReviewPending(null);
    setReviewConsignee('Global Trade Imports');
    setReviewIncoterms('CIF');
    setReviewInsurance(false);
    setReviewVerified(true);
    setActiveStep(1);
    showToast?.('Booking form reset to defaults');
  };

  const handleSubmitBooking = () => {
    const parsedWeight = Number(String(weightKg).replace(/[^\d.]/g, ''));
    if (!originPort.trim() || !destPort.trim() || samePortConflict) {
      showToast?.('Please select distinct Origin and Destination ports');
      setActiveStep(1);
      return;
    }
    if (!parsedWeight || parsedWeight <= 0) {
      showToast?.('Please enter a valid shipment weight (kg)');
      setActiveStep(3);
      return;
    }
    if (!selectedSchedule) {
      showToast?.('Please choose an available shipping schedule');
      setActiveStep(2);
      return;
    }

    setActiveStep(4);
    setReviewVerified(true);
    setReviewPending({
      parsedWeight,
      modeLabel: activeModeObj.label,
      modeFull: activeModeObj.modeFull,
      origin: routeGeo.originCity,
      originCountry: routeGeo.originCountry,
      originCode: routeGeo.originCode,
      originLocode: routeGeo.originLocode,
      destination: routeGeo.destCity,
      destinationCountry: routeGeo.destCountry,
      destinationCode: routeGeo.destCode,
      destinationLocode: routeGeo.destLocode,
      schedule: selectedSchedule,
      commodityType,
      containerCount,
      containerLabel: activeContainerMeta.label,
      payloadUtilPct,
      freightCharge: pricing.freightCharge,
      docFee: pricing.docFee,
    });
  };

  const handleProceedToBook = () => {
    if (!reviewPending) return;
    if (!reviewConsignee.trim()) {
      showToast?.('Please enter a Consignee / Client name');
      return;
    }
    if (!reviewVerified) {
      showToast?.('Please verify the shipment summary checkbox before proceeding');
      return;
    }

    const insuranceFee = reviewInsurance ? 75 : 0;
    const totalAmount = reviewPending.freightCharge + reviewPending.docFee + insuranceFee;
    const bookingRef = `BKG-2025-${String(Math.floor(1000 + Math.random() * 8999))}`;

    const created = onConfirmBooking?.({
      bookingRef,
      consignee: reviewConsignee.trim(),
      incoterms: reviewIncoterms,
      origin: reviewPending.origin,
      originCountry: reviewPending.originCountry,
      originCode: reviewPending.originCode,
      destination: reviewPending.destination,
      destinationCountry: reviewPending.destinationCountry,
      destinationCode: reviewPending.destinationCode,
      mode: reviewPending.modeFull,
      carrier: `${reviewPending.schedule.carrier} · ${reviewPending.schedule.vessel}`,
      voyageNo: reviewPending.schedule.voyageNo,
      scheduleSourceId: reviewPending.schedule.sourceId || null,
      etd: reviewPending.schedule.etd,
      eta: reviewPending.schedule.eta,
      commodityType: reviewPending.commodityType,
      weightKg: `${reviewPending.parsedWeight.toLocaleString('en-US')} kg · ${reviewPending.containerCount}x ${reviewPending.containerLabel}`,
      containerCount: reviewPending.containerCount,
      containerLabel: reviewPending.containerLabel,
      totalUsd: totalAmount,
    });

    const receiptPayload = {
      bookingRef,
      shipment: created,
      consignee: reviewConsignee.trim(),
      incoterms: reviewIncoterms,
      insuranceAdded: reviewInsurance,
      vessel: reviewPending.schedule.vessel,
      route: `${reviewPending.origin} → ${reviewPending.destination}`,
      etd: reviewPending.schedule.etd,
      eta: reviewPending.schedule.eta,
      mode: reviewPending.modeLabel,
      commodityType: reviewPending.commodityType,
      containerSummary: `${reviewPending.containerCount} × ${reviewPending.containerLabel}`,
      weightKg: `${reviewPending.parsedWeight.toLocaleString('en-US')} kg`,
      totalAmount,
    };

    setReviewPending(null);
    setConfirmedReceipt(receiptPayload);
  };

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <style>{`
        .kpl-book-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.92fr) minmax(305px, 1fr);
          gap: 15px;
          align-items: stretch;
        }
        .kpl-book-route-grid {
          display: grid;
          grid-template-columns: minmax(202px, 1.08fr) 32px minmax(194px, 1fr) minmax(192px, auto);
          gap: 8px;
          align-items: end;
        }
        .kpl-book-bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.12fr) minmax(235px, 0.96fr) minmax(176px, 0.72fr);
          gap: 14px;
          align-items: stretch;
        }
        .kpl-book-input-btn {
          width: 100%;
          height: 40px;
          padding: 0 8px;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
          background-color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
          cursor: pointer;
          transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
        }
        .kpl-book-input-btn:hover {
          border-color: #CBD5E1;
          background-color: #FAFBFD;
        }
        .kpl-book-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
        }
        .kpl-book-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .kpl-book-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 9999px;
        }
        .kpl-book-sched-row {
          transition: background-color 0.14s ease, box-shadow 0.14s ease;
        }
        .kpl-book-sched-row:hover {
          background-color: #FFF9F4 !important;
        }
        .kpl-book-sched-row[aria-selected="true"] {
          background-color: #FFF4EB !important;
          box-shadow: inset 3.5px 0 0 #EA580C;
        }
        @media (max-width: 1219px) {
          .kpl-book-route-grid {
            grid-template-columns: minmax(0, 1fr) 36px minmax(0, 1fr);
          }
          .kpl-book-mode-col {
            grid-column: 1 / -1;
          }
        }
        @media (max-width: 1180px) {
          .kpl-book-bottom-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 1080px) {
          .kpl-book-split-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 700px) {
          .kpl-book-route-grid {
            grid-template-columns: 1fr;
          }
          .kpl-book-bottom-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Pre-filled Schedule Redirect Banner when launched from Shipping Schedules */}
      {initialSchedule && (
        <div
          aria-label="Prefilled Schedule Notice"
          style={{
            padding: '8px 14px',
            borderRadius: '11px',
            background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
            border: '1px solid #FED7AA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#9A3412', fontWeight: '700' }}>
            <CheckCircle2 size={15} color="#EA580C" />
            <span>
              Selected from Shipping Schedules:{' '}
              <strong style={{ color: '#0F172A' }}>{initialSchedule.voyageNo}</strong> ·{' '}
              {initialSchedule.vessel} ({initialSchedule.origin} → {initialSchedule.destination}, ETD {initialSchedule.etd})
            </span>
          </span>
          <button
            type="button"
            onClick={handleResetForm}
            style={{
              border: '1px solid #FDBA74',
              backgroundColor: '#FFFFFF',
              color: '#C2410C',
              borderRadius: '9999px',
              padding: '2.5px 9px',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Clear Prefill
          </button>
        </div>
      )}

      {/* ================================================================
          ROW 1: 4-STEP INTERACTIVE TELEMETRY PROGRESS STEPPER
          ================================================================ */}
      <section
        aria-label="Booking Progress Steps"
        className="kpl-admin-card"
        style={{
          padding: '9px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          flexWrap: 'wrap',
        }}
      >
        {WIZARD_STEPS.map((step, idx) => {
          const isCurrent = activeStep === step.id;
          const isDone = activeStep > step.id;
          const stepSubText =
            step.id === 1
              ? `${routeGeo.originCity} → ${routeGeo.destCity}`
              : step.id === 2
                ? selectedSchedule?.vessel || 'Pick schedule'
                : step.id === 3
                  ? `${weightKg} kg · ${containerCount}×`
                  : formatUsd(pricing.totalAmount);

          return (
            <React.Fragment key={step.id}>
              <motion.button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => handleStepJump(step.id)}
                style={{
                  border: isCurrent ? '1px solid #FED7AA' : '1px solid transparent',
                  background: isCurrent
                    ? 'linear-gradient(135deg, #FFFDFB 0%, #FFF7ED 100%)'
                    : 'transparent',
                  padding: '5px 9px 5px 7px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  borderRadius: '11px',
                  boxShadow: isCurrent ? '0 3px 10px rgba(234, 88, 12, 0.08)' : 'none',
                  textAlign: 'left',
                  transition: 'all 0.16s ease',
                }}
              >
                <span
                  style={{
                    width: '27px',
                    height: '27px',
                    borderRadius: '50%',
                    background:
                      isCurrent || isDone
                        ? 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)'
                        : '#E2E8F0',
                    color: isCurrent || isDone ? '#FFFFFF' : '#475569',
                    fontSize: '12px',
                    fontWeight: '800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: isCurrent
                      ? 'inset 0 1px 1.5px rgba(255,255,255,0.4), 0 0 0 3px #FFEDD5, 0 4px 10px rgba(234, 88, 12, 0.25)'
                      : isDone
                        ? '0 2px 6px rgba(234, 88, 12, 0.2)'
                        : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isDone ? <Check size={13.5} strokeWidth={2.8} /> : step.id}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                  <span
                    style={{
                      fontSize: '12.5px',
                      fontWeight: isCurrent ? '800' : '700',
                      color: isCurrent ? '#0F172A' : '#334155',
                      whiteSpace: 'nowrap',
                      lineHeight: 1.2,
                    }}
                  >
                    {step.title}
                  </span>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '600',
                      color: isCurrent ? '#C2410C' : '#64748B',
                      whiteSpace: 'nowrap',
                      lineHeight: 1.15,
                    }}
                  >
                    {stepSubText}
                  </span>
                </span>
              </motion.button>

              {idx < WIZARD_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    minWidth: '22px',
                    height: '2.5px',
                    borderRadius: '9999px',
                    backgroundColor: '#F1F5F9',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: isDone ? '100%' : isCurrent ? '45%' : '0%',
                      background: 'linear-gradient(90deg, #FF7B24 0%, #FDBA74 100%)',
                      borderRadius: '9999px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}

        <span
          style={{
            fontSize: '10px',
            fontWeight: '700',
            color: samePortConflict ? '#DC2626' : '#15803D',
            backgroundColor: samePortConflict ? '#FEF2F2' : '#ECFDF5',
            border: samePortConflict ? '1px solid #FECACA' : '1px solid #BBF7D0',
            borderRadius: '9999px',
            padding: '3px 8px',
            whiteSpace: 'nowrap',
          }}
        >
          Step {activeStep}/4 · {samePortConflict ? 'Distinct ports needed' : 'Ready'}
        </span>
      </section>

      {/* ================================================================
          ROW 2: SHIPMENT DETAILS (LEFT) | SCHEDULE FORECAST CARD (RIGHT)
          ================================================================ */}
      <div className="kpl-book-split-grid">
        <section
          ref={routeRef}
          data-kpl-book-popover-scope="true"
          aria-label="Shipment Details"
          className="kpl-admin-card"
          style={{
            padding: '14px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            overflow: 'visible',
          }}
        >
          {/* Card Header with Quick Trade Lane Chips */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <BookSectionIconBadge Icon={Ship} />
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                Shipment Details
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', marginRight: '2px' }}>
                Popular Lanes:
              </span>
              {POPULAR_CORRIDORS.map((lane) => {
                const laneActive = originPort === lane.origin && destPort === lane.dest;
                return (
                  <button
                    key={lane.id}
                    type="button"
                    aria-pressed={laneActive}
                    onClick={() => {
                      setOriginPort(lane.origin);
                      setDestPort(lane.dest);
                      setOpenMenu(null);
                      setActiveStep(2);
                      showToast?.(`Route set: ${lane.origin} → ${lane.dest}`);
                    }}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '9999px',
                      border: laneActive ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: laneActive ? '#FFF7ED' : '#FAFBFD',
                      color: laneActive ? '#C2410C' : '#475569',
                      fontSize: '10.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    {lane.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="kpl-book-route-grid">
            {/* Origin Port */}
            <BookPortDropdown
              id="kpl-book-origin"
              label="Origin Port"
              triggerAriaLabel="Select Origin Port"
              listboxAriaLabel="Origin Port Options"
              roleColor="#EA580C"
              roleSoftBg="#FFF7ED"
              roleSoftBorder="#FED7AA"
              value={originPort}
              isOpen={openMenu === 'origin'}
              onClose={() => setOpenMenu(null)}
              onToggle={() => setOpenMenu((p) => (p === 'origin' ? null : 'origin'))}
              onSelect={(val) => {
                setOriginPort(val);
                setOpenMenu(null);
                setActiveStep(2);
              }}
            />

            {/* Spring-Animated Swap Control */}
            <motion.button
              type="button"
              aria-label="Swap Origin and Destination Ports"
              title="Swap Origin & Destination"
              whileHover={{ scale: 1.06, borderColor: '#FB923C', color: '#EA580C', backgroundColor: '#FFF7ED' }}
              whileTap={{ scale: 0.94 }}
              onClick={handleSwapPorts}
              style={{
                width: '32px',
                height: '40px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FAFBFD',
                color: '#475569',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
              }}
            >
              <motion.span
                animate={{ rotate: swapCount * 180 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                style={{ display: 'inline-flex' }}
              >
                <ArrowLeftRight size={14} />
              </motion.span>
            </motion.button>

            {/* Destination Port */}
            <BookPortDropdown
              id="kpl-book-dest"
              label="Destination Port"
              triggerAriaLabel="Select Destination Port"
              listboxAriaLabel="Destination Port Options"
              roleColor="#16A34A"
              roleSoftBg="#ECFDF5"
              roleSoftBorder="#BBF7D0"
              value={destPort}
              isOpen={openMenu === 'dest'}
              onClose={() => setOpenMenu(null)}
              onToggle={() => setOpenMenu((p) => (p === 'dest' ? null : 'dest'))}
              onSelect={(val) => {
                setDestPort(val);
                setOpenMenu(null);
                setActiveStep(2);
              }}
            />

            {/* Transport Mode Segmented Selector */}
            <div className="kpl-book-mode-col" style={{ minWidth: 0 }}>
              <span
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#0F172A',
                  marginBottom: '6px',
                }}
              >
                Transport Mode <span style={{ color: '#EA580C' }}>*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Transport Mode"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '5px',
                }}
              >
                {MODE_OPTIONS.map((m) => {
                  const IconComp = m.Icon;
                  const active = transportMode === m.id;
                  return (
                    <motion.button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      whileHover={{ y: -1.5 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setTransportMode(m.id);
                        setActiveStep(2);
                      }}
                      style={{
                        height: '40px',
                        padding: '0 8px',
                        borderRadius: '10px',
                        border: active ? '1px solid #EA580C' : '1px solid #E2E8F0',
                        background: active
                          ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                          : 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%)',
                        color: active ? '#FFFFFF' : '#0F172A',
                        fontSize: '12px',
                        fontWeight: '700',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                        boxShadow: active
                          ? 'inset 0 1px 0 rgba(255,255,255,0.32), 0 5px 14px rgba(234, 88, 12, 0.28)'
                          : '0 1px 3px rgba(15, 23, 42, 0.03)',
                        transition: 'border-color 0.16s ease, box-shadow 0.16s ease',
                      }}
                    >
                      <IconComp size={14} />
                      <span>{m.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Corridor Summary Strip */}
          <div
            style={{
              padding: '6px 11px',
              borderRadius: '9px',
              backgroundColor: samePortConflict ? '#FEF2F2' : '#FAFBFD',
              border: samePortConflict ? '1px solid #FECACA' : '1px solid #EEF2F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '11px',
            }}
          >
            <span style={{ fontWeight: '600', color: samePortConflict ? '#DC2626' : '#475569', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              {samePortConflict ? (
                'Origin and Destination must be different ports to quote schedules.'
              ) : (
                <>
                  <strong style={{ color: '#0F172A' }}>{routeGeo.originLocode}</strong>
                  <span style={{ color: '#CBD5E1' }}>──</span>
                  <span style={{ color: '#EA580C', fontWeight: '700' }}>{activeModeObj.modeFull}</span>
                  <span style={{ color: '#CBD5E1' }}>──▶</span>
                  <strong style={{ color: '#0F172A' }}>{routeGeo.destLocode}</strong>
                  <span style={{ color: '#94A3B8' }}>·</span>
                  <span>
                    <strong style={{ color: '#0F172A' }}>{availableSchedules.length}</strong> live schedules available
                  </span>
                </>
              )}
            </span>

            {!samePortConflict && (
              <button
                type="button"
                onClick={() => handleStepJump(2)}
                style={{
                  border: '1px solid #FED7AA',
                  backgroundColor: '#FFF7ED',
                  color: '#C2410C',
                  borderRadius: '9999px',
                  padding: '2px 8px',
                  fontSize: '10.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Compare {availableSchedules.length} Rates ↓
              </button>
            )}
          </div>
        </section>

        {/* Right Highlight Card: Interactive Schedule Forecast & Quick Earliest Selector */}
        <section
          aria-label="Estimated Transit and Departure"
          className="kpl-admin-card"
          style={{
            padding: '15px 18px',
            background: 'linear-gradient(135deg, #FFFDFB 0%, #FFF5EC 100%)',
            border: '1px solid #F3E2D2',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top Metric: Estimated Transit Time */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
                  boxShadow: 'inset 0 1.5px 2px rgba(255,255,255,0.45), 0 0 0 3px rgba(255, 138, 61, 0.16), 0 4px 10px rgba(234, 88, 12, 0.24)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Clock size={17} color="#FFFFFF" />
              </span>
              <div>
                <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569' }}>
                  Estimated Transit Time
                </div>
                <div style={{ fontSize: '19px', fontWeight: '800', color: '#0F172A', lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
                  {selectedSchedule?.transitLabel || '18 – 22 Days'}
                </div>
              </div>
            </div>

            <span
              style={{
                fontSize: '10px',
                fontWeight: '700',
                color: transportMode === 'Air' ? '#1D4ED8' : transportMode === 'Land' ? '#15803D' : '#C2410C',
                backgroundColor: transportMode === 'Air' ? '#EFF6FF' : transportMode === 'Land' ? '#ECFDF5' : '#FFF7ED',
                border: `1px solid ${transportMode === 'Air' ? '#BFDBFE' : transportMode === 'Land' ? '#BBF7D0' : '#FED7AA'}`,
                borderRadius: '9999px',
                padding: '2.5px 8px',
                whiteSpace: 'nowrap',
              }}
            >
              {transportMode === 'Air' ? 'Express Air' : transportMode === 'Land' ? 'Rail Corridor' : 'Mainliner'}
            </span>
          </div>

          <div style={{ height: '1px', backgroundColor: '#EFE1D3' }} />

          {/* Bottom Interactive Metric: Next Available Departure + Earliest Selector */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <span
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
                  boxShadow: 'inset 0 1.5px 2px rgba(255,255,255,0.45), 0 0 0 3px rgba(255, 138, 61, 0.16), 0 4px 10px rgba(234, 88, 12, 0.24)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Calendar size={17} color="#FFFFFF" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569' }}>
                  Next Available Departure
                </div>
                <div style={{ fontSize: '18.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                  {selectedSchedule?.etd || 'Dec 10, 2025'}
                </div>
                <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedSchedule?.vessel} · ${(selectedSchedule?.rateUsd || 2450).toLocaleString('en-US')}
                </div>
              </div>
            </div>

            {availableSchedules[0] && (
              selectedSchedule?.id === availableSchedules[0].id ? (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '700',
                    color: '#15803D',
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #BBF7D0',
                    borderRadius: '9999px',
                    padding: '3px 8px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Earliest ✓
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedScheduleId(availableSchedules[0].id);
                    setActiveStep(3);
                    showToast?.(`Selected earliest sailing: ${availableSchedules[0].vessel} (${availableSchedules[0].etd})`);
                  }}
                  style={{
                    padding: '4px 9px',
                    borderRadius: '9999px',
                    border: '1px solid #FDBA74',
                    backgroundColor: '#FFFFFF',
                    color: '#EA580C',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Pick Earliest ↗
                </button>
              )
            )}
          </div>
        </section>
      </div>

      {/* ================================================================
          ROW 3: AVAILABLE SHIPPING SCHEDULES (FULL WIDTH INTERACTIVE TABLE)
          ================================================================ */}
      <section
        ref={schedRef}
        aria-label="Available Shipping Schedules"
        className="kpl-admin-card"
        style={{
          padding: '15px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <BookSectionIconBadge Icon={Calendar} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                  Available Shipping Schedules
                </h2>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '700',
                    color: '#C2410C',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    borderRadius: '9999px',
                    padding: '1.5px 8px',
                  }}
                >
                  {availableSchedules.length} Sailings
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* Quick Interactive Sort Toggle */}
            <div
              role="group"
              aria-label="Sort Available Schedules"
              style={{
                display: 'inline-flex',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '9px',
                padding: '2.5px',
                gap: '2px',
              }}
            >
              {[
                { id: 'default', label: 'Earliest' },
                { id: 'lowest-rate', label: 'Best Rate' },
              ].map((sOpt) => {
                const activeSort = scheduleSort === sOpt.id;
                return (
                  <button
                    key={sOpt.id}
                    type="button"
                    aria-pressed={activeSort}
                    onClick={() => setScheduleSort(sOpt.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: activeSort ? '#EA580C' : 'transparent',
                      color: activeSort ? '#FFFFFF' : '#64748B',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    {sOpt.label}
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1, borderColor: '#FB923C', color: '#EA580C', backgroundColor: '#FFF7ED' }}
              whileTap={{ scale: 0.98 }}
              onClick={onNavigateSchedules}
              style={{
                padding: '6px 12px',
                borderRadius: '9px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
                transition: 'all 0.14s ease',
              }}
            >
              <span>View Complete Schedule</span>
              <ArrowRight size={13} />
            </motion.button>
          </div>
        </div>

        <div
          style={{
            overflowX: 'auto',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '680px',
              fontSize: '12.5px',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                {['Select', 'Vessel Name', 'Route', 'Departure', 'Arrival', 'Capacity', 'Rate (USD)'].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    style={{
                      padding: '10px 12px',
                      textAlign: h === 'Select' ? 'center' : h === 'Rate (USD)' ? 'right' : 'left',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      color: '#475569',
                      textTransform: 'uppercase',
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {availableSchedules.map((row) => {
                const selected = selectedSchedule?.id === row.id;
                const isBestRate = Number(row.rateUsd) === lowestRateUsd;
                const isEarliest = row.id === earliestScheduleId;
                return (
                  <tr
                    key={row.id}
                    role="row"
                    aria-selected={selected}
                    className="kpl-book-sched-row"
                    onClick={() => {
                      setSelectedScheduleId(row.id);
                      setActiveStep(3);
                    }}
                    style={{
                      backgroundColor: selected ? '#FFF4EB' : '#FFFFFF',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      <span
                        role="radio"
                        aria-checked={selected}
                        aria-label={`Select ${row.vessel}`}
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: selected ? '2px solid #EA580C' : '2px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          boxShadow: selected ? '0 0 0 3px #FFEDD5' : 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        {selected && (
                          <span
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: '#EA580C',
                            }}
                          />
                        )}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                        <span style={{ fontWeight: '800', color: '#0F172A' }}>{row.vessel}</span>
                        {isBestRate && (
                          <span
                            style={{
                              fontSize: '9.5px',
                              fontWeight: '700',
                              color: '#15803D',
                              backgroundColor: '#ECFDF5',
                              border: '1px solid #BBF7D0',
                              borderRadius: '9999px',
                              padding: '1px 6px',
                            }}
                          >
                            Best Rate
                          </span>
                        )}
                        {!isBestRate && isEarliest && (
                          <span
                            style={{
                              fontSize: '9.5px',
                              fontWeight: '700',
                              color: '#1D4ED8',
                              backgroundColor: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              borderRadius: '9999px',
                              padding: '1px 6px',
                            }}
                          >
                            Earliest
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', marginTop: '1px' }}>
                        {row.carrier} · {row.voyageNo}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#334155', fontWeight: '600', whiteSpace: 'nowrap' }}>
                      {row.origin} → {row.destination}
                    </td>
                    <td style={{ padding: '10px 12px', color: '#0F172A', fontWeight: '600', whiteSpace: 'nowrap' }}>
                      {row.etd}
                    </td>
                    <td style={{ padding: '10px 12px', color: '#334155', fontWeight: '500', whiteSpace: 'nowrap' }}>
                      {row.eta}
                    </td>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '600',
                          color: '#334155',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '7px',
                          padding: '2px 7px',
                        }}
                      >
                        {row.capacityLabel}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '10px 12px',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ fontWeight: '800', fontSize: '13.5px', color: selected ? '#EA580C' : '#0F172A' }}>
                        ${row.rateUsd.toLocaleString('en-US')}
                      </span>
                      {selected && (
                        <span
                          style={{
                            marginLeft: '6px',
                            fontSize: '9.5px',
                            fontWeight: '700',
                            color: '#FFFFFF',
                            backgroundColor: '#EA580C',
                            borderRadius: '9999px',
                            padding: '1.5px 6px',
                          }}
                        >
                          Selected
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================================================
          ROW 4: CARGO INFO | CONTAINER DETAILS | PRICE SUMMARY | CTA ACTIONS
          ================================================================ */}
      <div className="kpl-book-bottom-grid" data-kpl-book-popover-scope="true">
        {/* CARD 1: Cargo Information */}
        <section
          ref={cargoRef}
          aria-label="Cargo Information"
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookSectionIconBadge Icon={Box} />
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Cargo Information
              </h2>
            </div>
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: '700',
                color: commodityType.includes('Cold') ? '#1D4ED8' : '#64748B',
                backgroundColor: commodityType.includes('Cold') ? '#EFF6FF' : '#F8FAFC',
                border: commodityType.includes('Cold') ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
                borderRadius: '9999px',
                padding: '2px 7px',
                whiteSpace: 'nowrap',
              }}
            >
              {commodityType.includes('Cold') ? 'Cold Chain' : 'Dry Cargo'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)', gap: '10px', alignItems: 'end' }}>
            <BookOptionDropdown
              id="kpl-book-commodity"
              label="Commodity Type"
              triggerAriaLabel="Select Commodity Type"
              listboxAriaLabel="Commodity Type Options"
              value={commodityType}
              options={BOOK_COMMODITY_TYPES}
              isOpen={openMenu === 'commodity'}
              onToggle={() => setOpenMenu((p) => (p === 'commodity' ? null : 'commodity'))}
              onSelect={(opt) => {
                setCommodityType(opt);
                setOpenMenu(null);
                setActiveStep(4);
              }}
            />

            {/* Weight (kg) Editable + Unit Tag + Quick-Pick Presets */}
            <div style={{ position: 'relative', minWidth: 0 }}>
              <label
                htmlFor="kpl-book-weight"
                style={{
                  display: 'block',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#0F172A',
                  marginBottom: '6px',
                  whiteSpace: 'nowrap',
                }}
              >
                Weight (kg) <span style={{ color: '#EA580C' }}>*</span>
              </label>
              <div
                style={{
                  height: '38px',
                  borderRadius: '10px',
                  border: isOverweight
                    ? '1.5px solid #DC2626'
                    : openMenu === 'weight'
                      ? '1px solid #FB923C'
                      : '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  boxShadow: openMenu === 'weight' ? '0 0 0 3px rgba(249, 115, 22, 0.14)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 5px 0 10px',
                  gap: '3px',
                }}
              >
                <input
                  id="kpl-book-weight"
                  type="text"
                  inputMode="numeric"
                  aria-label="Cargo Weight in kilograms"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  onFocus={() => setActiveStep(3)}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: '#0F172A',
                    outline: 'none',
                    minWidth: 0,
                  }}
                />
                <span style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', flexShrink: 0 }}>
                  kg
                </span>
                <button
                  type="button"
                  aria-label="Toggle weight presets"
                  aria-expanded={openMenu === 'weight'}
                  onClick={() => setOpenMenu((p) => (p === 'weight' ? null : 'weight'))}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    padding: '4px 2px',
                    flexShrink: 0,
                  }}
                >
                  <ChevronDown size={13.5} />
                </button>
              </div>

              {openMenu === 'weight' && (
                <div
                  role="listbox"
                  aria-label="Weight Preset Options"
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 6px)',
                    left: 0,
                    width: '100%',
                    minWidth: '132px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.14)',
                    padding: '5px',
                    zIndex: 90,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  {BOOK_WEIGHT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      role="option"
                      aria-selected={weightKg === preset}
                      onClick={() => {
                        setWeightKg(preset);
                        setOpenMenu(null);
                        setActiveStep(4);
                      }}
                      style={{
                        width: '100%',
                        padding: '6px 8px',
                        borderRadius: '7px',
                        border: 'none',
                        backgroundColor: weightKg === preset ? '#FFF7ED' : 'transparent',
                        color: weightKg === preset ? '#C2410C' : '#0F172A',
                        fontSize: '12px',
                        fontWeight: weightKg === preset ? '700' : '500',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{preset} kg</span>
                      {weightKg === preset && <Check size={12} color="#EA580C" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Payload Capacity Utilization Gauge */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', fontWeight: '600' }}>
              <span style={{ color: isOverweight ? '#DC2626' : '#64748B' }}>
                {isOverweight ? 'Exceeds container capacity' : 'Payload utilization'}
              </span>
              <span style={{ color: isOverweight ? '#DC2626' : '#15803D', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                {payloadUtilPct}% ({totalMaxPayloadKg.toLocaleString('en-US')} kg max)
              </span>
            </div>
            <div style={{ height: '4px', borderRadius: '9999px', backgroundColor: '#EEF2F6', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, Math.max(6, payloadUtilPct))}%`,
                  borderRadius: '9999px',
                  backgroundColor: isOverweight ? '#DC2626' : payloadUtilPct > 85 ? '#F59E0B' : '#16A34A',
                  transition: 'width 0.25s ease, background-color 0.2s ease',
                }}
              />
            </div>
          </div>
        </section>

        {/* CARD 2: Container Details */}
        <section
          aria-label="Container Details"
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookSectionIconBadge Icon={Package} />
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Container Details
              </h2>
            </div>
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: '700',
                color: '#C2410C',
                backgroundColor: '#FFF7ED',
                border: '1px solid #FED7AA',
                borderRadius: '9999px',
                padding: '2px 7px',
                whiteSpace: 'nowrap',
              }}
            >
              {activeContainerMeta.multiplier}x Rate
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)', gap: '10px', alignItems: 'end' }}>
            <BookOptionDropdown
              id="kpl-book-container-type"
              label={transportMode === 'Air' ? 'ULD / Unit Type' : 'Container Type'}
              triggerAriaLabel="Select Container Type"
              listboxAriaLabel="Container Type Options"
              value={activeContainerMeta.label}
              options={containerOptions}
              isOpen={openMenu === 'container'}
              onToggle={() => setOpenMenu((p) => (p === 'container' ? null : 'container'))}
              onSelect={(opt) => {
                setContainerTypeId(opt.id);
                setOpenMenu(null);
                setActiveStep(4);
              }}
              renderSubtleMeta={(opt) => (
                <span style={{ fontSize: '10px', color: '#64748B', fontWeight: '600' }}>
                  {opt.multiplier}x
                </span>
              )}
            />

            {/* No. of Containers Stepper */}
            <div style={{ minWidth: 0 }}>
              <label
                htmlFor="kpl-book-container-qty"
                style={{
                  display: 'block',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#0F172A',
                  marginBottom: '6px',
                  whiteSpace: 'nowrap',
                }}
              >
                No. of Containers <span style={{ color: '#EA580C' }}>*</span>
              </label>
              <div
                style={{
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  display: 'grid',
                  gridTemplateColumns: '32px minmax(0, 1fr) 32px',
                  alignItems: 'center',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  aria-label="Decrease number of containers"
                  onClick={() => {
                    setContainerCount((c) => Math.max(1, c - 1));
                    setActiveStep(4);
                  }}
                  style={{
                    height: '100%',
                    border: 'none',
                    borderRight: '1px solid #EEF2F6',
                    backgroundColor: '#FAFBFD',
                    color: containerCount <= 1 ? '#CBD5E1' : '#EA580C',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: containerCount <= 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Minus size={13} />
                </button>
                <input
                  id="kpl-book-container-qty"
                  type="number"
                  min={1}
                  max={50}
                  aria-label="Number of Containers"
                  value={containerCount}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    setContainerCount(v);
                    setActiveStep(4);
                  }}
                  style={{
                    width: '100%',
                    border: 'none',
                    textAlign: 'center',
                    fontSize: '13px',
                    fontWeight: '800',
                    color: '#0F172A',
                    outline: 'none',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                />
                <button
                  type="button"
                  aria-label="Increase number of containers"
                  onClick={() => {
                    setContainerCount((c) => Math.min(50, c + 1));
                    setActiveStep(4);
                  }}
                  style={{
                    height: '100%',
                    border: 'none',
                    borderLeft: '1px solid #EEF2F6',
                    backgroundColor: '#FAFBFD',
                    color: '#EA580C',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '5px 9px',
              borderRadius: '8px',
              backgroundColor: '#FAFBFD',
              border: '1px solid #EEF2F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '10px',
              fontWeight: '600',
              color: '#64748B',
            }}
          >
            <span>Allocated Units</span>
            <span style={{ color: '#0F172A', fontWeight: '700' }}>
              {containerCount} × {activeContainerMeta.label}
            </span>
          </div>
        </section>

        {/* CARD 3: Price Summary */}
        <section
          ref={summaryRef}
          aria-label="Price Summary"
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '9px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookSectionIconBadge Icon={Receipt} />
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Price Summary
              </h2>
            </div>
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: '700',
                color: '#15803D',
                backgroundColor: '#ECFDF5',
                border: '1px solid #BBF7D0',
                borderRadius: '9999px',
                padding: '2px 7px',
              }}
            >
              USD Quote
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#475569' }}>
              <span>
                Freight Charge
                {(containerCount > 1 || activeContainerMeta.multiplier !== 1) && (
                  <span style={{ fontSize: '10px', color: '#94A3B8', marginLeft: '4px' }}>
                    ({containerCount}×{activeContainerMeta.multiplier}x)
                  </span>
                )}
              </span>
              <strong style={{ color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                {formatUsd(pricing.freightCharge)}
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#475569' }}>
              <span>Documentation Fee</span>
              <strong style={{ color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                {formatUsd(pricing.docFee)}
              </strong>
            </div>
          </div>

          <div
            style={{
              padding: '8px 10px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #FFFBF6 0%, #FFF3E6 100%)',
              border: '1px solid #FED7AA',
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>
              Total Amount
            </span>
            <strong style={{ fontSize: '18.5px', fontWeight: '800', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
              {formatUsd(pricing.totalAmount)}
            </strong>
          </div>
        </section>

        {/* COLUMN 4: Confirm Booking & Reset Form */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <motion.button
            type="button"
            whileHover={{ y: -2, boxShadow: '0 10px 24px rgba(234, 88, 12, 0.34)' }}
            whileTap={{ scale: 0.985 }}
            onClick={handleSubmitBooking}
            style={{
              height: '48px',
              padding: '0 16px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: '800',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              cursor: 'pointer',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.34), 0 8px 20px rgba(234, 88, 12, 0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            <ShieldCheck size={16} />
            <span>Confirm Booking</span>
            <ArrowRight size={15} />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1, borderColor: '#CBD5E1', backgroundColor: '#FAFBFD' }}
            whileTap={{ scale: 0.985 }}
            onClick={handleResetForm}
            style={{
              height: '40px',
              padding: '0 16px',
              borderRadius: '11px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              fontSize: '12.5px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <RotateCcw size={13.5} color="#475569" />
            <span>Reset Form</span>
          </motion.button>

          <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: '600', color: '#64748B' }}>
            Instant allocation · Verified tariff
          </div>
        </div>
      </div>

      {/* ================================================================
          PORTALED PRE-BOOKING REVIEW & VERIFICATION MODAL
          ================================================================ */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {reviewPending && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Review Shipment Booking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setReviewPending(null);
                }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 985,
                  backgroundColor: 'rgba(15, 23, 42, 0.54)',
                  backdropFilter: 'blur(5px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '16px',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  style={{
                    width: '100%',
                    maxWidth: '610px',
                    maxHeight: '92vh',
                    overflowY: 'auto',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 26px 56px rgba(15, 23, 42, 0.26)',
                  }}
                >
                  {/* Modal Header */}
                  <div
                    style={{
                      padding: '16px 20px',
                      background: 'linear-gradient(135deg, #FFFDFB 0%, #FFF5EC 100%)',
                      borderBottom: '1px solid #F3E2D2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)',
                          boxShadow: 'inset 0 1.5px 2px rgba(255,255,255,0.45), 0 0 0 4px rgba(255, 138, 61, 0.16), 0 6px 14px rgba(234, 88, 12, 0.24)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <ShieldCheck size={19} color="#FFFFFF" />
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: '800', color: '#0F172A' }}>
                            Review Shipment Booking
                          </h3>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '700',
                              color: '#C2410C',
                              backgroundColor: '#FFF7ED',
                              border: '1px solid #FED7AA',
                              borderRadius: '9999px',
                              padding: '1.5px 8px',
                            }}
                          >
                            Verify Before Proceeding
                          </span>
                        </div>
                        <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#64748B', fontWeight: '500' }}>
                          Check route corridor, sailing window, cargo parameters, and payable charges.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Close review modal"
                      onClick={() => setReviewPending(null)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '9px',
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

                  {/* Modal Body */}
                  <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Trade Corridor Banner */}
                    <div
                      style={{
                        padding: '11px 14px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #F8FAFC 0%, #FFF9F3 100%)',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Origin</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <strong style={{ fontSize: '13.5px', color: '#0F172A' }}>{reviewPending.origin}</strong>
                          <span style={{ fontSize: '9.5px', fontWeight: '800', color: '#EA580C', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '5px', padding: '1px 5px' }}>
                            {reviewPending.originLocode}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', flex: 1, minWidth: '120px' }}>
                        <span style={{ fontSize: '10px', fontWeight: '700', color: '#EA580C' }}>
                          {reviewPending.modeFull} · {reviewPending.schedule.transitLabel}
                        </span>
                        <div style={{ width: '100%', maxWidth: '170px', height: '2px', background: 'linear-gradient(90deg, #FB923C 0%, #2563EB 100%)', borderRadius: '9999px' }} />
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Destination</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', marginTop: '2px' }}>
                          <span style={{ fontSize: '9.5px', fontWeight: '800', color: '#15803D', backgroundColor: '#ECFDF5', border: '1px solid #BBF7D0', borderRadius: '5px', padding: '1px 5px' }}>
                            {reviewPending.destinationLocode}
                          </span>
                          <strong style={{ fontSize: '13.5px', color: '#0F172A' }}>{reviewPending.destination}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Two-Column Checked Details Summary */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                      <div style={{ padding: '11px 13px', borderRadius: '11px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                          Schedule & Vessel
                        </div>
                        <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '13px' }}>
                          {reviewPending.schedule.vessel}
                        </div>
                        <div style={{ color: '#64748B', fontSize: '11px' }}>
                          {reviewPending.schedule.carrier} · {reviewPending.schedule.voyageNo}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px', paddingTop: '5px', borderTop: '1px dashed #E2E8F0', fontSize: '11.5px' }}>
                          <span style={{ color: '#64748B' }}>ETD: <strong style={{ color: '#0F172A' }}>{reviewPending.schedule.etd}</strong></span>
                          <span style={{ color: '#64748B' }}>ETA: <strong style={{ color: '#0F172A' }}>{reviewPending.schedule.eta}</strong></span>
                        </div>
                      </div>

                      <div style={{ padding: '11px 13px', borderRadius: '11px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                          Cargo & Unit Allocation
                        </div>
                        <div style={{ fontWeight: '800', color: '#0F172A', fontSize: '13px' }}>
                          {reviewPending.commodityType}
                        </div>
                        <div style={{ color: '#64748B', fontSize: '11px' }}>
                          {reviewPending.containerCount} × {reviewPending.containerLabel}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px', paddingTop: '5px', borderTop: '1px dashed #E2E8F0', fontSize: '11.5px' }}>
                          <span style={{ color: '#64748B' }}>Weight: <strong style={{ color: '#0F172A' }}>{reviewPending.parsedWeight.toLocaleString('en-US')} kg</strong></span>
                          <span style={{ color: '#15803D', fontWeight: '700' }}>{reviewPending.payloadUtilPct}% load</span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Consignee, Incoterms & Optional Insurance Controls */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.95fr)', gap: '10px', alignItems: 'end' }}>
                      <div>
                        <label
                          htmlFor="kpl-book-review-consignee"
                          style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}
                        >
                          Consignee / Client Name <span style={{ color: '#EA580C' }}>*</span>
                        </label>
                        <input
                          id="kpl-book-review-consignee"
                          type="text"
                          aria-label="Review Consignee Name"
                          value={reviewConsignee}
                          onChange={(e) => setReviewConsignee(e.target.value)}
                          placeholder="e.g. Global Trade Imports"
                          style={{
                            width: '100%',
                            height: '36px',
                            borderRadius: '9px',
                            border: reviewConsignee.trim() ? '1px solid #CBD5E1' : '1.5px solid #DC2626',
                            padding: '0 10px',
                            fontSize: '12.5px',
                            fontWeight: '600',
                            color: '#0F172A',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                          Incoterms
                        </span>
                        <div role="radiogroup" aria-label="Review Incoterms" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '5px' }}>
                          {['CIF', 'FOB', 'DDP', 'EXW'].map((term) => {
                            const activeTerm = reviewIncoterms === term;
                            return (
                              <button
                                key={term}
                                type="button"
                                role="radio"
                                aria-checked={activeTerm}
                                onClick={() => setReviewIncoterms(term)}
                                style={{
                                  height: '36px',
                                  borderRadius: '8px',
                                  border: activeTerm ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                                  backgroundColor: activeTerm ? '#FFF7ED' : '#FFFFFF',
                                  color: activeTerm ? '#C2410C' : '#334155',
                                  fontSize: '11.5px',
                                  fontWeight: '700',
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

                    {/* Optional Marine Cargo Insurance Toggle + Cost Summary */}
                    <div
                      style={{
                        padding: '11px 13px',
                        borderRadius: '12px',
                        border: '1px solid #FED7AA',
                        background: 'linear-gradient(135deg, #FFFDFB 0%, #FFF7ED 100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={reviewInsurance}
                        aria-label="Add Marine Cargo Insurance"
                        onClick={() => setReviewInsurance((p) => !p)}
                        style={{
                          padding: '7px 10px',
                          borderRadius: '9px',
                          border: reviewInsurance ? '1px solid #FB923C' : '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
                          <span
                            style={{
                              width: '17px',
                              height: '17px',
                              borderRadius: '5px',
                              border: reviewInsurance ? '1px solid #EA580C' : '1.5px solid #CBD5E1',
                              backgroundColor: reviewInsurance ? '#EA580C' : '#FFFFFF',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {reviewInsurance && <Check size={11.5} color="#FFFFFF" strokeWidth={3} />}
                          </span>
                          <span>
                            <span style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
                              Marine Cargo Insurance Coverage
                            </span>
                            <span style={{ display: 'block', fontSize: '10.5px', color: '#64748B' }}>
                              All-risk door-to-port protection & claim waiver
                            </span>
                          </span>
                        </span>
                        <strong style={{ fontSize: '12px', color: reviewInsurance ? '#EA580C' : '#475569' }}>
                          + $ 75.00
                        </strong>
                      </button>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', paddingTop: '2px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                          <span>Freight Charge ({reviewPending.containerCount} × {reviewPending.containerLabel})</span>
                          <strong style={{ color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>{formatUsd(reviewPending.freightCharge)}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                          <span>Documentation Fee</span>
                          <strong style={{ color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>{formatUsd(reviewPending.docFee)}</strong>
                        </div>
                        {reviewInsurance && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#C2410C' }}>
                            <span>Cargo Insurance Protection</span>
                            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{formatUsd(75)}</strong>
                          </div>
                        )}
                        <div style={{ height: '1px', backgroundColor: '#FED7AA', margin: '3px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A' }}>Total Payable Amount</span>
                          <strong style={{ fontSize: '18.5px', fontWeight: '800', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                            {formatUsd(reviewPending.freightCharge + reviewPending.docFee + (reviewInsurance ? 75 : 0))}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Verification Confirmation Check & Modal Actions */}
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        color: '#334155',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={reviewVerified}
                        onChange={(e) => setReviewVerified(e.target.checked)}
                        style={{ accentColor: '#EA580C', width: '15px', height: '15px', cursor: 'pointer' }}
                      />
                      <span>I verify that the route, vessel schedule, cargo weight, and allocation above are accurate.</span>
                    </label>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '9px', paddingTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => setReviewPending(null)}
                        style={{
                          padding: '9px 14px',
                          borderRadius: '10px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Edit Details
                      </button>
                      <motion.button
                        type="button"
                        disabled={!reviewVerified || !reviewConsignee.trim()}
                        whileHover={reviewVerified && reviewConsignee.trim() ? { y: -1 } : undefined}
                        whileTap={reviewVerified && reviewConsignee.trim() ? { scale: 0.985 } : undefined}
                        onClick={handleProceedToBook}
                        style={{
                          padding: '9px 18px',
                          borderRadius: '10px',
                          border: 'none',
                          background: reviewVerified && reviewConsignee.trim()
                            ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                            : '#E2E8F0',
                          color: reviewVerified && reviewConsignee.trim() ? '#FFFFFF' : '#94A3B8',
                          fontSize: '13px',
                          fontWeight: '800',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: reviewVerified && reviewConsignee.trim() ? 'pointer' : 'not-allowed',
                          boxShadow: reviewVerified && reviewConsignee.trim() ? '0 6px 16px rgba(234, 88, 12, 0.28)' : 'none',
                        }}
                      >
                        <ShieldCheck size={15} />
                        <span>Proceed to Book</span>
                        <ArrowRight size={14} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ================================================================
          PORTALED BOOKING CONFIRMATION RECEIPT MODAL
          ================================================================ */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {confirmedReceipt && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Booking Confirmation Receipt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setConfirmedReceipt(null);
                }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 990,
                  backgroundColor: 'rgba(15, 23, 42, 0.5)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '18px',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  style={{
                    width: '100%',
                    maxWidth: '470px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '18px 20px',
                      background: 'linear-gradient(135deg, #ECFDF5 0%, #FFF7ED 100%)',
                      borderBottom: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #34D399 0%, #16A34A 100%)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 6px 14px rgba(22, 163, 74, 0.25)',
                        }}
                      >
                        <CheckCircle2 size={20} color="#FFFFFF" />
                      </span>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                          Shipment Booking Confirmed
                        </h3>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#15803D' }}>
                          Reference: {confirmedReceipt.bookingRef}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Close booking confirmation"
                      onClick={() => setConfirmedReceipt(null)}
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        color: '#64748B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '10px',
                        padding: '12px',
                        borderRadius: '12px',
                        backgroundColor: '#FAFBFD',
                        border: '1px solid #EEF2F6',
                        fontSize: '12px',
                      }}
                    >
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Trade Lane</div>
                        <div style={{ fontWeight: '800', color: '#0F172A', marginTop: '2px' }}>{confirmedReceipt.route}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Carrier & Mode</div>
                        <div style={{ fontWeight: '800', color: '#0F172A', marginTop: '2px' }}>{confirmedReceipt.vessel} ({confirmedReceipt.mode})</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Consignee & Terms</div>
                        <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '2px' }}>
                          {confirmedReceipt.consignee || 'Global Trade Imports'} · {confirmedReceipt.incoterms || 'CIF'}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Departure → Arrival</div>
                        <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '2px' }}>{confirmedReceipt.etd} → {confirmedReceipt.eta}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Allocation & Commodity</div>
                        <div style={{ fontWeight: '700', color: '#0F172A', marginTop: '2px' }}>{confirmedReceipt.containerSummary} · {confirmedReceipt.weightKg}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '10.5px', fontWeight: '600' }}>Insurance Coverage</div>
                        <div style={{ fontWeight: '700', color: confirmedReceipt.insuranceAdded ? '#15803D' : '#64748B', marginTop: '2px' }}>
                          {confirmedReceipt.insuranceAdded ? 'All-Risk Protected ($75)' : 'Standard Carrier Liability'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#9A3412' }}>Total Confirmed Amount</span>
                      <strong style={{ fontSize: '17px', fontWeight: '800', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                        {formatUsd(confirmedReceipt.totalAmount)}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedReceipt(null);
                          onManageBookings?.();
                        }}
                        style={{
                          padding: '8px 13px',
                          borderRadius: '9px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Manage Shipments
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetShp = confirmedReceipt.shipment;
                          setConfirmedReceipt(null);
                          onTrackBooking?.(targetShp);
                        }}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '9px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: '700',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          cursor: 'pointer',
                        }}
                      >
                        <span>Track Shipment</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
