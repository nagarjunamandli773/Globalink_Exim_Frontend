import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, LayoutGrid, X } from 'lucide-react';

export const CALENDAR_MIN_YEAR = 2020;
export const CALENDAR_MIN_ISO = '2020-01-01';
export const DEFAULT_CALENDAR_RANGE = { start: '2025-04-18', end: '2025-04-28' };
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_INDEX_BY_SHORT = MONTH_SHORT.reduce((acc, m, idx) => {
  acc[m.toLowerCase()] = idx;
  return acc;
}, {});
const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso() {
  return toIsoDate(new Date());
}

export function parseIsoDate(iso, fallbackIso = '2025-04-28') {
  const [y, m, d] = (iso || fallbackIso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatShortDate(iso, withYear = false) {
  const dt = parseIsoDate(iso);
  const day = String(dt.getDate()).padStart(2, '0');
  const mon = MONTH_SHORT[dt.getMonth()];
  return withYear ? `${mon} ${day}, ${dt.getFullYear()}` : `${mon} ${day}`;
}

export function formatRangeShort(range, defaultEndYear = '2025') {
  if (!range?.start || !range?.end) return 'Apr 18 – Apr 28';
  if (range.start === range.end) return formatShortDate(range.start, true);
  const startYr = range.start.slice(0, 4);
  const endYr = range.end.slice(0, 4);
  if (startYr !== endYr) {
    return `${formatShortDate(range.start, true)} – ${formatShortDate(range.end, true)}`;
  }
  return endYr !== defaultEndYear
    ? `${formatShortDate(range.start)} – ${formatShortDate(range.end)}, ${endYr}`
    : `${formatShortDate(range.start)} – ${formatShortDate(range.end)}`;
}

export function countInclusiveDays(startIso, endIso) {
  const startDt = parseIsoDate(startIso);
  const endDt = parseIsoDate(endIso);
  const diffMs = Math.abs(endDt.getTime() - startDt.getTime());
  return Math.round(diffMs / 86400000) + 1;
}

export function subtractDaysIso(endIso, daysBack) {
  const endDt = parseIsoDate(endIso);
  endDt.setDate(endDt.getDate() - daysBack);
  const iso = toIsoDate(endDt);
  return iso < CALENDAR_MIN_ISO ? CALENDAR_MIN_ISO : iso;
}

export function subtractMonthsIso(endIso, monthsBack) {
  const endDt = parseIsoDate(endIso);
  const targetDay = endDt.getDate();
  const base = new Date(endDt.getFullYear(), endDt.getMonth() - monthsBack, 1);
  const daysInTargetMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  base.setDate(Math.min(targetDay, daysInTargetMonth));
  const clamped = toIsoDate(base);
  return clamped < CALENDAR_MIN_ISO ? CALENDAR_MIN_ISO : clamped;
}

function formatDurationBadge(days) {
  if (days >= 30) {
    const months = Math.max(1, Math.round(days / 30.4375));
    return `${months} ${months === 1 ? 'mo' : 'mos'} · ${days}d`;
  }
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function buildMonthGridCells(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toIsoDate(new Date(year, month, day)));
  }
  return cells;
}

export function buildSmoothSpline(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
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
 * Compact, advanced dual-input + preset rail + 3-mode (Days / Months / Years) date range popover.
 */
export const CustomDateRangePopover = ({
  anchorRect,
  initialRange,
  defaultRange = DEFAULT_CALENDAR_RANGE,
  allowFutureDates = false,
  centered = false,
  modalTitle = 'Custom Calendar Window',
  modalSubtitle = 'Select year, month, and start-to-end date range',
  onApply,
  onClose,
}) => {
  const todayIso = getTodayIso();
  const todayDate = parseIsoDate(todayIso);
  const presentYear = todayDate.getFullYear();
  const presentMonth = todayDate.getMonth();
  const maxYear = allowFutureDates ? presentYear + 2 : presentYear;
  const maxMonth = allowFutureDates ? 11 : presentMonth;
  const maxDateIso = allowFutureDates ? `${maxYear}-12-31` : todayIso;

  const initialStart = initialRange?.start || defaultRange.start;
  const initialEnd = initialRange?.end || defaultRange.end;
  const endDateObj = parseIsoDate(initialEnd);

  const [viewYear, setViewYear] = useState(
    Math.min(Math.max(endDateObj.getFullYear(), CALENDAR_MIN_YEAR), maxYear)
  );
  const [viewMonth, setViewMonth] = useState(
    endDateObj.getFullYear() === maxYear
      ? Math.min(endDateObj.getMonth(), maxMonth)
      : endDateObj.getMonth()
  );
  const [viewMode, setViewMode] = useState('days'); // 'days' | 'months' | 'years'
  const [draftStart, setDraftStart] = useState(initialStart);
  const [draftEnd, setDraftEnd] = useState(initialEnd);
  const [pickingEnd, setPickingEnd] = useState(false);
  const [hoverIso, setHoverIso] = useState(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const handleOutside = (e) => {
      if (centered) return;
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        const triggerBtn = e.target.closest?.('[data-custom-cal-trigger="true"]');
        if (!triggerBtn) onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [onClose, centered]);

  if ((!centered && !anchorRect) || typeof document === 'undefined') return null;

  const vw = window.innerWidth || 1440;
  const vh = window.innerHeight || 900;
  const isCompactViewport = vw < 460;
  const popoverWidth = centered
    ? isCompactViewport
      ? Math.min(350, vw - 24)
      : 428
    : isCompactViewport
      ? Math.min(324, vw - 20)
      : 374;
  const estimatedHeight = isCompactViewport ? 378 : 326;
  const minLeft = vw >= 1024 ? 268 : 12;
  const preferredLeft = anchorRect
    ? anchorRect.width > 120
      ? anchorRect.left
      : anchorRect.right - popoverWidth
    : (vw - popoverWidth) / 2;
  const left = Math.min(Math.max(minLeft, preferredLeft), vw - popoverWidth - 12);
  const top = anchorRect
    ? anchorRect.bottom + 8 + estimatedHeight <= vh - 8
      ? anchorRect.bottom + 8
      : Math.max(12, anchorRect.top - estimatedHeight - 8)
    : Math.max(24, (vh - estimatedHeight) / 2);

  const canGoPrev =
    viewYear > CALENDAR_MIN_YEAR || (viewYear === CALENDAR_MIN_YEAR && viewMonth > 0);
  const canGoNext = viewYear < maxYear || (viewYear === maxYear && viewMonth < maxMonth);

  const shiftMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    const nextY = d.getFullYear();
    const nextM = d.getMonth();
    if (nextY < CALENDAR_MIN_YEAR) {
      setViewYear(CALENDAR_MIN_YEAR);
      setViewMonth(0);
      return;
    }
    if (nextY > maxYear || (nextY === maxYear && nextM > maxMonth)) {
      setViewYear(maxYear);
      setViewMonth(maxMonth);
      return;
    }
    setViewYear(nextY);
    setViewMonth(nextM);
  };

  const yearOptions = [];
  for (let y = maxYear; y >= CALENDAR_MIN_YEAR; y -= 1) yearOptions.push(y);

  const quickPresets = [
    { id: 'today', label: 'Today', spanAttr: null, start: todayIso, end: todayIso },
    { id: '7d', label: 'Last 7D', spanAttr: null, start: subtractDaysIso(todayIso, 6), end: todayIso },
    { id: '30d', label: 'Last 30D', spanAttr: null, start: subtractDaysIso(todayIso, 29), end: todayIso },
    { id: '90d', label: 'Last 90D', spanAttr: null, start: subtractDaysIso(todayIso, 89), end: todayIso },
    { id: '3m', label: '3 Months', spanAttr: '3m', start: subtractMonthsIso(todayIso, 3), end: todayIso },
    { id: '4m', label: '4 Months', spanAttr: '4m', start: subtractMonthsIso(todayIso, 4), end: todayIso },
    { id: '6m', label: '6 Months', spanAttr: '6m', start: subtractMonthsIso(todayIso, 6), end: todayIso },
    { id: '1y', label: '1 Year', spanAttr: '1y', start: subtractMonthsIso(todayIso, 12), end: todayIso },
  ];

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
  const activeDayCount = countInclusiveDays(visualStart, visualEnd);

  const focusCalendarOnIso = (iso) => {
    const dt = parseIsoDate(iso);
    const clampedY = Math.min(Math.max(dt.getFullYear(), CALENDAR_MIN_YEAR), maxYear);
    const clampedM = clampedY === maxYear ? Math.min(dt.getMonth(), maxMonth) : dt.getMonth();
    setViewYear(clampedY);
    setViewMonth(clampedM);
    setViewMode('days');
  };

  const handleDayClick = (iso) => {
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

  const handleJumpToday = () => {
    setViewYear(presentYear);
    setViewMonth(presentMonth);
    setViewMode('days');
    setDraftStart(todayIso);
    setDraftEnd(todayIso);
    setPickingEnd(false);
    setHoverIso(null);
  };

  const handlePresetClick = (preset) => {
    setDraftStart(preset.start);
    setDraftEnd(preset.end);
    setPickingEnd(false);
    setHoverIso(null);
    focusCalendarOnIso(preset.end);
  };

  const handleManualDateChange = (bound, nextVal) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextVal)) return;
    const clamped =
      nextVal < CALENDAR_MIN_ISO ? CALENDAR_MIN_ISO : nextVal > maxDateIso ? maxDateIso : nextVal;
    if (bound === 'start') {
      const nextEnd = clamped > visualEnd ? clamped : visualEnd;
      setDraftStart(clamped);
      setDraftEnd(nextEnd);
      focusCalendarOnIso(clamped);
    } else {
      const nextStart = clamped < visualStart ? clamped : visualStart;
      setDraftStart(nextStart);
      setDraftEnd(clamped);
      focusCalendarOnIso(clamped);
    }
    setPickingEnd(false);
    setHoverIso(null);
  };

  const selectCompactStyle = {
    fontSize: '11px',
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    padding: '2px 5px',
    cursor: 'pointer',
    outline: 'none',
  };

  const dateInputStyle = {
    width: '100%',
    height: '26px',
    fontSize: '10.5px',
    fontWeight: '600',
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '7px',
    padding: '0 6px',
    fontVariantNumeric: 'tabular-nums',
    outline: 'none',
    minWidth: 0,
  };

  const cells = buildMonthGridCells(viewYear, viewMonth);
  const panelCode = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const cardNode = (
    <motion.div
      ref={popoverRef}
      role="dialog"
      aria-modal={centered ? 'true' : undefined}
      aria-label="Select custom date range"
      initial={{ opacity: 0, y: centered ? 8 : -5, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: centered ? 6 : -4, scale: 0.97 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      style={{
        position: centered ? 'relative' : 'fixed',
        top: centered ? undefined : `${top}px`,
        left: centered ? undefined : `${left}px`,
        width: `${popoverWidth}px`,
        zIndex: centered ? 1401 : 998,
        backgroundColor: '#FFFFFF',
        borderRadius: centered ? '16px' : '14px',
        border: centered ? '1px solid #FED7AA' : '1px solid #E2E8F0',
        boxShadow: centered
          ? '0 24px 56px rgba(15, 23, 42, 0.24), 0 4px 16px rgba(234, 88, 12, 0.12)'
          : '0 16px 38px rgba(15, 23, 42, 0.15), 0 3px 10px rgba(234, 88, 12, 0.08)',
        overflow: 'hidden',
      }}
    >
      {centered && (
        <div
          style={{
            padding: '12px 14px',
            background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)',
            borderBottom: '1px solid #FED7AA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 10px rgba(234, 88, 12, 0.25)',
              }}
            >
              <Calendar size={15.5} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                {modalTitle}
              </div>
              <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748B', marginTop: '1px' }}>
                {modalSubtitle}
              </div>
            </div>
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
              flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
      {/* Compact Selected Summary Strip */}
      <div
        style={{
          padding: '8px 11px',
          background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11.5px',
            fontWeight: '700',
            color: '#0F172A',
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <Calendar size={12.5} color="#EA580C" strokeWidth={2.3} style={{ flexShrink: 0 }} />
          <span>{formatShortDate(visualStart, true)}</span>
          <ArrowRight size={11} color="#94A3B8" style={{ flexShrink: 0 }} />
          <span style={{ color: pickingEnd ? '#EA580C' : '#0F172A' }}>
            {pickingEnd ? 'Pick end...' : formatShortDate(visualEnd, true)}
          </span>
        </div>

        <span
          style={{
            fontSize: '10px',
            fontWeight: '700',
            color: '#C2410C',
            backgroundColor: '#FFEDD5',
            border: '1px solid #FED7AA',
            borderRadius: '9999px',
            padding: '1.5px 8px',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {formatDurationBadge(activeDayCount)}
        </span>
      </div>

      {/* Main Split Body: Quick Presets Rail + Interactive Calendar */}
      <div
        style={{
          display: 'flex',
          flexDirection: isCompactViewport ? 'column' : 'row',
        }}
      >
        {/* Quick Range Presets */}
        <div
          aria-label="Quick date presets"
          style={{
            width: isCompactViewport ? '100%' : '102px',
            backgroundColor: '#FAFBFD',
            borderRight: isCompactViewport ? 'none' : '1px solid #EEF2F6',
            borderBottom: isCompactViewport ? '1px solid #EEF2F6' : 'none',
            padding: isCompactViewport ? '7px 10px' : '8px 7px',
            display: 'flex',
            flexDirection: isCompactViewport ? 'row' : 'column',
            gap: '3px',
            flexWrap: isCompactViewport ? 'wrap' : 'nowrap',
            flexShrink: 0,
          }}
        >
          {!isCompactViewport && (
            <div
              style={{
                fontSize: '9px',
                fontWeight: '700',
                color: '#94A3B8',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                padding: '1px 6px 3px 6px',
              }}
            >
              Presets
            </div>
          )}
          {quickPresets.map((preset) => {
            const isActive = !pickingEnd && draftStart === preset.start && draftEnd === preset.end;
            return (
              <button
                key={preset.id}
                type="button"
                data-cal-preset={preset.id}
                {...(preset.spanAttr ? { 'data-cal-span': preset.spanAttr } : {})}
                aria-pressed={isActive}
                onClick={() => handlePresetClick(preset)}
                style={{
                  fontSize: '10.5px',
                  fontWeight: isActive ? '700' : '600',
                  color: isActive ? '#C2410C' : '#475569',
                  backgroundColor: isActive ? '#FFF7ED' : 'transparent',
                  border: isActive ? '1px solid #FDBA74' : '1px solid transparent',
                  borderRadius: '7px',
                  padding: isCompactViewport ? '3px 7px' : '3.5px 7px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.12s ease',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Calendar Core */}
        <div style={{ flex: 1, padding: '8px 10px', minWidth: 0 }}>
          {/* Direct Editable Date Inputs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              marginBottom: '7px',
            }}
          >
            <input
              type="date"
              aria-label="Start date"
              data-cal-input="start"
              min={CALENDAR_MIN_ISO}
              max={maxDateIso}
              value={visualStart}
              onChange={(e) => handleManualDateChange('start', e.target.value)}
              style={{
                ...dateInputStyle,
                borderColor: !pickingEnd ? '#E2E8F0' : '#FB923C',
              }}
            />
            <input
              type="date"
              aria-label="End date"
              data-cal-input="end"
              min={CALENDAR_MIN_ISO}
              max={maxDateIso}
              value={visualEnd}
              onChange={(e) => handleManualDateChange('end', e.target.value)}
              style={{
                ...dateInputStyle,
                borderColor: pickingEnd ? '#FB923C' : '#E2E8F0',
              }}
            />
          </div>

          {/* Month / Year / Grid Switcher Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '4px',
              marginBottom: '7px',
            }}
          >
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canGoPrev || viewMode !== 'days'}
              onClick={() => shiftMonth(-1)}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '7px',
                border: '1px solid #E2E8F0',
                backgroundColor: canGoPrev && viewMode === 'days' ? '#FFFFFF' : '#F8FAFC',
                color: canGoPrev && viewMode === 'days' ? '#334155' : '#CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: canGoPrev && viewMode === 'days' ? 'pointer' : 'not-allowed',
                flexShrink: 0,
              }}
            >
              <ChevronLeft size={13} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => {
                  setViewMonth(Number(e.target.value));
                  setViewMode('days');
                }}
                style={selectCompactStyle}
              >
                {MONTH_SHORT.map((mLabel, idx) => {
                  const disabledMonth = viewYear === maxYear && idx > maxMonth;
                  return (
                    <option key={mLabel} value={idx} disabled={disabledMonth}>
                      {mLabel}
                    </option>
                  );
                })}
              </select>

              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => {
                  const nextY = Number(e.target.value);
                  setViewYear(nextY);
                  if (nextY === maxYear && viewMonth > maxMonth) {
                    setViewMonth(maxMonth);
                  }
                  setViewMode('days');
                }}
                style={selectCompactStyle}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-label="Switch calendar view"
                data-cal-view-toggle="true"
                title={viewMode === 'days' ? 'Quick pick month/year' : 'Back to day grid'}
                onClick={() =>
                  setViewMode((prev) =>
                    prev === 'days' ? 'months' : prev === 'months' ? 'years' : 'days'
                  )
                }
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  border: viewMode !== 'days' ? '1px solid #FDBA74' : '1px solid #E2E8F0',
                  backgroundColor: viewMode !== 'days' ? '#FFF7ED' : '#FFFFFF',
                  color: viewMode !== 'days' ? '#EA580C' : '#64748B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <LayoutGrid size={12} />
              </button>
            </div>

            <button
              type="button"
              aria-label="Next month"
              disabled={!canGoNext || viewMode !== 'days'}
              onClick={() => shiftMonth(1)}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '7px',
                border: '1px solid #E2E8F0',
                backgroundColor: canGoNext && viewMode === 'days' ? '#FFFFFF' : '#F8FAFC',
                color: canGoNext && viewMode === 'days' ? '#334155' : '#CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: canGoNext && viewMode === 'days' ? 'pointer' : 'not-allowed',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={13} />
            </button>
          </div>

          {viewMode === 'months' ? (
            <div
              data-cal-months-grid="true"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '6px',
                padding: '6px 0 8px 0',
              }}
            >
              {MONTH_SHORT.map((mLabel, mIdx) => {
                const disabled = viewYear === maxYear && mIdx > maxMonth;
                const active = viewMonth === mIdx;
                return (
                  <button
                    key={mLabel}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setViewMonth(mIdx);
                      setViewMode('days');
                    }}
                    style={{
                      height: '34px',
                      borderRadius: '8px',
                      border: active ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      background: active ? '#FFF7ED' : '#FFFFFF',
                      color: disabled ? '#CBD5E1' : active ? '#C2410C' : '#1E293B',
                      fontSize: '11.5px',
                      fontWeight: active ? '700' : '600',
                      cursor: disabled ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {mLabel} {viewYear}
                  </button>
                );
              })}
            </div>
          ) : viewMode === 'years' ? (
            <div
              data-cal-years-grid="true"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '6px',
                padding: '6px 0 8px 0',
              }}
            >
              {yearOptions.map((y) => {
                const active = viewYear === y;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setViewYear(y);
                      if (y === maxYear && viewMonth > maxMonth) setViewMonth(maxMonth);
                      setViewMode('months');
                    }}
                    style={{
                      height: '34px',
                      borderRadius: '8px',
                      border: active ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      background: active ? '#FFF7ED' : '#FFFFFF',
                      color: active ? '#C2410C' : '#1E293B',
                      fontSize: '12px',
                      fontWeight: active ? '700' : '600',
                      cursor: 'pointer',
                    }}
                  >
                    {y}
                  </button>
                );
              })}
            </div>
          ) : (
            <div data-cal-month-panel={panelCode}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  marginBottom: '3px',
                }}
              >
                {WEEKDAY_SHORT.map((wd) => (
                  <div
                    key={wd}
                    style={{
                      textAlign: 'center',
                      fontSize: '9.5px',
                      fontWeight: '700',
                      color: '#94A3B8',
                      padding: '1px 0',
                    }}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  rowGap: '2px',
                  columnGap: '0px',
                }}
              >
                {cells.map((iso, idx) => {
                  if (!iso) {
                    return <div key={`empty-${idx}`} style={{ height: '25px' }} />;
                  }
                  const dayNum = Number(iso.slice(8));
                  const isDisabled = iso < CALENDAR_MIN_ISO || iso > maxDateIso;
                  const isStart = iso === visualStart;
                  const isEnd = iso === visualEnd;
                  const isInRange = iso >= visualStart && iso <= visualEnd;
                  const isTodayCell = iso === todayIso;

                  let bg = 'transparent';
                  let color = '#1E293B';
                  let radius = '6px';
                  let fontWeight = '500';
                  let boxShadow = 'none';

                  if (isDisabled) {
                    color = '#CBD5E1';
                  } else if (isStart || isEnd) {
                    bg = 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)';
                    color = '#FFFFFF';
                    fontWeight = '700';
                    radius = isStart && isEnd ? '6px' : isStart ? '6px 0 0 6px' : '0 6px 6px 0';
                    boxShadow = '0 2px 5px rgba(234, 88, 12, 0.28)';
                  } else if (isInRange) {
                    bg = '#FFEDD5';
                    color = '#9A3412';
                    fontWeight = '600';
                    radius = '0px';
                  }

                  return (
                    <button
                      key={iso}
                      type="button"
                      data-cal-date={iso}
                      disabled={isDisabled}
                      title={isTodayCell ? 'Today (Present Date)' : formatShortDate(iso, true)}
                      onMouseEnter={() => {
                        if (pickingEnd && !isDisabled) setHoverIso(iso);
                      }}
                      onClick={() => handleDayClick(iso)}
                      aria-label={formatShortDate(iso, true)}
                      aria-pressed={isStart || isEnd}
                      style={{
                        position: 'relative',
                        height: '25px',
                        border: 'none',
                        borderRadius: radius,
                        background: bg,
                        color,
                        fontSize: '11px',
                        fontWeight,
                        fontVariantNumeric: 'tabular-nums',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        boxShadow,
                        transition: 'background-color 0.1s ease',
                      }}
                    >
                      {dayNum}
                      {isTodayCell && !isStart && !isEnd && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '2px',
                            width: '3.5px',
                            height: '3.5px',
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
      </div>

      {/* Slim Action Footer */}
      <div
        style={{
          padding: '7px 11px',
          borderTop: '1px solid #F1F5F9',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={handleJumpToday}
            style={{
              fontSize: '11px',
              fontWeight: '700',
              color: '#EA580C',
              backgroundColor: '#FFF7ED',
              border: '1px solid #FED7AA',
              padding: '3px 8px',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              const resetEndObj = parseIsoDate(defaultRange.end);
              setDraftStart(defaultRange.start);
              setDraftEnd(defaultRange.end);
              setPickingEnd(false);
              setHoverIso(null);
              setViewYear(resetEndObj.getFullYear());
              setViewMonth(resetEndObj.getMonth());
              setViewMode('days');
            }}
            style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#64748B',
              backgroundColor: 'transparent',
              border: 'none',
              padding: '3px 6px',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              height: '26px',
              padding: '0 10px',
              borderRadius: '7px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              fontSize: '11px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply({ start: visualStart, end: visualEnd });
              onClose();
            }}
            style={{
              height: '26px',
              padding: '0 12px',
              borderRadius: '7px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: '700',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
              cursor: 'pointer',
            }}
          >
            Apply
          </button>
        </div>
      </div>
    </motion.div>
  );

  if (!centered) return cardNode;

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
      {cardNode}
    </div>
  );
};
