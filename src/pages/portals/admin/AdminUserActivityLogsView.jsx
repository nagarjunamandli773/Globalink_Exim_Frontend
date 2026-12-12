import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Check,
  CheckCircle2,
  X,
  AlertCircle,
  Clock,
  BarChart2,
  Calendar,
  History,
  ArrowRight,
  Filter,
  LayoutGrid,
  Activity,
  ShieldCheck,
  Search,
  RotateCcw,
  UserPlus,
  FileEdit,
  Trash2,
  Eye,
  Settings,
  Download,
  ChevronDown,
} from 'lucide-react';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import { AdminFloatingToast } from './AdminFloatingToast';
import { USER_AVATAR_THEMES } from './adminData';
import {
  CustomDateRangePopover,
  DEFAULT_CALENDAR_RANGE as DEFAULT_CUSTOM_RANGE,
  MONTH_SHORT,
  MONTH_INDEX_BY_SHORT,
  parseIsoDate,
  toIsoDate,
  formatShortDate,
  formatRangeShort,
  countInclusiveDays,
  buildSmoothSpline,
} from './AdminDateRangePicker';

function getInitials(name) {
  const parts = (name || 'User').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const ACTIVITY_LOG_KPI_CARDS = [
  {
    id: 'total-activities',
    title: 'Total Activities',
    value: '12,480',
    change: '12.5%',
    trendDirection: 'up',
    comparison: 'vs last month · All events',
    actionHint: 'All Logs',
    activeLabel: 'Showing All',
    icon: Users,
    statusPreset: 'All Status',
  },
  {
    id: 'successful-actions',
    title: 'Successful Actions',
    value: '11,892',
    change: '10.8%',
    trendDirection: 'up',
    comparison: 'vs last month · 95.3% pass rate',
    actionHint: 'Filter',
    activeLabel: 'Filtering',
    icon: Check,
    statusPreset: 'Success',
  },
  {
    id: 'failed-attempts',
    title: 'Failed Attempts',
    value: '588',
    change: '5.2%',
    trendDirection: 'down',
    comparison: 'vs last month · Needs review',
    actionHint: 'Review',
    activeLabel: 'Filtering',
    icon: '!',
    statusPreset: 'Failed',
  },
  {
    id: 'active-users-today',
    title: 'Active Users Today',
    value: '1,024',
    change: '8.6%',
    trendDirection: 'up',
    comparison: 'vs yesterday · Login sessions',
    actionHint: 'Logins',
    activeLabel: 'Filtering',
    icon: Clock,
    actionPreset: 'Login',
  },
];

const ACTIVITY_OVERVIEW_DATASETS = {
  'Last 7 Days': {
    labels: ['Apr 22', 'Apr 23', 'Apr 24', 'Apr 25', 'Apr 26', 'Apr 27', 'Apr 28'],
    total: [2120, 2720, 2360, 3090, 2700, 3190, 3420],
    success: [1540, 2060, 1940, 2480, 2020, 2590, 3218],
    maxY: 4000,
    ticks: [
      { label: '4K', value: 4000 },
      { label: '3K', value: 3000 },
      { label: '2K', value: 2000 },
      { label: '1K', value: 1000 },
      { label: '0', value: 0 },
    ],
  },
  'Last 30 Days': {
    labels: ['Apr 01', 'Apr 06', 'Apr 11', 'Apr 16', 'Apr 21', 'Apr 25', 'Apr 28'],
    total: [2480, 2890, 2710, 3280, 3110, 3540, 3760],
    success: [2240, 2610, 2470, 2980, 2850, 3290, 3510],
    maxY: 4000,
    ticks: [
      { label: '4K', value: 4000 },
      { label: '3K', value: 3000 },
      { label: '2K', value: 2000 },
      { label: '1K', value: 1000 },
      { label: '0', value: 0 },
    ],
  },
  'Last 90 Days': {
    labels: ['Feb 01', 'Feb 15', 'Mar 01', 'Mar 15', 'Apr 01', 'Apr 15', 'Apr 28'],
    total: [8900, 9650, 10200, 10840, 11300, 11920, 12480],
    success: [8310, 9020, 9540, 10180, 10680, 11310, 11892],
    maxY: 16000,
    ticks: [
      { label: '16K', value: 16000 },
      { label: '12K', value: 12000 },
      { label: '8K', value: 8000 },
      { label: '4K', value: 4000 },
      { label: '0', value: 0 },
    ],
  },
  Custom: {
    labels: ['Apr 24', 'Apr 25', 'Apr 26', 'Apr 27', 'Apr 28'],
    total: [2360, 3090, 2700, 3190, 3420],
    success: [1940, 2480, 2020, 2590, 3218],
    maxY: 4000,
    ticks: [
      { label: '4K', value: 4000 },
      { label: '3K', value: 3000 },
      { label: '2K', value: 2000 },
      { label: '1K', value: 1000 },
      { label: '0', value: 0 },
    ],
  },
};

const LOG_SEED_REF_ISO = '2025-04-28';

const SEEDED_APRIL_TOTALS = {
  '2025-04-22': [2120, 1540],
  '2025-04-23': [2720, 2060],
  '2025-04-24': [2360, 1940],
  '2025-04-25': [3090, 2480],
  '2025-04-26': [2700, 2020],
  '2025-04-27': [3190, 2590],
  '2025-04-28': [3420, 3218],
};

function extractLogIsoDate(row) {
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/.exec(row?.dateTime || '');
  if (!match) return LOG_SEED_REF_ISO;
  const day = String(Number(match[1])).padStart(2, '0');
  const monIdx = MONTH_INDEX_BY_SHORT[match[2].toLowerCase()];
  const year = match[3];
  if (monIdx === undefined) return LOG_SEED_REF_ISO;
  return `${year}-${String(monIdx + 1).padStart(2, '0')}-${day}`;
}

function getDayActivityMetrics(iso) {
  if (SEEDED_APRIL_TOTALS[iso]) {
    return {
      total: SEEDED_APRIL_TOTALS[iso][0],
      success: SEEDED_APRIL_TOTALS[iso][1],
    };
  }
  const dt = parseIsoDate(iso);
  const daySeed = dt.getFullYear() * 37 + (dt.getMonth() + 1) * 19 + dt.getDate() * 11;
  const wave = Math.sin(daySeed * 0.45) * 440 + Math.cos(daySeed * 0.23) * 280;
  const weekendDip = dt.getDay() === 0 || dt.getDay() === 6 ? -260 : 120;
  const total = Math.max(1320, Math.min(3880, Math.round(2560 + wave + weekendDip)));
  const passRatio = 0.82 + ((daySeed % 9) / 100);
  const success = Math.min(total - 110, Math.round(total * passRatio));
  return { total, success };
}

function buildCustomActivityDataset(range) {
  const startIso = range?.start || DEFAULT_CUSTOM_RANGE.start;
  const endIso = range?.end || DEFAULT_CUSTOM_RANGE.end;
  const safeStart = startIso <= endIso ? startIso : endIso;
  const safeEnd = startIso <= endIso ? endIso : startIso;
  const totalDays = countInclusiveDays(safeStart, safeEnd);

  let labels = [];
  let total = [];
  let success = [];

  if (totalDays === 1) {
    const base = getDayActivityMetrics(safeStart);
    const factors = [0.14, 0.24, 0.31, 0.27, 0.36, 0.29];
    labels = ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'];
    total = factors.map((f) => Math.max(180, Math.round(base.total * f)));
    success = total.map((v, i) => Math.round(v * (0.86 + (i % 3) * 0.03)));
  } else {
    const maxPts = Math.min(7, totalDays);
    const startDt = parseIsoDate(safeStart);
    const endDt = parseIsoDate(safeEnd);
    const spanMs = endDt.getTime() - startDt.getTime();
    const sampled = Array.from({ length: maxPts }, (_, idx) => {
      const offsetDays = Math.round((idx / Math.max(maxPts - 1, 1)) * (totalDays - 1));
      const d = new Date(startDt.getTime());
      d.setDate(d.getDate() + offsetDays);
      return toIsoDate(d);
    });
    const crossYear = safeStart.slice(0, 4) !== safeEnd.slice(0, 4) || spanMs > 366 * 86400000;
    labels = sampled.map((iso) => {
      if (!crossYear) return formatShortDate(iso);
      const dt = parseIsoDate(iso);
      return `${MONTH_SHORT[dt.getMonth()]} '${String(dt.getFullYear()).slice(-2)}`;
    });
    total = sampled.map((iso) => getDayActivityMetrics(iso).total);
    success = sampled.map((iso) => getDayActivityMetrics(iso).success);
    if (totalDays > 45) {
      const spanScale = Math.min(3.8, 1.85 + totalDays / 160);
      total = total.map((v, idx) => Math.round(v * (spanScale + idx * 0.14)));
      success = total.map((v, idx) => Math.min(v - 280, Math.round(v * (0.89 + (idx % 3) * 0.02))));
    }
  }

  const peak = Math.max(...total, 1200);
  const maxY =
    peak <= 1600
      ? 1600
      : peak <= 2400
        ? 2400
        : peak <= 4000
          ? 4000
          : peak <= 8000
            ? 8000
            : peak <= 16000
              ? 16000
              : 20000;
  const step = maxY / 4;
  const formatTick = (val) => (val === 0 ? '0' : val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K` : `${val}`);
  const ticks = [4, 3, 2, 1, 0].map((mul) => {
    const value = Math.round(mul * step);
    return { label: formatTick(value), value };
  });

  return { labels, total, success, maxY, ticks };
}

const ACTIVITY_BY_MODULE_SEGMENTS = [
  {
    id: 'user-management',
    label: 'User Management',
    filterValue: 'User Management',
    pct: 28.5,
    count: 3557,
    color: '#EA580C',
  },
  {
    id: 'shipment-management',
    label: 'Shipment Management',
    filterValue: 'Shipment Management',
    pct: 24.3,
    count: 3033,
    color: '#F97316',
  },
  {
    id: 'reports-analytics',
    label: 'Reports & Analytics',
    filterValue: 'Reports & Analytics',
    pct: 20.1,
    count: 2508,
    color: '#FB923C',
  },
  {
    id: 'settings',
    label: 'Settings',
    filterValue: 'System Settings',
    pct: 14.2,
    count: 1772,
    color: '#F59E0B',
  },
  {
    id: 'others',
    label: 'Others',
    filterValue: 'All Modules',
    pct: 12.9,
    count: 1610,
    color: '#FDBA74',
  },
];

const ACTION_ICON_META = {
  'User Created': { icon: UserPlus, color: '#16A34A', bg: '#ECFDF5' },
  'Role Updated': { icon: FileEdit, color: '#2563EB', bg: '#EFF6FF' },
  'User Deactivated': { icon: Trash2, color: '#DC2626', bg: '#FEF2F2' },
  Login: { icon: Eye, color: '#2563EB', bg: '#EFF6FF' },
  'Settings Updated': { icon: Settings, color: '#2563EB', bg: '#EFF6FF' },
};

const AUDIT_LOGS_SEED = [
  {
    id: 'alog-1',
    dateTime: '28 Apr 2025, 04:32 PM',
    daysAgo: 1,
    user: 'John David',
    role: 'Administrator',
    action: 'User Created',
    module: 'Manage Users',
    details: "New user 'Sarah Patel' added",
    ipAddress: '192.168.1.10',
    status: 'Success',
  },
  {
    id: 'alog-2',
    dateTime: '28 Apr 2025, 03:50 PM',
    daysAgo: 1,
    user: 'Sarah Patel',
    role: 'Manager',
    action: 'Role Updated',
    module: 'Roles & Permissions',
    details: "Role changed to 'Manager'",
    ipAddress: '192.168.1.15',
    status: 'Success',
  },
  {
    id: 'alog-3',
    dateTime: '28 Apr 2025, 02:20 PM',
    daysAgo: 1,
    user: 'Rakesh Kumar',
    role: 'Officer',
    action: 'User Deactivated',
    module: 'Manage Users',
    details: 'User account disabled',
    ipAddress: '192.168.1.12',
    status: 'Failed',
  },
  {
    id: 'alog-4',
    dateTime: '28 Apr 2025, 01:45 PM',
    daysAgo: 1,
    user: 'Anita Mehta',
    role: 'Viewer',
    action: 'Login',
    module: 'Authentication',
    details: 'Admin login successful',
    ipAddress: '192.168.1.20',
    status: 'Success',
  },
  {
    id: 'alog-5',
    dateTime: '28 Apr 2025, 12:30 PM',
    daysAgo: 1,
    user: 'Vikram Kapoor',
    role: 'Partner Manager',
    action: 'Settings Updated',
    module: 'System Settings',
    details: 'Updated notification settings',
    ipAddress: '192.168.1.18',
    status: 'Success',
  },
  {
    id: 'alog-6',
    dateTime: '27 Apr 2025, 05:15 PM',
    daysAgo: 2,
    user: 'Priya Nair',
    role: 'Manager',
    action: 'Settings Updated',
    module: 'User Activity Logs',
    details: 'Exported monthly user activity audit ledger',
    ipAddress: '192.168.1.24',
    status: 'Success',
  },
  {
    id: 'alog-7',
    dateTime: '26 Apr 2025, 11:20 AM',
    daysAgo: 3,
    user: 'Daniel Cho',
    role: 'Administrator',
    action: 'Role Updated',
    module: 'Roles & Permissions',
    details: 'Granted view rights on Roles & Permissions matrix',
    ipAddress: '192.168.1.31',
    status: 'Success',
  },
  {
    id: 'alog-8',
    dateTime: '25 Apr 2025, 04:05 PM',
    daysAgo: 4,
    user: 'Michael Smith',
    role: 'Officer',
    action: 'Login',
    module: 'Authentication',
    details: 'Blocked login attempt from unverified token',
    ipAddress: '192.168.1.44',
    status: 'Failed',
  },
  {
    id: 'alog-9',
    dateTime: '23 Apr 2025, 02:40 PM',
    daysAgo: 6,
    user: 'Arjun Menon',
    role: 'Viewer',
    action: 'Settings Updated',
    module: 'User Activity Logs',
    details: 'Reviewed security & failed login log summary',
    ipAddress: '192.168.1.52',
    status: 'Success',
  },
  {
    id: 'alog-10',
    dateTime: '24 Apr 2025, 04:50 PM',
    daysAgo: 5,
    user: 'Neha Verma',
    role: 'Administrator',
    action: 'Role Updated',
    module: 'Roles & Permissions',
    details: 'Assigned Auditor policy access to compliance team',
    ipAddress: '192.168.1.33',
    status: 'Success',
  },
  {
    id: 'alog-11',
    dateTime: '24 Apr 2025, 11:15 AM',
    daysAgo: 5,
    user: 'Karan Johar',
    role: 'Manager',
    action: 'User Created',
    module: 'Manage Users',
    details: 'Created portal account for customs coordinator',
    ipAddress: '192.168.1.48',
    status: 'Success',
  },
  {
    id: 'alog-12',
    dateTime: '23 Apr 2025, 09:30 AM',
    daysAgo: 6,
    user: 'Anita Mehta',
    role: 'Viewer',
    action: 'Login',
    module: 'Authentication',
    details: 'Verified SSO login session',
    ipAddress: '192.168.1.20',
    status: 'Success',
  },
  {
    id: 'alog-13',
    dateTime: '22 Apr 2025, 05:10 PM',
    daysAgo: 7,
    user: 'Vikram Kapoor',
    role: 'Partner Manager',
    action: 'Settings Updated',
    module: 'System Settings',
    details: 'Updated session timeout policy to 60 minutes',
    ipAddress: '192.168.1.18',
    status: 'Success',
  },
  {
    id: 'alog-14',
    dateTime: '22 Apr 2025, 01:05 PM',
    daysAgo: 7,
    user: 'Priya Nair',
    role: 'Manager',
    action: 'Settings Updated',
    module: 'User Activity Logs',
    details: 'Downloaded weekly user audit CSV report',
    ipAddress: '192.168.1.24',
    status: 'Success',
  },
  {
    id: 'alog-15',
    dateTime: '18 Apr 2025, 10:15 AM',
    daysAgo: 11,
    user: 'Elena Rostova',
    role: 'Partner Manager',
    action: 'User Created',
    module: 'Manage Users',
    details: 'Onboarded external partner coordinator',
    ipAddress: '192.168.1.60',
    status: 'Success',
  },
];

const ActivityLogKpiCard = ({ card, liveValue, isSelected, onSelect }) => {
  const [hovered, setHovered] = useState(false);

  const isDown = card.trendDirection === 'down';
  const trendPalette = isDown
    ? { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA', prefix: '↓' }
    : { bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0', prefix: '↑' };

  const IconComp = typeof card.icon === 'string' ? null : card.icon;
  const displayedVal = liveValue || card.value;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.992 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${displayedVal}. Click to filter logs.`}
      className="kpl-admin-card"
      style={{
        width: '100%',
        padding: '15px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '94px',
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
                background:
                  'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.72) 50%, transparent 80%)',
                pointerEvents: 'none',
              }}
            />
          )}
        </AnimatePresence>

        {IconComp ? (
          <IconComp
            size={21}
            color="#FFFFFF"
            strokeWidth={2.15}
            style={{
              position: 'relative',
              zIndex: 1,
              filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
            }}
          />
        ) : (
          <span
            style={{
              position: 'relative',
              zIndex: 1,
              color: '#FFFFFF',
              fontSize: '23px',
              fontWeight: '800',
              lineHeight: 1,
              filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
            }}
          >
            {card.icon}
          </span>
        )}
      </div>

      {/* Right Typography & Action Badge */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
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
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.16s ease',
            }}
          >
            {isSelected ? card.activeLabel : card.actionHint}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
          <motion.span
            key={displayedVal}
            initial={{ y: 3, opacity: 0.65 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              fontSize: '24px',
              fontWeight: '800',
              color: '#0F172A',
              letterSpacing: '-0.025em',
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {displayedVal}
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
            {trendPalette.prefix} {card.change}
          </span>
        </div>

        <div
          style={{
            fontSize: '11px',
            fontWeight: '500',
            color: '#64748B',
            lineHeight: 1.25,
            marginTop: '1px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {card.comparison}
        </div>
      </div>
    </motion.button>
  );
};

const ActivityOverviewChartCard = ({
  timeframe,
  customRange,
  onChangeTimeframe,
  onApplyCustomRange,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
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

  const dataset =
    timeframe === 'Custom'
      ? buildCustomActivityDataset(customRange)
      : ACTIVITY_OVERVIEW_DATASETS[timeframe] || ACTIVITY_OVERVIEW_DATASETS['Last 7 Days'];
  const chartHeight = 232;
  const pad = { top: 28, right: 34, bottom: 32, left: 42 };
  const innerW = chartWidth - pad.left - pad.right;
  const innerH = chartHeight - pad.top - pad.bottom;

  const toPt = (val, i, totalLen) => ({
    x: pad.left + (i / Math.max(totalLen - 1, 1)) * innerW,
    y: pad.top + innerH - (val / dataset.maxY) * innerH,
    val,
  });

  const totalPts = dataset.total.map((v, i) => toPt(v, i, dataset.total.length));
  const successPts = dataset.success.map((v, i) => toPt(v, i, dataset.success.length));
  const totalPath = buildSmoothSpline(totalPts);
  const successPath = buildSmoothSpline(successPts);
  const baselineY = pad.top + innerH;
  const totalArea = `${totalPath} L ${totalPts[totalPts.length - 1].x.toFixed(1)} ${baselineY} L ${totalPts[0].x.toFixed(1)} ${baselineY} Z`;
  const successArea = `${successPath} L ${successPts[successPts.length - 1].x.toFixed(1)} ${baselineY} L ${successPts[0].x.toFixed(1)} ${baselineY} Z`;

  const focusIdx =
    hoveredIdx !== null && hoveredIdx < totalPts.length ? hoveredIdx : totalPts.length - 1;
  const focusTotal = totalPts[focusIdx];
  const focusSuccess = successPts[focusIdx];

  // Clamp callout badges cleanly inside chart bounds
  const calloutX = Math.min(Math.max(focusTotal.x, pad.left + 32), chartWidth - pad.right - 22);
  const totalBadgeY = Math.max(12, focusTotal.y - 34);
  const successBadgeY = Math.max(totalBadgeY + 30, focusSuccess.y + 10);

  return (
    <section
      aria-label="Activity Overview"
      className="kpl-admin-card"
      style={{
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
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
            Activity Overview
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexWrap: 'wrap' }}>
          {['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Custom'].map((tf) => {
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
                  padding: '4.5px 10.5px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: active ? '700' : '500',
                  color: active ? '#FFFFFF' : '#475569',
                  background: active ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)' : 'transparent',
                  boxShadow: active ? '0 3px 10px rgba(234, 88, 12, 0.25)' : 'none',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {tf}
              </button>
            );
          })}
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
              border:
                timeframe === 'Custom' || isCalendarOpen
                  ? '1px solid #FDBA74'
                  : '1px solid #E2E8F0',
              backgroundColor:
                timeframe === 'Custom' || isCalendarOpen ? '#FFF7ED' : '#FFFFFF',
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
                onApply={(nextRange) => onApplyCustomRange(nextRange)}
                onClose={() => setIsCalendarOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Inline Series Legend + Active Custom Date Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '18px', fontSize: '12px', fontWeight: '600', color: '#475569', flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#EA580C' }} />
          <span>Total Activities</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#FDBA74' }} />
          <span>Successful Actions</span>
        </span>
        {timeframe === 'Custom' && (
          <button
            type="button"
            data-active-custom-range="true"
            data-custom-cal-trigger="true"
            onClick={toggleCalendarPopover}
            title="Click to edit custom date range"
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
            <linearGradient id="kplActTotalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="kplActSuccessFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FED7AA" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FED7AA" stopOpacity="0.01" />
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
          {totalPts.map((pt, i) => (
            <line
              key={`v-${i}`}
              x1={pt.x}
              y1={pad.top}
              x2={pt.x}
              y2={baselineY}
              stroke={hoveredIdx === i ? '#FDBA74' : '#F8FAFC'}
              strokeWidth={hoveredIdx === i ? '1.5' : '1'}
              strokeDasharray={hoveredIdx === i ? '3 3' : undefined}
            />
          ))}

          {/* Area Fills & Lines */}
          <path d={totalArea} fill="url(#kplActTotalFill)" />
          <path d={successArea} fill="url(#kplActSuccessFill)" />
          <path d={successPath} fill="none" stroke="#FDBA74" strokeWidth="2.2" strokeLinecap="round" />
          <path d={totalPath} fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />

          {/* Interactive Data Points */}
          {totalPts.map((pt, i) => (
            <g key={`pts-${i}`}>
              <circle
                cx={successPts[i].x}
                cy={successPts[i].y}
                r={focusIdx === i ? 4.5 : 3.5}
                fill="#FDBA74"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={focusIdx === i ? 5 : 4}
                fill="#EA580C"
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
              <text
                x={pt.x}
                y={chartHeight - 8}
                textAnchor="middle"
                fontSize="11"
                fontWeight={focusIdx === i ? '700' : '500'}
                fill={focusIdx === i ? '#0F172A' : '#64748B'}
              >
                {dataset.labels[i]}
              </text>
              {/* Invisible Wide Hit Column for Smooth Hover */}
              <rect
                x={pt.x - innerW / (totalPts.length * 2)}
                y={pad.top}
                width={innerW / Math.max(totalPts.length, 1)}
                height={innerH + 24}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(i)}
              />
            </g>
          ))}

          {/* Floating Callout Badges matching reference (Total dark orange, Success soft cream) */}
          <g style={{ pointerEvents: 'none' }}>
            <rect
              x={calloutX - 27}
              y={totalBadgeY}
              width="54"
              height="24"
              rx="8"
              fill="#EA580C"
              style={{ filter: 'drop-shadow(0 4px 10px rgba(234, 88, 12, 0.34))' }}
            />
            <text
              x={calloutX}
              y={totalBadgeY + 15.5}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill="#FFFFFF"
            >
              {focusTotal.val.toLocaleString()}
            </text>

            <rect
              x={calloutX - 27}
              y={successBadgeY}
              width="54"
              height="23"
              rx="8"
              fill="#FFF3E6"
              stroke="#FED7AA"
              strokeWidth="1"
              style={{ filter: 'drop-shadow(0 4px 10px rgba(15, 23, 42, 0.08))' }}
            />
            <text
              x={calloutX}
              y={successBadgeY + 15}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#C2410C"
            >
              {focusSuccess.val.toLocaleString()}
            </text>
          </g>
        </svg>
      </div>
    </section>
  );
};

const ActivityByModuleCard = ({ activeModule, onSelectModule }) => {
  const [hoveredId, setHoveredId] = useState(null);
  const size = 140;
  const strokeWidth = 21;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const arcs = ACTIVITY_BY_MODULE_SEGMENTS.map((seg) => {
    const startPct = cumulativePct;
    cumulativePct += seg.pct;
    const dashLen = (seg.pct / 100) * circumference;
    const dashGap = circumference - dashLen;
    const rotation = -90 + (startPct / 100) * 360;
    return { ...seg, dashLen, dashGap, rotation };
  });

  const focusedSeg =
    arcs.find((s) => s.id === hoveredId) ||
    arcs.find((s) => s.filterValue === activeModule && activeModule !== 'All Modules') ||
    null;

  return (
    <section
      aria-label="Activity By Module"
      className="kpl-admin-card"
      style={{
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        minWidth: 0,
        height: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          minHeight: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            aria-hidden="true"
            data-module-header-icon="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              pointerEvents: 'none',
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.5" stroke="#FED7AA" strokeWidth="3.2" />
              <path
                d="M 18.96 16.88 A 8.5 8.5 0 0 1 5.04 16.88"
                stroke="#FB923C"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M 12 3.5 A 8.5 8.5 0 0 1 20.5 12"
                stroke="#EA580C"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="2.1" fill="#C2410C" />
            </svg>
          </span>
          <h2 style={{ fontSize: '15.5px', fontWeight: '700', color: '#0F172A', margin: 0, lineHeight: 1.2 }}>
            Activity By Module
          </h2>
        </div>

        {activeModule !== 'All Modules' ? (
          <button
            type="button"
            onClick={() => onSelectModule('All Modules')}
            title="Clear module filter"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 9px',
              borderRadius: '9999px',
              border: '1px solid #FDBA74',
              backgroundColor: '#FFF7ED',
              color: '#C2410C',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <span>Filtered</span>
            <X size={11} />
          </button>
        ) : (
          <span
            style={{
              fontSize: '11px',
              fontWeight: '600',
              color: focusedSeg ? '#C2410C' : '#64748B',
              backgroundColor: focusedSeg ? '#FFF7ED' : '#F8FAFC',
              border: focusedSeg ? '1px solid #FED7AA' : '1px solid #E2E8F0',
              borderRadius: '9999px',
              padding: '3px 9px',
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
          >
            {focusedSeg ? `${focusedSeg.pct.toFixed(1)}% share` : '5 Modules'}
          </span>
        )}
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        {/* Multi-Segment Donut Ring */}
        <div style={{ position: 'relative', width: `${size + 24}px`, height: `${size + 24}px`, flexShrink: 0 }}>
          <svg
            width={size + 24}
            height={size + 24}
            viewBox={`-12 -12 ${size + 24} ${size + 24}`}
            role="img"
            aria-label="Activity distribution by module"
            style={{ display: 'block' }}
          >
            {arcs.map((seg) => {
              const isFocused = focusedSeg?.id === seg.id;
              return (
                <circle
                  key={seg.id}
                  data-module-arc={seg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isFocused ? strokeWidth + 4 : focusedSeg ? strokeWidth - 2 : strokeWidth}
                  strokeDasharray={`${Math.max(1, seg.dashLen - 2.5)} ${circumference - Math.max(1, seg.dashLen - 2.5)}`}
                  transform={`rotate(${seg.rotation} ${size / 2} ${size / 2})`}
                  style={{
                    cursor: 'pointer',
                    opacity: 1,
                    transition: 'stroke-width 0.18s ease',
                  }}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectModule(seg.filterValue)}
                />
              );
            })}
            {focusedSeg && (() => {
              const accentRadius = radius + strokeWidth / 2 + 5.5;
              const accentCircumference = 2 * Math.PI * accentRadius;
              const accentDash = Math.max(2, (focusedSeg.pct / 100) * accentCircumference - 3);
              return (
                <circle
                  data-module-accent={focusedSeg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={accentRadius}
                  fill="none"
                  stroke={focusedSeg.color}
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
            <span style={{ fontSize: '18.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
              {focusedSeg ? focusedSeg.count.toLocaleString() : '12,480'}
            </span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: focusedSeg ? '700' : '600',
                color: focusedSeg ? '#C2410C' : '#64748B',
                marginTop: '2px',
                lineHeight: 1.2,
                maxWidth: '88px',
              }}
            >
              {focusedSeg ? focusedSeg.label : 'Total'}
            </span>
          </div>
        </div>

        {/* Interactive Module Breakdown Legend */}
        <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '5px', minWidth: '190px' }}>
          {ACTIVITY_BY_MODULE_SEGMENTS.map((seg) => {
            const isPicked = activeModule !== 'All Modules' && activeModule === seg.filterValue;
            const isHovered = hoveredId === seg.id;
            const isHighlighted = isPicked || isHovered;
            const isMuted = Boolean(focusedSeg) && !isHighlighted;
            return (
              <button
                key={seg.id}
                type="button"
                data-module-legend={seg.id}
                data-highlighted={isHighlighted ? 'true' : 'false'}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectModule(seg.filterValue)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '5px 8px 5px 10px',
                  borderRadius: '9999px',
                  background: isHighlighted
                    ? 'linear-gradient(90deg, #FFF7ED 0%, #FFFBF7 100%)'
                    : 'transparent',
                  border: isHighlighted ? '1px solid #FB923C' : '1px solid transparent',
                  boxShadow: isHighlighted ? '0 2px 8px rgba(234, 88, 12, 0.10)' : 'none',
                  transform: isHighlighted ? 'translateX(3px)' : 'translateX(0)',
                  opacity: 1,
                  outline: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                  <span
                    style={{
                      width: '8.5px',
                      height: '8.5px',
                      borderRadius: '50%',
                      backgroundColor: seg.color,
                      boxShadow: isHighlighted ? '0 0 0 3px rgba(234, 88, 12, 0.18)' : 'none',
                      transform: isHighlighted ? 'scale(1.18)' : 'scale(1)',
                      flexShrink: 0,
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                  />
                  <span
                    style={{
                      fontSize: '11.8px',
                      fontWeight: isHighlighted ? '700' : '500',
                      color: isHighlighted ? '#9A3412' : '#334155',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s ease',
                    }}
                  >
                    {seg.label}
                  </span>
                </span>
                <span
                  style={{
                    fontSize: '11.5px',
                    fontWeight: '700',
                    color: isHighlighted ? '#C2410C' : '#0F172A',
                    backgroundColor: isHighlighted ? '#FFEDD5' : 'transparent',
                    border: isHighlighted ? '1px solid #FED7AA' : '1px solid transparent',
                    borderRadius: '9999px',
                    padding: '1px 7px',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                >
                  {seg.pct.toFixed(1)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const AdminUserActivityLogsView = ({
  users = [],
  sessionActivities = [],
  onInspectUser,
}) => {
  const [timeframe, setTimeframe] = useState('Last 7 Days');
  const [customRange, setCustomRange] = useState(DEFAULT_CUSTOM_RANGE);
  const [chartModule, setChartModule] = useState('All Modules');

  const [showFilterBar, setShowFilterBar] = useState(false);
  const [showLogCustomCal, setShowLogCustomCal] = useState(false);
  const [logAnchorRect, setLogAnchorRect] = useState(null);
  const logCalAnchorRef = useRef(null);
  const [logCustomRange, setLogCustomRange] = useState(DEFAULT_CUSTOM_RANGE);

  const [draftDateRange, setDraftDateRange] = useState('Last 7 Days');
  const [draftModule, setDraftModule] = useState('All Modules');
  const [draftAction, setDraftAction] = useState('All Actions');
  const [draftStatus, setDraftStatus] = useState('All Status');

  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'Last 7 Days',
    module: 'All Modules',
    action: 'All Actions',
    status: 'All Status',
  });
  const [activeKpiId, setActiveKpiId] = useState(null);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimerRef = useRef(null);
  const logsTableScrollRef = useRef(null);

  useEffect(() => {
    if (logsTableScrollRef.current) {
      logsTableScrollRef.current.scrollTop = 0;
    }
  }, [showAllLogs, appliedFilters, logCustomRange]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showLogCustomCal) return undefined;
    const syncRect = () => {
      if (logCalAnchorRef.current) {
        setLogAnchorRect(logCalAnchorRef.current.getBoundingClientRect());
      }
    };
    syncRect();
    window.addEventListener('resize', syncRect);
    window.addEventListener('scroll', syncRect, true);
    return () => {
      window.removeEventListener('resize', syncRect);
      window.removeEventListener('scroll', syncRect, true);
    };
  }, [showLogCustomCal]);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  };

  // Merge any newly recorded live directory actions with rich audit seed
  const allLogs = useMemo(() => {
    const liveMapped = sessionActivities.map((act, idx) => ({
      id: `live-${act.id}-${idx}`,
      dateTime: act.timestamp || '28 Apr 2025, 04:40 PM',
      daysAgo: 0,
      user: act.userName || act.subject || 'Admin User',
      role: 'Administrator',
      action: act.title.includes('deactivated') || act.title.includes('removed')
        ? 'User Deactivated'
        : act.title.includes('added')
          ? 'User Created'
          : act.title.includes('Role')
            ? 'Role Updated'
            : 'Settings Updated',
      module: act.category === 'Roles & Access' ? 'Roles & Permissions' : 'Manage Users',
      details: `${act.title}: ${act.subject}`,
      ipAddress: '192.168.1.10',
      status: act.title.includes('deactivated') ? 'Failed' : 'Success',
    }));
    return [...liveMapped, ...AUDIT_LOGS_SEED];
  }, [sessionActivities]);

  const filteredLogs = useMemo(() => {
    if (appliedFilters.dateRange === 'Custom') {
      const startIso = logCustomRange.start <= logCustomRange.end ? logCustomRange.start : logCustomRange.end;
      const endIso = logCustomRange.start <= logCustomRange.end ? logCustomRange.end : logCustomRange.start;
      return allLogs.filter((row) => {
        const rowIso = extractLogIsoDate(row);
        if (rowIso < startIso || rowIso > endIso) return false;
        if (appliedFilters.module !== 'All Modules' && row.module !== appliedFilters.module) return false;
        if (appliedFilters.action !== 'All Actions' && row.action !== appliedFilters.action) return false;
        if (appliedFilters.status !== 'All Status' && row.status !== appliedFilters.status) return false;
        return true;
      });
    }

    const maxDays =
      appliedFilters.dateRange === 'Last 7 Days'
        ? 7
        : appliedFilters.dateRange === 'Last 30 Days'
          ? 30
          : 90;

    return allLogs.filter((row) => {
      if (row.daysAgo > maxDays) return false;
      if (appliedFilters.module !== 'All Modules' && row.module !== appliedFilters.module) return false;
      if (appliedFilters.action !== 'All Actions' && row.action !== appliedFilters.action) return false;
      if (appliedFilters.status !== 'All Status' && row.status !== appliedFilters.status) return false;
      return true;
    });
  }, [allLogs, appliedFilters, logCustomRange]);

  const visibleRows = showAllLogs ? filteredLogs : filteredLogs.slice(0, 5);

  const activeLogFilterCount = [
    appliedFilters.dateRange !== 'Last 7 Days',
    appliedFilters.module !== 'All Modules',
    appliedFilters.action !== 'All Actions',
    appliedFilters.status !== 'All Status',
  ].filter(Boolean).length;

  const hasPendingLogDraft =
    draftDateRange !== appliedFilters.dateRange ||
    draftModule !== appliedFilters.module ||
    draftAction !== appliedFilters.action ||
    draftStatus !== appliedFilters.status;

  const handleApplyOverviewCustomRange = (nextRange) => {
    setCustomRange(nextRange);
    setTimeframe('Custom');
    showToast(`Updated Activity Overview: ${formatRangeShort(nextRange)}`);
  };

  const handleApplyLogCustomRange = (nextRange) => {
    setLogCustomRange(nextRange);
    setDraftDateRange('Custom');
    setAppliedFilters({
      dateRange: 'Custom',
      module: draftModule,
      action: draftAction,
      status: draftStatus,
    });
    setShowLogCustomCal(false);
    showToast(`Filtered logs range: ${formatRangeShort(nextRange)}`);
  };

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    setAppliedFilters({
      dateRange: draftDateRange,
      module: draftModule,
      action: draftAction,
      status: draftStatus,
    });
    setShowLogCustomCal(false);
    showToast(
      draftDateRange === 'Custom'
        ? `Log filters applied (${formatRangeShort(logCustomRange)})`
        : 'Log filters applied'
    );
  };

  const handleResetFilters = () => {
    setLogCustomRange(DEFAULT_CUSTOM_RANGE);
    setDraftDateRange('Last 7 Days');
    setDraftModule('All Modules');
    setDraftAction('All Actions');
    setDraftStatus('All Status');
    setAppliedFilters({
      dateRange: 'Last 7 Days',
      module: 'All Modules',
      action: 'All Actions',
      status: 'All Status',
    });
    setActiveKpiId(null);
    setShowLogCustomCal(false);
    setShowAllLogs(false);
    showToast('Log filters reset');
  };

  const handleKpiClick = (card) => {
    const isSame = activeKpiId === card.id;
    if (isSame || card.id === 'total-activities') {
      if (isSame) {
        handleResetFilters();
        return;
      }
      setDraftDateRange('Last 7 Days');
      setDraftModule('All Modules');
      setDraftAction('All Actions');
      setDraftStatus('All Status');
      setAppliedFilters({
        dateRange: 'Last 7 Days',
        module: 'All Modules',
        action: 'All Actions',
        status: 'All Status',
      });
      setActiveKpiId(card.id);
      showToast('Showing all activity logs');
      return;
    }
    setActiveKpiId(card.id);
    if (card.statusPreset) {
      setDraftStatus(card.statusPreset);
      setDraftAction('All Actions');
      setAppliedFilters((prev) => ({
        ...prev,
        status: card.statusPreset,
        action: 'All Actions',
      }));
      showToast(`Filtered by ${card.statusPreset} actions`);
    } else if (card.actionPreset) {
      setDraftAction(card.actionPreset);
      setDraftStatus('All Status');
      setAppliedFilters((prev) => ({
        ...prev,
        action: card.actionPreset,
        status: 'All Status',
      }));
      showToast(`Filtered by ${card.actionPreset} events`);
    }
  };

  const handleChartModuleSelect = (moduleVal) => {
    const nextModule = chartModule === moduleVal ? 'All Modules' : moduleVal;
    setChartModule(nextModule);
  };

  const handleExportActivityCsv = () => {
    const header = 'Date & Time,User,Action,Module,Details,IP Address,Status\n';
    const body = filteredLogs
      .map(
        (r) =>
          `"${r.dateTime}","${r.user}","${r.action}","${r.module}","${r.details.replace(/"/g, '""')}","${r.ipAddress}","${r.status}"`
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kpl-user-activity-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLogs.length} activity log entries`);
  };

  const selectStyle = {
    width: '100%',
    height: '36px',
    borderRadius: '9px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    fontSize: '12.5px',
    fontWeight: '500',
    color: '#0F172A',
    padding: '0 30px 0 34px',
    outline: 'none',
    appearance: 'none',
    WebkitAppearance: 'none',
    cursor: 'pointer',
  };

  return (
    <motion.div
      key="user-activity-logs-dashboard"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      <style>{`
        .kpl-al-analytics-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.52fr) minmax(375px, 1fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-al-filter-tray {
          display: grid;
          grid-template-columns: repeat(4, minmax(150px, 1fr)) auto;
          gap: 10px;
          align-items: end;
        }
        @media (max-width: 1120px) {
          .kpl-al-analytics-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .kpl-al-filter-tray {
            grid-template-columns: repeat(2, minmax(150px, 1fr));
          }
          .kpl-al-filter-actions {
            grid-column: 1 / -1;
            justify-content: flex-end;
          }
        }
        @media (max-width: 640px) {
          .kpl-al-filter-tray {
            grid-template-columns: minmax(0, 1fr);
          }
          .kpl-al-filter-actions {
            justify-content: stretch;
          }
        }
      `}</style>

      {/* Row 1: Hero Header Banner */}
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
                User Activity Logs
              </h1>
              <p style={{ fontSize: '13.5px', fontWeight: '400', color: '#475569', margin: '5px 0 0 0' }}>
                Track and monitor all user activities across the application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: 4 Interactive Activity KPI Cards */}
      <section aria-label="User Activity Metrics" className="kpl-admin-kpi-grid">
        {ACTIVITY_LOG_KPI_CARDS.map((card) => {
          const baseTotal = 12480 + sessionActivities.length;
          const liveValue =
            card.id === 'total-activities'
              ? baseTotal.toLocaleString()
              : card.id === 'successful-actions'
                ? (11892 + sessionActivities.filter((a) => a.tone !== 'red').length).toLocaleString()
                : card.id === 'failed-attempts'
                  ? (588 + sessionActivities.filter((a) => a.tone === 'red').length).toLocaleString()
                  : card.value;

          return (
            <ActivityLogKpiCard
              key={card.id}
              card={card}
              liveValue={liveValue}
              isSelected={activeKpiId === card.id}
              onSelect={handleKpiClick}
            />
          );
        })}
      </section>

      {/* Row 3: Activity Overview Chart + Activity By Module Donut */}
      <div className="kpl-al-analytics-grid">
        <ActivityOverviewChartCard
          timeframe={timeframe}
          customRange={customRange}
          onApplyCustomRange={handleApplyOverviewCustomRange}
          onChangeTimeframe={(tf) => setTimeframe(tf)}
        />
        <ActivityByModuleCard
          activeModule={chartModule}
          onSelectModule={handleChartModuleSelect}
        />
      </div>

      {/* Row 4: Unified Recent Activity Logs Section with Integrated Scoped Filters */}
      <section
        aria-label="Recent Activity Logs"
        className="kpl-admin-card"
        style={{
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          minWidth: 0,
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <History size={17} color="#EA580C" strokeWidth={2.2} />
            <h2 style={{ fontSize: '15.5px', fontWeight: '700', color: '#0F172A', margin: 0 }}>
              Recent Activity Logs
            </h2>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '2.5px 9px',
                borderRadius: '9999px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                color: '#475569',
                fontSize: '11px',
                fontWeight: '600',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {showAllLogs && filteredLogs.length > 10
                ? `10 visible · ${filteredLogs.length} logs`
                : `${visibleRows.length} of ${filteredLogs.length} logs`}
            </span>
            {activeLogFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Clear active log filters"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2.5px 9px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  color: '#C2410C',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                <span>
                  {[
                    appliedFilters.dateRange !== 'Last 7 Days'
                      ? appliedFilters.dateRange === 'Custom'
                        ? formatRangeShort(logCustomRange)
                        : appliedFilters.dateRange
                      : null,
                    appliedFilters.module !== 'All Modules' ? appliedFilters.module : null,
                    appliedFilters.action !== 'All Actions' ? appliedFilters.action : null,
                    appliedFilters.status !== 'All Status' ? appliedFilters.status : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <X size={11} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              data-logs-filter-toggle="true"
              aria-expanded={showFilterBar}
              onClick={() => {
                setShowFilterBar((prev) => {
                  const next = !prev;
                  if (!next) setShowLogCustomCal(false);
                  return next;
                });
              }}
              className="kpl-admin-um-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '9999px',
                border:
                  showFilterBar || activeLogFilterCount > 0
                    ? '1px solid #FDBA74'
                    : '1px solid #E2E8F0',
                backgroundColor:
                  showFilterBar || activeLogFilterCount > 0 ? '#FFF7ED' : '#FFFFFF',
                color:
                  showFilterBar || activeLogFilterCount > 0 ? '#C2410C' : '#334155',
                fontSize: '12px',
                fontWeight: '600',
                transition: 'all 0.15s ease',
              }}
            >
              <Filter
                size={13.5}
                color={showFilterBar || activeLogFilterCount > 0 ? '#EA580C' : '#64748B'}
              />
              <span>Filter</span>
              {activeLogFilterCount > 0 && (
                <span
                  data-logs-filter-count="true"
                  style={{
                    minWidth: '17px',
                    height: '17px',
                    borderRadius: '9999px',
                    backgroundColor: '#EA580C',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}
                >
                  {activeLogFilterCount}
                </span>
              )}
              <ChevronDown
                size={13}
                color={showFilterBar || activeLogFilterCount > 0 ? '#EA580C' : '#64748B'}
                style={{
                  transform: showFilterBar ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.18s ease',
                }}
              />
            </button>

            {showAllLogs && (
              <button
                type="button"
                onClick={handleExportActivityCsv}
                className="kpl-admin-um-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                <Download size={12.5} color="#64748B" />
                <span>Export CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAllLogs((prev) => !prev)}
              className="kpl-admin-um-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 14px',
                borderRadius: '9999px',
                border: '1px solid #FDBA74',
                backgroundColor: '#FFF7ED',
                color: '#C2410C',
                fontSize: '12px',
                fontWeight: '700',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{showAllLogs ? 'Show Recent 5' : 'View All Logs'}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Integrated Filter Logs Controls Drawer (Strictly Scoped to Recent Activity Logs) */}
        <AnimatePresence initial={false}>
          {showFilterBar && (
            <motion.form
              aria-label="Filter Logs"
              data-logs-filter-panel="true"
              onSubmit={handleApplyFilters}
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              style={{ overflow: 'hidden' }}
            >
              <div
                style={{
                  backgroundColor: '#FAFBFD',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '12px 14px',
                }}
              >
                <div className="kpl-al-filter-tray">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        minHeight: '22px',
                      }}
                    >
                      <label htmlFor="kpl-al-date" style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>
                        Date Range
                      </label>
                      {draftDateRange === 'Custom' && (
                        <button
                          type="button"
                          data-custom-cal-trigger="true"
                          data-logs-edit-dates="true"
                          aria-label="Edit custom log date range"
                          aria-expanded={showLogCustomCal}
                          onClick={() => {
                            if (logCalAnchorRef.current) {
                              setLogAnchorRect(logCalAnchorRef.current.getBoundingClientRect());
                            }
                            setShowLogCustomCal((prev) => !prev);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            height: '20px',
                            border: showLogCustomCal ? '1px solid #EA580C' : '1px solid #FDBA74',
                            background: showLogCustomCal
                              ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)'
                              : '#FFF7ED',
                            color: showLogCustomCal ? '#FFFFFF' : '#C2410C',
                            borderRadius: '9999px',
                            padding: '0 8px',
                            fontSize: '10.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.14s ease',
                            boxShadow: showLogCustomCal ? '0 2px 6px rgba(234, 88, 12, 0.24)' : 'none',
                          }}
                        >
                          <Calendar size={10.5} strokeWidth={2.3} />
                          <span>Edit Dates</span>
                        </button>
                      )}
                    </div>
                    <div
                      ref={logCalAnchorRef}
                      style={{ position: 'relative' }}
                    >
                      <Calendar
                        size={14}
                        color={draftDateRange !== 'Last 7 Days' ? '#EA580C' : '#64748B'}
                        style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <select
                        id="kpl-al-date"
                        value={draftDateRange}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setDraftDateRange(nextVal);
                          if (nextVal === 'Custom') {
                            if (logCalAnchorRef.current) {
                              setLogAnchorRect(logCalAnchorRef.current.getBoundingClientRect());
                            }
                            setShowLogCustomCal(true);
                          } else {
                            setShowLogCustomCal(false);
                          }
                        }}
                        style={{
                          ...selectStyle,
                          border: draftDateRange !== 'Last 7 Days' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        }}
                      >
                        <option value="Last 7 Days">Last 7 Days</option>
                        <option value="Last 30 Days">Last 30 Days</option>
                        <option value="Last 90 Days">Last 90 Days</option>
                        <option value="Custom">Custom ({formatRangeShort(logCustomRange)})</option>
                      </select>
                      <ChevronDown
                        size={14}
                        color="#64748B"
                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '22px' }}>
                      <label htmlFor="kpl-al-module" style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>
                        Module
                      </label>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <LayoutGrid
                        size={14}
                        color={draftModule !== 'All Modules' ? '#EA580C' : '#64748B'}
                        style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <select
                        id="kpl-al-module"
                        value={draftModule}
                        onChange={(e) => setDraftModule(e.target.value)}
                        style={{
                          ...selectStyle,
                          border: draftModule !== 'All Modules' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        }}
                      >
                        <option value="All Modules">All Modules</option>
                        <option value="Manage Users">Manage Users</option>
                        <option value="Roles & Permissions">Roles & Permissions</option>
                        <option value="User Activity Logs">User Activity Logs</option>
                        <option value="Authentication">Authentication</option>
                        <option value="System Settings">System Settings</option>
                      </select>
                      <ChevronDown
                        size={14}
                        color="#64748B"
                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '22px' }}>
                      <label htmlFor="kpl-al-action" style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>
                        Actions
                      </label>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Activity
                        size={14}
                        strokeWidth={2.1}
                        data-logs-action-icon="activity"
                        color={draftAction !== 'All Actions' ? '#EA580C' : '#64748B'}
                        style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <select
                        id="kpl-al-action"
                        value={draftAction}
                        onChange={(e) => setDraftAction(e.target.value)}
                        style={{
                          ...selectStyle,
                          border: draftAction !== 'All Actions' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        }}
                      >
                        <option value="All Actions">All Actions</option>
                        <option value="User Created">User Created</option>
                        <option value="Role Updated">Role Updated</option>
                        <option value="User Deactivated">User Deactivated</option>
                        <option value="Login">Login</option>
                        <option value="Settings Updated">Settings Updated</option>
                      </select>
                      <ChevronDown
                        size={14}
                        color="#64748B"
                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '22px' }}>
                      <label htmlFor="kpl-al-status" style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>
                        Status
                      </label>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <ShieldCheck
                        size={14}
                        color={draftStatus !== 'All Status' ? '#EA580C' : '#64748B'}
                        style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <select
                        id="kpl-al-status"
                        value={draftStatus}
                        onChange={(e) => setDraftStatus(e.target.value)}
                        style={{
                          ...selectStyle,
                          border: draftStatus !== 'All Status' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        }}
                      >
                        <option value="All Status">All Status</option>
                        <option value="Success">Success</option>
                        <option value="Failed">Failed</option>
                      </select>
                      <ChevronDown
                        size={14}
                        color="#64748B"
                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                    </div>
                  </div>

                  <div
                    className="kpl-al-filter-actions"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <button
                      type="submit"
                      style={{
                        height: '36px',
                        padding: '0 16px',
                        borderRadius: '9999px',
                        background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxShadow: hasPendingLogDraft
                          ? '0 6px 16px rgba(234, 88, 12, 0.34)'
                          : '0 4px 12px rgba(234, 88, 12, 0.22)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Search size={13.5} strokeWidth={2.4} />
                      <span>Apply Filter</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="kpl-admin-um-btn"
                      style={{
                        height: '36px',
                        padding: '0 13px',
                        borderRadius: '9999px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        color: '#334155',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <RotateCcw size={12.5} color="#64748B" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
              </div>

              {typeof document !== 'undefined' &&
                createPortal(
                  <AnimatePresence>
                    {showLogCustomCal && logAnchorRect && (
                      <CustomDateRangePopover
                        anchorRect={logAnchorRect}
                        initialRange={logCustomRange}
                        onApply={handleApplyLogCustomRange}
                        onClose={() => setShowLogCustomCal(false)}
                      />
                    )}
                  </AnimatePresence>,
                  document.body
                )}
            </motion.form>
          )}
        </AnimatePresence>

        <div
          ref={logsTableScrollRef}
          data-logs-table-scroll="true"
          className="kpl-admin-table-scroll"
          style={{
            overflowX: 'auto',
            overflowY: showAllLogs ? 'auto' : 'visible',
            maxHeight: showAllLogs ? '506px' : undefined,
            overscrollBehavior: showAllLogs ? 'contain' : undefined,
            flex: 1,
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', minWidth: '640px' }}>
            <colgroup>
              <col style={{ width: '15.5%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '16.5%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '22%' }} />
              <col style={{ width: '9.5%' }} />
              <col style={{ width: '8.5%' }} />
            </colgroup>
              <thead>
                <tr
                  style={{
                    height: '36px',
                    backgroundColor: '#FAFBFD',
                    textAlign: 'left',
                  }}
                >
                  {['Date & Time', 'User', 'Action', 'Module', 'Details', 'IP Address', 'Status'].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '0 5px',
                        height: '36px',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        color: '#334155',
                        textAlign: col === 'Status' ? 'center' : 'left',
                        whiteSpace: 'nowrap',
                        position: 'sticky',
                        top: 0,
                        zIndex: 3,
                        backgroundColor: '#FAFBFD',
                        boxShadow: 'inset 0 1px 0 #EEF2F6, inset 0 -1px 0 #EEF2F6',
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
                    <td colSpan={7} style={{ padding: '28px 12px', textAlign: 'center', fontSize: '12.5px', color: '#64748B' }}>
                      <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <span>
                          {appliedFilters.dateRange === 'Custom'
                            ? `No audit log entries recorded between ${formatRangeShort(logCustomRange)}.`
                            : 'No activity logs match the selected filters.'}
                        </span>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          style={{
                            padding: '4px 12px',
                            borderRadius: '9999px',
                            border: '1px solid #FDBA74',
                            backgroundColor: '#FFF7ED',
                            color: '#C2410C',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          Reset Log Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const actionMeta = ACTION_ICON_META[row.action] || {
                      icon: Settings,
                      color: '#64748B',
                      bg: '#F1F5F9',
                    };
                    const ActionIcon = actionMeta.icon;
                    const avatarTheme = USER_AVATAR_THEMES[row.role] || USER_AVATAR_THEMES.Administrator;
                    const isSuccess = row.status === 'Success';
                    const matchedUser = users.find((u) => u.name.toLowerCase() === row.user.toLowerCase());

                    return (
                      <tr
                        key={row.id}
                        className="kpl-admin-user-row"
                        onClick={() => {
                          if (matchedUser && onInspectUser) onInspectUser(matchedUser);
                        }}
                        style={{
                          height: '45px',
                          borderBottom: '1px solid #F1F5F9',
                          cursor: matchedUser ? 'pointer' : 'default',
                        }}
                      >
                        <td
                          title={row.dateTime}
                          style={{
                            padding: '10px 5px',
                            fontSize: '11px',
                            color: '#475569',
                            fontVariantNumeric: 'tabular-nums',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {row.dateTime}
                        </td>
                        <td style={{ padding: '10px 5px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                            <span
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                backgroundColor: avatarTheme.bg,
                                color: avatarTheme.color,
                                border: `1px solid ${avatarTheme.border}`,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '9.5px',
                                fontWeight: '700',
                                flexShrink: 0,
                              }}
                            >
                              {getInitials(row.user)}
                            </span>
                            <span
                              title={row.user}
                              style={{
                                fontSize: '11.5px',
                                fontWeight: '600',
                                color: '#0F172A',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {row.user}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 5px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
                            <span
                              style={{
                                width: '19px',
                                height: '19px',
                                borderRadius: '50%',
                                backgroundColor: actionMeta.bg,
                                color: actionMeta.color,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <ActionIcon size={11} strokeWidth={2.3} />
                            </span>
                            <span
                              title={row.action}
                              style={{
                                fontSize: '11.5px',
                                fontWeight: '600',
                                color: '#1E293B',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {row.action}
                            </span>
                          </div>
                        </td>
                        <td
                          title={row.module}
                          style={{
                            padding: '10px 5px',
                            fontSize: '11px',
                            color: '#475569',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {row.module}
                        </td>
                        <td
                          title={row.details}
                          style={{
                            padding: '10px 5px',
                            fontSize: '11px',
                            color: '#334155',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {row.details}
                        </td>
                        <td
                          style={{
                            padding: '10px 5px',
                            fontSize: '11px',
                            color: '#475569',
                            fontVariantNumeric: 'tabular-nums',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row.ipAddress}
                        </td>
                        <td style={{ padding: '10px 5px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              minWidth: '56px',
                              padding: '2.5px 8px',
                              borderRadius: '9999px',
                              fontSize: '10.5px',
                              fontWeight: '700',
                              backgroundColor: isSuccess ? '#DCFCE7' : '#FEE2E2',
                              color: isSuccess ? '#15803D' : '#DC2626',
                              border: isSuccess ? '1px solid #BBF7D0' : '1px solid #FECACA',
                            }}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
      </section>

      <AdminFloatingToast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </motion.div>
  );
};
