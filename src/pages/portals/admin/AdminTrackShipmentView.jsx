import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ship,
  Plane,
  TrainFront,
  Flag,
  MapPin,
  FileText,
  Clock,
  Check,
  Search,
  ArrowRight,
  ScanLine,
  Package,
  Printer,
  Link2,
  Globe,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  Plus,
  Minus,
  RotateCcw,
  X,
  Copy,
  ChevronDown,
} from 'lucide-react';
import { SHIPMENT_STATUS_STYLES, resolvePortMeta } from './shipmentData';
import { WorldBaseMapLayer } from './WorldShipmentRouteMap';

/**
 * Clean inline SVG flag badge for origin/destination country visibility without OS emoji gaps.
 */
const CountryFlagBadge = ({ code = 'GL', title = '' }) => {
  const iso = String(code || 'GL').toUpperCase();
  return (
    <span
      title={title || iso}
      aria-label={title || iso}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '20px',
        height: '14px',
        borderRadius: '3px',
        overflow: 'hidden',
        border: '1px solid rgba(15, 23, 42, 0.14)',
        flexShrink: 0,
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)',
      }}
    >
      <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
        {iso === 'CN' && (
          <>
            <rect width="24" height="16" fill="#DE2910" />
            <circle cx="5.2" cy="4.8" r="1.7" fill="#FFDE00" />
            <circle cx="8.6" cy="2.6" r="0.55" fill="#FFDE00" />
            <circle cx="9.7" cy="4.2" r="0.55" fill="#FFDE00" />
            <circle cx="9.6" cy="6.2" r="0.55" fill="#FFDE00" />
            <circle cx="8.4" cy="7.6" r="0.55" fill="#FFDE00" />
          </>
        )}
        {iso === 'US' && (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            {[0, 2.4, 4.8, 7.2, 9.6, 12, 14.4].map((y) => (
              <rect key={y} y={y} width="24" height="1.25" fill="#B22234" />
            ))}
            <rect width="10.5" height="8.5" fill="#3C3B6E" />
            <circle cx="3" cy="2.5" r="0.6" fill="#FFFFFF" />
            <circle cx="6" cy="2.5" r="0.6" fill="#FFFFFF" />
            <circle cx="8.8" cy="2.5" r="0.6" fill="#FFFFFF" />
            <circle cx="4.5" cy="4.4" r="0.6" fill="#FFFFFF" />
            <circle cx="7.4" cy="4.4" r="0.6" fill="#FFFFFF" />
            <circle cx="3" cy="6.3" r="0.6" fill="#FFFFFF" />
            <circle cx="6" cy="6.3" r="0.6" fill="#FFFFFF" />
            <circle cx="8.8" cy="6.3" r="0.6" fill="#FFFFFF" />
          </>
        )}
        {iso === 'IN' && (
          <>
            <rect y="0" width="24" height="5.3" fill="#FF9933" />
            <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
            <rect y="10.7" width="24" height="5.3" fill="#138808" />
            <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.9" />
          </>
        )}
        {iso === 'NL' && (
          <>
            <rect y="0" width="24" height="5.3" fill="#AE1C28" />
            <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
            <rect y="10.7" width="24" height="5.3" fill="#21468B" />
          </>
        )}
        {iso === 'AE' && (
          <>
            <rect y="0" width="24" height="5.3" fill="#00732F" />
            <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
            <rect y="10.7" width="24" height="5.3" fill="#000000" />
            <rect x="0" y="0" width="6.2" height="16" fill="#FF0000" />
          </>
        )}
        {iso === 'GB' && (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.3" />
            <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.2" />
          </>
        )}
        {iso === 'SG' && (
          <>
            <rect y="0" width="24" height="8" fill="#EF3340" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <circle cx="5.2" cy="4" r="2.2" fill="#FFFFFF" />
            <circle cx="6" cy="4" r="1.8" fill="#EF3340" />
          </>
        )}
        {iso === 'DE' && (
          <>
            <rect y="0" width="24" height="5.3" fill="#000000" />
            <rect y="5.3" width="24" height="5.4" fill="#DD0000" />
            <rect y="10.7" width="24" height="5.3" fill="#FFCE00" />
          </>
        )}
        {iso === 'AU' && (
          <>
            <rect width="24" height="16" fill="#00008B" />
            <rect width="10" height="7" fill="#012169" />
            <path d="M5 0 V7 M0 3.5 H10" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M5 0 V7 M0 3.5 H10" stroke="#C8102E" strokeWidth="0.9" />
            <circle cx="17.5" cy="4.5" r="1" fill="#FFFFFF" />
            <circle cx="15" cy="8.5" r="0.9" fill="#FFFFFF" />
            <circle cx="20" cy="8.5" r="0.9" fill="#FFFFFF" />
            <circle cx="17.5" cy="12" r="1.1" fill="#FFFFFF" />
          </>
        )}
        {iso === 'KR' && (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="3.4" fill="#CD2E3A" />
            <path d="M8.6 8 A3.4 3.4 0 0 0 15.4 8 Z" fill="#0047A0" />
          </>
        )}
        {iso === 'CA' && (
          <>
            <rect x="0" width="6" height="16" fill="#FF0000" />
            <rect x="6" width="12" height="16" fill="#FFFFFF" />
            <rect x="18" width="6" height="16" fill="#FF0000" />
            <polygon points="12,3.8 13.4,7 16,6.8 14,9 14.8,11.6 12,10.2 9.2,11.6 10,9 8,6.8 10.6,7" fill="#FF0000" />
          </>
        )}
        {iso === 'CH' && (
          <>
            <rect width="24" height="16" fill="#DA291C" />
            <rect x="10.2" y="3.5" width="3.6" height="9" fill="#FFFFFF" />
            <rect x="7.5" y="6.2" width="9" height="3.6" fill="#FFFFFF" />
          </>
        )}
        {iso === 'BE' && (
          <>
            <rect x="0" width="8" height="16" fill="#000000" />
            <rect x="8" width="8" height="16" fill="#FAE042" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </>
        )}
        {iso === 'SE' && (
          <>
            <rect width="24" height="16" fill="#006AA7" />
            <rect x="7" width="3" height="16" fill="#FECC00" />
            <rect y="6.5" width="24" height="3" fill="#FECC00" />
          </>
        )}
        {iso === 'JP' && (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4" fill="#BC002D" />
          </>
        )}
        {iso === 'TH' && (
          <>
            <rect y="0" width="24" height="2.6" fill="#A51931" />
            <rect y="2.6" width="24" height="2.6" fill="#FFFFFF" />
            <rect y="5.2" width="24" height="5.6" fill="#2D2A4A" />
            <rect y="10.8" width="24" height="2.6" fill="#FFFFFF" />
            <rect y="13.4" width="24" height="2.6" fill="#A51931" />
          </>
        )}
        {!['CN', 'US', 'IN', 'NL', 'AE', 'GB', 'SG', 'DE', 'AU', 'KR', 'CA', 'CH', 'BE', 'SE', 'JP', 'TH'].includes(iso) && (
          <>
            <rect width="24" height="16" fill="#E0F2FE" />
            <circle cx="12" cy="8" r="4.5" fill="#0284C7" />
          </>
        )}
      </svg>
    </span>
  );
};

/**
 * Executive multi-layered duotone icon medallions for the 4 Track Shipment summary cards.
 */
const PremiumTrackCardIcon = ({ variant, mode = 'Ocean Freight', status = 'In Transit' }) => {
  const isAir = mode === 'Air Cargo';
  const isRail = mode === 'Inland Rail';

  if (variant === 'shipment') {
    return (
      <span
        className="kpl-trk-summary-icon"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '14px',
          background: 'linear-gradient(145deg, #FFB347 0%, #FF8418 48%, #EA580C 100%)',
          boxShadow: '0 8px 18px -4px rgba(234, 88, 12, 0.36), inset 0 1px 1px rgba(255, 255, 255, 0.42)',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true">
          {isAir ? (
            <>
              <path d="M5 17.5 L14 14 L23 17.5 L23 19.5 L15.5 17.5 L15.5 22 L18 23.5 L18 25 L14 24 L10 25 L10 23.5 L12.5 22 L12.5 17.5 L5 19.5 Z" fill="#FFFFFF" />
              <path d="M12.5 6.5 C12.5 5 15.5 5 15.5 6.5 L16 14.5 L12 14.5 Z" fill="#FFE8CC" />
            </>
          ) : isRail ? (
            <>
              <rect x="7" y="5" width="14" height="14.5" rx="3.5" fill="#FFFFFF" />
              <rect x="9" y="7.5" width="10" height="5" rx="1.2" fill="#FDBA74" />
              <circle cx="10.5" cy="15.8" r="1.4" fill="#EA580C" />
              <circle cx="17.5" cy="15.8" r="1.4" fill="#EA580C" />
              <path d="M8.5 22.5 L11 19.5 M19.5 22.5 L17 19.5 M7.5 23 L20.5 23" stroke="#FFE8CC" strokeWidth="1.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <rect x="9" y="5" width="10" height="6" rx="1.5" fill="#FFF7ED" />
              <rect x="11" y="6.8" width="6" height="2" rx="0.6" fill="#EA580C" opacity="0.65" />
              <path d="M6.5 12.5 H21.5 L20 18.8 C19.6 20 18.4 20.6 14 20.6 C9.6 20.6 8.4 20 8 18.8 Z" fill="#FFFFFF" />
              <path d="M5 22.5 Q9.5 20.5 14 22.5 T23 22.5" fill="none" stroke="#FFE8CC" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </svg>
      </span>
    );
  }

  if (variant === 'origin') {
    return (
      <span
        className="kpl-trk-summary-icon"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '14px',
          background: 'linear-gradient(145deg, #FFF7ED 0%, #FFEDD5 100%)',
          boxShadow: '0 6px 14px -4px rgba(234, 88, 12, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
          border: '1.5px solid #FDBA74',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true">
          <circle cx="13" cy="15" r="8.5" fill="#FFFFFF" stroke="#FB923C" strokeWidth="1.7" />
          <ellipse cx="13" cy="15" rx="4.2" ry="8.5" fill="none" stroke="#FED7AA" strokeWidth="1.4" />
          <line x1="4.8" y1="15" x2="21.2" y2="15" stroke="#FED7AA" strokeWidth="1.4" />
          <path
            d="M19.5 4.2 C16.6 4.2 14.5 6.3 14.5 9.1 C14.5 12.6 19.5 16.4 19.5 16.4 C19.5 16.4 24.5 12.6 24.5 9.1 C24.5 6.3 22.4 4.2 19.5 4.2 Z"
            fill="#EA580C"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
          <circle cx="19.5" cy="9" r="1.9" fill="#FFFFFF" />
        </svg>
      </span>
    );
  }

  if (variant === 'dest') {
    return (
      <span
        className="kpl-trk-summary-icon"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '14px',
          background: 'linear-gradient(145deg, #EFF6FF 0%, #DBEAFE 100%)',
          boxShadow: '0 6px 14px -4px rgba(37, 99, 235, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
          border: '1.5px solid #93C5FD',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true">
          <circle cx="14" cy="19.5" r="5.5" fill="#BFDBFE" opacity="0.65" />
          <circle cx="14" cy="19.5" r="2.2" fill="#2563EB" />
          <line x1="10" y1="6.5" x2="10" y2="21" stroke="#1E40AF" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M10.5 7 L22 9.2 L19.2 12.4 L22 15.6 L10.5 14.2 Z" fill="#2563EB" />
          <path d="M13 8.8 H16.5 V12.5 H13 Z" fill="#FFFFFF" opacity="0.85" />
        </svg>
      </span>
    );
  }

  const etaPalette =
    status === 'Delayed'
      ? { bg: 'linear-gradient(145deg, #F5F3FF 0%, #EDE9FE 100%)', border: '#C4B5FD', accent: '#7C3AED', light: '#DDD6FE', shadow: 'rgba(124, 58, 237, 0.16)' }
      : status === 'Booked'
        ? { bg: 'linear-gradient(145deg, #FFF7ED 0%, #FFEDD5 100%)', border: '#FDBA74', accent: '#EA580C', light: '#FED7AA', shadow: 'rgba(234, 88, 12, 0.16)' }
        : { bg: 'linear-gradient(145deg, #ECFDF5 0%, #DCFCE7 100%)', border: '#86EFAC', accent: '#16A34A', light: '#BBF7D0', shadow: 'rgba(22, 163, 74, 0.16)' };

  return (
    <span
      className="kpl-trk-summary-icon"
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '14px',
        background: etaPalette.bg,
        boxShadow: `0 6px 14px -4px ${etaPalette.shadow}, inset 0 1px 0 rgba(255, 255, 255, 0.9)`,
        border: `1.5px solid ${etaPalette.border}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true">
        <rect x="4.5" y="6.5" width="16" height="15" rx="3" fill="#FFFFFF" stroke={etaPalette.accent} strokeWidth="1.7" />
        <path d="M4.5 10.5 H20.5" stroke={etaPalette.accent} strokeWidth="1.7" />
        <line x1="9" y1="4.5" x2="9" y2="8" stroke={etaPalette.accent} strokeWidth="1.9" strokeLinecap="round" />
        <line x1="16" y1="4.5" x2="16" y2="8" stroke={etaPalette.accent} strokeWidth="1.9" strokeLinecap="round" />
        <rect x="7.8" y="13.2" width="4" height="3" rx="0.8" fill={etaPalette.light} />
        <circle cx="19.5" cy="19.5" r="5" fill={etaPalette.accent} stroke="#FFFFFF" strokeWidth="1.4" />
        <path d="M17.5 19.5 L19 21 L21.8 18.2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
};

/**
 * Evaluates a point along quadratic Bezier M P0 Q P1 P2 at t in [0, 1].
 */
function evalQuadraticPoint(p0, ctrl, p2, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * ctrl.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * ctrl.y + t * t * p2.y,
  };
}

/**
 * Splits quadratic Bezier at progress parameter t into the active traveled segment (P0 -> B(t)).
 */
function partialQuadraticPath(p0, ctrl, p2, t) {
  const c1 = { x: p0.x + (ctrl.x - p0.x) * t, y: p0.y + (ctrl.y - p0.y) * t };
  const mid = evalQuadraticPoint(p0, ctrl, p2, t);
  return `M ${p0.x} ${p0.y} Q ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${mid.x.toFixed(1)} ${mid.y.toFixed(1)}`;
}

const SEARCH_MODES = [
  {
    id: 'shipment',
    line1: 'Track by',
    line2: 'Shipment No.',
    label: 'Shipment Number',
    placeholder: 'Enter Shipment Number (e.g. SHP-2025-1028-001)',
    icon: ScanLine,
  },
  {
    id: 'container',
    line1: 'Track by',
    line2: 'Container No.',
    label: 'Container Number',
    placeholder: 'Enter Container Number (e.g. MSKU-482910-4)',
    icon: Package,
  },
  {
    id: 'bol',
    line1: 'Track by',
    line2: 'Bill of Lading',
    label: 'Bill of Lading',
    placeholder: 'Enter Bill of Lading (e.g. BOL-789456)',
    icon: FileText,
  },
];

export const AdminTrackShipmentView = ({
  shipments = [],
  activeShipment,
  onSelectShipment,
  onOpenModal,
  onAdvanceMilestone,
  onQuickStatusChange,
  onPrintSheet,
  onCopyLink,
  showToast,
}) => {
  const [searchMode, setSearchMode] = useState('shipment');
  const [queryText, setQueryText] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mapMode, setMapMode] = useState('live'); // 'live' | 'route'
  const [mapZoom, setMapZoom] = useState(1);
  const [hoveredPin, setHoveredPin] = useState(null); // 'origin' | 'craft' | 'dest' | null
  const [pinnedMapKey, setPinnedMapKey] = useState(null);
  const [selectedStageIdx, setSelectedStageIdx] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [focusedSummaryCard, setFocusedSummaryCard] = useState(null);
  const [browseAll, setBrowseAll] = useState(false);
  const [worldFit, setWorldFit] = useState(false);

  const shp = activeShipment || shipments[0];
  if (!shp) return null;

  const activeMapPopover = hoveredPin || pinnedMapKey;

  const currentModeMeta = SEARCH_MODES.find((m) => m.id === searchMode) || SEARCH_MODES[0];

  const modeFilteredShipments = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return shipments;
    return shipments.filter((s) => {
      if (searchMode === 'container') {
        return (s.containerNo || '').toLowerCase().includes(q);
      }
      if (searchMode === 'bol') {
        return (s.billOfLading || '').toLowerCase().includes(q);
      }
      return s.shipmentNo.toLowerCase().includes(q);
    });
  }, [shipments, queryText, searchMode]);

  const dropdownList = useMemo(
    () => (browseAll ? shipments : modeFilteredShipments),
    [browseAll, shipments, modeFilteredShipments]
  );

  const matchingShipments = useMemo(
    () => (browseAll ? dropdownList : dropdownList.slice(0, 8)),
    [browseAll, dropdownList]
  );

  const handleTrackSubmit = (e) => {
    if (e) e.preventDefault();
    setBrowseAll(false);
    const q = queryText.trim().toLowerCase();
    if (!q) {
      setDropdownOpen(false);
      showToast?.(`Enter a ${currentModeMeta.label} to track`);
      return;
    }
    const exactMatch =
      modeFilteredShipments.find((s) => {
        if (searchMode === 'container') return (s.containerNo || '').toLowerCase() === q;
        if (searchMode === 'bol') return (s.billOfLading || '').toLowerCase() === q;
        return s.shipmentNo.toLowerCase() === q;
      }) || modeFilteredShipments[0];

    if (exactMatch) {
      onSelectShipment?.(exactMatch.id);
      setSelectedStageIdx(null);
      setPinnedMapKey(null);
      setFocusedSummaryCard(null);
      setWorldFit(false);
      setMapZoom(1);
      setDropdownOpen(false);
      showToast?.(`Loaded live tracking for ${exactMatch.shipmentNo}`);
    } else {
      showToast?.(`No shipment found matching ${currentModeMeta.label} "${queryText.trim()}"`);
    }
  };

  const handleSelectSuggestion = (item) => {
    onSelectShipment?.(item.id);
    setSelectedStageIdx(null);
    setPinnedMapKey(null);
    setFocusedSummaryCard(null);
    setWorldFit(false);
    setMapZoom(1);
    setQueryText(
      searchMode === 'container'
        ? item.containerNo || item.shipmentNo
        : searchMode === 'bol'
          ? item.billOfLading || item.shipmentNo
          : item.shipmentNo
    );
    setDropdownOpen(false);
    setBrowseAll(false);
    showToast?.(`Tracking ${item.shipmentNo} (${item.origin} → ${item.destination})`);
  };

  const originMeta = useMemo(
    () => resolvePortMeta(shp.origin, shp.originCountry, shp.originCode),
    [shp.origin, shp.originCountry, shp.originCode]
  );
  const destMeta = useMemo(
    () => resolvePortMeta(shp.destination, shp.destinationCountry, shp.destinationCode),
    [shp.destination, shp.destinationCountry, shp.destinationCode]
  );

  // Route bezier, adaptive camera viewBox, & craft telemetry
  const routeGeom = useMemo(() => {
    const dx = Math.abs(destMeta.x - originMeta.x);
    const arcLift = Math.max(40, Math.min(132, dx * 0.27));
    const ctrl = {
      x: Math.round(((originMeta.x + destMeta.x) / 2) * 10) / 10,
      y: Math.max(32, Math.round((Math.min(originMeta.y, destMeta.y) - arcLift) * 10) / 10),
    };
    const stageIdx = shp.currentStageIndex ?? 1;
    const t = stageIdx === 0 ? 0.16 : stageIdx === 1 ? 0.5 : stageIdx === 2 ? 0.74 : 0.78;
    const craft = evalQuadraticPoint(originMeta, ctrl, destMeta, t);
    const tx = 2 * (1 - t) * (ctrl.x - originMeta.x) + 2 * t * (destMeta.x - ctrl.x);
    const ty = 2 * (1 - t) * (ctrl.y - originMeta.y) + 2 * t * (destMeta.y - ctrl.y);
    const headingDeg = Math.round((Math.atan2(ty, tx) * 180) / Math.PI);
    const facingLeft = tx < 0;

    // Compute adaptive 1000:420 regional camera bounding Origin, Destination, and Route Apex (or full globe when worldFit is active)
    const minX = Math.min(originMeta.x, destMeta.x, craft.x);
    const maxX = Math.max(originMeta.x, destMeta.x, craft.x);
    const minY = Math.min(originMeta.y, destMeta.y, ctrl.y);
    const maxY = Math.max(originMeta.y, destMeta.y, craft.y);
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    const targetW = worldFit
      ? 1000
      : Math.max(370, Math.min(1000, Math.max(spanX * 2.15, spanY * 2.35 * (1000 / 420))));
    const baseW = targetW / mapZoom;
    const baseH = baseW * 0.42;
    const cx = worldFit ? 500 : (minX + maxX) / 2;
    const cy = worldFit ? 210 : Math.max(minY + spanY * 0.48, baseH * 0.48);
    const vbX = Math.max(0, Math.min(1000 - baseW, cx - baseW / 2));
    const vbY = Math.max(0, Math.min(420 - baseH, cy - baseH * 0.5));

    const waypoints = [0.25, 0.5, 0.75].map((wt, wIdx) => ({
      t: wt,
      idx: wIdx,
      passed: wt <= t,
      ...evalQuadraticPoint(originMeta, ctrl, destMeta, wt),
    }));

    return {
      ctrl,
      fullPath: `M ${originMeta.x} ${originMeta.y} Q ${ctrl.x} ${ctrl.y}, ${destMeta.x} ${destMeta.y}`,
      activePath: partialQuadraticPath(originMeta, ctrl, destMeta, t),
      craft,
      waypoints,
      headingDeg,
      facingLeft,
      t,
      vb: { x: vbX, y: vbY, w: baseW, h: baseH },
    };
  }, [originMeta, destMeta, shp.currentStageIndex, mapZoom, worldFit]);

  const milestones = shp.milestones || [];
  const stageIdx = shp.currentStageIndex ?? 1; // 0: Picked Up, 1: In Transit, 2: At Port, 3: Delivered

  // Map 4 shipment milestones cleanly into the 5-step Status Panel & 5-node Tracking Timeline
  const activeStep5 = stageIdx === 0 ? 0 : stageIdx === 1 ? 2 : stageIdx === 2 ? 3 : 4;
  const focusedStep5 = selectedStageIdx ?? activeStep5;

  const locationZoneLabel =
    shp.status === 'Delivered'
      ? `Port ${shp.destination}`
      : shp.status === 'Delayed'
        ? `${shp.destination} Hold`
        : shp.status === 'Booked'
          ? `${shp.origin} Terminal`
          : shp.origin === 'Shanghai' && shp.destination === 'New York'
            ? 'Pacific Ocean'
            : shp.origin === 'Singapore' && shp.destination === 'Los Angeles'
              ? 'Pacific Ocean'
              : shp.mode === 'Air Cargo'
                ? 'Int’l Air Corridor'
                : shp.mode === 'Inland Rail'
                  ? 'Rail Corridor'
                  : 'At Sea';

  const statusSteps5 = [
    {
      title: 'Shipment Booked',
      meta: `${shp.etd || 'Oct 20, 2025'} 10:15 AM`,
      completed: true,
      icon: Check,
    },
    {
      title: 'Departed Origin',
      meta: `${milestones[0]?.date || shp.etd} ${milestones[0]?.time || '08:30 PM'}`,
      completed: stageIdx >= 1 || activeStep5 > 1,
      icon: Check,
    },
    {
      title: stageIdx === 2 && shp.status === 'Delayed' ? 'Delayed / Hold' : 'In Transit',
      meta: `Current Location: ${shp.status === 'Delivered' ? shp.destination : locationZoneLabel}`,
      isLive: shp.status !== 'Delivered' && stageIdx <= 2,
      completed: stageIdx >= 3,
      isCurrent: activeStep5 === 2,
      icon: shp.mode === 'Air Cargo' ? Plane : shp.mode === 'Inland Rail' ? TrainFront : Ship,
    },
    {
      title: 'Arriving at Destination',
      meta: milestones[2]?.date
        ? `${milestones[2].date}${stageIdx < 3 ? ' (Expected)' : ''}`
        : `${shp.eta} (Expected)`,
      completed: stageIdx >= 3,
      isCurrent: activeStep5 === 3,
      icon: shp.mode === 'Air Cargo' ? Plane : Flag,
    },
    {
      title: 'Delivered',
      meta: shp.status === 'Delivered' ? `${shp.eta} ${milestones[3]?.time || ''}`.trim() : '—',
      completed: shp.status === 'Delivered',
      isCurrent: activeStep5 === 4,
      icon: Check,
    },
  ];

  const timelineNodes5 = [
    {
      title: 'Shipment\nPicked Up',
      sub: `${shp.etd || 'Oct 20, 2025'}`,
      sub2: milestones[0]?.time || '10:15 AM',
      completed: true,
      icon: Package,
    },
    {
      title: `Departed\n${shp.origin}`,
      sub: milestones[0]?.date || shp.etd,
      sub2: milestones[0]?.time || '08:30 PM',
      completed: stageIdx >= 1 || activeStep5 > 1,
      icon: Check,
    },
    {
      title: `On Its Way\nto ${shp.destinationCountry || destMeta.country || shp.destination}`,
      sub: shp.status === 'Delivered' ? milestones[1]?.date || '' : '(Estimated)',
      sub2: '',
      completed: stageIdx >= 2,
      isCurrent: activeStep5 === 2,
      icon: shp.mode === 'Air Cargo' ? Plane : shp.mode === 'Inland Rail' ? TrainFront : Ship,
    },
    {
      title: 'Arriving\nSoon',
      sub: milestones[2]?.date || '',
      sub2: '',
      completed: stageIdx >= 3,
      isCurrent: activeStep5 === 3,
      icon: shp.mode === 'Air Cargo' ? Plane : Flag,
    },
    {
      title: 'Delivered',
      sub: shp.status === 'Delivered' ? shp.eta : '',
      sub2: shp.status === 'Delivered' ? milestones[3]?.time || '' : '',
      completed: shp.status === 'Delivered',
      isCurrent: activeStep5 === 4,
      icon: CheckCircle2,
    },
  ];

  const cleanWeight = (shp.weight || '').split('·')[0]?.trim() || '12,500 KG';
  const transportModeLabel = shp.mode === 'Ocean Freight' ? 'Sea Freight' : shp.mode || 'Sea Freight';
  const deliveryBadgeMeta =
    shp.status === 'Delayed'
      ? { label: 'Delayed', bg: '#F3E8FF', color: '#7C3AED', dot: '#8B5CF6', border: '#DDD6FE' }
      : shp.status === 'Booked'
        ? { label: 'Scheduled', bg: '#FFF7ED', color: '#C2410C', dot: '#EA580C', border: '#FED7AA' }
        : { label: 'On Time', bg: '#DCFCE7', color: '#15803D', dot: '#22C55E', border: '#BBF7D0' };

  const scopedTrackStyles = `
    .kpl-trk-top4-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }
    .kpl-trk-bottom-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.45fr);
      gap: 16px;
      align-items: stretch;
    }
    .kpl-trk-mode-tab {
      transition: all 0.16s ease;
    }
    .kpl-trk-mode-tab:hover:not(.active) {
      background-color: #FFFFFF !important;
      color: #EA580C !important;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
    }
    .kpl-trk-cta-btn {
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .kpl-trk-cta-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 10px 22px -4px rgba(234, 88, 12, 0.36) !important;
    }
    .kpl-trk-summary-icon {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .kpl-trk-summary-card {
      position: relative;
      overflow: hidden;
      background: linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%);
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
    }
    .kpl-trk-summary-card:hover {
      transform: translateY(-2px);
      border-color: #FDBA74 !important;
      box-shadow: 0 12px 24px -8px rgba(234, 88, 12, 0.14) !important;
    }
    .kpl-trk-summary-card:hover .kpl-trk-summary-icon {
      transform: scale(1.06) translateY(-1px);
    }
    .kpl-trk-summary-card.is-active {
      border-color: #EA580C !important;
      background: linear-gradient(180deg, #FFFBF7 0%, #FFFFFF 100%);
      box-shadow: 0 12px 26px -8px rgba(234, 88, 12, 0.2) !important;
    }
    .kpl-trk-stage-row {
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .kpl-trk-stage-row:hover {
      background-color: #FFFBF7;
    }
    .kpl-trk-node-btn {
      transition: transform 0.15s ease;
    }
    .kpl-trk-node-btn:hover {
      transform: translateY(-2px);
    }
    @keyframes kpl-trk-route-dash {
      to {
        stroke-dashoffset: -28;
      }
    }
    @keyframes kpl-trk-pulse-ring {
      0% { transform: scale(0.7); opacity: 0.78; }
      75% { transform: scale(1.65); opacity: 0; }
      100% { transform: scale(1.65); opacity: 0; }
    }
    @keyframes kpl-trk-ship-bob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.4px); }
    }
    @keyframes kpl-trk-beacon-dot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.35); opacity: 0.55; }
    }
    @media (max-width: 1120px) {
      .kpl-trk-top4-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .kpl-trk-bottom-grid {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 640px) {
      .kpl-trk-top4-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  const OriginPinCraft = shp.mode === 'Air Cargo' ? Plane : shp.mode === 'Inland Rail' ? TrainFront : Ship;

  // Project SVG world coordinates into viewport percentage through active route camera viewBox
  const toPctX = (worldX) => Math.max(9, Math.min(91, ((worldX - routeGeom.vb.x) / routeGeom.vb.w) * 100));
  const toPctY = (worldY) => Math.max(6, Math.min(82, ((worldY - routeGeom.vb.y) / routeGeom.vb.h) * 100));
  const originPct = { x: toPctX(originMeta.x), y: toPctY(originMeta.y) };
  const destPct = { x: toPctX(destMeta.x), y: toPctY(destMeta.y) };
  const craftPct = { x: toPctX(routeGeom.craft.x), y: toPctY(routeGeom.craft.y) };

  // Position Origin & Destination port badges cleanly outward from trajectory and clear of bottom HUD bar
  const originLeftOfDest = originPct.x <= destPct.x;
  const originAboveDest = originPct.y <= destPct.y;
  const placePinBadge = (pinPct, isLeft, isUpper) => {
    const safeTopAbove = Math.max(6, pinPct.y - 21);
    const safeTopBelow = Math.min(71, pinPct.y + 5);
    const inBottomHudZone = pinPct.y > 54 && pinPct.x < 52;
    const top = inBottomHudZone ? safeTopAbove : isUpper ? safeTopAbove : safeTopBelow;
    const horizontalShift = Math.abs(originPct.x - destPct.x) < 28 ? (isLeft ? -5 : 5) : 0;
    const left = Math.max(10, Math.min(90, pinPct.x + horizontalShift));
    return { left, top };
  };
  const originPos = placePinBadge(originPct, originLeftOfDest, originAboveDest);
  const destPos = placePinBadge(destPct, !originLeftOfDest, !originAboveDest);
  const originLabelLeft = originPos.left;
  const originLabelTop = originPos.top;
  const destLabelLeft = destPos.left;
  const destLabelTop = destPos.top;
  const zoneCardGradient =
    shp.status === 'Delayed'
      ? 'linear-gradient(90deg, #F3E8FF 0%, #EDE9FE 100%)'
      : shp.status === 'Booked'
        ? 'linear-gradient(90deg, #FFF7ED 0%, #FFEDD5 100%)'
        : shp.status === 'Delivered'
          ? 'linear-gradient(90deg, #DCFCE7 0%, #D1FAE5 100%)'
          : 'linear-gradient(90deg, #DCFCE7 0%, #E0F2FE 100%)';
  const milestonePct = shp.status === 'Delivered' ? 100 : stageIdx === 0 ? 25 : stageIdx === 1 ? 58 : 82;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <style>{scopedTrackStyles}</style>

      {/* ================================================================
          ROW 2: Premium Segmented Track-By Dock + Glow Lookup Control
          ================================================================ */}
      <section
        aria-label="Shipment Tracking Search"
        className="kpl-admin-card"
        style={{
          padding: '8px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          position: 'relative',
          zIndex: 25,
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FCFDFE 100%)',
          boxShadow: '0 8px 24px -10px rgba(15, 23, 42, 0.08)',
        }}
      >
        {/* Recessed Segmented Dock for 3 Lookup Modes */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px',
            borderRadius: '12px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            flexWrap: 'wrap',
          }}
        >
          {SEARCH_MODES.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = searchMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSearchMode(tab.id);
                  setQueryText('');
                  setBrowseAll(false);
                  setDropdownOpen(false);
                }}
                className={`kpl-trk-mode-tab ${isActive ? 'active' : ''}`}
                style={{
                  height: '40px',
                  padding: '0 13px',
                  borderRadius: '9px',
                  border: isActive ? '1px solid #EA580C' : '1px solid transparent',
                  background: isActive ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#334155',
                  boxShadow: isActive
                    ? '0 6px 14px rgba(234, 88, 12, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.28)'
                    : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  flexShrink: 0,
                }}
              >
                <TabIcon size={16} color={isActive ? '#FFFFFF' : '#475569'} strokeWidth={2.2} />
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, fontSize: '11px', fontWeight: '700' }}>
                  <span>{tab.line1}</span>
                  <span>{tab.line2}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Focused-Glow Search Box + Quick-Browse + CTA */}
        <form
          onSubmit={handleTrackSubmit}
          style={{
            flex: '1 1 320px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            position: 'relative',
          }}
        >
          <div style={{ position: 'relative', flex: 1 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '44px',
                borderRadius: '11px',
                border: searchFocused || dropdownOpen ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                backgroundColor: searchFocused || dropdownOpen ? '#FFFFFF' : '#FAFBFD',
                boxShadow:
                  searchFocused || dropdownOpen
                    ? '0 0 0 3px rgba(251, 146, 60, 0.14)'
                    : 'inset 0 1px 2px rgba(15, 23, 42, 0.03)',
                padding: '0 6px 0 12px',
                gap: '8px',
                transition: 'all 0.16s ease',
              }}
            >
              <Search size={15.5} color={searchFocused || dropdownOpen ? '#EA580C' : '#94A3B8'} strokeWidth={2.2} style={{ flexShrink: 0 }} />
              <input
                type="text"
                value={queryText}
                aria-label="Lookup shipment"
                placeholder={currentModeMeta.placeholder}
                onFocus={() => {
                  setSearchFocused(true);
                  if (queryText.trim()) setDropdownOpen(true);
                }}
                onBlur={() => {
                  setSearchFocused(false);
                  setTimeout(() => {
                    setDropdownOpen(false);
                    setBrowseAll(false);
                  }, 160);
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setQueryText(val);
                  setBrowseAll(false);
                  setDropdownOpen(val.trim().length > 0);
                }}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: '100%',
                  border: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '12.5px',
                  fontWeight: '500',
                  color: '#0F172A',
                  outline: 'none',
                }}
              />
              {queryText && (
                <button
                  type="button"
                  aria-label="Clear lookup"
                  onClick={() => {
                    setQueryText('');
                    setBrowseAll(false);
                    setDropdownOpen(false);
                  }}
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    backgroundColor: '#F1F5F9',
                    color: '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <X size={12} />
                </button>
              )}
              <button
                type="button"
                aria-label="Browse registered shipments"
                onMouseDown={(ev) => {
                  ev.preventDefault();
                  const nextOpen = !dropdownOpen;
                  setBrowseAll(nextOpen);
                  setDropdownOpen(nextOpen);
                }}
                style={{
                  height: '30px',
                  padding: '0 10px',
                  borderRadius: '8px',
                  backgroundColor: dropdownOpen ? '#FFF7ED' : '#F1F5F9',
                  border: dropdownOpen ? '1px solid #FED7AA' : '1px solid transparent',
                  color: dropdownOpen ? '#C2410C' : '#475569',
                  fontSize: '11px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <span>Browse ({shipments.length})</span>
                <ChevronDown size={12} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.16s ease' }} />
              </button>
            </div>

            {/* Quick Autocomplete Dropdown across all registered shipments */}
            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="Matching shipments"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  backgroundColor: '#FFFFFF',
                  borderRadius: '13px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 20px 44px rgba(15, 23, 42, 0.16)',
                  padding: '6px',
                  maxHeight: '280px',
                  overflowY: 'auto',
                  zIndex: 50,
                }}
              >
                <div
                  style={{
                    padding: '5px 10px 7px 10px',
                    marginBottom: '4px',
                    borderBottom: '1px solid #F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    color: '#64748B',
                  }}
                >
                  <span>{browseAll || !queryText.trim() ? `All by ${currentModeMeta.label}` : `Matches by ${currentModeMeta.label}`}</span>
                  <span>{dropdownList.length} matches</span>
                </div>
                {matchingShipments.length === 0 ? (
                  <div style={{ padding: '10px 12px', fontSize: '12px', color: '#64748B' }}>
                    No registered shipments match "{queryText}".
                  </div>
                ) : (
                  matchingShipments.map((item) => {
                    const selected = item.id === shp.id;
                    const st = SHIPMENT_STATUS_STYLES[item.status] || SHIPMENT_STATUS_STYLES['In Transit'];
                    const codeDisplay =
                      searchMode === 'container'
                        ? item.containerNo || item.shipmentNo
                        : searchMode === 'bol'
                          ? item.billOfLading || item.shipmentNo
                          : item.shipmentNo;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseDown={(ev) => {
                          ev.preventDefault();
                          handleSelectSuggestion(item);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '9px',
                          backgroundColor: selected ? '#FFF7ED' : 'transparent',
                          border: selected ? '1px solid #FED7AA' : '1px solid transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: selected ? '#C2410C' : '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                            {codeDisplay}
                          </span>
                          <span style={{ fontSize: '11.5px', color: '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.origin} → {item.destination} · {item.consignee}
                          </span>
                        </div>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            fontSize: '10px',
                            fontWeight: '700',
                            backgroundColor: st.bg,
                            color: st.color,
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          {item.status}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="kpl-trk-cta-btn"
            style={{
              height: '44px',
              padding: '0 18px',
              borderRadius: '11px',
              background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '12.5px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              boxShadow: '0 6px 16px rgba(234, 88, 12, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
              cursor: 'pointer',
            }}
          >
            <span>Track Shipment</span>
            <ArrowRight size={14} />
          </button>
        </form>
      </section>

      {/* ================================================================
          ROW 3: 4 Interactive Premium Consignment Summary Cards
          ================================================================ */}
      <section aria-label="Tracked Shipment Summary" className="kpl-trk-top4-grid">
        {/* Card 1: Shipment No. (1-Click Copy Telemetry) */}
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText?.(shp.shipmentNo).catch(() => {});
            setCopiedId(true);
            setFocusedSummaryCard('id');
            setTimeout(() => setCopiedId(false), 1600);
            showToast?.(`Copied tracking ID ${shp.shipmentNo}`);
          }}
          title="Click to copy Shipment Number"
          className={`kpl-admin-card kpl-trk-summary-card ${focusedSummaryCard === 'id' ? 'is-active' : ''}`}
          style={{
            padding: '13px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <PremiumTrackCardIcon variant="shipment" mode={shp.mode} status={shp.status} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>Shipment No.</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  padding: '1.5px 7px',
                  borderRadius: '9999px',
                  fontSize: '9.5px',
                  fontWeight: '700',
                  backgroundColor: copiedId ? '#DCFCE7' : '#FFF7ED',
                  color: copiedId ? '#15803D' : '#C2410C',
                  border: copiedId ? '1px solid #BBF7D0' : '1px solid #FED7AA',
                }}
              >
                {copiedId ? <Check size={9.5} /> : <Copy size={9.5} />}
                <span>{copiedId ? 'Copied' : 'Copy'}</span>
              </span>
            </div>
            <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', marginTop: '2px', fontVariantNumeric: 'tabular-nums', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {shp.shipmentNo}
            </div>
            <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {transportModeLabel} · {shp.incoterms || 'CIF'} Terms
            </div>
          </div>
        </button>

        {/* Card 2: From (Focus Origin Port Pin on Journey Map) */}
        <button
          type="button"
          onClick={() => {
            const nextPinned = pinnedMapKey === 'origin' ? null : 'origin';
            setPinnedMapKey(nextPinned);
            setFocusedSummaryCard(nextPinned ? 'origin' : null);
            showToast?.(`Origin: ${shp.origin} (${originMeta.portCode}) · ETD ${shp.etd}`);
          }}
          title="Click to toggle Origin Port telemetry on map"
          className={`kpl-admin-card kpl-trk-summary-card ${focusedSummaryCard === 'origin' ? 'is-active' : ''}`}
          style={{
            padding: '13px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <PremiumTrackCardIcon variant="origin" mode={shp.mode} status={shp.status} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>From</span>
              <span
                style={{
                  padding: '1.5px 7px',
                  borderRadius: '9999px',
                  fontSize: '9.5px',
                  fontWeight: '700',
                  backgroundColor: focusedSummaryCard === 'origin' ? '#FFF7ED' : '#F8FAFC',
                  color: focusedSummaryCard === 'origin' ? '#C2410C' : '#475569',
                  border: focusedSummaryCard === 'origin' ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {originMeta.portCode}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span title={`${shp.origin}, ${shp.originCountry || originMeta.country}`} style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {shp.origin}, {shp.originCountry || originMeta.country}
              </span>
              <CountryFlagBadge code={shp.originCode || originMeta.code} title={shp.originCountry || originMeta.country} />
            </div>
            <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B', marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
              Departed · ETD {shp.etd}
            </div>
          </div>
        </button>

        {/* Card 3: To (Focus Destination Port Pin on Journey Map) */}
        <button
          type="button"
          onClick={() => {
            const nextPinned = pinnedMapKey === 'dest' ? null : 'dest';
            setPinnedMapKey(nextPinned);
            setFocusedSummaryCard(nextPinned ? 'dest' : null);
            showToast?.(`Destination: ${shp.destination} (${destMeta.portCode}) · ${shp.customsStatus}`);
          }}
          title="Click to toggle Destination Port telemetry on map"
          className={`kpl-admin-card kpl-trk-summary-card ${focusedSummaryCard === 'dest' ? 'is-active' : ''}`}
          style={{
            padding: '13px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <PremiumTrackCardIcon variant="dest" mode={shp.mode} status={shp.status} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>To</span>
              <span
                style={{
                  padding: '1.5px 7px',
                  borderRadius: '9999px',
                  fontSize: '9.5px',
                  fontWeight: '700',
                  backgroundColor: focusedSummaryCard === 'dest' ? '#EFF6FF' : '#F8FAFC',
                  color: focusedSummaryCard === 'dest' ? '#1D4ED8' : '#475569',
                  border: focusedSummaryCard === 'dest' ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {destMeta.portCode}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span title={`${shp.destination}, ${shp.destinationCountry || destMeta.country}`} style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {shp.destination}, {shp.destinationCountry || destMeta.country}
              </span>
              <CountryFlagBadge code={shp.destinationCode || destMeta.code} title={shp.destinationCountry || destMeta.country} />
            </div>
            <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {shp.customsStatus || 'Customs Processing'}
            </div>
          </div>
        </button>

        {/* Card 4: Estimated Delivery (Interactive Stage Progress & Telemetry Focus) */}
        <button
          type="button"
          onClick={() => {
            const nextPinned = pinnedMapKey === 'craft' ? null : 'craft';
            setPinnedMapKey(nextPinned);
            setFocusedSummaryCard(nextPinned ? 'eta' : null);
            setSelectedStageIdx(nextPinned ? activeStep5 : null);
            showToast?.(`${shp.status} · ETA ${shp.eta} (${milestonePct}% route complete)`);
          }}
          title="Click to toggle live vessel & transit stage telemetry"
          className={`kpl-admin-card kpl-trk-summary-card ${focusedSummaryCard === 'eta' ? 'is-active' : ''}`}
          style={{
            padding: '13px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <PremiumTrackCardIcon variant="eta" mode={shp.mode} status={shp.status} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>Estimated Delivery</span>
              <span
                style={{
                  padding: '1.5px 7px',
                  borderRadius: '9999px',
                  fontSize: '9.5px',
                  fontWeight: '700',
                  backgroundColor: deliveryBadgeMeta.bg,
                  color: deliveryBadgeMeta.color,
                  border: `1px solid ${deliveryBadgeMeta.border}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: '5.5px', height: '5.5px', borderRadius: '50%', backgroundColor: deliveryBadgeMeta.dot }} />
                {deliveryBadgeMeta.label}
              </span>
            </div>
            <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', marginTop: '2px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {shp.eta}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
              <div style={{ flex: 1, height: '4px', borderRadius: '9999px', backgroundColor: '#EEF2F6', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${milestonePct}%`,
                    backgroundColor: deliveryBadgeMeta.dot,
                    borderRadius: '9999px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
              <span style={{ fontSize: '10px', fontWeight: '700', color: '#475569', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {milestonePct}%
              </span>
            </div>
          </div>
        </button>
      </section>

      {/* ================================================================
          ROW 4: Shipment Journey World Map + Shipment Status Checklist
          ================================================================ */}
      <div className="kpl-ship-split-grid">
        {/* Left: Shipment Journey Interactive Map Card */}
        <section
          aria-label="Shipment Journey"
          className="kpl-admin-card"
          style={{
            padding: '15px 18px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <MapPin size={17} color="#EA580C" strokeWidth={2.2} />
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '700', color: '#0F172A' }}>
                Shipment Journey
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <button
                type="button"
                aria-pressed={mapMode === 'live'}
                onClick={() => setMapMode('live')}
                style={{
                  height: '30px',
                  padding: '0 12px',
                  borderRadius: '9999px',
                  background:
                    mapMode === 'live'
                      ? 'linear-gradient(135deg, #FF7D1A 0%, #EA580C 100%)'
                      : '#FFFFFF',
                  border: mapMode === 'live' ? '1px solid #EA580C' : '1px solid #E2E8F0',
                  color: mapMode === 'live' ? '#FFFFFF' : '#334155',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  boxShadow: mapMode === 'live' ? '0 4px 12px rgba(234, 88, 12, 0.24)' : 'none',
                }}
              >
                <span
                  style={{
                    width: '6.5px',
                    height: '6.5px',
                    borderRadius: '50%',
                    backgroundColor: mapMode === 'live' ? '#FFFFFF' : '#EA580C',
                    animation: mapMode === 'live' ? 'kpl-trk-beacon-dot 1.8s ease-in-out infinite' : 'none',
                  }}
                />
                <span>Live Tracking</span>
              </button>

              <button
                type="button"
                aria-pressed={mapMode === 'route'}
                onClick={() => setMapMode('route')}
                style={{
                  height: '30px',
                  padding: '0 12px',
                  borderRadius: '9999px',
                  backgroundColor: mapMode === 'route' ? '#0F172A' : '#FFFFFF',
                  border: mapMode === 'route' ? '1px solid #0F172A' : '1px solid #E2E8F0',
                  color: mapMode === 'route' ? '#FFFFFF' : '#334155',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                }}
              >
                <SlidersHorizontal size={12.5} />
                <span>Route Map</span>
              </button>
            </div>
          </div>

          {/* Interactive Natural Earth Vector Maritime Telemetry Canvas */}
          <div
            data-route-map-mode={mapMode}
            style={{
              position: 'relative',
              width: '100%',
              height: '274px',
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid #BFDBFE',
              backgroundColor: '#CCE8FE',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.7)',
              userSelect: 'none',
            }}
          >
            <svg
              viewBox={`${routeGeom.vb.x.toFixed(1)} ${routeGeom.vb.y.toFixed(1)} ${routeGeom.vb.w.toFixed(1)} ${routeGeom.vb.h.toFixed(1)}`}
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                transition: 'viewBox 0.35s ease',
              }}
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label={`Route map from ${shp.origin} to ${shp.destination}`}
            >
              <WorldBaseMapLayer
                originCode={shp.originCode || originMeta.code}
                destCode={shp.destinationCode || destMeta.code}
                routeMode={mapMode}
              />

              {/* Multi-layer Animated Corridor Arc + Telemetry Signal Packet */}
              <path
                d={routeGeom.fullPath}
                fill="none"
                stroke="rgba(234, 88, 12, 0.14)"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <path
                d={routeGeom.fullPath}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4.4"
                strokeLinecap="round"
                strokeOpacity="0.72"
              />
              <path
                d={routeGeom.fullPath}
                fill="none"
                stroke="#FB923C"
                strokeWidth="2.2"
                strokeDasharray="6 6"
                strokeLinecap="round"
                style={{ animation: mapMode === 'live' ? 'kpl-trk-route-dash 1.6s linear infinite' : 'none' }}
              />
              <path
                d={routeGeom.activePath}
                fill="none"
                stroke="url(#kplRouteGrad)"
                strokeWidth="3.4"
                strokeLinecap="round"
                filter="url(#kplRouteGlow)"
              />
              {mapMode === 'live' && (
                <circle r="3.4" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.6">
                  <animateMotion path={routeGeom.activePath} dur="2.8s" repeatCount="indefinite" />
                </circle>
              )}

              {/* Route Corridor Checkpoint Waypoints (Interactive in Route Map mode) */}
              {mapMode === 'route' &&
                routeGeom.waypoints.map((wp) => {
                  const wpKey = `wp-${wp.idx}`;
                  const activeWp = activeMapPopover === wpKey;
                  return (
                    <g
                      key={wpKey}
                      transform={`translate(${wp.x}, ${wp.y})`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setPinnedMapKey(pinnedMapKey === wpKey ? null : wpKey)}
                      onMouseEnter={() => setHoveredPin(wpKey)}
                      onMouseLeave={() => setHoveredPin(null)}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r={activeWp ? '8' : '6'}
                        fill="rgba(255, 255, 255, 0.9)"
                        stroke={wp.passed ? '#EA580C' : '#64748B'}
                        strokeWidth="1.6"
                      />
                      <circle cx="0" cy="0" r="2.6" fill={wp.passed ? '#EA580C' : '#94A3B8'} />
                    </g>
                  );
                })}

              {/* Origin Teardrop Marker with Beacon */}
              <g
                transform={`translate(${originMeta.x}, ${originMeta.y})`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  const next = pinnedMapKey === 'origin' ? null : 'origin';
                  setPinnedMapKey(next);
                  setFocusedSummaryCard(next ? 'origin' : null);
                }}
                onMouseEnter={() => setHoveredPin('origin')}
                onMouseLeave={() => setHoveredPin(null)}
              >
                <circle cx="0" cy="0" r="14" fill="rgba(234, 88, 12, 0.2)" />
                <circle cx="0" cy="0" r="6.5" fill="rgba(255, 255, 255, 0.92)" />
                <path
                  d="M 0 -22 C -7.5 -22 -12.5 -17 -12.5 -10.5 C -12.5 -3 0 2 0 2 C 0 2 12.5 -3 12.5 -10.5 C 12.5 -17 7.5 -22 0 -22 Z"
                  fill="#EA580C"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  filter="url(#kplPinGlow)"
                />
                <circle cx="0" cy="-10.5" r="4" fill="#FFFFFF" />
              </g>

              {/* Destination Teardrop Marker */}
              <g
                transform={`translate(${destMeta.x}, ${destMeta.y})`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  const next = pinnedMapKey === 'dest' ? null : 'dest';
                  setPinnedMapKey(next);
                  setFocusedSummaryCard(next ? 'dest' : null);
                }}
                onMouseEnter={() => setHoveredPin('dest')}
                onMouseLeave={() => setHoveredPin(null)}
              >
                <circle cx="0" cy="0" r="14" fill="rgba(37, 99, 235, 0.22)" />
                <circle cx="0" cy="0" r="6.5" fill="rgba(255, 255, 255, 0.92)" />
                <path
                  d="M 0 -22 C -7.5 -22 -12.5 -17 -12.5 -10.5 C -12.5 -3 0 2 0 2 C 0 2 12.5 -3 12.5 -10.5 C 12.5 -17 7.5 -22 0 -22 Z"
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  filter="url(#kplPinGlow)"
                />
                <circle cx="0" cy="-10.5" r="4" fill="#FFFFFF" />
              </g>

              {/* Heading-Aligned Executive Craft (Cargo Jetliner / Vessel / Rail) */}
              <g
                transform={`translate(${routeGeom.craft.x}, ${routeGeom.craft.y})`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  const next = pinnedMapKey === 'craft' ? null : 'craft';
                  setPinnedMapKey(next);
                  setFocusedSummaryCard(next ? 'eta' : null);
                }}
                onMouseEnter={() => setHoveredPin('craft')}
                onMouseLeave={() => setHoveredPin(null)}
              >
                {mapMode === 'live' && (
                  <>
                    <circle
                      cx="0"
                      cy="0"
                      r="20"
                      fill="none"
                      stroke="rgba(234, 88, 12, 0.44)"
                      strokeWidth="1.5"
                      style={{ animation: 'kpl-trk-sonar-ping 2.4s cubic-bezier(0,0.2,0.8,1) infinite' }}
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill="rgba(234, 88, 12, 0.14)"
                      style={{ animation: 'kpl-trk-sonar-ping 2.4s cubic-bezier(0,0.2,0.8,1) 1.1s infinite' }}
                    />
                  </>
                )}
                <g style={{ animation: mapMode === 'live' ? 'kpl-trk-ship-bob 3.4s ease-in-out infinite' : 'none' }}>
                  {shp.mode === 'Air Cargo' ? (
                    <g filter="url(#kplPinGlow)" transform={`rotate(${routeGeom.headingDeg})`}>
                      {/* Swept-Wing Commercial Cargo Jet Silhouette (nose along +X matching tangent heading) */}
                      <circle cx="0" cy="0" r="14.5" fill="rgba(255, 255, 255, 0.96)" stroke="#EA580C" strokeWidth="1.8" />
                      <path
                        d="M 10.5 0 C 9 -1.5 6 -1.8 2.8 -1.8 L -3.5 -9.2 L -5.8 -9.2 L -2.2 -1.8 L -7.8 -1.5 L -10 -4.8 L -11.6 -4.8 L -10.2 0 L -11.6 4.8 L -10 4.8 L -7.8 1.5 L -2.2 1.8 L -5.8 9.2 L -3.5 9.2 L 2.8 1.8 C 6 1.8 9 1.5 10.5 0 Z"
                        fill="#EA580C"
                      />
                    </g>
                  ) : shp.mode === 'Inland Rail' ? (
                    <g filter="url(#kplPinGlow)">
                      <circle cx="0" cy="0" r="14" fill="rgba(255, 255, 255, 0.96)" stroke="#EA580C" strokeWidth="1.8" />
                      <rect x="-6.5" y="-6.5" width="13" height="11" rx="2.5" fill="#0F172A" />
                      <rect x="-4.5" y="-4.5" width="9" height="4.2" rx="1" fill="#38BDF8" />
                      <circle cx="-3.2" cy="2" r="1.2" fill="#FB923C" />
                      <circle cx="3.2" cy="2" r="1.2" fill="#FB923C" />
                    </g>
                  ) : (
                    <g
                      filter="url(#kplPinGlow)"
                      transform={routeGeom.facingLeft ? 'scale(-1, 1)' : undefined}
                    >
                      {/* Animated foamy sea wake */}
                      <ellipse cx="-2" cy="8.5" rx="30" ry="4.5" fill="rgba(255, 255, 255, 0.72)" />
                      <path d="M -28 8 Q -38 7 -44 10" stroke="rgba(255, 255, 255, 0.78)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                      {/* Container Ship Hull */}
                      <path d="M -27 0 L 21 0 L 29 -5.5 L 23.5 8 L -23.5 8 Z" fill="#0F172A" />
                      <path d="M -24.5 5.6 L 24.5 5.6 L 23 8.2 L -23 8.2 Z" fill="#DC2626" />
                      {/* Stacked Multi-color Containers */}
                      <rect x="-15" y="-7.5" width="9" height="7.5" rx="1" fill="#EA580C" />
                      <rect x="-5" y="-7.5" width="9" height="7.5" rx="1" fill="#0284C7" />
                      <rect x="5" y="-7.5" width="9" height="7.5" rx="1" fill="#F59E0B" />
                      <rect x="-10" y="-13" width="8" height="5.5" rx="1" fill="#0D9488" />
                      <rect x="-1" y="-13" width="8" height="5.5" rx="1" fill="#EA580C" />
                      {/* White Navigation Bridge */}
                      <rect x="-22" y="-13" width="5.5" height="13" rx="1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
                      <rect x="-21" y="-11" width="3.5" height="2.6" fill="#0284C7" />
                    </g>
                  )}
                </g>
              </g>
            </svg>

            {/* Top-Left Corridor HUD Banner in Route Map mode (Never obscures route lines) */}
            {mapMode === 'route' && (
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  backgroundColor: 'rgba(15, 23, 42, 0.88)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  borderRadius: '10px',
                  padding: '6px 11px',
                  fontSize: '11px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.18)',
                  zIndex: 8,
                }}
              >
                <span style={{ color: '#FB923C' }}>{originMeta.portCode} → {destMeta.portCode}</span>
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>|</span>
                <span style={{ color: '#E2E8F0', fontWeight: '600' }}>{transportModeLabel} · {milestonePct}% Complete</span>
              </div>
            )}

            {/* Clickable Frosted Glass Origin & Destination Port Badges */}
            <button
              type="button"
              onClick={() => {
                const next = pinnedMapKey === 'origin' ? null : 'origin';
                setPinnedMapKey(next);
                setFocusedSummaryCard(next ? 'origin' : null);
              }}
              style={{
                position: 'absolute',
                left: `${originLabelLeft}%`,
                top: `${originLabelTop}%`,
                transform: 'translate(-50%, 0)',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(8px)',
                borderRadius: '10px',
                padding: '4px 10px',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                border: activeMapPopover === 'origin' ? '1.5px solid #EA580C' : '1px solid rgba(254, 215, 170, 0.95)',
                textAlign: 'center',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                zIndex: 7,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '11.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>
                <span style={{ width: '5.5px', height: '5.5px', borderRadius: '50%', backgroundColor: '#EA580C' }} />
                <span>{shp.origin}</span>
              </div>
              <div style={{ fontSize: '9px', fontWeight: '700', color: '#64748B' }}>Origin · {originMeta.portCode}</div>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = pinnedMapKey === 'dest' ? null : 'dest';
                setPinnedMapKey(next);
                setFocusedSummaryCard(next ? 'dest' : null);
              }}
              style={{
                position: 'absolute',
                left: `${destLabelLeft}%`,
                top: `${destLabelTop}%`,
                transform: 'translate(-50%, 0)',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(8px)',
                borderRadius: '10px',
                padding: '4px 10px',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                border: activeMapPopover === 'dest' ? '1.5px solid #2563EB' : '1px solid rgba(191, 219, 254, 0.95)',
                textAlign: 'center',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                zIndex: 7,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '11.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>
                <span style={{ width: '5.5px', height: '5.5px', borderRadius: '50%', backgroundColor: '#2563EB' }} />
                <span>{shp.destination}</span>
              </div>
              <div style={{ fontSize: '9px', fontWeight: '700', color: '#64748B' }}>Dest · {destMeta.portCode}</div>
            </button>

            {/* Bottom-Left Frosted Telemetry Shelf: Distance + Interactive Current Location Status Dock (Zero Map/Route Overlap) */}
            <div
              style={{
                position: 'absolute',
                left: '12px',
                bottom: '12px',
                display: 'flex',
                alignItems: 'stretch',
                gap: '8px',
                flexWrap: 'wrap',
                zIndex: 8,
              }}
            >
              <div
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid #E2E8F0',
                  borderRadius: '11px',
                  padding: '6px 11px',
                  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <MapPin size={14.5} color="#0F172A" strokeWidth={2.2} />
                <div>
                  <div style={{ fontSize: '9.5px', fontWeight: '600', color: '#64748B', lineHeight: 1.1 }}>Distance</div>
                  <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                    ~ {shp.distanceKm || '11,345 km'}
                  </div>
                </div>
              </div>

              <motion.button
                key={`loc-card-${shp.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                type="button"
                onClick={() => {
                  const next = pinnedMapKey === 'craft' ? null : 'craft';
                  setPinnedMapKey(next);
                  setFocusedSummaryCard(next ? 'eta' : null);
                }}
                style={{
                  borderRadius: '11px',
                  overflow: 'hidden',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(8px)',
                  border: activeMapPopover === 'craft' ? '1.5px solid #EA580C' : '1px solid #CBD5E1',
                  boxShadow: '0 8px 22px rgba(15, 23, 42, 0.12)',
                  display: 'flex',
                  alignItems: 'stretch',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '7px' }}>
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
                      flexShrink: 0,
                    }}
                  >
                    <OriginPinCraft size={13.5} color="#EA580C" strokeWidth={2.1} />
                  </span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9.5px', fontWeight: '600', color: '#64748B', lineHeight: 1.1 }}>
                      <span
                        style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          backgroundColor: deliveryBadgeMeta.dot,
                          animation: 'kpl-trk-beacon-dot 1.8s ease-in-out infinite',
                        }}
                      />
                      <span>Current Location</span>
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>{shp.status}</div>
                  </div>
                </div>
                <div
                  style={{
                    padding: '6px 10px',
                    background: zoneCardGradient,
                    borderLeft: '1px solid rgba(148, 163, 184, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: '10px',
                    fontWeight: '700',
                    color: '#1E293B',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {locationZoneLabel}
                </div>
              </motion.button>
            </div>

            {/* Bottom-Right Zoom & Globe Fit Controls in Route Map mode */}
            {mapMode === 'route' && (
              <div
                style={{
                  position: 'absolute',
                  right: '12px',
                  bottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #CBD5E1',
                  borderRadius: '10px',
                  padding: '3px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.1)',
                  zIndex: 9,
                }}
              >
                <button
                  type="button"
                  aria-label="Zoom in route map"
                  onClick={() => setMapZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                  style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#F8FAFC', color: '#0F172A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Plus size={13} />
                </button>
                <button
                  type="button"
                  aria-label={worldFit ? 'Focus route corridor' : 'Show full world map'}
                  title={worldFit ? 'Focus route corridor' : 'Show full world map'}
                  onClick={() => {
                    setWorldFit((prev) => !prev);
                    setMapZoom(1);
                  }}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '7px',
                    backgroundColor: worldFit ? '#EA580C' : '#F8FAFC',
                    color: worldFit ? '#FFFFFF' : '#0F172A',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Globe size={12.5} />
                </button>
                <button
                  type="button"
                  aria-label="Reset route zoom"
                  onClick={() => {
                    setWorldFit(false);
                    setMapZoom(1);
                  }}
                  style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#F8FAFC', color: '#0F172A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  aria-label="Zoom out route map"
                  onClick={() => setMapZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}
                  style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#F8FAFC', color: '#0F172A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Minus size={13} />
                </button>
              </div>
            )}

            {/* Interactive Telemetry Inspector Popover */}
            {activeMapPopover && (
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  backdropFilter: 'blur(8px)',
                  color: '#FFFFFF',
                  borderRadius: '11px',
                  padding: '9px 12px',
                  fontSize: '11px',
                  lineHeight: 1.4,
                  boxShadow: '0 12px 28px rgba(15, 23, 42, 0.28)',
                  zIndex: 15,
                  maxWidth: '245px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    {activeMapPopover === 'origin' && (
                      <>
                        <div style={{ fontWeight: '800', color: '#FB923C' }}>Origin Port · {originMeta.portCode}</div>
                        <div>{shp.origin}, {shp.originCountry || originMeta.country}</div>
                        <div style={{ color: '#CBD5E1' }}>ETD: {shp.etd}</div>
                      </>
                    )}
                    {activeMapPopover === 'dest' && (
                      <>
                        <div style={{ fontWeight: '800', color: '#93C5FD' }}>Destination Port · {destMeta.portCode}</div>
                        <div>{shp.destination}, {shp.destinationCountry || destMeta.country}</div>
                        <div style={{ color: '#CBD5E1' }}>ETA: {shp.eta}</div>
                      </>
                    )}
                    {activeMapPopover === 'craft' && (
                      <>
                        <div style={{ fontWeight: '800', color: '#FB923C' }}>{shp.carrier}</div>
                        <div>Container: {shp.containerNo}</div>
                        <div style={{ color: '#CBD5E1' }}>{shp.customsStatus}</div>
                      </>
                    )}
                    {activeMapPopover.startsWith('wp-') && (() => {
                      const wpIdx = Number(activeMapPopover.split('-')[1] || 0);
                      const ms = milestones[Math.min(wpIdx, milestones.length - 1)] || {};
                      return (
                        <>
                          <div style={{ fontWeight: '800', color: '#FB923C' }}>
                            Checkpoint · {ms.label || `Leg ${wpIdx + 1}`}
                          </div>
                          <div>{ms.detail || `${shp.origin} → ${shp.destination}`}</div>
                          <div style={{ color: '#CBD5E1' }}>{ms.date} · {ms.time}</div>
                        </>
                      );
                    })()}
                  </div>
                  {pinnedMapKey && (
                    <button
                      type="button"
                      aria-label="Close telemetry popup"
                      onClick={() => {
                        setPinnedMapKey(null);
                        setFocusedSummaryCard(null);
                      }}
                      style={{ color: '#94A3B8', cursor: 'pointer', flexShrink: 0 }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Vertical Interactive 5-Milestone Shipment Status Card */}
        <section
          aria-label="Shipment Status"
          className="kpl-admin-card"
          style={{
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#16A34A',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Check size={14} color="#FFFFFF" strokeWidth={2.8} />
              </span>
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '700', color: '#0F172A' }}>
                Shipment Status
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            {statusSteps5.map((step, idx) => {
              const StepIcon = step.icon;
              const isHighlighted = idx === activeStep5 || idx === focusedStep5;
              const isActiveHighlight = idx === activeStep5;
              const nextCompleted = idx < activeStep5;
              return (
                <div key={step.title} style={{ position: 'relative', flex: '1 1 0', display: 'flex', alignItems: 'center' }}>
                  {idx < statusSteps5.length - 1 && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '21px',
                        top: '50%',
                        height: 'calc(100% + 4px)',
                        width: '2.5px',
                        backgroundColor: nextCompleted ? '#16A34A' : '#CBD5E1',
                        borderRadius: '9999px',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <button
                    type="button"
                    data-status-step={idx}
                    onClick={() => setSelectedStageIdx(selectedStageIdx === idx ? null : idx)}
                    className="kpl-trk-stage-row"
                    style={{
                      width: '100%',
                      padding: isActiveHighlight ? '9px 10px' : '7px 10px',
                      borderRadius: '11px',
                      backgroundColor: isActiveHighlight ? '#FFF7EE' : isHighlighted ? '#FAFBFD' : 'transparent',
                      border: isActiveHighlight ? '1px solid #FDE4C8' : '1px solid transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      position: 'relative',
                      zIndex: 1,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: isActiveHighlight
                            ? '#EA580C'
                            : step.completed
                              ? '#16A34A'
                              : '#E2E8F0',
                          color: isActiveHighlight || step.completed ? '#FFFFFF' : '#64748B',
                          boxShadow: isActiveHighlight ? '0 0 0 4px rgba(251, 146, 60, 0.24)' : 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <StepIcon size={12.5} strokeWidth={2.4} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: isActiveHighlight ? '13.5px' : '12.5px',
                            fontWeight: '700',
                            color: isActiveHighlight ? '#EA580C' : '#0F172A',
                            lineHeight: 1.2,
                          }}
                        >
                          {step.title}
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: '500',
                            color: '#64748B',
                            marginTop: '2px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {step.meta}
                        </div>
                      </div>
                    </div>

                    {isActiveHighlight && shp.status !== 'Delivered' && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          backgroundColor: '#FFEDD5',
                          border: '1px solid #FDBA74',
                          color: '#C2410C',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#EA580C', animation: 'kpl-trk-beacon-dot 1.7s ease-in-out infinite' }} />
                        <span>Live</span>
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ================================================================
          ROW 5: Shipment Details Ledger + Horizontal Tracking Timeline
          ================================================================ */}
      <div className="kpl-trk-bottom-grid">
        {/* Bottom-Left: Shipment Details Key-Value Matrix */}
        <section
          aria-label="Shipment Details"
          className="kpl-admin-card"
          style={{
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <FileText size={16} color="#EA580C" strokeWidth={2.2} />
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '700', color: '#0F172A' }}>
                Shipment Details
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenModal?.(shp)}
              style={{
                background: 'none',
                color: '#EA580C',
                fontSize: '11.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <span>View All Details</span>
              <ArrowRight size={12.5} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '8px 18px',
            }}
          >
            {[
              [
                { k: 'Consignee', v: shp.consignee },
                { k: 'Shipper', v: shp.shipper || 'KPL Exports Ltd' },
                { k: 'Transport Mode', v: transportModeLabel },
                { k: 'Container No.', v: shp.containerNo },
              ],
              [
                { k: 'Total Weight', v: cleanWeight },
                { k: 'Total Volume', v: shp.totalVolume || '28.5 CBM' },
                { k: 'Goods Type', v: shp.goodsType || 'General Cargo' },
                { k: 'Bill of Lading', v: shp.billOfLading || 'BOL-789456' },
              ],
            ].map((col, colIdx) => (
              <div key={colIdx} style={{ display: 'flex', flexDirection: 'column', gap: '7px', minWidth: 0 }}>
                {col.map((row) => (
                  <div
                    key={row.k}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '98px 10px minmax(0, 1fr)',
                      alignItems: 'center',
                      fontSize: '12px',
                      lineHeight: 1.35,
                    }}
                  >
                    <span style={{ color: '#475569', fontWeight: '500', whiteSpace: 'nowrap' }}>{row.k}</span>
                    <span style={{ color: '#94A3B8', textAlign: 'center' }}>:</span>
                    <span
                      title={row.v}
                      style={{
                        color: '#0F172A',
                        fontWeight: '700',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.v}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Bottom-Right: Horizontal 5-Node Tracking Timeline */}
        <section
          aria-label="Tracking Timeline"
          className="kpl-admin-card"
          style={{
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '14px',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Clock size={16} color="#EA580C" strokeWidth={2.2} />
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '700', color: '#0F172A' }}>
                Tracking Timeline
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {shp.status !== 'Delivered' && (
                <button
                  type="button"
                  onClick={() => onAdvanceMilestone?.(shp)}
                  style={{
                    height: '26px',
                    padding: '0 10px',
                    borderRadius: '9999px',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <CheckCircle2 size={11.5} />
                  <span>Advance Stage</span>
                </button>
              )}
              <button
                type="button"
                aria-label={shp.status === 'Delayed' ? 'Restore On-Schedule' : 'Flag Delay'}
                title={shp.status === 'Delayed' ? 'Restore On-Schedule' : 'Flag Delay'}
                onClick={() => onQuickStatusChange?.(shp, shp.status === 'Delayed' ? 'In Transit' : 'Delayed')}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: shp.status === 'Delayed' ? '#7C3AED' : '#64748B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <AlertTriangle size={12.5} />
              </button>
              <button
                type="button"
                aria-label="Copy Tracking Link"
                title="Copy Tracking Link"
                onClick={() => onCopyLink?.(shp)}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Link2 size={12.5} />
              </button>
              <button
                type="button"
                aria-label="Print Tracking Sheet"
                title="Print Tracking Sheet"
                onClick={() => onPrintSheet?.(shp)}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Printer size={12.5} />
              </button>
            </div>
          </div>

          <div style={{ position: 'relative', padding: '4px 0 2px 0' }}>
            {/* Connecting Progress Line */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '19px',
                left: '10%',
                right: '10%',
                height: '3px',
                backgroundColor: '#CBD5E1',
                borderRadius: '9999px',
              }}
            >
              <motion.div
                initial={false}
                animate={{ width: `${(activeStep5 / 4) * 100}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #FB923C 0%, #EA580C 100%)',
                  borderRadius: '9999px',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '6px', position: 'relative', zIndex: 1 }}>
              {timelineNodes5.map((node, idx) => {
                const NodeIcon = node.icon;
                const isActive = idx === activeStep5;
                const isDoneOrActive = idx <= activeStep5;
                const isFocused = idx === focusedStep5;
                return (
                  <button
                    key={node.title}
                    type="button"
                    data-timeline-node={idx}
                    onClick={() => setSelectedStageIdx(selectedStageIdx === idx ? null : idx)}
                    className="kpl-trk-node-btn"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      background: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      position: 'relative',
                    }}
                  >
                    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            inset: '-4px',
                            borderRadius: '50%',
                            border: '2px solid rgba(234, 88, 12, 0.38)',
                            animation: 'kpl-trk-pulse-ring 2.2s ease-out infinite',
                          }}
                        />
                      )}
                      <span
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          background: isDoneOrActive ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)' : '#FFFFFF',
                          border: isDoneOrActive
                            ? '2px solid #FFFFFF'
                            : isFocused
                              ? '2px solid #EA580C'
                              : '2px solid #CBD5E1',
                          boxShadow: isActive
                            ? '0 0 0 4px rgba(251, 146, 60, 0.22), 0 4px 10px rgba(234, 88, 12, 0.28)'
                            : isDoneOrActive
                              ? '0 2px 6px rgba(234, 88, 12, 0.22)'
                              : 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <NodeIcon size={14} color={isDoneOrActive ? '#FFFFFF' : '#64748B'} strokeWidth={2.3} />
                      </span>
                    </span>

                    <div
                      style={{
                        marginTop: '7px',
                        fontSize: '11px',
                        fontWeight: isFocused ? '800' : '700',
                        color: isFocused ? '#C2410C' : '#0F172A',
                        lineHeight: 1.2,
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {node.title}
                    </div>
                    {node.sub && (
                      <div style={{ fontSize: '9.5px', fontWeight: '500', color: '#64748B', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
                        {node.sub}
                      </div>
                    )}
                    {node.sub2 && (
                      <div style={{ fontSize: '9.5px', fontWeight: '500', color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
                        {node.sub2}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence>
            {selectedStageIdx !== null && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                style={{
                  padding: '8px 11px',
                  borderRadius: '10px',
                  backgroundColor: '#FFFBF7',
                  border: '1px solid #FED7AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  fontSize: '11.5px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontWeight: '700', color: '#C2410C' }}>
                    {statusSteps5[selectedStageIdx]?.title}:
                  </span>{' '}
                  <span style={{ color: '#334155', fontWeight: '500' }}>
                    {milestones[Math.min(Math.max(selectedStageIdx - 1, 0), milestones.length - 1)]?.detail ||
                      statusSteps5[selectedStageIdx]?.meta}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close checkpoint note"
                  onClick={() => setSelectedStageIdx(null)}
                  style={{ color: '#94A3B8', cursor: 'pointer', flexShrink: 0 }}
                >
                  <X size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
};
