import React, { useState, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Building2,
  Mail,
  Phone,
  MapPin,
  Star,
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Search,
  RotateCcw,
  Plus,
  X,
  Pencil,
  Trash2,
  ShieldCheck,
  Activity,
  Award,
  Copy,
  UserPlus,
  Eye,
  History,
  DollarSign,
  CreditCard,
  Briefcase,
  Printer,
  Download,
  Globe,
  Link2,
  Info,
  Anchor,
  FileCheck2,
  Zap,
  RefreshCw,
  BarChart3,
  PieChart,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Store,
  Settings,
  Trophy,
  Filter,
  Calendar,
  Ship,
  FileText,
  TrendingUp,
} from 'lucide-react';
import {
  CUSTOMER_TYPE_STYLES,
  CUSTOMER_STATUS_STYLES,
  CUSTOMER_REGIONS,
  CUSTOMER_TYPES,
  CUSTOMER_DIRECTORY_SEED,
  CUSTOMER_ACTIVITY_SEED,
  formatCurrencyUsd,
} from './customerData';
import { CustomDateRangePopover, formatShortDate } from './AdminDateRangePicker';

const SEGMENT_ICON_CONFIG = {
  Corporate: { gradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)', shadow: 'rgba(37, 99, 235, 0.24)', accent: '#2563EB', softBg: '#EFF6FF', softBorder: '#BFDBFE' },
  SME: { gradient: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)', shadow: 'rgba(234, 88, 12, 0.24)', accent: '#EA580C', softBg: '#FFF7ED', softBorder: '#FED7AA' },
  Individual: { gradient: 'linear-gradient(135deg, #FB7185 0%, #DC2626 100%)', shadow: 'rgba(220, 38, 38, 0.24)', accent: '#DC2626', softBg: '#FEF2F2', softBorder: '#FECACA' },
  Premium: { gradient: 'linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)', shadow: 'rgba(124, 58, 237, 0.24)', accent: '#7C3AED', softBg: '#F5F3FF', softBorder: '#DDD6FE' },
};

export const ADD_DIAL_CODES = ['+91', '+1', '+44', '+65', '+971', '+31', '+49', '+61', '+86', '+46', '+81', '+82'];

export const DIAL_PHONE_RULES = {
  '+91': { min: 10, max: 10, label: '10 digits (starts 6–9)' },
  '+1': { min: 10, max: 10, label: '10 digits' },
  '+65': { min: 8, max: 8, label: '8 digits' },
  '+971': { min: 9, max: 9, label: '9 digits' },
  '+44': { min: 10, max: 10, label: '10 digits' },
  '+31': { min: 9, max: 9, label: '9 digits' },
  '+49': { min: 10, max: 11, label: '10–11 digits' },
  '+61': { min: 9, max: 9, label: '9 digits' },
  '+86': { min: 11, max: 11, label: '11 digits' },
  '+46': { min: 7, max: 11, label: '7–11 digits' },
  '+81': { min: 9, max: 10, label: '9–10 digits' },
  '+82': { min: 9, max: 11, label: '9–11 digits' },
};

const JUNK_SINGLE_TOKENS = new Set([
  'test', 'testing', 'asdf', 'asdfgh', 'qwerty', 'qwert', 'zxcv', 'zxcvb',
  'xxxx', 'abcd', 'abcde', 'dummy', 'sample', 'none', 'null', 'na', 'fake', 'random', 'temp',
  'company', 'customer', 'website', 'domain', 'yourdomain', 'mybusiness', 'placeholder',
  'df', 'dfdf', 'gfg', 'gghgh', 'fgfgfg', 'asdfg', 'hjkl',
]);

const ALLOWED_SHORT_ABBR = new Set([
  'st', 'rd', 'dr', 'ln', 'fl', 'no', 'to', 'by', 'at', 'of', 'on', 'in', 'or', 'and',
  'us', 'usa', 'uk', 'uae', 'eu', 'de', 'fr', 'nl', 'sg', 'ae', 'au', 'ca', 'jp', 'cn', 'kr', 'my', 'th', 'id', 'se',
  'co', 'ltd', 'pvt', 'llc', 'inc', 'gmbh', 'kpl', 'exim', 'medtech',
  'nyc', 'lax', 'bom', 'rtm', 'dxb', 'lon', 'sin', 'sfo',
  'fcl', 'lcl', 'ais', 'vip', 'kyb', 'kyc', 'gst', 'vat', 'pin', 'zip', 'teu', 'hq', 'gp', 'ft',
  'etd', 'eta', 'usd', 'inr', 'eur', 'gbp', 'sgd', 'aed', 'b2b', '3pl', 'cfs', 'icd', 'sla', 'ops', 'pm', 'am',
  'mg', 'hsr', 'rk', 'n', 's', 'e', 'w', 'ne', 'nw', 'sw',
]);

const JUNK_HOSTS = new Set([
  'test.com', 'example.com', 'asdf.com', 'fake.com', 'dummy.com', 'abc.com', 'demo.com', 'localhost.com', 'site.com',
  'company.com', 'website.com', 'domain.com', 'sample.com',
]);

const VALID_SINGLE_TLDS = new Set([
  'com', 'org', 'net', 'edu', 'gov', 'io', 'ai', 'app', 'dev', 'biz', 'info', 'in',
  'us', 'uk', 'de', 'fr', 'nl', 'sg', 'ae', 'au', 'ca', 'se', 'jp', 'cn', 'kr', 'eu',
  'ch', 'it', 'es', 'br', 'mx', 'za', 'nz', 'be', 'dk', 'no', 'fi', 'at', 'hk', 'tw',
  'my', 'id', 'th', 'vn', 'ph', 'sa', 'qa', 'kw', 'om', 'pl', 'tr', 'il', 'online',
  'store', 'tech', 'cloud', 'group', 'global', 'trade', 'logistics', 'cargo', 'shipping', 'me',
]);

const VALID_COMPOUND_TLDS = new Set([
  'co.uk', 'co.in', 'co.jp', 'co.kr', 'co.za', 'co.nz', 'co.id', 'co.il',
  'com.au', 'com.sg', 'com.cn', 'com.br', 'com.mx', 'com.ae', 'com.hk', 'com.tw', 'com.tr', 'com.co',
  'org.uk', 'gov.uk', 'ac.in',
]);

const TYPO_TLD_HINTS = {
  co: 'Incomplete extension ".co" — did you mean .com (or .co.in / .co.uk)?',
  cm: 'Invalid extension ".cm" — did you mean .com?',
  con: 'Invalid extension ".con" — did you mean .com?',
  cmo: 'Invalid extension ".cmo" — did you mean .com?',
  ocm: 'Invalid extension ".ocm" — did you mean .com?',
  comm: 'Invalid extension ".comm" — did you mean .com?',
  om: 'Invalid extension ".om" — did you mean .com?',
  vom: 'Invalid extension ".vom" — did you mean .com?',
  ogr: 'Invalid extension ".ogr" — did you mean .org?',
  ogn: 'Invalid extension ".ogn" — did you mean .org?',
  nte: 'Invalid extension ".nte" — did you mean .net?',
};

const WEBMAIL_ALLOWED_DOMAINS = {
  gmail: ['gmail.com'],
  googlemail: ['googlemail.com'],
  yahoo: ['yahoo.com', 'yahoo.in', 'yahoo.co.in', 'yahoo.co.uk'],
  ymail: ['ymail.com'],
  outlook: ['outlook.com', 'outlook.in'],
  hotmail: ['hotmail.com', 'hotmail.co.uk', 'hotmail.in'],
  live: ['live.com', 'live.in'],
  icloud: ['icloud.com'],
  proton: ['proton.me'],
  protonmail: ['protonmail.com'],
  rediffmail: ['rediffmail.com'],
};

const WEBMAIL_TYPO_MAP = {
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhaoo.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotnail.com': 'hotmail.com',
  'hotmaill.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outloo.com': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
};

export function isRandomOrRepetitiveText(str) {
  const s = String(str || '').trim().toLowerCase();
  if (!s) return true;
  const compact = s.replace(/\s+/g, '');
  if (/^(.)\1{2,}$/.test(compact)) return true;
  const rawTokens = s.split(/\s+/).filter(Boolean);
  const alphaTokens = rawTokens
    .map((w) => w.replace(/^[^a-z]+|[^a-z]+$/g, ''))
    .filter((w) => /^[a-z]+$/.test(w) && w.length >= 2);

  if (alphaTokens.length === 1 && JUNK_SINGLE_TOKENS.has(alphaTokens[0])) return true;
  if (alphaTokens.length > 0 && alphaTokens.every((w) => JUNK_SINGLE_TOKENS.has(w))) return true;

  for (const w of alphaTokens) {
    if (ALLOWED_SHORT_ABBR.has(w)) continue;
    if (/(.{1,3})\1{2,}/.test(w)) return true;
    if (/(.)\1{3,}/.test(w)) return true;
    if (w.length >= 3 && !/[aeiouy]/.test(w)) return true;
  }

  if (
    alphaTokens.length >= 2 &&
    alphaTokens.every((w) => !ALLOWED_SHORT_ABBR.has(w) && !/[aeiouy]/.test(w))
  ) {
    return true;
  }
  return false;
}

function validateDomainStructure(rawDomain, { forEmail = false } = {}) {
  const host = String(rawDomain || '').trim().toLowerCase().replace(/^www\./, '');
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,12}$/.test(host)) {
    return forEmail ? 'Enter a valid email domain (e.g. company.com).' : 'Enter a valid website domain (e.g. https://zenith.com).';
  }
  const parts = host.split('.');
  const stem = parts[0];
  const last1 = parts[parts.length - 1];
  const last2 = parts.length >= 3 ? `${parts[parts.length - 2]}.${last1}` : '';

  if (WEBMAIL_TYPO_MAP[host]) {
    return `Did you mean ${WEBMAIL_TYPO_MAP[host]}? Fix typo in "${host}".`;
  }
  if (WEBMAIL_ALLOWED_DOMAINS[stem] && !WEBMAIL_ALLOWED_DOMAINS[stem].includes(host)) {
    return `Use official domain ${WEBMAIL_ALLOWED_DOMAINS[stem][0]} — fix "${host}".`;
  }
  if (TYPO_TLD_HINTS[last1] && !VALID_COMPOUND_TLDS.has(last2)) {
    return TYPO_TLD_HINTS[last1];
  }
  if (!VALID_COMPOUND_TLDS.has(last2) && !VALID_SINGLE_TLDS.has(last1)) {
    return 'Enter a recognized domain extension (e.g. .com, .in, .co.uk, .io).';
  }
  if (stem.length < 2 || JUNK_SINGLE_TOKENS.has(stem) || JUNK_HOSTS.has(host) || /^\d+$/.test(stem)) {
    return forEmail
      ? 'Enter an active business or personal email domain.'
      : 'Enter an active company domain (not a generic placeholder).';
  }
  return '';
}

export function validateCustomerName(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Customer name is required.';
  if (trimmed.length < 2) return 'Enter at least 2 characters.';
  if (!/^[A-Za-z0-9\s.&',()-]+$/.test(trimmed)) return 'Use valid letters and punctuation only.';
  if ((trimmed.match(/[A-Za-z]/g) || []).length < 2 || /(.)\1{3,}/i.test(trimmed) || isRandomOrRepetitiveText(trimmed)) {
    return 'Enter a genuine customer or company name.';
  }
  return '';
}

export function validateBusinessEmail(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (/\s/.test(trimmed) || trimmed.includes('..')) return 'Email cannot contain spaces or consecutive dots.';
  const re = /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,12})+$/;
  if (!re.test(trimmed)) return 'Enter a valid email address (e.g. name@gmail.com).';
  const [local, domain] = trimmed.toLowerCase().split('@');
  if (local.length < 2 || /^\d+$/.test(local) || /^(.)\1{3,}$/.test(local) || JUNK_SINGLE_TOKENS.has(local)) {
    return 'Enter a valid email username prefix.';
  }
  return validateDomainStructure(domain, { forEmail: true });
}

export function splitPhoneIntoDialAndDigits(rawPhone) {
  const text = String(rawPhone || '').trim();
  const sortedCodes = [...ADD_DIAL_CODES].sort((a, b) => b.length - a.length);
  const matched = sortedCodes.find((code) => text.startsWith(code));
  const dial = matched || '+91';
  const remainder = matched ? text.slice(matched.length) : text;
  const max = DIAL_PHONE_RULES[dial]?.max ?? 12;
  const digits = remainder.replace(/\D/g, '').slice(0, max);
  return { dial, digits };
}

export function validatePhoneWithDialCode(val, dialCode) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Phone number is required.';
  if (/[A-Za-z]/.test(trimmed) || /[^\d\s()+-]/.test(trimmed)) return 'Phone number must contain valid digits only.';
  const digits = trimmed.replace(/\D/g, '');
  if (/^(\d)\1+$/.test(digits)) return 'Phone number cannot be all identical digits.';
  if (
    digits.length >= 6 &&
    ('01234567890123456789'.includes(digits) || '98765432109876543210'.includes(digits))
  ) {
    return 'Enter a valid real phone number, not sequential digits.';
  }
  if (dialCode === '+91') {
    if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit Indian number starting with 6–9.';
    return '';
  }
  if (dialCode === '+1') {
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return 'Enter a valid 10-digit North America phone number.';
    return '';
  }
  const rule = DIAL_PHONE_RULES[dialCode] || { min: 7, max: 13 };
  if (digits.length < rule.min || digits.length > rule.max) {
    return rule.min === rule.max
      ? `Enter a valid ${rule.min}-digit number for ${dialCode}.`
      : `Enter a valid ${rule.min}–${rule.max} digit number for ${dialCode}.`;
  }
  return '';
}

export function validateCountryRegion(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Country / Region is required.';
  if (trimmed.length < 3 || !/^[A-Za-z\s.&()-]+$/.test(trimmed) || isRandomOrRepetitiveText(trimmed)) {
    return 'Enter a valid country or trade region.';
  }
  return '';
}

export function validateGstTaxId(val, countryVal) {
  const clean = String(val || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!clean) return 'GST / Tax ID is required.';
  if (!/^[A-Z0-9-]+$/.test(clean) || /^(.)\1+$/.test(clean.replace(/-/g, '')) || isRandomOrRepetitiveText(clean)) {
    return 'Use valid uppercase letters, digits, or hyphens only.';
  }
  if (String(countryVal || '').trim().toLowerCase() === 'india') {
    if (!(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(clean) || /^[A-Z]{5}\d{4}[A-Z]$/.test(clean))) {
      return 'Enter valid 15-char GSTIN or 10-char PAN (e.g. 27AABCU9603R1ZM).';
    }
    return '';
  }
  const lettersCount = (clean.match(/[A-Z]/g) || []).length;
  const digitsCount = (clean.match(/\d/g) || []).length;
  if (clean.length < 6 || clean.length > 20 || lettersCount < 2 || digitsCount < 3) {
    return 'Enter valid Tax / VAT ID with letters & digits (e.g. GST-SG-9941).';
  }
  return '';
}

export function validateWebsiteUrl(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return '';
  if (/\s/.test(trimmed)) return 'Website URL cannot contain spaces.';
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    return validateDomainStructure(parsed.hostname, { forEmail: false });
  } catch {
    return 'Enter a valid website URL (e.g. https://zenithlogistics.com).';
  }
}

export function validatePlaceText(val, label, minLen = 2) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < minLen || !/^[A-Za-z][A-Za-z\s.&'-]*$/.test(trimmed) || isRandomOrRepetitiveText(trimmed)) {
    return `Enter a valid ${label.toLowerCase()}.`;
  }
  return '';
}

export function validateCityCountryLocation(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'City & Country is required.';
  if (
    trimmed.length < 3 ||
    !/^[A-Za-z0-9\s.,'()-]+$/.test(trimmed) ||
    (trimmed.match(/[A-Za-z]/g) || []).length < 3 ||
    isRandomOrRepetitiveText(trimmed)
  ) {
    return 'Enter valid city and country (e.g. Anantapur, India).';
  }
  return '';
}

export function validateTradeNotes(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Trade notes are required.';
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (
    trimmed.length < 8 ||
    words.length < 2 ||
    (trimmed.match(/[A-Za-z]/g) || []).length < 5 ||
    isRandomOrRepetitiveText(trimmed)
  ) {
    return 'Enter meaningful shipping or clearance notes (min 2 real words).';
  }
  return '';
}

export function validateIndustryText(val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return 'Industry vertical is required.';
  if (
    trimmed.length < 3 ||
    !/^[A-Za-z0-9][A-Za-z0-9\s.&',()/-]*$/.test(trimmed) ||
    (trimmed.match(/[A-Za-z]/g) || []).length < 3 ||
    isRandomOrRepetitiveText(trimmed)
  ) {
    return 'Enter a valid industry sector (e.g. Manufacturing, Agro Export).';
  }
  return '';
}

export function validatePostalZip(val, countryVal) {
  const clean = String(val || '').trim().toUpperCase();
  if (!clean) return 'Postal / ZIP code is required.';
  if (/^(\w)\1+$/.test(clean) || '123456789'.includes(clean)) return 'Enter a real Postal / ZIP code.';
  const cLower = String(countryVal || '').trim().toLowerCase();
  if (cLower === 'india') {
    if (!/^[1-9]\d{5}$/.test(clean)) return 'Enter valid 6-digit Indian PIN code (e.g. 400001).';
    return '';
  }
  if (cLower === 'singapore') {
    if (!/^\d{6}$/.test(clean)) return 'Enter valid 6-digit Singapore postal code (e.g. 018981).';
    return '';
  }
  if (cLower === 'united states') {
    if (!/^\d{5}(?:-\d{4})?$/.test(clean)) return 'Enter valid 5-digit US ZIP code (e.g. 10004).';
    return '';
  }
  if (!/^[A-Z0-9\s-]{4,10}$/.test(clean) || (clean.match(/\d/g) || []).length < 3) {
    return 'Enter valid 4–10 char Postal / ZIP code.';
  }
  return '';
}

function validateCreditLimitUsd(val, type) {
  const rawCredit = String(val || '').trim().replace(/,/g, '');
  if (!rawCredit) return '';
  const creditNum = Number(rawCredit);
  const maxCreditForType = type === 'Individual' ? 250000 : type === 'SME' ? 2000000 : 10000000;
  if (/[A-Za-z]/.test(rawCredit) || !Number.isFinite(creditNum)) {
    return 'Enter numeric USD credit limit.';
  }
  if (creditNum < 10000 || creditNum > maxCreditForType) {
    return `${type || 'Corporate'} accounts support credit lines between $10,000 and ${formatCurrencyUsd(maxCreditForType)}.`;
  }
  return '';
}

/**
 * Reusable accessible custom dropdown (no native <select>) for Customer filters & forms.
 */
export const CustomerDropdown = ({
  id,
  label,
  triggerAriaLabel,
  listboxAriaLabel,
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
  leadingIcon: LeadingIcon,
  width = 'auto',
  minWidth = '136px',
  openUpward = false,
  portalMenu = false,
  alignRight = false,
  compact = false,
  capsule = false,
  allowOther = false,
  placeholder = '',
  required = false,
  hasError = false,
  isValid = false,
  onManualEnter,
  onManualChange,
  onManualBlur,
  otherOptionLabel = 'Other (Enter manually)',
  otherPlaceholder = 'Enter custom value...',
}) => {
  const [manualMode, setManualMode] = useState(false);
  const [portalRect, setPortalRect] = useState(null);
  const rootRef = useRef(null);
  const manualInputRef = useRef(null);
  const optionValues = options.map((opt) => (typeof opt === 'string' ? opt : opt.value));
  const isPreset = optionValues.includes(value);
  const showManualInput = allowOther && (manualMode || (Boolean(value) && !isPreset));
  const active = Boolean(value) && optionValues[0] && value !== optionValues[0];
  const isFilterActive = (compact || capsule) && active;

  useEffect(() => {
    if (isPreset && manualMode && value !== '') {
      setManualMode(false);
    }
  }, [value, isPreset, manualMode]);

  useEffect(() => {
    if (showManualInput && manualMode) {
      const raf = requestAnimationFrame(() => manualInputRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [showManualInput, manualMode]);

  useLayoutEffect(() => {
    if (!portalMenu || !isOpen) {
      setPortalRect(null);
      return undefined;
    }
    const updatePos = () => {
      if (!rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const menuW = Math.max(rect.width, compact ? 158 : 176);
      const rawLeft = alignRight ? rect.right - menuW : rect.left;
      const clampedLeft = Math.max(12, Math.min(rawLeft, window.innerWidth - menuW - 12));
      const estH = Math.min(220, Math.max(92, options.length * 36 + (allowOther ? 42 : 14)));
      const spaceBelow = window.innerHeight - rect.bottom - 14;
      const openAbove = openUpward || spaceBelow < estH;
      setPortalRect({
        top: openAbove ? Math.max(12, rect.top - estH - 6) : rect.bottom + 6,
        left: clampedLeft,
        width: menuW,
        maxHeight: openAbove
          ? Math.min(220, Math.max(110, rect.top - 18))
          : Math.min(220, Math.max(110, spaceBelow)),
      });
    };
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [portalMenu, isOpen, showManualInput, alignRight, compact, openUpward, options.length, allowOther]);

  const listboxNode = isOpen && (!portalMenu || portalRect) ? (
    <div
      role="listbox"
      aria-label={listboxAriaLabel}
      data-kpl-dropdown-root={portalMenu ? 'true' : undefined}
      className="kpl-cust-scroll"
      style={{
        position: portalMenu ? 'fixed' : 'absolute',
        ...(portalMenu
          ? {
              top: `${portalRect.top}px`,
              left: `${portalRect.left}px`,
              width: `${portalRect.width}px`,
              maxHeight: `${portalRect.maxHeight}px`,
              zIndex: 1080,
            }
          : {
              ...(openUpward ? { bottom: 'calc(100% + 6px)' } : { top: 'calc(100% + 6px)' }),
              ...(alignRight ? { right: 0, left: 'auto' } : { left: 0 }),
              width: '100%',
              minWidth: compact ? '158px' : '176px',
              maxHeight: '220px',
              zIndex: 95,
            }),
        overflowY: 'auto',
        backgroundColor: '#FFFFFF',
        borderRadius: '11px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 16px 36px rgba(15, 23, 42, 0.15)',
        padding: '5px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
    >
      {options.map((opt) => {
        const optVal = typeof opt === 'string' ? opt : opt.value;
        const optMeta = typeof opt === 'string' ? '' : opt.meta;
        const optHighlight = typeof opt === 'string' ? false : Boolean(opt.highlight);
        const selected = typeof opt === 'string' ? value === optVal : (opt.selected ?? value === optVal);
        return (
          <button
            key={optVal}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => onSelect(optVal)}
            style={{
              width: '100%',
              padding: '6.5px 9px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: selected ? '#FFF7ED' : 'transparent',
              color: selected ? '#C2410C' : '#0F172A',
              fontSize: '12px',
              fontWeight: selected ? '700' : '500',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              <span>{optVal}</span>
              {optMeta && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '700',
                    padding: '1px 6px',
                    borderRadius: '9999px',
                    backgroundColor: optHighlight ? '#FFF7ED' : '#F1F5F9',
                    color: optHighlight ? '#EA580C' : '#64748B',
                    border: optHighlight ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                  }}
                >
                  {optMeta}
                </span>
              )}
            </span>
            {selected && <Check size={13} color="#EA580C" />}
          </button>
        );
      })}
      {allowOther && (
        <>
          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '3px 4px' }} />
          <button
            type="button"
            role="option"
            aria-selected={manualMode || (!isPreset && Boolean(value))}
            onClick={() => {
              setManualMode(true);
              if (onManualEnter) onManualEnter();
              else onSelect('');
            }}
            style={{
              width: '100%',
              padding: '7px 9px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: '#FFF7ED',
              color: '#EA580C',
              fontSize: '12px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span>{otherOptionLabel}</span>
            <Pencil size={12} color="#EA580C" />
          </button>
        </>
      )}
    </div>
  ) : null;

  return (
    <div ref={rootRef} data-kpl-dropdown-root="true" style={{ position: 'relative', width, minWidth }}>
      {label && !capsule && (
        <label
          htmlFor={showManualInput ? `${id}-custom` : id}
          style={{
            display: 'block',
            fontSize: '11.5px',
            fontWeight: '700',
            color: '#334155',
            marginBottom: '5px',
          }}
        >
          {label}
          {required && <span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>}
        </label>
      )}
      {showManualInput ? (
        <div
          style={{
            width: '100%',
            height: compact ? '34px' : '40px',
            padding: '0 8px 0 11px',
            borderRadius: '10px',
            border: hasError ? '1px solid #EF4444' : '1px solid #FB923C',
            backgroundColor: '#FFFFFF',
            boxShadow: hasError ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : '0 0 0 3px rgba(249, 115, 22, 0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {LeadingIcon && <LeadingIcon size={13.5} color="#EA580C" style={{ flexShrink: 0 }} />}
          <input
            ref={manualInputRef}
            id={`${id}-custom`}
            type="text"
            aria-label={triggerAriaLabel}
            value={isPreset ? '' : value}
            onChange={(e) => (onManualChange ? onManualChange(e.target.value) : onSelect(e.target.value))}
            onBlur={onManualBlur}
            placeholder={otherPlaceholder}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              fontSize: '12.5px',
              fontWeight: '600',
              color: '#0F172A',
              outline: 'none',
            }}
          />
          <button
            type="button"
            aria-label={`Choose preset ${label || 'option'}`}
            title="Switch back to preset list"
            onClick={() => {
              setManualMode(false);
              if (!isPreset && onManualChange) onManualChange('');
              else if (!isPreset) onSelect(optionValues[0] || '');
              if (!isOpen) onToggle?.();
            }}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '7px',
              border: '1px solid #FED7AA',
              backgroundColor: '#FFF7ED',
              color: '#EA580C',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ChevronDown size={13} />
          </button>
        </div>
      ) : (
        <button
          id={id}
          type="button"
          aria-label={triggerAriaLabel}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={onToggle}
          style={{
            width: '100%',
            height: capsule ? '42px' : compact ? '34px' : '40px',
            padding: capsule ? '0 12px' : compact ? '0 10px' : '0 11px',
            borderRadius: capsule ? '11px' : '10px',
            border: hasError ? '1px solid #EF4444' : isOpen || isFilterActive ? '1px solid #FB923C' : '1px solid #E2E8F0',
            backgroundColor: isFilterActive ? '#FFF7ED' : capsule ? '#FAFBFD' : '#FFFFFF',
            boxShadow: hasError ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : isOpen ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
            color: isFilterActive ? '#C2410C' : '#0F172A',
            fontSize: '12.5px',
            fontWeight: isFilterActive ? '700' : '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            cursor: 'pointer',
            transition: 'border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease',
            whiteSpace: 'nowrap',
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: capsule ? '8px' : '6px', minWidth: 0, overflow: 'hidden' }}>
            {LeadingIcon && (
              <LeadingIcon
                size={capsule ? 14.5 : 13.5}
                color={isFilterActive || isOpen ? '#EA580C' : '#64748B'}
                style={{ flexShrink: 0 }}
              />
            )}
            {capsule && label ? (
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.15 }}>
                <span
                  style={{
                    fontSize: '9.5px',
                    fontWeight: '700',
                    color: isFilterActive ? '#EA580C' : '#64748B',
                    letterSpacing: '0.02em',
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: isFilterActive ? '#C2410C' : '#0F172A',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginTop: '1px',
                  }}
                >
                  {value}
                </span>
              </span>
            ) : (
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: !value && placeholder ? '#94A3B8' : 'inherit',
                  fontWeight: !value && placeholder ? '500' : 'inherit',
                }}
              >
                {value || placeholder}
              </span>
            )}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            {isValid && !hasError && !capsule && !compact && (
              <CheckCircle2 size={13.5} color="#16A34A" aria-hidden="true" />
            )}
            <ChevronDown
              size={13.5}
              color={hasError ? '#EF4444' : isOpen || isFilterActive ? '#EA580C' : '#64748B'}
              style={{
                flexShrink: 0,
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.16s ease',
              }}
            />
          </span>
        </button>
      )}

      {portalMenu
        ? (listboxNode && typeof document !== 'undefined' ? createPortal(listboxNode, document.body) : null)
        : listboxNode}
    </div>
  );
};

/**
 * Shared dark-navy-headed Customer Profile spotlight card (used in View Customers & Live Onboarding Preview).
 */
export const CustomerProfileCard = ({
  customer,
  onViewDetails,
  onEditCustomer,
  onToggleStatus,
  onTogglePremium,
  onCopyEmail,
  onCopyPhone,
  headerLabel = 'Customer Profile',
  previewMode = false,
}) => {
  const [copiedField, setCopiedField] = useState(null);
  const st = CUSTOMER_STATUS_STYLES[customer?.status] || CUSTOMER_STATUS_STYLES.Active;
  const typeSt = CUSTOMER_TYPE_STYLES[customer?.type] || CUSTOMER_TYPE_STYLES.Corporate;
  const segCfg = SEGMENT_ICON_CONFIG[customer?.type] || SEGMENT_ICON_CONFIG.Corporate;

  const creditLimit = Math.max(1, Number(customer?.creditLimitUsd || 150000));
  const totalSpend = Math.max(0, Number(customer?.totalSpendUsd || 0));
  const utilizationPct = Math.min(100, Math.round((totalSpend / creditLimit) * 100));

  const triggerCopy = (field, value) => {
    if (!value) return;
    if (field === 'email') onCopyEmail?.(value);
    else onCopyPhone?.(value);
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1500);
  };

  return (
    <section
      aria-label={previewMode ? 'Live Customer Profile Preview' : 'Customer Profile'}
      className="kpl-admin-card"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: previewMode ? 'auto' : '100%',
        minWidth: 0,
        border: '1px solid #E8EDF4',
        boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* Website Orange Header with Interactive Tier & Edit Controls */}
      <div
        style={{
          padding: '13px 16px',
          background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', position: 'relative', zIndex: 1 }}>
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.36)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Users size={14} color="#FFFFFF" />
          </span>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.01em' }}>
            {headerLabel}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative', zIndex: 1 }}>
          {!previewMode && onTogglePremium ? (
            <button
              type="button"
              aria-label={customer?.isPremium ? 'Downgrade from Premium VIP' : 'Upgrade to Premium VIP'}
              title={customer?.isPremium ? 'Premium VIP active (click to toggle)' : 'Standard tier (click to upgrade to VIP)'}
              onClick={() => customer && onTogglePremium(customer)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#FFFFFF',
                backgroundColor: customer?.isPremium ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.42)',
                borderRadius: '9999px',
                padding: '3px 9px',
                cursor: 'pointer',
                transition: 'all 0.16s ease',
              }}
            >
              <Star
                size={10.5}
                fill={customer?.isPremium ? '#FEF08A' : 'none'}
                color={customer?.isPremium ? '#FEF08A' : '#FFFFFF'}
              />
              <span>{customer?.isPremium ? 'Premium' : 'VIP'}</span>
            </button>
          ) : (
            customer?.isPremium && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '10.5px',
                  fontWeight: '700',
                  color: '#FFFFFF',
                  backgroundColor: 'rgba(255, 255, 255, 0.22)',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  borderRadius: '9999px',
                  padding: '3px 9px',
                }}
              >
                <Star size={10.5} fill="#FEF08A" color="#FEF08A" />
                <span>Premium</span>
              </span>
            )
          )}
        </div>
      </div>

      {/* Animated Card Body on Selected Customer Switch */}
      <motion.div
        key={customer?.id || 'preview'}
        initial={{ opacity: 0.72, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        style={{
          padding: '15px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        {/* Company Header Block */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <span
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '13px',
                  backgroundColor: segCfg.softBg,
                  border: `1px solid ${segCfg.softBorder}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Building2 size={21} color={segCfg.accent} />
              </span>
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: '-2px',
                  bottom: '-2px',
                  width: '11px',
                  height: '11px',
                  borderRadius: '9999px',
                  backgroundColor: st.dot,
                  border: '2px solid #FFFFFF',
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: '800',
                  color: '#0F172A',
                  lineHeight: 1.25,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {customer?.name || 'Company Name'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '700',
                    color: '#2563EB',
                    backgroundColor: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    borderRadius: '9999px',
                    padding: '1px 8px',
                  }}
                >
                  {customer?.customerId || 'CUST-NEW'}
                </span>
                {customer?.type && (
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '700',
                      color: typeSt.color,
                      backgroundColor: typeSt.bg,
                      border: `1px solid ${typeSt.border}`,
                      borderRadius: '9999px',
                      padding: '1px 7px',
                    }}
                  >
                    {customer.type}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!previewMode && onToggleStatus ? (
            <button
              type="button"
              aria-label={`Toggle status for ${customer?.customerId || 'customer'}`}
              title={`Status: ${customer?.status || 'Active'} (click to switch)`}
              onClick={() => customer && onToggleStatus(customer)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11px',
                fontWeight: '700',
                color: st.color,
                backgroundColor: st.bg,
                border: `1px solid ${st.border}`,
                borderRadius: '9999px',
                padding: '3px 9px',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: st.dot }} />
              <span>{customer?.status || 'Active'}</span>
            </button>
          ) : (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11px',
                fontWeight: '700',
                color: st.color,
                backgroundColor: st.bg,
                border: `1px solid ${st.border}`,
                borderRadius: '9999px',
                padding: '3px 9px',
                flexShrink: 0,
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: st.dot }} />
              <span>{customer?.status || 'Active'}</span>
            </span>
          )}
        </div>

        {/* Contact Channels Surface Card */}
        <div
          style={{
            backgroundColor: '#F8FAFC',
            border: '1px solid #EEF2F6',
            borderRadius: '12px',
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontSize: '12.5px',
            color: '#1E293B',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={12.5} color="#EA580C" />
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: '600' }}>
                {customer?.email || 'contact@company.com'}
              </span>
            </span>
            {onCopyEmail && customer?.email && (
              <button
                type="button"
                aria-label="Copy customer email"
                title="Copy email"
                onClick={() => triggerCopy('email', customer.email)}
                style={{
                  border: '1px solid #E2E8F0',
                  background: copiedField === 'email' ? '#ECFDF5' : '#FFFFFF',
                  color: copiedField === 'email' ? '#15803D' : '#64748B',
                  borderRadius: '7px',
                  padding: '3px 6px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '10px',
                  fontWeight: '700',
                  flexShrink: 0,
                }}
              >
                {copiedField === 'email' ? <Check size={11} /> : <Copy size={11} />}
                {copiedField === 'email' && <span>Copied</span>}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Phone size={12.5} color="#2563EB" />
              </span>
              <span style={{ fontWeight: '600' }}>{customer?.phone || '+1 555 000 0000'}</span>
            </span>
            {!previewMode && onCopyPhone && customer?.phone && (
              <button
                type="button"
                aria-label="Copy customer phone"
                title="Copy phone number"
                onClick={() => triggerCopy('phone', customer.phone)}
                style={{
                  border: '1px solid #E2E8F0',
                  background: copiedField === 'phone' ? '#ECFDF5' : '#FFFFFF',
                  color: copiedField === 'phone' ? '#15803D' : '#64748B',
                  borderRadius: '7px',
                  padding: '3px 6px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '10px',
                  fontWeight: '700',
                  flexShrink: 0,
                }}
              >
                {copiedField === 'phone' ? <Check size={11} /> : <Copy size={11} />}
                {copiedField === 'phone' && <span>Copied</span>}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MapPin size={12.5} color="#16A34A" />
              </span>
              <span style={{ fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {customer?.location || 'City, Country'}
              </span>
            </span>
            {customer?.region && (
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '700',
                  color: '#475569',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '1px 7px',
                  borderRadius: '9999px',
                  flexShrink: 0,
                }}
              >
                {customer.region}
              </span>
            )}
          </div>
        </div>

        {/* Three Crisp Metric Tiles */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '8px',
          }}
        >
          <div style={{ padding: '9px 10px', borderRadius: '10px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B' }}>Total Shipments</div>
            <div style={{ fontSize: '15.5px', fontWeight: '800', color: '#0F172A', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
              {customer?.totalShipments ?? 0}
            </div>
          </div>
          <div style={{ padding: '9px 10px', borderRadius: '10px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B' }}>Total Spend</div>
            <div style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrencyUsd(customer?.totalSpendUsd ?? 0)}
            </div>
          </div>
          <div style={{ padding: '9px 10px', borderRadius: '10px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B' }}>Last Shipment</div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A', marginTop: '5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {customer?.lastShipment || 'Pending'}
            </div>
          </div>
        </div>

        {/* Credit Line Utilization & Owner Metadata */}
        {!previewMode && (
          <div
            style={{
              padding: '9px 11px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #EEF2F6',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '600', color: '#475569' }}>
                <CreditCard size={12} color="#EA580C" />
                <span>Credit Line: <strong style={{ color: '#0F172A' }}>{formatCurrencyUsd(creditLimit)}</strong></span>
              </span>
              <span style={{ fontWeight: '800', color: utilizationPct > 80 ? '#EA580C' : '#16A34A', fontVariantNumeric: 'tabular-nums' }}>
                {utilizationPct}% used
              </span>
            </div>
            <div style={{ width: '100%', height: '5px', borderRadius: '9999px', backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.max(4, utilizationPct)}%`,
                  height: '100%',
                  borderRadius: '9999px',
                  background: 'linear-gradient(90deg, #FFA229 0%, #EA580C 100%)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            {customer?.accountManager && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                <Briefcase size={11} color="#64748B" />
                <span>Account Manager: <strong style={{ color: '#334155' }}>{customer.accountManager}</strong></span>
              </div>
            )}
          </div>
        )}

        {!previewMode && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '2px' }}>
            {onEditCustomer && (
              <motion.button
                type="button"
                whileHover={{ y: -1, borderColor: '#CBD5E1', backgroundColor: '#F8FAFC' }}
                whileTap={{ scale: 0.985 }}
                onClick={() => onEditCustomer?.(customer)}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <Pencil size={13} />
                <span>Edit</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              whileHover={{ y: -1, boxShadow: '0 8px 18px rgba(234, 88, 12, 0.25)' }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onViewDetails?.(customer)}
              style={{
                flex: 1,
                height: '38px',
                padding: '0 16px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <span>View Details</span>
              <ArrowRight size={13.5} />
            </motion.button>
          </div>
        )}
      </motion.div>
    </section>
  );
};

/**
 * Interactive Modal for Viewing Full Customer Details, Creating, or Editing a Customer.
 */
export const CustomerActionModal = ({
  modalState,
  liveCustomer,
  onClose,
  onSave,
  onSwitchToEdit,
  onTogglePremium,
  onToggleStatus,
  onCopyEmail,
}) => {
  const mode = modalState?.mode; // 'view' | 'edit' | 'create'
  const target = liveCustomer || modalState?.customer;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState('Asia');
  const [type, setType] = useState('Corporate');
  const [status, setStatus] = useState('Active');
  const [isPremium, setIsPremium] = useState(false);
  const [creditLimitUsd, setCreditLimitUsd] = useState('150000');
  const [accountManager, setAccountManager] = useState('Vikram Rao');
  const [notes, setNotes] = useState('');
  const [openMenu, setOpenMenu] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [touchedFields, setTouchedFields] = useState({});
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [error, setError] = useState('');
  const nameInputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!modalState) return undefined;
    if (mode === 'create') {
      setName('');
      setEmail('');
      setDialCode('+91');
      setPhone('');
      setLocation('');
      setRegion('Asia');
      setType('Corporate');
      setStatus('Active');
      setIsPremium(false);
      setCreditLimitUsd('150000');
      setAccountManager('Vikram Rao');
      setNotes('');
    } else if (target) {
      const parsedPhone = splitPhoneIntoDialAndDigits(target.phone || '+91 98765 43210');
      setName(target.name || '');
      setEmail(target.email || '');
      setDialCode(parsedPhone.dial);
      setPhone(parsedPhone.digits);
      setLocation(target.location || '');
      setRegion(target.region || 'Asia');
      setType(target.type || 'Corporate');
      setStatus(target.status || 'Active');
      setIsPremium(Boolean(target.isPremium));
      setCreditLimitUsd(String(target.creditLimitUsd || 150000));
      setAccountManager(target.accountManager || 'Vikram Rao');
      setNotes(target.notes || '');
    }
    setOpenMenu(null);
    setFocusedField(null);
    setTouchedFields({});
    setAttemptedSubmit(false);
    setError('');
    const raf = requestAnimationFrame(() => nameInputRef.current?.focus());
    const handleEsc = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', handleEsc);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [modalState?.mode, target?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!openMenu) return undefined;
    const handleOutside = (e) => {
      if (!e.target?.closest?.('[data-kpl-dropdown-root="true"]')) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenu]);

  const modalPhoneRule = DIAL_PHONE_RULES[dialCode] || { min: 7, max: 13 };
  const modalErrors = useMemo(
    () => ({
      name: validateCustomerName(name),
      email: validateBusinessEmail(email),
      phone: validatePhoneWithDialCode(phone, dialCode),
      location: validateCityCountryLocation(location),
      region: validateCountryRegion(region),
      creditLimitUsd: validateCreditLimitUsd(creditLimitUsd, type),
      accountManager: validatePlaceText(accountManager, 'Account manager name', 2),
      notes: validateTradeNotes(notes),
    }),
    [name, email, phone, dialCode, location, region, creditLimitUsd, type, accountManager, notes]
  );

  const markModalTouched = (key) => {
    setTouchedFields((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };
  const modalErr = (key) => (touchedFields[key] || attemptedSubmit ? modalErrors[key] : '');
  const modalOk = (key) => !modalErrors[key] && (touchedFields[key] || attemptedSubmit);

  if (!modalState || typeof document === 'undefined') return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    const firstInvalid = Object.values(modalErrors).find(Boolean);
    if (firstInvalid) {
      setError(firstInvalid);
      return;
    }
    const cleanPhone = `${dialCode} ${phone.replace(/\D/g, '')}`;
    onSave({
      id: target?.id || `cust-${Date.now()}`,
      customerId: target?.customerId,
      name: name.trim(),
      email: email.trim(),
      phone: cleanPhone,
      location: location.trim(),
      region: region.trim(),
      type,
      status,
      isPremium,
      creditLimitUsd: String(creditLimitUsd).trim()
        ? Math.max(10000, Number(String(creditLimitUsd).replace(/[^\d]/g, '')) || 0)
        : 0,
      totalShipments: target?.totalShipments ?? 0,
      totalSpendUsd: target?.totalSpendUsd ?? 0,
      lastShipment: target?.lastShipment || 'Pending',
      accountManager: accountManager.trim(),
      notes: notes.trim(),
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === 'view'
          ? `Customer Profile Details: ${target?.name || ''}`
          : mode === 'edit'
            ? `Edit Customer: ${target?.name || ''}`
            : 'Add New Customer'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 990,
        backgroundColor: 'rgba(15, 23, 42, 0.54)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{
          width: '100%',
          maxWidth: mode === 'view' ? '630px' : '640px',
          maxHeight: '92vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 26px 56px rgba(15, 23, 42, 0.25)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background:
              mode === 'view'
                ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
                : 'linear-gradient(135deg, #FFFDFB 0%, #FFF5EC 100%)',
            borderBottom: mode === 'view' ? 'none' : '1px solid #F3E2D2',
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
                borderRadius: '12px',
                background:
                  mode === 'view'
                    ? 'rgba(255, 255, 255, 0.2)'
                    : 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                border: mode === 'view' ? '1px solid rgba(255, 255, 255, 0.36)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: mode === 'view' ? 'none' : '0 4px 12px rgba(234, 88, 12, 0.28)',
              }}
            >
              <Building2 size={19} color="#FFFFFF" />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: mode === 'view' ? '#FFFFFF' : '#0F172A' }}>
                {mode === 'view'
                  ? target?.name
                  : mode === 'edit'
                    ? `Edit ${target?.customerId}`
                    : 'Add New Customer'}
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: mode === 'view' ? '#FFF7ED' : '#64748B' }}>
                {mode === 'view'
                  ? `${target?.customerId} · ${target?.type} Account · ${target?.region}`
                  : 'Configure enterprise trade account profile & segment parameters.'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                padding: '3px 9px',
                borderRadius: '9999px',
                fontSize: '10.5px',
                fontWeight: '700',
                backgroundColor: mode === 'view' ? 'rgba(255, 255, 255, 0.2)' : '#FFF7ED',
                border: mode === 'view' ? '1px solid rgba(255, 255, 255, 0.36)' : '1px solid #FED7AA',
                color: mode === 'view' ? '#FFFFFF' : '#C2410C',
              }}
            >
              {mode === 'create' ? 'New Account' : target?.customerId}
            </span>
            <button
              type="button"
              aria-label="Close customer modal"
              onClick={onClose}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                border: mode === 'view' ? '1px solid rgba(255, 255, 255, 0.34)' : '1px solid #E2E8F0',
                backgroundColor: mode === 'view' ? 'rgba(255, 255, 255, 0.16)' : '#FFFFFF',
                color: mode === 'view' ? '#FFFFFF' : '#64748B',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {mode === 'view' && target ? (
          <div className="kpl-cust-scroll" style={{ padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Quick Interactive Tier & Status Action Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', padding: '10px 12px', borderRadius: '11px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>Quick Controls:</span>
                <button
                  type="button"
                  onClick={() => onToggleStatus?.(target)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    border: `1px solid ${CUSTOMER_STATUS_STYLES[target.status]?.border || '#BBF7D0'}`,
                    backgroundColor: CUSTOMER_STATUS_STYLES[target.status]?.bg || '#ECFDF5',
                    color: CUSTOMER_STATUS_STYLES[target.status]?.color || '#15803D',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Status: {target.status} (Toggle)
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePremium?.(target)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    border: target.isPremium ? '1px solid #DDD6FE' : '1px solid #E2E8F0',
                    backgroundColor: target.isPremium ? '#F5F3FF' : '#FFFFFF',
                    color: target.isPremium ? '#6D28D9' : '#475569',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <Star size={11} fill={target.isPremium ? '#7C3AED' : 'none'} color={target.isPremium ? '#7C3AED' : '#64748B'} />
                  <span>{target.isPremium ? 'Premium VIP' : 'Upgrade to VIP'}</span>
                </button>
              </div>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>
                AM: <strong style={{ color: '#0F172A' }}>{target.accountManager || 'Vikram Rao'}</strong>
              </span>
            </div>

            {/* 4 Telemetry Boxes */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
              {[
                { label: 'Shipments', value: target.totalShipments ?? 0 },
                { label: 'Total Spend', value: formatCurrencyUsd(target.totalSpendUsd) },
                { label: 'Credit Line', value: target.creditLimitUsd > 0 ? formatCurrencyUsd(target.creditLimitUsd) : 'Not set' },
                { label: 'Last Shipment', value: target.lastShipment || 'Oct 25, 2025' },
              ].map((tile) => (
                <div key={tile.label} style={{ padding: '10px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>{tile.label}</div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
                    {tile.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Contact & Address Block */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px', fontSize: '12.5px' }}>
              <div style={{ padding: '11px', borderRadius: '11px', border: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Contact Channels</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: '#0F172A' }}>
                    <Mail size={13.5} color="#EA580C" /> {target.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopyEmail?.(target.email)}
                    style={{ border: '1px solid #E2E8F0', background: '#FFFFFF', borderRadius: '6px', padding: '2px 7px', fontSize: '10.5px', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Copy
                  </button>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#334155', fontWeight: '500' }}>
                  <Phone size={13.5} color="#2563EB" /> {target.phone}
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#334155', fontWeight: '500' }}>
                  <MapPin size={13.5} color="#16A34A" /> {target.location} ({target.region})
                </div>
              </div>

              <div style={{ padding: '11px', borderRadius: '11px', border: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>Trade Profile Notes</div>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.45 }}>
                  {target.notes}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{ padding: '8px 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onSwitchToEdit?.(target)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '9px',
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
                <Pencil size={13} />
                <span>Edit Customer</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div
              className="kpl-cust-scroll"
              style={{
                padding: '16px 20px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              {error && (
                <div style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: '12px', fontWeight: '600' }}>
                  {error}
                </div>
              )}

              {/* Block 1: Account Contact & Identity */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '11px' }}>
                <div>
                  <label htmlFor="kpl-cust-modal-name" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                    Customer / Company Name<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                  </label>
                  <div
                    style={{
                      height: '40px',
                      borderRadius: '10px',
                      border: modalErr('name') ? '1px solid #EF4444' : focusedField === 'name' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: focusedField === 'name' ? '#FFFFFF' : '#FAFBFD',
                      boxShadow: modalErr('name') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'name' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                      padding: '0 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Building2 size={14} color={modalErr('name') ? '#EF4444' : focusedField === 'name' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                    <input
                      ref={nameInputRef}
                      id="kpl-cust-modal-name"
                      type="text"
                      value={name}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => { setFocusedField(null); markModalTouched('name'); }}
                      onChange={(e) => { setName(e.target.value); if (error) setError(''); }}
                      placeholder="e.g. Zenith Logistics Corp"
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12.5px', fontWeight: '500', color: '#0F172A', outline: 'none' }}
                    />
                    {modalOk('name') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                  </div>
                  {modalErr('name') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('name')}</div>
                  )}
                </div>

                <div>
                  <label htmlFor="kpl-cust-modal-email" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                    Contact Email<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                  </label>
                  <div
                    style={{
                      height: '40px',
                      borderRadius: '10px',
                      border: modalErr('email') ? '1px solid #EF4444' : focusedField === 'email' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: focusedField === 'email' ? '#FFFFFF' : '#FAFBFD',
                      boxShadow: modalErr('email') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'email' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                      padding: '0 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Mail size={14} color={modalErr('email') ? '#EF4444' : focusedField === 'email' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                    <input
                      id="kpl-cust-modal-email"
                      type="email"
                      value={email}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => { setFocusedField(null); markModalTouched('email'); }}
                      onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                      placeholder="e.g. desk@zenith.com"
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12.5px', fontWeight: '500', color: '#0F172A', outline: 'none' }}
                    />
                    {modalOk('email') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                  </div>
                  {modalErr('email') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('email')}</div>
                  )}
                </div>

                <div>
                  <label htmlFor="kpl-cust-modal-phone" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                    Phone Number<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                  </label>
                  <div
                    style={{
                      height: '40px',
                      borderRadius: '10px',
                      border: modalErr('phone') ? '1px solid #EF4444' : focusedField === 'phone' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: focusedField === 'phone' ? '#FFFFFF' : '#FAFBFD',
                      boxShadow: modalErr('phone') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'phone' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                      padding: '0 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Phone size={13.5} color={modalErr('phone') ? '#EF4444' : focusedField === 'phone' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                    <div data-kpl-dropdown-root="true" style={{ position: 'relative', flexShrink: 0 }}>
                      <button
                        type="button"
                        aria-label="Select modal dial code"
                        onClick={() => setOpenMenu((p) => (p === 'dial' ? null : 'dial'))}
                        style={{
                          border: 'none',
                          background: '#F1F5F9',
                          borderRadius: '6px',
                          padding: '2.5px 6px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          color: '#0F172A',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{dialCode}</span>
                        <ChevronDown size={10.5} color="#64748B" />
                      </button>
                      {openMenu === 'dial' && (
                        <div
                          role="listbox"
                          aria-label="Modal phone dial codes"
                          className="kpl-cust-scroll"
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 4px)',
                            left: 0,
                            width: '86px',
                            maxHeight: '160px',
                            overflowY: 'auto',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '9px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 12px 24px rgba(15, 23, 42, 0.14)',
                            padding: '4px',
                            zIndex: 98,
                          }}
                        >
                          {ADD_DIAL_CODES.map((code) => (
                            <button
                              key={code}
                              type="button"
                              role="option"
                              aria-selected={dialCode === code}
                              onClick={() => {
                                const maxD = DIAL_PHONE_RULES[code]?.max ?? 12;
                                setDialCode(code);
                                setPhone((p) => p.replace(/\D/g, '').slice(0, maxD));
                                setOpenMenu(null);
                              }}
                              style={{
                                width: '100%',
                                padding: '5px 7px',
                                borderRadius: '6px',
                                border: 'none',
                                backgroundColor: dialCode === code ? '#FFF7ED' : 'transparent',
                                color: dialCode === code ? '#C2410C' : '#0F172A',
                                fontSize: '11.5px',
                                fontWeight: dialCode === code ? '700' : '600',
                                textAlign: 'left',
                                cursor: 'pointer',
                              }}
                            >
                              {code}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                      id="kpl-cust-modal-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={modalPhoneRule.max}
                      value={phone}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => { setFocusedField(null); markModalTouched('phone'); }}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, '').slice(0, modalPhoneRule.max));
                        if (error) setError('');
                      }}
                      placeholder={`${modalPhoneRule.max}-digit number`}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12.5px', fontWeight: '500', color: '#0F172A', outline: 'none', minWidth: 0 }}
                    />
                    <span style={{ fontSize: '10px', fontWeight: '700', color: modalOk('phone') ? '#15803D' : '#94A3B8', flexShrink: 0 }}>
                      {phone.length}/{modalPhoneRule.max}
                    </span>
                    {modalOk('phone') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                  </div>
                  {modalErr('phone') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('phone')}</div>
                  )}
                </div>

                <div>
                  <label htmlFor="kpl-cust-modal-loc" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                    City & Country<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                  </label>
                  <div
                    style={{
                      height: '40px',
                      borderRadius: '10px',
                      border: modalErr('location') ? '1px solid #EF4444' : focusedField === 'loc' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: focusedField === 'loc' ? '#FFFFFF' : '#FAFBFD',
                      boxShadow: modalErr('location') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'loc' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                      padding: '0 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <MapPin size={14} color={modalErr('location') ? '#EF4444' : focusedField === 'loc' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                    <input
                      id="kpl-cust-modal-loc"
                      type="text"
                      value={location}
                      onFocus={() => setFocusedField('loc')}
                      onBlur={() => { setFocusedField(null); markModalTouched('location'); }}
                      onChange={(e) => { setLocation(e.target.value); if (error) setError(''); }}
                      placeholder="e.g. Mumbai, India"
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12.5px', fontWeight: '500', color: '#0F172A', outline: 'none' }}
                    />
                    {modalOk('location') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                  </div>
                  {modalErr('location') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('location')}</div>
                  )}
                </div>
              </div>

              {/* Block 2: Segment Type Selector & Trade Region */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '11px', alignItems: 'start' }}>
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '5px' }}>
                    Customer Type<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Modal Customer Segment Type"
                    style={{
                      height: '40px',
                      padding: '3px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#F8FAFC',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '3px',
                    }}
                  >
                    {CUSTOMER_TYPES.map((t) => {
                      const active = type === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setType(t)}
                          style={{
                            borderRadius: '7.5px',
                            border: 'none',
                            backgroundColor: active ? '#EA580C' : 'transparent',
                            color: active ? '#FFFFFF' : '#475569',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.14s ease',
                          }}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <CustomerDropdown
                    id="kpl-cust-modal-region"
                    label="Trade Region"
                    required
                    portalMenu
                    hasError={Boolean(modalErr('region'))}
                    isValid={modalOk('region')}
                    triggerAriaLabel="Select Modal Region"
                    listboxAriaLabel="Modal Region Options"
                    value={region}
                    options={CUSTOMER_REGIONS}
                    isOpen={openMenu === 'region'}
                    onToggle={() => setOpenMenu((p) => (p === 'region' ? null : 'region'))}
                    onSelect={(opt) => {
                      if (opt) markModalTouched('region');
                      setRegion(opt);
                      setOpenMenu(null);
                    }}
                    onManualEnter={() => { setRegion(''); setOpenMenu(null); }}
                    onManualChange={(val) => { setRegion(val); if (error) setError(''); }}
                    onManualBlur={() => markModalTouched('region')}
                    allowOther
                    otherOptionLabel="Other (Enter manually)"
                    otherPlaceholder="Enter region (e.g. South Africa)..."
                  />
                  {modalErr('region') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('region')}</div>
                  )}
                </div>
              </div>

              {/* Block 3: Symmetrical Account Status + VIP Service Tier Switch */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '11px', alignItems: 'end' }}>
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '5px' }}>
                    Account Status
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Modal Account Status"
                    style={{
                      height: '40px',
                      padding: '3px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#F8FAFC',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '4px',
                    }}
                  >
                    {['Active', 'Inactive'].map((stOpt) => {
                      const active = status === stOpt;
                      const stCol = stOpt === 'Active' ? '#15803D' : '#DC2626';
                      const stBg = stOpt === 'Active' ? '#ECFDF5' : '#FEF2F2';
                      const stDot = stOpt === 'Active' ? '#16A34A' : '#EF4444';
                      return (
                        <button
                          key={stOpt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setStatus(stOpt)}
                          style={{
                            borderRadius: '7.5px',
                            border: active ? `1px solid ${stOpt === 'Active' ? '#BBF7D0' : '#FECACA'}` : '1px solid transparent',
                            backgroundColor: active ? stBg : 'transparent',
                            color: active ? stCol : '#64748B',
                            fontSize: '12px',
                            fontWeight: '700',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: active ? stDot : '#94A3B8' }} />
                          <span>{stOpt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '5px' }}>
                    Service Tier
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Toggle Premium Customer Tier"
                    aria-checked={isPremium}
                    onClick={() => setIsPremium((p) => !p)}
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '0 12px',
                      borderRadius: '10px',
                      border: isPremium ? '1.5px solid #FDBA74' : '1px solid #E2E8F0',
                      backgroundColor: isPremium ? '#FFF7ED' : '#FAFBFD',
                      color: isPremium ? '#C2410C' : '#334155',
                      fontSize: '12px',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Star size={14} fill={isPremium ? '#F59E0B' : 'none'} color={isPremium ? '#EA580C' : '#64748B'} />
                      <span>{isPremium ? 'Premium VIP' : 'Standard Tier'}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        width: '34px',
                        height: '19px',
                        borderRadius: '9999px',
                        backgroundColor: isPremium ? '#EA580C' : '#CBD5E1',
                        padding: '2px',
                        display: 'inline-flex',
                        justifyContent: isPremium ? 'flex-end' : 'flex-start',
                        transition: 'background-color 0.16s ease',
                      }}
                    >
                      <span style={{ width: '15px', height: '15px', borderRadius: '50%', backgroundColor: '#FFFFFF', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
                    </span>
                  </button>
                </div>
              </div>

              {/* Block 4: Credit Line + Quick Presets & Account Manager */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)', gap: '11px', alignItems: 'start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <label htmlFor="kpl-cust-modal-credit" style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>
                      Credit Limit (USD)
                    </label>
                    <div style={{ display: 'inline-flex', gap: '4px' }}>
                      {[
                        { label: '$50k', val: '50000' },
                        { label: '$150k', val: '150000' },
                        { label: '$250k', val: '250000' },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => {
                            markModalTouched('creditLimitUsd');
                            setCreditLimitUsd(preset.val);
                          }}
                          style={{
                            padding: '1.5px 6px',
                            borderRadius: '5px',
                            border: String(creditLimitUsd) === preset.val ? '1px solid #FB923C' : '1px solid #E2E8F0',
                            backgroundColor: String(creditLimitUsd) === preset.val ? '#FFF7ED' : '#FFFFFF',
                            color: String(creditLimitUsd) === preset.val ? '#EA580C' : '#64748B',
                            fontSize: '10px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div
                    style={{
                      height: '40px',
                      borderRadius: '10px',
                      border: modalErr('creditLimitUsd') ? '1px solid #EF4444' : focusedField === 'credit' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: focusedField === 'credit' ? '#FFFFFF' : '#FAFBFD',
                      boxShadow: modalErr('creditLimitUsd') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'credit' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                      padding: '0 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <DollarSign size={13.5} color={modalErr('creditLimitUsd') ? '#EF4444' : focusedField === 'credit' ? '#EA580C' : '#64748B'} />
                    <input
                      id="kpl-cust-modal-credit"
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      value={creditLimitUsd}
                      onFocus={() => setFocusedField('credit')}
                      onBlur={() => { setFocusedField(null); markModalTouched('creditLimitUsd'); }}
                      onChange={(e) => {
                        setCreditLimitUsd(e.target.value.replace(/\D/g, '').slice(0, 8));
                        if (error) setError('');
                      }}
                      placeholder="e.g. 150000 (optional)"
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12.5px', fontWeight: '700', color: '#0F172A', outline: 'none' }}
                    />
                    {Boolean(String(creditLimitUsd).trim()) && modalOk('creditLimitUsd') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                  </div>
                  {modalErr('creditLimitUsd') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('creditLimitUsd')}</div>
                  )}
                </div>

                <div>
                  <CustomerDropdown
                    id="kpl-cust-modal-manager"
                    label="Account Manager"
                    required
                    hasError={Boolean(modalErr('accountManager'))}
                    isValid={modalOk('accountManager')}
                    triggerAriaLabel="Select Account Manager"
                    listboxAriaLabel="Account Manager Options"
                    value={accountManager}
                    leadingIcon={Briefcase}
                    options={['Vikram Rao', 'Ananya Mehta', 'Karan Shah', 'Priya Nair']}
                    portalMenu
                    isOpen={openMenu === 'manager'}
                    onToggle={() => setOpenMenu((p) => (p === 'manager' ? null : 'manager'))}
                    onSelect={(opt) => {
                      if (opt) markModalTouched('accountManager');
                      setAccountManager(opt);
                      setOpenMenu(null);
                    }}
                    onManualEnter={() => { setAccountManager(''); setOpenMenu(null); }}
                    onManualChange={(val) => { setAccountManager(val); if (error) setError(''); }}
                    onManualBlur={() => markModalTouched('accountManager')}
                    allowOther
                    otherOptionLabel="Other (Enter manually)"
                    otherPlaceholder="Enter manager name..."
                  />
                  {modalErr('accountManager') && (
                    <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('accountManager')}</div>
                  )}
                </div>
              </div>

              {/* Compact Trade Profile Notes */}
              <div>
                <label htmlFor="kpl-cust-modal-notes" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A', marginBottom: '4px' }}>
                  Trade Profile Notes<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                </label>
                <div
                  style={{
                    height: '38px',
                    borderRadius: '10px',
                    border: modalErr('notes') ? '1px solid #EF4444' : focusedField === 'notes' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                    backgroundColor: focusedField === 'notes' ? '#FFFFFF' : '#FAFBFD',
                    boxShadow: modalErr('notes') ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : focusedField === 'notes' ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                    padding: '0 11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <input
                    id="kpl-cust-modal-notes"
                    type="text"
                    value={notes}
                    onFocus={() => setFocusedField('notes')}
                    onBlur={() => { setFocusedField(null); markModalTouched('notes'); }}
                    onChange={(e) => { setNotes(e.target.value); if (error) setError(''); }}
                    placeholder="Shipping lane notes, SLA terms, or customs requirements..."
                    style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '12px', color: '#0F172A', outline: 'none' }}
                  />
                  {modalOk('notes') && <Check size={13} color="#16A34A" style={{ flexShrink: 0 }} />}
                </div>
                {modalErr('notes') && (
                  <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '3px' }}>{modalErr('notes')}</div>
                )}
              </div>

              {/* Live Account Summary Pill */}
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #EEF2F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                  fontSize: '11.5px',
                  color: '#475569',
                }}
              >
                <span>
                  <strong style={{ color: '#0F172A' }}>{name.trim() || 'New Customer Account'}</strong> · {type} · {region}
                </span>
                <span style={{ fontWeight: '700', color: isPremium ? '#EA580C' : '#334155' }}>
                  {status} · Credit {formatCurrencyUsd(Number(String(creditLimitUsd).replace(/[^\d]/g, '')) || 0)}
                </span>
              </div>
            </div>

            {/* Pinned Interactive Footer */}
            <div
              style={{
                padding: '12px 20px',
                borderTop: '1px solid #EEF2F6',
                backgroundColor: '#FAFBFD',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              {mode === 'create' ? (
                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setEmail('');
                    setPhone('');
                    setLocation('');
                    setRegion('Asia');
                    setType('Corporate');
                    setStatus('Active');
                    setIsPremium(false);
                    setCreditLimitUsd('150000');
                    setAccountManager('Vikram Rao');
                    setNotes('');
                    setError('');
                    nameInputRef.current?.focus();
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '12px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                    padding: '4px 6px',
                  }}
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              ) : (
                <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#64748B' }}>
                  Editing {target?.customerId}
                </span>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    height: '38px',
                    padding: '0 14px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ y: -1, boxShadow: '0 8px 18px rgba(234, 88, 12, 0.28)' }}
                  whileTap={{ scale: 0.985 }}
                  style={{
                    height: '38px',
                    padding: '0 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  {mode === 'edit' ? <Check size={14} /> : <UserPlus size={14} />}
                  <span>{mode === 'edit' ? 'Save Changes' : 'Add Customer'}</span>
                </motion.button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>,
    document.body
  );
};

export const DeleteCustomerConfirmModal = ({ customer, onClose, onConfirm }) => {
  if (!customer || typeof document === 'undefined') return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Remove ${customer.customerId}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 995,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          width: '100%',
          maxWidth: '410px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.24)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Trash2 size={18} color="#DC2626" />
          </span>
          <div>
            <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
              Remove {customer.customerId}?
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
              {customer.name} ({customer.location})
            </p>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>
          Removing this customer deletes their profile from the active directory while recording an audit event.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '8px 13px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(customer)}
            style={{ padding: '8px 14px', borderRadius: '9px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
          >
            Remove Customer
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

const ADD_WIZARD_STEPS = [
  { id: 1, title: 'Customer Details', Icon: UserPlus },
  { id: 2, title: 'Address Information', Icon: MapPin },
  { id: 3, title: 'Business Information', Icon: Briefcase },
  { id: 4, title: 'Review & Submit', Icon: FileCheck2 },
];

const ADD_COUNTRY_PRESETS = [
  { label: 'India', region: 'Asia', dial: '+91', defaultCity: 'Mumbai', defaultPort: 'Mumbai (INBOM)' },
  { label: 'United States', region: 'North America', dial: '+1', defaultCity: 'New York', defaultPort: 'Los Angeles (USLAX)' },
  { label: 'Singapore', region: 'Asia', dial: '+65', defaultCity: 'Singapore', defaultPort: 'Singapore (SGSIN)' },
  { label: 'Netherlands', region: 'Europe', dial: '+31', defaultCity: 'Rotterdam', defaultPort: 'Rotterdam (NLRTM)' },
  { label: 'United Kingdom', region: 'Europe', dial: '+44', defaultCity: 'London', defaultPort: 'London Gateway (GBLGP)' },
  { label: 'United Arab Emirates', region: 'Middle East', dial: '+971', defaultCity: 'Dubai', defaultPort: 'Dubai (AEJEA)' },
  { label: 'Germany', region: 'Europe', dial: '+49', defaultCity: 'Hamburg', defaultPort: 'Hamburg (DEHAM)' },
  { label: 'Australia', region: 'Australia', dial: '+61', defaultCity: 'Sydney', defaultPort: 'Sydney (AUSYD)' },
  { label: 'China', region: 'Asia', dial: '+86', defaultCity: 'Shanghai', defaultPort: 'Shanghai (CNSHA)' },
  { label: 'Canada', region: 'North America', dial: '+1', defaultCity: 'Vancouver', defaultPort: 'Vancouver (CAVAN)' },
];

const ADD_SEGMENT_TIERS = [
  'Enterprise Exporter',
  'Global Freight Importer',
  'SME Trade Account',
  'E-Commerce Consignee',
  'Priority VIP Tier',
];

const ADD_PORT_PRESETS = [
  'Mumbai (INBOM)',
  'Chennai (INMAA)',
  'Mundra (INMUN)',
  'Visakhapatnam (INVTZ)',
  'Singapore (SGSIN)',
  'Shanghai (CNSHA)',
  'Rotterdam (NLRTM)',
  'Dubai (AEJEA)',
  'Los Angeles (USLAX)',
  'Hamburg (DEHAM)',
  'Sydney (AUSYD)',
];

const ADD_INDUSTRY_OPTIONS = [
  'Manufacturing & Industrial',
  'Electronics & Semiconductors',
  'Textiles & Apparel',
  'Pharmaceuticals & Cold Chain',
  'Retail & FMCG Goods',
  'Automotive & Machinery',
  'Agro Commodities & Spices',
  'Chemicals & Petrochemicals',
];

const ADD_PAYMENT_TERMS = [
  'Prepaid / Advance',
  'Letter of Credit (L/C)',
  'Net 15 Days',
  'Net 30 Days',
  'Net 45 Days',
  'Net 60 Days',
];

const ADD_MANAGER_PROFILES = [
  { name: 'Vikram Rao', regions: ['Asia', 'Australia'], specialty: 'APAC & India Desk' },
  { name: 'Ananya Mehta', regions: ['Europe'], specialty: 'Europe & UK Desk' },
  { name: 'Karan Shah', regions: ['North America', 'Middle East'], specialty: 'Americas & MEA' },
  { name: 'Priya Nair', regions: ['VIP'], specialty: 'Enterprise Key Accounts' },
];

const ADD_VOLUME_OPTIONS = ['1–5 TEU', '6–20 TEU', '21–50 TEU', '50+ TEU'];

const fieldShellStyle = (focused = false, hasError = false, isValid = false) => ({
  width: '100%',
  height: '40px',
  borderRadius: '10px',
  border: hasError
    ? '1px solid #EF4444'
    : focused
      ? '1px solid #FB923C'
      : isValid
        ? '1px solid #86EFAC'
        : '1px solid #E2E8F0',
  backgroundColor: '#FFFFFF',
  boxShadow: hasError
    ? '0 0 0 3px rgba(239, 68, 68, 0.12)'
    : focused
      ? '0 0 0 3px rgba(249, 115, 22, 0.12)'
      : 'none',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '0 11px',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
});

const fieldInputInnerStyle = {
  width: '100%',
  border: 'none',
  background: 'transparent',
  fontSize: '12.5px',
  fontWeight: '600',
  color: '#0F172A',
  outline: 'none',
  minWidth: 0,
};

/**
 * SUBVIEW 2: Replicated 4-Step Add Customer Onboarding Command Center + Benefits Card
 */
export const AdminAddCustomerView = ({ nextCustomerCode, onCreateCustomer, onViewCustomers }) => {
  const [activeStep, setActiveStep] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [focusedField, setFocusedField] = useState('');
  const [touchedFields, setTouchedFields] = useState({});
  const [stepAttempted, setStepAttempted] = useState({});
  const [error, setError] = useState('');
  const [createdReceipt, setCreatedReceipt] = useState(null);
  const [reviewConfirmed, setReviewConfirmed] = useState(true);
  const [copiedKey, setCopiedKey] = useState('');

  // Step 1: Customer Details
  const [type, setType] = useState('Corporate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [customerSegment, setCustomerSegment] = useState('');
  const [gstTaxId, setGstTaxId] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');

  // Step 2: Address Information
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateProvince, setStateProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [nearestPort, setNearestPort] = useState('');
  const [billingSameAsHq, setBillingSameAsHq] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Step 3: Business Information
  const [industryVertical, setIndustryVertical] = useState('');
  const [status, setStatus] = useState('');
  const [creditLimitUsd, setCreditLimitUsd] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [accountManager, setAccountManager] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('');
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (openMenu && !e.target.closest?.('[data-kpl-dropdown-root="true"]')) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenu]);

  const resolvedRegion = useMemo(() => {
    const preset = ADD_COUNTRY_PRESETS.find((c) => c.label.toLowerCase() === country.trim().toLowerCase());
    if (preset) return preset.region;
    return country.trim() || 'Asia';
  }, [country]);

  const resolvedLocation = useMemo(() => {
    const trimmedCity = city.trim();
    const trimmedCountry = country.trim();
    if (trimmedCity && trimmedCountry) {
      return trimmedCity.toLowerCase().includes(trimmedCountry.toLowerCase())
        ? trimmedCity
        : `${trimmedCity}, ${trimmedCountry}`;
    }
    return trimmedCity || trimmedCountry || 'Mumbai, India';
  }, [city, country]);

  const formattedPhone = useMemo(() => {
    const raw = phone.trim();
    if (!raw) return `${dialCode} 98765 43210`;
    if (raw.startsWith('+')) return raw;
    return `${dialCode} ${raw}`;
  }, [dialCode, phone]);

  const fieldErrors = useMemo(() => {
    const step1 = {
      type: !CUSTOMER_TYPES.includes(type) ? 'Select a customer type.' : '',
      name: validateCustomerName(name),
      email: validateBusinessEmail(email),
      phone: validatePhoneWithDialCode(phone, dialCode),
      country: validateCountryRegion(country),
      customerSegment: !customerSegment.trim() ? 'Please select a customer segment.' : '',
      gstTaxId: validateGstTaxId(gstTaxId, country),
      companyWebsite: validateWebsiteUrl(companyWebsite),
    };
    const streetTrim = streetAddress.trim();
    const streetErr = !streetTrim
      ? 'Street / warehouse address is required.'
      : streetTrim.length < 5 || (streetTrim.match(/[A-Za-z]/g) || []).length < 3 || isRandomOrRepetitiveText(streetTrim)
        ? 'Include street, road, or area name with door/plot number.'
        : '';
    const notesTrim = notes.trim();
    const notesErr = !notesTrim
      ? 'Customs & delivery notes are required.'
      : notesTrim.length < 8 || notesTrim.split(/\s+/).filter(Boolean).length < 2 || isRandomOrRepetitiveText(notesTrim)
        ? 'Enter brief clearance or delivery instructions (min 2 words).'
        : '';
    const billingErr = !billingSameAsHq
      ? !billingAddress.trim()
        ? 'Alternate billing address is required.'
        : billingAddress.trim().length < 6 || (billingAddress.trim().match(/[A-Za-z]/g) || []).length < 4
          ? 'Enter a valid billing street and city.'
          : ''
      : '';
    const step2 = {
      streetAddress: streetErr,
      city: validatePlaceText(city, 'City', 2),
      stateProvince: validatePlaceText(stateProvince, 'State / Province', 2),
      postalCode: validatePostalZip(postalCode, country),
      nearestPort: !nearestPort.trim() || nearestPort.trim().length < 4 || (nearestPort.match(/[A-Za-z]/g) || []).length < 3
        ? 'Select or enter a valid Port Hub.'
        : '',
      billingAddress: billingErr,
      notes: notesErr,
    };
    const creditErr = validateCreditLimitUsd(creditLimitUsd, type);
    const step3 = {
      industryVertical: validateIndustryText(industryVertical),
      status: status !== 'Active' && status !== 'Inactive' ? 'Select status.' : '',
      creditLimitUsd: creditErr,
      paymentTerms: !paymentTerms.trim() ? 'Select payment terms.' : '',
      accountManager: validatePlaceText(accountManager, 'Account manager name', 2),
      monthlyVolume: !monthlyVolume.trim() ? 'Select monthly shipping volume.' : '',
    };
    return { 1: step1, 2: step2, 3: step3 };
  }, [
    type,
    name,
    email,
    phone,
    dialCode,
    country,
    customerSegment,
    gstTaxId,
    companyWebsite,
    streetAddress,
    city,
    stateProvince,
    postalCode,
    nearestPort,
    billingSameAsHq,
    billingAddress,
    notes,
    industryVertical,
    status,
    creditLimitUsd,
    paymentTerms,
    accountManager,
    monthlyVolume,
  ]);

  const markTouched = (fieldKey) => {
    setTouchedFields((prev) => (prev[fieldKey] ? prev : { ...prev, [fieldKey]: true }));
  };

  const getFieldErr = (stepNum, fieldKey) => {
    const errText = fieldErrors[stepNum]?.[fieldKey] || '';
    return touchedFields[fieldKey] || stepAttempted[stepNum] ? errText : '';
  };

  const getFieldOk = (stepNum, fieldKey) => {
    const errText = fieldErrors[stepNum]?.[fieldKey] || '';
    return Boolean(!errText && (touchedFields[fieldKey] || stepAttempted[stepNum]));
  };

  const validateStep = (stepNumber) => {
    const errs = fieldErrors[stepNumber];
    if (!errs) return '';
    const firstMsg = Object.values(errs).find(Boolean);
    return firstMsg || '';
  };

  const resetWizardForm = () => {
    setActiveStep(1);
    setCreatedReceipt(null);
    setOpenMenu(null);
    setTouchedFields({});
    setStepAttempted({});
    setError('');
    setType('Corporate');
    setName('');
    setEmail('');
    setDialCode('+91');
    setPhone('');
    setCountry('');
    setCustomerSegment('');
    setGstTaxId('');
    setCompanyWebsite('');
    setStreetAddress('');
    setCity('');
    setStateProvince('');
    setPostalCode('');
    setNearestPort('');
    setBillingSameAsHq(true);
    setBillingAddress('');
    setNotes('');
    setIndustryVertical('');
    setStatus('');
    setCreditLimitUsd('');
    setPaymentTerms('');
    setAccountManager('');
    setMonthlyVolume('');
    setIsPremium(false);
    setReviewConfirmed(true);
    setCopiedKey('');
  };

  const handleCopyReviewValue = (key, text) => {
    if (!text) return;
    navigator.clipboard?.writeText?.(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? '' : curr)), 1600);
  };

  const currentPhoneRule = DIAL_PHONE_RULES[dialCode] || { min: 7, max: 13, label: '7–13 digits' };

  const handleSelectCountry = (val) => {
    setCountry(val);
    setOpenMenu(null);
    if (error) setError('');
    const preset = ADD_COUNTRY_PRESETS.find((c) => c.label === val);
    if (preset) {
      const nextRule = DIAL_PHONE_RULES[preset.dial] || { max: 13 };
      setDialCode(preset.dial);
      setPhone((p) => p.replace(/\D/g, '').slice(0, nextRule.max));
    }
  };

  const handleNextStep = () => {
    setStepAttempted((prev) => ({ ...prev, [activeStep]: true }));
    const err = validateStep(activeStep);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setOpenMenu(null);
    setActiveStep((prev) => Math.min(4, prev + 1));
  };

  const handleStepClick = (targetId) => {
    if (createdReceipt) return;
    if (targetId <= activeStep) {
      setError('');
      setOpenMenu(null);
      setActiveStep(targetId);
      return;
    }
    for (let s = 1; s < targetId; s += 1) {
      setStepAttempted((prev) => ({ ...prev, [s]: true }));
      const err = validateStep(s);
      if (err) {
        setActiveStep(s);
        setError(err);
        return;
      }
    }
    setError('');
    setOpenMenu(null);
    setActiveStep(targetId);
  };

  const handleSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (createdReceipt) return;
    if (activeStep < 4) {
      handleNextStep();
      return;
    }
    for (const s of [1, 2, 3]) {
      const stepErr = validateStep(s);
      if (stepErr) {
        setStepAttempted((prev) => ({ ...prev, [s]: true }));
        setActiveStep(s);
        setError(stepErr);
        return;
      }
    }
    if (!reviewConfirmed) {
      setError('Please confirm customer authorization sign-off before submitting.');
      return;
    }
    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: formattedPhone,
      location: resolvedLocation,
      country: country.trim(),
      region: resolvedRegion,
      type,
      status,
      isPremium,
      creditLimitUsd: String(creditLimitUsd).trim()
        ? Math.max(10000, Number(String(creditLimitUsd).replace(/[^\d]/g, '')) || 0)
        : 0,
      accountManager,
      gstTaxId: gstTaxId.trim(),
      companyWebsite: companyWebsite.trim(),
      customerSegment: customerSegment || (isPremium ? 'Priority VIP Tier' : `${type} Trade Account`),
      streetAddress: streetAddress.trim(),
      stateProvince: stateProvince.trim(),
      postalCode: postalCode.trim(),
      nearestPort: nearestPort.trim(),
      billingAddress: billingSameAsHq ? streetAddress.trim() || resolvedLocation : billingAddress.trim(),
      industryVertical,
      paymentTerms,
      monthlyVolume,
      notes: notes.trim() || `${industryVertical} customer onboarded via Add Customer wizard.`,
    };
    const created = onCreateCustomer?.(payload);
    setCreatedReceipt(
      created || {
        ...payload,
        customerId: nextCustomerCode,
      }
    );
    setError('');
  };

  const currentStepMeta = ADD_WIZARD_STEPS.find((s) => s.id === activeStep) || ADD_WIZARD_STEPS[0];
  const StepHeaderIcon = createdReceipt ? CheckCircle2 : currentStepMeta.Icon;

  const ctaLabel = createdReceipt
    ? 'View Customer Directory →'
    : activeStep === 1
      ? 'Next: Address Information'
      : activeStep === 2
        ? 'Next: Business Information'
        : activeStep === 3
          ? 'Next: Review & Submit'
          : 'Create Customer Account';

  return (
    <div className="kpl-add-cust-shell">
      <style>{`
        .kpl-add-cust-shell {
          width: 100%;
          max-width: 920px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .kpl-add-cust-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        .kpl-add-cust-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }
        @media (max-width: 820px) {
          .kpl-add-cust-grid-3,
          .kpl-add-cust-grid-2 {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      {/* ROW 1: 4-STEP INTERACTIVE ONBOARDING STEPPER */}
      <section
        aria-label="Add Customer Progress Steps"
        className="kpl-admin-card"
        style={{
          padding: '9px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        {ADD_WIZARD_STEPS.map((step, idx) => {
          const isCurrent = !createdReceipt && activeStep === step.id;
          const isDone = Boolean(createdReceipt) || activeStep > step.id;
          return (
            <React.Fragment key={step.id}>
              <motion.button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => handleStepClick(step.id)}
                style={{
                  position: 'relative',
                  border: 'none',
                  background: 'transparent',
                  padding: '6px 10px 9px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '9px',
                  cursor: createdReceipt ? 'default' : 'pointer',
                  borderRadius: '10px',
                }}
              >
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background:
                      isCurrent || isDone
                        ? 'linear-gradient(135deg, #FFA229 0%, #FF6B00 62%, #EA580C 100%)'
                        : '#94A3B8',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: '800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: isCurrent
                      ? '0 0 0 3px #FFEDD5, 0 4px 10px rgba(234, 88, 12, 0.28)'
                      : isDone
                        ? '0 2px 6px rgba(234, 88, 12, 0.22)'
                        : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isDone ? <Check size={13.5} strokeWidth={2.8} /> : step.id}
                </span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: isCurrent ? '800' : '600',
                    color: isCurrent ? '#0F172A' : isDone ? '#C2410C' : '#64748B',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.title}
                </span>
                {isCurrent && (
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

              {idx < ADD_WIZARD_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    minWidth: '20px',
                    height: '1.5px',
                    borderRadius: '9999px',
                    background: isDone
                      ? 'linear-gradient(90deg, #FB923C 0%, #FDBA74 100%)'
                      : '#E2E8F0',
                    transition: 'background 0.25s ease',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </section>

      {/* ROW 2: CENTERED BALANCED ONBOARDING FORM CARD */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <section
          aria-label="Customer Onboarding Form"
          className="kpl-admin-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            overflow: 'visible',
          }}
        >
            {/* Unified Website Orange Header Bar */}
            <div
              style={{
                borderRadius: '14px 14px 0 0',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                padding: '11px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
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
                  <StepHeaderIcon size={16} color="#FFFFFF" />
                </span>
                <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#FFFFFF' }}>
                  {createdReceipt ? 'Customer Account Created' : currentStepMeta.title}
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
                {createdReceipt ? `Assigned ${createdReceipt.customerId}` : `${nextCustomerCode} · Step ${activeStep}/4`}
              </span>
            </div>

            {/* Step Body Content */}
            <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: '13px', flex: 1 }}>
              {error && (
                <div
                  role="alert"
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#DC2626',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  {error}
                </div>
              )}

              {createdReceipt ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '4px 0' }}>
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #ECFDF5 0%, #FFF7ED 100%)',
                      border: '1px solid #BBF7D0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <CheckCircle2 size={20} color="#FFFFFF" />
                      </span>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                          {createdReceipt.name} onboarded smoothly
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: '#475569', marginTop: '2px' }}>
                          Customer ID {createdReceipt.customerId} is now live in the directory and audit trail.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={resetWizardForm}
                      style={{
                        padding: '7px 13px',
                        borderRadius: '9px',
                        border: '1px solid #FED7AA',
                        backgroundColor: '#FFFFFF',
                        color: '#C2410C',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Register Another Customer
                    </button>
                  </div>

                  <div className="kpl-add-cust-grid-3">
                    <div style={{ padding: '11px 13px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FAFBFD' }}>
                      <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>Primary Contact</div>
                      <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0F172A', marginTop: '3px', wordBreak: 'break-word' }}>
                        {createdReceipt.email}
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', marginTop: '2px' }}>
                        {createdReceipt.phone}
                      </div>
                    </div>
                    <div style={{ padding: '11px 13px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FAFBFD' }}>
                      <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>Region & Port Hub</div>
                      <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0F172A', marginTop: '3px' }}>
                        {createdReceipt.location}
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', marginTop: '2px' }}>
                        {createdReceipt.nearestPort}
                      </div>
                    </div>
                    <div style={{ padding: '11px 13px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FAFBFD' }}>
                      <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>Segment & Credit Line</div>
                      <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0F172A', marginTop: '3px' }}>
                        {createdReceipt.type} · {createdReceipt.isPremium ? 'VIP Tier' : 'Standard'}
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#EA580C', marginTop: '2px' }}>
                        {createdReceipt.creditLimitUsd > 0
                          ? `${formatCurrencyUsd(createdReceipt.creditLimitUsd)} (${createdReceipt.paymentTerms})`
                          : `Not set (${createdReceipt.paymentTerms})`}
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeStep === 1 ? (
                <>
                  {/* Step 1 Row 1: Customer Type, Customer Name, Email Address */}
                  <div className="kpl-add-cust-grid-3">
                    <CustomerDropdown
                      id="kpl-add-cust-type"
                      label="Customer Type"
                      required
                      leadingIcon={Building2}
                      triggerAriaLabel="Select Customer Type"
                      listboxAriaLabel="New Customer Type Options"
                      value={type}
                      options={CUSTOMER_TYPES}
                      isOpen={openMenu === 'type'}
                      onToggle={() => setOpenMenu((p) => (p === 'type' ? null : 'type'))}
                      onSelect={(opt) => {
                        setType(opt);
                        setOpenMenu(null);
                      }}
                    />

                    <div>
                      <label
                        htmlFor="kpl-add-cust-name"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Customer Name<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'name', Boolean(getFieldErr(1, 'name')), getFieldOk(1, 'name'))}>
                        <input
                          id="kpl-add-cust-name"
                          type="text"
                          value={name}
                          onFocus={() => setFocusedField('name')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('name');
                          }}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter customer name"
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(1, 'name') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(1, 'name') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'name')}
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="kpl-add-cust-email"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Email Address<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'email', Boolean(getFieldErr(1, 'email')), getFieldOk(1, 'email'))}>
                        <Mail size={14} color={getFieldErr(1, 'email') ? '#EF4444' : focusedField === 'email' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-email"
                          type="email"
                          value={email}
                          onFocus={() => setFocusedField('email')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('email');
                          }}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter email address"
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(1, 'email') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(1, 'email') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'email')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 1 Row 2: Phone Number, Country / Region, Customer Segment */}
                  <div className="kpl-add-cust-grid-3">
                    <div>
                      <label
                        htmlFor="kpl-add-cust-phone"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Phone Number<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={{ ...fieldShellStyle(focusedField === 'phone', Boolean(getFieldErr(1, 'phone')), getFieldOk(1, 'phone')), padding: '0 10px 0 8px', gap: '6px' }}>
                        <Phone size={13.5} color={getFieldErr(1, 'phone') ? '#EF4444' : focusedField === 'phone' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <div data-kpl-dropdown-root="true" style={{ position: 'relative', flexShrink: 0 }}>
                          <button
                            id="kpl-add-cust-dial"
                            type="button"
                            aria-label="Select phone country dial code"
                            aria-haspopup="listbox"
                            aria-expanded={openMenu === 'dial'}
                            onClick={() => setOpenMenu((p) => (p === 'dial' ? null : 'dial'))}
                            style={{
                              border: 'none',
                              background: '#F8FAFC',
                              borderRadius: '6px',
                              padding: '3px 6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              color: '#0F172A',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              cursor: 'pointer',
                            }}
                          >
                            <span>{dialCode}</span>
                            <ChevronDown size={11} color="#64748B" />
                          </button>
                          {openMenu === 'dial' && (
                            <div
                              role="listbox"
                              aria-label="Phone dial code options"
                              className="kpl-cust-scroll"
                              style={{
                                position: 'absolute',
                                top: 'calc(100% + 6px)',
                                left: 0,
                                width: '88px',
                                maxHeight: '180px',
                                overflowY: 'auto',
                                backgroundColor: '#FFFFFF',
                                borderRadius: '10px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 14px 30px rgba(15, 23, 42, 0.14)',
                                padding: '4px',
                                zIndex: 98,
                              }}
                            >
                              {ADD_DIAL_CODES.map((code) => (
                                <button
                                  key={code}
                                  type="button"
                                  role="option"
                                  aria-selected={dialCode === code}
                                  onClick={() => {
                                    const nextRule = DIAL_PHONE_RULES[code] || { max: 13 };
                                    setDialCode(code);
                                    setPhone((p) => p.replace(/\D/g, '').slice(0, nextRule.max));
                                    setOpenMenu(null);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    backgroundColor: dialCode === code ? '#FFF7ED' : 'transparent',
                                    color: dialCode === code ? '#C2410C' : '#0F172A',
                                    fontSize: '12px',
                                    fontWeight: dialCode === code ? '700' : '600',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {code}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <input
                          id="kpl-add-cust-phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={currentPhoneRule.max}
                          value={phone}
                          onFocus={() => setFocusedField('phone')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('phone');
                          }}
                          onChange={(e) => {
                            const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, currentPhoneRule.max);
                            setPhone(digitsOnly);
                            if (error) setError('');
                          }}
                          placeholder={`${currentPhoneRule.max}-digit number`}
                          style={fieldInputInnerStyle}
                        />
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            color: getFieldOk(1, 'phone') ? '#15803D' : '#94A3B8',
                            flexShrink: 0,
                          }}
                        >
                          {phone.length}/{currentPhoneRule.max}
                        </span>
                        {getFieldOk(1, 'phone') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(1, 'phone') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'phone')}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-region"
                        label="Country / Region"
                        required
                        hasError={Boolean(getFieldErr(1, 'country'))}
                        isValid={getFieldOk(1, 'country')}
                        leadingIcon={Globe}
                        placeholder="Select country"
                        triggerAriaLabel="Select Country / Region"
                        listboxAriaLabel="New Customer Region Options"
                        value={country}
                        options={ADD_COUNTRY_PRESETS.map((c) => c.label)}
                        isOpen={openMenu === 'region'}
                        onToggle={() => setOpenMenu((p) => (p === 'region' ? null : 'region'))}
                        onSelect={(opt) => {
                          if (opt) markTouched('country');
                          handleSelectCountry(opt);
                        }}
                        onManualEnter={() => {
                          setCountry('');
                          setOpenMenu(null);
                        }}
                        onManualChange={(val) => {
                          setCountry(val);
                          if (error) setError('');
                        }}
                        onManualBlur={() => markTouched('country')}
                        allowOther
                        otherOptionLabel="Other (Enter manually)"
                        otherPlaceholder="Enter country or region..."
                      />
                      {getFieldErr(1, 'country') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'country')}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-segment"
                        label="Customer Segment"
                        required
                        hasError={Boolean(getFieldErr(1, 'customerSegment'))}
                        isValid={getFieldOk(1, 'customerSegment')}
                        leadingIcon={Users}
                        placeholder="Select segment"
                        triggerAriaLabel="Select Customer Segment"
                        listboxAriaLabel="Customer Segment Tier Options"
                        value={customerSegment}
                        options={ADD_SEGMENT_TIERS}
                        isOpen={openMenu === 'segment'}
                        onToggle={() => setOpenMenu((p) => (p === 'segment' ? null : 'segment'))}
                        onSelect={(opt) => {
                          markTouched('customerSegment');
                          setCustomerSegment(opt);
                          if (opt === 'Priority VIP Tier' || opt === 'Enterprise Exporter') setIsPremium(true);
                          if (opt === 'SME Trade Account') setType('SME');
                          setOpenMenu(null);
                        }}
                      />
                      {getFieldErr(1, 'customerSegment') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'customerSegment')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 1 Row 3: GST / Tax ID, Company Website */}
                  <div className="kpl-add-cust-grid-2">
                    <div>
                      <label
                        htmlFor="kpl-add-cust-gst"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        GST / Tax ID<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'gst', Boolean(getFieldErr(1, 'gstTaxId')), getFieldOk(1, 'gstTaxId'))}>
                        <CreditCard size={14} color={getFieldErr(1, 'gstTaxId') ? '#EF4444' : focusedField === 'gst' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-gst"
                          type="text"
                          maxLength={country.toLowerCase() === 'india' ? 15 : 20}
                          value={gstTaxId}
                          onFocus={() => setFocusedField('gst')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('gstTaxId');
                          }}
                          onChange={(e) => {
                            const maxLen = country.toLowerCase() === 'india' ? 15 : 20;
                            setGstTaxId(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, maxLen));
                            if (error) setError('');
                          }}
                          placeholder={country.toLowerCase() === 'india' ? 'e.g. 27AABCU9603R1ZM' : 'e.g. GST-SG-9941'}
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(1, 'gstTaxId') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(1, 'gstTaxId') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'gstTaxId')}
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="kpl-add-cust-website"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Company Website
                      </label>
                      <div style={fieldShellStyle(focusedField === 'website', Boolean(getFieldErr(1, 'companyWebsite')), Boolean(companyWebsite.trim()) && getFieldOk(1, 'companyWebsite'))}>
                        <Link2 size={14} color={getFieldErr(1, 'companyWebsite') ? '#EF4444' : focusedField === 'website' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-website"
                          type="text"
                          value={companyWebsite}
                          onFocus={() => setFocusedField('website')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('companyWebsite');
                          }}
                          onChange={(e) => {
                            setCompanyWebsite(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter website (optional)"
                          style={fieldInputInnerStyle}
                        />
                        {Boolean(companyWebsite.trim()) && getFieldOk(1, 'companyWebsite') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(1, 'companyWebsite') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(1, 'companyWebsite')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Auto-Generated Customer ID Banner */}
                  <div
                    style={{
                      marginTop: '2px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#FFF7ED',
                      border: '1px solid #FED7AA',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: '600', color: '#334155' }}>
                      <span
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Info size={12} color="#FFFFFF" />
                      </span>
                      <span>A unique Customer ID will be generated automatically.</span>
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '800',
                        color: '#C2410C',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #FDBA74',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                      }}
                    >
                      Next ID: {nextCustomerCode}
                    </span>
                  </div>
                </>
              ) : activeStep === 2 ? (
                <>
                  <div className="kpl-add-cust-grid-2">
                    <div>
                      <label
                        htmlFor="kpl-add-cust-street"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Registered Street / Warehouse Address<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'street', Boolean(getFieldErr(2, 'streetAddress')), getFieldOk(2, 'streetAddress'))}>
                        <MapPin size={14} color={getFieldErr(2, 'streetAddress') ? '#EF4444' : focusedField === 'street' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-street"
                          type="text"
                          autoComplete="off"
                          value={streetAddress}
                          onFocus={() => setFocusedField('street')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('streetAddress');
                          }}
                          onChange={(e) => {
                            setStreetAddress(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="e.g. Plot 42, Harbor Trade Hub"
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(2, 'streetAddress') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(2, 'streetAddress') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(2, 'streetAddress')}
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="kpl-add-cust-loc"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        City<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'city', Boolean(getFieldErr(2, 'city')), getFieldOk(2, 'city'))}>
                        <Globe size={14} color={getFieldErr(2, 'city') ? '#EF4444' : focusedField === 'city' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-loc"
                          type="text"
                          autoComplete="off"
                          value={city}
                          onFocus={() => setFocusedField('city')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('city');
                          }}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="e.g. Mumbai or Singapore"
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(2, 'city') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(2, 'city') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(2, 'city')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="kpl-add-cust-grid-3">
                    <div>
                      <label
                        htmlFor="kpl-add-cust-state"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        State / Province<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'state', Boolean(getFieldErr(2, 'stateProvince')), getFieldOk(2, 'stateProvince'))}>
                        <input
                          id="kpl-add-cust-state"
                          type="text"
                          autoComplete="off"
                          value={stateProvince}
                          onFocus={() => setFocusedField('state')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('stateProvince');
                          }}
                          onChange={(e) => {
                            setStateProvince(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="e.g. Maharashtra"
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(2, 'stateProvince') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(2, 'stateProvince') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(2, 'stateProvince')}
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="kpl-add-cust-postal"
                        style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                      >
                        Postal / ZIP Code<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </label>
                      <div style={fieldShellStyle(focusedField === 'postal', Boolean(getFieldErr(2, 'postalCode')), getFieldOk(2, 'postalCode'))}>
                        <input
                          id="kpl-add-cust-postal"
                          type="text"
                          autoComplete="off"
                          maxLength={country.toLowerCase() === 'india' || country.toLowerCase() === 'singapore' ? 6 : 10}
                          value={postalCode}
                          onFocus={() => setFocusedField('postal')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('postalCode');
                          }}
                          onChange={(e) => {
                            const cLow = country.toLowerCase();
                            const maxP = cLow === 'india' || cLow === 'singapore' ? 6 : 10;
                            const cleaned = cLow === 'india' || cLow === 'singapore'
                              ? e.target.value.replace(/\D/g, '').slice(0, maxP)
                              : e.target.value.toUpperCase().replace(/[^A-Z0-9\s-]/g, '').slice(0, maxP);
                            setPostalCode(cleaned);
                            if (error) setError('');
                          }}
                          placeholder={country.toLowerCase() === 'india' ? 'e.g. 400001' : 'e.g. 018981'}
                          style={fieldInputInnerStyle}
                        />
                        {getFieldOk(2, 'postalCode') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(2, 'postalCode') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(2, 'postalCode')}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-port"
                        label="Nearest Port Hub"
                        required
                        placeholder="Select nearest port"
                        hasError={Boolean(getFieldErr(2, 'nearestPort'))}
                        isValid={getFieldOk(2, 'nearestPort')}
                        leadingIcon={Anchor}
                        triggerAriaLabel="Select Nearest Port Hub"
                        listboxAriaLabel="Nearest Port Options"
                        value={nearestPort}
                        options={ADD_PORT_PRESETS}
                        isOpen={openMenu === 'port'}
                        onToggle={() => setOpenMenu((p) => (p === 'port' ? null : 'port'))}
                        onSelect={(opt) => {
                          if (opt) markTouched('nearestPort');
                          setNearestPort(opt);
                          setOpenMenu(null);
                        }}
                        onManualEnter={() => {
                          setNearestPort('');
                          setOpenMenu(null);
                        }}
                        onManualChange={(val) => {
                          setNearestPort(val);
                          if (error) setError('');
                        }}
                        onManualBlur={() => markTouched('nearestPort')}
                        allowOther
                        otherOptionLabel="Other (Enter manually)"
                        otherPlaceholder="Enter Port & UN/LOCODE..."
                      />
                      {getFieldErr(2, 'nearestPort') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(2, 'nearestPort')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={billingSameAsHq}
                      onClick={() => setBillingSameAsHq((p) => !p)}
                      style={{
                        alignSelf: 'flex-start',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 12px',
                        borderRadius: '9px',
                        border: billingSameAsHq ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                        backgroundColor: billingSameAsHq ? '#FFF7ED' : '#FAFBFD',
                        color: billingSameAsHq ? '#C2410C' : '#475569',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      <CheckCircle2 size={14} color={billingSameAsHq ? '#EA580C' : '#94A3B8'} />
                      <span>Billing address same as headquarters</span>
                    </button>

                    {!billingSameAsHq && (
                      <div>
                        <label
                          htmlFor="kpl-add-cust-billing"
                          style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                        >
                          Alternate Billing Address<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                        </label>
                        <div style={fieldShellStyle(focusedField === 'billing', Boolean(getFieldErr(2, 'billingAddress')), getFieldOk(2, 'billingAddress'))}>
                          <input
                            id="kpl-add-cust-billing"
                            type="text"
                            value={billingAddress}
                            onFocus={() => setFocusedField('billing')}
                            onBlur={() => {
                              setFocusedField('');
                              markTouched('billingAddress');
                            }}
                            onChange={(e) => {
                              setBillingAddress(e.target.value);
                              if (error) setError('');
                            }}
                            placeholder="Enter alternate billing headquarters address..."
                            style={fieldInputInnerStyle}
                          />
                        </div>
                        {getFieldErr(2, 'billingAddress') && (
                          <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                            {getFieldErr(2, 'billingAddress')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="kpl-add-cust-notes"
                      style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                    >
                      Customs & Gate Delivery Notes<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                    </label>
                    <textarea
                      id="kpl-add-cust-notes"
                      rows={2}
                      value={notes}
                      onBlur={() => markTouched('notes')}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Specify customs clearance requirements, gate hours, or container handling notes..."
                      style={{
                        width: '100%',
                        borderRadius: '10px',
                        border: getFieldErr(2, 'notes') ? '1px solid #EF4444' : getFieldOk(2, 'notes') ? '1px solid #86EFAC' : '1px solid #E2E8F0',
                        padding: '9px 11px',
                        fontSize: '12.5px',
                        color: '#0F172A',
                        outline: 'none',
                        resize: 'vertical',
                      }}
                    />
                    {getFieldErr(2, 'notes') && (
                      <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                        {getFieldErr(2, 'notes')}
                      </div>
                    )}
                  </div>
                </>
              ) : activeStep === 3 ? (
                <>
                  {/* Relatable Step 1 & 2 Context Strip */}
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
                      fontSize: '11.5px',
                      fontWeight: '600',
                      color: '#334155',
                    }}
                  >
                    <span>
                      <strong style={{ color: '#0F172A' }}>{name.trim()}</strong> · {type} ({customerSegment})
                    </span>
                    <span style={{ color: '#C2410C', fontWeight: '700' }}>
                      {resolvedLocation} · Hub: {nearestPort}
                    </span>
                  </div>

                  <div className="kpl-add-cust-grid-2">
                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-industry"
                        label="Industry Vertical"
                        required
                        placeholder="Select industry"
                        hasError={Boolean(getFieldErr(3, 'industryVertical'))}
                        isValid={getFieldOk(3, 'industryVertical')}
                        leadingIcon={Briefcase}
                        triggerAriaLabel="Select Industry Vertical"
                        listboxAriaLabel="Industry Vertical Options"
                        value={industryVertical}
                        options={ADD_INDUSTRY_OPTIONS}
                        isOpen={openMenu === 'industry'}
                        onToggle={() => setOpenMenu((p) => (p === 'industry' ? null : 'industry'))}
                        onSelect={(opt) => {
                          if (opt) markTouched('industryVertical');
                          setIndustryVertical(opt);
                          setOpenMenu(null);
                        }}
                        onManualEnter={() => {
                          setIndustryVertical('');
                          setOpenMenu(null);
                        }}
                        onManualChange={(val) => {
                          setIndustryVertical(val);
                          if (error) setError('');
                        }}
                        onManualBlur={() => markTouched('industryVertical')}
                        allowOther
                        otherOptionLabel="Other (Enter manually)"
                        otherPlaceholder="Enter custom industry..."
                      />
                      {getFieldErr(3, 'industryVertical') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'industryVertical')}
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                        Initial Account Status<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="New Customer Status"
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}
                      >
                        {['Active', 'Inactive'].map((stOpt) => {
                          const selected = status === stOpt;
                          return (
                            <button
                              key={stOpt}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setStatus(stOpt)}
                              style={{
                                height: '40px',
                                borderRadius: '10px',
                                border: selected ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                                backgroundColor: selected ? '#FFF7ED' : '#FAFBFD',
                                color: selected ? '#C2410C' : '#475569',
                                fontSize: '12.5px',
                                fontWeight: selected ? '800' : '600',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '7px',
                                cursor: 'pointer',
                              }}
                            >
                              <span
                                style={{
                                  width: '7px',
                                  height: '7px',
                                  borderRadius: '50%',
                                  backgroundColor: stOpt === 'Active' ? '#16A34A' : '#EF4444',
                                }}
                              />
                              <span>{stOpt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {getFieldErr(3, 'status') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'status')}
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '5px' }}>
                        <label
                          htmlFor="kpl-add-cust-credit"
                          style={{ fontSize: '11.5px', fontWeight: '700', color: '#334155' }}
                        >
                          Credit Limit (USD)
                        </label>
                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                          {['50000', '150000', '250000', '500000'].map((presetVal) => {
                            const active = String(creditLimitUsd) === presetVal;
                            return (
                              <button
                                key={presetVal}
                                type="button"
                                onClick={() => {
                                  markTouched('creditLimitUsd');
                                  setCreditLimitUsd(active ? '' : presetVal);
                                }}
                                style={{
                                  padding: '1.5px 6px',
                                  borderRadius: '6px',
                                  border: active ? '1px solid #FB923C' : '1px solid #E2E8F0',
                                  backgroundColor: active ? '#FFF7ED' : '#F8FAFC',
                                  color: active ? '#C2410C' : '#64748B',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  cursor: 'pointer',
                                }}
                              >
                                ${Number(presetVal) / 1000}k
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div style={fieldShellStyle(focusedField === 'credit', Boolean(getFieldErr(3, 'creditLimitUsd')), Boolean(String(creditLimitUsd).trim()) && getFieldOk(3, 'creditLimitUsd'))}>
                        <DollarSign size={14} color={getFieldErr(3, 'creditLimitUsd') ? '#EF4444' : focusedField === 'credit' ? '#EA580C' : '#64748B'} style={{ flexShrink: 0 }} />
                        <input
                          id="kpl-add-cust-credit"
                          type="text"
                          inputMode="numeric"
                          maxLength={8}
                          value={creditLimitUsd}
                          onFocus={() => setFocusedField('credit')}
                          onBlur={() => {
                            setFocusedField('');
                            markTouched('creditLimitUsd');
                          }}
                          onChange={(e) => {
                            setCreditLimitUsd(e.target.value.replace(/\D/g, '').slice(0, 8));
                            if (error) setError('');
                          }}
                          placeholder="e.g. 150000 (optional)"
                          style={{ ...fieldInputInnerStyle, fontWeight: '700' }}
                        />
                        {Boolean(creditLimitUsd) && !Number.isNaN(Number(creditLimitUsd)) && Number(creditLimitUsd) > 0 && (
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#EA580C', flexShrink: 0 }}>
                            {formatCurrencyUsd(Number(creditLimitUsd))}
                          </span>
                        )}
                        {Boolean(String(creditLimitUsd).trim()) && getFieldOk(3, 'creditLimitUsd') && <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0 }} />}
                      </div>
                      {getFieldErr(3, 'creditLimitUsd') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'creditLimitUsd')}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-terms"
                        label="Payment Terms"
                        required
                        placeholder="Select payment terms"
                        hasError={Boolean(getFieldErr(3, 'paymentTerms'))}
                        isValid={getFieldOk(3, 'paymentTerms')}
                        triggerAriaLabel="Select Payment Terms"
                        listboxAriaLabel="Payment Terms Options"
                        value={paymentTerms}
                        options={ADD_PAYMENT_TERMS}
                        isOpen={openMenu === 'terms'}
                        onToggle={() => setOpenMenu((p) => (p === 'terms' ? null : 'terms'))}
                        onSelect={(opt) => {
                          markTouched('paymentTerms');
                          setPaymentTerms(opt);
                          setOpenMenu(null);
                        }}
                      />
                      {getFieldErr(3, 'paymentTerms') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'paymentTerms')}
                        </div>
                      )}
                    </div>

                    <div>
                      <CustomerDropdown
                        id="kpl-add-cust-manager"
                        label="Assigned Account Manager"
                        required
                        placeholder="Select account manager"
                        hasError={Boolean(getFieldErr(3, 'accountManager'))}
                        isValid={getFieldOk(3, 'accountManager')}
                        leadingIcon={Users}
                        triggerAriaLabel="Select Assigned Account Manager"
                        listboxAriaLabel="Account Manager Options"
                        value={accountManager}
                        options={ADD_MANAGER_PROFILES.map((m) => ({
                          value: m.name,
                          meta: m.regions.includes(resolvedRegion) ? `${m.specialty} · Recommended` : m.specialty,
                          highlight: m.regions.includes(resolvedRegion) || (isPremium && m.regions.includes('VIP')),
                        }))}
                        isOpen={openMenu === 'manager'}
                        onToggle={() => setOpenMenu((p) => (p === 'manager' ? null : 'manager'))}
                        onSelect={(opt) => {
                          if (opt) markTouched('accountManager');
                          setAccountManager(opt);
                          setOpenMenu(null);
                        }}
                        onManualEnter={() => {
                          setAccountManager('');
                          setOpenMenu(null);
                        }}
                        onManualChange={(val) => {
                          setAccountManager(val);
                          if (error) setError('');
                        }}
                        onManualBlur={() => markTouched('accountManager')}
                        allowOther
                        otherOptionLabel="Other (Enter manually)"
                        otherPlaceholder="Enter manager name (e.g. Rohan Sharma)..."
                      />
                      {getFieldErr(3, 'accountManager') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'accountManager')}
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                        Est. Monthly Volume<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px' }}>
                        {ADD_VOLUME_OPTIONS.map((vol) => {
                          const selected = monthlyVolume === vol;
                          return (
                            <button
                              key={vol}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                markTouched('monthlyVolume');
                                setMonthlyVolume(vol);
                              }}
                              style={{
                                height: '40px',
                                borderRadius: '9px',
                                border: selected ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                                backgroundColor: selected ? '#FFF7ED' : '#FAFBFD',
                                color: selected ? '#C2410C' : '#475569',
                                fontSize: '11px',
                                fontWeight: selected ? '800' : '600',
                                cursor: 'pointer',
                                padding: '0 4px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {vol}
                            </button>
                          );
                        })}
                      </div>
                      {getFieldErr(3, 'monthlyVolume') && (
                        <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>
                          {getFieldErr(3, 'monthlyVolume')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interactive Premium VIP Account Toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isPremium}
                    onClick={() => setIsPremium((p) => !p)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '11px',
                      border: isPremium ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: isPremium ? '#FFF7ED' : '#FAFBFD',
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
                          background: isPremium
                            ? 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)'
                            : '#E2E8F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Star size={15} fill={isPremium ? '#FFFFFF' : 'none'} color={isPremium ? '#FFFFFF' : '#64748B'} />
                      </span>
                      <span>
                        <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                          Premium VIP Account Tier
                        </div>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748B' }}>
                          Priority vessel space allocation & expedited customs desk support
                        </div>
                      </span>
                    </span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: '800',
                        color: isPremium ? '#C2410C' : '#64748B',
                        backgroundColor: '#FFFFFF',
                        border: isPremium ? '1px solid #FDBA74' : '1px solid #CBD5E1',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                      }}
                    >
                      {isPremium ? 'Active · VIP' : 'Standard'}
                    </span>
                  </button>
                </>
              ) : (
                /* Step 4: Executive Interactive Review & Submit */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Executive Customer Identity & Live Tier/Status Controls */}
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)',
                      border: '1px solid #FED7AA',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '12px',
                          background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                          boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
                          color: '#FFFFFF',
                          fontSize: '15px',
                          fontWeight: '800',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {name.trim().slice(0, 2).toUpperCase() || 'NC'}
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                            {name.trim() || 'New Trade Customer'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyReviewValue('id', nextCustomerCode)}
                            title="Copy Customer ID"
                            style={{
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              border: '1px solid #FDBA74',
                              backgroundColor: '#FFFFFF',
                              color: copiedKey === 'id' ? '#15803D' : '#C2410C',
                              fontSize: '11px',
                              fontWeight: '800',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                            }}
                          >
                            <span>{copiedKey === 'id' ? 'Copied!' : nextCustomerCode}</span>
                            {copiedKey === 'id' ? <Check size={10.5} /> : <Copy size={10.5} />}
                          </button>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
                          {type} · {customerSegment} · {resolvedRegion} Region
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={status === 'Active'}
                        aria-label="Toggle initial customer status"
                        onClick={() => setStatus((s) => (s === 'Active' ? 'Inactive' : 'Active'))}
                        title="Click to toggle initial status"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '700',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          backgroundColor: status === 'Active' ? '#ECFDF5' : '#FEF2F2',
                          color: status === 'Active' ? '#15803D' : '#DC2626',
                          border: `1px solid ${status === 'Active' ? '#BBF7D0' : '#FECACA'}`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          cursor: 'pointer',
                        }}
                      >
                        <span
                          style={{
                            width: '6.5px',
                            height: '6.5px',
                            borderRadius: '50%',
                            backgroundColor: status === 'Active' ? '#16A34A' : '#EF4444',
                          }}
                        />
                        <span>{status}</span>
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPremium}
                        aria-label="Toggle VIP Tier in Review"
                        onClick={() => setIsPremium((p) => !p)}
                        title="Click to switch VIP Tier"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '800',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          backgroundColor: isPremium ? '#FFF7ED' : '#F8FAFC',
                          color: isPremium ? '#C2410C' : '#64748B',
                          border: isPremium ? '1px solid #FDBA74' : '1px solid #E2E8F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        <Star size={11.5} fill={isPremium ? '#EA580C' : 'none'} color={isPremium ? '#EA580C' : '#64748B'} />
                        <span>{isPremium ? 'VIP Tier' : 'Standard Tier'}</span>
                      </button>

                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          backgroundColor: '#ECFDF5',
                          color: '#15803D',
                          border: '1px solid #BBF7D0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <CheckCircle2 size={12} />
                        <span>All Steps Verified</span>
                      </span>
                    </div>
                  </div>

                  {/* Three Structured Interactive Section Summary Cards */}
                  <div className="kpl-add-cust-grid-3">
                    {/* Card 1: Customer Details */}
                    <div
                      style={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div
                        style={{
                          padding: '9px 12px',
                          borderBottom: '1px solid #F1F5F9',
                          backgroundColor: '#FAFBFD',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <UserPlus size={12} color="#EA580C" />
                          </span>
                          <span>1. Customer Details</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveStep(1)}
                          style={{
                            padding: '3px 9px',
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
                          <Pencil size={10.5} />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div style={{ padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11.5px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Email</span>
                          <button
                            type="button"
                            onClick={() => handleCopyReviewValue('email', email.trim())}
                            title="Copy email"
                            style={{
                              border: 'none',
                              background: 'none',
                              padding: 0,
                              color: copiedKey === 'email' ? '#15803D' : '#0F172A',
                              fontWeight: '700',
                              fontSize: '11.5px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                              wordBreak: 'break-word',
                              textAlign: 'right',
                            }}
                          >
                            <span>{email}</span>
                            {copiedKey === 'email' ? <Check size={11} color="#16A34A" /> : <Copy size={11} color="#94A3B8" />}
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Phone</span>
                          <span style={{ color: '#0F172A', fontWeight: '700' }}>{formattedPhone}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>GST / Tax ID</span>
                          <span style={{ color: '#0F172A', fontWeight: '700', fontFamily: 'monospace' }}>{gstTaxId}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Segment</span>
                          <span style={{ color: '#334155', fontWeight: '600', textAlign: 'right' }}>{customerSegment}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Website</span>
                          <span style={{ color: companyWebsite.trim() ? '#C2410C' : '#94A3B8', fontWeight: '600', textAlign: 'right', wordBreak: 'break-all' }}>
                            {companyWebsite.trim() || 'Optional — Not set'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Address & Port */}
                    <div
                      style={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div
                        style={{
                          padding: '9px 12px',
                          borderBottom: '1px solid #F1F5F9',
                          backgroundColor: '#FAFBFD',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MapPin size={12} color="#EA580C" />
                          </span>
                          <span>2. Address & Port</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveStep(2)}
                          style={{
                            padding: '3px 9px',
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
                          <Pencil size={10.5} />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div style={{ padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11.5px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600', flexShrink: 0 }}>Street</span>
                          <span style={{ color: '#0F172A', fontWeight: '700', textAlign: 'right' }}>{streetAddress}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>City / State</span>
                          <span style={{ color: '#0F172A', fontWeight: '700', textAlign: 'right' }}>{city}, {stateProvince}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Postal / Country</span>
                          <span style={{ color: '#334155', fontWeight: '600', textAlign: 'right' }}>{postalCode} · {country}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Port Hub</span>
                          <span style={{ padding: '2px 7px', borderRadius: '6px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', color: '#C2410C', fontSize: '11px', fontWeight: '700' }}>
                            {nearestPort}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600', flexShrink: 0 }}>Notes</span>
                          <span style={{ color: '#475569', fontWeight: '500', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '210px' }} title={notes}>
                            {billingSameAsHq ? notes : `Billing: ${billingAddress}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Business Terms */}
                    <div
                      style={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div
                        style={{
                          padding: '9px 12px',
                          borderBottom: '1px solid #F1F5F9',
                          backgroundColor: '#FAFBFD',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Briefcase size={12} color="#EA580C" />
                          </span>
                          <span>3. Business Terms</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveStep(3)}
                          style={{
                            padding: '3px 9px',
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
                          <Pencil size={10.5} />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div style={{ padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11.5px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Credit Limit</span>
                          <span style={{ color: String(creditLimitUsd).trim() ? '#EA580C' : '#64748B', fontWeight: '800', fontSize: '12.5px' }}>
                            {String(creditLimitUsd).trim()
                              ? `${formatCurrencyUsd(Number(String(creditLimitUsd).replace(/[^\d]/g, '')) || 0)} USD`
                              : 'Optional — Not set'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Industry</span>
                          <span style={{ color: '#0F172A', fontWeight: '700', textAlign: 'right' }}>{industryVertical}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Payment Terms</span>
                          <span style={{ color: '#0F172A', fontWeight: '700' }}>{paymentTerms}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Monthly Volume</span>
                          <span style={{ color: '#334155', fontWeight: '700' }}>{monthlyVolume}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>Account Manager</span>
                          <span style={{ color: '#0F172A', fontWeight: '700' }}>{accountManager}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Compliance Authorization & Audit Trail Sign-Off */}
                  <div
                    style={{
                      padding: '11px 14px',
                      borderRadius: '11px',
                      border: reviewConfirmed ? '1px solid #FED7AA' : '1px solid #FCA5A5',
                      backgroundColor: reviewConfirmed ? '#FFF7ED' : '#FEF2F2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={reviewConfirmed}
                      onClick={() => {
                        setReviewConfirmed((c) => !c);
                        if (error) setError('');
                      }}
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '9px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '5px',
                          background: reviewConfirmed
                            ? 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)'
                            : '#FFFFFF',
                          border: reviewConfirmed ? 'none' : '1.5px solid #DC2626',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {reviewConfirmed && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
                        I verify customer KYB, port hub, and credit authorization details for {nextCustomerCode}.
                      </span>
                    </button>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      {['Identity & Tax OK', 'Port Route Verified', 'Audit Log Ready'].map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '10.5px',
                            fontWeight: '700',
                            color: '#15803D',
                            backgroundColor: '#ECFDF5',
                            border: '1px solid #BBF7D0',
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Check size={10} />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

        {/* ROW 3: WIZARD ACTION FOOTER */}
        <section
          aria-label="Onboarding Navigation Controls"
          className="kpl-admin-card"
          style={{
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            {activeStep > 1 && !createdReceipt && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setOpenMenu(null);
                  setActiveStep((p) => Math.max(1, p - 1));
                }}
                style={{
                  padding: '8.5px 16px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                resetWizardForm();
                onViewCustomers?.();
              }}
              style={{
                padding: '8.5px 16px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
              <span>Cancel</span>
            </button>
          </div>

          {createdReceipt ? (
            <motion.button
              key="view-cust-dir-btn"
              type="button"
              onClick={() => {
                resetWizardForm();
                onViewCustomers?.();
              }}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              style={{
                padding: '9.5px 20px',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF9429 0%, #F97316 58%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(234, 88, 12, 0.3)',
              }}
            >
              <span>{ctaLabel}</span>
            </motion.button>
          ) : (
            <motion.button
              key="wizard-next-submit-btn"
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              style={{
                padding: '9.5px 20px',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF9429 0%, #F97316 58%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(234, 88, 12, 0.3)',
              }}
            >
              <span>{ctaLabel}</span>
              <ArrowRight size={15} />
            </motion.button>
          )}
        </section>
      </form>
    </div>
  );
};

const SEGMENT_PORTFOLIO_BASELINE = {
  Corporate: 980,
  SME: 1140,
  Individual: 730,
};

const SEGMENT_SEED_COUNTS = CUSTOMER_DIRECTORY_SEED.reduce(
  (acc, item) => {
    if (acc[item.type] !== undefined) acc[item.type] += 1;
    return acc;
  },
  { Corporate: 0, SME: 0, Individual: 0 }
);

const SEGMENT_SERIES_META = [
  { key: 'Corporate', label: 'Corporate', color: '#2563EB', softBg: '#EFF6FF', border: '#BFDBFE' },
  { key: 'SME', label: 'SME', color: '#EA580C', softBg: '#FFF7ED', border: '#FED7AA' },
  { key: 'Individual', label: 'Individual', color: '#16A34A', softBg: '#ECFDF5', border: '#BBF7D0' },
];

const SEGMENT_OVERVIEW_MONTHS = [
  { month: 'Jan', Corporate: 490, SME: 330, Individual: 190 },
  { month: 'Feb', Corporate: 520, SME: 355, Individual: 210 },
  { month: 'Mar', Corporate: 555, SME: 385, Individual: 230 },
  { month: 'Apr', Corporate: 605, SME: 420, Individual: 255 },
  { month: 'May', Corporate: 645, SME: 450, Individual: 275 },
  { month: 'Jun', Corporate: 680, SME: 475, Individual: 295 },
  { month: 'Jul', Corporate: 710, SME: 495, Individual: 315 },
  { month: 'Aug', Corporate: 740, SME: 508, Individual: 332 },
  { month: 'Sep', Corporate: 765, SME: 505, Individual: 342 },
  { month: 'Oct', Corporate: 805, SME: 528, Individual: 358 },
  { month: 'Nov', Corporate: 845, SME: 546, Individual: 352 },
  { month: 'Dec', Corporate: 885, SME: 568, Individual: 350 },
];

export const DEFAULT_SEGMENTS_META = [
  {
    id: 'Corporate',
    name: 'Corporate',
    description: 'Large enterprises and multinational clients',
    growthRate: '7.1%',
    sparkline: [22, 19, 17, 13, 14, 10, 7, 4],
    color: '#2563EB',
    softBg: '#EFF6FF',
    border: '#BFDBFE',
    iconKey: 'building',
    isCustom: false,
  },
  {
    id: 'SME',
    name: 'SME',
    description: 'Small and medium businesses',
    growthRate: '9.3%',
    sparkline: [23, 21, 18, 16, 13, 12, 8, 5],
    color: '#EA580C',
    softBg: '#FFF7ED',
    border: '#FED7AA',
    iconKey: 'store',
    isCustom: false,
  },
  {
    id: 'Individual',
    name: 'Individual',
    description: 'Individual customers',
    growthRate: '6.5%',
    sparkline: [22, 20, 17, 15, 16, 11, 12, 8],
    color: '#16A34A',
    softBg: '#ECFDF5',
    border: '#BBF7D0',
    iconKey: 'user',
    isCustom: false,
  },
];

const SEGMENT_PORTFOLIO_ACCOUNTS_SEED = [
  {
    id: 'seg-ext-sme-1',
    customerId: 'CUST-2104',
    name: 'Pacific Harvest Exim',
    email: 'trade@pacificharvest.au',
    phone: '+61 2 9812 4401',
    location: 'Melbourne, Australia',
    region: 'Australia',
    type: 'SME',
    status: 'Active',
    isPremium: true,
    totalShipments: 34,
    totalSpendUsd: 92400,
    lastShipment: 'Oct 29, 2025',
    creditLimitUsd: 140000,
    accountManager: 'Vikram Rao',
    notes: 'Perishable cold-chain exporter on Melbourne -> Singapore sea corridor.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-sme-2',
    customerId: 'CUST-2112',
    name: 'MedCoast Textiles Ltd',
    email: 'ops@medcoasttextiles.eu',
    phone: '+31 10 492 8820',
    location: 'Rotterdam, Netherlands',
    region: 'Europe',
    type: 'SME',
    status: 'Active',
    isPremium: false,
    totalShipments: 22,
    totalSpendUsd: 68900,
    lastShipment: 'Oct 27, 2025',
    creditLimitUsd: 110000,
    accountManager: 'Ananya Mehta',
    notes: 'Regular FCL apparel consignments via Antwerp and Rotterdam hubs.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-sme-3',
    customerId: 'CUST-2119',
    name: 'Deccan Spice Corridors',
    email: 'dispatch@deccanspice.in',
    phone: '+91 98401 77210',
    location: 'Chennai, India',
    region: 'Asia',
    type: 'SME',
    status: 'Active',
    isPremium: true,
    totalShipments: 29,
    totalSpendUsd: 79200,
    lastShipment: 'Oct 30, 2025',
    creditLimitUsd: 135000,
    accountManager: 'Vikram Rao',
    notes: 'Priority agricultural commodity consolidations through Chennai port.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-sme-4',
    customerId: 'CUST-2125',
    name: 'Andes Timber & Craft',
    email: 'shipping@andestimber.us',
    phone: '+1 305 642 1980',
    location: 'Miami, USA',
    region: 'North America',
    type: 'SME',
    status: 'Inactive',
    isPremium: false,
    totalShipments: 11,
    totalSpendUsd: 31500,
    lastShipment: 'Sep 14, 2025',
    creditLimitUsd: 85000,
    accountManager: 'Karan Shah',
    notes: 'Seasonal timber shipments paused pending Q4 customs broker renewal.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-ind-1',
    customerId: 'CUST-3041',
    name: 'Claire Laurent Imports',
    email: 'claire@laurentdesign.fr',
    phone: '+33 1 4268 9012',
    location: 'Paris, France',
    region: 'Europe',
    type: 'Individual',
    status: 'Active',
    isPremium: true,
    totalShipments: 14,
    totalSpendUsd: 34900,
    lastShipment: 'Oct 28, 2025',
    creditLimitUsd: 60000,
    accountManager: 'Ananya Mehta',
    notes: 'Independent interior decor gallery sourcing bespoke ceramics by air express.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-ind-2',
    customerId: 'CUST-3056',
    name: 'Arjun Solo Freight',
    email: 'arjun.freight@solotrade.in',
    phone: '+91 98204 51092',
    location: 'Mumbai, India',
    region: 'Asia',
    type: 'Individual',
    status: 'Active',
    isPremium: false,
    totalShipments: 9,
    totalSpendUsd: 21800,
    lastShipment: 'Oct 24, 2025',
    creditLimitUsd: 38000,
    accountManager: 'Vikram Rao',
    notes: 'Solo machinery trader utilizing weekly LCL sailings from INBOM.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-ind-3',
    customerId: 'CUST-3064',
    name: 'Elena Moretti Studio',
    email: 'studio@elenamoretti.it',
    phone: '+39 02 8941 2201',
    location: 'Milan, Italy',
    region: 'Europe',
    type: 'Individual',
    status: 'Active',
    isPremium: true,
    totalShipments: 16,
    totalSpendUsd: 42600,
    lastShipment: 'Oct 31, 2025',
    creditLimitUsd: 65000,
    accountManager: 'Ananya Mehta',
    notes: 'Boutique artisanal leather exporter with priority customs clearance.',
    isPortfolioSample: true,
  },
  {
    id: 'seg-ext-ind-4',
    customerId: 'CUST-3078',
    name: 'Liam O\'Connor Craft',
    email: 'liam@oconnorcraft.ca',
    phone: '+1 416 782 3390',
    location: 'Toronto, Canada',
    region: 'North America',
    type: 'Individual',
    status: 'Inactive',
    isPremium: false,
    totalShipments: 6,
    totalSpendUsd: 14200,
    lastShipment: 'Aug 22, 2025',
    creditLimitUsd: 25000,
    accountManager: 'Karan Shah',
    notes: 'Seasonal woodworking consignee scheduled for winter restock.',
    isPortfolioSample: true,
  },
];

const SEGMENT_EXTRA_SEED_COUNTS = SEGMENT_PORTFOLIO_ACCOUNTS_SEED.reduce(
  (acc, item) => {
    if (acc[item.type] !== undefined) acc[item.type] += 1;
    return acc;
  },
  { Corporate: 0, SME: 0, Individual: 0 }
);

const SEGMENT_SPARKLINE_PRESETS = [
  [23, 21, 18, 16, 13, 10, 7, 4],
  [22, 19, 19, 15, 12, 9, 8, 5],
];

const SEGMENT_ACCENT_PALETTE = [
  { color: '#EA580C', label: 'Orange', softBg: '#FFF7ED', border: '#FED7AA' },
  { color: '#2563EB', label: 'Royal Blue', softBg: '#EFF6FF', border: '#BFDBFE' },
  { color: '#16A34A', label: 'Emerald', softBg: '#ECFDF5', border: '#BBF7D0' },
  { color: '#7C3AED', label: 'Violet', softBg: '#F5F3FF', border: '#DDD6FE' },
];

const SEGMENT_ICON_OPTIONS = [
  { key: 'award', label: 'Priority' },
  { key: 'building', label: 'Enterprise' },
  { key: 'store', label: 'Commerce' },
  { key: 'ship', label: 'Maritime' },
  { key: 'globe', label: 'Global' },
];

const renderSegmentGlyph = (iconKey, color, size = 15) => {
  if (iconKey === 'store') return <Store size={size} color={color} />;
  if (iconKey === 'user') return <Users size={size} color={color} />;
  if (iconKey === 'award') return <Award size={size} color={color} />;
  if (iconKey === 'ship') return <Ship size={size} color={color} />;
  if (iconKey === 'globe') return <Globe size={size} color={color} />;
  return <Building2 size={size} color={color} />;
};

const SegmentSparkline = ({ points, color, uid }) => {
  const safePts = Array.isArray(points) && points.length > 1 ? points : [22, 18, 15, 11, 8, 5];
  const width = 92;
  const height = 26;
  const coords = safePts.map((y, idx) => {
    const x = (idx / (safePts.length - 1)) * (width - 8) + 4;
    return [x, Math.max(3, Math.min(height - 3, y))];
  });
  const linePath = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaPath = `${coords[0][0].toFixed(1)},${height} ${linePath} ${coords[coords.length - 1][0].toFixed(1)},${height}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id={`kpl-spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.24" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon points={areaPath} fill={`url(#kpl-spark-${uid})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePath}
      />
    </svg>
  );
};

/**
 * SUBVIEW 3: Customer Segments Analytics & Tier Management
 */
export const AdminCustomerSegmentsView = ({
  customers,
  segmentDefinitions: controlledSegmentDefinitions,
  onChangeSegmentDefinitions,
  onTogglePremium,
  onChangeType,
  onInspectCustomer,
  onRecordSegmentActivity,
  onShowToast,
  onOpenViewCustomers,
}) => {
  const [localSegmentDefinitions, setLocalSegmentDefinitions] = useState(DEFAULT_SEGMENTS_META);
  const segmentDefinitions = controlledSegmentDefinitions || localSegmentDefinitions;
  const setSegmentDefinitions = onChangeSegmentDefinitions || setLocalSegmentDefinitions;
  const [portfolioExtras, setPortfolioExtras] = useState(SEGMENT_PORTFOLIO_ACCOUNTS_SEED);
  const [selectedSegmentId, setSelectedSegmentId] = useState(null);
  const [hoveredKpiId, setHoveredKpiId] = useState(null);
  const [hoveredChartIdx, setHoveredChartIdx] = useState(null);
  const [hoveredSeries, setHoveredSeries] = useState(null);
  const [hoveredDistId, setHoveredDistId] = useState(null);
  const [hoveredSegRowId, setHoveredSegRowId] = useState(null);
  const [visibleSeries, setVisibleSeries] = useState({ Corporate: true, SME: true, Individual: true });
  const [chartPeriod, setChartPeriod] = useState('Last 12 Months');
  const [chartMode, setChartMode] = useState('area'); // 'area' | 'line'
  const [distMetric, setDistMetric] = useState('accounts'); // 'accounts' | 'spend'
  const [forecastHorizon, setForecastHorizon] = useState('90d'); // '30d' | '90d'
  const [openMenu, setOpenMenu] = useState(null); // 'period' | 'export' | 'segRegion' | `row:${id}`
  const [rowMenuAnchor, setRowMenuAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredQuickAct, setHoveredQuickAct] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState('Live sync active');

  // Interactive Segment Modals
  const [detailSegmentId, setDetailSegmentId] = useState(null);
  const [detailSearch, setDetailSearch] = useState('');
  const [detailStatusFilter, setDetailStatusFilter] = useState('All'); // 'All' | 'Active' | 'VIP'
  const [isUpgradeQueueOpen, setIsUpgradeQueueOpen] = useState(false);
  const [queuePathFilter, setQueuePathFilter] = useState('All'); // 'All' | 'SME' | 'Individual'
  const [queueSearch, setQueueSearch] = useState('');
  const [segmentFormModal, setSegmentFormModal] = useState(null); // { mode: 'create' | 'edit', segment?: object }
  const [segFormName, setSegFormName] = useState('');
  const [segFormDesc, setSegFormDesc] = useState('');
  const [segFormCount, setSegFormCount] = useState('45');
  const [segFormColor, setSegFormColor] = useState('#EA580C');
  const [segFormIcon, setSegFormIcon] = useState('award');
  const [segFormRegion, setSegFormRegion] = useState('All Regions');
  const [segFormTouched, setSegFormTouched] = useState({});
  const [segFormAttempted, setSegFormAttempted] = useState(false);
  const [deleteTargetSeg, setDeleteTargetSeg] = useState(null);

  const handleToggleRowMenu = (e, seg) => {
    const rowMenuId = `row:${seg.id}`;
    if (openMenu === rowMenuId) {
      setOpenMenu(null);
      setRowMenuAnchor(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuH = seg.isCustom ? 168 : 124;
    const openUp = typeof window !== 'undefined' && rect.bottom + 8 + menuH > window.innerHeight;
    setRowMenuAnchor({
      seg,
      top: rect.bottom + 4,
      bottom: typeof window !== 'undefined' ? window.innerHeight - rect.top + 4 : 60,
      right: typeof window !== 'undefined' ? Math.max(12, window.innerWidth - rect.right) : 16,
      openUp,
    });
    setOpenMenu(rowMenuId);
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (openMenu && !e.target?.closest?.('[data-kpl-seg-menu-root="true"]') && !e.target?.closest?.('[data-kpl-dropdown-root="true"]')) {
        setOpenMenu(null);
        setRowMenuAnchor(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        if (openMenu) {
          setOpenMenu(null);
          setRowMenuAnchor(null);
        }
        else if (deleteTargetSeg) setDeleteTargetSeg(null);
        else if (segmentFormModal) setSegmentFormModal(null);
        else if (isUpgradeQueueOpen) setIsUpgradeQueueOpen(false);
        else if (detailSegmentId) setDetailSegmentId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenu, deleteTargetSeg, segmentFormModal, isUpgradeQueueOpen, detailSegmentId]);

  const handleWorkspaceChangeType = (cust, nextTier) => {
    if (!cust || cust.type === nextTier) return;
    if (cust.isPortfolioSample) {
      setPortfolioExtras((prev) =>
        prev.map((item) => (item.id === cust.id ? { ...item, type: nextTier } : item))
      );
      onRecordSegmentActivity?.({
        customerId: cust.customerId,
        customerName: cust.name,
        category: 'Customer Segment',
        actionType: 'Moved Tier',
        targetKind: 'segment',
        action: `Moved ${cust.name} from ${cust.type} to ${nextTier} segment`,
      });
    } else {
      onChangeType?.(cust, nextTier);
    }
    onShowToast?.(`Moved ${cust.name} to ${nextTier} segment.`);
  };

  const handleWorkspaceTogglePremium = (cust) => {
    if (!cust) return;
    if (cust.isPortfolioSample) {
      const nextPrem = !cust.isPremium;
      setPortfolioExtras((prev) =>
        prev.map((item) => (item.id === cust.id ? { ...item, isPremium: nextPrem } : item))
      );
      onRecordSegmentActivity?.({
        customerId: cust.customerId,
        customerName: cust.name,
        category: 'Customer Segment',
        actionType: nextPrem ? 'VIP Upgrade' : 'Tier Standard',
        targetKind: 'customer',
        action: `${nextPrem ? 'Upgraded' : 'Standardized'} ${cust.name} to ${nextPrem ? 'Premium VIP' : 'Standard'} tier`,
      });
      onShowToast?.(`${cust.name} updated to ${nextPrem ? 'Premium VIP' : 'Standard'} tier.`);
    } else {
      onTogglePremium?.(cust);
    }
  };

  const enrichedSegments = useMemo(() => {
    const liveCounts = {
      Corporate: customers.filter((c) => c.type === 'Corporate').length,
      SME: customers.filter((c) => c.type === 'SME').length,
      Individual: customers.filter((c) => c.type === 'Individual').length,
    };
    const extraCounts = {
      Corporate: portfolioExtras.filter((c) => c.type === 'Corporate').length,
      SME: portfolioExtras.filter((c) => c.type === 'SME').length,
      Individual: portfolioExtras.filter((c) => c.type === 'Individual').length,
    };

    const allPoolCustomers = [...customers, ...portfolioExtras];
    const withCounts = segmentDefinitions.map((seg) => {
      const assignedCustomers = seg.isCustom
        ? allPoolCustomers.filter((c) =>
            !seg.regionFocus || seg.regionFocus === 'All Regions' ? c.isPremium : c.region === seg.regionFocus
          )
        : [
            ...customers.filter((c) => c.type === seg.id),
            ...portfolioExtras.filter((c) => c.type === seg.id),
          ];
      const count = seg.isCustom
        ? Number(seg.customCount || 0)
        : Math.max(
            0,
            (SEGMENT_PORTFOLIO_BASELINE[seg.id] || 0) +
              ((liveCounts[seg.id] || 0) - (SEGMENT_SEED_COUNTS[seg.id] || 0)) +
              ((extraCounts[seg.id] || 0) - (SEGMENT_EXTRA_SEED_COUNTS[seg.id] || 0))
          );
      const spendUsd = assignedCustomers.reduce((sum, c) => sum + (Number(c.totalSpendUsd) || 0), 0);
      const avgCredit = assignedCustomers.length
        ? Math.round(assignedCustomers.reduce((sum, c) => sum + (Number(c.creditLimitUsd) || 0), 0) / assignedCustomers.length)
        : 120000;
      const vipCount = assignedCustomers.filter((c) => c.isPremium).length;
      return {
        ...seg,
        count,
        spendUsd,
        avgCredit,
        vipCount,
        assignedCustomers,
      };
    });

    const grandTotal = withCounts.reduce((acc, s) => acc + s.count, 0) || 1;
    return withCounts.map((s) => ({
      ...s,
      pctNum: Math.round((s.count / grandTotal) * 1000) / 10,
      pctText: `${(Math.round((s.count / grandTotal) * 1000) / 10).toFixed(1)}%`,
    }));
  }, [customers, portfolioExtras, segmentDefinitions]);

  const totalCustomerCount = useMemo(
    () => enrichedSegments.reduce((acc, s) => acc + s.count, 0),
    [enrichedSegments]
  );

  const kpiCards = useMemo(() => {
    const corpSeg = enrichedSegments.find((s) => s.id === 'Corporate');
    const smeSeg = enrichedSegments.find((s) => s.id === 'SME');
    const indSeg = enrichedSegments.find((s) => s.id === 'Individual');
    return [
      {
        id: 'Total',
        title: 'Total Customers',
        value: totalCustomerCount.toLocaleString('en-US'),
        delta: '8.2%',
        sub: 'vs last month',
        Icon: Users,
      },
      {
        id: 'Corporate',
        title: 'Corporate Customers',
        value: (corpSeg?.count ?? 980).toLocaleString('en-US'),
        delta: corpSeg?.growthRate || '7.1%',
        sub: `${corpSeg?.pctText || '34.4%'} of total`,
        Icon: CheckCircle2,
      },
      {
        id: 'SME',
        title: 'SME Customers',
        value: (smeSeg?.count ?? 1140).toLocaleString('en-US'),
        delta: smeSeg?.growthRate || '9.3%',
        sub: `${smeSeg?.pctText || '40.0%'} of total`,
        Icon: Store,
      },
      {
        id: 'Individual',
        title: 'Individual Customers',
        value: (indSeg?.count ?? 730).toLocaleString('en-US'),
        delta: indSeg?.growthRate || '6.5%',
        sub: `${indSeg?.pctText || '25.6%'} of total`,
        Icon: Users,
      },
    ];
  }, [enrichedSegments, totalCustomerCount]);

  const chartSeriesData = useMemo(() => {
    if (chartPeriod === 'Last 6 Months') return SEGMENT_OVERVIEW_MONTHS.slice(6);
    if (chartPeriod === 'Last Quarter') return SEGMENT_OVERVIEW_MONTHS.slice(9);
    return SEGMENT_OVERVIEW_MONTHS;
  }, [chartPeriod]);

  const formatCompactUsd = (val) => {
    const n = Number(val || 0);
    if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
    if (n >= 1000) return `$${Math.round(n / 1000)}K`;
    return `$${n}`;
  };

  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  const totalSpendPool = useMemo(
    () => enrichedSegments.reduce((acc, s) => acc + (s.spendUsd || 0), 0) || 1,
    [enrichedSegments]
  );

  const distributionItems = useMemo(() => {
    return enrichedSegments.map((seg) => {
      const metricVal = distMetric === 'spend' ? (seg.spendUsd || 0) : seg.count;
      const denom = distMetric === 'spend' ? totalSpendPool : (totalCustomerCount || 1);
      const metricPct = Math.round((metricVal / denom) * 1000) / 10;
      return {
        ...seg,
        metricVal,
        metricPct,
        metricPctText: `${metricPct.toFixed(1)}%`,
      };
    });
  }, [enrichedSegments, distMetric, totalSpendPool, totalCustomerCount]);

  const donutSlices = useMemo(() => {
    let offsetPct = 0;
    return distributionItems.map((seg) => {
      const dashLen = (seg.metricPct / 100) * donutCirc;
      const dashOffset = -(offsetPct / 100) * donutCirc;
      offsetPct += seg.metricPct;
      return { ...seg, dashLen, dashOffset };
    });
  }, [distributionItems, donutCirc]);

  const forecastRows = useMemo(() => {
    const horizonFactor = forecastHorizon === '30d' ? 0.34 : 1;
    const baseRates = { Corporate: 0.071, SME: 0.093, Individual: 0.065 };
    return enrichedSegments
      .filter((s) => ['SME', 'Corporate', 'Individual'].includes(s.id))
      .map((s) => {
        const rate = baseRates[s.id] || 0.054;
        const delta = Math.max(1, Math.round(s.count * rate * horizonFactor));
        const pctWidth = Math.min(100, Math.round((rate * 100) / 11 * 100));
        return {
          ...s,
          delta,
          pctLabel: `+${(rate * 100).toFixed(1)}%`,
          barPct: pctWidth,
        };
      });
  }, [enrichedSegments, forecastHorizon]);

  const projectedGainTotal = useMemo(
    () => forecastRows.reduce((sum, r) => sum + r.delta, 0),
    [forecastRows]
  );

  const allUpgradeQueue = useMemo(() => {
    const combined = [...customers, ...portfolioExtras];
    return combined
      .filter((c) => (c.type === 'SME' || c.type === 'Individual') && c.status !== 'Inactive')
      .sort((a, b) => (Number(b.totalSpendUsd) || 0) - (Number(a.totalSpendUsd) || 0))
      .map((c) => {
        const spend = Number(c.totalSpendUsd) || 0;
        const ships = Number(c.totalShipments) || 0;
        const score =
          c.type === 'SME'
            ? Math.min(98, Math.max(82, 78 + Math.round(ships / 2.2)))
            : Math.min(93, Math.max(79, 76 + Math.round(ships / 1.4)));
        const reason =
          c.type === 'SME'
            ? spend >= 85000
              ? 'High Volume EXIM Spend'
              : 'Regular Corridor Shipments'
            : c.isPremium
              ? 'Priority Air Express Client'
              : 'Expanding Monthly Velocity';
        return {
          customer: c,
          fromTier: c.type,
          targetTier: c.type === 'Individual' ? 'SME' : 'Corporate',
          score,
          reason,
        };
      });
  }, [customers, portfolioExtras]);

  const upgradeCandidates = useMemo(() => allUpgradeQueue.slice(0, 2), [allUpgradeQueue]);

  const filteredQueueItems = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return allUpgradeQueue.filter((item) => {
      if (queuePathFilter !== 'All' && item.fromTier !== queuePathFilter) return false;
      if (q && !`${item.customer.name} ${item.customer.customerId} ${item.customer.region} ${item.reason}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allUpgradeQueue, queuePathFilter, queueSearch]);

  const highFitQueueItems = useMemo(
    () => filteredQueueItems.filter((item) => item.score >= 90),
    [filteredQueueItems]
  );

  const handleBatchPromoteHighFit = () => {
    if (!highFitQueueItems.length) return;
    const sampleIds = new Set();
    highFitQueueItems.forEach(({ customer: cust, targetTier }) => {
      if (cust.isPortfolioSample) {
        sampleIds.add(cust.id);
      } else {
        onChangeType?.(cust, targetTier);
      }
    });
    if (sampleIds.size > 0) {
      const targetMap = new Map(highFitQueueItems.map((i) => [i.customer.id, i.targetTier]));
      setPortfolioExtras((prev) =>
        prev.map((item) => (sampleIds.has(item.id) ? { ...item, type: targetMap.get(item.id) || item.type } : item))
      );
    }
    onRecordSegmentActivity?.({
      customerId: 'SEG-PROMOTE',
      customerName: 'Tier Upgrade Queue',
      category: 'Customer Segment',
      actionType: 'Batch Promote',
      targetKind: 'segment',
      action: `Promoted ${highFitQueueItems.length} high-fit account(s) across segments`,
    });
    onShowToast?.(`Promoted ${highFitQueueItems.length} high-fit account(s) cleanly.`);
  };

  const handleExportQueueCsv = () => {
    const header = ['Customer ID', 'Customer Name', 'Region', 'Current Tier', 'Recommended Tier', 'Fit Score (%)', 'Shipments', 'Spend (USD)', 'Qualification Reason'];
    const esc = (v) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      header.map(esc).join(','),
      ...filteredQueueItems.map((i) =>
        [i.customer.customerId, i.customer.name, i.customer.region, i.fromTier, i.targetTier, `${i.score}%`, i.customer.totalShipments, i.customer.totalSpendUsd, i.reason].map(esc).join(',')
      ),
    ].join('\n');
    triggerDownloadFile(csv, `kpl-tier-upgrade-queue-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    onRecordSegmentActivity?.({
      customerId: 'SEG-EXPORT',
      customerName: 'Upgrade Queue Report',
      category: 'Exports',
      actionType: 'Exported CSV',
      targetKind: 'segment',
      action: `Exported ${filteredQueueItems.length} upgrade queue candidate(s) CSV`,
    });
    onShowToast?.(`Exported ${filteredQueueItems.length} upgrade queue candidate(s) to CSV.`);
  };

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedSegments.filter((seg) => {
      if (selectedSegmentId && seg.id !== selectedSegmentId) return false;
      if (q && !`${seg.name} ${seg.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [enrichedSegments, selectedSegmentId, searchQuery]);

  const PAGE_SIZE = 5;
  const totalPages = Math.max(1, Math.ceil(filteredSegments.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedSegments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSegments.slice(start, start + PAGE_SIZE);
  }, [filteredSegments, safePage]);

  const activeDetailSegment = useMemo(
    () => enrichedSegments.find((s) => s.id === detailSegmentId) || null,
    [enrichedSegments, detailSegmentId]
  );

  const filteredDetailAccounts = useMemo(() => {
    if (!activeDetailSegment) return [];
    const q = detailSearch.trim().toLowerCase();
    return activeDetailSegment.assignedCustomers.filter((c) => {
      if (detailStatusFilter === 'Active' && c.status !== 'Active') return false;
      if (detailStatusFilter === 'VIP' && !c.isPremium) return false;
      if (q && !`${c.name} ${c.customerId} ${c.region} ${c.email}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeDetailSegment, detailSearch, detailStatusFilter]);

  useEffect(() => {
    setDetailSearch('');
    setDetailStatusFilter('All');
  }, [detailSegmentId]);

  const activeDistFocus = useMemo(() => {
    const targetId = hoveredDistId || hoveredSeries || selectedSegmentId;
    if (!targetId) return null;
    return distributionItems.find((s) => s.id === targetId) || null;
  }, [hoveredDistId, hoveredSeries, selectedSegmentId, distributionItems]);

  const segModalErrors = useMemo(() => {
    const trimmedName = segFormName.trim();
    const trimmedDesc = segFormDesc.trim();
    const numCount = Number(String(segFormCount).replace(/[^\d]/g, ''));
    const duplicateName = segmentDefinitions.some(
      (s) =>
        s.name.toLowerCase() === trimmedName.toLowerCase() &&
        (segmentFormModal?.mode !== 'edit' || s.id !== segmentFormModal?.segment?.id)
    );
    const nameErr = !trimmedName
      ? 'Segment name is required.'
      : duplicateName
        ? 'A segment with this name already exists.'
        : trimmedName.length < 3 || isRandomOrRepetitiveText(trimmedName) || !/[A-Za-z]{2,}/.test(trimmedName)
          ? 'Enter a valid segment name (at least 3 letters).'
          : '';
    const descErr = !trimmedDesc
      ? 'Segment description is required.'
      : trimmedDesc.length < 8 || trimmedDesc.split(/\s+/).filter(Boolean).length < 2 || isRandomOrRepetitiveText(trimmedDesc)
        ? 'Provide a clear description (min 2 meaningful words).'
        : '';
    const countErr =
      !String(segFormCount).trim() || !Number.isFinite(numCount) || numCount < 1 || numCount > 100000
        ? 'Enter customer count between 1 and 100,000.'
        : '';
    return { name: nameErr, description: descErr, count: countErr };
  }, [segFormName, segFormDesc, segFormCount, segmentDefinitions, segmentFormModal]);

  const getSegErr = (key) => (segFormTouched[key] || segFormAttempted ? segModalErrors[key] : '');

  const triggerDownloadFile = (content, filename, mimeType) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Sandbox fallback still updates audit log & shows confirmation toast
    }
  };

  const handleExportSegmentsCsv = (rowsToExport = filteredSegments, scopeLabel = 'Customer Segments Report') => {
    setOpenMenu(null);
    if (!rowsToExport.length) {
      onShowToast?.('No matching segments available to export.');
      return;
    }
    const header = ['Segment Name', 'Description', 'Customer Count', 'Share (%)', 'Quarterly Growth', 'Directory Spend (USD)'];
    const escapeCell = (v) => {
      const str = String(v ?? '');
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const csvLines = [
      header.map(escapeCell).join(','),
      ...rowsToExport.map((s) =>
        [
          s.name,
          s.description,
          s.count,
          s.pctText,
          `+${s.growthRate}`,
          formatCurrencyUsd(s.spendUsd || 0),
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    triggerDownloadFile(
      `\uFEFF${csvLines.join('\n')}`,
      `kpl-customer-segments-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8;'
    );
    onRecordSegmentActivity?.({
      customerId: 'SEG-EXPORT',
      customerName: scopeLabel === 'Customer Segments Report' || scopeLabel === 'All Segments Quick Export'
        ? 'All Segments Report'
        : scopeLabel,
      category: 'Exports',
      actionType: 'Exported CSV',
      targetKind: 'segment',
      action: `Exported ${rowsToExport.length} customer segment(s) CSV report`,
    });
    onShowToast?.(`Exported ${rowsToExport.length} customer segment(s) to CSV.`);
  };

  const handlePrintSegmentReport = () => {
    setOpenMenu(null);
    if (!filteredSegments.length) {
      onShowToast?.('No matching segments available to print.');
      return;
    }
    const filterParts = [];
    if (selectedSegmentId) filterParts.push(`Segment: ${selectedSegmentId}`);
    if (searchQuery.trim()) filterParts.push(`Search: "${searchQuery.trim()}"`);
    const generatedAt = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const html = buildSegmentPrintSummaryHtml({
      segments: filteredSegments,
      filterLabel: filterParts.length ? filterParts.join(' · ') : 'All Customer Segments',
      generatedAt,
      totalPoolCount: totalCustomerCount,
    });
    printHtmlDocumentInHiddenFrame(html);
    onRecordSegmentActivity?.({
      customerId: 'SEG-PRINT',
      customerName: 'Segment Summary Print',
      category: 'Exports',
      actionType: 'Printed Report',
      targetKind: 'segment',
      action: `Prepared print summary across ${filteredSegments.length} segment(s)`,
    });
    onShowToast?.('Prepared Customer Segments report for printing.');
  };

  const handleRefreshSegments = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setSelectedSegmentId(null);
    setSearchQuery('');
    setCurrentPage(1);
    setVisibleSeries({ Corporate: true, SME: true, Individual: true });
    setChartPeriod('Last 12 Months');
    setChartMode('area');
    setDistMetric('accounts');
    setForecastHorizon('90d');
    setHoveredKpiId(null);
    setHoveredChartIdx(null);
    setHoveredSeries(null);
    setHoveredDistId(null);
    setHoveredSegRowId(null);
    setOpenMenu(null);
    setRowMenuAnchor(null);
    if (typeof document !== 'undefined') {
      document.querySelector('main')?.scrollTo?.({ top: 0, behavior: 'smooth' });
    }
    const nowLabel = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setLastSyncedAt(`Synced · ${nowLabel}`);
    onRecordSegmentActivity?.({
      customerId: 'SEG-SYNC',
      customerName: `${enrichedSegments.length} Active Segments`,
      category: 'Segment Sync',
      actionType: 'Synced Segments',
      targetKind: 'segment',
      action: `Synced ${totalCustomerCount.toLocaleString('en-US')} accounts across ${enrichedSegments.length} segments`,
    });
    setTimeout(() => setIsRefreshing(false), 380);
    onShowToast?.('Customer segment telemetry synced with live directory.');
  };

  const openCreateSegmentModal = () => {
    setOpenMenu(null);
    setSegFormName('');
    setSegFormDesc('');
    setSegFormCount('45');
    setSegFormColor('#EA580C');
    setSegFormIcon('award');
    setSegFormRegion('All Regions');
    setSegFormTouched({});
    setSegFormAttempted(false);
    setSegmentFormModal({ mode: 'create' });
  };

  const openEditSegmentModal = (seg) => {
    setOpenMenu(null);
    setSegFormName(seg.name);
    setSegFormDesc(seg.description);
    setSegFormCount(String(seg.isCustom ? seg.customCount || seg.count : seg.count));
    setSegFormColor(seg.color || '#EA580C');
    setSegFormIcon(seg.iconKey || 'award');
    setSegFormRegion(seg.regionFocus || 'All Regions');
    setSegFormTouched({});
    setSegFormAttempted(false);
    setSegmentFormModal({ mode: 'edit', segment: seg });
  };

  const handleSaveSegmentModal = (e) => {
    e.preventDefault();
    setSegFormAttempted(true);
    if (segModalErrors.name || segModalErrors.description || (segmentFormModal?.segment?.isCustom !== false && segModalErrors.count)) {
      return;
    }
    const cleanName = segFormName.trim();
    const cleanDesc = segFormDesc.trim();
    const numericCount = Math.max(1, Number(String(segFormCount).replace(/[^\d]/g, '')) || 45);
    const matchedTone = SEGMENT_ACCENT_PALETTE.find((p) => p.color === segFormColor) || SEGMENT_ACCENT_PALETTE[0];

    if (segmentFormModal?.mode === 'create') {
      const newSeg = {
        id: `seg-${Date.now()}-${segmentDefinitions.length + 1}`,
        name: cleanName,
        description: cleanDesc,
        customCount: numericCount,
        growthRate: '6.4%',
        sparkline: SEGMENT_SPARKLINE_PRESETS[segmentDefinitions.length % SEGMENT_SPARKLINE_PRESETS.length],
        color: matchedTone.color,
        softBg: matchedTone.softBg,
        border: matchedTone.border,
        iconKey: segFormIcon,
        regionFocus: segFormRegion,
        isCustom: true,
      };
      setSegmentDefinitions((prev) => [...prev, newSeg]);
      setSegmentFormModal(null);
      onRecordSegmentActivity?.({
        customerId: 'SEG-NEW',
        customerName: `${cleanName} Segment`,
        category: 'Segment Config',
        actionType: 'Created Segment',
        targetKind: 'segment',
        action: `Created segment "${cleanName}" (${numericCount} accts, ${segFormRegion})`,
      });
      onShowToast?.(`Created "${cleanName}" segment (${numericCount} accounts).`);
      return;
    }

    const editingTarget = segmentFormModal?.segment;
    if (editingTarget) {
      setSegmentDefinitions((prev) =>
        prev.map((item) =>
          item.id === editingTarget.id
            ? {
                ...item,
                name: item.isCustom ? cleanName : item.name,
                description: cleanDesc,
                ...(item.isCustom
                  ? {
                      customCount: numericCount,
                      color: matchedTone.color,
                      softBg: matchedTone.softBg,
                      border: matchedTone.border,
                      iconKey: segFormIcon,
                      regionFocus: segFormRegion,
                    }
                  : {}),
              }
            : item
        )
      );
      setSegmentFormModal(null);
      onRecordSegmentActivity?.({
        customerId: editingTarget.isCustom ? 'SEG-CUSTOM' : `SEG-${editingTarget.id.slice(0, 4).toUpperCase()}`,
        customerName: `${cleanName} Segment`,
        category: 'Segment Config',
        actionType: 'Edited Segment',
        targetKind: 'segment',
        action: `Updated "${cleanName}" segment profile & allocation`,
      });
      onShowToast?.(`Updated "${cleanName}" segment profile.`);
    }
  };

  const handleConfirmDeleteSegment = () => {
    if (!deleteTargetSeg) return;
    const deletedName = deleteTargetSeg.name;
    setSegmentDefinitions((prev) => prev.filter((s) => s.id !== deleteTargetSeg.id));
    if (selectedSegmentId === deleteTargetSeg.id) setSelectedSegmentId(null);
    if (detailSegmentId === deleteTargetSeg.id) setDetailSegmentId(null);
    setDeleteTargetSeg(null);
    onRecordSegmentActivity?.({
      customerId: 'SEG-CUSTOM',
      customerName: `${deletedName} Segment`,
      category: 'Segment Config',
      actionType: 'Deleted Segment',
      targetKind: 'segment',
      status: 'Success',
      action: `Deleted custom segment "${deletedName}"`,
    });
    onShowToast?.(`Deleted "${deletedName}" custom segment.`);
  };

  // Multi-series SVG smooth spline chart geometry
  const chartW = 540;
  const chartH = 192;
  const padL = 40;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const baselineY = padT + innerH;
  const yTicks = [0, 250, 500, 750, 1000];
  const getChartY = (val) => padT + innerH - (Math.min(1000, Math.max(0, val)) / 1000) * innerH;
  const getChartX = (idx) =>
    chartSeriesData.length <= 1 ? padL + innerW / 2 : padL + (idx / (chartSeriesData.length - 1)) * innerW;

  const buildSeriesCurvePath = (coords) => {
    if (!coords.length) return '';
    if (coords.length === 1) return `M ${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
    let path = `M ${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i += 1) {
      const [x0, y0] = coords[i];
      const [x1, y1] = coords[i + 1];
      const mx = (x0 + x1) / 2;
      path += ` C ${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    return path;
  };

  const allSeriesVisible = SEGMENT_SERIES_META.every((s) => visibleSeries[s.key]);
  const firstMonthRow = chartSeriesData[0] || SEGMENT_OVERVIEW_MONTHS[0];
  const lastMonthRow = chartSeriesData[chartSeriesData.length - 1] || SEGMENT_OVERVIEW_MONTHS[SEGMENT_OVERVIEW_MONTHS.length - 1];
  const periodNetGain = SEGMENT_SERIES_META.reduce(
    (sum, s) => (visibleSeries[s.key] ? sum + (lastMonthRow[s.key] - firstMonthRow[s.key]) : sum),
    0
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', opacity: isRefreshing ? 0.72 : 1, transition: 'opacity 0.2s ease' }}>
      <style>{`
        .kpl-seg-analytics-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.72fr) minmax(0, 1.18fr) minmax(0, 1.00fr);
          gap: 14px;
          align-items: stretch;
        }
        .kpl-seg-bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 2.88fr) minmax(260px, 1fr);
          gap: 14px;
          align-items: stretch;
        }
        .kpl-seg-invisible-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-seg-invisible-scroll::-webkit-scrollbar {
          display: none;
        }
        @media (max-width: 1180px) {
          .kpl-seg-analytics-grid {
            grid-template-columns: repeat(auto-fit, minmax(285px, 1fr));
          }
          .kpl-seg-bottom-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      {/* Row 1: 4 Top Segment KPI Cards — Zero Default Selection, Website Orange Medallions, No Watermarks */}
      <section aria-label="Segment Overview Cards" className="kpl-admin-kpi-grid">
        {kpiCards.map((card) => {
          const isSelected = card.id !== 'Total' && selectedSegmentId === card.id;
          const isHovered = hoveredKpiId === card.id;
          const Ic = card.Icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${card.title}: ${card.value}. Click to filter segment.`}
              whileHover={{ y: -2.5 }}
              whileTap={{ scale: 0.99 }}
              onMouseEnter={() => setHoveredKpiId(card.id)}
              onMouseLeave={() => setHoveredKpiId((p) => (p === card.id ? null : p))}
              onClick={() => {
                if (card.id === 'Total') {
                  setSelectedSegmentId(null);
                } else {
                  setSelectedSegmentId((prev) => (prev === card.id ? null : card.id));
                }
                setCurrentPage(1);
              }}
              className="kpl-admin-card"
              style={{
                padding: '15px 16px',
                borderRadius: '15px',
                border: isSelected
                  ? '1.5px solid #EA580C'
                  : isHovered
                    ? '1.5px solid #FDBA74'
                    : '1px solid #E8EDF4',
                background: isSelected
                  ? 'linear-gradient(180deg, #FFF7ED 0%, #FFFFFF 94%)'
                  : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
                boxShadow: isSelected
                  ? '0 10px 24px rgba(234, 88, 12, 0.16), inset 0 1px 0 #FFFFFF'
                  : isHovered
                    ? '0 12px 24px rgba(234, 88, 12, 0.11), inset 0 1px 0 #FFFFFF'
                    : '0 4px 16px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                gap: '13px',
                textAlign: 'left',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                transition: 'border-color 0.18s ease, box-shadow 0.2s ease',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'relative',
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                  boxShadow: isHovered || isSelected
                    ? 'inset 0 2px 3px rgba(255, 255, 255, 0.45), 0 0 0 5px rgba(255, 138, 36, 0.16), 0 8px 16px rgba(234, 88, 12, 0.3)'
                    : 'inset 0 2px 3px rgba(255, 255, 255, 0.4), 0 0 0 3px rgba(255, 138, 36, 0.11), 0 5px 12px rgba(234, 88, 12, 0.22)',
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
                      transition={{ duration: 0.54, ease: 'easeInOut' }}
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
                <Ic size={20} color="#FFFFFF" strokeWidth={2.25} style={{ position: 'relative', zIndex: 1 }} />
              </span>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155', lineHeight: 1.25 }}>
                  {card.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '3px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.025em', lineHeight: 1.05 }}>
                    {card.value}
                  </span>
                  <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#16A34A' }}>
                    ↑ {card.delta}
                  </span>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748B', marginTop: '3px' }}>
                  {card.sub}
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* Row 2: Segment Overview Interactive Chart + Segment Distribution Donut + Actionable Insights */}
      <section aria-label="Segment Analytics Overview" className="kpl-seg-analytics-grid">
        {/* Panel 1: Segment Overview Interactive Multi-Series Analytics */}
        <div
          className="kpl-admin-card"
          style={{
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* Header with Title + Mode Toggle + Timeframe Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BarChart3 size={14.5} color="#EA580C" />
              </span>
              <h2 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Segment Overview
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <div
                role="group"
                aria-label="Chart visual mode"
                style={{
                  display: 'inline-flex',
                  padding: '2px',
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                }}
              >
                {[
                  { id: 'area', label: 'Area' },
                  { id: 'line', label: 'Line' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={chartMode === m.id}
                    onClick={() => setChartMode(m.id)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: chartMode === m.id ? '#FFFFFF' : 'transparent',
                      color: chartMode === m.id ? '#EA580C' : '#64748B',
                      boxShadow: chartMode === m.id ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div style={{ width: '146px' }}>
                <CustomerDropdown
                  id="kpl-seg-period"
                  triggerAriaLabel="Select Segment Overview Timeframe"
                  listboxAriaLabel="Segment Overview Timeframe Options"
                  value={chartPeriod}
                  options={['Last 12 Months', 'Last 6 Months', 'Last Quarter']}
                  compact
                  minWidth="146px"
                  isOpen={openMenu === 'period'}
                  onToggle={() => setOpenMenu((p) => (p === 'period' ? null : 'period'))}
                  onSelect={(opt) => {
                    setChartPeriod(opt);
                    setHoveredChartIdx(null);
                    setOpenMenu(null);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Tier Legend Pills with Live Metrics (Locked Single Row) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', minHeight: '28px', flexWrap: 'nowrap', overflowX: 'auto' }} className="kpl-cust-scroll">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
              {SEGMENT_SERIES_META.map((s) => {
                const enabled = visibleSeries[s.key];
                const isEmphasized = hoveredSeries === s.key || selectedSegmentId === s.key;
                const dimmed = !enabled || ((hoveredSeries || selectedSegmentId) && !isEmphasized);
                const inspectRow = hoveredChartIdx !== null ? chartSeriesData[hoveredChartIdx] : lastMonthRow;
                const currentVal = inspectRow?.[s.key] ?? 0;
                const prevRow = hoveredChartIdx !== null && hoveredChartIdx > 0 ? chartSeriesData[hoveredChartIdx - 1] : firstMonthRow;
                const deltaVal = currentVal - (prevRow?.[s.key] ?? currentVal);

                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={enabled}
                    onMouseEnter={() => setHoveredSeries(s.key)}
                    onMouseLeave={() => setHoveredSeries(null)}
                    onClick={() => setVisibleSeries((prev) => {
                      const next = { ...prev, [s.key]: !prev[s.key] };
                      return Object.values(next).some(Boolean) ? next : prev;
                    })}
                    style={{
                      border: isEmphasized ? `1px solid ${s.color}` : enabled ? '1px solid #E2E8F0' : '1px dashed #CBD5E1',
                      backgroundColor: isEmphasized ? s.softBg : enabled ? '#FAFBFD' : '#FFFFFF',
                      padding: '3.5px 9px',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                      opacity: dimmed ? 0.44 : 1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: s.color }} />
                    <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>{s.label}</span>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: s.color, fontVariantNumeric: 'tabular-nums' }}>
                      {currentVal}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: '700', color: deltaVal >= 0 ? '#16A34A' : '#DC2626' }}>
                      {deltaVal >= 0 ? `+${deltaVal}` : deltaVal}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Smooth Bezier SVG Chart */}
          <div style={{ position: 'relative', width: '100%' }}>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
              <defs>
                {SEGMENT_SERIES_META.map((s) => (
                  <linearGradient key={`grad-${s.key}`} id={`kpl-seg-area-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
                  </linearGradient>
                ))}
              </defs>

              {yTicks.map((tick) => {
                const y = getChartY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke={tick === 0 ? '#E2E8F0' : '#F1F5F9'}
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                      strokeWidth="1"
                    />
                    <text x={padL - 8} y={y + 3.5} textAnchor="end" fill="#64748B" fontSize="10" fontWeight="600">
                      {tick.toLocaleString('en-US')}
                    </text>
                  </g>
                );
              })}

              {/* Vertical hover crosshair highlight column */}
              {hoveredChartIdx !== null && chartSeriesData[hoveredChartIdx] && (
                <g>
                  <line
                    x1={getChartX(hoveredChartIdx)}
                    y1={padT}
                    x2={getChartX(hoveredChartIdx)}
                    y2={baselineY}
                    stroke="#FB923C"
                    strokeDasharray="3 3"
                    strokeWidth="1.4"
                  />
                </g>
              )}

              {/* Smooth Segment Curves + Optional Area Shading */}
              {SEGMENT_SERIES_META.map((series) => {
                if (!visibleSeries[series.key]) return null;
                const focusTarget = hoveredSeries || hoveredDistId || selectedSegmentId;
                const isEmphasized = focusTarget === series.key;
                const dimmedByFilter = Boolean(focusTarget && !isEmphasized);
                const coords = chartSeriesData.map((row, idx) => [getChartX(idx), getChartY(row[series.key])]);
                const curveD = buildSeriesCurvePath(coords);
                const firstPt = coords[0];
                const lastPt = coords[coords.length - 1];
                const areaD = firstPt && lastPt
                  ? `${curveD} L ${lastPt[0].toFixed(1)},${baselineY} L ${firstPt[0].toFixed(1)},${baselineY} Z`
                  : '';

                return (
                  <g key={series.key} style={{ opacity: dimmedByFilter ? 0.22 : 1, transition: 'opacity 0.16s ease' }}>
                    {(chartMode === 'area' || isEmphasized) && areaD && (
                      <path d={areaD} fill={`url(#kpl-seg-area-${series.key})`} opacity={isEmphasized ? 1 : 0.72} />
                    )}
                    <path
                      d={curveD}
                      fill="none"
                      stroke={series.color}
                      strokeWidth={isEmphasized ? '3' : '2.3'}
                      strokeLinecap="round"
                    />
                    {chartSeriesData.map((row, idx) => {
                      const cx = getChartX(idx);
                      const cy = getChartY(row[series.key]);
                      const isPointActive = hoveredChartIdx === idx;
                      return (
                        <g key={`${series.key}-${row.month}`}>
                          {isPointActive && (
                            <circle cx={cx} cy={cy} r={7} fill={series.color} opacity="0.2" />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isPointActive ? 4.4 : 2.9}
                            fill={series.color}
                            stroke="#FFFFFF"
                            strokeWidth="1.4"
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* X Axis Labels + Interactive Column Hit Targets */}
              {chartSeriesData.map((row, idx) => {
                const cx = getChartX(idx);
                const colWidth = innerW / Math.max(1, chartSeriesData.length);
                return (
                  <g key={row.month}>
                    <text
                      x={cx}
                      y={chartH - 6}
                      textAnchor="middle"
                      fill={hoveredChartIdx === idx ? '#EA580C' : '#64748B'}
                      fontSize="10.5"
                      fontWeight={hoveredChartIdx === idx ? '800' : '600'}
                    >
                      {row.month}
                    </text>
                    <rect
                      x={cx - colWidth / 2}
                      y={padT}
                      width={colWidth}
                      height={innerH + 14}
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredChartIdx(idx)}
                      onMouseLeave={() => setHoveredChartIdx(null)}
                      onClick={() => setHoveredChartIdx((p) => (p === idx ? null : idx))}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Smart Floating Frosted Snapshot Tooltip */}
            {hoveredChartIdx !== null && chartSeriesData[hoveredChartIdx] && (() => {
              const row = chartSeriesData[hoveredChartIdx];
              const prev = hoveredChartIdx > 0 ? chartSeriesData[hoveredChartIdx - 1] : null;
              const alignRight = hoveredChartIdx >= Math.floor(chartSeriesData.length / 2);
              const pctX = Math.max(8, Math.min(82, ((getChartX(hoveredChartIdx) / chartW) * 100)));
              const activeSum = SEGMENT_SERIES_META.reduce((s, m) => (visibleSeries[m.key] ? s + row[m.key] : s), 0);

              return (
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    left: alignRight ? undefined : `${Math.min(58, pctX + 3)}%`,
                    right: alignRight ? `${Math.min(58, 100 - pctX + 3)}%` : undefined,
                    backgroundColor: 'rgba(255, 255, 255, 0.97)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid #FED7AA',
                    borderRadius: '11px',
                    boxShadow: '0 12px 26px rgba(15, 23, 42, 0.14)',
                    padding: '8px 11px',
                    fontSize: '11px',
                    pointerEvents: 'none',
                    zIndex: 6,
                    minWidth: '154px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '4px', marginBottom: '5px' }}>
                    <span style={{ fontWeight: '800', color: '#0F172A' }}>{row.month} Snapshot</span>
                    <span style={{ fontWeight: '800', color: '#EA580C' }}>{activeSum.toLocaleString('en-US')}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {SEGMENT_SERIES_META.filter((s) => visibleSeries[s.key]).map((s) => {
                      const diff = prev ? row[s.key] - prev[s.key] : null;
                      return (
                        <div key={s.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', color: '#475569' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <span style={{ width: '6.5px', height: '6.5px', borderRadius: '50%', backgroundColor: s.color }} />
                            <span style={{ fontWeight: '600' }}>{s.label}</span>
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontVariantNumeric: 'tabular-nums' }}>
                            <strong style={{ color: '#0F172A' }}>{row[s.key]}</strong>
                            {diff !== null && (
                              <span style={{ fontSize: '10px', fontWeight: '700', color: diff >= 0 ? '#16A34A' : '#DC2626' }}>
                                {diff >= 0 ? `+${diff}` : diff}
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Bottom Summary Bar */}
          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: '8px', fontSize: '11px', color: '#64748B', minHeight: '25px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>
              Net Growth ({chartSeriesData[0]?.month}–{lastMonthRow?.month}):{' '}
              <strong style={{ color: periodNetGain >= 0 ? '#16A34A' : '#DC2626' }}>
                {periodNetGain >= 0 ? `+${periodNetGain.toLocaleString('en-US')}` : periodNetGain} accounts
              </strong>
            </span>
            {(!allSeriesVisible || selectedSegmentId) ? (
              <button
                type="button"
                onClick={() => {
                  setVisibleSeries({ Corporate: true, SME: true, Individual: true });
                  setSelectedSegmentId(null);
                  setHoveredSeries(null);
                }}
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#EA580C',
                  padding: 0,
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                Show All
              </button>
            ) : (
              <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                Fastest Growing: <strong style={{ color: '#0F172A' }}>Corporate (+{lastMonthRow.Corporate - firstMonthRow.Corporate})</strong>
              </span>
            )}
          </div>
        </div>

        {/* Panel 2: Segment Distribution Interactive Donut & Spend/Account Share */}
        <div
          className="kpl-admin-card"
          style={{
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <PieChart size={14.5} color="#EA580C" />
              </span>
              <h2 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Segment Distribution
              </h2>
            </div>

            <div
              role="group"
              aria-label="Distribution metric mode"
              style={{
                display: 'inline-flex',
                padding: '2px',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                flexShrink: 0,
              }}
            >
              {[
                { id: 'accounts', label: 'Accounts' },
                { id: 'spend', label: 'Spend' },
              ].map((modeOpt) => (
                <button
                  key={modeOpt.id}
                  type="button"
                  aria-pressed={distMetric === modeOpt.id}
                  onClick={() => setDistMetric(modeOpt.id)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: distMetric === modeOpt.id ? '#FFFFFF' : 'transparent',
                    color: distMetric === modeOpt.id ? '#EA580C' : '#64748B',
                    boxShadow: distMetric === modeOpt.id ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {modeOpt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flex: 1 }}>
            <div style={{ position: 'relative', width: '152px', height: '152px', flexShrink: 0 }}>
              <svg width="152" height="152" viewBox="0 0 152 152" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                <circle cx="76" cy="76" r={donutRadius} fill="none" stroke="#F1F5F9" strokeWidth="19" />
                {donutSlices.map((slice) => {
                  const focusTarget = hoveredDistId || hoveredSeries || selectedSegmentId;
                  const active = focusTarget === slice.id;
                  const dimmed = Boolean(focusTarget && !active);
                  return (
                    <circle
                      key={slice.id}
                      cx="76"
                      cy="76"
                      r={donutRadius}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth={active ? '23' : '19'}
                      strokeDasharray={`${Math.max(0, slice.dashLen - 1.5)} ${donutCirc}`}
                      strokeDashoffset={slice.dashOffset}
                      opacity={dimmed ? 0.38 : 1}
                      style={{
                        cursor: 'pointer',
                        transition: 'stroke-width 0.18s ease, opacity 0.16s ease',
                        filter: active ? 'drop-shadow(0 3px 8px rgba(15,23,42,0.16))' : 'none',
                      }}
                      onMouseEnter={() => setHoveredDistId(slice.id)}
                      onMouseLeave={() => setHoveredDistId(null)}
                      onClick={() => {
                        setSelectedSegmentId((prev) => (prev === slice.id ? null : slice.id));
                        setCurrentPage(1);
                      }}
                    />
                  );
                })}
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: '32px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  textAlign: 'center',
                  overflow: 'hidden',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A', lineHeight: 1.08, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {activeDistFocus
                    ? (distMetric === 'spend' ? formatCompactUsd(activeDistFocus.metricVal) : activeDistFocus.count.toLocaleString('en-US'))
                    : (distMetric === 'spend' ? formatCompactUsd(totalSpendPool) : totalCustomerCount.toLocaleString('en-US'))}
                </span>
                <span style={{ fontSize: '10px', fontWeight: '700', color: activeDistFocus ? activeDistFocus.color : '#64748B', marginTop: '2px', maxWidth: '78px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeDistFocus ? activeDistFocus.name : 'Total'}
                </span>
                <span style={{ fontSize: '9.5px', fontWeight: '700', color: '#64748B', marginTop: '1px', whiteSpace: 'nowrap' }}>
                  {activeDistFocus ? activeDistFocus.metricPctText : (distMetric === 'spend' ? 'Revenue' : 'Accounts')}
                </span>
              </div>
            </div>

            <div className="kpl-seg-invisible-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '7px', flex: 1, minWidth: 0, maxHeight: '164px', overflowY: 'auto' }}>
              {distributionItems.map((seg) => {
                const active = selectedSegmentId === seg.id;
                const hovered = (hoveredDistId || hoveredSeries) === seg.id;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    aria-pressed={active}
                    onMouseEnter={() => setHoveredDistId(seg.id)}
                    onMouseLeave={() => setHoveredDistId(null)}
                    onClick={() => {
                      setSelectedSegmentId((prev) => (prev === seg.id ? null : seg.id));
                      setCurrentPage(1);
                    }}
                    style={{
                      border: active ? `1px solid ${seg.color}` : hovered ? '1px solid #CBD5E1' : '1px solid #F1F5F9',
                      backgroundColor: active ? seg.softBg : hovered ? '#FAFBFD' : '#FFFFFF',
                      borderRadius: '10px',
                      padding: '6px 9px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: seg.color, flexShrink: 0 }} />
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {seg.name}
                        </span>
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: '800', color: active ? seg.color : '#0F172A', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                        {seg.metricPctText}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <div style={{ flex: 1, height: '4px', borderRadius: '9999px', backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.max(4, Math.min(100, seg.metricPct))}%`, height: '100%', backgroundColor: seg.color, borderRadius: '9999px', transition: 'width 0.25s ease' }} />
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                        {distMetric === 'spend' ? formatCompactUsd(seg.metricVal) : `${seg.count.toLocaleString('en-US')}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '11px', color: '#64748B' }}>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeDistFocus
                ? `${activeDistFocus.name} selected`
                : distMetric === 'spend'
                  ? 'Revenue share by tier'
                  : 'Click slice to filter segments'}
            </span>
            {activeDistFocus ? (
              <button
                type="button"
                onClick={() => setDetailSegmentId(activeDistFocus.id)}
                style={{ border: 'none', background: 'transparent', padding: 0, color: '#EA580C', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}
              >
                <span>View {activeDistFocus.name} Details</span>
                <ArrowRight size={11.5} />
              </button>
            ) : (
              <span style={{ fontWeight: '700', color: '#0F172A', flexShrink: 0 }}>{enrichedSegments.length} Active Tiers</span>
            )}
          </div>
        </div>

        {/* Panel 3: Futuristic Interactive Tier Forecast & Upgrade Readiness Pipeline */}
        <div
          className="kpl-admin-card"
          style={{
            padding: '15px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '10px',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <TrendingUp size={14.5} color="#EA580C" />
              </span>
              <h2 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Tier Forecast
              </h2>
            </div>

            <div
              role="group"
              aria-label="Forecast horizon"
              style={{
                display: 'inline-flex',
                padding: '2px',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                flexShrink: 0,
              }}
            >
              {['30d', '90d'].map((hz) => (
                <button
                  key={hz}
                  type="button"
                  aria-pressed={forecastHorizon === hz}
                  onClick={() => setForecastHorizon(hz)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: forecastHorizon === hz ? '#FFFFFF' : 'transparent',
                    color: forecastHorizon === hz ? '#EA580C' : '#64748B',
                    boxShadow: forecastHorizon === hz ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {hz.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Projected Tier Momentum Meters */}
          <div style={{ padding: '8px 10px', borderRadius: '10px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {forecastRows.map((row) => {
              const selected = selectedSegmentId === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onMouseEnter={() => setHoveredDistId(row.id)}
                  onMouseLeave={() => setHoveredDistId(null)}
                  onClick={() => {
                    setSelectedSegmentId((prev) => (prev === row.id ? null : row.id));
                    setCurrentPage(1);
                  }}
                  style={{
                    border: 'none',
                    backgroundColor: selected ? row.softBg : 'transparent',
                    borderRadius: '6px',
                    padding: '2px 4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '700', color: '#0F172A' }}>
                      <span style={{ width: '6.5px', height: '6.5px', borderRadius: '50%', backgroundColor: row.color }} />
                      <span>{row.name}</span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontVariantNumeric: 'tabular-nums' }}>
                      <strong style={{ color: '#0F172A' }}>+{row.delta}</strong>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: '#16A34A' }}>{row.pctLabel}</span>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '3.5px', borderRadius: '9999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                    <div style={{ width: `${row.barPct}%`, height: '100%', backgroundColor: row.color, borderRadius: '9999px', transition: 'width 0.25s ease' }} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Upgrade Pipeline Queue */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              <span>Ready to Upgrade</span>
              <span style={{ color: '#EA580C' }}>One-Click Tier Sync</span>
            </div>
            {upgradeCandidates.length === 0 ? (
              <div style={{ padding: '10px', borderRadius: '9px', backgroundColor: '#ECFDF5', border: '1px solid #BBF7D0', fontSize: '11.5px', fontWeight: '600', color: '#15803D', textAlign: 'center' }}>
                All high-volume accounts hold top Corporate tier.
              </div>
            ) : (
              upgradeCandidates.map(({ customer: cand, fromTier, targetTier, score }) => (
                <div
                  key={cand.id}
                  style={{
                    padding: '6.5px 9px',
                    borderRadius: '9px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cand.name}
                    </div>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', marginTop: '1px' }}>
                      {fromTier} → <strong style={{ color: '#EA580C' }}>{targetTier}</strong> · Fit {score}%
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Promote ${cand.name} to ${targetTier}`}
                    onClick={() => handleWorkspaceChangeType(cand, targetTier)}
                    style={{
                      height: '25px',
                      padding: '0 9px',
                      borderRadius: '7px',
                      border: '1px solid #FED7AA',
                      backgroundColor: '#FFF7ED',
                      color: '#EA580C',
                      fontSize: '10.5px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Promote
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Forecast Card Footer */}
          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '11px', color: '#64748B', minHeight: '25px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>
              Projected: <strong style={{ color: '#0F172A' }}>{(totalCustomerCount + projectedGainTotal).toLocaleString('en-US')}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setQueuePathFilter('All');
                setQueueSearch('');
                setIsUpgradeQueueOpen(true);
              }}
              style={{ border: 'none', background: 'transparent', padding: 0, color: '#EA580C', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}
            >
              <span>Inspect Queue</span>
              <ArrowRight size={11.5} />
            </button>
          </div>
        </div>
      </section>

      {/* Row 3: Customer Segments Data Table + Quick Actions Card */}
      <div className="kpl-seg-bottom-grid">
        {/* Left: Customer Segments Table Card */}
        <section
          aria-label="Segment Directory Table"
          className="kpl-admin-card"
          style={{
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* Header + Search + Export Report */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '9px',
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
                Customer Segments
              </h2>
              {selectedSegmentId && (
                <button
                  type="button"
                  onClick={() => setSelectedSegmentId(null)}
                  style={{
                    border: '1px solid #FED7AA',
                    backgroundColor: '#FFF7ED',
                    color: '#C2410C',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Filter: {selectedSegmentId}</span>
                  <X size={11} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div
                style={{
                  height: '36px',
                  width: '210px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FAFBFD',
                  padding: '0 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <Search size={13.5} color="#64748B" />
                <input
                  id="kpl-seg-search"
                  type="text"
                  aria-label="Search Segment"
                  placeholder="Search Segment..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '12px',
                    color: '#0F172A',
                    outline: 'none',
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear segment search"
                    onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                    style={{ border: 'none', background: 'transparent', padding: 0, color: '#94A3B8', cursor: 'pointer', display: 'inline-flex' }}
                  >
                    <X size={12.5} />
                  </button>
                )}
              </div>

              <div data-kpl-seg-menu-root="true" style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'export'}
                  aria-label="Export Report Options"
                  onClick={() => setOpenMenu((p) => (p === 'export' ? null : 'export'))}
                  style={{
                    height: '36px',
                    padding: '0 12px',
                    borderRadius: '9px',
                    border: openMenu === 'export' ? '1px solid #FB923C' : '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '12px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={13.5} color="#475569" />
                  <span>Export Report</span>
                  <ChevronDown size={13} color="#64748B" />
                </button>

                {openMenu === 'export' && (
                  <div
                    role="menu"
                    aria-label="Export Segment Report Menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      width: '198px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '11px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
                      padding: '5px',
                      zIndex: 80,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    {[
                      { label: 'Export CSV Report', Icon: Download, action: () => handleExportSegmentsCsv(filteredSegments) },
                      { label: 'Print Segment Summary', Icon: Printer, action: handlePrintSegmentReport },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        role="menuitem"
                        onClick={opt.action}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#FFF7ED';
                          e.currentTarget.style.color = '#EA580C';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#0F172A';
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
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
                          textAlign: 'left',
                          transition: 'background-color 0.14s ease, color 0.14s ease',
                        }}
                      >
                        <opt.Icon size={13.5} color="#EA580C" />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Fixed-Height Invisible-Scroll Segments Table */}
          <div
            className="kpl-seg-invisible-scroll"
            style={{
              overflowX: 'auto',
              overflowY: 'auto',
              height: '220px',
              minHeight: '220px',
              maxHeight: '220px',
              borderRadius: '11px',
              border: '1px solid #EEF2F6',
              backgroundColor: '#FFFFFF',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', position: 'sticky', top: 0, zIndex: 2 }}>
                  {['Segment Name', 'Description', 'Customer Count', 'Percentage', 'Growth Trend', 'Actions'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '10px 12px',
                        textAlign: h === 'Customer Count' || h === 'Percentage' ? 'center' : h === 'Actions' ? 'right' : 'left',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#334155',
                        whiteSpace: 'nowrap',
                        backgroundColor: '#F8FAFC',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pagedSegments.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '44px 14px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                      No segments match your filter.{' '}
                      <button
                        type="button"
                        onClick={() => { setSearchQuery(''); setSelectedSegmentId(null); }}
                        style={{ border: 'none', background: 'transparent', color: '#EA580C', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Reset Filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedSegments.map((seg) => {
                    const rowMenuId = `row:${seg.id}`;
                    const isFocused = selectedSegmentId === seg.id;
                    const isHovered = hoveredSegRowId === seg.id;
                    return (
                      <tr
                        key={seg.id}
                        onMouseEnter={() => setHoveredSegRowId(seg.id)}
                        onMouseLeave={() => setHoveredSegRowId((p) => (p === seg.id ? null : p))}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          backgroundColor: isFocused ? '#FFFBF7' : isHovered ? '#FAFBFD' : '#FFFFFF',
                          transition: 'background-color 0.14s ease',
                        }}
                      >
                        <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                            <span
                              aria-hidden="true"
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '8px',
                                backgroundColor: seg.softBg,
                                border: `1px solid ${seg.border}`,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {renderSegmentGlyph(seg.iconKey, seg.color, 14.5)}
                            </span>
                            <span style={{ fontWeight: '700', color: '#0F172A' }}>{seg.name}</span>
                            {seg.isCustom && (
                              <span
                                style={{
                                  fontSize: '9.5px',
                                  fontWeight: '700',
                                  padding: '1.5px 6px',
                                  borderRadius: '9999px',
                                  backgroundColor: seg.softBg,
                                  border: `1px solid ${seg.border}`,
                                  color: seg.color,
                                }}
                              >
                                Custom
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '11px 12px', color: '#334155', maxWidth: '250px' }}>{seg.description}</td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', fontWeight: '800', color: '#0F172A' }}>
                          {seg.count.toLocaleString('en-US')}
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', fontWeight: '700', color: '#334155' }}>
                          {seg.pctText}
                        </td>
                        <td style={{ padding: '8px 12px' }}>
                          <SegmentSparkline points={seg.sparkline} color={seg.color} uid={seg.id.replace(/[^a-zA-Z0-9]/g, '')} />
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div data-kpl-seg-menu-root="true" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            {seg.isCustom && (
                              <button
                                type="button"
                                aria-label={`Delete segment ${seg.name}`}
                                title="Delete custom segment"
                                onClick={() => { setOpenMenu(null); setRowMenuAnchor(null); setDeleteTargetSeg(seg); }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FEE2E2';
                                  e.currentTarget.style.borderColor = '#FCA5A5';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                                  e.currentTarget.style.borderColor = '#FECACA';
                                }}
                                style={{
                                  width: '30px',
                                  height: '30px',
                                  borderRadius: '8px',
                                  border: '1px solid #FECACA',
                                  backgroundColor: '#FEF2F2',
                                  color: '#DC2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  transition: 'all 0.14s ease',
                                }}
                              >
                                <Trash2 size={13.5} />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`View Accounts for ${seg.name}`}
                              onClick={() => { setOpenMenu(null); setRowMenuAnchor(null); setDetailSegmentId(seg.id); }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#FB923C';
                                e.currentTarget.style.backgroundColor = '#FFF7ED';
                                e.currentTarget.style.color = '#EA580C';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#E2E8F0';
                                e.currentTarget.style.backgroundColor = '#FFFFFF';
                                e.currentTarget.style.color = '#0F172A';
                              }}
                              style={{
                                height: '30px',
                                padding: '0 11px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#FFFFFF',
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
                              <Users size={12.5} color="#EA580C" />
                              <span>View Accounts</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`More actions for ${seg.name}`}
                              aria-haspopup="menu"
                              aria-expanded={openMenu === rowMenuId}
                              onClick={(e) => handleToggleRowMenu(e, seg)}
                              style={{
                                width: '28px',
                                height: '30px',
                                borderRadius: '8px',
                                border: openMenu === rowMenuId ? '1px solid #FED7AA' : '1px solid transparent',
                                backgroundColor: openMenu === rowMenuId ? '#FFF7ED' : 'transparent',
                                color: openMenu === rowMenuId ? '#EA580C' : '#475569',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <MoreVertical size={14} />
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

          {/* Table Pagination Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>
              {filteredSegments.length === 0
                ? 'Showing 0 of 0 segments'
                : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filteredSegments.length)} of ${filteredSegments.length} segments`}
            </span>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                aria-label="First page"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(1)}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage <= 1 ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage <= 1 ? 'default' : 'pointer' }}
              >
                <ChevronsLeft size={13} />
              </button>
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage <= 1 ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage <= 1 ? 'default' : 'pointer' }}
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  aria-current={safePage === pageNum ? 'page' : undefined}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    minWidth: '28px',
                    height: '28px',
                    padding: '0 7px',
                    borderRadius: '7px',
                    border: safePage === pageNum ? 'none' : '1px solid #E2E8F0',
                    background: safePage === pageNum ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : '#FFFFFF',
                    color: safePage === pageNum ? '#FFFFFF' : '#334155',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage >= totalPages ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage >= totalPages ? 'default' : 'pointer' }}
              >
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                aria-label="Last page"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage >= totalPages ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage >= totalPages ? 'default' : 'pointer' }}
              >
                <ChevronsRight size={13} />
              </button>
            </div>
          </div>
        </section>

        {/* Right: Quick Actions Card — Interactive Command Panel */}
        <section
          aria-label="Quick Actions"
          className="kpl-admin-card"
          style={{
            padding: 0,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E8EDF4',
          }}
        >
          <div
            style={{
              padding: '14px 16px',
              background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Zap size={14.5} color="#FFFFFF" />
              </span>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#FFFFFF', whiteSpace: 'nowrap' }}>
                Quick Actions
              </h2>
            </div>

            <span
              style={{
                fontSize: '10.5px',
                fontWeight: '800',
                padding: '3px 9px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.32)',
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {enrichedSegments.length} Tiers
            </span>
          </div>

          <div
            style={{
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              flex: 1,
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'center' }}>
              {[
                {
                  id: 'create',
                  label: 'Create New Segment',
                  sub: 'Add a new customer group',
                  Icon: Store,
                  RightIcon: Plus,
                  rightHoverTransform: 'none',
                  onClick: openCreateSegmentModal,
                },
                {
                  id: 'export',
                  label: 'Export Segments',
                  sub: `Download ${enrichedSegments.length}-tier CSV report`,
                  Icon: BarChart3,
                  RightIcon: Download,
                  rightHoverTransform: 'translateY(1.5px)',
                  onClick: () => handleExportSegmentsCsv(enrichedSegments, 'All Segments Quick Export'),
                },
                {
                  id: 'refresh',
                  label: 'Refresh Data',
                  sub: `Sync ${totalCustomerCount.toLocaleString('en-US')} accounts`,
                  Icon: RefreshCw,
                  RightIcon: Activity,
                  rightHoverTransform: 'scale(1.1)',
                  spin: isRefreshing,
                  onClick: handleRefreshSegments,
                },
              ].map((act) => {
                const hovered = hoveredQuickAct === act.id;
                const RightIcon = act.RightIcon;
                return (
                  <motion.button
                    key={act.id}
                    type="button"
                    whileHover={{ y: -1.5 }}
                    whileTap={{ scale: 0.99 }}
                    onMouseEnter={() => setHoveredQuickAct(act.id)}
                    onMouseLeave={() => setHoveredQuickAct((p) => (p === act.id ? null : p))}
                    onClick={act.onClick}
                    style={{
                      width: '100%',
                      minHeight: '62px',
                      padding: '11px 12px',
                      borderRadius: '12px',
                      border: hovered ? '1px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: hovered ? '#FFFBF7' : '#FFFFFF',
                      boxShadow: hovered
                        ? '0 8px 20px rgba(234, 88, 12, 0.12), inset 0 1px 0 #FFFFFF'
                        : '0 2px 6px rgba(15, 23, 42, 0.03)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '11px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.18s ease',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'relative',
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                        boxShadow: hovered
                          ? 'inset 0 1.5px 2px rgba(255,255,255,0.45), 0 6px 14px rgba(234, 88, 12, 0.28)'
                          : 'inset 0 1.5px 2px rgba(255,255,255,0.38), 0 4px 10px rgba(234, 88, 12, 0.18)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        overflow: 'hidden',
                        transform: hovered ? 'scale(1.05)' : 'scale(1)',
                        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                      }}
                    >
                      <AnimatePresence>
                        {hovered && (
                          <motion.span
                            initial={{ x: '-120%', opacity: 0 }}
                            animate={{ x: '160%', opacity: [0, 0.65, 0] }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.52, ease: 'easeInOut' }}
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
                      <act.Icon
                        size={17}
                        color="#FFFFFF"
                        strokeWidth={2.2}
                        style={{
                          position: 'relative',
                          zIndex: 1,
                          ...(act.spin ? { transform: 'rotate(360deg)', transition: 'transform 0.45s ease' } : {}),
                        }}
                      />
                    </span>

                    <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: '700',
                          color: '#0F172A',
                          lineHeight: 1.25,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {act.label}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '500',
                          color: '#64748B',
                          lineHeight: 1.3,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {act.sub}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        backgroundColor: hovered ? '#FFF7ED' : '#F8FAFC',
                        border: hovered ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        color: hovered ? '#EA580C' : '#64748B',
                        boxShadow: hovered ? '0 3px 8px rgba(234, 88, 12, 0.16), inset 0 1px 0 #FFFFFF' : 'inset 0 1px 0 #FFFFFF',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transform: hovered ? act.rightHoverTransform : 'none',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <RightIcon size={13.5} strokeWidth={2.25} />
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div
              style={{
                borderTop: '1px solid #F1F5F9',
                paddingTop: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '11px',
                color: '#64748B',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
                <span style={{ width: '6.5px', height: '6.5px', borderRadius: '50%', backgroundColor: '#16A34A', flexShrink: 0 }} />
                <span>{lastSyncedAt}</span>
              </span>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                {totalCustomerCount.toLocaleString('en-US')} tracked
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Modal 1: Premium Interactive Segment Details & Tier Workspace Modal */}
      {activeDetailSegment && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeDetailSegment.name} Segment Details`}
          onClick={(e) => { if (e.target === e.currentTarget) setDetailSegmentId(null); }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 990,
            backgroundColor: 'rgba(15, 23, 42, 0.54)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{
              width: '100%',
              maxWidth: '760px',
              maxHeight: '90vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 26px 60px rgba(15, 23, 42, 0.26)',
            }}
          >
            {/* Unified Website Orange Header */}
            <div
              style={{
                padding: '15px 20px',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                <span style={{ width: '38px', height: '38px', borderRadius: '11px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.34)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {renderSegmentGlyph(activeDetailSegment.iconKey, '#FFFFFF', 18)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: '800', color: '#FFFFFF' }}>
                      {activeDetailSegment.name} Segment Workspace
                    </h3>
                    <span style={{ fontSize: '10.5px', fontWeight: '800', padding: '2px 8px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.32)', color: '#FFFFFF' }}>
                      {activeDetailSegment.pctText} Share
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.92)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {activeDetailSegment.description}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close segment details modal"
                onClick={() => setDetailSegmentId(null)}
                style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.32)', backgroundColor: 'rgba(255,255,255,0.16)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Live Segment Switcher Rail */}
            <div
              role="tablist"
              aria-label="Switch segment inside modal"
              className="kpl-cust-scroll"
              style={{
                padding: '9px 20px',
                backgroundColor: '#FFFBF7',
                borderBottom: '1px solid #F3E2D2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                overflowX: 'auto',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {enrichedSegments.map((seg) => {
                  const isCur = seg.id === activeDetailSegment.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={isCur}
                      onClick={() => setDetailSegmentId(seg.id)}
                      style={{
                        padding: '4.5px 11px',
                        borderRadius: '9999px',
                        border: isCur ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        backgroundColor: isCur ? '#FFF7ED' : '#FFFFFF',
                        color: isCur ? '#EA580C' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: seg.color }} />
                      <span>{seg.name}</span>
                      <span style={{ fontSize: '10.5px', opacity: 0.8 }}>{seg.count.toLocaleString('en-US')}</span>
                    </button>
                  );
                })}
              </div>

              <span style={{ fontSize: '11px', fontWeight: '700', color: '#16A34A', whiteSpace: 'nowrap' }}>
                +{activeDetailSegment.growthRate} QoQ
              </span>
            </div>

            <div className="kpl-cust-scroll" style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* 4 Telemetry Tiles */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px' }}>
                {[
                  { label: 'Total Accounts', value: activeDetailSegment.count.toLocaleString('en-US'), sub: `${activeDetailSegment.assignedCustomers.length} in directory`, accent: '#0F172A' },
                  { label: 'Portfolio Share', value: activeDetailSegment.pctText, sub: `+${activeDetailSegment.growthRate} growth`, accent: '#EA580C' },
                  { label: 'Directory Spend', value: formatCurrencyUsd(activeDetailSegment.spendUsd), sub: 'Active bookings', accent: '#0F172A' },
                  { label: 'VIP & Avg Credit', value: `${activeDetailSegment.vipCount} VIP`, sub: `Avg ${formatCurrencyUsd(activeDetailSegment.avgCredit)}`, accent: '#16A34A' },
                ].map((stat) => (
                  <div key={stat.label} style={{ padding: '10px 12px', borderRadius: '11px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>{stat.label}</div>
                    <div style={{ fontSize: '15.5px', fontWeight: '800', color: stat.accent, marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>{stat.value}</div>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>{stat.sub}</div>
                  </div>
                ))}
              </div>

              {/* Directory Accounts Roster with Live Search, Filter & Tier Migration */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ padding: '10px 13px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                      {activeDetailSegment.name} Directory ({filteredDetailAccounts.length})
                    </span>
                    <div style={{ display: 'inline-flex', padding: '2px', borderRadius: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                      {['All', 'Active', 'VIP'].map((fOpt) => (
                        <button
                          key={fOpt}
                          type="button"
                          aria-pressed={detailStatusFilter === fOpt}
                          onClick={() => setDetailStatusFilter(fOpt)}
                          style={{
                            padding: '2.5px 8px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: detailStatusFilter === fOpt ? '#FFF7ED' : 'transparent',
                            color: detailStatusFilter === fOpt ? '#EA580C' : '#64748B',
                            fontSize: '11px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          {fOpt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '30px', width: '195px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', padding: '0 8px' }}>
                    <Search size={12.5} color="#64748B" />
                    <input
                      id="kpl-seg-detail-search"
                      type="text"
                      placeholder="Search account or ID..."
                      value={detailSearch}
                      onChange={(e) => setDetailSearch(e.target.value)}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '11.5px', color: '#0F172A', outline: 'none' }}
                    />
                    {detailSearch && (
                      <button type="button" aria-label="Clear segment account search" onClick={() => setDetailSearch('')} style={{ border: 'none', background: 'transparent', padding: 0, color: '#94A3B8', cursor: 'pointer', display: 'inline-flex' }}>
                        <X size={11.5} />
                      </button>
                    )}
                  </div>
                </div>

                {filteredDetailAccounts.length === 0 ? (
                  <div style={{ padding: '22px 14px', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>
                    No {activeDetailSegment.name} accounts match your current filter.{' '}
                    {(detailSearch || detailStatusFilter !== 'All') && (
                      <button
                        type="button"
                        onClick={() => { setDetailSearch(''); setDetailStatusFilter('All'); }}
                        style={{ border: 'none', background: 'transparent', color: '#EA580C', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={{ maxHeight: '245px', overflowY: 'auto' }} className="kpl-cust-scroll">
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                          {['ID', 'Customer', 'Region', 'Segment Tier', 'VIP Status', 'Spend', 'Action'].map((col) => (
                            <th key={col} style={{ padding: '8px 10px', textAlign: col === 'Action' ? 'center' : 'left', color: '#475569', fontWeight: '700', whiteSpace: 'nowrap' }}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDetailAccounts.map((c) => (
                            <tr key={c.id} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: '#FFFFFF' }}>
                              <td style={{ padding: '8.5px 10px', fontWeight: '700', color: '#2563EB', whiteSpace: 'nowrap' }}>{c.customerId}</td>
                              <td style={{ padding: '8.5px 10px', fontWeight: '700', color: '#0F172A' }}>
                                <div>{c.name}</div>
                                <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B' }}>{c.status} · {c.totalShipments} ship.</div>
                              </td>
                              <td style={{ padding: '8.5px 10px', color: '#475569', whiteSpace: 'nowrap' }}>{c.region}</td>
                              <td style={{ padding: '8.5px 10px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'inline-flex', gap: '3px' }}>
                                  {CUSTOMER_TYPES.map((t) => {
                                    const btnStyle = CUSTOMER_TYPE_STYLES[t] || CUSTOMER_TYPE_STYLES.Corporate;
                                    return (
                                      <button
                                        key={t}
                                        type="button"
                                        onClick={() => handleWorkspaceChangeType(c, t)}
                                        style={{
                                          padding: '2px 6.5px',
                                          borderRadius: '6px',
                                          border: c.type === t ? `1px solid ${btnStyle.border}` : '1px solid #E2E8F0',
                                          backgroundColor: c.type === t ? btnStyle.bg : '#FFFFFF',
                                          color: c.type === t ? btnStyle.color : '#64748B',
                                          fontSize: '10.5px',
                                          fontWeight: '700',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        {t}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                              <td style={{ padding: '8.5px 10px', whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  onClick={() => handleWorkspaceTogglePremium(c)}
                                  style={{
                                    padding: '2.5px 8px',
                                    borderRadius: '9999px',
                                    border: c.isPremium ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                                    backgroundColor: c.isPremium ? '#FFF7ED' : '#F8FAFC',
                                    color: c.isPremium ? '#EA580C' : '#64748B',
                                    fontSize: '10.5px',
                                    fontWeight: '700',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Star size={10.5} fill={c.isPremium ? '#EA580C' : 'none'} color={c.isPremium ? '#EA580C' : '#64748B'} />
                                  <span>{c.isPremium ? 'Premium' : 'Standard'}</span>
                                </button>
                              </td>
                              <td style={{ padding: '8.5px 10px', fontWeight: '700', color: '#0F172A', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                                {formatCurrencyUsd(c.totalSpendUsd)}
                              </td>
                              <td style={{ padding: '8.5px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  aria-label={`Inspect ${c.customerId}`}
                                  onClick={() => {
                                    setDetailSegmentId(null);
                                    onInspectCustomer?.(c);
                                  }}
                                  style={{ width: '27px', height: '27px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                >
                                  <Eye size={13} />
                                </button>
                              </td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleExportSegmentsCsv([activeDetailSegment], `${activeDetailSegment.name} Segment`)}
                  style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <Download size={13} color="#EA580C" /> Export {activeDetailSegment.name} CSV
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setDetailSegmentId(null)}
                    style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Close
                  </button>
                  {onOpenViewCustomers && (
                    <button
                      type="button"
                      onClick={() => { setDetailSegmentId(null); onOpenViewCustomers(); }}
                      style={{ height: '36px', padding: '0 15px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                    >
                      <span>View Customer Directory</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Modal 2: Clean Compact Create / Edit Segment Modal */}
      {segmentFormModal && typeof document !== 'undefined' && createPortal(
        (() => {
          const isCreateMode = segmentFormModal.mode === 'create';
          const isEditableCustom = isCreateMode || Boolean(segmentFormModal.segment?.isCustom);
          const activeTone = SEGMENT_ACCENT_PALETTE.find((p) => p.color === segFormColor) || SEGMENT_ACCENT_PALETTE[0];
          const previewCountNum = Math.max(0, Number(String(segFormCount).replace(/[^\d]/g, '')) || 0);
          const projectedPoolTotal = isCreateMode
            ? totalCustomerCount + previewCountNum
            : Math.max(1, totalCustomerCount - (segmentFormModal.segment?.count || 0) + previewCountNum);
          const previewSharePct = projectedPoolTotal > 0 ? ((previewCountNum / projectedPoolTotal) * 100).toFixed(1) : '0.0';

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={isCreateMode ? 'Create New Segment' : `Edit ${segmentFormModal.segment?.name} Segment`}
              onClick={(e) => { if (e.target === e.currentTarget) setSegmentFormModal(null); }}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 995,
                backgroundColor: 'rgba(15, 23, 42, 0.54)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
              }}
            >
              <motion.form
                onSubmit={handleSaveSegmentModal}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                style={{
                  width: '100%',
                  maxWidth: '485px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '18px',
                  border: '1px solid #E2E8F0',
                  overflow: 'hidden',
                  boxShadow: '0 24px 56px rgba(15, 23, 42, 0.25)',
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: '15px 20px',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <span
                      aria-hidden="true"
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        border: '1px solid rgba(255,255,255,0.34)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {renderSegmentGlyph(segFormIcon, '#FFFFFF', 16)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#FFFFFF' }}>
                        {isCreateMode ? 'Create New Segment' : `Edit ${segmentFormModal.segment?.name} Segment`}
                      </h3>
                      <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.9)', marginTop: '1px' }}>
                        {isCreateMode ? 'Group customers by criteria, region, and color.' : 'Update segment details and targeting.'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close segment form modal"
                    onClick={() => setSegmentFormModal(null)}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.3)',
                      backgroundColor: 'rgba(255,255,255,0.16)',
                      color: '#FFFFFF',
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

                {/* Focused 4-Row Body */}
                <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '13px' }}>
                  <div>
                    <label htmlFor="kpl-seg-form-name" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                      Segment Name<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                    </label>
                    <input
                      id="kpl-seg-form-name"
                      type="text"
                      disabled={!isEditableCustom}
                      value={segFormName}
                      onBlur={() => setSegFormTouched((p) => ({ ...p, name: true }))}
                      onChange={(e) => setSegFormName(e.target.value)}
                      placeholder="e.g. Priority Freight Partners"
                      style={{
                        width: '100%',
                        height: '40px',
                        borderRadius: '10px',
                        border: getSegErr('name') ? '1px solid #EF4444' : '1px solid #E2E8F0',
                        backgroundColor: !isEditableCustom ? '#F8FAFC' : '#FFFFFF',
                        padding: '0 12px',
                        fontSize: '12.5px',
                        fontWeight: '600',
                        color: '#0F172A',
                        outline: 'none',
                      }}
                    />
                    {getSegErr('name') && <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{getSegErr('name')}</div>}
                  </div>

                  <div>
                    <label htmlFor="kpl-seg-form-desc" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                      Description<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                    </label>
                    <input
                      id="kpl-seg-form-desc"
                      type="text"
                      value={segFormDesc}
                      onBlur={() => setSegFormTouched((p) => ({ ...p, description: true }))}
                      onChange={(e) => setSegFormDesc(e.target.value)}
                      placeholder="e.g. High-volume exporters on APAC-EU routes"
                      style={{
                        width: '100%',
                        height: '40px',
                        borderRadius: '10px',
                        border: getSegErr('description') ? '1px solid #EF4444' : '1px solid #E2E8F0',
                        padding: '0 12px',
                        fontSize: '12.5px',
                        color: '#0F172A',
                        outline: 'none',
                      }}
                    />
                    {getSegErr('description') && <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{getSegErr('description')}</div>}
                  </div>

                  {isEditableCustom && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '12px', alignItems: 'start' }}>
                      <div>
                        <label htmlFor="kpl-seg-form-count" style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                          Initial Customers<span style={{ color: '#EA580C', marginLeft: '2px' }}>*</span>
                        </label>
                        <input
                          id="kpl-seg-form-count"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={segFormCount}
                          onBlur={() => setSegFormTouched((p) => ({ ...p, count: true }))}
                          onChange={(e) => setSegFormCount(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          style={{
                            width: '100%',
                            height: '40px',
                            borderRadius: '10px',
                            border: getSegErr('count') ? '1px solid #EF4444' : '1px solid #E2E8F0',
                            padding: '0 12px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            color: '#0F172A',
                            outline: 'none',
                          }}
                        />
                        {getSegErr('count') && <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#DC2626', marginTop: '4px' }}>{getSegErr('count')}</div>}
                      </div>

                      <CustomerDropdown
                        id="kpl-seg-form-region"
                        label="Target Region"
                        portalMenu
                        width="100%"
                        minWidth="0"
                        leadingIcon={Globe}
                        triggerAriaLabel="Select segment target region"
                        listboxAriaLabel="Segment Target Region Options"
                        value={segFormRegion}
                        options={['All Regions', 'Asia', 'Europe', 'North America', 'Middle East']}
                        isOpen={openMenu === 'segRegion'}
                        onToggle={() => setOpenMenu((p) => (p === 'segRegion' ? null : 'segRegion'))}
                        onSelect={(opt) => {
                          setSegFormRegion(opt);
                          setOpenMenu(null);
                        }}
                      />
                    </div>
                  )}

                  {isEditableCustom && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>Accent Color</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                          {SEGMENT_ACCENT_PALETTE.map((swatch) => {
                            const selected = segFormColor === swatch.color;
                            return (
                              <button
                                key={swatch.color}
                                type="button"
                                aria-label={`Color ${swatch.color}`}
                                title={swatch.label}
                                onClick={() => setSegFormColor(swatch.color)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '50%',
                                  backgroundColor: swatch.color,
                                  border: selected ? '2.5px solid #0F172A' : '2px solid #E2E8F0',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  boxShadow: selected ? '0 3px 8px rgba(15,23,42,0.16)' : 'none',
                                }}
                              >
                                {selected && <Check size={12.5} color="#FFFFFF" strokeWidth={3} />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>Segment Icon</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {SEGMENT_ICON_OPTIONS.map((opt) => {
                            const selected = segFormIcon === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                aria-label={`Icon ${opt.label}`}
                                title={opt.label}
                                onClick={() => setSegFormIcon(opt.key)}
                                style={{
                                  width: '30px',
                                  height: '30px',
                                  borderRadius: '8px',
                                  border: selected ? `1.5px solid ${activeTone.color}` : '1px solid #E2E8F0',
                                  backgroundColor: selected ? activeTone.softBg : '#FFFFFF',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                {renderSegmentGlyph(opt.key, selected ? activeTone.color : '#64748B', 14)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Clean Footer */}
                <div
                  style={{
                    padding: '13px 20px',
                    borderTop: '1px solid #F1F5F9',
                    backgroundColor: '#FAFBFD',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B' }}>
                    {isEditableCustom
                      ? `${previewCountNum.toLocaleString('en-US')} accounts · ${previewSharePct}% share`
                      : 'Core tier profile'}
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setSegmentFormModal(null)}
                      style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{ height: '36px', padding: '0 18px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(234, 88, 12, 0.24)' }}
                    >
                      {isCreateMode ? 'Create Segment' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </motion.form>
            </div>
          );
        })(),
        document.body
      )}

      {/* Modal 4: Dedicated Tier Upgrade Readiness Queue Popup */}
      {isUpgradeQueueOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tier Upgrade Readiness Queue"
          onClick={(e) => { if (e.target === e.currentTarget) setIsUpgradeQueueOpen(false); }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 992,
            backgroundColor: 'rgba(15, 23, 42, 0.54)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{
              width: '100%',
              maxWidth: '750px',
              maxHeight: '90vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 26px 60px rgba(15, 23, 42, 0.26)',
            }}
          >
            {/* Unified Website Orange Header */}
            <div
              style={{
                padding: '15px 20px',
                background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                <span style={{ width: '38px', height: '38px', borderRadius: '11px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.34)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <TrendingUp size={18} color="#FFFFFF" />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: '800', color: '#FFFFFF' }}>
                      Tier Upgrade Readiness Queue
                    </h3>
                    <span style={{ fontSize: '10.5px', fontWeight: '800', padding: '2px 8px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.32)', color: '#FFFFFF' }}>
                      {allUpgradeQueue.length} Eligible
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.92)', marginTop: '2px' }}>
                    Review and approve tier upgrades scored by shipment frequency and spend.
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close upgrade queue modal"
                onClick={() => setIsUpgradeQueueOpen(false)}
                style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.32)', backgroundColor: 'rgba(255,255,255,0.16)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="kpl-cust-scroll" style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Queue Telemetry Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px' }}>
                {[
                  { label: 'Eligible Accounts', value: String(allUpgradeQueue.length), sub: `${highFitQueueItems.length} high fit (≥90%)`, accent: '#0F172A' },
                  { label: 'SME → Corporate', value: String(allUpgradeQueue.filter((i) => i.fromTier === 'SME').length), sub: 'Enterprise candidates', accent: '#2563EB' },
                  { label: 'Indiv → SME', value: String(allUpgradeQueue.filter((i) => i.fromTier === 'Individual').length), sub: 'Growth candidates', accent: '#16A34A' },
                  { label: 'Combined Queue Spend', value: formatCurrencyUsd(allUpgradeQueue.reduce((s, i) => s + (Number(i.customer.totalSpendUsd) || 0), 0)), sub: 'Active EXIM volume', accent: '#EA580C' },
                ].map((stat) => (
                  <div key={stat.label} style={{ padding: '10px 12px', borderRadius: '11px', backgroundColor: '#FAFBFD', border: '1px solid #EEF2F6' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>{stat.label}</div>
                    <div style={{ fontSize: '15.5px', fontWeight: '800', color: stat.accent, marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>{stat.value}</div>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>{stat.sub}</div>
                  </div>
                ))}
              </div>

              {/* Filter & Queue Table */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ padding: '10px 13px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'inline-flex', padding: '2px', borderRadius: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                    {[
                      { id: 'All', label: 'All Eligible' },
                      { id: 'SME', label: 'SME → Corporate' },
                      { id: 'Individual', label: 'Indiv → SME' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={queuePathFilter === tab.id}
                        onClick={() => setQueuePathFilter(tab.id)}
                        style={{
                          padding: '3.5px 9px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: queuePathFilter === tab.id ? '#FFF7ED' : 'transparent',
                          color: queuePathFilter === tab.id ? '#EA580C' : '#64748B',
                          fontSize: '11px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '30px', width: '205px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', padding: '0 8px' }}>
                    <Search size={12.5} color="#64748B" />
                    <input
                      id="kpl-upgrade-queue-search"
                      type="text"
                      placeholder="Search candidate or reason..."
                      value={queueSearch}
                      onChange={(e) => setQueueSearch(e.target.value)}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '11.5px', color: '#0F172A', outline: 'none' }}
                    />
                    {queueSearch && (
                      <button type="button" aria-label="Clear upgrade queue search" onClick={() => setQueueSearch('')} style={{ border: 'none', background: 'transparent', padding: 0, color: '#94A3B8', cursor: 'pointer', display: 'inline-flex' }}>
                        <X size={11.5} />
                      </button>
                    )}
                  </div>
                </div>

                {filteredQueueItems.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                    {allUpgradeQueue.length === 0
                      ? 'All eligible accounts in the queue have already been upgraded.'
                      : 'No upgrade candidates match your filter criteria.'}
                  </div>
                ) : (
                  <div style={{ maxHeight: '250px', overflowY: 'auto' }} className="kpl-cust-scroll">
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                          {['Customer', 'Migration Path', 'Fit Score', 'Spend & Volume', 'Action'].map((col) => (
                            <th key={col} style={{ padding: '8.5px 10px', textAlign: col === 'Action' ? 'right' : 'left', color: '#475569', fontWeight: '700', whiteSpace: 'nowrap' }}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredQueueItems.map(({ customer: c, fromTier, targetTier, score, reason }) => (
                          <tr key={c.id} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: '#FFFFFF' }}>
                            <td style={{ padding: '9px 10px' }}>
                              <div style={{ fontWeight: '700', color: '#0F172A' }}>
                                {c.name} <span style={{ fontSize: '11px', fontWeight: '700', color: '#2563EB' }}>({c.customerId})</span>
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '1px' }}>{c.region} · {reason}</div>
                            </td>
                            <td style={{ padding: '9px 10px', whiteSpace: 'nowrap' }}>
                              <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569', padding: '2.5px 8px', borderRadius: '9999px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                                {fromTier} → <strong style={{ color: '#EA580C' }}>{targetTier}</strong>
                              </span>
                            </td>
                            <td style={{ padding: '9px 10px', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                <div style={{ width: '52px', height: '5px', borderRadius: '9999px', backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
                                  <div style={{ width: `${score}%`, height: '100%', backgroundColor: score >= 90 ? '#16A34A' : '#EA580C', borderRadius: '9999px' }} />
                                </div>
                                <strong style={{ fontSize: '11.5px', color: score >= 90 ? '#15803D' : '#EA580C' }}>{score}%</strong>
                              </div>
                            </td>
                            <td style={{ padding: '9px 10px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                              <div style={{ fontWeight: '700', color: '#0F172A' }}>{formatCurrencyUsd(c.totalSpendUsd)}</div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>{c.totalShipments} shipments</div>
                            </td>
                            <td style={{ padding: '9px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <button
                                  type="button"
                                  aria-label={`Inspect queued customer ${c.customerId}`}
                                  onClick={() => {
                                    setIsUpgradeQueueOpen(false);
                                    onInspectCustomer?.(c);
                                  }}
                                  style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                >
                                  <Eye size={13} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Approve promotion for ${c.customerId}`}
                                  onClick={() => handleWorkspaceChangeType(c, targetTier)}
                                  style={{
                                    height: '28px',
                                    padding: '0 11px',
                                    borderRadius: '7px',
                                    border: '1px solid #FED7AA',
                                    backgroundColor: '#FFF7ED',
                                    color: '#EA580C',
                                    fontSize: '11px',
                                    fontWeight: '800',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Promote
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleExportQueueCsv}
                  style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <Download size={13} color="#EA580C" /> Export Queue CSV
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsUpgradeQueueOpen(false)}
                    style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Close
                  </button>
                  {highFitQueueItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleBatchPromoteHighFit}
                      style={{ height: '36px', padding: '0 15px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                    >
                      <CheckCircle2 size={13.5} />
                      <span>Promote High Fit ({highFitQueueItems.length})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Portaled 3-Dots Segment Row Action Menu (Zero Table Overflow Clipping) */}
      {rowMenuAnchor && openMenu === `row:${rowMenuAnchor.seg.id}` && typeof document !== 'undefined' && createPortal(
        <div
          role="menu"
          data-kpl-seg-menu-root="true"
          aria-label={`${rowMenuAnchor.seg.name} Segment Actions`}
          style={{
            position: 'fixed',
            ...(rowMenuAnchor.openUp
              ? { bottom: `${rowMenuAnchor.bottom}px` }
              : { top: `${rowMenuAnchor.top}px` }),
            right: `${rowMenuAnchor.right}px`,
            width: '188px',
            backgroundColor: '#FFFFFF',
            borderRadius: '11px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.18)',
            padding: '5px',
            zIndex: 960,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            textAlign: 'left',
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const targetId = rowMenuAnchor.seg.id;
              setOpenMenu(null);
              setRowMenuAnchor(null);
              setDetailSegmentId(targetId);
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FFF7ED'; e.currentTarget.style.color = '#EA580C'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#0F172A'; }}
            style={{ width: '100%', padding: '7.5px 9px', borderRadius: '7px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: '600', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s ease' }}
          >
            <Users size={13} color="#EA580C" /> View Accounts
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const targetSeg = rowMenuAnchor.seg;
              setRowMenuAnchor(null);
              openEditSegmentModal(targetSeg);
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FFF7ED'; e.currentTarget.style.color = '#EA580C'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#0F172A'; }}
            style={{ width: '100%', padding: '7.5px 9px', borderRadius: '7px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: '600', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s ease' }}
          >
            <Pencil size={13} color="#EA580C" /> Edit Segment
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const targetSeg = rowMenuAnchor.seg;
              setRowMenuAnchor(null);
              handleExportSegmentsCsv([targetSeg], `${targetSeg.name} Segment`);
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FFF7ED'; e.currentTarget.style.color = '#EA580C'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#0F172A'; }}
            style={{ width: '100%', padding: '7.5px 9px', borderRadius: '7px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: '600', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s ease' }}
          >
            <Download size={13} color="#EA580C" /> Export Segment CSV
          </button>
          {rowMenuAnchor.seg.isCustom && (
            <>
              <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '2px 4px' }} />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const targetSeg = rowMenuAnchor.seg;
                  setOpenMenu(null);
                  setRowMenuAnchor(null);
                  setDeleteTargetSeg(targetSeg);
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FEF2F2'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                style={{ width: '100%', padding: '7.5px 9px', borderRadius: '7px', border: 'none', background: 'transparent', fontSize: '12px', fontWeight: '700', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s ease' }}
              >
                <Trash2 size={13} color="#DC2626" /> Delete Segment
              </button>
            </>
          )}
        </div>,
        document.body
      )}

      {/* Modal 3: Premium Delete Custom Segment Confirmation */}
      {deleteTargetSeg && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete Customer Segment"
          onClick={(e) => { if (e.target === e.currentTarget) setDeleteTargetSeg(null); }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 995,
            backgroundColor: 'rgba(15, 23, 42, 0.56)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              border: '1px solid #E2E8F0',
              overflow: 'hidden',
              boxShadow: '0 24px 52px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div style={{ padding: '14px 18px', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <span style={{ width: '30px', height: '30px', borderRadius: '9px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.34)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={14.5} color="#FFFFFF" />
                </span>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#FFFFFF' }}>
                  Delete Custom Segment
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close delete segment modal"
                onClick={() => setDeleteTargetSeg(null)}
                style={{ width: '26px', height: '26px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.16)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={13.5} />
              </button>
            </div>

            <div style={{ padding: '16px 18px' }}>
              <div style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #FEE2E2', backgroundColor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>{deleteTargetSeg.name}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#DC2626', backgroundColor: '#FFFFFF', border: '1px solid #FECACA', borderRadius: '9999px', padding: '2px 8px' }}>
                  {Number(deleteTargetSeg.count || 0).toLocaleString('en-US')} accounts
                </span>
              </div>
              <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                This removes <strong>{deleteTargetSeg.name}</strong> from your saved customer segments and distribution charts. Existing Customer Directory accounts remain untouched.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setDeleteTargetSeg(null)}
                  style={{ height: '36px', padding: '0 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteSegment}
                  style={{ height: '36px', padding: '0 16px', borderRadius: '9px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 10px rgba(220, 38, 38, 0.25)' }}
                >
                  Delete Segment
                </button>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </div>
  );
};

const ACTIVITY_PORTFOLIO_BASELINES = {
  total: 12480,
  customer: 8920,
  system: 3120,
  document: 2440,
};

const ACTIVITY_TODAY_ISO = typeof Date !== 'undefined' ? new Date().toISOString().slice(0, 10) : '2026-12-11';
const ACTIVITY_DEFAULT_RANGE = {
  start: '2025-10-01',
  end: ACTIVITY_TODAY_ISO > '2025-10-31' ? ACTIVITY_TODAY_ISO : '2025-10-31',
};
const ACTIVITY_SEED_IDS = new Set(CUSTOMER_ACTIVITY_SEED.map((s) => s.id));

const ACTIVITY_LEDGER_SEED = [
  {
    id: 'act-101',
    eventId: 'EVT-4210',
    dateTime: 'Oct 31, 2025 16:45',
    isoDate: '2025-10-31',
    customerId: 'CUST-1001',
    customerName: 'ABC Traders Pvt Ltd',
    activityType: 'Customer',
    group: 'customer',
    actionLabel: 'Logged In',
    details: '—',
    ipAddress: '192.168.1.10',
    status: 'Success',
    actor: 'R. Deshmukh (Client)',
  },
  {
    id: 'act-102',
    eventId: 'EVT-4209',
    dateTime: 'Oct 31, 2025 15:32',
    isoDate: '2025-10-31',
    customerId: 'CUST-1002',
    customerName: 'Global Imports Ltd',
    activityType: 'Shipment',
    group: 'customer',
    actionLabel: 'Booked',
    details: 'Shipment #SHP7845',
    ipAddress: '192.168.1.22',
    status: 'Success',
    actor: 'K. Vermeer',
  },
  {
    id: 'act-103',
    eventId: 'EVT-4208',
    dateTime: 'Oct 31, 2025 14:20',
    isoDate: '2025-10-31',
    customerId: 'CUST-1003',
    customerName: 'Skyline Exports',
    activityType: 'Document',
    group: 'document',
    actionLabel: 'Downloaded',
    details: 'Invoice #INV2301',
    ipAddress: '192.168.1.35',
    status: 'Success',
    actor: 'D. Patel (Finance)',
  },
  {
    id: 'act-104',
    eventId: 'EVT-4207',
    dateTime: 'Oct 31, 2025 13:15',
    isoDate: '2025-10-31',
    customerId: 'CUST-1004',
    customerName: 'Oceanic Freight Co.',
    activityType: 'Customer',
    group: 'customer',
    actionLabel: 'Updated Profile',
    details: 'Contact Details',
    ipAddress: '192.168.1.42',
    status: 'Success',
    actor: 'Compliance Ops',
  },
  {
    id: 'act-105',
    eventId: 'EVT-4206',
    dateTime: 'Oct 31, 2025 11:50',
    isoDate: '2025-10-31',
    customerId: 'CUST-1005',
    customerName: 'Pacific Traders',
    activityType: 'Report',
    group: 'system',
    actionLabel: 'Viewed',
    details: 'Shipment Report',
    ipAddress: '192.168.1.38',
    status: 'Info',
    actor: 'M. Tan (Director)',
  },
  {
    id: 'act-106',
    eventId: 'EVT-4205',
    dateTime: 'Oct 30, 2025 18:10',
    isoDate: '2025-10-30',
    customerId: 'CUST-1006',
    customerName: 'Emirates Horizon Trade',
    activityType: 'Document',
    group: 'document',
    actionLabel: 'Downloaded',
    details: 'Bill of Lading #BOL-4490',
    ipAddress: '192.168.1.51',
    status: 'Success',
    actor: 'A. Al-Mansoor',
  },
  {
    id: 'act-107',
    eventId: 'EVT-4204',
    dateTime: 'Oct 29, 2025 16:04',
    isoDate: '2025-10-29',
    customerId: 'CUST-1001',
    customerName: 'ABC Traders Pvt Ltd',
    activityType: 'System',
    group: 'system',
    actionLabel: 'Verified',
    details: 'KYB Compliance Audit',
    ipAddress: '10.24.0.14',
    status: 'Info',
    actor: 'System Engine',
  },
  {
    id: 'act-108',
    eventId: 'EVT-4203',
    dateTime: 'Oct 28, 2025 14:40',
    isoDate: '2025-10-28',
    customerId: 'CUST-1002',
    customerName: 'Global Imports Ltd',
    activityType: 'Shipment',
    group: 'customer',
    actionLabel: 'Booked',
    details: 'Container #CON-8821',
    ipAddress: '192.168.1.22',
    status: 'Success',
    actor: 'K. Vermeer',
  },
  {
    id: 'act-109',
    eventId: 'EVT-4202',
    dateTime: 'Oct 27, 2025 11:25',
    isoDate: '2025-10-27',
    customerId: 'CUST-1007',
    customerName: 'Nordic Timber Imports',
    activityType: 'Document',
    group: 'document',
    actionLabel: 'Downloaded',
    details: 'Customs Entry #CUS-192',
    ipAddress: '192.168.1.64',
    status: 'Success',
    actor: 'E. Lindqvist',
  },
  {
    id: 'act-110',
    eventId: 'EVT-4201',
    dateTime: 'Oct 25, 2025 09:50',
    isoDate: '2025-10-25',
    customerId: 'CUST-1008',
    customerName: 'Bavarian Precision GmbH',
    activityType: 'Customer',
    group: 'customer',
    actionLabel: 'Logged In',
    details: 'Portal Session #8902',
    ipAddress: '192.168.1.78',
    status: 'Success',
    actor: 'L. Weber',
  },
  {
    id: 'act-111',
    eventId: 'EVT-4200',
    dateTime: 'Oct 22, 2025 17:12',
    isoDate: '2025-10-22',
    customerId: 'CUST-1009',
    customerName: 'Nippon Marine Tech',
    activityType: 'System',
    group: 'system',
    actionLabel: 'Verified',
    details: 'Credit Line SLA Sync',
    ipAddress: '10.24.0.19',
    status: 'Info',
    actor: 'Billing Automator',
  },
  {
    id: 'act-112',
    eventId: 'EVT-4199',
    dateTime: 'Oct 18, 2025 12:35',
    isoDate: '2025-10-18',
    customerId: 'CUST-1010',
    customerName: 'Seoul Semiconductors Co.',
    activityType: 'Document',
    group: 'document',
    actionLabel: 'Downloaded',
    details: 'Air Waybill #AWB-7310',
    ipAddress: '192.168.1.89',
    status: 'Success',
    actor: 'J. Park',
  },
  {
    id: 'act-113',
    eventId: 'EVT-4198',
    dateTime: 'Oct 14, 2025 15:05',
    isoDate: '2025-10-14',
    customerId: 'CUST-1011',
    customerName: 'AusCargo Logistics',
    activityType: 'Shipment',
    group: 'customer',
    actionLabel: 'Booked',
    details: 'Shipment #SHP7612',
    ipAddress: '192.168.1.93',
    status: 'Success',
    actor: 'S. Mitchell',
  },
  {
    id: 'act-114',
    eventId: 'EVT-4197',
    dateTime: 'Oct 09, 2025 10:18',
    isoDate: '2025-10-09',
    customerId: 'CUST-1012',
    customerName: 'Maple Leaf Artisans',
    activityType: 'Report',
    group: 'document',
    actionLabel: 'Viewed',
    details: 'Quarterly Spend Ledger',
    ipAddress: '192.168.1.95',
    status: 'Info',
    actor: 'N. Tremblay',
  },
  {
    id: 'act-115',
    eventId: 'EVT-4196',
    dateTime: 'Oct 03, 2025 08:45',
    isoDate: '2025-10-03',
    customerId: 'CUST-1004',
    customerName: 'Oceanic Freight Co.',
    activityType: 'System',
    group: 'system',
    actionLabel: 'Flagged',
    details: 'KYB Renewal Alert',
    ipAddress: '10.24.0.14',
    status: 'Flagged',
    actor: 'Compliance Engine',
  },
];

const ACTIVITY_TREND_SERIES = {
  'This Month': [
    { tick: 'Oct 1', primary: 26, secondary: 18 },
    { tick: '', primary: 32, secondary: 21 },
    { tick: '', primary: 29, secondary: 24 },
    { tick: 'Oct 8', primary: 38, secondary: 23 },
    { tick: '', primary: 34, secondary: 20 },
    { tick: '', primary: 41, secondary: 25 },
    { tick: 'Oct 15', primary: 39, secondary: 22 },
    { tick: '', primary: 46, secondary: 24 },
    { tick: '', primary: 37, secondary: 21 },
    { tick: 'Oct 22', primary: 48, secondary: 26 },
    { tick: '', primary: 42, secondary: 24 },
    { tick: '', primary: 44, secondary: 25 },
    { tick: 'Oct 31', primary: 45, secondary: 27 },
  ],
  'Last Week': [
    { tick: 'Mon', primary: 38, secondary: 22 },
    { tick: 'Tue', primary: 43, secondary: 24 },
    { tick: 'Wed', primary: 40, secondary: 20 },
    { tick: 'Thu', primary: 49, secondary: 26 },
    { tick: 'Fri', primary: 45, secondary: 25 },
    { tick: 'Sat', primary: 33, secondary: 18 },
    { tick: 'Sun', primary: 36, secondary: 20 },
  ],
  'This Quarter': [
    { tick: 'Aug W1', primary: 34, secondary: 21 },
    { tick: 'Aug W3', primary: 39, secondary: 23 },
    { tick: 'Sep W1', primary: 42, secondary: 25 },
    { tick: 'Sep W3', primary: 45, secondary: 26 },
    { tick: 'Oct W1', primary: 46, secondary: 25 },
    { tick: 'Oct W3', primary: 50, secondary: 28 },
  ],
};

const TOP_CUSTOMERS_ACTIVITY = [
  { id: 'cust-1001', customerId: 'CUST-1001', name: 'ABC Traders Pvt Ltd', eventsCount: 1250 },
  { id: 'cust-1002', customerId: 'CUST-1002', name: 'Global Imports Ltd', eventsCount: 1120 },
  { id: 'cust-1003', customerId: 'CUST-1003', name: 'Skyline Exports', eventsCount: 980 },
];

const renderActivityTypeBadge = (activityType) => {
  const lower = String(activityType || '').toLowerCase();
  if (lower.includes('segment')) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: '#0F172A' }}>
        <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Store size={12} color="#EA580C" />
        </span>
        <span>Segment</span>
      </span>
    );
  }
  if (lower.includes('shipment')) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: '#0F172A' }}>
        <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#F3E8FF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Ship size={12.5} color="#7C3AED" />
        </span>
        <span>Shipment</span>
      </span>
    );
  }
  if (lower.includes('document') || lower.includes('export')) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: '#0F172A' }}>
        <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#FEF3C7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <FileText size={12.5} color="#D97706" />
        </span>
        <span>Document</span>
      </span>
    );
  }
  if (lower.includes('report') || lower.includes('system')) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: '#0F172A' }}>
        <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#ECFDF5', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <BarChart3 size={12.5} color="#16A34A" />
        </span>
        <span>{lower.includes('system') ? 'System' : 'Report'}</span>
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600', color: '#0F172A' }}>
      <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#EFF6FF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <Users size={12.5} color="#2563EB" />
      </span>
      <span>Customer</span>
    </span>
  );
};

/**
 * SUBVIEW 4: Customer Lifecycle Activity Logs (Segment-Synced Audit Stream & Analytics)
 */
export const AdminCustomerActivityLogsView = ({
  logs = [],
  customers = [],
  segmentDefinitions = [],
  onInspectCustomer,
  onOpenCustomerSegments,
  onRecordActivity,
  onShowToast,
  onOpenViewCustomers,
}) => {
  // Interactive Filter Controls (Draft + Applied cleanly)
  const [draftDateRange, setDraftDateRange] = useState(ACTIVITY_DEFAULT_RANGE);
  const [draftType, setDraftType] = useState('All Types');
  const [draftCustomer, setDraftCustomer] = useState('All Customers');
  const [draftAction, setDraftAction] = useState('All Actions');
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentOnlyFilter, setSegmentOnlyFilter] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: ACTIVITY_DEFAULT_RANGE,
    type: 'All Types',
    customer: 'All Customers',
    action: 'All Actions',
  });

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'customer' | 'system' | 'document'
  const [hoveredKpiId, setHoveredKpiId] = useState(null);
  const [hoveredRowId, setHoveredRowId] = useState(null);
  const [trendPeriod, setTrendPeriod] = useState('This Month');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState(null);
  const [selectedTrendIdx, setSelectedTrendIdx] = useState(null);
  const [trendSeriesVisible, setTrendSeriesVisible] = useState({ primary: true, secondary: true });
  const [topPanelMode, setTopPanelMode] = useState('customers'); // 'customers' | 'segments'
  const [flaggedOnlyFilter, setFlaggedOnlyFilter] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [calendarAnchorRect, setCalendarAnchorRect] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectedEvent, setInspectedEvent] = useState(null);
  const calendarBtnRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (openMenu && !e.target?.closest?.('[data-kpl-dropdown-root="true"]')) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (openMenu) setOpenMenu(null);
        else if (isCalendarOpen) setIsCalendarOpen(false);
        else if (inspectedEvent) setInspectedEvent(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu, isCalendarOpen, inspectedEvent]);

  // Combine live in-session events (including all Customer Segment CRUD, Sync, Promotion & Export actions) + baseline ledger
  const liveSessionEvents = useMemo(() => {
    const dynamicLogs = logs.filter((l) => !ACTIVITY_SEED_IDS.has(l.id));
    return dynamicLogs.map((l, idx) => {
      const catLower = String(l.category || '').toLowerCase();
      const actLower = String(l.action || '').toLowerCase();
      const idStr = String(l.customerId || '');
      const isSegmentScoped =
        l.targetKind === 'segment' ||
        idStr.startsWith('SEG-') ||
        catLower.includes('segment') ||
        actLower.includes('segment') ||
        actLower.includes('tier');

      let activityType = 'Customer';
      let group = 'customer';
      let actionLabel = l.actionType || 'Updated Profile';

      if (catLower.includes('export') || actLower.includes('export') || actLower.includes('print')) {
        activityType = 'Document';
        group = 'document';
        actionLabel = l.actionType || (actLower.includes('print') ? 'Printed Report' : 'Exported CSV');
      } else if (isSegmentScoped) {
        activityType = 'Segment';
        if (actLower.includes('created') || actLower.includes('deleted') || actLower.includes('removed') || actLower.includes('edited') || actLower.includes('synced') || actLower.includes('refreshed')) {
          group = 'system';
        } else {
          group = 'customer';
        }
        if (!l.actionType) {
          if (actLower.includes('deleted') || actLower.includes('removed')) actionLabel = 'Deleted Segment';
          else if (actLower.includes('created')) actionLabel = 'Created Segment';
          else if (actLower.includes('synced') || actLower.includes('refreshed')) actionLabel = 'Synced Segments';
          else if (actLower.includes('updated segment')) actionLabel = 'Edited Segment';
          else if (actLower.includes('moved') || actLower.includes('reassigned')) actionLabel = 'Moved Tier';
          else if (actLower.includes('promoted')) actionLabel = 'Promoted Tier';
          else actionLabel = 'Updated Tier';
        }
      } else if (catLower.includes('onboarding') || actLower.includes('onboard') || actLower.includes('created')) {
        activityType = 'Customer';
        group = 'customer';
        actionLabel = l.actionType || 'Created';
      } else if (actLower.includes('status')) {
        activityType = 'System';
        group = 'system';
        actionLabel = l.actionType || 'Status Change';
      }

      const rawId = String(l.customerId || '').trim();
      let displayTargetId = rawId || 'CUST-LIVE';
      if (/^\d+\s+Events$/i.test(rawId) || rawId === 'ACT-EXPORT') {
        displayTargetId = 'ACT-EXPORT';
      } else if (/^\d+\s+(Segments|Accounts|Candidates)$/i.test(rawId) || (!rawId.startsWith('CUST-') && !rawId.startsWith('SEG-') && !rawId.startsWith('ACT-') && isSegmentScoped)) {
        if (actLower.includes('synced') || actLower.includes('refreshed')) displayTargetId = 'SEG-SYNC';
        else if (actLower.includes('print')) displayTargetId = 'SEG-PRINT';
        else if (actLower.includes('export')) displayTargetId = 'SEG-EXPORT';
        else if (actLower.includes('created')) displayTargetId = 'SEG-NEW';
        else displayTargetId = 'SEG-CUSTOM';
      }

      return {
        id: l.id,
        eventId: l.eventId || `EVT-${4220 + idx}`,
        dateTime: String(l.timestamp || 'Oct 31, 2025 17:00').replace(' · ', ' '),
        isoDate: l.isoDate || ACTIVITY_TODAY_ISO,
        customerId: displayTargetId,
        customerName: l.customerName || 'Live Portfolio Update',
        activityType,
        group,
        actionLabel,
        details: l.action || '—',
        ipAddress: idx % 2 === 0 ? '192.168.1.14' : '10.24.0.12',
        status: l.status === 'Flagged' && isSegmentScoped ? 'Success' : (l.status || 'Success'),
        actor: l.actor || 'Admin User',
        isSegmentEvent: isSegmentScoped,
        isLiveSession: true,
      };
    });
  }, [logs]);

  const combinedRows = useMemo(() => [...liveSessionEvents, ...ACTIVITY_LEDGER_SEED], [liveSessionEvents]);

  const segmentEventCount = useMemo(
    () => combinedRows.filter((r) => r.isSegmentEvent || r.activityType === 'Segment').length,
    [combinedRows]
  );

  const kpiCounts = useMemo(() => {
    const custDelta = liveSessionEvents.filter((e) => e.group === 'customer').length;
    const sysDelta = liveSessionEvents.filter((e) => e.group === 'system').length;
    const docDelta = liveSessionEvents.filter((e) => e.group === 'document').length;
    return {
      all: ACTIVITY_PORTFOLIO_BASELINES.total + liveSessionEvents.length,
      customer: ACTIVITY_PORTFOLIO_BASELINES.customer + custDelta,
      system: ACTIVITY_PORTFOLIO_BASELINES.system + sysDelta,
      document: ACTIVITY_PORTFOLIO_BASELINES.document + docDelta,
    };
  }, [liveSessionEvents]);

  const kpiCards = useMemo(() => [
    {
      id: 'all',
      title: 'Total Activities',
      value: kpiCounts.all.toLocaleString('en-US'),
      delta: '8.2%',
      sub: `${segmentEventCount} segment events synced`,
      Icon: UserPlus,
    },
    {
      id: 'customer',
      title: 'Customer Actions',
      value: kpiCounts.customer.toLocaleString('en-US'),
      delta: '6.7%',
      sub: 'vs last month',
      Icon: Calendar,
    },
    {
      id: 'system',
      title: 'System Events',
      value: kpiCounts.system.toLocaleString('en-US'),
      delta: '9.1%',
      sub: `${segmentDefinitions.length} active segments`,
      Icon: Settings,
    },
    {
      id: 'document',
      title: 'Documents Accessed',
      value: kpiCounts.document.toLocaleString('en-US'),
      delta: '7.3%',
      sub: 'CSV & print summaries',
      Icon: FileText,
    },
  ], [kpiCounts, segmentEventCount, segmentDefinitions.length]);

  const customerDropdownOptions = useMemo(() => {
    const names = new Set(['All Customers']);
    combinedRows.forEach((r) => {
      if (r.customerName) names.add(r.customerName);
    });
    customers.forEach((c) => {
      if (c?.name) names.add(c.name);
    });
    segmentDefinitions.forEach((s) => {
      if (s?.isCustom && s?.name) names.add(`${s.name} Segment`);
    });
    return Array.from(names);
  }, [combinedRows, customers, segmentDefinitions]);

  const actionDropdownOptions = useMemo(() => {
    const acts = new Set(['All Actions']);
    combinedRows.forEach((r) => {
      if (r.actionLabel) acts.add(r.actionLabel);
    });
    return Array.from(acts);
  }, [combinedRows]);

  const isFilteredByControls = useMemo(() => (
    appliedFilters.dateRange.start !== ACTIVITY_DEFAULT_RANGE.start ||
    appliedFilters.dateRange.end !== ACTIVITY_DEFAULT_RANGE.end ||
    appliedFilters.type !== 'All Types' ||
    appliedFilters.customer !== 'All Customers' ||
    appliedFilters.action !== 'All Actions' ||
    activeTab !== 'all' ||
    segmentOnlyFilter ||
    flaggedOnlyFilter ||
    searchQuery.trim().length > 0
  ), [appliedFilters, activeTab, segmentOnlyFilter, flaggedOnlyFilter, searchQuery]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedRows.filter((row) => {
      if (activeTab !== 'all' && row.group !== activeTab) return false;
      if (segmentOnlyFilter && !row.isSegmentEvent && row.activityType !== 'Segment') return false;
      if (flaggedOnlyFilter && row.status !== 'Flagged') return false;
      if (appliedFilters.type !== 'All Types' && row.activityType.toLowerCase() !== appliedFilters.type.toLowerCase()) return false;
      if (appliedFilters.customer !== 'All Customers' && row.customerName !== appliedFilters.customer) return false;
      if (appliedFilters.action !== 'All Actions' && row.actionLabel !== appliedFilters.action) return false;
      if (row.isoDate < appliedFilters.dateRange.start || row.isoDate > appliedFilters.dateRange.end) return false;
      if (q && !`${row.eventId} ${row.customerId} ${row.customerName} ${row.activityType} ${row.actionLabel} ${row.details}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [combinedRows, activeTab, segmentOnlyFilter, appliedFilters, searchQuery]);

  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, safePage]);

  const dynamicTopCustomers = useMemo(() => {
    const seededWithLive = TOP_CUSTOMERS_ACTIVITY.map((cust) => {
      const liveHits = liveSessionEvents.filter(
        (e) => e.customerId === cust.customerId || e.customerName === cust.name
      ).length;
      const matchedRecord = customers.find((c) => c.customerId === cust.customerId || c.name === cust.name);
      return {
        ...cust,
        tier: matchedRecord?.type || 'Corporate',
        isPremium: Boolean(matchedRecord?.isPremium),
        customerObj: matchedRecord || null,
        liveHits,
        eventsCount: cust.eventsCount + liveHits * 15,
      };
    });
    const maxCount = Math.max(1, ...seededWithLive.map((c) => c.eventsCount));
    return seededWithLive
      .sort((a, b) => b.eventsCount - a.eventsCount)
      .map((item, rankIdx) => ({
        ...item,
        rank: rankIdx + 1,
        sharePct: Math.round((item.eventsCount / maxCount) * 100),
      }));
  }, [liveSessionEvents, customers]);

  const segmentSummaryBuckets = useMemo(() => {
    const segRows = combinedRows.filter((r) => r.isSegmentEvent || r.activityType === 'Segment');
    const configSyncCount = segRows.filter((r) =>
      ['Created Segment', 'Edited Segment', 'Deleted Segment', 'Synced Segments'].includes(r.actionLabel)
    ).length;
    const tierMovesCount = segRows.filter((r) =>
      ['Moved Tier', 'Promoted Tier', 'Batch Promote', 'VIP Upgrade', 'Updated Tier'].includes(r.actionLabel)
    ).length;
    const exportsCount = segRows.filter((r) => r.group === 'document').length;
    return [
      {
        id: 'config',
        label: 'Config & Sync',
        sub: `${segmentDefinitions.length} active segments`,
        count: configSyncCount,
        color: '#EA580C',
        softBg: '#FFF7ED',
        onClick: () => {
          setActiveTab('system');
          setSegmentOnlyFilter(true);
          setCurrentPage(1);
        },
      },
      {
        id: 'tier',
        label: 'Tier & VIP Moves',
        sub: 'Forecast & workspace shifts',
        count: tierMovesCount,
        color: '#2563EB',
        softBg: '#EFF6FF',
        onClick: () => {
          setActiveTab('customer');
          setSegmentOnlyFilter(true);
          setCurrentPage(1);
        },
      },
      {
        id: 'docs',
        label: 'Segment Reports',
        sub: 'CSV & print summaries',
        count: exportsCount,
        color: '#D97706',
        softBg: '#FEF3C7',
        onClick: () => {
          setActiveTab('document');
          setSegmentOnlyFilter(true);
          setCurrentPage(1);
        },
      },
    ];
  }, [combinedRows, segmentDefinitions.length]);

  const flaggedEventsCount = useMemo(
    () => combinedRows.filter((r) => r.status === 'Flagged').length,
    [combinedRows]
  );

  const handleApplyFilters = () => {
    setAppliedFilters({
      dateRange: draftDateRange,
      type: draftType,
      customer: draftCustomer,
      action: draftAction,
    });
    setCurrentPage(1);
    setOpenMenu(null);
    onShowToast?.('Applied Activity Logs filters.');
  };

  const handleResetFilters = () => {
    setDraftDateRange(ACTIVITY_DEFAULT_RANGE);
    setDraftType('All Types');
    setDraftCustomer('All Customers');
    setDraftAction('All Actions');
    setAppliedFilters({
      dateRange: ACTIVITY_DEFAULT_RANGE,
      type: 'All Types',
      customer: 'All Customers',
      action: 'All Actions',
    });
    setActiveTab('all');
    setSegmentOnlyFilter(false);
    setFlaggedOnlyFilter(false);
    setSearchQuery('');
    setCurrentPage(1);
    setOpenMenu(null);
  };

  const handleExportActivityCsv = () => {
    const header = ['Event ID', 'Date & Time', 'Customer / Target ID', 'Name', 'Activity Type', 'Action', 'Details', 'IP Address', 'Status'];
    const escapeCell = (v) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      header.map(escapeCell).join(','),
      ...filteredRows.map((r) =>
        [r.eventId, r.dateTime, r.customerId, r.customerName, r.activityType, r.actionLabel, r.details, r.ipAddress, r.status]
          .map(escapeCell)
          .join(',')
      ),
    ].join('\n');
    try {
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kpl-customer-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Sandbox fallback
    }
    onRecordActivity?.({
      customerId: 'ACT-EXPORT',
      customerName: 'Activity Logs Export',
      category: 'Exports',
      actionType: 'Exported CSV',
      targetKind: 'customer',
      action: `Exported ${filteredRows.length} activity log record(s) to CSV`,
    });
    onShowToast?.(`Exported ${filteredRows.length} activity log record(s) to CSV.`);
  };

  const trendBars = useMemo(() => {
    const base = ACTIVITY_TREND_SERIES[trendPeriod] || ACTIVITY_TREND_SERIES['This Month'];
    if (!liveSessionEvents.length || !base.length) return base;
    const bumpPrimary = Math.min(10, Math.round(liveSessionEvents.filter((e) => !e.isSegmentEvent).length * 2));
    const bumpSecondary = Math.min(12, Math.round(liveSessionEvents.filter((e) => e.isSegmentEvent).length * 2));
    return base.map((b, idx) =>
      idx === base.length - 1
        ? { ...b, primary: b.primary + bumpPrimary, secondary: b.secondary + bumpSecondary }
        : b
    );
  }, [trendPeriod, liveSessionEvents]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <style>{`
        .kpl-act-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 2.86fr) minmax(268px, 1fr);
          gap: 14px;
          align-items: stretch;
        }
        .kpl-act-filter-grid {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          flex-wrap: wrap;
        }
        .kpl-act-invisible-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .kpl-act-invisible-scroll::-webkit-scrollbar {
          display: none;
        }
        @media (max-width: 1180px) {
          .kpl-act-split-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      {/* Row 1: 4 Activity KPI Summary Cards — Orange Medallions + Hover Shine Sweep, Zero Default Selection */}
      <section aria-label="Activity Overview Cards" className="kpl-admin-kpi-grid">
        {kpiCards.map((card) => {
          const isSelected = card.id !== 'all' && activeTab === card.id;
          const isHovered = hoveredKpiId === card.id;
          const Ic = card.Icon;
          return (
            <motion.button
              key={card.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${card.title}: ${card.value}. Click to filter activity logs.`}
              whileHover={{ y: -2.5 }}
              whileTap={{ scale: 0.99 }}
              onMouseEnter={() => setHoveredKpiId(card.id)}
              onMouseLeave={() => setHoveredKpiId((p) => (p === card.id ? null : p))}
              onClick={() => {
                setActiveTab((prev) => (card.id === 'all' ? 'all' : prev === card.id ? 'all' : card.id));
                setCurrentPage(1);
              }}
              className="kpl-admin-card"
              style={{
                padding: '15px 16px',
                borderRadius: '15px',
                border: isSelected ? '1.5px solid #EA580C' : isHovered ? '1.5px solid #FDBA74' : '1px solid #E8EDF4',
                background: isSelected ? 'linear-gradient(180deg, #FFF7ED 0%, #FFFFFF 94%)' : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
                boxShadow: isSelected
                  ? '0 10px 24px rgba(234, 88, 12, 0.16), inset 0 1px 0 #FFFFFF'
                  : isHovered
                    ? '0 12px 24px rgba(234, 88, 12, 0.11), inset 0 1px 0 #FFFFFF'
                    : '0 4px 16px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                gap: '13px',
                textAlign: 'left',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                transition: 'border-color 0.18s ease, box-shadow 0.2s ease',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'relative',
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                  boxShadow: isHovered || isSelected
                    ? 'inset 0 2px 3px rgba(255, 255, 255, 0.45), 0 0 0 5px rgba(255, 138, 36, 0.16), 0 8px 16px rgba(234, 88, 12, 0.3)'
                    : 'inset 0 2px 3px rgba(255, 255, 255, 0.4), 0 0 0 3px rgba(255, 138, 36, 0.11), 0 5px 12px rgba(234, 88, 12, 0.22)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  overflow: 'hidden',
                  transform: isHovered || isSelected ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                <span aria-hidden="true" style={{ position: 'absolute', inset: '2px', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.28)', pointerEvents: 'none' }} />
                <AnimatePresence>
                  {isHovered && (
                    <motion.span
                      initial={{ x: '-120%', opacity: 0 }}
                      animate={{ x: '160%', opacity: [0, 0.65, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.54, ease: 'easeInOut' }}
                      aria-hidden="true"
                      style={{ position: 'absolute', inset: 0, width: '65%', background: 'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.72) 50%, transparent 80%)', pointerEvents: 'none' }}
                    />
                  )}
                </AnimatePresence>
                <Ic size={20} color="#FFFFFF" strokeWidth={2.25} style={{ position: 'relative', zIndex: 1 }} />
              </span>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155', lineHeight: 1.25 }}>
                  {card.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '3px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '23px', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.025em', lineHeight: 1.05 }}>
                    {card.value}
                  </span>
                  <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#16A34A' }}>
                    ↑ {card.delta}
                  </span>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#64748B', marginTop: '3px' }}>
                  {card.sub}
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* Row 2: Interactive Date Range + Activity Filters Strip */}
      <section aria-label="Activity Filter Bar" className="kpl-admin-card" style={{ padding: '12px 16px', backgroundColor: '#FFFFFF' }}>
        <div className="kpl-act-filter-grid">
          {/* Date Range Picker Button */}
          <div style={{ flex: '1.2 1 200px', minWidth: '195px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B', marginBottom: '4px' }}>
              Select Date Range
            </div>
            <button
              ref={calendarBtnRef}
              type="button"
              aria-expanded={isCalendarOpen}
              aria-label="Select Activity Date Range"
              onClick={() => {
                if (isCalendarOpen) setIsCalendarOpen(false);
                else {
                  setCalendarAnchorRect(calendarBtnRef.current?.getBoundingClientRect() || null);
                  setIsCalendarOpen(true);
                  setOpenMenu(null);
                }
              }}
              style={{
                width: '100%',
                height: '38px',
                padding: '0 11px',
                borderRadius: '10px',
                border: isCalendarOpen ? '1px solid #FB923C' : '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                boxShadow: isCalendarOpen ? '0 0 0 3px rgba(249, 115, 22, 0.12)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                fontWeight: '700',
                color: '#0F172A',
                cursor: 'pointer',
              }}
            >
              <Calendar size={14} color="#EA580C" />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {`${formatShortDate(draftDateRange.start, true)} – ${formatShortDate(draftDateRange.end, true)}`}
              </span>
            </button>
          </div>

          <div style={{ flex: '1 1 135px', minWidth: '132px' }}>
            <CustomerDropdown
              id="kpl-act-type"
              label="Activity Type"
              triggerAriaLabel="Filter by Activity Type"
              listboxAriaLabel="Activity Type Options"
              value={draftType}
              options={['All Types', 'Segment', 'Customer', 'Shipment', 'Document', 'Report', 'System']}
              compact
              minWidth="132px"
              isOpen={openMenu === 'type'}
              onToggle={() => setOpenMenu((p) => (p === 'type' ? null : 'type'))}
              onSelect={(opt) => { setDraftType(opt); setOpenMenu(null); }}
            />
          </div>

          <div style={{ flex: '1.15 1 155px', minWidth: '150px' }}>
            <CustomerDropdown
              id="kpl-act-customer"
              label="Customer / Segment"
              triggerAriaLabel="Filter by Customer"
              listboxAriaLabel="Customer Filter Options"
              value={draftCustomer}
              options={customerDropdownOptions}
              compact
              minWidth="150px"
              isOpen={openMenu === 'customer'}
              onToggle={() => setOpenMenu((p) => (p === 'customer' ? null : 'customer'))}
              onSelect={(opt) => { setDraftCustomer(opt); setOpenMenu(null); }}
            />
          </div>

          <div style={{ flex: '1 1 140px', minWidth: '136px' }}>
            <CustomerDropdown
              id="kpl-act-action"
              label="Action"
              triggerAriaLabel="Filter by Action"
              listboxAriaLabel="Action Filter Options"
              value={draftAction}
              options={actionDropdownOptions}
              compact
              minWidth="136px"
              isOpen={openMenu === 'action'}
              onToggle={() => setOpenMenu((p) => (p === 'action' ? null : 'action'))}
              onSelect={(opt) => { setDraftAction(opt); setOpenMenu(null); }}
            />
          </div>

          {/* Right Filter CTA Pair */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <motion.button
              type="button"
              whileHover={{ y: -1, boxShadow: '0 8px 18px rgba(234, 88, 12, 0.25)' }}
              whileTap={{ scale: 0.985 }}
              onClick={handleApplyFilters}
              style={{
                height: '38px',
                padding: '0 15px',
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
              <Filter size={13} />
              <span>Apply Filters</span>
            </motion.button>

            <button
              type="button"
              onClick={handleExportActivityCsv}
              style={{
                height: '38px',
                padding: '0 14px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Download size={13.5} color="#475569" />
              <span>Export Logs</span>
            </button>

            {isFilteredByControls && (
              <button
                type="button"
                aria-label="Reset activity filters"
                onClick={handleResetFilters}
                style={{
                  height: '38px',
                  padding: '0 10px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#475569',
                  fontSize: '12px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Row 3: Split Activity Audit Table + Trend & Top Customers Column */}
      <div className="kpl-act-split-grid">
        {/* Left: Activity Table & Pill Category Tabs */}
        <section
          aria-label="Customer Activity Audit Log Table"
          className="kpl-admin-card"
          style={{
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: 0 }}>
            {/* Top Header Row: Title + Segment Quick Filter + Inline Search */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '9px',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <History size={14.5} color="#EA580C" />
                </span>
                <h2 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                  Activity Audit Log
                </h2>
                <button
                  type="button"
                  aria-pressed={segmentOnlyFilter}
                  onClick={() => {
                    setSegmentOnlyFilter((prev) => !prev);
                    setCurrentPage(1);
                  }}
                  style={{
                    padding: '4.5px 10px',
                    borderRadius: '9999px',
                    border: segmentOnlyFilter ? '1.5px solid #EA580C' : '1px solid #FED7AA',
                    backgroundColor: segmentOnlyFilter ? '#EA580C' : '#FFF7ED',
                    color: segmentOnlyFilter ? '#FFFFFF' : '#C2410C',
                    fontSize: '11px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                    transition: 'all 0.14s ease',
                  }}
                >
                  <Store size={11} />
                  <span>Segment Events ({segmentEventCount})</span>
                </button>
              </div>

              <div
                style={{
                  height: '34px',
                  width: '220px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FAFBFD',
                  padding: '0 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <Search size={13} color="#64748B" />
                <input
                  id="kpl-act-search"
                  type="text"
                  aria-label="Search Activity Logs"
                  placeholder="Search logs, segments..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '12px',
                    color: '#0F172A',
                    outline: 'none',
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear activity search"
                    onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                    style={{ border: 'none', background: 'transparent', padding: 0, color: '#94A3B8', cursor: 'pointer', display: 'inline-flex' }}
                  >
                    <X size={12.5} />
                  </button>
                )}
              </div>
            </div>

            {/* Category Pill Tabs (Single Clean Row) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All Activities (${kpiCounts.all.toLocaleString('en-US')})` },
                { id: 'customer', label: `Customer Activities (${kpiCounts.customer.toLocaleString('en-US')})` },
                { id: 'system', label: `System Events (${kpiCounts.system.toLocaleString('en-US')})` },
                { id: 'document', label: `Document Access (${kpiCounts.document.toLocaleString('en-US')})` },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCurrentPage(1);
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '9999px',
                      border: active ? '1.5px solid #FB923C' : '1px solid #E2E8F0',
                      backgroundColor: active ? '#FFF7ED' : '#FFFFFF',
                      color: active ? '#EA580C' : '#334155',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Fixed-Height Invisible-Scroll Audit Table (Flush Fit with Right Column) */}
            <div
              className="kpl-act-invisible-scroll"
              style={{
                flex: 1,
                height: '364px',
                minHeight: '348px',
                maxHeight: '382px',
                overflowX: 'auto',
                overflowY: 'auto',
                borderRadius: '11px',
                border: '1px solid #EEF2F6',
                backgroundColor: '#FFFFFF',
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px', fontSize: '11px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', position: 'sticky', top: 0, zIndex: 2 }}>
                    {['Date & Time', 'Target ID', 'Customer / Segment', 'Activity Type', 'Action', 'Details', 'IP Address', 'Status'].map((h) => (
                      <th key={h} style={{ padding: '9.5px 6px', textAlign: h === 'Status' ? 'center' : 'left', fontSize: '11px', fontWeight: '700', color: '#334155', whiteSpace: 'nowrap', backgroundColor: '#F8FAFC' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagedRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '32px 12px', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>
                        No activity records match your filters.{' '}
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          style={{ border: 'none', background: 'transparent', color: '#EA580C', fontWeight: '700', cursor: 'pointer' }}
                        >
                          Reset Filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    pagedRows.map((evt) => {
                      const isSegBadge = String(evt.customerId || '').startsWith('SEG-');
                      const isHovered = hoveredRowId === evt.id;
                      const statusColors =
                        evt.status === 'Flagged'
                          ? { bg: '#FFF7ED', color: '#C2410C' }
                          : evt.status === 'Info'
                            ? { bg: '#EFF6FF', color: '#2563EB' }
                            : { bg: '#DCFCE7', color: '#15803D' };
                      return (
                        <tr
                          key={evt.id}
                          onClick={() => setInspectedEvent(evt)}
                          onMouseEnter={() => setHoveredRowId(evt.id)}
                          onMouseLeave={() => setHoveredRowId((p) => (p === evt.id ? null : p))}
                          style={{
                            borderBottom: '1px solid #F1F5F9',
                            backgroundColor: isHovered ? '#FFFBF7' : '#FFFFFF',
                            cursor: 'pointer',
                            transition: 'background-color 0.12s ease',
                          }}
                        >
                          <td style={{ padding: '10.5px 6px', color: '#1E293B', fontWeight: '500', fontSize: '11px', whiteSpace: 'nowrap' }}>
                            {evt.dateTime}
                          </td>
                          <td style={{ padding: '10.5px 6px', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const matchedCust = customers.find((c) => c.customerId === evt.customerId);
                                if (matchedCust && onInspectCustomer) onInspectCustomer(matchedCust);
                                else setInspectedEvent(evt);
                              }}
                              style={
                                isSegBadge
                                  ? {
                                      border: '1px solid #FED7AA',
                                      backgroundColor: '#FFF7ED',
                                      borderRadius: '6px',
                                      padding: '2px 6px',
                                      fontSize: '10px',
                                      fontWeight: '700',
                                      color: '#EA580C',
                                      cursor: 'pointer',
                                    }
                                  : {
                                      border: 'none',
                                      background: 'transparent',
                                      padding: 0,
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      color: '#2563EB',
                                      cursor: 'pointer',
                                    }
                              }
                            >
                              {evt.customerId}
                            </button>
                          </td>
                          <td style={{ padding: '10.5px 6px', fontWeight: '600', color: '#0F172A', maxWidth: '132px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={evt.customerName}>
                            {evt.customerName}
                          </td>
                          <td style={{ padding: '10.5px 6px', whiteSpace: 'nowrap' }}>
                            {renderActivityTypeBadge(evt.activityType)}
                          </td>
                          <td style={{ padding: '10.5px 6px', color: '#1E293B', fontWeight: '600', whiteSpace: 'nowrap' }}>
                            {evt.actionLabel}
                          </td>
                          <td style={{ padding: '10.5px 6px', color: '#475569', maxWidth: '155px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={evt.details}>
                            {evt.details}
                          </td>
                          <td style={{ padding: '10.5px 6px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '10.5px', color: '#334155', whiteSpace: 'nowrap' }}>
                            {evt.ipAddress}
                          </td>
                          <td style={{ padding: '10.5px 6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                            <span style={{ padding: '2px 7px', borderRadius: '7px', backgroundColor: statusColors.bg, color: statusColors.color, fontSize: '10.5px', fontWeight: '700', display: 'inline-block' }}>
                              {evt.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Accurate Real Pagination Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>
              {filteredRows.length === 0
                ? 'Showing 0 of 0 activities'
                : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filteredRows.length)} of ${filteredRows.length} recent activities (${kpiCounts.all.toLocaleString('en-US')} total audited)`}
            </span>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                aria-label="Previous activities page"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage <= 1 ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage <= 1 ? 'default' : 'pointer' }}
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  aria-current={safePage === pageNum ? 'page' : undefined}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    minWidth: '28px',
                    height: '28px',
                    padding: '0 7px',
                    borderRadius: '7px',
                    border: safePage === pageNum ? 'none' : '1px solid #E2E8F0',
                    background: safePage === pageNum ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : '#FFFFFF',
                    color: safePage === pageNum ? '#FFFFFF' : '#334155',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next activities page"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: safePage >= totalPages ? '#CBD5E1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: safePage >= totalPages ? 'default' : 'pointer' }}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Interactive Activity Trend & Top Activity Command Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Card 1: Activity Trend — Bounded Gridlines, Interactive Series Legend & Click-to-Pin Bars */}
          <section
            aria-label="Activity Trend"
            className="kpl-admin-card"
            style={{
              padding: '14px 16px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              gap: '9px',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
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
                  <TrendingUp size={13.5} color="#EA580C" />
                </span>
                <h2 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A', whiteSpace: 'nowrap' }}>
                  Activity Trend
                </h2>
              </div>
              <div style={{ width: '112px' }}>
                <CustomerDropdown
                  id="kpl-act-trend-period"
                  triggerAriaLabel="Select Activity Trend Period"
                  listboxAriaLabel="Activity Trend Period Options"
                  value={trendPeriod}
                  options={['This Month', 'Last Week', 'This Quarter']}
                  compact
                  minWidth="112px"
                  isOpen={openMenu === 'trend'}
                  onToggle={() => setOpenMenu((p) => (p === 'trend' ? null : 'trend'))}
                  onSelect={(opt) => {
                    setTrendPeriod(opt);
                    setHoveredTrendIdx(null);
                    setSelectedTrendIdx(null);
                    setOpenMenu(null);
                  }}
                />
              </div>
            </div>

            {(() => {
              const PLOT_H = 88;
              const maxStackVal = Math.max(
                82,
                ...trendBars.map(
                  (b) =>
                    (trendSeriesVisible.primary ? b.primary : 0) +
                    (trendSeriesVisible.secondary ? b.secondary : 0)
                )
              );
              const focusIdx =
                hoveredTrendIdx !== null
                  ? hoveredTrendIdx
                  : selectedTrendIdx !== null
                    ? selectedTrendIdx
                    : trendBars.length - 1;
              const focusBar = trendBars[focusIdx] || trendBars[0];
              const focusLabel =
                focusBar?.tick || (focusIdx === trendBars.length - 1 ? 'Latest' : `Point ${focusIdx + 1}`);
              const focusActions = trendSeriesVisible.primary ? (focusBar?.primary || 0) * 90 : 0;
              const focusSys = trendSeriesVisible.secondary ? (focusBar?.secondary || 0) * 55 : 0;

              return (
                <>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: `${PLOT_H}px`, fontSize: '10px', fontWeight: '600', color: '#64748B', paddingBottom: '2px' }}>
                      <span>6k</span>
                      <span>4k</span>
                      <span>2k</span>
                      <span>0k</span>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                      <div
                        style={{
                          position: 'relative',
                          height: `${PLOT_H}px`,
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          gap: '5px',
                          borderBottom: '1px solid #E2E8F0',
                          paddingBottom: '1px',
                        }}
                      >
                        {/* Horizontal Subtle Dashed Gridlines */}
                        {[25, 58, 92].map((pct) => (
                          <span
                            key={pct}
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              left: 0,
                              right: 0,
                              bottom: `${pct}%`,
                              borderTop: '1px dashed #F1F5F9',
                              pointerEvents: 'none',
                            }}
                          />
                        ))}

                        {trendBars.map((bar, idx) => {
                          const hovered = hoveredTrendIdx === idx;
                          const pinned = selectedTrendIdx === idx;
                          const pVal = trendSeriesVisible.primary ? bar.primary : 0;
                          const sVal = trendSeriesVisible.secondary ? bar.secondary : 0;
                          const pH = pVal > 0 ? Math.max(5, Math.round((pVal / maxStackVal) * (PLOT_H - 6))) : 0;
                          const sH = sVal > 0 ? Math.max(4, Math.round((sVal / maxStackVal) * (PLOT_H - 6))) : 0;
                          return (
                            <button
                              key={idx}
                              type="button"
                              aria-pressed={pinned}
                              aria-label={`Inspect ${bar.tick || `bar ${idx + 1}`}`}
                              onMouseEnter={() => setHoveredTrendIdx(idx)}
                              onMouseLeave={() => setHoveredTrendIdx(null)}
                              onClick={() => setSelectedTrendIdx((prev) => (prev === idx ? null : idx))}
                              style={{
                                flex: 1,
                                height: '100%',
                                border: 'none',
                                background: hovered || pinned ? 'rgba(255, 247, 237, 0.7)' : 'transparent',
                                borderRadius: '5px',
                                padding: '2px 0 0',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                gap: '1.5px',
                                cursor: 'pointer',
                                position: 'relative',
                                zIndex: 1,
                                transition: 'background-color 0.14s ease',
                              }}
                            >
                              {sH > 0 && (
                                <div
                                  style={{
                                    width: '100%',
                                    maxWidth: '10px',
                                    height: `${sH}px`,
                                    borderRadius: '3px 3px 1px 1px',
                                    backgroundColor: hovered || pinned ? '#2563EB' : '#60A5FA',
                                    transition: 'height 0.2s ease, background-color 0.14s ease',
                                  }}
                                />
                              )}
                              {pH > 0 && (
                                <div
                                  style={{
                                    width: '100%',
                                    maxWidth: '10px',
                                    height: `${pH}px`,
                                    borderRadius: '2px 2px 3px 3px',
                                    backgroundColor: hovered || pinned ? '#EA580C' : '#F97316',
                                    boxShadow: pinned ? '0 0 0 1.5px rgba(234, 88, 12, 0.35)' : 'none',
                                    transition: 'height 0.2s ease, background-color 0.14s ease',
                                  }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', fontWeight: '600', color: '#64748B' }}>
                        {trendBars.filter((b) => Boolean(b.tick)).map((b) => (
                          <span key={b.tick}>{b.tick}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Legend + Non-Overlapping Live Readout */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', borderTop: '1px solid #F1F5F9', paddingTop: '7px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {[
                        { key: 'primary', label: 'Actions', dot: '#F97316' },
                        { key: 'secondary', label: 'Segments & Sys', dot: '#3B82F6' },
                      ].map((series) => {
                        const on = trendSeriesVisible[series.key];
                        return (
                          <button
                            key={series.key}
                            type="button"
                            aria-pressed={on}
                            onClick={() =>
                              setTrendSeriesVisible((prev) => {
                                const next = { ...prev, [series.key]: !prev[series.key] };
                                return !next.primary && !next.secondary ? prev : next;
                              })
                            }
                            style={{
                              border: on ? '1px solid #E2E8F0' : '1px dashed #CBD5E1',
                              backgroundColor: on ? '#FAFBFD' : '#FFFFFF',
                              borderRadius: '9999px',
                              padding: '2px 7px',
                              fontSize: '10px',
                              fontWeight: '700',
                              color: on ? '#334155' : '#94A3B8',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                              opacity: on ? 1 : 0.72,
                            }}
                          >
                            <span style={{ width: '6.5px', height: '6.5px', borderRadius: '50%', backgroundColor: series.dot }} />
                            <span>{series.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <span style={{ fontSize: '10px', fontWeight: '700', color: '#475569', whiteSpace: 'nowrap' }}>
                      {focusLabel}: <span style={{ color: '#0F172A' }}>{(focusActions + focusSys).toLocaleString('en-US')}</span>
                    </span>
                  </div>
                </>
              );
            })()}
          </section>

          {/* Card 2: Top Customers & Segment Activity Command Panel */}
          <section
            aria-label="Top Customers by Activity"
            className="kpl-admin-card"
            style={{
              padding: '14px 16px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
              flex: 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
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
                  <Trophy size={13.5} color="#EA580C" />
                </span>
                <h2 style={{ margin: 0, fontSize: '13.5px', fontWeight: '800', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Top Customers by Activity
                </h2>
              </div>

              <button
                type="button"
                onClick={() => (onOpenViewCustomers ? onOpenViewCustomers() : handleResetFilters())}
                style={{ border: 'none', background: 'transparent', padding: 0, fontSize: '11px', fontWeight: '700', color: '#EA580C', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}
              >
                <span>View All</span>
                <ArrowRight size={11} />
              </button>
            </div>

            {/* Mode Switcher: Accounts Leaderboard vs Segment Activity Pulse */}
            <div
              role="group"
              aria-label="Leaderboard view mode"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '4px',
                padding: '3px',
                borderRadius: '9px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              {[
                { id: 'customers', label: 'Accounts' },
                { id: 'segments', label: `Segments (${segmentEventCount})` },
              ].map((m) => {
                const active = topPanelMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTopPanelMode(m.id)}
                    style={{
                      height: '26px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#EA580C' : '#64748B',
                      boxShadow: active ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {topPanelMode === 'customers' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {dynamicTopCustomers.map((cust) => {
                  const selected = appliedFilters.customer === cust.name;
                  return (
                    <div
                      key={cust.id}
                      style={{
                        borderRadius: '10px',
                        border: selected ? '1px solid #FB923C' : '1px solid #EEF2F6',
                        backgroundColor: selected ? '#FFFBF7' : '#FAFBFD',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 8px',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const nextCust = selected ? 'All Customers' : cust.name;
                          setDraftCustomer(nextCust);
                          setAppliedFilters((p) => ({ ...p, customer: nextCust }));
                          setCurrentPage(1);
                        }}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                            <span
                              style={{
                                width: '18px',
                                height: '18px',
                                borderRadius: '6px',
                                backgroundColor: cust.rank === 1 ? '#FFF7ED' : '#EFF6FF',
                                border: cust.rank === 1 ? '1px solid #FED7AA' : '1px solid #DBEAFE',
                                color: cust.rank === 1 ? '#EA580C' : '#2563EB',
                                fontSize: '10px',
                                fontWeight: '800',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {cust.rank}
                            </span>
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {cust.name}
                            </span>
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                            {cust.liveHits > 0 && (
                              <span style={{ fontSize: '9.5px', fontWeight: '800', color: '#EA580C', backgroundColor: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '9999px', padding: '0 4.5px' }}>
                                +{cust.liveHits}
                              </span>
                            )}
                            <strong style={{ fontSize: '11.5px', fontWeight: '800', color: '#0F172A' }}>
                              {cust.eventsCount.toLocaleString('en-US')}
                            </strong>
                          </span>
                        </div>
                        <div style={{ height: '3.5px', borderRadius: '9999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                          <div style={{ width: `${cust.sharePct}%`, height: '100%', background: 'linear-gradient(90deg, #FF7B24 0%, #EA580C 100%)', borderRadius: '9999px' }} />
                        </div>
                      </button>

                      {cust.customerObj && onInspectCustomer && (
                        <button
                          type="button"
                          aria-label={`Inspect profile ${cust.name}`}
                          title={`Open ${cust.name} profile`}
                          onClick={() => onInspectCustomer(cust.customerObj)}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '7px',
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
                          <Eye size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {segmentSummaryBuckets.map((bucket) => (
                  <button
                    key={bucket.id}
                    type="button"
                    onClick={bucket.onClick}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: '1px solid #EEF2F6',
                      backgroundColor: '#FAFBFD',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span style={{ width: '24px', height: '24px', borderRadius: '7px', backgroundColor: bucket.softBg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Store size={12.5} color={bucket.color} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>{bucket.label}</span>
                        <span style={{ display: 'block', fontSize: '10px', color: '#64748B' }}>{bucket.sub}</span>
                      </span>
                    </span>
                    <strong style={{ fontSize: '12px', fontWeight: '800', color: bucket.color, flexShrink: 0 }}>
                      {bucket.count}
                    </strong>
                  </button>
                ))}
              </div>
            )}

            <div
              style={{
                padding: '8.5px 10px',
                borderRadius: '10px',
                backgroundColor: flaggedOnlyFilter ? '#FFF7ED' : '#F8FAFC',
                border: flaggedOnlyFilter ? '1px solid #FB923C' : '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '11px',
                fontWeight: '600',
                color: '#334155',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                <span style={{ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: '#DCFCE7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={13} color="#16A34A" />
                </span>
                <span style={{ lineHeight: 1.3 }}>All activities are securely logged and monitored.</span>
              </span>
              <button
                type="button"
                aria-pressed={flaggedOnlyFilter}
                onClick={() => {
                  setFlaggedOnlyFilter((p) => !p);
                  setCurrentPage(1);
                }}
                style={{
                  border: flaggedOnlyFilter ? '1px solid #EA580C' : '1px solid #FED7AA',
                  backgroundColor: flaggedOnlyFilter ? '#EA580C' : '#FFF7ED',
                  color: flaggedOnlyFilter ? '#FFFFFF' : '#C2410C',
                  borderRadius: '9999px',
                  padding: '2px 7px',
                  fontSize: '10px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {flaggedEventsCount} Flag{flaggedEventsCount === 1 ? '' : 's'}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Activity Event Detail Modal */}
      {inspectedEvent && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Activity Event Details: ${inspectedEvent.eventId}`}
          onClick={(e) => { if (e.target === e.currentTarget) setInspectedEvent(null); }}
          style={{ position: 'fixed', inset: 0, zIndex: 995, backgroundColor: 'rgba(15, 23, 42, 0.54)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{ width: '100%', maxWidth: '500px', backgroundColor: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 24px 56px rgba(15, 23, 42, 0.25)' }}
          >
            <div style={{ padding: '15px 18px', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.34)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <History size={16} color="#FFFFFF" />
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#FFFFFF' }}>
                    Audit Event {inspectedEvent.eventId}
                  </h3>
                  <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.9)' }}>
                    {inspectedEvent.dateTime}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close event modal"
                onClick={() => setInspectedEvent(null)}
                style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.16)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={14} />
              </button>
            </div>

            <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
              <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: '#FFFBF7', border: '1px solid #FED7AA' }}>
                <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#EA580C', textTransform: 'uppercase', marginBottom: '3px' }}>
                  Event Details
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0F172A', lineHeight: 1.45 }}>
                  {inspectedEvent.details}
                </div>
              </div>

              {[
                ['Target', `${inspectedEvent.customerName} (${inspectedEvent.customerId})`],
                ['Activity Type', inspectedEvent.activityType],
                ['Action', inspectedEvent.actionLabel],
                ['Performed By', inspectedEvent.actor],
                ['Source IP', inspectedEvent.ipAddress],
                ['Status', inspectedEvent.status],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '7px 10px', borderRadius: '8px', backgroundColor: '#FAFBFD', border: '1px solid #F1F5F9' }}>
                  <span style={{ fontWeight: '700', color: '#64748B' }}>{k}</span>
                  <span style={{ fontWeight: '700', color: '#0F172A', textAlign: 'right' }}>{v}</span>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <div>
                  {(inspectedEvent.isSegmentEvent || String(inspectedEvent.customerId || '').startsWith('SEG-')) && onOpenCustomerSegments ? (
                    <button
                      type="button"
                      onClick={() => { setInspectedEvent(null); onOpenCustomerSegments(); }}
                      style={{ height: '35px', padding: '0 12px', borderRadius: '8px', border: '1px solid #FED7AA', backgroundColor: '#FFF7ED', color: '#EA580C', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}
                    >
                      <span>Open Customer Segments</span>
                      <ArrowRight size={13} />
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedEvent(null)}
                  style={{ height: '35px', padding: '0 16px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Custom Date Range Calendar Popover */}
      {isCalendarOpen && (
        <CustomDateRangePopover
          anchorRect={calendarAnchorRect}
          initialRange={draftDateRange}
          defaultRange={ACTIVITY_DEFAULT_RANGE}
          onApply={(nextRange) => {
            setDraftDateRange(nextRange);
            setAppliedFilters((p) => ({ ...p, dateRange: nextRange }));
            setCurrentPage(1);
            setIsCalendarOpen(false);
          }}
          onClose={() => setIsCalendarOpen(false)}
        />
      )}
    </div>
  );
};

export function escapeHtmlSafe(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPrintableSummaryHtml({ rows, filterSummary, generatedAt, totalSpend, totalShipments, totalCredit, activeCount }) {
  const tableRowsHtml = rows
    .map(
      (c) => `
      <tr>
        <td style="font-weight:700;color:#2563EB;">${escapeHtmlSafe(c.customerId)}</td>
        <td style="font-weight:700;color:#0F172A;">${escapeHtmlSafe(c.name)}${c.isPremium ? ' ★' : ''}</td>
        <td>${escapeHtmlSafe(c.type)}</td>
        <td>${escapeHtmlSafe(c.region)}</td>
        <td>${escapeHtmlSafe(c.email)}</td>
        <td>
          <span style="padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:700;background:${
            c.status === 'Active' ? '#ECFDF5' : '#FEF2F2'
          };color:${c.status === 'Active' ? '#15803D' : '#DC2626'};">
            ${escapeHtmlSafe(c.status)}
          </span>
        </td>
        <td style="text-align:right;font-weight:700;">${Number(c.totalShipments || 0)}</td>
        <td style="text-align:right;font-weight:700;">${escapeHtmlSafe(formatCurrencyUsd(c.totalSpendUsd))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KPL Customer Portfolio Summary Sheet</title>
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
      <h1>Customer Portfolio Summary Sheet</h1>
      <div style="font-size:11.5px;color:#475569;">Filter Scope: ${escapeHtmlSafe(filterSummary)}</div>
    </div>
    <div class="meta">
      <div><strong>Report Ref:</strong> KPL-CUST-RPT-2025</div>
      <div><strong>Generated:</strong> ${escapeHtmlSafe(generatedAt)}</div>
      <div><strong>Credit Capacity:</strong> ${escapeHtmlSafe(formatCurrencyUsd(totalCredit))}</div>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-k">Listed Accounts</div><div class="stat-v">${rows.length}</div></div>
    <div class="stat"><div class="stat-k">Active Accounts</div><div class="stat-v">${activeCount}</div></div>
    <div class="stat"><div class="stat-k">Total Shipments</div><div class="stat-v">${totalShipments}</div></div>
    <div class="stat"><div class="stat-k">Combined Spend</div><div class="stat-v">${escapeHtmlSafe(formatCurrencyUsd(totalSpend))}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Customer Name</th><th>Segment</th><th>Region</th><th>Email</th><th>Status</th><th style="text-align:right;">Shipments</th><th style="text-align:right;">Total Spend</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
  </table>
  <div class="foot">
    <span>Confidential — KPL Globalink Exim Customer Directory</span>
    <span>Showing ${rows.length} account record(s)</span>
  </div>
</body>
</html>`;
}

export function printHtmlDocumentInHiddenFrame(html) {
  if (typeof document === 'undefined' || !html) return;
  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          // Headless environments suppress modal print dialog cleanly
        }
        setTimeout(() => {
          try {
            document.body.removeChild(iframe);
          } catch {
            // ignore
          }
        }, 1200);
      }, 120);
    }
  } catch {
    // Fallback gracefully
  }
}

function buildSegmentPrintSummaryHtml({ segments, filterLabel, generatedAt, totalPoolCount }) {
  const listedAccounts = segments.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
  const combinedSpend = segments.reduce((sum, s) => sum + (Number(s.spendUsd) || 0), 0);
  const rowsHtml = segments
    .map(
      (s) => `
      <tr>
        <td style="font-weight:700;color:#0F172A;">${escapeHtmlSafe(s.name)}</td>
        <td>${escapeHtmlSafe(s.description)}</td>
        <td style="text-align:right;font-weight:700;">${Number(s.count || 0).toLocaleString('en-US')}</td>
        <td style="text-align:right;font-weight:700;color:#EA580C;">${escapeHtmlSafe(s.pctText)}</td>
        <td style="text-align:right;font-weight:700;color:#15803D;">+${escapeHtmlSafe(s.growthRate)}</td>
        <td style="text-align:right;font-weight:700;">${escapeHtmlSafe(formatCurrencyUsd(s.spendUsd || 0))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KPL Customer Segments Summary Sheet</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
    body { margin: 0; padding: 18px; color: #0F172A; background: #FFFFFF; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #EA580C; padding-bottom: 12px; margin-bottom: 14px; }
    .brand { font-size: 11px; font-weight: 800; color: #EA580C; letter-spacing: 0.08em; text-transform: uppercase; }
    h1 { margin: 3px 0 2px; font-size: 20px; font-weight: 800; color: #0F172A; }
    .meta { text-align: right; font-size: 11px; color: #475569; line-height: 1.5; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
    .stat { border: 1px solid #E2E8F0; border-radius: 8px; padding: 9px 12px; background: #F8FAFC; }
    .stat-k { font-size: 10px; font-weight: 700; color: #64748B; text-transform: uppercase; }
    .stat-v { font-size: 16px; font-weight: 800; color: #0F172A; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    th { background: #EA580C; color: #FFFFFF; text-align: left; padding: 8px 10px; font-weight: 700; white-space: nowrap; }
    td { padding: 8px 10px; border-bottom: 1px solid #E2E8F0; color: #334155; vertical-align: middle; }
    tr:nth-child(even) td { background: #FAFBFD; }
    .foot { margin-top: 14px; font-size: 10px; color: #64748B; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">KPL Globalink Exim · Admin Operations</div>
      <h1>Customer Segments Summary Report</h1>
      <div style="font-size:11.5px;color:#475569;">Filter Scope: ${escapeHtmlSafe(filterLabel)}</div>
    </div>
    <div class="meta">
      <div><strong>Report Ref:</strong> KPL-SEG-RPT-2025</div>
      <div><strong>Generated:</strong> ${escapeHtmlSafe(generatedAt)}</div>
      <div><strong>Portfolio Base:</strong> ${Number(totalPoolCount || 0).toLocaleString('en-US')} customers</div>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-k">Listed Segments</div><div class="stat-v">${segments.length}</div></div>
    <div class="stat"><div class="stat-k">Segment Accounts</div><div class="stat-v">${listedAccounts.toLocaleString('en-US')}</div></div>
    <div class="stat"><div class="stat-k">Tracked Directory Spend</div><div class="stat-v">${escapeHtmlSafe(formatCurrencyUsd(combinedSpend))}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Segment Name</th><th>Description</th><th style="text-align:right;">Customers</th><th style="text-align:right;">Share</th><th style="text-align:right;">QoQ Growth</th><th style="text-align:right;">Directory Spend</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="foot">
    <span>Confidential — KPL Globalink Exim Customer Segmentation</span>
    <span>Showing ${segments.length} segment(s)</span>
  </div>
</body>
</html>`;
}

/**
 * Neat & Clean Print-Ready Customer Summary Sheet Preview & PDF Print Modal.
 */
export const CustomerSummaryPrintModal = ({
  summaryData,
  onClose,
  onPrintTriggered,
  onExportCsv,
}) => {
  const rows = summaryData?.rows || [];
  const filterSummary = summaryData?.filterSummary || 'All Customer Directory Records';
  const generatedAt = summaryData?.generatedAt || '';

  useEffect(() => {
    if (!summaryData) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [summaryData, onClose]);

  const metrics = useMemo(() => ({
    activeCount: rows.filter((c) => c.status === 'Active').length,
    totalSpend: rows.reduce((s, c) => s + Number(c.totalSpendUsd || 0), 0),
    totalShipments: rows.reduce((s, c) => s + Number(c.totalShipments || 0), 0),
    totalCredit: rows.reduce((s, c) => s + Number(c.creditLimitUsd || 0), 0),
  }), [rows]);

  if (!summaryData || typeof document === 'undefined') return null;

  const handlePrintSheet = () => {
    const html = buildPrintableSummaryHtml({
      rows,
      filterSummary,
      generatedAt,
      ...metrics,
    });
    printHtmlDocumentInHiddenFrame(html);
    onPrintTriggered?.(rows.length);
  };

  const handleDownloadHtml = () => {
    const html = buildPrintableSummaryHtml({
      rows,
      filterSummary,
      generatedAt,
      ...metrics,
    });
    try {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kpl-customer-summary-${new Date().toISOString().slice(0, 10)}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
    onPrintTriggered?.(rows.length, 'downloaded');
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customer Summary Sheet Preview"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 995,
        backgroundColor: 'rgba(15, 23, 42, 0.56)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        style={{
          width: '100%',
          maxWidth: '960px',
          maxHeight: '90vh',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          boxShadow: '0 24px 56px rgba(15, 23, 42, 0.28)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Website Orange Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Printer size={17} color="#FFFFFF" />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                Customer Directory Summary Sheet
              </h3>
              <div style={{ fontSize: '11.5px', color: '#FFF7ED', fontWeight: '500', marginTop: '2px' }}>
                KPL-CUST-RPT-2025 · {rows.length} customer account{rows.length === 1 ? '' : 's'} · {filterSummary}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close summary sheet preview"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              border: '1px solid rgba(255, 255, 255, 0.32)',
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Neat Printable Preview Document Surface */}
        <div className="kpl-cust-scroll" style={{ padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', borderBottom: '2px solid #FFF7ED', paddingBottom: '10px' }}>
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#EA580C', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                KPL Globalink Exim · Executive Statement
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                Scope: <strong style={{ color: '#0F172A' }}>{filterSummary}</strong>
              </div>
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', textAlign: 'right' }}>
              <div>Generated: <strong style={{ color: '#0F172A' }}>{generatedAt}</strong></div>
              <div>Prepared By: <strong style={{ color: '#0F172A' }}>Admin User</strong></div>
            </div>
          </div>

          {/* 4 Summary Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px' }}>
            {[
              { label: 'Listed Accounts', val: `${rows.length}` },
              { label: 'Active Accounts', val: `${metrics.activeCount}` },
              { label: 'Total Shipments', val: `${metrics.totalShipments}` },
              { label: 'Combined Spend', val: formatCurrencyUsd(metrics.totalSpend) },
            ].map((tile) => (
              <div key={tile.label} style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>{tile.label}</div>
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A', marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>{tile.val}</div>
              </div>
            ))}
          </div>

          {/* Summary Sheet Ledger Table */}
          <div style={{ overflowX: 'auto', borderRadius: '11px', border: '1px solid #E2E8F0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '12px', minWidth: '820px' }}>
              <colgroup>
                <col style={{ width: '88px' }} />
                <col style={{ width: '194px' }} />
                <col style={{ width: '86px' }} />
                <col style={{ width: '112px' }} />
                <col />
                <col style={{ width: '82px' }} />
                <col style={{ width: '78px' }} />
                <col style={{ width: '96px' }} />
              </colgroup>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  {['Customer ID', 'Customer Name', 'Segment', 'Region', 'Email', 'Status', 'Shipments', 'Total Spend'].map((h, i) => (
                    <th
                      key={h}
                      style={{
                        padding: '9px 10px',
                        textAlign: i >= 6 ? 'right' : 'left',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        color: '#334155',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => {
                  const st = CUSTOMER_STATUS_STYLES[c.status] || CUSTOMER_STATUS_STYLES.Active;
                  const tc = CUSTOMER_TYPE_STYLES[c.type] || CUSTOMER_TYPE_STYLES.Corporate;
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: '#FFFFFF' }}>
                      <td style={{ padding: '9px 10px', fontWeight: '700', color: '#2563EB', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        {c.customerId}
                      </td>
                      <td
                        title={c.name}
                        style={{ padding: '9px 10px', fontWeight: '700', color: '#0F172A', whiteSpace: 'nowrap', verticalAlign: 'middle' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.name}
                          </span>
                          {c.isPremium && (
                            <Star size={11} fill="#F59E0B" color="#F59E0B" style={{ flexShrink: 0 }} />
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '9px 10px', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: '6px', backgroundColor: tc.bg, color: tc.color, fontSize: '10.5px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                          {c.type}
                        </span>
                      </td>
                      <td style={{ padding: '9px 10px', color: '#334155', fontWeight: '600', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        {c.region}
                      </td>
                      <td
                        title={c.email}
                        style={{ padding: '9px 10px', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}
                      >
                        {c.email}
                      </td>
                      <td style={{ padding: '9px 10px', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: '9999px', backgroundColor: st.bg, color: st.color, fontSize: '10.5px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: '700', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        {c.totalShipments}
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: '800', color: '#0F172A', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                        {formatCurrencyUsd(c.totalSpendUsd)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '13px 20px',
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#FAFBFD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Print opens a clean landscape layout excluding portal sidebars.
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 13px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => onExportCsv?.(rows)}
              style={{
                padding: '8px 13px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <Download size={13} color="#EA580C" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              style={{
                padding: '8px 13px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <Download size={13} color="#2563EB" />
              <span>Save HTML Sheet</span>
            </button>

            <motion.button
              type="button"
              whileHover={{ y: -1, boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)' }}
              whileTap={{ scale: 0.985 }}
              onClick={handlePrintSheet}
              style={{
                padding: '8px 16px',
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
              <Printer size={13.5} />
              <span>Print / Save PDF</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};
