import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  ShieldCheck,
  BarChart2,
  LayoutGrid,
  History,
  Search,
  Filter,
  Plus,
  Crown,
  UserRound,
  WalletCards,
  Eye,
  Handshake,
  Pencil,
  Info,
  Save,
  Check,
  Minus,
  Truck,
  Building2,
  FileText,
  Settings,
  ClipboardList,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Copy,
  Download,
  ArrowUpRight,
  MoreVertical,
  Power,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Printer,
  Trash2,
  Clock,
} from 'lucide-react';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import { USER_AVATAR_THEMES } from './adminData';
import {
  buildRolePolicyWorkbookBytes,
  triggerExcelWorkbookDownload,
} from '../../../utils/rolePolicyExcelExport';

const PERMISSION_ACTIONS = ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve'];

const PERMISSION_MODULES = [
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'shipments', label: 'Shipment Management', icon: Truck },
  { id: 'customers', label: 'Customer Management', icon: Building2 },
  { id: 'partners', label: 'Partner Management', icon: Handshake },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart2 },
  { id: 'documents', label: 'Document Management', icon: FileText },
  { id: 'settings', label: 'System Settings', icon: Settings },
  { id: 'audit', label: 'Audit Logs', icon: ClipboardList },
];

const buildMatrix = (rules) => {
  const result = {};
  PERMISSION_MODULES.forEach((mod) => {
    const allowed = rules[mod.id] || [];
    result[mod.id] = {};
    PERMISSION_ACTIONS.forEach((act) => {
      result[mod.id][act] = allowed.includes(act);
    });
  });
  return result;
};

const ALL_ACTIONS = ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve'];

const ROLE_VISUAL_THEMES = {
  orange: {
    circleBg: '#FFF1E0',
    iconColor: '#EA580C',
    solidGradient: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 58%, #EA580C 100%)',
    solidShadow: '0 8px 18px rgba(234, 88, 12, 0.28)',
    activeBorder: '#FB923C',
    activeBg: 'linear-gradient(180deg, #FFFBF7 0%, #FFF6EB 100%)',
  },
  blue: {
    circleBg: '#EFF6FF',
    iconColor: '#2563EB',
    solidGradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)',
    solidShadow: '0 8px 18px rgba(37, 99, 235, 0.25)',
    activeBorder: '#60A5FA',
    activeBg: 'linear-gradient(180deg, #F8FBFF 0%, #EFF6FF 100%)',
  },
  purple: {
    circleBg: '#F5F3FF',
    iconColor: '#7C3AED',
    solidGradient: 'linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)',
    solidShadow: '0 8px 18px rgba(124, 58, 237, 0.25)',
    activeBorder: '#A78BFA',
    activeBg: 'linear-gradient(180deg, #FCFAFF 0%, #F5F3FF 100%)',
  },
  green: {
    circleBg: '#ECFDF5',
    iconColor: '#16A34A',
    solidGradient: 'linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)',
    solidShadow: '0 8px 18px rgba(22, 163, 74, 0.25)',
    activeBorder: '#4ADE80',
    activeBg: 'linear-gradient(180deg, #F7FEF9 0%, #ECFDF5 100%)',
  },
  teal: {
    circleBg: '#F0FDFA',
    iconColor: '#0D9488',
    solidGradient: 'linear-gradient(135deg, #2DD4BF 0%, #0D9488 100%)',
    solidShadow: '0 8px 18px rgba(13, 148, 136, 0.25)',
    activeBorder: '#2DD4BF',
    activeBg: 'linear-gradient(180deg, #F7FFFE 0%, #F0FDFA 100%)',
  },
  slate: {
    circleBg: '#F1F5F9',
    iconColor: '#475569',
    solidGradient: 'linear-gradient(135deg, #64748B 0%, #334155 100%)',
    solidShadow: '0 8px 18px rgba(51, 65, 85, 0.24)',
    activeBorder: '#94A3B8',
    activeBg: 'linear-gradient(180deg, #FAFBFD 0%, #F1F5F9 100%)',
  },
};

const ROLE_ICON_MAP = {
  crown: Crown,
  user: UserRound,
  officer: WalletCards,
  eye: Eye,
  handshake: Handshake,
  auditor: Users,
};

const DEFAULT_ROLE_IDS = new Set([
  'role-admin',
  'role-manager',
  'role-officer',
  'role-viewer',
  'role-partner-mgr',
  'role-auditor',
]);

const isCustomCreatedRole = (role) =>
  Boolean(role) && !role.isDefault && !DEFAULT_ROLE_IDS.has(role.id);

const INITIAL_ROLES_SEED = [
  {
    id: 'role-admin',
    isDefault: true,
    name: 'Administrator',
    tagline: 'Full access to all modules',
    detailTagline: 'Full system access with all permissions.',
    description:
      'This role is for super administrators who can access all modules and manage the entire application.',
    status: 'Active',
    theme: 'orange',
    iconKey: 'crown',
    assignedTotal: 16,
    permissions: buildMatrix({
      users: ALL_ACTIONS,
      shipments: ALL_ACTIONS,
      customers: ALL_ACTIONS,
      partners: ALL_ACTIONS,
      reports: ALL_ACTIONS,
      documents: ALL_ACTIONS,
      settings: ALL_ACTIONS,
      audit: ALL_ACTIONS,
    }),
  },
  {
    id: 'role-manager',
    isDefault: true,
    name: 'Manager',
    tagline: 'Manage operations',
    detailTagline: 'Oversees freight schedules, team approvals & operations.',
    description:
      'Managers oversee daily logistics operations, shipment milestones, partner coordination, and analytical exports.',
    status: 'Active',
    theme: 'blue',
    iconKey: 'user',
    assignedTotal: 48,
    permissions: buildMatrix({
      users: ['View', 'Export'],
      shipments: ['View', 'Create', 'Edit', 'Export', 'Approve'],
      customers: ['View', 'Create', 'Edit', 'Export'],
      partners: ['View', 'Create', 'Edit', 'Approve'],
      reports: ['View', 'Export'],
      documents: ['View', 'Create', 'Edit', 'Export', 'Approve'],
      settings: ['View'],
      audit: ['View', 'Export'],
    }),
  },
  {
    id: 'role-officer',
    isDefault: true,
    name: 'Officer',
    tagline: 'Perform assigned tasks',
    detailTagline: 'Handles documentation, customs filing & consignment updates.',
    description:
      'Operations officers execute day-to-day booking updates, customs filings, and shipping document preparation.',
    status: 'Active',
    theme: 'purple',
    iconKey: 'officer',
    assignedTotal: 92,
    permissions: buildMatrix({
      users: ['View'],
      shipments: ['View', 'Create', 'Edit'],
      customers: ['View', 'Edit'],
      partners: ['View'],
      reports: ['View'],
      documents: ['View', 'Create', 'Edit', 'Export'],
      settings: [],
      audit: ['View'],
    }),
  },
  {
    id: 'role-viewer',
    isDefault: true,
    name: 'Viewer',
    tagline: 'View only access',
    detailTagline: 'Read-only visibility across shipments & trade reports.',
    description:
      'Viewers hold non-destructive read-only access for monitoring shipment progress, trade metrics, and shared documents.',
    status: 'Active',
    theme: 'green',
    iconKey: 'eye',
    assignedTotal: 54,
    permissions: buildMatrix({
      users: [],
      shipments: ['View', 'Export'],
      customers: ['View'],
      partners: ['View'],
      reports: ['View', 'Export'],
      documents: ['View'],
      settings: [],
      audit: ['View'],
    }),
  },
  {
    id: 'role-partner-mgr',
    isDefault: true,
    name: 'Partner Manager',
    tagline: 'Manage partner data',
    detailTagline: 'Controls external carrier SLAs, vendor accounts & onboarding.',
    description:
      'Partner Managers administer global carrier partnerships, vendor KYB records, SLA compliance, and freight quotes.',
    status: 'Active',
    theme: 'teal',
    iconKey: 'handshake',
    assignedTotal: 26,
    permissions: buildMatrix({
      users: ['View'],
      shipments: ['View', 'Edit', 'Export'],
      customers: ['View'],
      partners: ['View', 'Create', 'Edit', 'Export', 'Approve'],
      reports: ['View', 'Export'],
      documents: ['View', 'Create', 'Export'],
      settings: [],
      audit: ['View'],
    }),
  },
  {
    id: 'role-auditor',
    isDefault: true,
    name: 'Auditor',
    tagline: 'View logs & reports',
    detailTagline: 'Compliance oversight across security trails & export ledgers.',
    description:
      'Auditors inspect system activity trails, regulatory compliance certificates, and export histories without edit rights.',
    status: 'Inactive',
    theme: 'slate',
    iconKey: 'auditor',
    assignedTotal: 12,
    permissions: buildMatrix({
      users: ['View'],
      shipments: ['View', 'Export'],
      customers: ['View'],
      partners: ['View'],
      reports: ['View', 'Export'],
      documents: ['View', 'Export'],
      settings: ['View'],
      audit: ['View', 'Export'],
    }),
  },
];

const INITIAL_ROLE_ACTIVITY = [
  {
    id: 'ract-1',
    title: 'Administrator permissions verified',
    roleName: 'Administrator',
    actor: 'Admin User',
    detail: 'All 48 module access controls confirmed active',
    timestamp: '28 Apr 2025, 02:20 PM',
    badge: 'Verified',
    tone: 'green',
  },
  {
    id: 'ract-2',
    title: 'Export permission granted',
    roleName: 'Manager',
    actor: 'Admin User',
    detail: 'Enabled Reports & Analytics export action',
    timestamp: '28 Apr 2025, 11:45 AM',
    badge: 'Policy',
    tone: 'orange',
  },
  {
    id: 'ract-3',
    title: 'Partner approval scope updated',
    roleName: 'Partner Manager',
    actor: 'Sophia Lee',
    detail: 'Added Approve capability for Partner Management',
    timestamp: '27 Apr 2025, 04:15 PM',
    badge: 'Updated',
    tone: 'blue',
  },
  {
    id: 'ract-4',
    title: 'Auditor role placed on standby',
    roleName: 'Auditor',
    actor: 'John David',
    detail: 'Read-only compliance profile marked inactive pending Q2 audit',
    timestamp: '25 Apr 2025, 09:30 AM',
    badge: 'Status',
    tone: 'slate',
  },
  {
    id: 'ract-5',
    title: 'Officer operational policy audited',
    roleName: 'Officer',
    actor: 'Sophia Lee',
    detail: 'Confirmed 13 of 48 task execution permissions remain scoped',
    timestamp: '24 Apr 2025, 03:15 PM',
    badge: 'Verified',
    tone: 'green',
  },
  {
    id: 'ract-6',
    title: 'Viewer compliance ledger rules reviewed',
    roleName: 'Viewer',
    actor: 'Daniel Cho',
    detail: 'Verified read-only access boundaries across analytics & exports',
    timestamp: '22 Apr 2025, 10:50 AM',
    badge: 'Policy',
    tone: 'orange',
  },
];

const ROLE_ACTIVITY_TONES = {
  green: {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    text: '#15803D',
    iconBg: '#DCFCE7',
    iconBorder: '#86EFAC',
    iconColor: '#16A34A',
    icon: ShieldCheck,
  },
  blue: {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1D4ED8',
    iconBg: '#DBEAFE',
    iconBorder: '#93C5FD',
    iconColor: '#2563EB',
    icon: Pencil,
  },
  red: {
    bg: '#FEF2F2',
    border: '#FECACA',
    text: '#DC2626',
    iconBg: '#FEE2E2',
    iconBorder: '#FCA5A5',
    iconColor: '#DC2626',
    icon: Trash2,
  },
  slate: {
    bg: '#F1F5F9',
    border: '#CBD5E1',
    text: '#475569',
    iconBg: '#F1F5F9',
    iconBorder: '#CBD5E1',
    iconColor: '#64748B',
    icon: Power,
  },
  orange: {
    bg: '#FFF7ED',
    border: '#FED7AA',
    text: '#C2410C',
    iconBg: '#FFF7ED',
    iconBorder: '#FDBA74',
    iconColor: '#EA580C',
    icon: LayoutGrid,
  },
};

function getRoleActivityCategory(item) {
  const b = item?.badge || '';
  if (['Created', 'Deleted', 'Status', 'Active', 'Inactive'].includes(b)) return 'Lifecycle';
  if (['Override', 'Inherited'].includes(b)) return 'Overrides';
  return 'Policy';
}

function getActorInitials(name) {
  const parts = (name || 'AU').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const AVATAR_PORTRAITS = [
  { id: 'av1', bg: '#E2E8F0', skin: '#E8B89A', hair: '#1E293B', shirt: '#334155', name: 'John David' },
  { id: 'av2', bg: '#FDE6D2', skin: '#D99B78', hair: '#4A2C2A', shirt: '#EA580C', name: 'Sophia Lee' },
  { id: 'av3', bg: '#DBEAFE', skin: '#EAC0A2', hair: '#0F172A', shirt: '#1D4ED8', name: 'Daniel Cho' },
  { id: 'av4', bg: '#EDE9FE', skin: '#F1C6A8', hair: '#3B2314', shirt: '#6D28D9', name: 'Priya Nair' },
];

const PortraitAvatar = ({ portrait, size = 34, offset = 0 }) => (
  <span
    title={portrait.name}
    className="kpl-rp-avatar"
    style={{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      backgroundColor: portrait.bg,
      border: '2px solid #FFFFFF',
      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.12)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginLeft: offset ? `${offset}px` : 0,
      flexShrink: 0,
    }}
  >
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
      <rect width="36" height="36" fill={portrait.bg} />
      <circle cx="18" cy="14" r="6.4" fill={portrait.skin} />
      <path d="M11.6 13.5 C12 8.2, 24 8.2, 24.4 13.5 C23.2 10.6, 12.8 10.6, 11.6 13.5 Z" fill={portrait.hair} />
      <path d="M7 36 C7 26.5, 11.5 23, 18 23 C24.5 23, 29 26.5, 29 36 Z" fill={portrait.shirt} />
    </svg>
  </span>
);

const getMemberInitials = (name) => {
  const parts = (name || 'User').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const clonePermissionMatrix = (matrix) => {
  const next = {};
  PERMISSION_MODULES.forEach((mod) => {
    next[mod.id] = {};
    PERMISSION_ACTIONS.forEach((act) => {
      next[mod.id][act] = Boolean(matrix?.[mod.id]?.[act]);
    });
  });
  return next;
};

const countDiffBetweenMatrices = (a, b) => {
  let diffs = 0;
  PERMISSION_MODULES.forEach((mod) => {
    PERMISSION_ACTIONS.forEach((act) => {
      if (Boolean(a?.[mod.id]?.[act]) !== Boolean(b?.[mod.id]?.[act])) diffs += 1;
    });
  });
  return diffs;
};

const countEnabledInMatrix = (matrix) => {
  let total = 0;
  PERMISSION_MODULES.forEach((mod) => {
    PERMISSION_ACTIONS.forEach((act) => {
      if (matrix?.[mod.id]?.[act]) total += 1;
    });
  });
  return total;
};

const escapeHtml = (raw) =>
  String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const buildRolePolicyReportData = ({ roleObj, users = [], userOverrides = {}, roleActivities = [] }) => {
  const totalSlots = PERMISSION_MODULES.length * PERMISSION_ACTIONS.length;
  const roleGranted = countEnabledInMatrix(roleObj?.permissions);
  const rolePct = Math.round((roleGranted / totalSlots) * 100);
  const tier =
    rolePct === 100
      ? 'Full Governance'
      : rolePct >= 60
        ? 'Operations Scope'
        : rolePct >= 30
          ? 'Task Execution'
          : 'Restricted Access';

  const matrixRows = PERMISSION_MODULES.map((mod) => {
    const enabledActions = PERMISSION_ACTIONS.filter((act) => Boolean(roleObj?.permissions?.[mod.id]?.[act]));
    return {
      id: mod.id,
      label: mod.label,
      actions: PERMISSION_ACTIONS.map((act) => ({
        action: act,
        allowed: Boolean(roleObj?.permissions?.[mod.id]?.[act]),
      })),
      enabledCount: enabledActions.length,
      enabledSummary: enabledActions.length > 0 ? enabledActions.join(', ') : 'None',
    };
  });

  const roleMembers = users.filter((u) => u.role === roleObj?.name);
  const userRows = roleMembers.map((member, index) => {
    const override = userOverrides?.[member.id];
    const hasScopedOverride = override && override.roleId === roleObj?.id;
    const effective = hasScopedOverride ? override.permissions : roleObj?.permissions;
    const granted = countEnabledInMatrix(effective);
    const pct = Math.round((granted / totalSlots) * 100);
    const diffCount = countDiffBetweenMatrices(effective, roleObj?.permissions);

    const diffList = [];
    const grantedModulesList = [];
    const grantedMultilineList = [];
    const overrideMultilineList = [];
    const moduleCells = [];
    PERMISSION_MODULES.forEach((mod) => {
      const allowedActs = [];
      const changedActs = [];
      PERMISSION_ACTIONS.forEach((act) => {
        const effVal = Boolean(effective?.[mod.id]?.[act]);
        const roleVal = Boolean(roleObj?.permissions?.[mod.id]?.[act]);
        if (effVal) allowedActs.push(act);
        if (effVal !== roleVal) {
          changedActs.push(`${act}: ${effVal ? 'Granted' : 'Restricted'}`);
        }
      });
      if (allowedActs.length > 0) {
        grantedModulesList.push(`${mod.label} (${allowedActs.join(', ')})`);
        grantedMultilineList.push(`• ${mod.label}: ${allowedActs.join(', ')}`);
      }
      if (changedActs.length > 0) {
        diffList.push(`${mod.label} [${changedActs.join('; ')}]`);
        overrideMultilineList.push(`• ${mod.label}: ${changedActs.join(', ')}`);
      }
      moduleCells.push({
        moduleId: mod.id,
        moduleLabel: mod.label,
        actionsText: allowedActs.length > 0 ? allowedActs.join(', ') : 'Restricted',
        hasAccess: allowedActs.length > 0,
        isOverridden: changedActs.length > 0,
      });
    });

    return {
      index: index + 1,
      id: member.id,
      name: member.name,
      email: member.email,
      department: member.department,
      status: member.status,
      lastLogin: member.lastLogin || '28 Apr 2025',
      policyMode: diffCount > 0 ? `Custom Override (${diffCount} modified)` : `Role Default (${roleObj?.name})`,
      isCustom: diffCount > 0,
      diffCount,
      granted,
      totalSlots,
      pct,
      overrideSummary: diffList.length > 0 ? diffList.join(' | ') : `Inherits all ${roleObj?.name} defaults`,
      overrideMultiline: overrideMultilineList.length > 0 ? overrideMultilineList.join('\n') : `Inherits all ${roleObj?.name} defaults`,
      grantedSummary: grantedModulesList.length > 0 ? grantedModulesList.join(' | ') : 'No module permissions enabled',
      grantedMultiline: grantedMultilineList.length > 0 ? grantedMultilineList.join('\n') : 'No module permissions enabled',
      moduleCells,
    };
  });

  const customOverrideCount = userRows.filter((u) => u.isCustom).length;
  const inheritedCount = userRows.length - customOverrideCount;
  const relatedActivities = roleActivities.filter((a) => a.roleName === roleObj?.name).slice(0, 6);

  return {
    docRef: `RP-POLICY-${(roleObj?.name || 'ROLE').toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
    generatedOn: '28 Apr 2025, 02:45 PM',
    preparedBy: 'System Administrator (admin@kpl.com)',
    roleName: roleObj?.name || 'Role',
    status: roleObj?.status || 'Active',
    tagline: roleObj?.detailTagline || roleObj?.tagline || '',
    description: roleObj?.description || '',
    tier,
    roleGranted,
    totalSlots,
    rolePct,
    totalAssignedDisplay: roleObj?.assignedTotal ?? userRows.length,
    directoryUsersCount: userRows.length,
    inheritedCount,
    customOverrideCount,
    matrixRows,
    userRows,
    relatedActivities,
  };
};

const buildPrintablePolicyHtml = (report) => `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(report.roleName)} Policy Report - KPL Globalink</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { margin: 24px; color: #0F172A; font-size: 12px; line-height: 1.45; }
    .banner { padding: 16px 20px; border-radius: 12px; background: linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%); border: 1px solid #FDBA74; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .brand { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #EA580C; text-transform: uppercase; }
    h1 { margin: 4px 0 2px; font-size: 20px; font-weight: 800; }
    .meta { text-align: right; font-size: 11px; color: #475569; }
    .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; background: #FAFBFD; }
    .kpi-label { font-size: 10.5px; color: #64748B; font-weight: 600; }
    .kpi-val { font-size: 18px; font-weight: 800; color: #0F172A; margin-top: 2px; }
    .desc { padding: 10px 14px; border: 1px solid #E2E8F0; border-radius: 10px; margin-bottom: 16px; background: #FFFFFF; }
    h2 { font-size: 13px; font-weight: 800; color: #0F172A; margin: 14px 0 8px; text-transform: uppercase; letter-spacing: 0.04em; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
    th, td { border: 1px solid #E2E8F0; padding: 7px 8px; text-align: left; vertical-align: top; }
    th { background: #F8FAFC; font-weight: 700; color: #334155; }
    .center { text-align: center; }
    .ok { color: #15803D; font-weight: 700; }
    .no { color: #94A3B8; }
    .pill { display: inline-block; padding: 2px 7px; border-radius: 99px; font-size: 10px; font-weight: 700; }
    .pill-green { background: #ECFDF5; color: #15803D; border: 1px solid #BBF7D0; }
    .pill-orange { background: #FFF7ED; color: #C2410C; border: 1px solid #FDBA74; }
    @media print { body { margin: 12px; } .banner { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="brand">KPL Globalink Logistics · Access Governance Policy</div>
      <h1>${escapeHtml(report.roleName)} Role & User Permissions Report</h1>
      <div style="color:#475569;font-size:11.5px;">${escapeHtml(report.tagline)}</div>
    </div>
    <div class="meta">
      <div><strong>Ref:</strong> ${escapeHtml(report.docRef)}</div>
      <div><strong>Generated:</strong> ${escapeHtml(report.generatedOn)}</div>
      <div><strong>Status:</strong> ${escapeHtml(report.status)} · ${escapeHtml(report.tier)}</div>
    </div>
  </div>
  <div class="grid4">
    <div class="kpi"><div class="kpi-label">Total Assigned Users</div><div class="kpi-val">${report.totalAssignedDisplay}</div></div>
    <div class="kpi"><div class="kpi-label">Directory Listed</div><div class="kpi-val">${report.directoryUsersCount}</div></div>
    <div class="kpi"><div class="kpi-label">Inheriting Default</div><div class="kpi-val">${report.inheritedCount}</div></div>
    <div class="kpi"><div class="kpi-label">Custom Overrides</div><div class="kpi-val">${report.customOverrideCount}</div></div>
  </div>
  <div class="desc"><strong>Role Description:</strong> ${escapeHtml(report.description)}</div>
  <h2>Role Default Permission Matrix (${report.roleGranted}/${report.totalSlots} — ${report.rolePct}%)</h2>
  <table>
    <thead><tr><th>Module</th>${PERMISSION_ACTIONS.map((a) => `<th class="center">${a}</th>`).join('')}<th>Enabled</th></tr></thead>
    <tbody>
      ${report.matrixRows
        .map(
          (m) => `<tr><td><strong>${escapeHtml(m.label)}</strong></td>${m.actions
            .map((a) => `<td class="center ${a.allowed ? 'ok' : 'no'}">${a.allowed ? 'Granted' : 'Restricted'}</td>`)
            .join('')}<td>${m.enabledCount}/6</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h2>Assigned Directory Users & Effective Permissions (${report.directoryUsersCount} Listed)</h2>
  <table>
    <thead><tr><th>#</th><th>User</th><th>Department</th><th>Status</th><th>Permission Mode</th><th>Coverage</th><th>Granted Permissions & Overrides</th></tr></thead>
    <tbody>
      ${
        report.userRows.length > 0
          ? report.userRows
              .map(
                (u) => `<tr><td>${u.index}</td><td><strong>${escapeHtml(u.name)}</strong><br/><span style="color:#64748B;">${escapeHtml(u.email)}</span></td><td>${escapeHtml(u.department)}</td><td>${escapeHtml(u.status)}</td><td><span class="pill ${u.isCustom ? 'pill-orange' : 'pill-green'}">${escapeHtml(u.policyMode)}</span></td><td><strong>${u.granted}/${u.totalSlots}</strong> (${u.pct}%)</td><td>${u.isCustom ? `<div><strong>Overrides:</strong> ${escapeHtml(u.overrideSummary)}</div>` : ''}<div>${escapeHtml(u.grantedSummary)}</div></td></tr>`
              )
              .join('')
          : '<tr><td colspan="7" class="center">No directory users assigned to this role.</td></tr>'
      }
    </tbody>
  </table>
</body>
</html>`;

const PermissionBadge = ({ granted, editable, overridden = false, onToggle, label }) => {
  const baseStyle = {
    width: '21px',
    height: '21px',
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: granted ? '#16A34A' : '#F1F5F9',
    border: overridden
      ? '1.5px solid #EA580C'
      : granted
        ? '1px solid #15803D'
        : '1px solid #CBD5E1',
    color: granted ? '#FFFFFF' : '#94A3B8',
    boxShadow: overridden
      ? '0 0 0 2.5px rgba(249, 115, 22, 0.28)'
      : granted
        ? '0 2px 6px rgba(22, 163, 74, 0.22)'
        : 'none',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
  };

  if (!editable) {
    return (
      <span
        aria-label={`${label}: ${granted ? 'Granted' : 'Restricted'}${overridden ? ' (Custom Override)' : ''}`}
        title={overridden ? 'Customized override from role default' : undefined}
        style={baseStyle}
      >
        {granted ? <Check size={12.5} strokeWidth={3} /> : <Minus size={11} strokeWidth={2.5} />}
      </span>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={granted}
      aria-label={label}
      title={overridden ? 'Customized override from role default' : undefined}
      onClick={onToggle}
      className="kpl-rp-perm-toggle"
      style={{
        ...baseStyle,
        cursor: 'pointer',
        outline: 'none',
        boxShadow: overridden
          ? '0 0 0 3px rgba(249, 115, 22, 0.34)'
          : granted
            ? '0 0 0 3px rgba(22, 163, 74, 0.15), 0 2px 6px rgba(22, 163, 74, 0.24)'
            : '0 0 0 2px rgba(251, 146, 60, 0.18)',
      }}
    >
      {granted ? <Check size={12.5} strokeWidth={3} /> : <Minus size={11} strokeWidth={2.5} />}
    </button>
  );
};

const CreateRoleModal = ({ open, roles, initialTemplateId, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Active');
  const [templateId, setTemplateId] = useState(initialTemplateId || 'none');
  const [theme, setTheme] = useState('orange');
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const matchedTemplate = initialTemplateId
      ? roles.find((r) => r.id === initialTemplateId)
      : null;
    setName(matchedTemplate ? `${matchedTemplate.name} Custom` : '');
    setTagline(matchedTemplate ? matchedTemplate.tagline : '');
    setDescription('');
    setStatus('Active');
    setTemplateId(matchedTemplate ? matchedTemplate.id : 'none');
    setTheme(matchedTemplate?.theme || 'orange');
    setError('');

    const raf = requestAnimationFrame(() => nameRef.current?.focus());
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, roles, initialTemplateId]);

  if (!open) return null;

  const isBlankTemplate = !templateId || templateId === 'none';
  const selectedTemplate = isBlankTemplate ? null : roles.find((r) => r.id === templateId);
  const templateScopeCount = selectedTemplate
    ? PERMISSION_MODULES.reduce(
        (sum, m) =>
          sum + PERMISSION_ACTIONS.filter((a) => Boolean(selectedTemplate.permissions?.[m.id]?.[a])).length,
        0
      )
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter a role title.');
      return;
    }
    if (roles.some((r) => r.name.toLowerCase() === cleanName.toLowerCase())) {
      setError('A role with this name already exists.');
      return;
    }
    const baseRole = isBlankTemplate ? null : roles.find((r) => r.id === templateId);
    const clonedPermissions = baseRole
      ? (() => {
          const nextPerms = {};
          PERMISSION_MODULES.forEach((m) => {
            nextPerms[m.id] = { ...(baseRole.permissions?.[m.id] || {}) };
          });
          return nextPerms;
        })()
      : buildMatrix({});

    onCreate({
      id: `role-${Date.now()}`,
      isDefault: false,
      isCustom: true,
      name: cleanName,
      tagline: tagline.trim() || 'Custom workspace permissions',
      detailTagline: tagline.trim() || `Configured access policy for ${cleanName}.`,
      description:
        description.trim() ||
        (baseRole
          ? `Custom role profile inheriting baseline permissions from ${baseRole.name}.`
          : `Custom role profile starting with blank permissions for tailored access control.`),
      status,
      theme,
      iconKey: 'user',
      assignedTotal: 0,
      permissions: clonedPermissions,
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create Role"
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
        transition={{ type: 'spring', stiffness: 430, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '490px',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 28px 64px rgba(15, 23, 42, 0.24), 0 8px 24px rgba(234, 88, 12, 0.08)',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #F3E5D8',
            background: 'linear-gradient(135deg, #FFFBF7 0%, #FFF4E8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 14px rgba(234, 88, 12, 0.26)',
              }}
            >
              <ShieldCheck size={18} color="#FFFFFF" strokeWidth={2.2} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                Create Role
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Define a new access role and configure starting permissions.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '9px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: '18px 20px', display: 'grid', gap: '13px' }}>
            {error && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 11px',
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

            <div>
              <label
                htmlFor="kpl-rp-role-name"
                style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
              >
                Role Title
              </label>
              <input
                ref={nameRef}
                id="kpl-rp-role-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Customs Supervisor"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid #CBD5E1',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#0F172A',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="kpl-rp-role-tagline"
                style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
              >
                Short Summary
              </label>
              <input
                id="kpl-rp-role-tagline"
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. Approve customs clearances"
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid #CBD5E1',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#0F172A',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    marginBottom: '5px',
                  }}
                >
                  <label
                    htmlFor="kpl-rp-template"
                    style={{ fontSize: '12px', fontWeight: '700', color: '#334155', margin: 0 }}
                  >
                    Copy Permissions From
                  </label>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '600',
                      color: isBlankTemplate ? '#64748B' : '#C2410C',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isBlankTemplate ? 'Blank (0/48)' : `${templateScopeCount}/48`}
                  </span>
                </div>
                <div style={{ position: 'relative' }}>
                  <select
                    id="kpl-rp-template"
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    style={{
                      width: '100%',
                      height: '38px',
                      borderRadius: '10px',
                      border: '1px solid #CBD5E1',
                      padding: '0 30px 0 11px',
                      fontSize: '12.5px',
                      fontWeight: '500',
                      color: '#0F172A',
                      backgroundColor: '#FFFFFF',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      cursor: 'pointer',
                      outline: 'none',
                    }}
                  >
                    <option value="none">None</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    color="#64748B"
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <span
                  style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
                >
                  Initial Status
                </span>
                <div
                  style={{
                    height: '38px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '4px',
                    padding: '3px',
                    borderRadius: '10px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                  }}
                >
                  {['Active', 'Inactive'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatus(opt)}
                      style={{
                        borderRadius: '7px',
                        fontSize: '12px',
                        fontWeight: '700',
                        color:
                          status === opt ? (opt === 'Active' ? '#15803D' : '#DC2626') : '#64748B',
                        backgroundColor:
                          status === opt ? (opt === 'Active' ? '#ECFDF5' : '#FEF2F2') : 'transparent',
                        border:
                          status === opt
                            ? `1px solid ${opt === 'Active' ? '#BBF7D0' : '#FECACA'}`
                            : '1px solid transparent',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span
                style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}
              >
                Accent Color
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {Object.keys(ROLE_VISUAL_THEMES).map((key) => {
                  const t = ROLE_VISUAL_THEMES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={`Color theme ${key}`}
                      onClick={() => setTheme(key)}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: t.iconColor,
                        border: theme === key ? '2px solid #0F172A' : '2px solid #FFFFFF',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.16)',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="kpl-rp-role-desc"
                style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}
              >
                Role Description
              </label>
              <textarea
                id="kpl-rp-role-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe module responsibilities and governance scope..."
                style={{
                  width: '100%',
                  borderRadius: '10px',
                  border: '1px solid #CBD5E1',
                  padding: '8px 12px',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
            </div>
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
                padding: '8px 15px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '12.5px',
                fontWeight: '600',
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
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                boxShadow: '0 4px 14px rgba(234, 88, 12, 0.28)',
              }}
            >
              <Plus size={14} />
              <span>Create Role</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
};

const DeleteRoleConfirmModal = ({
  role,
  assignedMembersCount = 0,
  grantedCount = 0,
  totalSlots = 48,
  onClose,
  onConfirm,
}) => {
  useEffect(() => {
    if (!role) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [role, onClose]);

  if (!role) return null;

  const t = ROLE_VISUAL_THEMES[role.theme] || ROLE_VISUAL_THEMES.orange;
  const RoleIcon = ROLE_ICON_MAP[role.iconKey] || ShieldCheck;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delete Role"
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
        transition={{ type: 'spring', stiffness: 430, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 28px 64px rgba(15, 23, 42, 0.24), 0 8px 24px rgba(220, 38, 38, 0.10)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #FEE2E2',
            background: 'linear-gradient(135deg, #FFFBFB 0%, #FEF2F2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #F87171 0%, #DC2626 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 14px rgba(220, 38, 38, 0.26)',
                flexShrink: 0,
              }}
            >
              <Trash2 size={18} color="#FFFFFF" strokeWidth={2.2} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                Delete Role
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Permanently remove this custom role profile.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '9px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 14px',
              borderRadius: '13px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FAFBFD',
            }}
          >
            <span
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: t.circleBg,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <RoleIcon size={18} color={t.iconColor} strokeWidth={2.15} />
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A', lineHeight: 1.25 }}>
                {role.name}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {role.tagline}
              </div>
            </div>
            <span
              style={{
                padding: '3px 9px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: '700',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#334155',
                fontVariantNumeric: 'tabular-nums',
                flexShrink: 0,
              }}
            >
              {grantedCount}/{totalSlots}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
            Are you sure you want to delete <strong style={{ color: '#0F172A' }}>{role.name}</strong>?{' '}
            {assignedMembersCount > 0
              ? `${assignedMembersCount} directory user override(s) linked to this custom role will also be cleared.`
              : 'It will be removed from Roles Overview, the Permission Matrix, and role templates.'}
          </p>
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
              padding: '8px 15px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              fontSize: '12.5px',
              fontWeight: '600',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(role)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
              color: '#FFFFFF',
              fontSize: '12.5px',
              fontWeight: '700',
              boxShadow: '0 4px 14px rgba(220, 38, 38, 0.28)',
            }}
          >
            <Trash2 size={14} />
            <span>Delete Role</span>
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

const PolicyExportModal = ({ report, onClose, onDownloadExcel, onPrintReport }) => {
  useEffect(() => {
    if (!report) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [report, onClose]);

  if (!report) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Role Policy Document"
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
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '760px',
          maxHeight: 'calc(100dvh - 32px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 28px 64px rgba(15, 23, 42, 0.25), 0 8px 24px rgba(234, 88, 12, 0.09)',
        }}
      >
        {/* Top Modal Banner */}
        <div
          style={{
            padding: '15px 20px',
            borderBottom: '1px solid #F3E5D8',
            background: 'linear-gradient(135deg, #FFFBF7 0%, #FFF4E8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <span
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 14px rgba(234, 88, 12, 0.26)',
                flexShrink: 0,
              }}
            >
              <FileText size={18} color="#FFFFFF" strokeWidth={2.2} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                  {report.roleName} Policy Document
                </h3>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    color: '#C2410C',
                  }}
                >
                  {report.docRef}
                </span>
              </div>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Includes role governance metadata, permissions matrix, and every assigned user's permissions.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '9px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable Executive Document Preview Body */}
        <div
          style={{
            padding: '18px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            backgroundColor: '#FAFBFD',
          }}
        >
          {/* Executive KPI Summary Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '10px',
            }}
          >
            {[
              { label: 'Total Assigned Users', value: report.totalAssignedDisplay, sub: `${report.status} Role`, tone: '#0F172A' },
              { label: 'Directory Users Listed', value: report.directoryUsersCount, sub: 'With Email & Dept', tone: '#0F172A' },
              { label: 'Inheriting Default', value: report.inheritedCount, sub: `${report.roleGranted}/48 Scopes`, tone: '#15803D' },
              { label: 'Custom Overrides', value: report.customOverrideCount, sub: report.tier, tone: '#C2410C' },
            ].map((tile) => (
              <div
                key={tile.label}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B' }}>{tile.label}</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: tile.tone, marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                  {tile.value}
                </div>
                <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>{tile.sub}</div>
              </div>
            ))}
          </div>

          {/* Section 1: Role Summary & Module Matrix */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                Role Default Permissions Matrix ({report.roleGranted}/{report.totalSlots} · {report.rolePct}%)
              </span>
              <span style={{ fontSize: '11px', color: '#64748B' }}>{report.generatedOn}</span>
            </div>
            <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
              {report.description}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', minWidth: '520px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
                    <th style={{ padding: '7px 8px', textAlign: 'left', fontWeight: '700', color: '#334155' }}>Module</th>
                    {PERMISSION_ACTIONS.map((a) => (
                      <th key={a} style={{ padding: '7px 6px', textAlign: 'center', fontWeight: '700', color: '#334155' }}>{a}</th>
                    ))}
                    <th style={{ padding: '7px 8px', textAlign: 'right', fontWeight: '700', color: '#334155' }}>Enabled</th>
                  </tr>
                </thead>
                <tbody>
                  {report.matrixRows.map((m) => (
                    <tr key={m.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '6px 8px', fontWeight: '600', color: '#1E293B' }}>{m.label}</td>
                      {m.actions.map((a) => (
                        <td key={a.action} style={{ padding: '6px', textAlign: 'center' }}>
                          <span style={{ color: a.allowed ? '#15803D' : '#94A3B8', fontWeight: a.allowed ? '700' : '500' }}>
                            {a.allowed ? '✓' : '—'}
                          </span>
                        </td>
                      ))}
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: '700', color: '#334155' }}>{m.enabledCount}/6</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Assigned Directory Users & Individual Effective Permissions */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                Assigned Directory Users & Individual Permissions ({report.directoryUsersCount} Listed)
              </span>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>
                Total Role Allocation: {report.totalAssignedDisplay} users
              </span>
            </div>

            {report.userRows.length === 0 ? (
              <div style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: '#64748B', border: '1px dashed #CBD5E1', borderRadius: '10px' }}>
                No directory accounts currently assigned to {report.roleName}.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {report.userRows.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: u.isCustom ? '1px solid #FDBA74' : '1px solid #EEF2F6',
                      backgroundColor: u.isCustom ? '#FFFBF7' : '#FAFBFD',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#0F172A' }}>
                          {u.index}. {u.name}
                        </span>
                        <span style={{ fontSize: '11px', color: '#64748B' }}>
                          {u.email} · {u.department}
                        </span>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            fontSize: '10px',
                            fontWeight: '700',
                            backgroundColor: u.isCustom ? '#FFEDD5' : '#ECFDF5',
                            border: u.isCustom ? '1px solid #FDBA74' : '1px solid #BBF7D0',
                            color: u.isCustom ? '#C2410C' : '#15803D',
                          }}
                        >
                          {u.policyMode}
                        </span>
                        <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                          {u.granted}/{u.totalSlots} ({u.pct}%)
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.45 }}>
                      <strong style={{ color: '#334155' }}>Effective Permissions:</strong> {u.grantedSummary}
                    </div>
                    {u.isCustom && (
                      <div style={{ fontSize: '11px', color: '#C2410C', lineHeight: 1.4 }}>
                        <strong>Custom Overrides:</strong> {u.overrideSummary}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer Buttons */}
        <div
          style={{
            padding: '12px 20px',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Structured multi-sheet Excel (.xlsx) workbook with auto-fitted layout
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '12.5px',
                fontWeight: '600',
              }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onPrintReport(report)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid #FED7AA',
                backgroundColor: '#FFF7ED',
                color: '#C2410C',
                fontSize: '12.5px',
                fontWeight: '700',
              }}
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadExcel(report)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                boxShadow: '0 4px 14px rgba(234, 88, 12, 0.28)',
              }}
            >
              <Download size={14} />
              <span>Download Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

const RolesPermissionKpiCard = ({ card, onSelect }) => {
  const Icon = card.icon;
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.992 }}
      aria-pressed={card.isSelected}
      aria-label={`${card.title}: ${card.value}, ${card.pillText}. Click to ${card.actionHint.toLowerCase()}.`}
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
        background: card.isSelected
          ? 'linear-gradient(180deg, #FFFBF6 0%, #FFF7EE 100%)'
          : 'linear-gradient(180deg, #FFFFFF 0%, #FFFCFA 100%)',
        border: card.isSelected
          ? '1.5px solid #FF7A00'
          : hovered
            ? '1.5px solid #FDBA74'
            : '1px solid #EFECE8',
        boxShadow: card.isSelected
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
            hovered || card.isSelected
              ? 'inset 0 2px 3px rgba(255, 255, 255, 0.45), 0 0 0 5px rgba(255, 138, 36, 0.18), 0 8px 18px rgba(255, 115, 0, 0.34)'
              : 'inset 0 2px 3px rgba(255, 255, 255, 0.4), 0 0 0 3px rgba(255, 138, 36, 0.1), 0 6px 14px rgba(255, 115, 0, 0.24)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
          transform: hovered || card.isSelected ? 'scale(1.06)' : 'scale(1)',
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

        <Icon
          size={21}
          color="#FFFFFF"
          strokeWidth={2.05}
          style={{
            position: 'relative',
            zIndex: 1,
            filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
          }}
        />
      </div>

      {/* Balanced Clean Typography & Alignment Column */}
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
              color: hovered || card.isSelected ? '#9A3412' : '#475569',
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
              color: card.isSelected
                ? '#FFFFFF'
                : hovered
                  ? '#EA580C'
                  : '#64748B',
              backgroundColor: card.isSelected
                ? '#FF7A00'
                : hovered
                  ? '#FFF7ED'
                  : '#F8FAFC',
              border: card.isSelected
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
            {card.isSelected ? card.activeLabel : card.actionHint}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
          <motion.span
            key={card.value}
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
            {card.value}
          </motion.span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: '700',
              color: card.pillColor || '#15803D',
              backgroundColor: card.pillBg || '#ECFDF5',
              border: `1px solid ${card.pillBorder || '#BBF7D0'}`,
              borderRadius: '9999px',
              padding: '2px 8px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
            }}
          >
            {card.pillText}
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
          {card.subText}
        </div>
      </div>
    </motion.button>
  );
};

const MATRIX_ACTION_META = [
  { key: 'View', hint: 'Read records' },
  { key: 'Create', hint: 'Add new items' },
  { key: 'Edit', hint: 'Modify existing' },
  { key: 'Delete', hint: 'Remove records' },
  { key: 'Export', hint: 'Download data' },
  { key: 'Approve', hint: 'Final sign-off' },
];

const getModuleAccessTier = (perms, moduleId) => {
  const mod = perms?.[moduleId] || {};
  const enabled = PERMISSION_ACTIONS.filter((act) => Boolean(mod[act]));
  const count = enabled.length;

  if (count === PERMISSION_ACTIONS.length) {
    return {
      label: 'Full Access',
      bg: '#ECFDF5',
      color: '#15803D',
      border: '#BBF7D0',
      dot: '#16A34A',
      count,
    };
  }
  if (count === 0) {
    return {
      label: 'No Access',
      bg: '#F8FAFC',
      color: '#64748B',
      border: '#E2E8F0',
      dot: '#CBD5E1',
      count,
    };
  }
  if (count === 1 && mod.View) {
    return {
      label: 'View Only',
      bg: '#EFF6FF',
      color: '#1D4ED8',
      border: '#BFDBFE',
      dot: '#3B82F6',
      count,
    };
  }
  if (count === 2 && mod.View && mod.Export) {
    return {
      label: 'View & Export',
      bg: '#F0F9FF',
      color: '#0369A1',
      border: '#BAE6FD',
      dot: '#0EA5E9',
      count,
    };
  }
  return {
    label: `Manage (${count}/6)`,
    bg: '#FFF7ED',
    color: '#C2410C',
    border: '#FED7AA',
    dot: '#EA580C',
    count,
  };
};

const MatrixCellQuickPopover = ({ target, onClose, onSave }) => {
  const [draftModulePerms, setDraftModulePerms] = useState({});

  useEffect(() => {
    if (!target) return undefined;
    const init = {};
    PERMISSION_ACTIONS.forEach((act) => {
      init[act] = Boolean(target.modulePerms?.[act]);
    });
    setDraftModulePerms(init);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const { role, mod, anchorRect } = target;
  const popWidth = 276;
  const estHeight = 352;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const left = Math.min(Math.max(12, anchorRect.left + anchorRect.width / 2 - popWidth / 2), vw - popWidth - 12);
  const openAbove = anchorRect.bottom + estHeight + 12 > vh && anchorRect.top > estHeight;
  const top = openAbove ? Math.max(12, anchorRect.top - estHeight - 8) : Math.min(vh - estHeight - 12, anchorRect.bottom + 8);
  const activeCount = PERMISSION_ACTIONS.filter((act) => draftModulePerms[act]).length;

  const applyPreset = (preset) => {
    const next = {};
    PERMISSION_ACTIONS.forEach((act) => {
      if (preset === 'full') next[act] = true;
      else if (preset === 'view') next[act] = act === 'View';
      else next[act] = false;
    });
    setDraftModulePerms(next);
  };

  return createPortal(
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: 990 }}
      />
      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Edit ${role.name} ${mod.label} permissions`}
        style={{
          position: 'fixed',
          top: `${top}px`,
          left: `${left}px`,
          width: `${popWidth}px`,
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 20px 44px rgba(15, 23, 42, 0.18), 0 4px 14px rgba(234, 88, 12, 0.08)',
          overflow: 'hidden',
          zIndex: 991,
        }}
      >
        <div
          style={{
            padding: '11px 14px',
            background: 'linear-gradient(135deg, #FFFBF7 0%, #FFF7ED 100%)',
            borderBottom: '1px solid #FED7AA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A', lineHeight: 1.25 }}>
              {role.name}
            </div>
            <div style={{ fontSize: '11px', fontWeight: '600', color: '#C2410C' }}>
              {mod.label} · {activeCount}/6 enabled
            </div>
          </div>
          <button
            type="button"
            aria-label="Close quick editor"
            onClick={onClose}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '7px',
              border: '1px solid #FED7AA',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={13} />
          </button>
        </div>

        <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {MATRIX_ACTION_META.map(({ key: act, hint }) => {
            const on = Boolean(draftModulePerms[act]);
            return (
              <button
                key={act}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setDraftModulePerms((prev) => ({ ...prev, [act]: !prev[act] }))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 9px',
                  borderRadius: '9px',
                  border: on ? '1px solid #BBF7D0' : '1px solid #F1F5F9',
                  backgroundColor: on ? '#F0FDF4' : '#FAFBFD',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.12s ease',
                }}
              >
                <span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>{act}</span>
                  <span style={{ fontSize: '10.5px', color: '#64748B', marginLeft: '6px' }}>{hint}</span>
                </span>
                <span
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: on ? '#16A34A' : '#E2E8F0',
                    color: on ? '#FFFFFF' : '#94A3B8',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {on ? <Check size={11} strokeWidth={3} /> : <Minus size={10} strokeWidth={2.5} />}
                </span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            padding: '7px 12px',
            borderTop: '1px solid #F1F5F9',
            borderBottom: '1px solid #F1F5F9',
            backgroundColor: '#FAFBFD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
          }}
        >
          <span style={{ fontSize: '10.5px', fontWeight: '600', color: '#64748B' }}>Quick Set:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {[
              { id: 'full', label: 'Full' },
              { id: 'view', label: 'View Only' },
              { id: 'clear', label: 'Clear' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '10.5px',
                  fontWeight: '600',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: '9px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '6px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '5px 11px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              fontSize: '11.5px',
              fontWeight: '600',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(role.id, mod.id, draftModulePerms)}
            style={{
              padding: '5px 13px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
              color: '#FFFFFF',
              fontSize: '11.5px',
              fontWeight: '700',
              boxShadow: '0 3px 10px rgba(234, 88, 12, 0.24)',
            }}
          >
            Apply
          </button>
        </div>
      </div>
    </>,
    document.body
  );
};

const CrossRolePermissionMatrix = ({
  roles,
  totalMatrixSlots,
  countGranted,
  onOpenRoleOverview,
  onSaveMatrixUpdates,
  onSaveSingleCell,
}) => {
  const [scopeFilter, setScopeFilter] = useState('All');
  const [expandedModules, setExpandedModules] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [draftsByRoleId, setDraftsByRoleId] = useState({});
  const [quickEditTarget, setQuickEditTarget] = useState(null);

  const getRolePermissions = (role) =>
    isEditing && draftsByRoleId[role.id] ? draftsByRoleId[role.id] : role.permissions;

  const dirtyCellCount = useMemo(() => {
    if (!isEditing) return 0;
    return roles.reduce((sum, role) => {
      const draft = draftsByRoleId[role.id];
      return draft ? sum + countDiffBetweenMatrices(draft, role.permissions) : sum;
    }, 0);
  }, [isEditing, roles, draftsByRoleId]);

  const handleStartEdit = () => {
    setQuickEditTarget(null);
    const nextDrafts = {};
    roles.forEach((role) => {
      nextDrafts[role.id] = clonePermissionMatrix(role.permissions);
    });
    setDraftsByRoleId(nextDrafts);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraftsByRoleId({});
  };

  const handleToggleCell = (roleId, moduleId, action) => {
    if (!isEditing) return;
    setDraftsByRoleId((prev) => {
      const roleBase = prev[roleId] || clonePermissionMatrix(roles.find((r) => r.id === roleId)?.permissions);
      return {
        ...prev,
        [roleId]: {
          ...roleBase,
          [moduleId]: {
            ...roleBase[moduleId],
            [action]: !roleBase[moduleId]?.[action],
          },
        },
      };
    });
  };

  const handleSave = () => {
    onSaveMatrixUpdates(draftsByRoleId, dirtyCellCount);
    setIsEditing(false);
    setDraftsByRoleId({});
  };

  const handleQuickCellClick = (e, role, mod, modulePerms) => {
    if (isEditing) {
      setDraftsByRoleId((prev) => {
        const roleBase = prev[role.id] || clonePermissionMatrix(role.permissions);
        return {
          ...prev,
          [role.id]: {
            ...roleBase,
            [mod.id]: { ...modulePerms },
          },
        };
      });
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setQuickEditTarget({ role, mod, modulePerms, anchorRect: rect });
  };

  const handleQuickApply = (roleId, moduleId, nextModulePerms) => {
    if (isEditing) {
      setDraftsByRoleId((prev) => {
        const roleBase = prev[roleId] || clonePermissionMatrix(roles.find((r) => r.id === roleId)?.permissions);
        return {
          ...prev,
          [roleId]: {
            ...roleBase,
            [moduleId]: nextModulePerms,
          },
        };
      });
    } else {
      onSaveSingleCell(roleId, moduleId, nextModulePerms);
    }
    setQuickEditTarget(null);
  };

  const toggleExpandModule = (moduleId) => {
    if (scopeFilter !== 'All') return;
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const expandedCount = PERMISSION_MODULES.filter((m) => expandedModules[m.id]).length;
  const allExpanded = expandedCount === PERMISSION_MODULES.length;

  const handleToggleAllModules = () => {
    if (allExpanded) {
      setExpandedModules({});
    } else {
      const next = {};
      PERMISSION_MODULES.forEach((m) => {
        next[m.id] = true;
      });
      setExpandedModules(next);
    }
  };

  return (
    <section
      aria-label="Cross-Role Permission Matrix"
      className="kpl-admin-card"
      style={{ padding: 0, border: '1px solid #EFECE8', overflow: 'hidden' }}
    >
      {/* Matrix Header */}
      <div
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          borderBottom: '1px solid #F1F5F9',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFB 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: '#FFF7ED',
              border: '1px solid #FED7AA',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={17} color="#EA580C" />
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0F172A', lineHeight: 1.2 }}>
              Cross-Role Permission Matrix
            </h2>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
              Click any cell badge to edit permissions directly, or choose a specific action below to compare.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {scopeFilter === 'All' && (
            <button
              type="button"
              onClick={handleToggleAllModules}
              className="kpl-admin-um-btn"
              style={{
                height: '32px',
                padding: '0 12px',
                borderRadius: '9999px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '12px',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <ChevronRight
                size={13.5}
                style={{
                  transform: allExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.16s ease',
                }}
              />
              <span>{allExpanded ? 'Collapse Details' : 'Expand All'}</span>
            </button>
          )}

          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="kpl-admin-um-btn"
              style={{
                height: '32px',
                padding: '0 14px',
                borderRadius: '9999px',
                border: '1px solid #FED7AA',
                backgroundColor: '#FFF7ED',
                color: '#C2410C',
                fontSize: '12px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Pencil size={13} color="#EA580C" />
              <span>Edit Matrix</span>
            </button>
          ) : (
            <>
              {dirtyCellCount > 0 && (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FDBA74',
                    color: '#C2410C',
                    fontSize: '11.5px',
                    fontWeight: '700',
                  }}
                >
                  {dirtyCellCount} unsaved edit{dirtyCellCount === 1 ? '' : 's'}
                </span>
              )}
              <button
                type="button"
                onClick={handleCancelEdit}
                style={{
                  height: '32px',
                  padding: '0 12px',
                  borderRadius: '9999px',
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
                onClick={handleSave}
                style={{
                  height: '32px',
                  padding: '0 14px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
                }}
              >
                <Save size={13} />
                <span>Save Matrix Changes</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Action Filter Pills + Plain Legend */}
      <div
        style={{
          padding: '10px 20px',
          backgroundColor: '#FAFBFD',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div role="group" aria-label="Filter matrix by permission scope" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', marginRight: '2px' }}>
            View By:
          </span>
          {['All', ...PERMISSION_ACTIONS].map((opt) => {
            const active = scopeFilter === opt;
            const label = opt === 'All' ? 'Overview' : opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setQuickEditTarget(null);
                  setScopeFilter(opt);
                }}
                style={{
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: active ? '700' : '500',
                  border: active ? '1px solid #FB923C' : '1px solid #E2E8F0',
                  backgroundColor: active ? '#FFF7ED' : '#FFFFFF',
                  color: active ? '#C2410C' : '#475569',
                  boxShadow: active ? '0 1px 4px rgba(234, 88, 12, 0.12)' : 'none',
                  transition: 'all 0.14s ease',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '11px', color: '#64748B' }}>
          {scopeFilter === 'All' ? (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '600', color: '#15803D' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#16A34A' }} />
                Full Access
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '600', color: '#C2410C' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#EA580C' }} />
                Manage
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '600', color: '#1D4ED8' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#3B82F6' }} />
                View Only
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '600', color: '#64748B' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#CBD5E1' }} />
                No Access
              </span>
            </>
          ) : (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#15803D', fontWeight: '600' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16A34A' }} />
                Allowed
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#64748B', fontWeight: '600' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#CBD5E1' }} />
                Restricted
              </span>
            </>
          )}
        </div>
      </div>

      {/* Live Edit Guidance Banner */}
      {isEditing && (
        <div
          style={{
            padding: '8px 20px',
            backgroundColor: '#FFFBEB',
            borderBottom: '1px solid #FDE68A',
            fontSize: '12px',
            color: '#92400E',
          }}
        >
          <strong>Bulk Edit Mode:</strong>{' '}
          {scopeFilter === 'All'
            ? 'Click any role cell pill to edit that module, or expand a module row to toggle actions directly.'
            : `Click any ${scopeFilter} switch below to toggle access across roles, then click Save Matrix Changes.`}
        </div>
      )}

      {/* Main Comparison Table */}
      <div style={{ overflowX: 'auto' }}>
        {roles.length === 0 ? (
          <div style={{ padding: '28px 20px', textAlign: 'center', fontSize: '13px', color: '#64748B' }}>
            No roles match the current search or status filter.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', minWidth: '890px' }}>
            <colgroup>
              <col style={{ width: '21%' }} />
              {roles.map((r) => (
                <col key={`col-${r.id}`} style={{ width: `${79 / Math.max(1, roles.length)}%` }} />
              ))}
            </colgroup>
            <thead>
              <tr style={{ backgroundColor: '#FAFBFD', borderBottom: '1px solid #E2E8F0' }}>
                <th
                  style={{
                    padding: '13px 12px 13px 18px',
                    textAlign: 'left',
                    verticalAlign: 'middle',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#334155',
                  }}
                >
                  {scopeFilter === 'All' ? 'Module' : `${scopeFilter} Access`}
                </th>
                {roles.map((r) => {
                  const perms = getRolePermissions(r);
                  const rGranted = countGranted(perms);
                  const rPct = Math.round((rGranted / totalMatrixSlots) * 100);
                  const t = ROLE_VISUAL_THEMES[r.theme] || ROLE_VISUAL_THEMES.orange;
                  const RoleIcon = ROLE_ICON_MAP[r.iconKey] || ShieldCheck;
                  const isActiveRole = r.status === 'Active';

                  return (
                    <th
                      key={r.id}
                      style={{
                        padding: '11px 6px 12px 6px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenRoleOverview(r.id)}
                        title={`Open ${r.name} in Roles Overview`}
                        style={{
                          display: 'inline-flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          width: '100%',
                          padding: '3px 2px',
                          borderRadius: '8px',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '6px',
                              backgroundColor: t.circleBg,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <RoleIcon size={11.5} color={t.iconColor} />
                          </span>
                          <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#0F172A' }}>{r.name}</span>
                          <span
                            title={r.status}
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: isActiveRole ? '#16A34A' : '#94A3B8',
                              flexShrink: 0,
                            }}
                          />
                        </span>
                        <span
                          style={{
                            width: '92px',
                            height: '3.5px',
                            borderRadius: '9999px',
                            backgroundColor: '#E2E8F0',
                            overflow: 'hidden',
                            display: 'block',
                          }}
                        >
                          <span
                            style={{
                              display: 'block',
                              width: `${rPct}%`,
                              height: '100%',
                              borderRadius: '9999px',
                              backgroundColor: rPct === 100 ? '#16A34A' : t.iconColor,
                              transition: 'width 0.2s ease',
                            }}
                          />
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_MODULES.map((mod) => {
                const ModIcon = mod.icon;
                const isExpanded = scopeFilter === 'All' && Boolean(expandedModules[mod.id]);

                return (
                  <React.Fragment key={mod.id}>
                    <tr
                      style={{
                        borderBottom: isExpanded ? '1px solid #E2E8F0' : '1px solid #F1F5F9',
                        backgroundColor: isExpanded ? '#FFFBF7' : '#FFFFFF',
                      }}
                    >
                      <td style={{ padding: '11px 12px 11px 18px' }}>
                        <button
                          type="button"
                          onClick={() => toggleExpandModule(mod.id)}
                          aria-expanded={scopeFilter === 'All' ? isExpanded : undefined}
                          aria-label={scopeFilter === 'All' ? `${isExpanded ? 'Collapse' : 'Expand'} ${mod.label} actions` : mod.label}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            width: '100%',
                            textAlign: 'left',
                            cursor: scopeFilter === 'All' ? 'pointer' : 'default',
                          }}
                        >
                          {scopeFilter === 'All' && (
                            <ChevronRight
                              size={14}
                              color="#64748B"
                              style={{
                                flexShrink: 0,
                                transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                transition: 'transform 0.16s ease',
                              }}
                            />
                          )}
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
                              flexShrink: 0,
                            }}
                          >
                            <ModIcon size={14} color="#EA580C" />
                          </span>
                          <span style={{ fontSize: '13px', fontWeight: '600', color: '#0F172A' }}>
                            {mod.label}
                          </span>
                        </button>
                      </td>

                      {roles.map((r) => {
                        const cellPad = '10px 6px';
                        const perms = getRolePermissions(r);
                        if (scopeFilter !== 'All') {
                          const granted = Boolean(perms?.[mod.id]?.[scopeFilter]);
                          const savedGranted = Boolean(r.permissions?.[mod.id]?.[scopeFilter]);
                          const isChanged = isEditing && granted !== savedGranted;
                          return (
                            <td key={r.id} style={{ padding: cellPad, textAlign: 'center', verticalAlign: 'middle' }}>
                              <PermissionBadge
                                granted={granted}
                                editable={isEditing}
                                overridden={isChanged}
                                onToggle={() => handleToggleCell(r.id, mod.id, scopeFilter)}
                                label={`${r.name} - ${mod.label} - ${scopeFilter}`}
                              />
                            </td>
                          );
                        }

                        const modPerms = perms?.[mod.id] || {};
                        const tier = getModuleAccessTier(perms, mod.id);
                        const isChangedInModule =
                          isEditing &&
                          PERMISSION_ACTIONS.some(
                            (act) => Boolean(modPerms[act]) !== Boolean(r.permissions?.[mod.id]?.[act])
                          );
                        const enabledList = PERMISSION_ACTIONS.filter((act) => modPerms[act]).join(', ') || 'None';

                        return (
                          <td key={r.id} style={{ padding: cellPad, textAlign: 'center', verticalAlign: 'middle' }}>
                            <button
                              type="button"
                              onClick={(e) => handleQuickCellClick(e, r, mod, modPerms)}
                              title={`${r.name} · ${mod.label}: ${enabledList} (click to edit)`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                width: '112px',
                                maxWidth: '100%',
                                height: '28px',
                                padding: '0 8px',
                                borderRadius: '9999px',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                backgroundColor: tier.bg,
                                color: tier.color,
                                border: isChangedInModule ? '1.5px solid #EA580C' : `1px solid ${tier.border}`,
                                boxShadow: isChangedInModule ? '0 0 0 2px rgba(249, 115, 22, 0.22)' : 'none',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'transform 0.12s ease, box-shadow 0.12s ease',
                              }}
                            >
                              <span
                                style={{
                                  width: '6.5px',
                                  height: '6.5px',
                                  borderRadius: '50%',
                                  backgroundColor: tier.dot,
                                  flexShrink: 0,
                                }}
                              />
                              <span>{tier.label}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>

                    {isExpanded &&
                      PERMISSION_ACTIONS.map((act, actIdx) => (
                        <tr
                          key={`${mod.id}-${act}`}
                          style={{
                            backgroundColor: actIdx % 2 === 0 ? '#FAFBFD' : '#F8FAFC',
                            borderBottom:
                              actIdx === PERMISSION_ACTIONS.length - 1
                                ? '1px solid #E2E8F0'
                                : '1px dashed #EEF2F6',
                          }}
                        >
                          <td
                            style={{
                              padding: '7px 14px 7px 54px',
                              borderLeft: '3px solid #FB923C',
                              fontSize: '12px',
                              fontWeight: '600',
                              color: '#475569',
                            }}
                          >
                            {act}
                          </td>
                          {roles.map((r) => {
                            const perms = getRolePermissions(r);
                            const granted = Boolean(perms?.[mod.id]?.[act]);
                            const savedGranted = Boolean(r.permissions?.[mod.id]?.[act]);
                            const isChanged = isEditing && granted !== savedGranted;

                            return (
                              <td
                                key={r.id}
                                style={{
                                  padding: '6px 6px',
                                  textAlign: 'center',
                                  verticalAlign: 'middle',
                                }}
                              >
                                <PermissionBadge
                                  granted={granted}
                                  editable={isEditing}
                                  overridden={isChanged}
                                  onToggle={() => handleToggleCell(r.id, mod.id, act)}
                                  label={`${r.name} - ${mod.label} - ${act}`}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ backgroundColor: '#FAFBFD', borderTop: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 12px 12px 18px', fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
                  Total Coverage Summary
                </td>
                {roles.map((r) => {
                  const perms = getRolePermissions(r);
                  const rGranted = countGranted(perms);
                  const rPct = Math.round((rGranted / totalMatrixSlots) * 100);
                  return (
                    <td
                      key={r.id}
                      style={{
                        padding: '11px 6px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenRoleOverview(r.id)}
                        style={{
                          width: '112px',
                          maxWidth: '100%',
                          height: '28px',
                          padding: '0 8px',
                          borderRadius: '9999px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: rPct === 100 ? '#15803D' : '#334155',
                          fontSize: '11px',
                          fontWeight: '700',
                          fontVariantNumeric: 'tabular-nums',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span>
                          {rGranted}/{totalMatrixSlots} ({rPct}%)
                        </span>
                        <ArrowUpRight size={11} color="#EA580C" />
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      <MatrixCellQuickPopover
        target={quickEditTarget}
        onClose={() => setQuickEditTarget(null)}
        onSave={handleQuickApply}
      />
    </section>
  );
};

export const AdminRolesPermissionsView = ({
  users = [],
  liveTotalUsers = 248,
  sessionCacheRef,
  onInspectRoleUsers,
}) => {
  const cached = sessionCacheRef?.current;
  const [roles, setRoles] = useState(cached?.roles || INITIAL_ROLES_SEED);
  const [selectedRoleId, setSelectedRoleId] = useState(cached?.selectedRoleId || INITIAL_ROLES_SEED[0].id);
  const [userOverrides, setUserOverrides] = useState(cached?.userOverrides || {});
  const [inspectingUsersOpen, setInspectingUsersOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [activeSubTabView, setActiveSubTabView] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilterStrip, setShowFilterStrip] = useState(false);
  const [isEditingPermissions, setIsEditingPermissions] = useState(false);
  const [draftRole, setDraftRole] = useState(null);
  const [draftUserPerms, setDraftUserPerms] = useState(null);
  const [roleChangesCount, setRoleChangesCount] = useState(cached?.roleChangesCount ?? 12);
  const [assignedPermissionsMetric, setAssignedPermissionsMetric] = useState(
    cached?.assignedPermissionsMetric ?? 42
  );
  const [roleActivities, setRoleActivities] = useState(
    cached?.roleActivities || INITIAL_ROLE_ACTIVITY
  );
  const [activityCategory, setActivityCategory] = useState('All');
  const [expandedActivityId, setExpandedActivityId] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [duplicateTemplateId, setDuplicateTemplateId] = useState(null);
  const [rolePendingDelete, setRolePendingDelete] = useState(null);
  const [exportModalReport, setExportModalReport] = useState(null);
  const [openRoleMenuId, setOpenRoleMenuId] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null);
  const bannerTimerRef = useRef(null);

  useEffect(() => {
    if (sessionCacheRef) {
      sessionCacheRef.current = {
        roles,
        selectedRoleId,
        userOverrides,
        roleChangesCount,
        assignedPermissionsMetric,
        roleActivities,
      };
    }
  }, [
    sessionCacheRef,
    roles,
    selectedRoleId,
    userOverrides,
    roleChangesCount,
    assignedPermissionsMetric,
    roleActivities,
  ]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-kpl-role-menu]')) {
        setOpenRoleMenuId(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpenRoleMenuId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const showToast = (msg) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setStatusBanner(msg);
    bannerTimerRef.current = setTimeout(() => setStatusBanner(null), 3200);
  };

  const filteredRoles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roles.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.tagline.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [roles, searchQuery, statusFilter]);

  const activeRole = useMemo(() => {
    const base =
      roles.find((r) => r.id === selectedRoleId) ||
      filteredRoles[0] ||
      roles[0];
    return base;
  }, [roles, selectedRoleId, filteredRoles]);

  const currentRoleView = isEditingPermissions && draftRole ? draftRole : activeRole;

  const roleMembers = useMemo(
    () => users.filter((u) => u.role === activeRole?.name),
    [users, activeRole]
  );

  const filteredRoleMembers = useMemo(() => {
    const q = memberSearchQuery.trim().toLowerCase();
    if (!q) return roleMembers;
    return roleMembers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q)
    );
  }, [roleMembers, memberSearchQuery]);

  const selectedMember = useMemo(
    () => roleMembers.find((u) => u.id === selectedMemberId) || null,
    [roleMembers, selectedMemberId]
  );

  const getEffectiveMemberPermissions = (userObj, roleObj = activeRole) => {
    const override = userObj ? userOverrides[userObj.id] : null;
    if (override && override.roleId === roleObj?.id) {
      return override.permissions;
    }
    return roleObj?.permissions || {};
  };

  const isUserScope = Boolean(selectedMember);

  const displayedMatrix = useMemo(() => {
    if (selectedMember) {
      if (isEditingPermissions && draftUserPerms) return draftUserPerms;
      return getEffectiveMemberPermissions(selectedMember, activeRole);
    }
    return currentRoleView?.permissions || {};
  }, [selectedMember, isEditingPermissions, draftUserPerms, userOverrides, activeRole, currentRoleView]);

  const memberOverrideDiffCount = useMemo(() => {
    if (!selectedMember) return 0;
    return countDiffBetweenMatrices(displayedMatrix, activeRole?.permissions);
  }, [selectedMember, displayedMatrix, activeRole]);

  const overriddenInRoleCount = useMemo(
    () =>
      roleMembers.filter(
        (u) =>
          userOverrides[u.id]?.roleId === activeRole?.id &&
          countDiffBetweenMatrices(userOverrides[u.id].permissions, activeRole?.permissions) > 0
      ).length,
    [roleMembers, userOverrides, activeRole]
  );

  const hasUnsavedChanges = useMemo(() => {
    if (!isEditingPermissions) return false;
    if (selectedMember && draftUserPerms) {
      const savedPerms = getEffectiveMemberPermissions(selectedMember, activeRole);
      return countDiffBetweenMatrices(draftUserPerms, savedPerms) > 0;
    }
    if (!draftRole || !activeRole) return false;
    if (
      draftRole.description !== activeRole.description ||
      draftRole.status !== activeRole.status ||
      draftRole.detailTagline !== activeRole.detailTagline
    ) {
      return true;
    }
    return countDiffBetweenMatrices(draftRole.permissions, activeRole.permissions) > 0;
  }, [isEditingPermissions, selectedMember, draftUserPerms, userOverrides, draftRole, activeRole]);

  const cloneRoleDraft = (role) => ({
    ...role,
    permissions: clonePermissionMatrix(role.permissions),
  });

  const handleSelectRole = (role) => {
    setSelectedRoleId(role.id);
    setSelectedMemberId(null);
    setMemberSearchQuery('');
    setIsEditingPermissions(false);
    setDraftRole(null);
    setDraftUserPerms(null);
    setOpenRoleMenuId(null);
  };

  const handleSelectMember = (member) => {
    if (selectedMemberId === member.id) {
      setSelectedMemberId(null);
      setIsEditingPermissions(false);
      setDraftUserPerms(null);
      return;
    }
    setSelectedMemberId(member.id);
    setIsEditingPermissions(false);
    setDraftRole(null);
    setDraftUserPerms(null);
  };

  const handleOpenInspectUsers = (role = activeRole) => {
    if (role && role.id !== selectedRoleId) {
      setSelectedRoleId(role.id);
    }
    setSelectedMemberId(null);
    setMemberSearchQuery('');
    setInspectingUsersOpen(true);
    setIsEditingPermissions(false);
    setDraftRole(null);
    setDraftUserPerms(null);
    setOpenRoleMenuId(null);
  };

  const handleQuickEditRole = (role) => {
    setSelectedRoleId(role.id);
    setSelectedMemberId(null);
    setDraftUserPerms(null);
    setDraftRole(cloneRoleDraft(role));
    setIsEditingPermissions(true);
    setOpenRoleMenuId(null);
  };

  const handleQuickToggleRoleStatus = (role) => {
    const nextStatus = role.status === 'Active' ? 'Inactive' : 'Active';
    setRoles((prev) =>
      prev.map((r) => (r.id === role.id ? { ...r, status: nextStatus } : r))
    );
    if (draftRole?.id === role.id) {
      setDraftRole((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
    setRoleChangesCount((c) => c + 1);
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `${role.name} marked ${nextStatus}`,
        roleName: role.name,
        actor: 'Admin User',
        detail:
          nextStatus === 'Active'
            ? 'Role enabled for portal user assignments'
            : 'Role placed on inactive standby',
        timestamp: '28 Apr 2025, 02:40 PM',
        badge: nextStatus,
        tone: nextStatus === 'Active' ? 'green' : 'slate',
      },
      ...prev,
    ]);
    setOpenRoleMenuId(null);
    showToast(`${role.name} marked ${nextStatus}`);
  };

  const handleToggleEditPermissions = () => {
    if (isEditingPermissions) {
      setIsEditingPermissions(false);
      setDraftRole(null);
      setDraftUserPerms(null);
    } else if (selectedMember) {
      setDraftRole(null);
      setDraftUserPerms(clonePermissionMatrix(getEffectiveMemberPermissions(selectedMember, activeRole)));
      setIsEditingPermissions(true);
    } else {
      setDraftUserPerms(null);
      setDraftRole(cloneRoleDraft(activeRole));
      setIsEditingPermissions(true);
    }
  };

  const handleToggleCellPermission = (moduleId, action) => {
    if (!isEditingPermissions) return;
    if (selectedMember && draftUserPerms) {
      setDraftUserPerms((prev) => ({
        ...prev,
        [moduleId]: {
          ...prev[moduleId],
          [action]: !prev[moduleId]?.[action],
        },
      }));
    } else if (draftRole) {
      setDraftRole((prev) => ({
        ...prev,
        permissions: {
          ...prev.permissions,
          [moduleId]: {
            ...prev.permissions[moduleId],
            [action]: !prev.permissions[moduleId]?.[action],
          },
        },
      }));
    }
  };

  const countGranted = (matrixOrRole) => {
    const matrix = matrixOrRole?.permissions ? matrixOrRole.permissions : matrixOrRole;
    let total = 0;
    PERMISSION_MODULES.forEach((mod) => {
      PERMISSION_ACTIONS.forEach((act) => {
        if (matrix?.[mod.id]?.[act]) total += 1;
      });
    });
    return total;
  };

  const handleResetMemberToDefault = () => {
    if (!selectedMember) return;
    setUserOverrides((prev) => {
      const next = { ...prev };
      delete next[selectedMember.id];
      return next;
    });
    setDraftUserPerms(null);
    setIsEditingPermissions(false);
    setRoleChangesCount((c) => c + 1);
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `${selectedMember.name} reset to ${activeRole.name} policy`,
        roleName: activeRole.name,
        actor: 'Admin User',
        detail: `Restored inherited ${countGranted(activeRole)}/48 role permissions`,
        timestamp: '28 Apr 2025, 02:44 PM',
        badge: 'Inherited',
        tone: 'green',
      },
      ...prev,
    ]);
    showToast(`${selectedMember.name} now inherits ${activeRole.name} default permissions`);
  };

  const handleSaveChanges = () => {
    if (selectedMember) {
      if (!isEditingPermissions || !draftUserPerms) {
        showToast(`No unsaved changes for ${selectedMember.name}`);
        return;
      }
      const nextCount = countGranted(draftUserPerms);
      const diffFromRole = countDiffBetweenMatrices(draftUserPerms, activeRole.permissions);

      setUserOverrides((prev) => {
        const next = { ...prev };
        if (diffFromRole === 0) {
          delete next[selectedMember.id];
        } else {
          next[selectedMember.id] = {
            roleId: activeRole.id,
            permissions: clonePermissionMatrix(draftUserPerms),
          };
        }
        return next;
      });

      setRoleChangesCount((c) => c + 1);
      setRoleActivities((prev) => [
        {
          id: `ract-${Date.now()}`,
          title:
            diffFromRole === 0
              ? `${selectedMember.name} aligned with ${activeRole.name} defaults`
              : `Custom permissions saved for ${selectedMember.name}`,
          roleName: activeRole.name,
          actor: 'Admin User',
          detail:
            diffFromRole === 0
              ? `All ${nextCount} actions match ${activeRole.name} policy`
              : `${nextCount}/48 actions active (${diffFromRole} custom override${diffFromRole === 1 ? '' : 's'})`,
          timestamp: '28 Apr 2025, 02:42 PM',
          badge: diffFromRole === 0 ? 'Inherited' : 'Override',
          tone: diffFromRole === 0 ? 'green' : 'orange',
        },
        ...prev,
      ]);
      setIsEditingPermissions(false);
      setDraftUserPerms(null);
      showToast(
        diffFromRole === 0
          ? `${selectedMember.name} synced to ${activeRole.name} defaults`
          : `Saved custom permissions for ${selectedMember.name}`
      );
      return;
    }

    if (!isEditingPermissions || !draftRole) {
      showToast(`All permissions for ${activeRole.name} are up to date`);
      return;
    }
    const prevCount = countGranted(activeRole);
    const nextCount = countGranted(draftRole);
    const diff = nextCount - prevCount;
    const inheritedUsersCount = Math.max(0, roleMembers.length - overriddenInRoleCount);

    setRoles((prev) => prev.map((r) => (r.id === draftRole.id ? draftRole : r)));
    setRoleChangesCount((c) => c + 1);
    if (diff !== 0) {
      setAssignedPermissionsMetric((v) => Math.max(0, Math.min(48, v + diff)));
    }
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `${draftRole.name} policy saved`,
        roleName: draftRole.name,
        actor: 'Admin User',
        detail: `${nextCount} of 48 actions enabled · Reflected across ${inheritedUsersCount} inherited user${inheritedUsersCount === 1 ? '' : 's'}`,
        timestamp: '28 Apr 2025, 02:36 PM',
        badge: 'Saved',
        tone: 'green',
      },
      ...prev,
    ]);
    setIsEditingPermissions(false);
    setDraftRole(null);
    showToast(
      `Saved ${draftRole.name} permissions${inheritedUsersCount > 0 ? ` (reflected to ${inheritedUsersCount} users)` : ''}`
    );
  };

  const handleSaveMatrixUpdates = (updatedPermsByRoleId, changedCellCount) => {
    if (!changedCellCount) {
      showToast('All cross-role matrix permissions are already up to date');
      return;
    }
    const touchedRoleNames = [];
    let selectedRoleDelta = 0;
    setRoles((prev) =>
      prev.map((role) => {
        const nextPerms = updatedPermsByRoleId?.[role.id];
        if (!nextPerms) return role;
        const diff = countDiffBetweenMatrices(nextPerms, role.permissions);
        if (diff === 0) return role;
        touchedRoleNames.push(role.name);
        if (role.id === activeRole?.id) {
          selectedRoleDelta = countGranted(nextPerms) - countGranted(role.permissions);
        }
        return { ...role, permissions: clonePermissionMatrix(nextPerms) };
      })
    );
    if (touchedRoleNames.length > 0) {
      setRoleChangesCount((c) => c + touchedRoleNames.length);
      if (selectedRoleDelta !== 0) {
        setAssignedPermissionsMetric((v) => Math.max(0, Math.min(48, v + selectedRoleDelta)));
      }
      setRoleActivities((prev) => [
        {
          id: `ract-${Date.now()}`,
          title: `Cross-role matrix updated (${touchedRoleNames.length} role${touchedRoleNames.length === 1 ? '' : 's'})`,
          roleName: touchedRoleNames[0],
          actor: 'Admin User',
          detail: `${changedCellCount} permission switch${changedCellCount === 1 ? '' : 'es'} saved across ${touchedRoleNames.join(', ')}`,
          timestamp: '28 Apr 2025, 02:48 PM',
          badge: 'Matrix',
          tone: 'orange',
        },
        ...prev,
      ]);
      showToast(`Saved ${changedCellCount} matrix update${changedCellCount === 1 ? '' : 's'} across ${touchedRoleNames.join(', ')}`);
    }
  };

  const handleSaveSingleMatrixCell = (roleId, moduleId, nextModulePerms) => {
    const targetRole = roles.find((r) => r.id === roleId);
    const modLabel = PERMISSION_MODULES.find((m) => m.id === moduleId)?.label || moduleId;
    if (!targetRole) return;
    const prevMod = targetRole.permissions?.[moduleId] || {};
    const changed = PERMISSION_ACTIONS.some((act) => Boolean(prevMod[act]) !== Boolean(nextModulePerms[act]));
    if (!changed) return;

    const nextPerms = {
      ...clonePermissionMatrix(targetRole.permissions),
      [moduleId]: { ...nextModulePerms },
    };
    const delta = countGranted(nextPerms) - countGranted(targetRole.permissions);

    setRoles((prev) => prev.map((r) => (r.id === roleId ? { ...r, permissions: nextPerms } : r)));
    setRoleChangesCount((c) => c + 1);
    if (roleId === activeRole?.id && delta !== 0) {
      setAssignedPermissionsMetric((v) => Math.max(0, Math.min(48, v + delta)));
    }
    const enabledNames = PERMISSION_ACTIONS.filter((act) => nextModulePerms[act]).join(', ') || 'No access';
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `Updated ${targetRole.name} · ${modLabel}`,
        roleName: targetRole.name,
        actor: 'Admin User',
        detail: `Set permissions to: ${enabledNames}`,
        timestamp: '28 Apr 2025, 02:50 PM',
        badge: 'Matrix',
        tone: 'orange',
      },
      ...prev,
    ]);
    showToast(`Updated ${targetRole.name} · ${modLabel} (${enabledNames})`);
  };

  const handleCreateRole = (newRole) => {
    setRoles((prev) => [...prev, newRole]);
    setSelectedRoleId(newRole.id);
    setCreateModalOpen(false);
    setActiveSubTabView('overview');
    setRoleChangesCount((c) => c + 1);
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `New role "${newRole.name}" created`,
        roleName: newRole.name,
        actor: 'Admin User',
        detail: `${countGranted(newRole)} of 48 permissions configured`,
        timestamp: '28 Apr 2025, 02:38 PM',
        badge: 'Created',
        tone: 'orange',
      },
      ...prev,
    ]);
    showToast(`Created role "${newRole.name}"`);
  };

  const handleRequestDeleteRole = (role) => {
    if (!isCustomCreatedRole(role)) return;
    setOpenRoleMenuId(null);
    setRolePendingDelete(role);
  };

  const handleConfirmDeleteRole = (roleToDelete) => {
    if (!isCustomCreatedRole(roleToDelete)) {
      setRolePendingDelete(null);
      return;
    }
    const deletedIndex = roles.findIndex((r) => r.id === roleToDelete.id);
    const nextRoles = roles.filter((r) => r.id !== roleToDelete.id);
    const fallbackRole =
      nextRoles[Math.max(0, deletedIndex - 1)] || nextRoles[0] || null;
    const deletedGranted = countGranted(roleToDelete);

    setRoles(nextRoles);
    if (selectedRoleId === roleToDelete.id && fallbackRole) {
      setSelectedRoleId(fallbackRole.id);
    }
    if (
      selectedRoleId === roleToDelete.id ||
      draftRole?.id === roleToDelete.id
    ) {
      setIsEditingPermissions(false);
      setDraftRole(null);
      setDraftUserPerms(null);
      setSelectedMemberId(null);
      setInspectingUsersOpen(false);
    }
    if (duplicateTemplateId === roleToDelete.id) {
      setDuplicateTemplateId(null);
    }
    if (exportModalReport?.roleName === roleToDelete.name) {
      setExportModalReport(null);
    }
    setUserOverrides((prev) => {
      let changed = false;
      const next = {};
      Object.keys(prev).forEach((uid) => {
        if (prev[uid]?.roleId === roleToDelete.id) {
          changed = true;
        } else {
          next[uid] = prev[uid];
        }
      });
      return changed ? next : prev;
    });
    setOpenRoleMenuId(null);
    setRolePendingDelete(null);
    setRoleChangesCount((c) => c + 1);
    setRoleActivities((prev) => [
      {
        id: `ract-${Date.now()}`,
        title: `Custom role "${roleToDelete.name}" deleted`,
        roleName: roleToDelete.name,
        actor: 'Admin User',
        detail: `Removed custom role profile (${deletedGranted} of 48 permissions)`,
        timestamp: '28 Apr 2025, 02:52 PM',
        badge: 'Deleted',
        tone: 'red',
      },
      ...prev,
    ]);
    showToast(`Deleted role "${roleToDelete.name}"`);
  };

  const activeRolesCount = useMemo(
    () => roles.filter((r) => r.status === 'Active').length,
    [roles]
  );

  const selectedTheme = ROLE_VISUAL_THEMES[currentRoleView?.theme] || ROLE_VISUAL_THEMES.orange;
  const SelectedIcon = ROLE_ICON_MAP[currentRoleView?.iconKey] || ShieldCheck;
  const isActiveRoleCustom = isCustomCreatedRole(activeRole);

  const assignedOverflow = Math.max(0, (currentRoleView?.assignedTotal ?? 16) - 4);
  const totalMatrixSlots = PERMISSION_MODULES.length * PERMISSION_ACTIONS.length;
  const grantedMatrixCount = countGranted(displayedMatrix);
  const coveragePct = Math.round((grantedMatrixCount / totalMatrixSlots) * 100);
  const coverageTier =
    coveragePct === 100
      ? 'Full Governance'
      : coveragePct >= 60
        ? 'Operations Scope'
        : coveragePct >= 30
          ? 'Task Execution'
          : 'Restricted Access';

  const handleToggleColumnScope = (action) => {
    if (!isEditingPermissions) return;
    if (selectedMember && draftUserPerms) {
      const allEnabled = PERMISSION_MODULES.every((m) => draftUserPerms?.[m.id]?.[action]);
      setDraftUserPerms((prev) => {
        const nextPerms = { ...prev };
        PERMISSION_MODULES.forEach((m) => {
          nextPerms[m.id] = { ...nextPerms[m.id], [action]: !allEnabled };
        });
        return nextPerms;
      });
    } else if (draftRole) {
      const allEnabled = PERMISSION_MODULES.every((m) => draftRole.permissions?.[m.id]?.[action]);
      setDraftRole((prev) => {
        const nextPerms = { ...prev.permissions };
        PERMISSION_MODULES.forEach((m) => {
          nextPerms[m.id] = { ...nextPerms[m.id], [action]: !allEnabled };
        });
        return { ...prev, permissions: nextPerms };
      });
    }
  };

  const handleApplyPermissionPreset = (preset) => {
    if (!isEditingPermissions) return;
    const nextPerms = {};
    PERMISSION_MODULES.forEach((m) => {
      nextPerms[m.id] = {};
      PERMISSION_ACTIONS.forEach((act) => {
        if (preset === 'full') {
          nextPerms[m.id][act] = true;
        } else if (preset === 'readonly') {
          nextPerms[m.id][act] = act === 'View' || (act === 'Export' && m.id !== 'users' && m.id !== 'settings');
        } else {
          const opsCore = ['shipments', 'customers', 'partners', 'documents'];
          nextPerms[m.id][act] =
            act === 'View' || (opsCore.includes(m.id) && (act === 'Create' || act === 'Edit' || act === 'Export'));
        }
      });
    });
    if (selectedMember && draftUserPerms) {
      setDraftUserPerms(nextPerms);
    } else if (draftRole) {
      setDraftRole((prev) => ({ ...prev, permissions: nextPerms }));
    }
  };

  const filteredRoleActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roleActivities.filter((item) => {
      if (activityCategory !== 'All' && getRoleActivityCategory(item) !== activityCategory) {
        return false;
      }
      if (statusFilter !== 'All') {
        const matchedRole = roles.find((r) => r.name === item.roleName);
        if (matchedRole && matchedRole.status !== statusFilter) return false;
        if (!matchedRole && statusFilter === 'Active') return false;
      }
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.roleName || '').toLowerCase().includes(q) ||
        (item.detail || '').toLowerCase().includes(q) ||
        (item.actor || '').toLowerCase().includes(q) ||
        (item.badge || '').toLowerCase().includes(q)
      );
    });
  }, [roleActivities, activityCategory, statusFilter, searchQuery, roles]);

  const handleExportRoleActivityCsv = () => {
    const header = 'Event,Role,Category,Actor,Badge,Details,Timestamp\n';
    const body = filteredRoleActivities
      .map((item) =>
        `"${item.title.replace(/"/g, '""')}","${item.roleName}","${getRoleActivityCategory(item)}","${item.actor}","${item.badge}","${item.detail.replace(/"/g, '""')}","${item.timestamp}"`
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kpl-role-permission-activity.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredRoleActivities.length} role activity event${filteredRoleActivities.length === 1 ? '' : 's'}`);
  };

  const handleOpenPolicyDocument = (targetRole = currentRoleView) => {
    const subjectRole = targetRole || currentRoleView;
    const report = buildRolePolicyReportData({
      roleObj: subjectRole,
      users,
      userOverrides,
      roleActivities,
    });
    setExportModalReport(report);
  };

  const handleDownloadPolicyExcel = (targetOrReport = currentRoleView) => {
    const report = targetOrReport?.matrixRows
      ? targetOrReport
      : buildRolePolicyReportData({
          roleObj: targetOrReport || currentRoleView,
          users,
          userOverrides,
          roleActivities,
        });
    const workbookBytes = buildRolePolicyWorkbookBytes(report);
    const slug = (report.roleName || 'role').toLowerCase().replace(/\s+/g, '-');
    triggerExcelWorkbookDownload(`${slug}-policy-report.xlsx`, workbookBytes);
    setExportModalReport(null);
    showToast(`Exported ${report.roleName} Excel policy workbook (${report.directoryUsersCount} users listed)`);
  };

  const handlePrintPolicyReport = (report) => {
    const html = buildPrintablePolicyHtml(report);
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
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
      }, 150);
      showToast(`Prepared printable ${report.roleName} policy document`);
    } else {
      document.body.removeChild(frame);
    }
  };

  return (
    <motion.div
      key="roles-permissions-view"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}
    >
      <style>{`
        .kpl-rp-roles-strip {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
        }
        .kpl-rp-bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 2.02fr) minmax(305px, 1fr);
          gap: 16px;
          align-items: stretch;
        }
        .kpl-rp-role-shell {
          position: relative;
          border-radius: 15px;
          transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.2s ease, background 0.18s ease;
        }
        .kpl-rp-role-shell:hover {
          transform: translateY(-2px);
          border-color: #FDBA74 !important;
          box-shadow: 0 12px 24px rgba(234, 88, 12, 0.10) !important;
        }
        .kpl-rp-role-card {
          background: transparent;
          width: 100%;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          outline: none;
        }
        .kpl-rp-role-dots {
          width: 22px;
          height: 22px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #64748B;
          transition: background-color 0.14s ease, color 0.14s ease;
        }
        .kpl-rp-role-dots:hover {
          background-color: #FFF7ED;
          color: #EA580C;
        }
        .kpl-rp-delete-menuitem:hover {
          background-color: #FEF2F2 !important;
          color: #B91C1C !important;
        }
        .kpl-rp-delete-btn {
          transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
        }
        .kpl-rp-delete-btn:hover {
          background-color: #FEE2E2 !important;
          border-color: #FCA5A5 !important;
          color: #B91C1C !important;
        }
        .kpl-rp-perm-toggle:hover {
          transform: scale(1.16);
        }
        .kpl-rp-avatar {
          transition: transform 0.16s ease, box-shadow 0.16s ease;
          position: relative;
        }
        .kpl-rp-avatar:hover {
          transform: translateY(-2px);
          z-index: 4;
          box-shadow: 0 4px 10px rgba(234, 88, 12, 0.22) !important;
        }
        .kpl-rp-tab-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 4px;
          font-size: 13px;
          transition: color 0.15s ease;
          white-space: nowrap;
        }
        .kpl-rp-tab-btn:hover {
          color: #EA580C !important;
        }
        .kpl-rp-activity-card {
          transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.18s ease, background-color 0.16s ease;
        }
        .kpl-rp-activity-card:hover {
          transform: translateX(2px);
          border-color: #FED7AA !important;
          box-shadow: 0 8px 18px rgba(234, 88, 12, 0.08) !important;
        }
        @media (max-width: 1260px) {
          .kpl-rp-roles-strip {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @media (max-width: 1120px) {
          .kpl-rp-bottom-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 680px) {
          .kpl-rp-roles-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>

      {/* Row 1: Roles & Permissions Hero Header Banner */}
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
            maskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.88) 7%, #000000 18%)',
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
            flexWrap: 'wrap',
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
                Roles & Permissions
              </h1>
              <p
                style={{
                  fontSize: '13.5px',
                  fontWeight: '400',
                  color: '#475569',
                  margin: '5px 0 0 0',
                }}
              >
                Manage roles, assign permissions and control access across the application.
              </p>
            </div>
          </div>

          {statusBanner && (
            <span
              role="status"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 13px',
                borderRadius: '9999px',
                backgroundColor: '#ECFDF5',
                border: '1px solid #BBF7D0',
                color: '#15803D',
                fontSize: '12px',
                fontWeight: '700',
                boxShadow: '0 4px 12px rgba(22, 163, 74, 0.14)',
              }}
            >
              <CheckCircle2 size={14} color="#16A34A" />
              <span>{statusBanner}</span>
            </span>
          )}
        </div>
      </section>

      {/* Row 2: 4 Clean Interactive KPI Summary Cards */}
      <section aria-label="Roles & Permissions Metrics" className="kpl-admin-kpi-grid">
        {[
          {
            id: 'rp-total-roles',
            title: 'Total Roles',
            value: roles.length,
            pillText: `Active: ${activeRolesCount}`,
            subText: `${activeRolesCount} active · ${roles.length - activeRolesCount} inactive`,
            icon: Users,
            isSelected: activeSubTabView === 'overview' && statusFilter === 'Active',
            actionHint: 'Active Only',
            activeLabel: 'Active Only',
            onSelect: () => {
              setActiveSubTabView('overview');
              setStatusFilter((prev) => {
                const next = prev === 'Active' ? 'All' : 'Active';
                showToast(next === 'Active' ? 'Showing active roles only' : 'Showing all roles');
                return next;
              });
            },
          },
          {
            id: 'rp-total-perms',
            title: 'Total Permissions',
            value: PERMISSION_MODULES.length * PERMISSION_ACTIONS.length,
            pillText: `Assigned: ${assignedPermissionsMetric}`,
            subText: `Across ${PERMISSION_MODULES.length} modules · ${PERMISSION_ACTIONS.length} scopes`,
            icon: ShieldCheck,
            isSelected: activeSubTabView === 'matrix',
            actionHint: 'Matrix',
            activeLabel: 'Matrix Open',
            onSelect: () =>
              setActiveSubTabView((prev) => (prev === 'matrix' ? 'overview' : 'matrix')),
          },
          {
            id: 'rp-total-users',
            title: 'Total Users',
            value: liveTotalUsers,
            pillText: '↑ 12.5%',
            subText: 'Users with assigned roles',
            icon: Users,
            isSelected: false,
            actionHint: 'Inspect',
            activeLabel: 'Viewing',
            onSelect: () => {
              setActiveSubTabView('overview');
              const currentIdx = roles.findIndex((r) => r.id === selectedRoleId);
              const nextRole = roles[(currentIdx + 1) % roles.length] || roles[0];
              handleSelectRole(nextRole);
              showToast(`${nextRole.name}: ${nextRole.assignedTotal} assigned users`);
            },
          },
          {
            id: 'rp-role-changes',
            title: 'Role Changes',
            value: roleChangesCount,
            pillText: '↑ 20%',
            subText: 'Policy updates in last 30d',
            icon: BarChart2,
            isSelected: activeSubTabView === 'activity',
            actionHint: 'Activity',
            activeLabel: 'Log Open',
            onSelect: () =>
              setActiveSubTabView((prev) => (prev === 'activity' ? 'overview' : 'activity')),
          },
        ].map((card) => (
          <RolesPermissionKpiCard
            key={card.id}
            card={card}
            onSelect={(c) => c.onSelect()}
          />
        ))}
      </section>

      {/* Row 3: Tabs + Search + Filter + Create Role Toolbar */}
      <section
        className="kpl-admin-card"
        style={{
          padding: '4px 16px',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #EFECE8',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div role="tablist" aria-label="Roles & Permissions sections" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {[
              { id: 'overview', label: 'Roles Overview', icon: LayoutGrid },
              { id: 'matrix', label: 'Permission Matrix', icon: ShieldCheck },
              { id: 'activity', label: 'Role Activity', icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeSubTabView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSubTabView(tab.id)}
                  className="kpl-rp-tab-btn"
                  style={{
                    fontWeight: isSelected ? '700' : '500',
                    color: isSelected ? '#EA580C' : '#475569',
                  }}
                >
                  <Icon size={15} color={isSelected ? '#EA580C' : '#64748B'} strokeWidth={2.1} />
                  <span>{tab.label}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: '-4px',
                        height: '2.5px',
                        borderRadius: '9999px',
                        backgroundColor: '#EA580C',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '6px 0' }}>
            <div style={{ position: 'relative', width: '195px' }}>
              <Search
                size={14}
                color="#94A3B8"
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeSubTabView === 'activity' ? 'Search activity...' : 'Search roles...'}
                aria-label={activeSubTabView === 'activity' ? 'Search role activity' : 'Search roles'}
                style={{
                  width: '100%',
                  height: '34px',
                  borderRadius: '9999px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FAFBFD',
                  padding: '0 26px 0 32px',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  outline: 'none',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear role search"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '7px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748B',
                    display: 'inline-flex',
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilterStrip((prev) => !prev)}
              aria-expanded={showFilterStrip}
              className="kpl-admin-um-btn"
              style={{
                height: '34px',
                padding: '0 13px',
                borderRadius: '9999px',
                border:
                  showFilterStrip || statusFilter !== 'All'
                    ? '1px solid #FDBA74'
                    : '1px solid #E2E8F0',
                backgroundColor:
                  showFilterStrip || statusFilter !== 'All' ? '#FFF7ED' : '#FFFFFF',
                color: showFilterStrip || statusFilter !== 'All' ? '#C2410C' : '#334155',
                fontSize: '12.5px',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Filter size={13.5} color={showFilterStrip || statusFilter !== 'All' ? '#EA580C' : '#64748B'} />
              <span>Filter</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDuplicateTemplateId(null);
                setCreateModalOpen(true);
              }}
              style={{
                height: '34px',
                padding: '0 15px',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Create Role</span>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showFilterStrip && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{ overflow: 'hidden' }}
            >
              <div
                style={{
                  borderTop: '1px solid #F1F5F9',
                  padding: '8px 0 6px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B' }}>
                  Role Status:
                </span>
                {['All', 'Active', 'Inactive'].map((opt) => {
                  const picked = statusFilter === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatusFilter(opt)}
                      style={{
                        padding: '3px 11px',
                        borderRadius: '9999px',
                        fontSize: '11.5px',
                        fontWeight: picked ? '700' : '500',
                        border: picked ? '1px solid #FB923C' : '1px solid #E2E8F0',
                        backgroundColor: picked ? '#FFF7ED' : '#F8FAFC',
                        color: picked ? '#C2410C' : '#475569',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {activeSubTabView === 'overview' && (
        <>
          {/* Row 4: 6 Interactive Horizontal Role Selector Cards */}
          <section aria-label="Role Profiles" className="kpl-rp-roles-strip">
            {filteredRoles.length === 0 ? (
              <div
                className="kpl-admin-card"
                style={{
                  gridColumn: '1 / -1',
                  padding: '22px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: '#64748B',
                }}
              >
                No roles match "{searchQuery}".{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                  }}
                  style={{ color: '#EA580C', fontWeight: '700', marginLeft: '4px' }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredRoles.map((role) => {
                const roleSnapshot =
                  isEditingPermissions && draftRole?.id === role.id ? draftRole : role;
                const isSelected = activeRole?.id === role.id;
                const isMenuOpen = openRoleMenuId === role.id;
                const t = ROLE_VISUAL_THEMES[roleSnapshot.theme] || ROLE_VISUAL_THEMES.orange;
                const CardIcon = ROLE_ICON_MAP[roleSnapshot.iconKey] || ShieldCheck;
                const cardGranted = countGranted(roleSnapshot);
                const cardPct = Math.round((cardGranted / totalMatrixSlots) * 100);
                const isActiveStatus = roleSnapshot.status === 'Active';
                const cardMemberCount = users.filter((u) => u.role === role.name).length;

                return (
                  <div
                    key={role.id}
                    data-kpl-role-menu={role.id}
                    className="kpl-rp-role-shell"
                    style={{
                      zIndex: isMenuOpen ? 45 : 1,
                      padding: '9px 11px 10px 11px',
                      background: isSelected
                        ? t.activeBg
                        : 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFB 100%)',
                      border: isSelected
                        ? `1.5px solid ${t.activeBorder}`
                        : '1px solid #EAE6E1',
                      boxShadow: isSelected
                        ? '0 10px 24px rgba(234, 88, 12, 0.13), inset 0 1px 0 #FFFFFF'
                        : '0 4px 14px rgba(15, 23, 42, 0.035), inset 0 1px 0 #FFFFFF',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '7px',
                    }}
                  >
                    {/* Card Top Utility Row: Live Clickable Status Pill + Active Check / Quick Actions */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '4px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleQuickToggleRoleStatus(role)}
                        title={`Toggle ${role.name} status (${roleSnapshot.status})`}
                        aria-label={`Toggle ${role.name} status`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 7px',
                          borderRadius: '9999px',
                          fontSize: '10px',
                          fontWeight: '700',
                          backgroundColor: isActiveStatus ? '#ECFDF5' : '#F1F5F9',
                          border: isActiveStatus ? '1px solid #BBF7D0' : '1px solid #CBD5E1',
                          color: isActiveStatus ? '#15803D' : '#475569',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        <span
                          style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            backgroundColor: isActiveStatus ? '#16A34A' : '#94A3B8',
                          }}
                        />
                        <span>{roleSnapshot.status}</span>
                      </button>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', position: 'relative' }}>
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              background: t.solidGradient,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 2px 6px rgba(234, 88, 12, 0.28)',
                            }}
                          >
                            <Check size={10.5} color="#FFFFFF" strokeWidth={3} />
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={`More actions for ${role.name}`}
                          aria-expanded={isMenuOpen}
                          aria-haspopup="menu"
                          onClick={() =>
                            setOpenRoleMenuId((prev) => (prev === role.id ? null : role.id))
                          }
                          className="kpl-rp-role-dots"
                        >
                          <MoreVertical size={13} />
                        </button>

                        {isMenuOpen && (
                          <div
                            role="menu"
                            aria-label={`${role.name} quick actions`}
                            style={{
                              position: 'absolute',
                              top: 'calc(100% + 6px)',
                              right: 0,
                              minWidth: '176px',
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '12px',
                              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
                              padding: '5px',
                              zIndex: 60,
                              textAlign: 'left',
                            }}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              className="kpl-admin-dropdown-item"
                              style={{ padding: '6px 8px', fontSize: '12px' }}
                              onClick={() => handleQuickEditRole(role)}
                            >
                              <Pencil size={13} color="#EA580C" />
                              <span>Edit Permissions</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="kpl-admin-dropdown-item"
                              style={{ padding: '6px 8px', fontSize: '12px' }}
                              onClick={() => {
                                setOpenRoleMenuId(null);
                                setDuplicateTemplateId(role.id);
                                setCreateModalOpen(true);
                              }}
                            >
                              <Copy size={13} color="#EA580C" />
                              <span>Duplicate Role</span>
                            </button>
                              <button
                                type="button"
                                role="menuitem"
                                className="kpl-admin-dropdown-item"
                                style={{ padding: '6px 8px', fontSize: '12px' }}
                                onClick={() => handleOpenInspectUsers(role)}
                              >
                                <Users size={13} color="#EA580C" />
                                <span>Inspect Users ({cardMemberCount || roleSnapshot.assignedTotal})</span>
                              </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="kpl-admin-dropdown-item"
                              style={{ padding: '6px 8px', fontSize: '12px' }}
                              onClick={() => handleQuickToggleRoleStatus(role)}
                            >
                              <Power size={13} color="#EA580C" />
                              <span>{isActiveStatus ? 'Deactivate Role' : 'Activate Role'}</span>
                            </button>
                            <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px' }} />
                            <button
                              type="button"
                              role="menuitem"
                              className="kpl-admin-dropdown-item"
                              style={{ padding: '6px 8px', fontSize: '12px' }}
                              onClick={() => {
                                setOpenRoleMenuId(null);
                                handleDownloadPolicyExcel(roleSnapshot);
                              }}
                            >
                              <Download size={13} color="#475569" />
                              <span>Export Policy Excel</span>
                            </button>
                            {isCustomCreatedRole(role) && (
                              <>
                                <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px' }} />
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="kpl-admin-dropdown-item kpl-rp-delete-menuitem"
                                  style={{ padding: '6px 8px', fontSize: '12px', color: '#DC2626', fontWeight: '600' }}
                                  onClick={() => handleRequestDeleteRole(role)}
                                >
                                  <Trash2 size={13} color="#DC2626" />
                                  <span>Delete Role</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Main Selectable Role Body */}
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectRole(role)}
                      className="kpl-rp-role-card"
                      style={{ gap: '7px', padding: '2px 0' }}
                    >
                      <span
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          background: isSelected ? t.solidGradient : t.circleBg,
                          boxShadow: isSelected
                            ? t.solidShadow
                            : 'inset 0 1px 2px rgba(255, 255, 255, 0.7)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <CardIcon
                          size={20}
                          color={isSelected ? '#FFFFFF' : t.iconColor}
                          strokeWidth={2.15}
                        />
                      </span>

                      <div style={{ minWidth: 0, width: '100%' }}>
                        <div
                          style={{
                            fontSize: '13.5px',
                            fontWeight: '700',
                            color: '#0F172A',
                            lineHeight: 1.25,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {roleSnapshot.name}
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: '400',
                            color: '#64748B',
                            marginTop: '2px',
                            lineHeight: 1.3,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {roleSnapshot.tagline}
                        </div>
                      </div>
                    </button>

                    {/* Micro Telemetry Footer: Users + Scope Progress Bar */}
                    <div
                      style={{
                        borderTop: '1px solid rgba(226, 232, 240, 0.75)',
                        paddingTop: '7px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '5px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '10.5px',
                          fontWeight: '600',
                          color: '#64748B',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <Users size={11} color="#94A3B8" />
                          <span>{roleSnapshot.assignedTotal} users</span>
                        </span>
                        <span
                          style={{
                            color: isSelected ? t.iconColor : '#334155',
                            fontWeight: '700',
                          }}
                        >
                          {cardGranted}/{totalMatrixSlots}
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        style={{
                          height: '3.5px',
                          width: '100%',
                          borderRadius: '9999px',
                          backgroundColor: '#E2E8F0',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${cardPct}%`,
                            borderRadius: '9999px',
                            background: t.solidGradient,
                            transition: 'width 0.25s ease',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {/* Row 5: Bottom Split Grid — Role Permissions Table + Role Details Panel */}
          <div className="kpl-rp-bottom-grid">
            {/* Left Card: Role Policy OR Selected User Permissions Matrix */}
            <section
              aria-label={
                selectedMember
                  ? `${selectedMember.name} User Permissions`
                  : `${currentRoleView?.name} Role Permissions`
              }
              className="kpl-admin-card"
              style={{
                padding: '14px 18px 14px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                minWidth: 0,
                border: '1px solid #EFECE8',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
                  {selectedMember ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMemberId(null);
                          setIsEditingPermissions(false);
                          setDraftUserPerms(null);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 9px',
                          borderRadius: '8px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          fontSize: '11.5px',
                          fontWeight: '600',
                          color: '#334155',
                        }}
                      >
                        <ArrowLeft size={12.5} />
                        <span>{activeRole?.name} Policy</span>
                      </button>

                      <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0F172A' }}>
                        {selectedMember.name} Permissions
                      </h2>

                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          backgroundColor: memberOverrideDiffCount > 0 ? '#FFF7ED' : '#ECFDF5',
                          border:
                            memberOverrideDiffCount > 0 ? '1px solid #FED7AA' : '1px solid #BBF7D0',
                          color: memberOverrideDiffCount > 0 ? '#C2410C' : '#15803D',
                        }}
                      >
                        {memberOverrideDiffCount > 0
                          ? `Custom (${memberOverrideDiffCount} override${memberOverrideDiffCount === 1 ? '' : 's'})`
                          : `Inherited · ${activeRole?.name}`}
                      </span>
                    </>
                  ) : (
                    <>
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
                        <ShieldCheck size={15} color="#EA580C" strokeWidth={2.2} />
                      </span>
                      <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0F172A' }}>
                        {currentRoleView?.name} Role Permissions
                      </h2>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '10.5px',
                          fontWeight: '600',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FED7AA',
                          color: '#C2410C',
                        }}
                      >
                        Applies to all {currentRoleView?.name}s
                      </span>
                    </>
                  )}

                  {isEditingPermissions && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        fontSize: '10.5px',
                        fontWeight: '700',
                        backgroundColor: '#EA580C',
                        color: '#FFFFFF',
                      }}
                    >
                      Editing
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  {selectedMember && memberOverrideDiffCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetMemberToDefault}
                      style={{
                        height: '32px',
                        padding: '0 11px',
                        borderRadius: '9999px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <RotateCcw size={12.5} />
                      <span>Reset Default</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleEditPermissions}
                    style={{
                      height: '32px',
                      padding: '0 13px',
                      borderRadius: '9999px',
                      border: isEditingPermissions ? '1px solid #FB923C' : '1px solid #FED7AA',
                      backgroundColor: isEditingPermissions ? '#EA580C' : '#FFF7ED',
                      color: isEditingPermissions ? '#FFFFFF' : '#C2410C',
                      fontSize: '12px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isEditingPermissions ? <RotateCcw size={13} /> : <Pencil size={13} />}
                    <span>{isEditingPermissions ? 'Cancel Edit' : 'Edit Permissions'}</span>
                  </button>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
                  <colgroup>
                    <col style={{ width: '31%' }} />
                    <col style={{ width: '11.5%' }} />
                    <col style={{ width: '11.5%' }} />
                    <col style={{ width: '11.5%' }} />
                    <col style={{ width: '11.5%' }} />
                    <col style={{ width: '11.5%' }} />
                    <col style={{ width: '11.5%' }} />
                  </colgroup>
                  <thead>
                    <tr style={{ backgroundColor: '#FAFBFD' }}>
                      <th
                        style={{
                          padding: '8px 10px',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          color: '#334155',
                          textAlign: 'left',
                          borderBottom: '1px solid #EEF2F6',
                          borderTop: '1px solid #EEF2F6',
                        }}
                      >
                        Module
                      </th>
                      {PERMISSION_ACTIONS.map((action) => (
                        <th
                          key={action}
                          style={{
                            padding: '8px 6px',
                            fontSize: '12.5px',
                            fontWeight: '700',
                            color: '#334155',
                            textAlign: 'center',
                            borderBottom: '1px solid #EEF2F6',
                            borderTop: '1px solid #EEF2F6',
                          }}
                        >
                          {action}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERMISSION_MODULES.map((mod) => {
                      const ModIcon = mod.icon;
                      return (
                        <tr
                          key={mod.id}
                          className="kpl-admin-user-row"
                          style={{ borderBottom: '1px solid #F1F5F9' }}
                        >
                          <td style={{ padding: '7.5px 10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span
                                style={{
                                  width: '23px',
                                  height: '23px',
                                  borderRadius: '7px',
                                  backgroundColor: '#FFF7ED',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <ModIcon size={13} color="#EA580C" strokeWidth={2.2} />
                              </span>
                              <span style={{ fontSize: '12.5px', fontWeight: '600', color: '#1E293B' }}>
                                {mod.label}
                              </span>
                            </div>
                          </td>

                          {PERMISSION_ACTIONS.map((action) => {
                            const granted = Boolean(displayedMatrix?.[mod.id]?.[action]);
                            const roleDefaultVal = Boolean(activeRole?.permissions?.[mod.id]?.[action]);
                            const isOverridden = Boolean(selectedMember) && granted !== roleDefaultVal;
                            const labelOwner = selectedMember ? selectedMember.name : currentRoleView?.name;
                            return (
                              <td key={action} style={{ padding: '7.5px 6px', textAlign: 'center' }}>
                                <PermissionBadge
                                  granted={granted}
                                  editable={isEditingPermissions}
                                  overridden={isOverridden}
                                  label={`${labelOwner} ${mod.label} ${action}`}
                                  onToggle={() => handleToggleCellPermission(mod.id, action)}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Right Card: Role Details OR Interactive Inspect Users Selector */}
            <section
              aria-label="Role Details"
              className="kpl-admin-card"
              style={{
                padding: '16px 18px 16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '13px',
                minWidth: 0,
                border: '1px solid #EFECE8',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                {inspectingUsersOpen ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <button
                      type="button"
                      aria-label="Back to Role Details"
                      onClick={() => {
                        setInspectingUsersOpen(false);
                        setSelectedMemberId(null);
                        setIsEditingPermissions(false);
                        setDraftUserPerms(null);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 9px',
                        borderRadius: '8px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        color: '#334155',
                      }}
                    >
                      <ArrowLeft size={12.5} />
                      <span>Role Details</span>
                    </button>
                    <h2 style={{ margin: 0, fontSize: '14.5px', fontWeight: '700', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {activeRole?.name} Users
                    </h2>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Info size={13.5} color="#FFFFFF" strokeWidth={2.5} />
                    </span>
                    <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '700', color: '#0F172A' }}>
                      Role Details
                    </h2>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSaveChanges}
                  style={{
                    height: '32px',
                    padding: '0 13px',
                    borderRadius: '9999px',
                    background:
                      isEditingPermissions && hasUnsavedChanges
                        ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)'
                        : '#FFF7ED',
                    border:
                      isEditingPermissions && hasUnsavedChanges
                        ? '1px solid #EA580C'
                        : '1px solid #FED7AA',
                    color:
                      isEditingPermissions && hasUnsavedChanges ? '#FFFFFF' : '#C2410C',
                    fontSize: '12px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow:
                      isEditingPermissions && hasUnsavedChanges
                        ? '0 4px 12px rgba(234, 88, 12, 0.28)'
                        : 'none',
                    flexShrink: 0,
                    transition: 'all 0.16s ease',
                  }}
                >
                  <Save size={13} />
                  <span>{selectedMember ? 'Save User' : 'Save Changes'}</span>
                </button>
              </div>

              {inspectingUsersOpen ? (
                <>
                  {/* Member Filter Search */}
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={13.5}
                      color="#94A3B8"
                      style={{
                        position: 'absolute',
                        left: '11px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <input
                      type="text"
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                      placeholder={`Search ${activeRole?.name} users...`}
                      aria-label={`Search ${activeRole?.name} users`}
                      style={{
                        width: '100%',
                        height: '34px',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FAFBFD',
                        padding: '0 28px 0 32px',
                        fontSize: '12px',
                        color: '#0F172A',
                        outline: 'none',
                      }}
                    />
                    {memberSearchQuery && (
                      <button
                        type="button"
                        aria-label="Clear member search"
                        onClick={() => setMemberSearchQuery('')}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#64748B',
                          display: 'inline-flex',
                        }}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {/* Selectable Related Users List */}
                  <div
                    aria-label={`${activeRole?.name} assigned users list`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      maxHeight: '235px',
                      overflowY: 'auto',
                      paddingRight: '2px',
                    }}
                  >
                    {filteredRoleMembers.length === 0 ? (
                      <div
                        style={{
                          padding: '18px 12px',
                          borderRadius: '11px',
                          border: '1px dashed #CBD5E1',
                          backgroundColor: '#FAFBFD',
                          textAlign: 'center',
                          fontSize: '12px',
                          color: '#64748B',
                        }}
                      >
                        <div>
                          {roleMembers.length === 0
                            ? `No directory users are currently assigned to ${activeRole?.name}.`
                            : `No users match "${memberSearchQuery}".`}
                        </div>
                        {onInspectRoleUsers && (
                          <button
                            type="button"
                            onClick={() => onInspectRoleUsers(activeRole?.name)}
                            style={{
                              marginTop: '8px',
                              padding: '5px 11px',
                              borderRadius: '8px',
                              backgroundColor: '#FFF7ED',
                              border: '1px solid #FED7AA',
                              color: '#C2410C',
                              fontSize: '11.5px',
                              fontWeight: '700',
                            }}
                          >
                            Open Manage Users Directory
                          </button>
                        )}
                      </div>
                    ) : (
                      filteredRoleMembers.map((member) => {
                        const isPicked = selectedMember?.id === member.id;
                        const avTheme = USER_AVATAR_THEMES[member.role] || USER_AVATAR_THEMES.Administrator;
                        const effective = getEffectiveMemberPermissions(member, activeRole);
                        const memberCount = countGranted(
                          isPicked && isEditingPermissions && draftUserPerms ? draftUserPerms : effective
                        );
                        const memberOverrides = countDiffBetweenMatrices(effective, activeRole?.permissions);
                        const isCustom = memberOverrides > 0;

                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => handleSelectMember(member)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '8px 10px',
                              borderRadius: '11px',
                              border: isPicked ? '1.5px solid #FB923C' : '1px solid #EEF2F6',
                              backgroundColor: isPicked ? '#FFF7ED' : '#FFFFFF',
                              boxShadow: isPicked ? '0 4px 12px rgba(234, 88, 12, 0.10)' : 'none',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
                              <div style={{ position: 'relative', flexShrink: 0 }}>
                                <span
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    backgroundColor: avTheme.bg,
                                    color: avTheme.color,
                                    border: `1px solid ${avTheme.border}`,
                                    fontSize: '11px',
                                    fontWeight: '800',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {getMemberInitials(member.name)}
                                </span>
                                <span
                                  aria-hidden="true"
                                  style={{
                                    position: 'absolute',
                                    right: '-1px',
                                    bottom: '-1px',
                                    width: '9px',
                                    height: '9px',
                                    borderRadius: '50%',
                                    backgroundColor: member.status === 'Active' ? '#16A34A' : '#EF4444',
                                    border: '1.5px solid #FFFFFF',
                                  }}
                                />
                              </div>

                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div
                                  style={{
                                    fontSize: '12.5px',
                                    fontWeight: '700',
                                    color: '#0F172A',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {member.name}
                                </div>
                                <div
                                  style={{
                                    fontSize: '11px',
                                    color: '#64748B',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {member.department} · {member.email}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                              <span
                                style={{
                                  padding: '2px 7px',
                                  borderRadius: '9999px',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  backgroundColor: isCustom ? '#FFEDD5' : '#ECFDF5',
                                  color: isCustom ? '#C2410C' : '#15803D',
                                  border: isCustom ? '1px solid #FDBA74' : '1px solid #BBF7D0',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {isCustom ? `Custom · ${memberCount}/48` : `Default · ${memberCount}/48`}
                              </span>
                              <ChevronRight size={13} color={isPicked ? '#EA580C' : '#94A3B8'} />
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Access Coverage for Selected User or Role Inheritance Summary */}
                  <div
                    style={{
                      marginTop: 'auto',
                      padding: '10px 12px',
                      borderRadius: '11px',
                      backgroundColor: '#FAFBFD',
                      border: '1px solid #EEF2F6',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '7px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
                        {selectedMember ? `${selectedMember.name}'s Coverage` : 'Role Inheritance Summary'}
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                        {grantedMatrixCount}/{totalMatrixSlots} ({coveragePct}%)
                      </span>
                    </div>

                    <div
                      role="progressbar"
                      aria-valuenow={coveragePct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      style={{
                        height: '6px',
                        width: '100%',
                        borderRadius: '9999px',
                        backgroundColor: '#E2E8F0',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${coveragePct}%`,
                          borderRadius: '9999px',
                          background: 'linear-gradient(90deg, #FFA229 0%, #EA580C 100%)',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>

                    {selectedMember ? (
                      <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap' }}>
                        <span>
                          {memberOverrideDiffCount > 0
                            ? `${memberOverrideDiffCount} custom permission${memberOverrideDiffCount === 1 ? '' : 's'} active`
                            : `Inheriting all ${activeRole?.name} defaults`}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {isEditingPermissions ? (
                            ['full', 'ops', 'readonly'].map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => handleApplyPermissionPreset(p)}
                                style={{
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#FFFFFF',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  color: '#334155',
                                }}
                              >
                                {p === 'full' ? 'Full' : p === 'ops' ? 'Ops' : 'Read Only'}
                              </button>
                            ))
                          ) : (
                            <button
                              type="button"
                              onClick={handleToggleEditPermissions}
                              style={{
                                padding: '3px 9px',
                                borderRadius: '7px',
                                border: '1px solid #FED7AA',
                                backgroundColor: '#FFF7ED',
                                color: '#C2410C',
                                fontSize: '11px',
                                fontWeight: '700',
                              }}
                            >
                              Customize Permissions
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                        <span>
                          {roleMembers.length - overriddenInRoleCount} inheriting · {overriddenInRoleCount} custom
                        </span>
                        {onInspectRoleUsers && (
                          <button
                            type="button"
                            onClick={() => onInspectRoleUsers(activeRole?.name)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              fontSize: '11px',
                              fontWeight: '700',
                              color: '#EA580C',
                            }}
                          >
                            <span>Manage in Directory</span>
                            <ArrowUpRight size={12} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Selected Role Spotlight */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        background: selectedTheme.solidGradient,
                        boxShadow: selectedTheme.solidShadow,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <SelectedIcon size={23} color="#FFFFFF" strokeWidth={2.1} />
                    </span>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', lineHeight: 1.2 }}>
                          {currentRoleView?.name}
                        </span>

                        {isEditingPermissions && draftRole ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftRole((prev) => ({
                                ...prev,
                                status: prev.status === 'Active' ? 'Inactive' : 'Active',
                              }))
                            }
                            title="Click to toggle role status"
                            style={{
                              padding: '2px 9px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: '700',
                              backgroundColor:
                                draftRole.status === 'Active' ? '#DCFCE7' : '#FEE2E2',
                              color: draftRole.status === 'Active' ? '#15803D' : '#DC2626',
                              border:
                                draftRole.status === 'Active'
                                  ? '1px solid #86EFAC'
                                  : '1px solid #FECACA',
                            }}
                          >
                            {draftRole.status}
                          </button>
                        ) : (
                          <span
                            style={{
                              padding: '2px 9px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: '700',
                              backgroundColor:
                                currentRoleView?.status === 'Active' ? '#DCFCE7' : '#F1F5F9',
                              color:
                                currentRoleView?.status === 'Active' ? '#15803D' : '#475569',
                              border:
                                currentRoleView?.status === 'Active'
                                  ? '1px solid #BBF7D0'
                                  : '1px solid #CBD5E1',
                            }}
                          >
                            {currentRoleView?.status}
                          </span>
                        )}
                      </div>

                      <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B', lineHeight: 1.4 }}>
                        {currentRoleView?.detailTagline}
                      </p>
                    </div>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#F1F5F9' }} />

                  {/* Assigned Users Avatar Stack -> Opens Inline Inspect Users Picker */}
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>Assigned Users</span>
                      <button
                        type="button"
                        onClick={() => handleOpenInspectUsers(activeRole)}
                        className="kpl-admin-notif-mark"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: '700',
                          color: '#EA580C',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FFEDD5',
                        }}
                      >
                        <span>Inspect Users</span>
                        <ChevronRight size={12} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenInspectUsers(activeRole)}
                        title={`Select ${activeRole?.name} user to customize permissions`}
                        style={{ display: 'flex', alignItems: 'center', background: 'none', padding: 0 }}
                      >
                        {AVATAR_PORTRAITS.map((portrait, idx) => (
                          <PortraitAvatar
                            key={portrait.id}
                            portrait={portrait}
                            size={34}
                            offset={idx === 0 ? 0 : -8}
                          />
                        ))}
                        {assignedOverflow > 0 && (
                          <span
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '50%',
                              backgroundColor: '#F1F5F9',
                              border: '2px solid #FFFFFF',
                              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.1)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: '700',
                              color: '#334155',
                              marginLeft: '-8px',
                            }}
                          >
                            +{assignedOverflow}
                          </span>
                        )}
                      </button>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {overriddenInRoleCount > 0 && (
                          <span
                            style={{
                              padding: '1px 7px',
                              borderRadius: '9999px',
                              fontSize: '10px',
                              fontWeight: '700',
                              backgroundColor: '#FFF7ED',
                              border: '1px solid #FED7AA',
                              color: '#C2410C',
                            }}
                          >
                            {overriddenInRoleCount} custom
                          </span>
                        )}
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748B' }}>
                          Total:{' '}
                          <strong style={{ color: '#EA580C', fontWeight: '800', fontVariantNumeric: 'tabular-nums' }}>
                            {currentRoleView?.assignedTotal ?? 0}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#F1F5F9' }} />

                  {/* Role Description */}
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A', marginBottom: '6px' }}>
                      Role Description
                    </div>
                    {isEditingPermissions && draftRole ? (
                      <textarea
                        rows={2}
                        aria-label="Edit role description"
                        value={draftRole.description}
                        onChange={(e) =>
                          setDraftRole((prev) => ({ ...prev, description: e.target.value }))
                        }
                        style={{
                          width: '100%',
                          borderRadius: '10px',
                          border: '1px solid #FDBA74',
                          padding: '7px 10px',
                          fontSize: '12.5px',
                          color: '#0F172A',
                          lineHeight: 1.45,
                          outline: 'none',
                          resize: 'vertical',
                        }}
                      />
                    ) : (
                      <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>
                        {currentRoleView?.description}
                      </p>
                    )}
                  </div>

                  {/* Access Coverage Progress + Interactive Scope Pills */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '11px',
                      backgroundColor: '#FAFBFD',
                      border: '1px solid #EEF2F6',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '7px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
                        Access Coverage
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#EA580C', fontVariantNumeric: 'tabular-nums' }}>
                        {grantedMatrixCount}/{totalMatrixSlots} ({coveragePct}%) · {coverageTier}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={coveragePct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      style={{
                        height: '6px',
                        width: '100%',
                        borderRadius: '9999px',
                        backgroundColor: '#E2E8F0',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${coveragePct}%`,
                          borderRadius: '9999px',
                          background: 'linear-gradient(90deg, #FFA229 0%, #EA580C 100%)',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      {PERMISSION_ACTIONS.map((act) => {
                        const modCount = PERMISSION_MODULES.filter(
                          (m) => displayedMatrix?.[m.id]?.[act]
                        ).length;
                        const isFull = modCount === PERMISSION_MODULES.length;
                        return isEditingPermissions ? (
                          <button
                            key={act}
                            type="button"
                            onClick={() => handleToggleColumnScope(act)}
                            title={`Toggle all modules for ${act}`}
                            style={{
                              padding: '2px 7px',
                              borderRadius: '6px',
                              fontSize: '10px',
                              fontWeight: '700',
                              backgroundColor: isFull ? '#DCFCE7' : modCount > 0 ? '#FFF7ED' : '#FFFFFF',
                              color: isFull ? '#15803D' : modCount > 0 ? '#C2410C' : '#64748B',
                              border: isFull ? '1px solid #86EFAC' : '1px solid #FDBA74',
                            }}
                          >
                            {act} {modCount}/8
                          </button>
                        ) : (
                          <span
                            key={act}
                            style={{
                              padding: '2px 6px',
                              borderRadius: '6px',
                              fontSize: '10px',
                              fontWeight: '600',
                              backgroundColor: '#FFFFFF',
                              color: modCount > 0 ? '#334155' : '#94A3B8',
                              border: '1px solid #E2E8F0',
                            }}
                          >
                            {act} {modCount}/8
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Admin Actions / Presets Bar */}
                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: '10px',
                      borderTop: '1px solid #F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {isEditingPermissions ? (
                      <>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>
                          Quick Presets:
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          {[
                            { id: 'full', label: 'Full Access' },
                            { id: 'ops', label: 'Ops Standard' },
                            { id: 'readonly', label: 'Read Only' },
                          ].map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleApplyPermissionPreset(preset.id)}
                              className="kpl-admin-um-btn"
                              style={{
                                padding: '4px 8px',
                                borderRadius: '7px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#FFFFFF',
                                color: '#334155',
                                fontSize: '11px',
                                fontWeight: '600',
                              }}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDuplicateTemplateId(activeRole.id);
                            setCreateModalOpen(true);
                          }}
                          className="kpl-admin-um-btn"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            height: '31px',
                            padding: isActiveRoleCustom ? '0 6px' : '0 10px',
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            backgroundColor: '#FFFFFF',
                            color: '#334155',
                            fontSize: isActiveRoleCustom ? '10.5px' : '11.5px',
                            fontWeight: '600',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: isActiveRoleCustom ? '3.5px' : '5px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Copy size={isActiveRoleCustom ? 11.5 : 12.5} color="#64748B" style={{ flexShrink: 0 }} />
                          <span>Duplicate Role</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenPolicyDocument()}
                          className="kpl-admin-um-btn"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            height: '31px',
                            padding: isActiveRoleCustom ? '0 6px' : '0 10px',
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            backgroundColor: '#FFFFFF',
                            color: '#334155',
                            fontSize: isActiveRoleCustom ? '10.5px' : '11.5px',
                            fontWeight: '600',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: isActiveRoleCustom ? '3.5px' : '5px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Download size={isActiveRoleCustom ? 11.5 : 12.5} color="#64748B" style={{ flexShrink: 0 }} />
                          <span>Export Policy</span>
                        </button>
                        {isActiveRoleCustom && (
                          <button
                            type="button"
                            onClick={() => handleRequestDeleteRole(activeRole)}
                            aria-label={`Delete ${activeRole?.name} role`}
                            className="kpl-rp-delete-btn"
                            style={{
                              flexShrink: 0,
                              height: '31px',
                              padding: '0 9px',
                              borderRadius: '8px',
                              border: '1px solid #FECACA',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              fontSize: '10.5px',
                              fontWeight: '700',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '3.5px',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <Trash2 size={11.5} style={{ flexShrink: 0 }} />
                            <span>Delete</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        </>
      )}

      {activeSubTabView === 'matrix' && (
        <CrossRolePermissionMatrix
          roles={filteredRoles}
          totalMatrixSlots={totalMatrixSlots}
          countGranted={countGranted}
          onOpenRoleOverview={(roleId) => {
            setSelectedRoleId(roleId);
            setActiveSubTabView('overview');
          }}
          onSaveMatrixUpdates={handleSaveMatrixUpdates}
          onSaveSingleCell={handleSaveSingleMatrixCell}
        />
      )}

      {activeSubTabView === 'activity' && (
        <section
          aria-label="Role & Permission Activity"
          className="kpl-admin-card"
          style={{
            padding: '18px 20px',
            border: '1px solid #EFECE8',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Header with Live Category Filters & Audit Export */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              paddingBottom: '12px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
                  border: '1px solid #FED7AA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <History size={16.5} color="#EA580C" strokeWidth={2.2} />
              </span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: '700', color: '#0F172A' }}>
                    Role & Permission Activity
                  </h2>
                  <span
                    data-role-activity-count="true"
                    style={{
                      padding: '2px 9px',
                      borderRadius: '9999px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      color: '#475569',
                      fontSize: '11px',
                      fontWeight: '600',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {filteredRoleActivities.length === roleActivities.length
                      ? `${roleActivities.length} events`
                      : `${filteredRoleActivities.length} of ${roleActivities.length} events`}
                  </span>
                </div>
                <p style={{ margin: '2px 0 0 0', fontSize: '11.5px', color: '#64748B' }}>
                  Click any entry to inspect policy changes, actor details, or jump directly to the role profile.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div
                role="group"
                aria-label="Filter role activity by category"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px',
                  borderRadius: '9999px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                }}
              >
                {[
                  { id: 'All', label: 'All' },
                  { id: 'Policy', label: 'Policy & Matrix' },
                  { id: 'Lifecycle', label: 'Lifecycle' },
                  { id: 'Overrides', label: 'Overrides' },
                ].map((cat) => {
                  const isActiveCat = activityCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-role-activity-cat={cat.id}
                      aria-pressed={isActiveCat}
                      onClick={() => {
                        setActivityCategory(cat.id);
                        setExpandedActivityId(null);
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '11.5px',
                        fontWeight: isActiveCat ? '700' : '600',
                        backgroundColor: isActiveCat ? '#FFFFFF' : 'transparent',
                        color: isActiveCat ? '#C2410C' : '#64748B',
                        border: isActiveCat ? '1px solid #FED7AA' : '1px solid transparent',
                        boxShadow: isActiveCat ? '0 1px 4px rgba(234, 88, 12, 0.12)' : 'none',
                        cursor: 'pointer',
                        transition: 'all 0.14s ease',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-role-activity-export="true"
                onClick={handleExportRoleActivityCsv}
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
                  fontSize: '11.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                <Download size={12.5} color="#64748B" />
                <span>Export Audit</span>
              </button>
            </div>
          </div>

          {/* Interactive Connected Timeline */}
          {filteredRoleActivities.length === 0 ? (
            <div
              style={{
                padding: '32px 20px',
                borderRadius: '12px',
                border: '1px dashed #E2E8F0',
                backgroundColor: '#FAFBFD',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                No role activity events match the active filters.
              </span>
              <button
                type="button"
                onClick={() => {
                  setActivityCategory('All');
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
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
                Reset Activity Filters
              </button>
            </div>
          ) : (
            <div
              className="kpl-admin-table-scroll"
              style={{
                maxHeight: '540px',
                overflowY: 'auto',
                paddingRight: '2px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {filteredRoleActivities.map((item, idx) => {
                const tone = ROLE_ACTIVITY_TONES[item.tone] || ROLE_ACTIVITY_TONES.orange;
                const EventIcon = item.badge === 'Created' ? Plus : tone.icon;
                const isLast = idx === filteredRoleActivities.length - 1;
                const isExpanded = expandedActivityId === item.id;
                const matchedRole = roles.find((r) => r.name === item.roleName);
                const matchedRoleCount = matchedRole ? countGranted(matchedRole) : null;
                const actorTheme = matchedRole
                  ? USER_AVATAR_THEMES[matchedRole.name] || USER_AVATAR_THEMES.Administrator
                  : USER_AVATAR_THEMES.Administrator;
                const categoryLabel = getRoleActivityCategory(item);

                return (
                  <div
                    key={item.id}
                    data-role-activity-row={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'stretch',
                      gap: '14px',
                      paddingBottom: isLast ? '0px' : '12px',
                    }}
                  >
                    {/* Left Timeline Rail + Semantic Medallion */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        width: '34px',
                        flexShrink: 0,
                        paddingTop: '10px',
                      }}
                    >
                      {!isLast && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '44px',
                            bottom: '-12px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '2px',
                            background: 'linear-gradient(180deg, #E2E8F0 0%, #F1F5F9 100%)',
                          }}
                        />
                      )}
                      <span
                        style={{
                          position: 'relative',
                          zIndex: 1,
                          width: '34px',
                          height: '34px',
                          borderRadius: '10px',
                          backgroundColor: tone.iconBg,
                          border: `1px solid ${tone.iconBorder}`,
                          color: tone.iconColor,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                        }}
                      >
                        <EventIcon size={15} strokeWidth={2.2} />
                      </span>
                    </div>

                    {/* Interactive Event Card */}
                    <div
                      className="kpl-rp-activity-card"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        borderRadius: '12px',
                        border: isExpanded ? '1px solid #FDBA74' : '1px solid #EEF2F6',
                        backgroundColor: isExpanded ? '#FFFBF7' : '#FFFFFF',
                        boxShadow: isExpanded
                          ? '0 10px 24px rgba(234, 88, 12, 0.08)'
                          : '0 1px 2px rgba(15, 23, 42, 0.03)',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        type="button"
                        data-role-activity-toggle={item.id}
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedActivityId(isExpanded ? null : item.id)}
                        style={{
                          width: '100%',
                          padding: '12px 15px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '12px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          backgroundColor: 'transparent',
                        }}
                      >
                        <div style={{ minWidth: '220px', flex: '1 1 320px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#0F172A' }}>
                              {item.title}
                            </span>
                            {item.roleName && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '1.5px 8px',
                                  borderRadius: '9999px',
                                  backgroundColor: matchedRole ? '#F8FAFC' : '#FEF2F2',
                                  border: matchedRole ? '1px solid #E2E8F0' : '1px solid #FECACA',
                                  color: matchedRole ? '#334155' : '#B91C1C',
                                  fontSize: '10.5px',
                                  fontWeight: '600',
                                }}
                              >
                                <span
                                  style={{
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '50%',
                                    backgroundColor: matchedRole
                                      ? matchedRole.status === 'Active'
                                        ? '#16A34A'
                                        : '#94A3B8'
                                      : '#DC2626',
                                  }}
                                />
                                <span>{item.roleName}</span>
                              </span>
                            )}
                          </div>

                          <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px', lineHeight: 1.45 }}>
                            {item.detail}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '7px',
                              marginTop: '7px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <span
                              style={{
                                width: '19px',
                                height: '19px',
                                borderRadius: '50%',
                                backgroundColor: actorTheme.bg,
                                border: `1px solid ${actorTheme.border}`,
                                color: actorTheme.color,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '8.5px',
                                fontWeight: '700',
                                flexShrink: 0,
                              }}
                            >
                              {getActorInitials(item.actor)}
                            </span>
                            <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#334155' }}>
                              {item.actor}
                            </span>
                            <span style={{ fontSize: '11px', color: '#CBD5E1' }}>•</span>
                            <span style={{ fontSize: '11px', fontWeight: '500', color: '#64748B' }}>
                              {categoryLabel === 'Policy' ? 'Policy & Matrix' : categoryLabel}
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                          <span
                            data-role-activity-badge={item.tone || 'orange'}
                            style={{
                              padding: '3px 10px',
                              borderRadius: '9999px',
                              fontSize: '11px',
                              fontWeight: '700',
                              backgroundColor: tone.bg,
                              border: `1px solid ${tone.border}`,
                              color: tone.text,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.badge}
                          </span>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11.5px',
                              color: '#64748B',
                              fontVariantNumeric: 'tabular-nums',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <Clock size={12} color="#94A3B8" />
                            <span>{item.timestamp}</span>
                          </span>
                          <ChevronDown
                            size={14}
                            color={isExpanded ? '#EA580C' : '#94A3B8'}
                            style={{
                              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                              transition: 'transform 0.16s ease',
                            }}
                          />
                        </div>
                      </button>

                      {/* Expandable Interactive Inspection Drawer */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            data-role-activity-detail={item.id}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div
                              style={{
                                padding: '10px 15px 12px 15px',
                                borderTop: '1px solid #FDE6D2',
                                backgroundColor: '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '12px',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
                                    Target Profile
                                  </div>
                                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#0F172A', marginTop: '2px' }}>
                                    {matchedRole
                                      ? `${matchedRole.name} · ${matchedRoleCount}/${totalMatrixSlots} actions (${matchedRole.status})`
                                      : `${item.roleName} · Removed from active roles`}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>
                                    Event Reference
                                  </div>
                                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#475569', marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                                    {item.id.toUpperCase()}
                                  </div>
                                </div>
                              </div>

                              {matchedRole ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedRoleId(matchedRole.id);
                                      setSearchQuery('');
                                      setActiveSubTabView('overview');
                                      setExpandedActivityId(null);
                                    }}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '5px 11px',
                                      borderRadius: '9999px',
                                      border: '1px solid #FDBA74',
                                      backgroundColor: '#FFF7ED',
                                      color: '#C2410C',
                                      fontSize: '11.5px',
                                      fontWeight: '700',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <span>View Role Profile</span>
                                    <ChevronRight size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedRoleId(matchedRole.id);
                                      setSearchQuery('');
                                      setActiveSubTabView('matrix');
                                      setExpandedActivityId(null);
                                    }}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '5px 11px',
                                      borderRadius: '9999px',
                                      border: '1px solid #E2E8F0',
                                      backgroundColor: '#FFFFFF',
                                      color: '#334155',
                                      fontSize: '11.5px',
                                      fontWeight: '600',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <span>Permission Matrix</span>
                                    <ArrowUpRight size={12.5} color="#64748B" />
                                  </button>
                                </div>
                              ) : (
                                <span
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '9999px',
                                    backgroundColor: '#FEF2F2',
                                    border: '1px solid #FECACA',
                                    color: '#B91C1C',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                  }}
                                >
                                  Custom profile permanently deleted
                                </span>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <CreateRoleModal
        open={createModalOpen}
        roles={roles}
        initialTemplateId={duplicateTemplateId}
        onClose={() => {
          setCreateModalOpen(false);
          setDuplicateTemplateId(null);
        }}
        onCreate={handleCreateRole}
      />

      <DeleteRoleConfirmModal
        role={rolePendingDelete}
        assignedMembersCount={
          rolePendingDelete
            ? Object.values(userOverrides).filter((ov) => ov?.roleId === rolePendingDelete.id).length
            : 0
        }
        grantedCount={rolePendingDelete ? countGranted(rolePendingDelete) : 0}
        totalSlots={totalMatrixSlots}
        onClose={() => setRolePendingDelete(null)}
        onConfirm={handleConfirmDeleteRole}
      />

      <PolicyExportModal
        report={exportModalReport}
        onClose={() => setExportModalReport(null)}
        onDownloadExcel={handleDownloadPolicyExcel}
        onPrintReport={handlePrintPolicyReport}
      />
    </motion.div>
  );
};
