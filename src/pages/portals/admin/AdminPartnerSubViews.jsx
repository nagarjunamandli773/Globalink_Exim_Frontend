import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Check,
  CheckCircle2,
  X,
  Mail,
  Phone,
  MapPin,
  Globe2,
  Building2,
  Award,
  ShieldCheck,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Printer,
  Trash2,
  MoreVertical,
  Search,
  RotateCcw,
  RefreshCw,
  Calendar,
  Filter,
  Eye,
  Pencil,
  Zap,
  Layers,
  Activity,
  FileText,
  AlertTriangle,
  Ship,
  Store,
  Sparkles,
  Power,
  Star,
  ArrowUpRight,
  Clock,
  Link2,
  Info,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Anchor,
  Truck,
  PieChart,
  BarChart3,
} from 'lucide-react';
import {
  PARTNER_TYPES,
  PARTNER_REGIONS,
  PARTNER_STATUSES,
  PARTNER_TYPE_STYLES,
  PARTNER_STATUS_STYLES,
  PARTNER_KPI_BASELINE,
  PARTNER_REGION_DISTRIBUTION,
  PARTNER_SEGMENT_MONTHLY_TREND,
  PARTNER_DIRECTORY_SEED,
  DEFAULT_PARTNER_SEGMENTS_META,
  formatPartnerVolumeUsd,
} from './partnerData';
import { CustomDateRangePopover, formatShortDate } from './AdminDateRangePicker';
import {
  CustomerDropdown,
  ADD_DIAL_CODES,
  DIAL_PHONE_RULES,
  isRandomOrRepetitiveText,
  validateCustomerName,
  validateBusinessEmail,
  splitPhoneIntoDialAndDigits,
  validatePhoneWithDialCode,
  validateCountryRegion,
  validateGstTaxId,
  validateWebsiteUrl,
  validatePlaceText,
  validateTradeNotes,
  validatePostalZip,
  escapeHtmlSafe,
  printHtmlDocumentInHiddenFrame,
} from './AdminCustomerSubViews';

const ORANGE_KPI_THEME = {
  accent: '#EA580C',
  tint: '#FFF7ED',
  border: '#FDBA74',
  iconBg: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
};

const SEGMENT_ICON_MAP = {
  globe: Globe2,
  ship: Ship,
  anchor: Anchor,
  truck: Truck,
  store: Store,
  award: Award,
  building: Building2,
  layers: Layers,
  zap: Zap,
};

const PARTNER_COUNTRIES = [
  'Singapore',
  'India',
  'Netherlands',
  'United States',
  'Germany',
  'United Arab Emirates',
  'United Kingdom',
  'Japan',
  'Other (Enter manually)',
];

const ACCOUNT_MANAGERS = [
  'Vikram Rao',
  'Ananya Mehta',
  'Karan Shah',
  'Elena Rostova',
  'Meera Krishnan',
  'Other (Enter manually)',
];

const CONTRACT_TIERS = ['Strategic', 'Preferred', 'Standard', 'Trial'];

function formatCsvCell(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename, headers, rows) {
  const lines = [headers.map(formatCsvCell).join(',')];
  rows.forEach((row) => lines.push(row.map(formatCsvCell).join(',')));
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ============================================================================
 * 1. PARTNER PROFILE CARD (NAVY HEADER, NO TOP-RIGHT EDIT ICON)
 * ============================================================================ */
export const PartnerProfileCard = ({
  partner,
  draftName,
  draftEmail,
  draftPhone,
  draftHub,
  draftType,
  draftRegion,
  draftTier,
  draftScore,
  draftLanes,
  draftWebsite,
  draftManager,
}) => {
  const name = (draftName ?? partner?.name ?? 'New Global Partner').trim() || 'New Global Partner';
  const email = (draftEmail ?? partner?.email ?? 'Pending email verification').trim() || 'Pending email verification';
  const phone = (draftPhone ?? partner?.phone ?? 'Pending contact number').trim() || 'Pending contact number';
  const location = (draftHub ?? partner?.location ?? 'Hub pending').trim() || 'Hub pending';
  const type = draftType ?? partner?.type ?? 'Freight Forwarder';
  const region = draftRegion ?? partner?.region ?? 'Asia';
  const tier = draftTier ?? partner?.contractTier ?? 'Preferred';
  const score = Number(draftScore ?? partner?.performanceScore ?? 95.0);
  const lanes = Number(draftLanes ?? partner?.activeLanes ?? 12);
  const website = (draftWebsite ?? partner?.website ?? '').trim();
  const manager = (draftManager ?? partner?.accountManager ?? 'Unassigned').trim() || 'Unassigned';
  const partnerId = partner?.partnerId || 'PRT-NEW';
  const status = partner?.status || 'Active';

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'GP';

  return (
    <div
      style={{
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid #E2E8F0',
        background: '#FFFFFF',
        boxShadow: '0 10px 26px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* Navy Gradient Header — clean without top-right edit icon */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1E3A5F 0%, #102542 100%)',
          padding: '18px 20px',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: '800',
            color: '#FFFFFF',
            flexShrink: 0,
            boxShadow: '0 6px 14px rgba(234, 88, 12, 0.35)',
          }}
        >
          {initials}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h4
              style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: '800',
                color: '#FFFFFF',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {name}
            </h4>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: '9999px',
                fontSize: '10.5px',
                fontWeight: '800',
                background: status === 'Active' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.22)',
                border: status === 'Active' ? '1px solid rgba(74, 222, 128, 0.45)' : '1px solid rgba(248, 113, 113, 0.45)',
                color: status === 'Active' ? '#86EFAC' : '#FCA5A5',
              }}
            >
              {status}
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#CBD5E1', marginTop: '3px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: '700', color: '#FDBA74' }}>{partnerId}</span>
            <span>·</span>
            <span>{type}</span>
            <span>·</span>
            <span>{region}</span>
          </div>
        </div>
      </div>

      {/* Metrics Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          borderBottom: '1px solid #EEF2F7',
          background: '#F8FAFC',
        }}
      >
        <div style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #EEF2F7' }}>
          <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>SLA Score</div>
          <div style={{ fontSize: '15px', fontWeight: '800', color: '#16A34A', marginTop: '2px' }}>
            {Number.isFinite(score) ? `${score.toFixed(1)}%` : '95.0%'}
          </div>
        </div>
        <div style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #EEF2F7' }}>
          <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>Contract Tier</div>
          <div style={{ fontSize: '14px', fontWeight: '800', color: '#EA580C', marginTop: '2px' }}>{tier}</div>
        </div>
        <div style={{ padding: '11px 12px', textAlign: 'center' }}>
          <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>Active Lanes</div>
          <div style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A', marginTop: '2px' }}>{lanes || 12}</div>
        </div>
      </div>

      {/* Contact Rows */}
      <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px', color: '#334155' }}>
          <Mail size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px', color: '#334155' }}>
          <Phone size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: '600' }}>{phone}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px', color: '#334155' }}>
          <MapPin size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: '600' }}>{location}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px', color: '#334155' }}>
          <Users size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: '600' }}>Lead Manager: {manager}</span>
        </div>
        {website && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px', color: '#2563EB' }}>
            <Globe2 size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />
            <span style={{ fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis' }}>{website}</span>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SHARED PARTNER VIEW / VALIDATED EDIT / DELETE MODAL
 * ============================================================================ */
export const PartnerActionModal = ({
  mode,
  partner,
  onClose,
  onSwitchToEdit,
  onSaveEdit,
  onToggleStatus,
  onConfirmDelete,
}) => {
  const splitInitial = splitPhoneIntoDialAndDigits(partner?.phone || '');
  const [name, setName] = useState(partner?.name || '');
  const [contactPerson, setContactPerson] = useState(partner?.contactPerson || '');
  const [email, setEmail] = useState(partner?.email || '');
  const [dialCode, setDialCode] = useState(splitInitial.dial);
  const [phoneDigits, setPhoneDigits] = useState(splitInitial.digits);
  const [type, setType] = useState(partner?.type || 'Freight Forwarder');
  const [region, setRegion] = useState(partner?.region || 'Asia');
  const [location, setLocation] = useState(partner?.location || '');
  const [status, setStatus] = useState(partner?.status || 'Active');
  const [score, setScore] = useState(String(partner?.performanceScore ?? 95));
  const [activeLanes, setActiveLanes] = useState(String(partner?.activeLanes ?? 18));
  const [contractTier, setContractTier] = useState(partner?.contractTier || 'Strategic');
  const [website, setWebsite] = useState(partner?.website || '');
  const [notes, setNotes] = useState(partner?.notes || '');
  const [errors, setErrors] = useState({});
  const [openDrop, setOpenDrop] = useState(null);

  useEffect(() => {
    if (!partner) return;
    const sp = splitPhoneIntoDialAndDigits(partner.phone || '');
    setName(partner.name || '');
    setContactPerson(partner.contactPerson || '');
    setEmail(partner.email || '');
    setDialCode(sp.dial);
    setPhoneDigits(sp.digits);
    setType(partner.type || 'Freight Forwarder');
    setRegion(partner.region || 'Asia');
    setLocation(partner.location || '');
    setStatus(partner.status || 'Active');
    setScore(String(partner.performanceScore ?? 95));
    setActiveLanes(String(partner.activeLanes ?? 18));
    setContractTier(partner.contractTier || 'Strategic');
    setWebsite(partner.website || '');
    setNotes(partner.notes || '');
    setErrors({});
  }, [partner, mode]);

  if (!partner || !mode) return null;

  const validateEdit = () => {
    const nextErr = {};
    const nameErr = validateCustomerName(name);
    if (nameErr) nextErr.name = nameErr.replace(/Customer/g, 'Partner').replace(/customer/g, 'partner');

    const contactErr = validatePlaceText(contactPerson, 'Primary Contact', 2);
    if (contactErr) nextErr.contactPerson = contactErr;

    const emailErr = validateBusinessEmail(email);
    if (emailErr) nextErr.email = emailErr;

    const phoneErr = validatePhoneWithDialCode(phoneDigits, dialCode);
    if (phoneErr) nextErr.phone = phoneErr;

    const locErr = validatePlaceText(location.replace(/[,/]/g, ' '), 'Operating Hub', 2);
    if (locErr) nextErr.location = locErr;

    const webErr = validateWebsiteUrl(website);
    if (webErr) nextErr.website = webErr;

    const scoreNum = Number(score);
    if (!Number.isFinite(scoreNum) || scoreNum < 50 || scoreNum > 100) {
      nextErr.score = 'Performance score must be between 50 and 100%.';
    }

    const lanesNum = Number(activeLanes);
    if (!Number.isFinite(lanesNum) || lanesNum < 1 || lanesNum > 250) {
      nextErr.activeLanes = 'Active lanes must be between 1 and 250.';
    }

    const noteErr = validateTradeNotes(notes);
    if (noteErr) nextErr.notes = noteErr;

    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    if (!validateEdit()) return;
    const scoreNum = Number(Number(score).toFixed(1));
    onSaveEdit?.({
      ...partner,
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: `${dialCode} ${phoneDigits}`.trim(),
      type,
      region,
      location: location.trim(),
      status,
      performanceScore: scoreNum,
      onTimeSla: `${scoreNum.toFixed(1)}%`,
      activeLanes: Number(activeLanes),
      contractTier,
      isTopPerformer: scoreNum >= 96,
      website: website.trim(),
      notes: notes.trim(),
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'view' ? 'Partner Profile Details' : mode === 'edit' ? 'Edit Partner Details' : 'Confirm Delete Partner'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.54)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: mode === 'delete' ? '440px' : mode === 'edit' ? '680px' : '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#FFFFFF',
          borderRadius: '18px',
          boxShadow: '0 26px 65px rgba(15, 23, 42, 0.28)',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Branded Header */}
        <div
          style={{
            background:
              mode === 'delete'
                ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
                : 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
            padding: '15px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {mode === 'delete' ? <Trash2 size={18} /> : mode === 'edit' ? <Pencil size={18} /> : <Eye size={18} />}
            <div>
              <div style={{ fontSize: '15px', fontWeight: '800' }}>
                {mode === 'delete'
                  ? 'Remove Partner Record'
                  : mode === 'edit'
                    ? `Edit ${partner.name}`
                    : `${partner.name} (${partner.partnerId})`}
              </div>
              <div style={{ fontSize: '11.5px', opacity: 0.9 }}>
                {mode === 'delete'
                  ? 'Permanent partner removal confirmation'
                  : mode === 'edit'
                    ? 'Validated partner profile & SLA configuration'
                    : 'Verified partner directory profile & contract SLA overview'}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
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

        {/* BODY */}
        {mode === 'delete' ? (
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.55 }}>
              Are you sure you want to remove <strong>{partner.name}</strong> ({partner.partnerId}) from the active Partner Directory? Audit logs will preserve historical compliance entries.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={onClose}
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
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirmDelete?.(partner.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Delete Partner
              </button>
            </div>
          </div>
        ) : mode === 'view' ? (
          <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <PartnerProfileCard partner={partner} />
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#475569', marginBottom: '4px' }}>
                Operations & SLA Notes
              </div>
              <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.5 }}>
                {partner.notes || 'Standard freight corridor coverage and SLA monitoring enabled.'}
              </div>
              <div style={{ display: 'flex', gap: '14px', marginTop: '10px', fontSize: '11.5px', color: '#64748B', flexWrap: 'wrap' }}>
                <span><strong>Total Shipments:</strong> {Number(partner.totalShipments || 0).toLocaleString()}</span>
                <span><strong>Annual Volume:</strong> {formatPartnerVolumeUsd(partner.annualVolumeUsd)}</span>
                <span><strong>Last Audit:</strong> {partner.lastAudit || 'Oct 2025'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                onClick={() => onToggleStatus?.(partner.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <Power size={13.5} color="#16A34A" />
                {partner.status === 'Active' ? 'Set Inactive' : 'Set Active'}
              </button>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '8px 15px',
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
                  onClick={onSwitchToEdit}
                  style={{
                    padding: '8px 16px',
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
                  }}
                >
                  <Pencil size={13.5} />
                  Edit Partner
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveSubmit} style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Partner Company Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 11px',
                    borderRadius: '9px',
                    border: errors.name ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
                {errors.name && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.name}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Primary Contact Person *
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 11px',
                    borderRadius: '9px',
                    border: errors.contactPerson ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
                {errors.contactPerson && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.contactPerson}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Business Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 11px',
                    borderRadius: '9px',
                    border: errors.email ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
                {errors.email && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.email}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Contact Phone * ({DIAL_PHONE_RULES[dialCode]?.label || 'digits'})
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <CustomerDropdown
                    id="edit-prt-dial"
                    triggerAriaLabel="Select partner dial code"
                    listboxAriaLabel="Dial code options"
                    value={dialCode}
                    options={ADD_DIAL_CODES}
                    isOpen={openDrop === 'dial'}
                    onToggle={() => setOpenDrop((p) => (p === 'dial' ? null : 'dial'))}
                    onSelect={(v) => {
                      setDialCode(v);
                      const maxDigits = DIAL_PHONE_RULES[v]?.max ?? 11;
                      setPhoneDigits((prev) => prev.slice(0, maxDigits));
                      setOpenDrop(null);
                    }}
                    minWidth="74px"
                    portalMenu
                    compact
                  />
                  <input
                    type="text"
                    value={phoneDigits}
                    maxLength={DIAL_PHONE_RULES[dialCode]?.max ?? 11}
                    onChange={(e) => {
                      const maxDigits = DIAL_PHONE_RULES[dialCode]?.max ?? 11;
                      setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, maxDigits));
                    }}
                    style={{
                      flex: 1,
                      height: '38px',
                      padding: '0 11px',
                      borderRadius: '9px',
                      border: errors.phone ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
                {errors.phone && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.phone}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Partner Type
                </label>
                <CustomerDropdown
                  id="edit-prt-type"
                  triggerAriaLabel="Edit partner type"
                  listboxAriaLabel="Partner type options"
                  value={type}
                  options={PARTNER_TYPES}
                  isOpen={openDrop === 'type'}
                  onToggle={() => setOpenDrop((p) => (p === 'type' ? null : 'type'))}
                  onSelect={(v) => {
                    setType(v);
                    setOpenDrop(null);
                  }}
                  minWidth="100%"
                  portalMenu
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Trade Region
                </label>
                <CustomerDropdown
                  id="edit-prt-region"
                  triggerAriaLabel="Edit partner region"
                  listboxAriaLabel="Partner region options"
                  value={region}
                  options={PARTNER_REGIONS}
                  isOpen={openDrop === 'region'}
                  onToggle={() => setOpenDrop((p) => (p === 'region' ? null : 'region'))}
                  onSelect={(v) => {
                    setRegion(v);
                    setOpenDrop(null);
                  }}
                  minWidth="100%"
                  portalMenu
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Operating Hub *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 11px',
                    borderRadius: '9px',
                    border: errors.location ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
                {errors.location && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.location}</div>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    SLA Score % *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="50"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 10px',
                      borderRadius: '9px',
                      border: errors.score ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Active Lanes *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="250"
                    value={activeLanes}
                    onChange={(e) => setActiveLanes(e.target.value)}
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 10px',
                      borderRadius: '9px',
                      border: errors.activeLanes ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Contract Tier
                </label>
                <CustomerDropdown
                  id="edit-prt-tier"
                  triggerAriaLabel="Edit contract tier"
                  listboxAriaLabel="Contract tier options"
                  value={contractTier}
                  options={CONTRACT_TIERS}
                  isOpen={openDrop === 'tier'}
                  onToggle={() => setOpenDrop((p) => (p === 'tier' ? null : 'tier'))}
                  onSelect={(v) => {
                    setContractTier(v);
                    setOpenDrop(null);
                  }}
                  minWidth="100%"
                  portalMenu
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Website (Optional)
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://partner-domain.com"
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 11px',
                    borderRadius: '9px',
                    border: errors.website ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
                {errors.website && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.website}</div>}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                Operations & SLA Notes *
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 11px',
                  borderRadius: '9px',
                  border: errors.notes ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  resize: 'vertical',
                }}
              />
              {errors.notes && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{errors.notes}</div>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={onClose}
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
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '8px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Save Partner Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};

/* ============================================================================
 * 3. TAB 2: ADD PARTNER 4-STEP VALIDATED ONBOARDING WIZARD (REPLICATED)
 * ============================================================================ */
const COUNTRY_TO_REGION = {
  India: 'Asia',
  Singapore: 'Asia',
  Japan: 'Asia',
  Netherlands: 'Europe',
  Germany: 'Europe',
  'United Kingdom': 'Europe',
  'United States': 'North America',
  'United Arab Emirates': 'Middle East',
  Australia: 'Australia',
};

const PARTNER_SERVICE_MODES = [
  'Ocean FCL / LCL',
  'Air Express Freight',
  'Customs Brokerage',
  'Bonded Warehousing',
  'Cold-Chain 3PL',
  'Port Drayage',
];

const PARTNER_BENEFITS_LIST = [
  {
    key: 'collab',
    title: 'Global Collaboration',
    desc: 'Partner with trusted logistics networks worldwide.',
    Icon: Globe2,
    medallionBg: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)',
    hoverBg: '#EFF6FF',
    hoverBorder: '#BFDBFE',
  },
  {
    key: 'reliable',
    title: 'Reliable Operations',
    desc: 'Ensure smooth and efficient shipment operations.',
    Icon: ShieldCheck,
    medallionBg: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
    hoverBg: '#FFF7ED',
    hoverBorder: '#FED7AA',
  },
  {
    key: 'growth',
    title: 'Business Growth',
    desc: "Expand your business with KPL's global reach.",
    Icon: TrendingUp,
    medallionBg: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
    hoverBg: '#ECFDF5',
    hoverBorder: '#A7F3D0',
  },
  {
    key: 'longterm',
    title: 'Long-Term Partnership',
    desc: 'Build a stronger partnership for mutual success.',
    Icon: Award,
    medallionBg: 'linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)',
    hoverBg: '#F5F3FF',
    hoverBorder: '#DDD6FE',
  },
];

export const AdminAddPartnerView = ({
  segmentDefinitions,
  onCreatePartner,
  onCancel,
  onNavigateViewPartners,
  onNavigateAnalytics,
  onNotify,
}) => {
  const [step, setStep] = useState(1);
  const [createdPartner, setCreatedPartner] = useState(null);
  const [hoveredBenefit, setHoveredBenefit] = useState(null);

  // Step 1: Partner Details (zero pre-filled contact/personal defaults)
  const [partnerType, setPartnerType] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [countryChoice, setCountryChoice] = useState('');
  const [manualCountry, setManualCountry] = useState('');
  const [partnerSegment, setPartnerSegment] = useState('');
  const [manualSegment, setManualSegment] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');

  // Step 2: Business Information
  const [contactPerson, setContactPerson] = useState('');
  const [taxLicenseId, setTaxLicenseId] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [managerChoice, setManagerChoice] = useState('');
  const [manualManager, setManualManager] = useState('');

  // Step 3: Performance & Services
  const [contractTier, setContractTier] = useState('');
  const [slaTarget, setSlaTarget] = useState('');
  const [activeLanes, setActiveLanes] = useState('');
  const [annualVolume, setAnnualVolume] = useState('');
  const [status, setStatus] = useState('Active');
  const [selectedServices, setSelectedServices] = useState(['Ocean FCL / LCL']);
  const [isTopPerformer, setIsTopPerformer] = useState(false);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [openDrop, setOpenDrop] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (e.target.closest?.('[data-kpl-dropdown-portal="true"]')) return;
      if (openDrop && rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenDrop(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openDrop]);

  const effectiveCountry = countryChoice === 'Other (Enter manually)' ? manualCountry.trim() : countryChoice;
  const effectiveSegment = partnerSegment === 'Other (Enter manually)' ? manualSegment.trim() : partnerSegment;
  const effectiveManager = managerChoice === 'Other (Enter manually)' ? manualManager.trim() : managerChoice;
  const composedHub = city.trim() && effectiveCountry ? `${city.trim()}, ${effectiveCountry}` : city.trim() || effectiveCountry;

  const segmentOptions = useMemo(() => {
    const names = (segmentDefinitions?.length ? segmentDefinitions : DEFAULT_PARTNER_SEGMENTS_META).map((s) => s.name);
    return Array.from(new Set([...names, ...PARTNER_TYPES, 'Other (Enter manually)']));
  }, [segmentDefinitions]);

  const validateStep = (targetStep) => {
    const e = {};
    if (targetStep === 1) {
      if (!partnerType) e.partnerType = 'Select a Partner Type classification.';
      const nErr = validateCustomerName(name);
      if (nErr) e.name = nErr.replace(/Customer/g, 'Partner').replace(/customer/g, 'partner');
      const emErr = validateBusinessEmail(email);
      if (emErr) e.email = emErr;
      const phErr = validatePhoneWithDialCode(phoneDigits, dialCode);
      if (phErr) e.phone = phErr;
      const ctErr = validateCountryRegion(effectiveCountry);
      if (ctErr) e.country = ctErr;
      if (partnerSegment === 'Other (Enter manually)' && (!manualSegment.trim() || isRandomOrRepetitiveText(manualSegment))) {
        e.partnerSegment = 'Enter a genuine custom partner segment name.';
      }
      const wErr = validateWebsiteUrl(website);
      if (wErr) e.website = wErr;
      const addrTrim = address.trim();
      if (!addrTrim) e.address = 'Complete address is required.';
      else if (addrTrim.length < 5 || (addrTrim.match(/[A-Za-z]/g) || []).length < 4 || isRandomOrRepetitiveText(addrTrim)) {
        e.address = 'Enter a real street, suite, or port terminal address.';
      }
    } else if (targetStep === 2) {
      const cErr = validatePlaceText(contactPerson, 'Primary Contact', 2);
      if (cErr) e.contactPerson = cErr;
      const txErr = validateGstTaxId(taxLicenseId, effectiveCountry);
      if (txErr) e.taxLicenseId = txErr;
      const cyErr = validatePlaceText(city, 'City / Port Hub', 2);
      if (cyErr) e.city = cyErr;
      if (!region) e.region = 'Select a primary trade region.';
      const pzErr = validatePostalZip(postalCode, effectiveCountry);
      if (pzErr) e.postalCode = pzErr;
      const mgErr = validatePlaceText(effectiveManager, 'Assigned Lead Manager', 2);
      if (mgErr) e.manager = mgErr;
    } else if (targetStep === 3) {
      if (!contractTier) e.contractTier = 'Select a contract SLA tier.';
      const slaNum = Number(slaTarget);
      if (!slaTarget || !Number.isFinite(slaNum) || slaNum < 75 || slaNum > 100) {
        e.slaTarget = 'Committed On-Time SLA % must be between 75 and 100.';
      }
      const lanesNum = Number(activeLanes);
      if (!activeLanes || !Number.isFinite(lanesNum) || lanesNum < 1 || lanesNum > 250) {
        e.activeLanes = 'Enter active lane count between 1 and 250.';
      }
      const volNum = Number(String(annualVolume || '').replace(/,/g, ''));
      if (!annualVolume || !Number.isFinite(volNum) || volNum < 10000 || volNum > 50000000) {
        e.annualVolume = 'Estimated annual partner volume must be between $10,000 and $50M.';
      }
      if (!selectedServices.length) {
        e.services = 'Select at least one operational service mode.';
      }
      const ntErr = validateTradeNotes(notes);
      if (ntErr) e.notes = ntErr;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) {
      onNotify?.('Please complete and verify all highlighted partner fields.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleOnboardSubmit = (ev) => {
    ev?.preventDefault?.();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    const scoreNum = Number(Number(slaTarget).toFixed(1));
    const newPartner = {
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: `${dialCode} ${phoneDigits}`.trim(),
      location: composedHub || address.trim(),
      address: address.trim(),
      region: region || 'Asia',
      type: effectiveSegment || partnerType,
      partnerSegment: effectiveSegment || partnerType,
      status,
      performanceScore: scoreNum,
      onTimeSla: `${scoreNum.toFixed(1)}%`,
      activeLanes: Number(activeLanes),
      totalShipments: 0,
      annualVolumeUsd: Number(String(annualVolume).replace(/,/g, '')),
      contractTier,
      services: selectedServices,
      isTopPerformer: isTopPerformer || scoreNum >= 97,
      website: website.trim(),
      accountManager: effectiveManager,
      taxId: taxLicenseId.trim().toUpperCase(),
      postalCode: postalCode.trim().toUpperCase(),
      lastAudit: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      notes: notes.trim(),
    };
    const saved = onCreatePartner?.(newPartner);
    setCreatedPartner(saved || { ...newPartner, partnerId: 'PRT-1013' });
  };

  const resetWizard = () => {
    setCreatedPartner(null);
    setStep(1);
    setPartnerType('');
    setName('');
    setEmail('');
    setDialCode('+91');
    setPhoneDigits('');
    setCountryChoice('');
    setManualCountry('');
    setPartnerSegment('');
    setManualSegment('');
    setWebsite('');
    setAddress('');
    setContactPerson('');
    setTaxLicenseId('');
    setCity('');
    setRegion('');
    setPostalCode('');
    setManagerChoice('');
    setManualManager('');
    setContractTier('');
    setSlaTarget('');
    setActiveLanes('');
    setAnnualVolume('');
    setStatus('Active');
    setSelectedServices(['Ocean FCL / LCL']);
    setIsTopPerformer(false);
    setNotes('');
    setErrors({});
    setOpenDrop(null);
  };

  const toggleServiceMode = (mode) => {
    setSelectedServices((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
    if (errors.services) setErrors((p) => ({ ...p, services: '' }));
  };

  const wizardSteps = [
    { num: 1, label: 'Partner Details', headerTitle: 'Partner Details' },
    { num: 2, label: 'Business Information', headerTitle: 'Business Information' },
    { num: 3, label: 'Performance & Services', headerTitle: 'Performance & Services' },
    { num: 4, label: 'Review & Submit', headerTitle: 'Review & Submit' },
  ];

  const currentStepMeta = wizardSteps.find((s) => s.num === step) || wizardSteps[0];

  const inputShellStyle = (hasErr) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '42px',
    borderRadius: '10px',
    border: hasErr ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    transition: 'border-color 0.16s ease, box-shadow 0.16s ease',
  });

  if (createdPartner) {
    return (
      <div style={{ maxWidth: '760px', margin: '8px auto' }}>
        <div
          className="kpl-admin-card"
          style={{
            padding: '28px 26px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 10px 24px rgba(22, 163, 74, 0.28)',
            }}
          >
            <Check size={28} strokeWidth={2.8} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#0F172A' }}>
              Partner Onboarded Successfully
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#64748B' }}>
              <strong>{createdPartner.name}</strong> ({createdPartner.partnerId}) is now active in the Partner Directory and audit log.
            </p>
          </div>
          <div style={{ width: '100%', maxWidth: '480px', textAlign: 'left' }}>
            <PartnerProfileCard partner={createdPartner} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginTop: '6px' }}>
            <button
              type="button"
              onClick={resetWizard}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              + Register Another Partner
            </button>
            <button
              type="button"
              onClick={() => onNavigateAnalytics?.()}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                border: '1px solid #FED7AA',
                background: '#FFF7ED',
                color: '#EA580C',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Inspect Performance Analytics
            </button>
            <button
              type="button"
              onClick={() => onNavigateViewPartners?.()}
              style={{
                padding: '9px 18px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Go to View Partners
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-add-prt-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.85fr) minmax(270px, 0.78fr);
          gap: 16px;
          align-items: start;
        }
        .kpl-add-prt-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }
        .kpl-add-prt-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        @media (max-width: 1120px) {
          .kpl-add-prt-main-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 820px) {
          .kpl-add-prt-grid-3,
          .kpl-add-prt-grid-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* HORIZONTAL 4-STEP PROGRESS BAR MATCHING REFERENCE */}
      <section
        aria-label="Partner Onboarding Steps"
        className="kpl-admin-card"
        style={{
          padding: '13px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {wizardSteps.map((s, idx) => {
          const isDone = step > s.num;
          const isActive = step === s.num;
          return (
            <React.Fragment key={s.num}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={s.num > step}
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                style={{
                  position: 'relative',
                  border: 'none',
                  background: 'transparent',
                  padding: '4px 8px 9px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: s.num <= step ? 'pointer' : 'default',
                }}
              >
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: isDone
                      ? 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)'
                      : isActive
                        ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                        : '#E2E8F0',
                    color: isDone || isActive ? '#FFFFFF' : '#64748B',
                    fontSize: '12px',
                    fontWeight: '800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isActive ? '0 4px 10px rgba(234, 88, 12, 0.28)' : 'none',
                  }}
                >
                  {isDone ? <Check size={14} strokeWidth={2.8} /> : s.num}
                </span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: isActive ? '800' : isDone ? '700' : '600',
                    color: isActive ? '#0F172A' : isDone ? '#334155' : '#94A3B8',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {s.label}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '8px',
                      right: '8px',
                      bottom: '-2px',
                      height: '2.5px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(90deg, #FFA229 0%, #EA580C 100%)',
                    }}
                  />
                )}
              </motion.button>

              {idx < wizardSteps.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    minWidth: '20px',
                    height: '1.5px',
                    borderRadius: '9999px',
                    background: isDone ? 'linear-gradient(90deg, #FB923C 0%, #FDBA74 100%)' : '#E2E8F0',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </section>

      {/* MAIN 2-COLUMN WORKSPACE: FORM LEFT + PARTNER BENEFITS RIGHT */}
      <div className="kpl-add-prt-main-grid">
        {/* LEFT ONBOARDING FORM CARD */}
        <form onSubmit={handleOnboardSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <section
            aria-label="Partner Onboarding Form"
            className="kpl-admin-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              overflow: 'visible',
            }}
          >
            {/* Branded Website-Orange Form Card Header */}
            <div
              style={{
                borderRadius: '14px 14px 0 0',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                padding: '13px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Users size={16} color="#FFFFFF" />
                </span>
                <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#FFFFFF' }}>
                  {currentStepMeta.headerTitle}
                </h2>
              </div>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: '700',
                  color: '#FFFFFF',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                }}
              >
                PRT-NEW · Step {step}/4
              </span>
            </div>

            <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {step === 1 && (
                <>
                  {/* ROW 1: Partner Type | Partner Name | Email Address */}
                  <div className="kpl-add-prt-grid-3">
                    <div>
                      <CustomerDropdown
                        id="add-prt-type"
                        label="Partner Type"
                        required
                        leadingIcon={Building2}
                        triggerAriaLabel="Select Partner Type"
                        listboxAriaLabel="Partner type options"
                        value={partnerType || 'Select partner type'}
                        options={PARTNER_TYPES}
                        isOpen={openDrop === 'type'}
                        onToggle={() => setOpenDrop((p) => (p === 'type' ? null : 'type'))}
                        onSelect={(v) => {
                          setPartnerType(v);
                          if (!partnerSegment) setPartnerSegment(v);
                          setErrors((p) => ({ ...p, partnerType: '' }));
                          setOpenDrop(null);
                        }}
                        hasError={Boolean(errors.partnerType)}
                        isValid={Boolean(partnerType) && !errors.partnerType}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.partnerType && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.partnerType}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-name" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Partner Name <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.name)}>
                        <input
                          id="add-prt-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                          }}
                          placeholder="Enter partner name"
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            borderRadius: '10px',
                            padding: '0 12px',
                            fontSize: '13px',
                            color: '#0F172A',
                            background: 'transparent',
                          }}
                        />
                      </div>
                      {errors.name && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.name}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-email" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Email Address <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.email)}>
                        <Mail size={15} color="#64748B" style={{ marginLeft: '11px', flexShrink: 0 }} />
                        <input
                          id="add-prt-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                          }}
                          placeholder="Enter email address"
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            borderRadius: '10px',
                            padding: '0 12px 0 8px',
                            fontSize: '13px',
                            color: '#0F172A',
                            background: 'transparent',
                          }}
                        />
                      </div>
                      {errors.email && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.email}</div>}
                    </div>
                  </div>

                  {/* ROW 2: Phone Number | Country / Region | Partner Segment */}
                  <div className="kpl-add-prt-grid-3">
                    <div>
                      <label htmlFor="add-prt-phone" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Phone Number <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.phone)}>
                        <Phone size={14} color="#64748B" style={{ marginLeft: '11px', flexShrink: 0 }} />
                        <div style={{ flexShrink: 0, borderRight: '1px solid #E2E8F0', paddingRight: '4px' }}>
                          <CustomerDropdown
                            id="add-prt-dial"
                            triggerAriaLabel="Partner phone dial code"
                            listboxAriaLabel="Dial code options"
                            value={dialCode}
                            options={ADD_DIAL_CODES}
                            isOpen={openDrop === 'dial'}
                            onToggle={() => setOpenDrop((p) => (p === 'dial' ? null : 'dial'))}
                            onSelect={(v) => {
                              setDialCode(v);
                              const maxLen = DIAL_PHONE_RULES[v]?.max ?? 11;
                              setPhoneDigits((prev) => prev.slice(0, maxLen));
                              setErrors((p) => ({ ...p, phone: '' }));
                              setOpenDrop(null);
                            }}
                            minWidth="62px"
                            compact
                            portalMenu
                          />
                        </div>
                        <input
                          id="add-prt-phone"
                          type="text"
                          value={phoneDigits}
                          maxLength={DIAL_PHONE_RULES[dialCode]?.max ?? 11}
                          onChange={(e) => {
                            const maxLen = DIAL_PHONE_RULES[dialCode]?.max ?? 11;
                            setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, maxLen));
                            if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                          }}
                          placeholder="Enter phone number"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            padding: '0 10px',
                            fontSize: '13px',
                            color: '#0F172A',
                            background: 'transparent',
                          }}
                        />
                      </div>
                      {errors.phone ? (
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.phone}</div>
                      ) : (
                        <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '3px' }}>
                          Format: {DIAL_PHONE_RULES[dialCode]?.label || 'valid phone digits'}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="add-prt-country"
                        label="Country / Region"
                        required
                        leadingIcon={Globe2}
                        triggerAriaLabel="Select Country or Region"
                        listboxAriaLabel="Country options"
                        value={countryChoice || 'Select country'}
                        options={PARTNER_COUNTRIES}
                        isOpen={openDrop === 'country'}
                        onToggle={() => setOpenDrop((p) => (p === 'country' ? null : 'country'))}
                        onSelect={(v) => {
                          setCountryChoice(v);
                          if (COUNTRY_TO_REGION[v] && !region) {
                            setRegion(COUNTRY_TO_REGION[v]);
                          }
                          setErrors((p) => ({ ...p, country: '' }));
                          setOpenDrop(null);
                        }}
                        allowOther
                        otherPlaceholder="Enter country manually..."
                        onManualChange={(val) => {
                          setManualCountry(val);
                          setErrors((p) => ({ ...p, country: '' }));
                        }}
                        hasError={Boolean(errors.country)}
                        isValid={Boolean(effectiveCountry) && !errors.country}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.country && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.country}</div>}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="add-prt-segment"
                        label="Partner Segment"
                        leadingIcon={Users}
                        triggerAriaLabel="Select Partner Segment"
                        listboxAriaLabel="Partner segment options"
                        value={partnerSegment || 'Select segment'}
                        options={segmentOptions}
                        isOpen={openDrop === 'segment'}
                        onToggle={() => setOpenDrop((p) => (p === 'segment' ? null : 'segment'))}
                        onSelect={(v) => {
                          setPartnerSegment(v);
                          setErrors((p) => ({ ...p, partnerSegment: '' }));
                          setOpenDrop(null);
                        }}
                        allowOther
                        otherPlaceholder="Enter custom segment..."
                        onManualChange={(val) => {
                          setManualSegment(val);
                          setErrors((p) => ({ ...p, partnerSegment: '' }));
                        }}
                        hasError={Boolean(errors.partnerSegment)}
                        isValid={Boolean(effectiveSegment) && !errors.partnerSegment}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.partnerSegment && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.partnerSegment}</div>}
                    </div>
                  </div>

                  {/* ROW 3: Website | Address */}
                  <div className="kpl-add-prt-grid-2">
                    <div>
                      <label htmlFor="add-prt-website" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Website
                      </label>
                      <div style={inputShellStyle(errors.website)}>
                        <Link2 size={15} color="#64748B" style={{ marginLeft: '11px', flexShrink: 0 }} />
                        <input
                          id="add-prt-website"
                          type="text"
                          value={website}
                          onChange={(e) => {
                            setWebsite(e.target.value);
                            if (errors.website) setErrors((p) => ({ ...p, website: '' }));
                          }}
                          placeholder="Enter partner website (optional)"
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            borderRadius: '10px',
                            padding: '0 12px 0 8px',
                            fontSize: '13px',
                            color: '#0F172A',
                            background: 'transparent',
                          }}
                        />
                      </div>
                      {errors.website && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.website}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-address" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Address <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.address)}>
                        <MapPin size={15} color="#64748B" style={{ marginLeft: '11px', flexShrink: 0 }} />
                        <input
                          id="add-prt-address"
                          type="text"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            if (errors.address) setErrors((p) => ({ ...p, address: '' }));
                          }}
                          placeholder="Enter complete address"
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            outline: 'none',
                            borderRadius: '10px',
                            padding: '0 12px 0 8px',
                            fontSize: '13px',
                            color: '#0F172A',
                            background: 'transparent',
                          }}
                        />
                      </div>
                      {errors.address && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.address}</div>}
                    </div>
                  </div>

                  {/* AUTO PARTNER ID INFO BANNER */}
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#EBF4FF',
                      border: '1px solid #BFDBFE',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      color: '#1E3A8A',
                    }}
                  >
                    <Info size={16} color="#2563EB" style={{ flexShrink: 0 }} />
                    <span>A unique Partner ID will be generated automatically.</span>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="kpl-add-prt-grid-3">
                    <div>
                      <label htmlFor="add-prt-contact" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Primary Contact Person <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.contactPerson)}>
                        <input
                          id="add-prt-contact"
                          type="text"
                          value={contactPerson}
                          onChange={(e) => {
                            setContactPerson(e.target.value);
                            if (errors.contactPerson) setErrors((p) => ({ ...p, contactPerson: '' }));
                          }}
                          placeholder="e.g. Rohan Kapoor"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.contactPerson && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.contactPerson}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-tax" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        GST / Tax / Carrier ID <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.taxLicenseId)}>
                        <input
                          id="add-prt-tax"
                          type="text"
                          value={taxLicenseId}
                          onChange={(e) => {
                            setTaxLicenseId(e.target.value.toUpperCase());
                            if (errors.taxLicenseId) setErrors((p) => ({ ...p, taxLicenseId: '' }));
                          }}
                          placeholder="e.g. 27AABCU9603R1ZM"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.taxLicenseId && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.taxLicenseId}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-city" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        City / Port Hub <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.city)}>
                        <input
                          id="add-prt-city"
                          type="text"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (errors.city) setErrors((p) => ({ ...p, city: '' }));
                          }}
                          placeholder="e.g. Mumbai / Rotterdam"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.city && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.city}</div>}
                    </div>
                  </div>

                  <div className="kpl-add-prt-grid-3">
                    <div>
                      <CustomerDropdown
                        id="add-prt-region"
                        label="Trade Region"
                        required
                        leadingIcon={Globe2}
                        triggerAriaLabel="Select Trade Region"
                        listboxAriaLabel="Region options"
                        value={region || 'Select trade region'}
                        options={PARTNER_REGIONS}
                        isOpen={openDrop === 'region'}
                        onToggle={() => setOpenDrop((p) => (p === 'region' ? null : 'region'))}
                        onSelect={(v) => {
                          setRegion(v);
                          setErrors((p) => ({ ...p, region: '' }));
                          setOpenDrop(null);
                        }}
                        hasError={Boolean(errors.region)}
                        isValid={Boolean(region) && !errors.region}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.region && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.region}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-postal" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Postal / ZIP Code <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.postalCode)}>
                        <input
                          id="add-prt-postal"
                          type="text"
                          value={postalCode}
                          onChange={(e) => {
                            setPostalCode(e.target.value.toUpperCase());
                            if (errors.postalCode) setErrors((p) => ({ ...p, postalCode: '' }));
                          }}
                          placeholder="e.g. 400001"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.postalCode && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.postalCode}</div>}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="add-prt-manager"
                        label="Assigned Lead Manager"
                        required
                        leadingIcon={Users}
                        triggerAriaLabel="Select Assigned Lead Manager"
                        listboxAriaLabel="Manager options"
                        value={managerChoice || 'Select lead manager'}
                        options={ACCOUNT_MANAGERS}
                        isOpen={openDrop === 'manager'}
                        onToggle={() => setOpenDrop((p) => (p === 'manager' ? null : 'manager'))}
                        onSelect={(v) => {
                          setManagerChoice(v);
                          setErrors((p) => ({ ...p, manager: '' }));
                          setOpenDrop(null);
                        }}
                        allowOther
                        otherPlaceholder="Enter manager full name..."
                        onManualChange={(val) => {
                          setManualManager(val);
                          setErrors((p) => ({ ...p, manager: '' }));
                        }}
                        hasError={Boolean(errors.manager)}
                        isValid={Boolean(effectiveManager) && !errors.manager}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.manager && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.manager}</div>}
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="kpl-add-prt-grid-3">
                    <div>
                      <CustomerDropdown
                        id="add-prt-tier"
                        label="Contract Tier"
                        required
                        leadingIcon={Award}
                        triggerAriaLabel="Select Contract Tier"
                        listboxAriaLabel="Contract tier options"
                        value={contractTier || 'Select tier'}
                        options={CONTRACT_TIERS}
                        isOpen={openDrop === 'tier'}
                        onToggle={() => setOpenDrop((p) => (p === 'tier' ? null : 'tier'))}
                        onSelect={(v) => {
                          setContractTier(v);
                          setErrors((p) => ({ ...p, contractTier: '' }));
                          setOpenDrop(null);
                        }}
                        hasError={Boolean(errors.contractTier)}
                        isValid={Boolean(contractTier) && !errors.contractTier}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                      {errors.contractTier && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.contractTier}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-sla" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Committed On-Time SLA % <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.slaTarget)}>
                        <input
                          id="add-prt-sla"
                          type="number"
                          step="0.1"
                          min="75"
                          max="100"
                          value={slaTarget}
                          onChange={(e) => {
                            setSlaTarget(e.target.value);
                            if (errors.slaTarget) setErrors((p) => ({ ...p, slaTarget: '' }));
                          }}
                          placeholder="e.g. 97.5"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.slaTarget && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.slaTarget}</div>}
                    </div>

                    <div>
                      <label htmlFor="add-prt-lanes" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Active Trade Lanes <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.activeLanes)}>
                        <input
                          id="add-prt-lanes"
                          type="number"
                          min="1"
                          max="250"
                          value={activeLanes}
                          onChange={(e) => {
                            setActiveLanes(e.target.value);
                            if (errors.activeLanes) setErrors((p) => ({ ...p, activeLanes: '' }));
                          }}
                          placeholder="e.g. 24"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.activeLanes && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.activeLanes}</div>}
                    </div>
                  </div>

                  <div className="kpl-add-prt-grid-2">
                    <div>
                      <label htmlFor="add-prt-volume" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                        Annual Contract Volume (USD) <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <div style={inputShellStyle(errors.annualVolume)}>
                        <input
                          id="add-prt-volume"
                          type="number"
                          min="10000"
                          value={annualVolume}
                          onChange={(e) => {
                            setAnnualVolume(e.target.value);
                            if (errors.annualVolume) setErrors((p) => ({ ...p, annualVolume: '' }));
                          }}
                          placeholder="e.g. 1650000"
                          style={{ width: '100%', height: '100%', border: 'none', outline: 'none', padding: '0 12px', fontSize: '13px', borderRadius: '10px', background: 'transparent' }}
                        />
                      </div>
                      {errors.annualVolume && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.annualVolume}</div>}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="add-prt-status"
                        label="Operational Status"
                        triggerAriaLabel="Select Operational Status"
                        listboxAriaLabel="Status options"
                        value={status}
                        options={PARTNER_STATUSES}
                        isOpen={openDrop === 'status'}
                        onToggle={() => setOpenDrop((p) => (p === 'status' ? null : 'status'))}
                        onSelect={(v) => {
                          setStatus(v);
                          setOpenDrop(null);
                        }}
                        width="100%"
                        minWidth="100%"
                        portalMenu
                      />
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '7px' }}>
                      Operational Service Modes <span style={{ color: '#DC2626' }}>*</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {PARTNER_SERVICE_MODES.map((srv) => {
                        const active = selectedServices.includes(srv);
                        return (
                          <button
                            key={srv}
                            type="button"
                            onClick={() => toggleServiceMode(srv)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '9999px',
                              border: active ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                              background: active ? '#FFF7ED' : '#FFFFFF',
                              color: active ? '#C2410C' : '#475569',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            {active ? `✓ ${srv}` : srv}
                          </button>
                        );
                      })}
                    </div>
                    {errors.services && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.services}</div>}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isTopPerformer}
                    onClick={() => setIsTopPerformer((p) => !p)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '11px',
                      border: isTopPerformer ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: isTopPerformer ? '#FFF7ED' : '#FAFBFD',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '9px',
                          background: isTopPerformer ? 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)' : '#E2E8F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Star size={15} fill={isTopPerformer ? '#FFFFFF' : 'none'} color={isTopPerformer ? '#FFFFFF' : '#64748B'} />
                      </span>
                      <span>
                        <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>Priority Top Performing Partner Tier</div>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748B' }}>Preferred carrier lane priority & featured SLA scorecard placement</div>
                      </span>
                    </span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: '800',
                        color: isTopPerformer ? '#C2410C' : '#64748B',
                        backgroundColor: '#FFFFFF',
                        border: isTopPerformer ? '1px solid #FDBA74' : '1px solid #CBD5E1',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                      }}
                    >
                      {isTopPerformer ? 'Top Performer' : 'Standard'}
                    </span>
                  </button>

                  <div>
                    <label htmlFor="add-prt-notes" style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                      Corridor Coverage & SLA Notes <span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <textarea
                      id="add-prt-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (errors.notes) setErrors((p) => ({ ...p, notes: '' }));
                      }}
                      placeholder="Describe primary sea/air corridors, customs clearance SLA, or terminal capacity..."
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: errors.notes ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                        fontSize: '13px',
                        color: '#0F172A',
                      }}
                    />
                    {errors.notes && <div style={{ fontSize: '11px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{errors.notes}</div>}
                  </div>
                </>
              )}

              {step === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <PartnerProfileCard
                    draftName={name}
                    draftEmail={email}
                    draftPhone={phoneDigits ? `${dialCode} ${phoneDigits}` : ''}
                    draftHub={composedHub}
                    draftType={effectiveSegment || partnerType || 'Freight Forwarder'}
                    draftRegion={region || 'Asia'}
                    draftTier={contractTier || 'Preferred'}
                    draftScore={slaTarget ? Number(slaTarget) : 95.0}
                    draftLanes={activeLanes ? Number(activeLanes) : 12}
                    draftWebsite={website}
                    draftManager={effectiveManager}
                  />

                  <div className="kpl-add-prt-grid-3">
                    <div style={{ padding: '11px 13px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0F172A', marginBottom: '5px' }}>
                        <span>Partner Details</span>
                        <button type="button" onClick={() => setStep(1)} style={{ border: 'none', background: 'transparent', color: '#EA580C', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>Edit</button>
                      </div>
                      <div style={{ color: '#475569', lineHeight: 1.5 }}>
                        <div>{partnerType} · {effectiveSegment || partnerType}</div>
                        <div>{effectiveCountry}</div>
                        <div>{address}</div>
                      </div>
                    </div>

                    <div style={{ padding: '11px 13px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0F172A', marginBottom: '5px' }}>
                        <span>Business Info</span>
                        <button type="button" onClick={() => setStep(2)} style={{ border: 'none', background: 'transparent', color: '#EA580C', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>Edit</button>
                      </div>
                      <div style={{ color: '#475569', lineHeight: 1.5 }}>
                        <div>Contact: {contactPerson}</div>
                        <div>Tax/Lic: {taxLicenseId}</div>
                        <div>Hub: {composedHub} ({postalCode})</div>
                      </div>
                    </div>

                    <div style={{ padding: '11px 13px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0F172A', marginBottom: '5px' }}>
                        <span>Performance SLA</span>
                        <button type="button" onClick={() => setStep(3)} style={{ border: 'none', background: 'transparent', color: '#EA580C', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>Edit</button>
                      </div>
                      <div style={{ color: '#475569', lineHeight: 1.5 }}>
                        <div>{contractTier} · SLA {slaTarget}%</div>
                        <div>{activeLanes} lanes · {formatPartnerVolumeUsd(annualVolume)}</div>
                        <div>{selectedServices.join(', ')}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* CARD FOOTER ACTIONS */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                  borderTop: '1px solid #F1F5F9',
                  paddingTop: '14px',
                  marginTop: '2px',
                }}
              >
                {step === 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetWizard();
                      onCancel?.();
                    }}
                    style={{
                      height: '40px',
                      padding: '0 18px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: '13px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={14} />
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    style={{
                      height: '40px',
                      padding: '0 16px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      color: '#334155',
                      fontSize: '13px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      cursor: 'pointer',
                    }}
                  >
                    <ArrowLeft size={14} />
                    Previous Step
                  </button>
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    style={{
                      height: '40px',
                      padding: '0 20px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: '800',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxShadow: '0 8px 18px rgba(234, 88, 12, 0.25)',
                    }}
                  >
                    <span>
                      {step === 1
                        ? 'Next: Business Information'
                        : step === 2
                          ? 'Next: Performance & Services'
                          : 'Next: Review & Submit'}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    style={{
                      height: '40px',
                      padding: '0 22px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: '800',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      cursor: 'pointer',
                      boxShadow: '0 8px 18px rgba(22, 163, 74, 0.26)',
                    }}
                  >
                    <Check size={15} strokeWidth={2.6} />
                    Confirm & Onboard Partner
                  </button>
                )}
              </div>
            </div>
          </section>
        </form>

        {/* RIGHT PARTNER BENEFITS PANEL (REPLICATED WITH INTERACTIVE WORLD MAP) */}
        <aside
          aria-label="Partner Benefits"
          className="kpl-admin-card"
          style={{
            padding: '18px 18px 0',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <Star size={17} color="#EA580C" fill="#EA580C" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
              Partner Benefits
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            {PARTNER_BENEFITS_LIST.map((b) => {
              const BIcon = b.Icon;
              const isHov = hoveredBenefit === b.key;
              return (
                <div
                  key={b.key}
                  onMouseEnter={() => setHoveredBenefit(b.key)}
                  onMouseLeave={() => setHoveredBenefit(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '8px 10px',
                    borderRadius: '11px',
                    background: isHov ? b.hoverBg : 'transparent',
                    border: isHov ? `1px solid ${b.hoverBorder}` : '1px solid transparent',
                    transition: 'background 0.16s ease, border-color 0.16s ease',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'relative',
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: b.medallionBg,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      overflow: 'hidden',
                      boxShadow: '0 4px 10px rgba(15, 23, 42, 0.12)',
                    }}
                  >
                    <AnimatePresence>
                      {isHov && (
                        <motion.span
                          initial={{ x: '-120%', opacity: 0 }}
                          animate={{ x: '160%', opacity: [0, 0.75, 0] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            width: '65%',
                            background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.78) 50%, transparent 80%)',
                          }}
                        />
                      )}
                    </AnimatePresence>
                    <BIcon size={16} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.25 }}>
                      {b.title}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: '500', color: '#64748B', lineHeight: 1.4, marginTop: '2px' }}>
                      {b.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* LIVE CONNECTED GLOBAL HUB MAP IN FOOTER */}
          <div
            style={{
              position: 'relative',
              margin: '4px -18px 0',
              height: '134px',
              borderTop: '1px solid #EEF2F7',
              background: 'linear-gradient(180deg, #F8FAFC 0%, #EDF3FA 100%)',
              overflow: 'hidden',
            }}
          >
            <img
              src="/KPL_Background_Fitted.png"
              alt="KPL global trade route corridors"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.72,
              }}
            />
            <svg viewBox="0 0 300 120" width="100%" height="100%" style={{ position: 'relative', zIndex: 1 }} aria-hidden="true">
              <path d="M70,46 Q125,22 162,40" fill="none" stroke="#F97316" strokeWidth="1.4" strokeDasharray="3 3" />
              <path d="M162,40 Q200,32 224,58" fill="none" stroke="#F97316" strokeWidth="1.4" strokeDasharray="3 3" />
              <path d="M70,46 Q150,80 224,58" fill="none" stroke="#FB923C" strokeWidth="1.2" opacity="0.65" />
              {[
                { key: 'North America', cx: 70, cy: 46 },
                { key: 'Europe', cx: 162, cy: 40 },
                { key: 'Asia', cx: 224, cy: 58 },
                { key: 'Australia', cx: 248, cy: 90 },
              ].map((hub) => {
                const isLit = region === hub.key || COUNTRY_TO_REGION[effectiveCountry] === hub.key;
                return (
                  <g key={hub.key}>
                    <circle cx={hub.cx} cy={hub.cy} r={isLit ? 9 : 5} fill="#EA580C" opacity={isLit ? 0.25 : 0.14} />
                    <circle cx={hub.cx} cy={hub.cy} r={isLit ? 4.5 : 3.2} fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.4" />
                  </g>
                );
              })}
            </svg>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. TAB 3: PARTNER SEGMENTS DASHBOARD (STRICT PERSISTENCE & HEIGHT LOCK)
 * ============================================================================ */
export const AdminPartnerSegmentsView = ({
  partners,
  segmentDefinitions,
  onCreateCustomSegment,
  onDeleteCustomSegment,
  onPromotePartnersSegment,
  onRefreshSegments,
  onInspectSegmentInView,
  onNotify,
}) => {
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const [activeSegmentFilter, setActiveSegmentFilter] = useState('');
  const [activeRegionFilter, setActiveRegionFilter] = useState('');
  const [hoveredRegionKey, setHoveredRegionKey] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [distMode, setDistMode] = useState('Partners');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);
  const [visibleLines, setVisibleLines] = useState({ forwarders: true, shipping: true, carriers: true });
  const [hoveredSliceKey, setHoveredSliceKey] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [rowMenuState, setRowMenuState] = useState(null);
  const [page, setPage] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [deleteTargetSeg, setDeleteTargetSeg] = useState(null);

  const [newSegName, setNewSegName] = useState('');
  const [newSegDesc, setNewSegDesc] = useState('');
  const [newSegGrowth, setNewSegGrowth] = useState('8.5');
  const [newSegColor, setNewSegColor] = useState('#EA580C');
  const [newSegErr, setNewSegErr] = useState({});

  useEffect(() => {
    const onOutside = (e) => {
      if (e.target.closest?.('[data-prt-seg-portal="true"]')) return;
      if (rowMenuState) setRowMenuState(null);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [rowMenuState]);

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

  const regionFactor = useMemo(() => {
    if (!activeRegionFilter) return 1;
    const match = (PARTNER_REGION_DISTRIBUTION['Last 12 Months'] || []).find((r) => r.key === activeRegionFilter);
    return match ? match.pct / 100 : 1;
  }, [activeRegionFilter]);

  const segmentsComputed = useMemo(() => {
    const baseDefs = segmentDefinitions?.length ? segmentDefinitions : DEFAULT_PARTNER_SEGMENTS_META;
    const seedTypeCounts = {
      'Freight Forwarder': PARTNER_DIRECTORY_SEED.filter((p) => p.type === 'Freight Forwarder').length,
      Carrier: PARTNER_DIRECTORY_SEED.filter((p) => p.type === 'Carrier').length,
      'Logistics Partner': PARTNER_DIRECTORY_SEED.filter((p) => p.type === 'Logistics Partner').length,
      'Customs Broker': PARTNER_DIRECTORY_SEED.filter((p) => p.type === 'Customs Broker').length,
    };

    const rawRows = baseDefs.map((seg) => {
      const targetType = seg.filterType || seg.name;
      const matched = partners.filter((p) => {
        const typeMatch = p.type === seg.id || p.type === seg.name || p.type === targetType || p.partnerSegment === seg.name;
        if (!typeMatch) return false;
        if (selectedKpi === 'active' && p.status !== 'Active') return false;
        if (selectedKpi === 'inactive' && p.status !== 'Inactive') return false;
        if (selectedKpi === 'top' && !(p.isTopPerformer || p.performanceScore >= 97)) return false;
        return true;
      });
      const baseSeed = Number(seg.seededCount || (seg.isCustom ? 12 : 40));
      const deltaAdded = Math.max(0, matched.length - Number(seedTypeCounts[targetType] || 0));
      const adjustedCount = Math.max(1, Math.round((baseSeed + deltaAdded) * regionFactor));
      const volumeUsd = matched.reduce((s, p) => s + Number(p.annualVolumeUsd || 0), 0) || adjustedCount * 38000;
      const pct = Number((seg.seededPct || (adjustedCount / Math.max(1, kpiStats.total)) * 100).toFixed(1));
      return {
        ...seg,
        filterType: targetType,
        count: adjustedCount,
        volumeUsd,
        pct,
      };
    });

    const totalVol = Math.max(1, rawRows.reduce((s, r) => s + r.volumeUsd, 0));
    return rawRows.map((r) => ({
      ...r,
      volPct: Number(((r.volumeUsd / totalVol) * 100).toFixed(1)),
    }));
  }, [partners, segmentDefinitions, selectedKpi, regionFactor, kpiStats.total]);

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return segmentsComputed.filter((seg) => {
      if (activeSegmentFilter && seg.name !== activeSegmentFilter) return false;
      if (q && !`${seg.name} ${seg.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [segmentsComputed, activeSegmentFilter, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredSegments.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedSegs = filteredSegments.slice((safePage - 1) * pageSize, safePage * pageSize);

  const donutR = 45;
  const donutC = 2 * Math.PI * donutR;
  const donutSlices = useMemo(() => {
    const sumVal = Math.max(
      1,
      segmentsComputed.reduce((s, seg) => s + (distMode === 'Partners' ? seg.pct : seg.volPct), 0)
    );
    let offset = 0;
    return segmentsComputed.map((seg) => {
      const val = distMode === 'Partners' ? seg.pct : seg.volPct;
      const share = (val / sumVal) * 100;
      const dashLen = (share / 100) * donutC;
      const dashOffset = -(offset / 100) * donutC;
      offset += share;
      return { ...seg, share: share.toFixed(1), dashLen, dashOffset };
    });
  }, [segmentsComputed, distMode, donutC]);

  const activeSlice = donutSlices.find((s) => s.name === (hoveredSliceKey || activeSegmentFilter));

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    const nm = newSegName.trim();
    const ds = newSegDesc.trim();
    const gr = Number(newSegGrowth);
    if (!nm || nm.length < 3 || isRandomOrRepetitiveText(nm)) {
      errs.name = 'Enter a genuine partner segment name (min 3 characters).';
    } else if (segmentsComputed.some((s) => s.name.toLowerCase() === nm.toLowerCase())) {
      errs.name = 'A segment with this name already exists.';
    }
    if (!ds || ds.length < 8 || ds.split(/\s+/).filter(Boolean).length < 2 || isRandomOrRepetitiveText(ds)) {
      errs.desc = 'Enter a concise real description (min 2 words).';
    }
    if (!Number.isFinite(gr) || gr < 1 || gr > 50) {
      errs.growth = 'Expected growth must be between 1% and 50%.';
    }
    setNewSegErr(errs);
    if (Object.keys(errs).length > 0) return;

    onCreateCustomSegment?.({
      id: nm,
      name: nm,
      description: ds,
      growthRate: `${gr.toFixed(1)}%`,
      sparkline: [22, 19, 16, 13, 10, 7, 5, 3],
      color: newSegColor,
      softBg: '#FFF7ED',
      border: '#FED7AA',
      iconKey: 'layers',
      isCustom: true,
      seededCount: 16,
      seededPct: 5.5,
    });
    setNewSegName('');
    setNewSegDesc('');
    setNewSegGrowth('8.5');
    setCreateModalOpen(false);
  };

  const handleExportSegmentsCsv = () => {
    downloadCsvFile(
      'kpl-partner-segments-report.csv',
      ['Segment Name', 'Description', 'Tracked Partners', 'Portfolio Share %', 'Growth Rate', 'Type'],
      filteredSegments.map((s) => [
        s.name,
        s.description,
        s.count,
        `${s.pct}%`,
        s.growthRate,
        s.isCustom ? 'Custom Tier' : 'Core Tier',
      ])
    );
    onNotify?.(`Exported ${filteredSegments.length} partner segment(s) to CSV.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-prt-seg-grid3 {
          display: grid;
          grid-template-columns: minmax(270px, 0.96fr) minmax(350px, 1.5fr) minmax(245px, 0.85fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-seg-bottom {
          display: grid;
          grid-template-columns: minmax(0, 2.08fr) minmax(270px, 0.92fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-seg-scroll {
          height: 248px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-prt-seg-scroll::-webkit-scrollbar { display: none; }
        @media (max-width: 1180px) {
          .kpl-prt-seg-grid3,
          .kpl-prt-seg-bottom {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ROW 1: 4 WEBSITE-ORANGE KPI CARDS (NONE SELECTED BY DEFAULT) */}
      <section className="kpl-admin-kpi-grid" aria-label="Partner Segment KPIs">
        {[
          { id: 'total', label: 'Total Partners', val: kpiStats.total.toLocaleString(), trend: '↑ 6.1%', trendUp: true, sub: 'vs last month', Icon: Users },
          { id: 'active', label: 'Active Partners', val: kpiStats.active.toLocaleString(), trend: '↑ 5.7%', trendUp: true, sub: 'vs last month', Icon: Check },
          { id: 'inactive', label: 'Inactive Partners', val: kpiStats.inactive.toLocaleString(), trend: '↓ 3.8%', trendUp: false, sub: 'vs last month', Icon: Power },
          { id: 'top', label: 'Top Performing Partners', val: kpiStats.top.toLocaleString(), trend: '↑ 12.4%', trendUp: true, sub: 'vs last month', Icon: Star },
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
                setSelectedKpi((prev) => (prev === card.id ? null : card.id));
                setPage(1);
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
                background: isSel
                  ? `linear-gradient(180deg, ${ORANGE_KPI_THEME.tint} 0%, #FFFFFF 95%)`
                  : '#FFFFFF',
                border: isSel
                  ? `1.5px solid ${ORANGE_KPI_THEME.accent}`
                  : isHov
                    ? `1.5px solid ${ORANGE_KPI_THEME.border}`
                    : '1px solid #E8EDF4',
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
                      animate={{ x: '160%', opacity: [0, 0.7, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '65%',
                        background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)',
                      }}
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
                  <span style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15 }}>
                    {card.val}
                  </span>
                  <span style={{ fontSize: '11.5px', fontWeight: '700', color: card.trendUp ? '#16A34A' : '#DC2626' }}>
                    {card.trend}
                  </span>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#94A3B8', marginTop: '1px' }}>{card.sub}</div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* ROW 2: SEGMENT DISTRIBUTION + SEGMENT GROWTH TREND + INSIGHTS */}
      <section className="kpl-prt-seg-grid3" aria-label="Partner Segment Insights">
        {/* CARD 1: SEGMENT DISTRIBUTION DONUT */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <BarChart3 size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Segment Distribution
              </h3>
            </div>
            <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '2px', borderRadius: '8px' }}>
              {['Partners', 'Volume'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDistMode(m)}
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    background: distMode === m ? '#FFFFFF' : 'transparent',
                    color: distMode === m ? '#EA580C' : '#64748B',
                    cursor: 'pointer',
                    boxShadow: distMode === m ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flex: 1 }}>
            <svg width="132" height="132" viewBox="0 0 124 124" style={{ flexShrink: 0 }} role="img" aria-label="Segment distribution donut chart">
              <circle cx="62" cy="62" r={donutR} fill="none" stroke="#F1F5F9" strokeWidth="19" />
              <g transform="rotate(-90 62 62)">
                {donutSlices.slice(0, 4).map((sl) => {
                  const sel = hoveredSliceKey || activeSegmentFilter;
                  const hi = sel === sl.name;
                  return (
                    <circle
                      key={sl.name}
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
                      onMouseEnter={() => setHoveredSliceKey(sl.name)}
                      onMouseLeave={() => setHoveredSliceKey(null)}
                      onClick={() => setActiveSegmentFilter((prev) => (prev === sl.name ? '' : sl.name))}
                    />
                  );
                })}
              </g>
              <text x="62" y="59" textAnchor="middle" style={{ fontSize: '18px', fontWeight: '800', fill: '#0F172A' }}>
                {activeSlice ? `${activeSlice.share}%` : kpiStats.total}
              </text>
              <text x="62" y="73" textAnchor="middle" style={{ fontSize: '9.5px', fontWeight: '700', fill: '#64748B' }}>
                {activeSlice ? activeSlice.name.slice(0, 14) : 'Total'}
              </text>
            </svg>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '7px', minWidth: 0 }}>
              {segmentsComputed.slice(0, 3).map((sl) => {
                const isAct = activeSegmentFilter === sl.name;
                return (
                  <button
                    key={sl.name}
                    type="button"
                    onMouseEnter={() => setHoveredSliceKey(sl.name)}
                    onMouseLeave={() => setHoveredSliceKey(null)}
                    onClick={() => {
                      setActiveSegmentFilter((prev) => (prev === sl.name ? '' : sl.name));
                      setPage(1);
                    }}
                    style={{
                      border: isAct ? `1px solid ${sl.color}` : '1px solid transparent',
                      background: isAct ? '#FFF7ED' : 'transparent',
                      borderRadius: '8px',
                      padding: '4px 6px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: sl.color, flexShrink: 0 }} />
                      {sl.name}
                    </span>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A', paddingLeft: '14px' }}>
                      {distMode === 'Partners' ? `${sl.pct}%` : `${sl.volPct}%`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>

        {/* CARD 2: SEGMENT GROWTH TREND (JAN–DEC MULTI-LINE SPLINES + TOOLTIP) */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={13.5} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Segment Growth Trend
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { key: 'forwarders', label: 'Freight Forwarders', color: '#2563EB' },
                { key: 'shipping', label: 'Shipping Lines', color: '#EA580C' },
                { key: 'carriers', label: 'Carriers', color: '#16A34A' },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setVisibleLines((p) => ({ ...p, [s.key]: !p[s.key] }))}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    fontSize: '11px',
                    fontWeight: '700',
                    color: visibleLines[s.key] ? '#334155' : '#CBD5E1',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: visibleLines[s.key] ? s.color : '#CBD5E1' }} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ position: 'relative', flex: 1, minHeight: '138px' }}>
            <svg viewBox="0 0 420 138" width="100%" height="138" role="img" aria-label="Monthly partner segment growth trend">
              {[
                { val: 150, y: 16 },
                { val: 100, y: 50 },
                { val: 50, y: 84 },
                { val: 0, y: 118 },
              ].map((g) => (
                <g key={g.val}>
                  <text x="20" y={g.y + 3} textAnchor="end" fontSize="9.5" fill="#94A3B8" fontWeight="700">{g.val}</text>
                  <line x1="28" y1={g.y} x2="408" y2={g.y} stroke="#EEF2F7" strokeWidth="1" />
                </g>
              ))}

              {[
                { key: 'forwarders', color: '#2563EB' },
                { key: 'shipping', color: '#EA580C' },
                { key: 'carriers', color: '#16A34A' },
              ].map((ser) => {
                if (!visibleLines[ser.key]) return null;
                const pts = PARTNER_SEGMENT_MONTHLY_TREND.map((d, idx) => {
                  const x = 36 + idx * 33.2;
                  const y = 118 - (d[ser.key] / 150) * 102;
                  return { x, y, val: d[ser.key], month: d.month };
                });
                const polyPts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
                return (
                  <g key={ser.key}>
                    <polyline fill="none" stroke={ser.color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" points={polyPts} />
                    {pts.map((p, idx) => (
                      <circle
                        key={`${ser.key}-${p.month}`}
                        cx={p.x}
                        cy={p.y}
                        r={hoveredMonthIdx === idx ? 4.2 : 2.8}
                        fill="#FFFFFF"
                        stroke={ser.color}
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                );
              })}

              {PARTNER_SEGMENT_MONTHLY_TREND.map((d, idx) => {
                const x = 36 + idx * 33.2;
                return (
                  <g key={d.month}>
                    {hoveredMonthIdx === idx && (
                      <line x1={x} y1="16" x2={x} y2="118" stroke="#FDBA74" strokeWidth="1.2" strokeDasharray="3 2" />
                    )}
                    <text x={x} y="133" textAnchor="middle" fontSize="9.5" fill={hoveredMonthIdx === idx ? '#EA580C' : '#64748B'} fontWeight="700">
                      {d.month}
                    </text>
                    <rect
                      x={x - 16}
                      y="10"
                      width="32"
                      height="125"
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                      onMouseLeave={() => setHoveredMonthIdx(null)}
                      onClick={() => onNotify?.(`${d.month}: Forwarders ${d.forwarders}, Shipping ${d.shipping}, Carriers ${d.carriers}`)}
                    />
                  </g>
                );
              })}
            </svg>
            {hoveredMonthIdx !== null && PARTNER_SEGMENT_MONTHLY_TREND[hoveredMonthIdx] && (
              <div
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '8px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  padding: '4px 9px',
                  borderRadius: '7px',
                  fontSize: '10.5px',
                  fontWeight: '700',
                  pointerEvents: 'none',
                  boxShadow: '0 6px 14px rgba(15,23,42,0.2)',
                }}
              >
                {PARTNER_SEGMENT_MONTHLY_TREND[hoveredMonthIdx].month}: FF {PARTNER_SEGMENT_MONTHLY_TREND[hoveredMonthIdx].forwarders} · SL {PARTNER_SEGMENT_MONTHLY_TREND[hoveredMonthIdx].shipping} · CA {PARTNER_SEGMENT_MONTHLY_TREND[hoveredMonthIdx].carriers}
              </div>
            )}
          </div>
        </article>

        {/* CARD 3: INSIGHTS PANEL */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lightbulb size={14} color="#EA580C" />
            </span>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
              Insights
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', flex: 1, justifyContent: 'center' }}>
            {[
              {
                key: 'Freight Forwarders',
                text: `Freight Forwarders segment contributes ${segmentsComputed[0]?.pct || 40.8}% of total partners.`,
              },
              {
                key: '',
                text: 'Partner base grew by 6.1% compared to last month.',
              },
              {
                key: 'Carriers',
                text: `Carriers segment is showing steady growth at ${segmentsComputed[2]?.pct || 25.7}%.`,
              },
            ].map((ins, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (ins.key) {
                    setActiveSegmentFilter((prev) => (prev === ins.key ? '' : ins.key));
                    setPage(1);
                  } else {
                    onNotify?.('Overall Partner Network SLA & Volume grew +6.1% vs last month.');
                  }
                }}
                style={{
                  border: ins.key && activeSegmentFilter === ins.key ? '1px solid #FDBA74' : '1px solid #F1F5F9',
                  background: ins.key && activeSegmentFilter === ins.key ? '#FFF7ED' : '#FAFBFD',
                  borderRadius: '10px',
                  padding: '9px 10px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '9px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.16s ease, border-color 0.16s ease',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #FF9436 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '1px',
                  }}
                >
                  <Check size={11} strokeWidth={2.8} />
                </span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#334155', lineHeight: 1.4 }}>
                  {ins.text}
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      {/* ROW 3: PARTNER SEGMENTS TABLE (LEFT) + SEGMENT BY REGION MAP (RIGHT) */}
      <div className="kpl-prt-seg-bottom">
        {/* LEFT TABLE CARD */}
        <section className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'visible' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={14} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Partner Segments
              </h3>
              {(activeSegmentFilter || activeRegionFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSegmentFilter('');
                    setActiveRegionFilter('');
                    setSelectedKpi(null);
                  }}
                  style={{
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    border: '1px solid #FED7AA',
                    background: '#FFF7ED',
                    color: '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Filter: {activeSegmentFilter || activeRegionFilter} ×
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={13.5} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="prt-seg-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search Segment..."
                  style={{
                    height: '34px',
                    padding: '0 10px 0 30px',
                    borderRadius: '9px',
                    border: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    fontSize: '12px',
                    width: '165px',
                  }}
                />
              </div>

              <CustomerDropdown
                id="prt-seg-export"
                triggerAriaLabel="Export Partner Segments"
                listboxAriaLabel="Export options"
                value="Export Report"
                options={[
                  { value: 'csv', label: 'Export CSV Report', icon: Download },
                  { value: 'print', label: 'Print Segment Summary', icon: Printer },
                ]}
                isOpen={openMenu === 'export'}
                onToggle={() => setOpenMenu((p) => (p === 'export' ? null : 'export'))}
                onSelect={(opt) => {
                  const chosen = typeof opt === 'object' ? opt.value : opt;
                  setOpenMenu(null);
                  if (chosen === 'csv') handleExportSegmentsCsv();
                  if (chosen === 'print') setPrintPreviewOpen(true);
                }}
                icon={Download}
                minWidth="144px"
                portalMenu
                compact
              />

              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                style={{
                  height: '34px',
                  padding: '0 13px',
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
                  boxShadow: '0 5px 12px rgba(234, 88, 12, 0.24)',
                }}
              >
                <Plus size={13.5} strokeWidth={2.5} />
                Create Segment
              </button>
            </div>
          </div>

          <div style={{ border: '1px solid #EEF2F7', borderRadius: '12px', overflow: 'hidden' }}>
            <div className="kpl-prt-seg-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '660px' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#F8FAFC', zIndex: 2 }}>
                  <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Segment Name</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Description</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Partner Count</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Percentage</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Growth Trend</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '12px', fontWeight: '700', color: '#475569' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSegs.map((seg) => {
                    const SegIcon = SEGMENT_ICON_MAP[seg.iconKey] || Layers;
                    return (
                      <tr key={seg.name} style={{ borderBottom: '1px solid #F1F5F9', background: '#FFFFFF' }}>
                        <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: seg.softBg || '#FFF7ED', border: `1px solid ${seg.border || '#FED7AA'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                              <SegIcon size={14} color={seg.color || '#EA580C'} />
                            </span>
                            <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>{seg.name}</span>
                            {seg.isCustom && (
                              <span style={{ padding: '1px 6px', borderRadius: '9999px', background: '#FFF7ED', border: '1px solid #FED7AA', color: '#EA580C', fontSize: '10px', fontWeight: '800' }}>
                                Custom
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '11px 10px', fontSize: '12px', color: '#475569', maxWidth: '220px' }}>
                          {seg.description}
                        </td>
                        <td style={{ padding: '11px 10px', fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                          {seg.count}
                        </td>
                        <td style={{ padding: '11px 10px', fontSize: '12.5px', fontWeight: '700', color: '#334155' }}>
                          {seg.pct}%
                        </td>
                        <td style={{ padding: '11px 10px' }}>
                          <svg width="72" height="22" viewBox="0 0 72 22">
                            <polyline
                              fill="none"
                              stroke={seg.color || '#EA580C'}
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              points={(seg.sparkline || [20, 17, 15, 12, 9, 6, 4])
                                .slice(0, 7)
                                .map((y, idx) => `${idx * 11 + 3},${Math.min(19, Math.max(3, y - 2))}`)
                                .join(' ')}
                            />
                          </svg>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => onInspectSegmentInView?.(seg.filterType || seg.name)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '8px',
                                border: '1px solid #FED7AA',
                                background: '#FFF7ED',
                                color: '#EA580C',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              View Partners
                            </button>
                            {seg.isCustom && (
                              <button
                                type="button"
                                aria-label={`Delete custom segment ${seg.name}`}
                                onClick={() => setDeleteTargetSeg(seg)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: '1px solid #FECACA',
                                  background: '#FEF2F2',
                                  color: '#DC2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`More segment actions for ${seg.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                const r = e.currentTarget.getBoundingClientRect();
                                setRowMenuState((prev) =>
                                  prev?.seg?.name === seg.name
                                    ? null
                                    : { seg, top: Math.min(window.innerHeight - 130, r.bottom + 5), left: Math.max(12, r.right - 165) }
                                );
                              }}
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                background: '#FFFFFF',
                                color: '#475569',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <MoreVertical size={13.5} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
            <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>
              Showing 1–{paginatedSegs.length} of {filteredSegments.length} segments
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '7px',
                    border: safePage === pNum ? 'none' : '1px solid #E2E8F0',
                    background: safePage === pNum ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : '#FFFFFF',
                    color: safePage === pNum ? '#FFFFFF' : '#334155',
                    fontSize: '11.5px',
                    fontWeight: '800',
                    cursor: 'pointer',
                  }}
                >
                  {pNum}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT CARD: SEGMENT BY REGION (REPLICATED MAP + INTERACTIVE BREAKDOWN) */}
        <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <PieChart size={14} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Segment by Region
              </h3>
            </div>
            {activeRegionFilter && (
              <button
                type="button"
                onClick={() => setActiveRegionFilter('')}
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

          <div
            style={{
              position: 'relative',
              height: '155px',
              borderRadius: '11px',
              background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF4FB 100%)',
              border: '1px solid #E2E8F0',
              overflow: 'hidden',
            }}
          >
            <img
              src="/KPL_Background_Fitted.png"
              alt="Segment regional distribution world map"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.72,
              }}
            />
            {(PARTNER_REGION_DISTRIBUTION['Last 12 Months'] || []).map((reg) => {
              const active = activeRegionFilter === reg.key || hoveredRegionKey === reg.key;
              return (
                <button
                  key={reg.key}
                  type="button"
                  title={`${reg.label}: ${reg.pct.toFixed(1)}%`}
                  onMouseEnter={() => setHoveredRegionKey(reg.key)}
                  onMouseLeave={() => setHoveredRegionKey(null)}
                  onClick={() => setActiveRegionFilter((prev) => (prev === reg.key ? '' : reg.key))}
                  style={{
                    position: 'absolute',
                    left: `${reg.xPct}%`,
                    top: `${reg.yPct}%`,
                    transform: `translate(-50%, -50%) scale(${active ? 1.25 : 1})`,
                    width: active ? '14px' : '11px',
                    height: active ? '14px' : '11px',
                    borderRadius: '50%',
                    border: '2px solid #FFFFFF',
                    background: '#EA580C',
                    boxShadow: active
                      ? '0 0 0 6px rgba(234, 88, 12, 0.25), 0 4px 10px rgba(15,23,42,0.22)'
                      : '0 2px 6px rgba(15,23,42,0.2)',
                    cursor: 'pointer',
                    transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                    padding: 0,
                  }}
                />
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(PARTNER_REGION_DISTRIBUTION['Last 12 Months'] || []).map((reg) => {
              const active = activeRegionFilter === reg.key;
              return (
                <button
                  key={reg.key}
                  type="button"
                  onMouseEnter={() => setHoveredRegionKey(reg.key)}
                  onMouseLeave={() => setHoveredRegionKey(null)}
                  onClick={() => setActiveRegionFilter((prev) => (prev === reg.key ? '' : reg.key))}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 8px',
                    borderRadius: '8px',
                    border: active ? `1px solid ${reg.color}` : '1px solid transparent',
                    background: active ? '#FFF7ED' : '#FAFBFD',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: reg.color }} />
                    {reg.label}
                  </span>
                  <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                    {reg.pct.toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      {/* PORTALED ROW 3-DOT MENU */}
      {rowMenuState &&
        createPortal(
          <div
            data-prt-seg-portal="true"
            style={{
              position: 'fixed',
              top: `${rowMenuState.top}px`,
              left: `${rowMenuState.left}px`,
              width: '165px',
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '5px',
              boxShadow: '0 14px 32px rgba(15,23,42,0.16)',
              zIndex: 9999,
            }}
          >
            <button
              type="button"
              onClick={() => {
                onInspectSegmentInView?.(rowMenuState.seg.filterType || rowMenuState.seg.name);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                padding: '7px 9px',
                borderRadius: '7px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                cursor: 'pointer',
              }}
            >
              <Eye size={13} color="#EA580C" />
              View Segment Partners
            </button>
            <button
              type="button"
              onClick={() => {
                downloadCsvFile(
                  `segment-${rowMenuState.seg.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
                  ['Segment Name', 'Description', 'Partner Count', 'Growth Rate'],
                  [[rowMenuState.seg.name, rowMenuState.seg.description, rowMenuState.seg.count, rowMenuState.seg.growthRate]]
                );
                onNotify?.(`Exported ${rowMenuState.seg.name} CSV.`);
                setRowMenuState(null);
              }}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                padding: '7px 9px',
                borderRadius: '7px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                cursor: 'pointer',
              }}
            >
              <Download size={13} color="#2563EB" />
              Export Segment CSV
            </button>
          </div>,
          document.body
        )}

      {/* CREATE NEW SEGMENT COMPACT DIALOG */}
      {createModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create New Partner Segment"
            onClick={() => setCreateModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.52)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
          >
            <form
              onSubmit={handleCreateSubmit}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '460px',
                background: '#FFFFFF',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
              }}
            >
              <div style={{ background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '15px', fontWeight: '800' }}>Create New Partner Segment</span>
                <button type="button" onClick={() => setCreateModalOpen(false)} style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', borderRadius: '7px', width: '28px', height: '28px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Segment Name *
                  </label>
                  <input
                    id="create-prt-seg-name"
                    type="text"
                    value={newSegName}
                    onChange={(e) => setNewSegName(e.target.value)}
                    placeholder="e.g. Cold-Chain Air Fleet"
                    style={{ width: '100%', height: '38px', padding: '0 11px', borderRadius: '9px', border: newSegErr.name ? '1.5px solid #DC2626' : '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                  {newSegErr.name && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{newSegErr.name}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                    Segment Description *
                  </label>
                  <input
                    id="create-prt-seg-desc"
                    type="text"
                    value={newSegDesc}
                    onChange={(e) => setNewSegDesc(e.target.value)}
                    placeholder="e.g. Temperature-controlled pharma and perishable cargo carriers"
                    style={{ width: '100%', height: '38px', padding: '0 11px', borderRadius: '9px', border: newSegErr.desc ? '1.5px solid #DC2626' : '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                  {newSegErr.desc && <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '3px', fontWeight: '600' }}>{newSegErr.desc}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                      Expected Growth %
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={newSegGrowth}
                      onChange={(e) => setNewSegGrowth(e.target.value)}
                      style={{ width: '100%', height: '38px', padding: '0 11px', borderRadius: '9px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                      Accent Color
                    </label>
                    <div style={{ display: 'flex', gap: '7px', paddingTop: '6px' }}>
                      {['#EA580C', '#2563EB', '#16A34A', '#7C3AED'].map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setNewSegColor(col)}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: col,
                            border: newSegColor === col ? '3px solid #0F172A' : '2px solid #FFFFFF',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                  <button type="button" onClick={() => setCreateModalOpen(false)} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#334155', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit" style={{ padding: '8px 16px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer' }}>
                    Create Segment
                  </button>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* DELETE CUSTOM SEGMENT CONFIRMATION */}
      {deleteTargetSeg &&
        createPortal(
          <div role="dialog" aria-modal="true" onClick={() => setDeleteTargetSeg(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.52)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '420px', background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 22px 50px rgba(15,23,42,0.25)' }}>
              <div style={{ background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', padding: '14px 18px', color: '#FFFFFF', fontSize: '15px', fontWeight: '800' }}>
                Delete Custom Segment
              </div>
              <div style={{ padding: '18px', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                Delete custom segment <strong>{deleteTargetSeg.name}</strong>? System default partner segments remain protected.
              </div>
              <div style={{ padding: '0 18px 18px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setDeleteTargetSeg(null)} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomSegment?.(deleteTargetSeg.name);
                    setDeleteTargetSeg(null);
                  }}
                  style={{ padding: '8px 16px', borderRadius: '9px', border: 'none', background: '#DC2626', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* PRINT SEGMENTS SUMMARY */}
      {printPreviewOpen &&
        createPortal(
          <div role="dialog" aria-modal="true" onClick={() => setPrintPreviewOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '520px', background: '#FFFFFF', borderRadius: '16px', padding: '20px', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>Print Partner Segments Report</h3>
              <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#64748B' }}>Generate formatted landscape print summary of {filteredSegments.length} partner segment tier(s).</p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setPrintPreviewOpen(false)} style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}>Close</button>
                <button
                  type="button"
                  onClick={() => {
                    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>KPL Partner Segments</title><style>body{font-family:'Segoe UI',Arial,sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}th{background:#EA580C;color:#fff;padding:8px;text-align:left;}td{padding:8px;border-bottom:1px solid #E2E8F0;}</style></head><body><h2>KPL Partner Segments Summary</h2><table><thead><tr><th>Segment</th><th>Description</th><th>Partners</th><th>Share</th><th>Growth</th></tr></thead><tbody>${filteredSegments.map((s) => `<tr><td>${escapeHtmlSafe(s.name)}</td><td>${escapeHtmlSafe(s.description)}</td><td>${s.count}</td><td>${s.pct}%</td><td>${escapeHtmlSafe(s.growthRate)}</td></tr>`).join('')}</tbody></table></body></html>`;
                    printHtmlDocumentInHiddenFrame(html);
                    onNotify?.('Segment Print Summary ready.');
                    setPrintPreviewOpen(false);
                  }}
                  style={{ padding: '8px 16px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                >
                  Print Summary
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

/* ============================================================================
 * 5. TAB 4: PERFORMANCE ANALYTICS & ACTIVITY LOGS
 * ============================================================================ */
export const AdminPartnerAnalyticsView = ({
  partners,
  partnerLogs,
  onInspectPartnerById,
  onResolveLogFlag,
  onNotify,
}) => {
  const DEFAULT_RANGE = { start: '2025-10-01', end: '2025-10-31' };
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const [dateRange, setDateRange] = useState(DEFAULT_RANGE);
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [categoryTab, setCategoryTab] = useState('All Events');
  const [partnerFilter, setPartnerFilter] = useState('All Partners');
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState(null);
  const [page, setPage] = useState(1);

  const [trendPeriod, setTrendPeriod] = useState('This Month');
  const [pinnedBarIdx, setPinnedBarIdx] = useState(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [showOpsSeries, setShowOpsSeries] = useState(true);
  const [showSegSeries, setShowSegSeries] = useState(true);

  const [leaderMode, setLeaderMode] = useState('Partners');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const dateAnchorRef = useRef(null);
  const [dateAnchorRect, setDateAnchorRect] = useState(null);

  const PAGE_SIZE = 10;

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (partnerLogs || []).filter((log) => {
      if (categoryTab === 'Operations' && log.category !== 'Operations') return false;
      if (categoryTab === 'SLA & Status' && log.category !== 'SLA & Status') return false;
      if (categoryTab === 'Documents' && !String(log.action || '').toLowerCase().includes('export') && !String(log.action || '').toLowerCase().includes('rate')) return false;
      if (categoryTab === 'Segments' && !String(log.action || '').toLowerCase().includes('segment')) return false;

      if (partnerFilter !== 'All Partners' && log.partnerName !== partnerFilter) return false;
      if (actionFilter !== 'All Actions' && log.category !== actionFilter) return false;
      if (statusFilter === 'Flagged' && log.status !== 'Flagged') return false;
      if (statusFilter === 'Success' && log.status !== 'Success') return false;

      if (q && !`${log.partnerId} ${log.partnerName} ${log.action} ${log.details} ${log.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [partnerLogs, categoryTab, partnerFilter, actionFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleLogs = filteredLogs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const trendBars = useMemo(() => {
    const full = [
      { label: 'Oct 1', ops: 32, seg: 14 },
      { label: 'Oct 4', ops: 36, seg: 18 },
      { label: 'Oct 8', ops: 39, seg: 16 },
      { label: 'Oct 11', ops: 34, seg: 15 },
      { label: 'Oct 15', ops: 42, seg: 20 },
      { label: 'Oct 18', ops: 38, seg: 17 },
      { label: 'Oct 22', ops: 45, seg: 22 },
      { label: 'Oct 25', ops: 40, seg: 18 },
      { label: 'Oct 28', ops: 43, seg: 21 },
      { label: 'Oct 31', ops: 48, seg: 24 },
    ];
    return trendPeriod === 'Last 7 Days' ? full.slice(-5) : full;
  }, [trendPeriod]);

  const PLOT_H = 88;
  const MAX_BAR_SUM = Math.max(1, ...trendBars.map((b) => (showOpsSeries ? b.ops : 0) + (showSegSeries ? b.seg : 0)));

  const topPartnersLeader = useMemo(
    () => [...partners].sort((a, b) => Number(b.totalShipments || 0) - Number(a.totalShipments || 0)).slice(0, 3),
    [partners]
  );

  const flaggedCount = useMemo(
    () => (partnerLogs || []).filter((l) => l.status === 'Flagged').length,
    [partnerLogs]
  );

  const segmentEventCount = useMemo(
    () => (partnerLogs || []).filter((l) => String(l.action || '').toLowerCase().includes('segment')).length,
    [partnerLogs]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-prt-act-split {
          display: grid;
          grid-template-columns: minmax(0, 2.08fr) minmax(280px, 0.92fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-prt-act-scroll {
          height: 366px;
          overflow-y: auto;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-prt-act-scroll::-webkit-scrollbar { display: none; }
        @media (max-width: 1180px) {
          .kpl-prt-act-split { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* ROW 1: 4 ORANGE KPI CARDS */}
      <section className="kpl-admin-kpi-grid" aria-label="Performance Analytics KPIs">
        {[
          { id: 'total', label: 'Audited Partner Events', val: `${4820 + (partnerLogs?.length || 0)}`, sub: 'vs last 30 days', Icon: Activity },
          { id: 'sla', label: 'Network Mean SLA', val: '96.4%', sub: '+1.2% QoQ SLA lift', Icon: Award },
          { id: 'docs', label: 'Rate & Tariff Syncs', val: '1,248', sub: 'Automated verifications', Icon: FileText },
          { id: 'flags', label: 'SLA & Risk Flags', val: `${flaggedCount}`, sub: 'Compliance queue', Icon: AlertTriangle },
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
                setSelectedKpi((prev) => (prev === card.id ? null : card.id));
                if (card.id === 'flags') {
                  setStatusFilter((prev) => (prev === 'Flagged' ? 'All Status' : 'Flagged'));
                } else {
                  setStatusFilter('All Status');
                }
                setPage(1);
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
                      animate={{ x: '160%', opacity: [0, 0.7, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55 }}
                      style={{ position: 'absolute', inset: 0, width: '65%', background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)' }}
                    />
                  )}
                </AnimatePresence>
                <IconComp size={20} color="#FFFFFF" strokeWidth={2.3} style={{ position: 'relative', zIndex: 1 }} />
              </span>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>{card.label}</div>
                <div style={{ fontSize: '21px', fontWeight: '800', color: '#0F172A', lineHeight: 1.15, marginTop: '2px' }}>{card.val}</div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#94A3B8', marginTop: '2px' }}>{card.sub}</div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* ROW 2: FILTER STRIP */}
      <div className="kpl-admin-card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', overflow: 'visible' }}>
        <button
          ref={dateAnchorRef}
          type="button"
          onClick={() => {
            setDateAnchorRect(dateAnchorRef.current?.getBoundingClientRect() || null);
            setDatePopoverOpen((p) => !p);
          }}
          style={{
            height: '36px',
            padding: '0 12px',
            borderRadius: '9px',
            border: '1px solid #E2E8F0',
            background: '#FFFFFF',
            color: '#0F172A',
            fontSize: '12.5px',
            fontWeight: '700',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            cursor: 'pointer',
          }}
        >
          <Calendar size={14} color="#EA580C" />
          {formatShortDate(dateRange.start)} – {formatShortDate(dateRange.end)}
        </button>

        {datePopoverOpen && (
          <CustomDateRangePopover
            anchorRect={dateAnchorRect}
            initialRange={dateRange}
            defaultRange={DEFAULT_RANGE}
            onApply={(range) => {
              setDateRange(range);
              setDatePopoverOpen(false);
              onNotify?.(`Analytics range set to ${formatShortDate(range.start)} – ${formatShortDate(range.end)}.`);
            }}
            onClose={() => setDatePopoverOpen(false)}
          />
        )}

        <CustomerDropdown
          id="prt-act-partner"
          triggerAriaLabel="Filter analytics by Partner"
          listboxAriaLabel="Partner options"
          value={partnerFilter}
          options={['All Partners', ...Array.from(new Set(partners.map((p) => p.name))).slice(0, 8)]}
          isOpen={openMenu === 'partner'}
          onToggle={() => setOpenMenu((p) => (p === 'partner' ? null : 'partner'))}
          onSelect={(v) => {
            setPartnerFilter(v);
            setPage(1);
            setOpenMenu(null);
          }}
          minWidth="160px"
          portalMenu
        />

        <CustomerDropdown
          id="prt-act-cat"
          triggerAriaLabel="Filter analytics by Action Category"
          listboxAriaLabel="Category options"
          value={actionFilter}
          options={['All Actions', 'Operations', 'Partner Profile', 'Rate & Tariff', 'SLA & Status', 'Segments']}
          isOpen={openMenu === 'action'}
          onToggle={() => setOpenMenu((p) => (p === 'action' ? null : 'action'))}
          onSelect={(v) => {
            setActionFilter(v);
            setPage(1);
            setOpenMenu(null);
          }}
          minWidth="148px"
          portalMenu
        />

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setPartnerFilter('All Partners');
              setActionFilter('All Actions');
              setStatusFilter('All Status');
              setCategoryTab('All Events');
              setSearchQuery('');
              setSelectedKpi(null);
              setPage(1);
            }}
            style={{
              height: '36px',
              padding: '0 12px',
              borderRadius: '9px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              color: '#334155',
              fontSize: '12px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={13} />
            Reset
          </button>

          <button
            type="button"
            onClick={() => {
              downloadCsvFile(
                'kpl-partner-performance-logs.csv',
                ['Timestamp', 'Partner ID', 'Partner Name', 'Category', 'Event', 'Status'],
                filteredLogs.map((l) => [l.timestamp, l.partnerId, l.partnerName, l.category, l.action, l.status])
              );
              onNotify?.(`Exported ${filteredLogs.length} partner analytics events.`);
            }}
            style={{
              height: '36px',
              padding: '0 14px',
              borderRadius: '9px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <Download size={13.5} />
            Export Logs
          </button>
        </div>
      </div>

      {/* ROW 3: ACTIVITY AUDIT TABLE (LEFT) + TREND & TOP PARTNERS (RIGHT) */}
      <div className="kpl-prt-act-split">
        <section className="kpl-admin-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* INLINE HEADER + SEGMENT CHIP + INLINE SEARCH */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={14} color="#EA580C" />
              </span>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Partner Activity & SLA Audit Log
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCategoryTab((prev) => (prev === 'Segments' ? 'All Events' : 'Segments'));
                  setPage(1);
                }}
                style={{
                  padding: '3px 9px',
                  borderRadius: '9999px',
                  border: '1px solid #FED7AA',
                  background: categoryTab === 'Segments' ? '#EA580C' : '#FFF7ED',
                  color: categoryTab === 'Segments' ? '#FFFFFF' : '#C2410C',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Segment Events ({segmentEventCount})
              </button>
            </div>

            <div style={{ position: 'relative' }}>
              <Search size={13.5} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="kpl-prt-act-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search partner, ID, SLA..."
                style={{
                  height: '34px',
                  width: '215px',
                  padding: '0 10px 0 30px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
            </div>
          </div>

          {/* SINGLE-ROW CATEGORY PILLS */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
            {['All Events', 'Operations', 'SLA & Status', 'Documents', 'Segments'].map((tab) => {
              const active = categoryTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setCategoryTab(tab);
                    setPage(1);
                  }}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '9999px',
                    border: active ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                    background: active ? '#FFF7ED' : '#FFFFFF',
                    color: active ? '#EA580C' : '#475569',
                    fontSize: '11.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* INVISIBLE-SCROLL LOG TABLE */}
          <div style={{ border: '1px solid #EEF2F7', borderRadius: '12px', overflow: 'hidden' }}>
            <div className="kpl-prt-act-scroll">
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '680px' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#F8FAFC', zIndex: 2 }}>
                  <tr style={{ borderBottom: '1px solid #EEF2F7' }}>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Timestamp</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Target ID</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Partner</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Category</th>
                    <th style={{ padding: '10px 10px', textAlign: 'left', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Activity Summary</th>
                    <th style={{ padding: '10px 10px', textAlign: 'right', fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '40px 16px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                        No partner audit logs match current filters.
                      </td>
                    </tr>
                  ) : (
                    visibleLogs.map((log) => (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedEvent(log)}
                        style={{ borderBottom: '1px solid #F1F5F9', cursor: 'pointer', background: '#FFFFFF' }}
                      >
                        <td style={{ padding: '10px', fontSize: '11.5px', color: '#64748B', whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                        <td style={{ padding: '10px', fontSize: '12px', fontWeight: '800', color: '#2563EB', whiteSpace: 'nowrap' }}>{log.partnerId}</td>
                        <td style={{ padding: '10px', fontSize: '12px', fontWeight: '700', color: '#0F172A', whiteSpace: 'nowrap' }}>{log.partnerName}</td>
                        <td style={{ padding: '10px', fontSize: '11.5px', fontWeight: '600', color: '#475569', whiteSpace: 'nowrap' }}>{log.category}</td>
                        <td style={{ padding: '10px', fontSize: '12px', color: '#334155', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {log.action}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              padding: '2px 9px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: '700',
                              background:
                                log.status === 'Flagged' ? '#FEF2F2' : log.status === 'Success' ? '#ECFDF5' : '#EFF6FF',
                              color:
                                log.status === 'Flagged' ? '#DC2626' : log.status === 'Success' ? '#15803D' : '#2563EB',
                            }}
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
            <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>
              Showing {visibleLogs.length} of {filteredLogs.length} partner events
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '7px',
                    border: safePage === p ? 'none' : '1px solid #E2E8F0',
                    background: safePage === p ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : '#FFFFFF',
                    color: safePage === p ? '#FFFFFF' : '#334155',
                    fontSize: '11.5px',
                    fontWeight: '800',
                    cursor: 'pointer',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT STACK: ACTIVITY TREND + TOP PARTNERS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* CARD 1: BOUNDED ACTIVITY TREND STACKED BARS */}
          <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>Activity Trend</h3>
              <CustomerDropdown
                id="prt-act-trend-period"
                triggerAriaLabel="Activity Trend timeframe"
                listboxAriaLabel="Timeframe options"
                value={trendPeriod}
                options={['This Month', 'Last 7 Days']}
                isOpen={openMenu === 'trend'}
                onToggle={() => setOpenMenu((p) => (p === 'trend' ? null : 'trend'))}
                onSelect={(v) => {
                  setTrendPeriod(v);
                  setOpenMenu(null);
                }}
                minWidth="104px"
                portalMenu
                compact
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '122px', paddingTop: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: `${PLOT_H}px`, fontSize: '10px', fontWeight: '700', color: '#94A3B8', paddingBottom: '2px' }}>
                <span>6k</span>
                <span>4k</span>
                <span>2k</span>
                <span>0k</span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ position: 'relative', height: `${PLOT_H}px`, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '7px', borderBottom: '1px solid #E2E8F0' }}>
                  {trendBars.map((bar, idx) => {
                    const opsH = showOpsSeries ? Math.round((bar.ops / MAX_BAR_SUM) * PLOT_H) : 0;
                    const segH = showSegSeries ? Math.round((bar.seg / MAX_BAR_SUM) * PLOT_H) : 0;
                    const active = pinnedBarIdx === idx || hoveredBarIdx === idx;
                    return (
                      <div
                        key={bar.label}
                        onMouseEnter={() => setHoveredBarIdx(idx)}
                        onMouseLeave={() => setHoveredBarIdx(null)}
                        onClick={() => setPinnedBarIdx((p) => (p === idx ? null : idx))}
                        style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', position: 'relative', cursor: 'pointer' }}
                      >
                        {active && (
                          <div style={{ position: 'absolute', bottom: `${opsH + segH + 5}px`, padding: '2px 6px', borderRadius: '5px', background: '#0F172A', color: '#FFFFFF', fontSize: '9.5px', fontWeight: '700', whiteSpace: 'nowrap', zIndex: 4 }}>
                            {bar.ops + bar.seg}0
                          </div>
                        )}
                        {segH > 0 && (
                          <div style={{ width: '100%', maxWidth: '16px', height: `${segH}px`, background: '#3B82F6', borderRadius: '4px 4px 0 0' }} />
                        )}
                        {opsH > 0 && (
                          <div style={{ width: '100%', maxWidth: '16px', height: `${opsH}px`, background: '#EA580C', borderRadius: segH > 0 ? '0 0 2px 2px' : '4px 4px 2px 2px' }} />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  {[trendBars[0]?.label, trendBars[Math.floor(trendBars.length / 2)]?.label, trendBars[trendBars.length - 1]?.label].map((lbl, i) => (
                    <span key={`${lbl}-${i}`} style={{ fontSize: '10px', fontWeight: '700', color: '#64748B' }}>{lbl}</span>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid #F1F5F9', paddingTop: '8px' }}>
              <button type="button" onClick={() => setShowOpsSeries((p) => !p)} style={{ border: 'none', background: 'transparent', fontSize: '11px', fontWeight: '700', color: showOpsSeries ? '#334155' : '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EA580C' }} /> Operations
              </button>
              <button type="button" onClick={() => setShowSegSeries((p) => !p)} style={{ border: 'none', background: 'transparent', fontSize: '11px', fontWeight: '700', color: showSegSeries ? '#334155' : '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} /> SLA & Tiers
              </button>
            </div>
          </article>

          {/* CARD 2: TOP PARTNERS BY ACTIVITY */}
          <article className="kpl-admin-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                Top Partners by Activity
              </h3>
              <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '2px', borderRadius: '8px' }}>
                {['Partners', 'Segments'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLeaderMode(m)}
                    style={{
                      border: 'none',
                      borderRadius: '6px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: '700',
                      background: leaderMode === m ? '#FFFFFF' : 'transparent',
                      color: leaderMode === m ? '#EA580C' : '#64748B',
                      cursor: 'pointer',
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {leaderMode === 'Partners'
                ? topPartnersLeader.map((p) => (
                    <div key={p.id} style={{ padding: '8px 10px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #EEF2F7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{p.totalShipments} dispatches · {p.performanceScore}% SLA</div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Inspect ${p.name}`}
                        onClick={() => onInspectPartnerById?.(p.partnerId)}
                        style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                      >
                        <Eye size={13} />
                      </button>
                    </div>
                  ))
                : PARTNER_TYPES.slice(0, 3).map((tp) => {
                    const cnt = partners.filter((p) => p.type === tp).length;
                    return (
                      <div key={tp} style={{ padding: '8px 10px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #EEF2F7', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>{tp}</span>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: '#EA580C' }}>{cnt} active</span>
                      </div>
                    );
                  })}
            </div>

            <button
              type="button"
              onClick={() => {
                setStatusFilter((prev) => (prev === 'Flagged' ? 'All Status' : 'Flagged'));
                setPage(1);
              }}
              style={{
                marginTop: 'auto',
                padding: '9px 12px',
                borderRadius: '10px',
                border: statusFilter === 'Flagged' ? '1.5px solid #DC2626' : '1px solid #BBF7D0',
                background: statusFilter === 'Flagged' ? '#FEF2F2' : '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '11.5px', fontWeight: '700', color: statusFilter === 'Flagged' ? '#DC2626' : '#15803D' }}>
                <ShieldCheck size={14} />
                {statusFilter === 'Flagged' ? 'Showing Flagged Alerts (Click Clear)' : 'SLA Audit & Compliance Monitored'}
              </span>
              <span style={{ padding: '1px 7px', borderRadius: '9999px', background: '#FFFFFF', fontSize: '10.5px', fontWeight: '800', color: '#DC2626' }}>
                {flaggedCount} Flags
              </span>
            </button>
          </article>
        </div>
      </div>

      {/* EVENT AUDIT DETAIL MODAL */}
      {selectedEvent &&
        createPortal(
          <div role="dialog" aria-modal="true" onClick={() => setSelectedEvent(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.52)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '480px', background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(15,23,42,0.25)' }}>
              <div style={{ background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', padding: '14px 18px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14.5px', fontWeight: '800' }}>{selectedEvent.eventId} — Partner Event Detail</span>
                <button type="button" onClick={() => setSelectedEvent(null)} style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', borderRadius: '7px', width: '28px', height: '28px', cursor: 'pointer' }}>×</button>
              </div>
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', color: '#334155' }}>
                <div><strong>Partner:</strong> {selectedEvent.partnerName} ({selectedEvent.partnerId})</div>
                <div><strong>Category:</strong> {selectedEvent.category}</div>
                <div><strong>Summary:</strong> {selectedEvent.action}</div>
                <div style={{ padding: '10px', borderRadius: '9px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>{selectedEvent.details}</div>
                <div><strong>Actor:</strong> {selectedEvent.actor} · {selectedEvent.timestamp}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                  {selectedEvent.status === 'Flagged' && (
                    <button
                      type="button"
                      onClick={() => {
                        onResolveLogFlag?.(selectedEvent.id);
                        setSelectedEvent(null);
                      }}
                      style={{ padding: '8px 14px', borderRadius: '9px', border: 'none', background: '#16A34A', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Mark SLA Resolved
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const pid = selectedEvent.partnerId;
                      setSelectedEvent(null);
                      onInspectPartnerById?.(pid);
                    }}
                    style={{ padding: '8px 16px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Inspect Partner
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
