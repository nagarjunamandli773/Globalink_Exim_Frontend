import React, { useState, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Calendar, ArrowLeft } from 'lucide-react';
import adminDashboardHeroBg from '../../../Images/admin-dashboard-hero-bg.png';
import { AdminSidebar } from './admin/AdminSidebar';
import { AdminTopbar } from './admin/AdminTopbar';
import { AdminAccountSection } from './admin/AdminAccountSection';
import { AdminUserManagementSection } from './admin/AdminUserManagementSection';
import { AdminShipmentManagementSection } from './admin/AdminShipmentManagementSection';
import { AdminCustomerManagementSection } from './admin/AdminCustomerManagementSection';
import { AdminPartnerManagementSection } from './admin/AdminPartnerManagementSection';
import { AdminReportsAnalyticsSection } from './admin/AdminReportsAnalyticsSection';
import { ShipmentTrendChart } from './admin/ShipmentTrendChart';
import { GlobalTradeFootprintCard } from './admin/GlobalTradeFootprintCard';
import {
  AdminKpiCard,
  AdminKpiBreakdownBar,
  RecentActivitiesCard,
  QuickActionsCard,
  SystemStatusCard,
} from './admin/AdminDashboardWidgets';
import { ADMIN_KPI_CARDS, ADMIN_SIDEBAR_ITEMS } from './admin/adminData';

const ADMIN_SCOPED_STYLES = `
  .kpl-admin-shell {
    display: flex;
    height: 100vh;
    height: 100dvh;
    width: 100%;
    overflow: hidden;
    background-color: #F7F8FA;
    font-family: var(--font-body);
    color: #0F172A;
    position: relative;
  }

  .kpl-admin-sidebar {
    width: 252px;
    flex-shrink: 0;
    background-color: #FFFFFF;
    border-right: 1px solid #EEF2F6;
    box-shadow: 2px 0 22px rgba(15, 23, 42, 0.03);
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    z-index: 40;
    will-change: width;
    transition: width 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .kpl-admin-sidebar[data-collapsed="true"] {
    width: 78px;
  }

  .kpl-admin-collapse-btn {
    position: absolute;
    top: 84px;
    right: -12px;
    width: 24px;
    height: 24px;
    border-radius: 8px;
    background-color: #FFFFFF;
    border: 1px solid #E2E8F0;
    box-shadow: 0 0 0 3px #F7F8FA, 0 2px 8px rgba(15, 23, 42, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 45;
    transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
  }

  .kpl-admin-collapse-btn:hover {
    border-color: #FB923C;
    background-color: #FFF7ED;
    box-shadow: 0 0 0 3px #F7F8FA, 0 4px 12px rgba(234, 88, 12, 0.18);
  }

  .kpl-admin-collapse-btn:hover svg {
    color: #EA580C !important;
  }

  .kpl-admin-nav-scroll::-webkit-scrollbar {
    display: block;
    width: 4px;
  }

  .kpl-admin-nav-scroll::-webkit-scrollbar-thumb {
    background: #E2E8F0;
    border-radius: 9999px;
  }

  .kpl-admin-nav-scroll::-webkit-scrollbar-thumb:hover {
    background: #FDBA74;
  }

  .kpl-admin-main-scroll::-webkit-scrollbar {
    display: block;
    width: 6px;
  }

  .kpl-admin-main-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .kpl-admin-main-scroll::-webkit-scrollbar-thumb {
    background: rgba(148, 163, 184, 0.45);
    border-radius: 9999px;
  }

  .kpl-admin-main-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(234, 88, 12, 0.55);
  }

  @supports not selector(::-webkit-scrollbar) {
    .kpl-admin-main-scroll {
      scrollbar-width: thin;
      scrollbar-color: rgba(148, 163, 184, 0.45) transparent;
    }
  }

  .kpl-admin-table-scroll {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .kpl-admin-table-scroll::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  .kpl-admin-table-scroll {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .kpl-admin-table-scroll::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  .kpl-admin-nav-btn {
    transition: color 0.16s ease;
  }

  .kpl-admin-subnav-btn {
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .kpl-admin-subnav-btn:hover,
  .kpl-admin-subnav-btn:focus-visible {
    background-color: #FFF7ED !important;
    color: #C2410C !important;
    outline: none;
  }

  .kpl-admin-subnav-btn:hover .kpl-admin-subnav-dot,
  .kpl-admin-subnav-btn:focus-visible .kpl-admin-subnav-dot {
    background-color: #EA580C !important;
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.18) !important;
  }

  .kpl-admin-flyout-head {
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .kpl-admin-flyout-head:hover,
  .kpl-admin-flyout-head:focus-visible {
    background-color: #FFF7ED !important;
    border-color: #FED7AA !important;
    color: #9A3412 !important;
    outline: none;
  }

  .kpl-admin-flyout-head:hover svg,
  .kpl-admin-flyout-head:focus-visible svg {
    color: #EA580C !important;
  }

  .kpl-admin-signout-btn {
    transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
  }

  .kpl-admin-signout-btn:hover {
    background-color: #FEF2F2 !important;
    border-color: #FECACA !important;
    color: #DC2626 !important;
  }

  .kpl-admin-card {
    background-color: #FFFFFF;
    border: 1px solid #EFECE8;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
  }

  .kpl-admin-action-tile {
    transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
  }

  .kpl-admin-action-tile:hover {
    transform: translateY(-2px);
    border-color: #FB923C !important;
    box-shadow: 0 6px 16px rgba(234, 88, 12, 0.12);
  }

  .kpl-admin-bell-btn {
    transition: background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease, color 0.18s ease;
  }

  .kpl-admin-bell-btn:hover,
  .kpl-admin-bell-btn:focus-visible {
    background: linear-gradient(135deg, #FFFBF5 0%, #FFF3E6 100%) !important;
    border-color: #FB923C !important;
    box-shadow: 0 6px 16px rgba(234, 88, 12, 0.16) !important;
    transform: translateY(-1px);
    outline: none;
  }

  @keyframes kpl-notif-pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.42);
    }
    50% {
      box-shadow: 0 0 0 5px rgba(239, 68, 68, 0);
    }
  }

  .kpl-admin-notif-badge {
    animation: kpl-notif-pulse 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  .kpl-admin-profile-btn {
    transition: background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
  }

  .kpl-admin-profile-btn:hover,
  .kpl-admin-profile-btn:focus-visible {
    background: linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%) !important;
    border-color: #FB923C !important;
    box-shadow: 0 8px 20px rgba(234, 88, 12, 0.14) !important;
    transform: translateY(-1px);
    outline: none;
  }

  .kpl-admin-avatar-medallion {
    transition: box-shadow 0.18s ease, transform 0.18s ease;
  }

  .kpl-admin-profile-btn:hover .kpl-admin-avatar-medallion,
  .kpl-admin-profile-btn[aria-expanded="true"] .kpl-admin-avatar-medallion {
    box-shadow: 0 0 0 3px rgba(251, 146, 60, 0.22), 0 4px 12px rgba(234, 88, 12, 0.28) !important;
  }

  .kpl-admin-chevron-pill {
    transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  }

  .kpl-admin-profile-btn:hover .kpl-admin-chevron-pill,
  .kpl-admin-profile-btn[aria-expanded="true"] .kpl-admin-chevron-pill {
    background-color: #FFEDD5 !important;
    border-color: #FED7AA !important;
  }

  .kpl-admin-dropdown-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid transparent;
    font-size: 12.5px;
    font-weight: 600;
    color: #1E293B;
    text-align: left;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .kpl-admin-dropdown-item:hover,
  .kpl-admin-dropdown-item:focus-visible {
    background-color: #FFF7ED;
    border-color: #FED7AA;
    box-shadow: inset 3px 0 0 #EA580C, 0 2px 8px rgba(234, 88, 12, 0.07);
    color: #9A3412;
    outline: none;
  }

  .kpl-admin-dropdown-icon {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background-color: #FFF7ED;
    border: 1px solid #FFEDD5;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
  }

  .kpl-admin-dropdown-item:hover .kpl-admin-dropdown-icon,
  .kpl-admin-dropdown-item:focus-visible .kpl-admin-dropdown-icon {
    background-color: #FFEDD5;
    border-color: #FB923C;
    box-shadow: 0 2px 6px rgba(234, 88, 12, 0.16);
    transform: scale(1.04);
  }

  .kpl-admin-dropdown-arrow {
    opacity: 0;
    color: #EA580C;
    flex-shrink: 0;
    transition: opacity 0.15s ease, transform 0.15s ease;
  }

  .kpl-admin-dropdown-item:hover .kpl-admin-dropdown-arrow,
  .kpl-admin-dropdown-item:focus-visible .kpl-admin-dropdown-arrow {
    opacity: 1;
    transform: translateX(1px);
  }

  .kpl-admin-dropdown-danger {
    color: #DC2626;
  }

  .kpl-admin-dropdown-danger:hover,
  .kpl-admin-dropdown-danger:focus-visible {
    background-color: #FEF2F2;
    border-color: #FECACA;
    box-shadow: inset 3px 0 0 #DC2626, 0 2px 8px rgba(220, 38, 38, 0.08);
    color: #B91C1C;
  }

  .kpl-admin-dropdown-danger:hover .kpl-admin-dropdown-arrow,
  .kpl-admin-dropdown-danger:focus-visible .kpl-admin-dropdown-arrow {
    color: #DC2626;
  }

  .kpl-admin-notif-item {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 9px;
    border-radius: 10px;
    background-color: #FFFBF7;
    border: 1px solid #FFEDD5;
    transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .kpl-admin-notif-item:hover,
  .kpl-admin-notif-item:focus-visible {
    background-color: #FFF7ED;
    border-color: #FB923C;
    box-shadow: inset 3px 0 0 #EA580C, 0 3px 10px rgba(234, 88, 12, 0.08);
    outline: none;
  }

  .kpl-admin-notif-item:hover .kpl-admin-dropdown-arrow,
  .kpl-admin-notif-item:focus-visible .kpl-admin-dropdown-arrow {
    opacity: 1;
    transform: translateX(1px);
  }

  .kpl-admin-notif-mark:hover {
    background-color: #FFEDD5 !important;
    color: #C2410C !important;
  }

  .kpl-admin-notif-cta {
    transition: background-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }

  .kpl-admin-notif-cta:hover,
  .kpl-admin-notif-cta:focus-visible {
    background-color: #FFEDD5 !important;
    box-shadow: 0 3px 10px rgba(234, 88, 12, 0.14);
    outline: none;
  }

  #kpl-admin-account-panel input:focus,
  #kpl-admin-account-panel select:focus {
    border-color: #FB923C !important;
    box-shadow: 0 0 0 3px rgba(251, 146, 60, 0.14) !important;
  }

  .kpl-admin-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }

  .kpl-admin-analytics-grid {
    display: grid;
    grid-template-columns: 1.68fr 1.05fr;
    gap: 16px;
  }

  .kpl-admin-bottom-grid {
    display: grid;
    grid-template-columns: 1.02fr 1.24fr 0.94fr;
    gap: 16px;
  }

  .kpl-admin-users-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(292px, 29.5%, 384px);
    gap: 16px;
    align-items: stretch;
  }

  .kpl-admin-user-row {
    transition: background-color 0.14s ease;
  }

  .kpl-admin-user-row:hover {
    background-color: #FFFBF7;
  }

  .kpl-admin-table-action-btn {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    background-color: transparent;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .kpl-admin-table-action-btn:hover {
    background-color: #FFF7ED;
    color: #EA580C;
  }

  .kpl-admin-um-btn {
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .kpl-admin-um-btn:hover {
    background-color: #FFF7ED !important;
    border-color: #FED7AA !important;
  }

  .kpl-admin-pagination {
    display: grid;
    grid-template-columns: minmax(150px, 1fr) auto 128px;
    align-items: center;
    gap: 14px;
  }

  .kpl-admin-pagination-pages {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    width: 128px;
  }

  .kpl-admin-rows-select {
    outline: none;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .kpl-admin-rows-select:hover {
    border-color: #CBD5E1 !important;
  }

  .kpl-admin-rows-select:focus {
    border-color: #FB923C !important;
    box-shadow: 0 0 0 3px rgba(251, 146, 60, 0.16) !important;
  }

  .kpl-admin-page-btn {
    min-width: 28px;
    height: 28px;
    padding: 0 6px;
    border-radius: 7px;
    border: 1px solid #E2E8F0;
    background-color: #FFFFFF;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .kpl-admin-page-btn:hover:not(:disabled) {
    border-color: #FB923C;
    color: #EA580C;
  }

  .kpl-admin-page-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @keyframes kpl-live-ping {
    0% {
      transform: scale(0.95);
      opacity: 0.78;
    }
    75%, 100% {
      transform: scale(2.4);
      opacity: 0;
    }
  }

  .kpl-admin-live-ring {
    animation: kpl-live-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
  }

  .kpl-admin-activity-row {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    padding: 7px 9px;
    border-radius: 10px;
    border: 1px solid transparent;
    background-color: transparent;
    position: relative;
    z-index: 1;
    transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .kpl-admin-activity-row:hover,
  .kpl-admin-activity-row:focus-visible {
    background-color: #FFFBF7;
    border-color: #FED7AA;
    box-shadow: 0 4px 12px rgba(234, 88, 12, 0.09);
    outline: none;
  }

  .kpl-admin-activity-node {
    color: #EA580C;
    transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, color 0.18s ease, transform 0.18s ease;
  }

  .kpl-admin-activity-row:hover .kpl-admin-activity-node,
  .kpl-admin-activity-row:focus-visible .kpl-admin-activity-node {
    background: linear-gradient(135deg, #FFA229 0%, #EA580C 100%) !important;
    border-color: #FB923C !important;
    color: #FFFFFF !important;
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 4px 12px rgba(234, 88, 12, 0.28);
    transform: scale(1.06);
  }

  .kpl-admin-activity-row:hover .kpl-admin-activity-node svg,
  .kpl-admin-activity-row:focus-visible .kpl-admin-activity-node svg {
    color: #FFFFFF !important;
    stroke: #FFFFFF !important;
  }

  .kpl-admin-activity-arrow {
    opacity: 0;
    color: #EA580C;
    flex-shrink: 0;
    margin-top: 8px;
    transition: opacity 0.15s ease, transform 0.15s ease;
  }

  .kpl-admin-activity-row:hover .kpl-admin-activity-arrow,
  .kpl-admin-activity-row:focus-visible .kpl-admin-activity-arrow {
    opacity: 1;
    transform: translateX(1px);
  }

  .kpl-admin-mobile-toggle,
  .kpl-admin-mobile-close,
  .kpl-admin-mobile-backdrop {
    display: none;
  }

  @media (max-width: 1200px) {
    .kpl-admin-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kpl-admin-analytics-grid,
    .kpl-admin-bottom-grid,
    .kpl-admin-users-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 960px) {
    .kpl-admin-sidebar {
      position: fixed;
      left: 0;
      top: 0;
      bottom: 0;
      width: 252px !important;
      transform: translateX(-105%);
      transition: transform 0.24s ease;
    }
    .kpl-admin-collapse-btn {
      display: none;
    }
    .kpl-admin-sidebar.is-open {
      transform: translateX(0);
    }
    .kpl-admin-mobile-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.35);
      z-index: 35;
    }
    .kpl-admin-mobile-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      flex-shrink: 0;
    }
    .kpl-admin-mobile-close {
      display: inline-flex;
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 4px;
    }
  }

  @media (max-width: 720px) {
    .kpl-admin-pagination {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
    }
    .kpl-admin-pagination-pages {
      width: auto;
    }
  }

  @media (max-width: 640px) {
    .kpl-admin-kpi-grid {
      grid-template-columns: 1fr;
    }
    .kpl-admin-actions-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    .kpl-admin-user-meta {
      display: none;
    }
    .kpl-admin-profile-btn {
      padding: 4px 8px 4px 4px !important;
      gap: 6px !important;
    }
    .kpl-admin-hero-inner {
      flex-direction: column;
      align-items: flex-start !important;
    }
    .kpl-admin-hero-scrim {
      background: linear-gradient(90deg, rgba(255, 248, 240, 0.92) 0%, rgba(255, 248, 240, 0.78) 60%, rgba(255, 248, 240, 0.45) 100%) !important;
    }
  }
`;

const DEFAULT_ADMIN_PROFILE = {
  fullName: 'Admin User',
  role: 'System Administrator',
  email: 'admin@globallinktradesolutions.com',
  phone: '+91 40 2345 6789',
  department: 'Global Operations Desk',
  timezone: 'Asia/Kolkata (IST, UTC+05:30)',
};

const DEFAULT_ACCOUNT_PREFS = {
  showAlertBadge: true,
  emailDigest: false,
  compactDensity: false,
  soundAlerts: true,
  defaultTimeframe: 'Last 6 Months',
  sessionTimeout: '30 mins',
  currency: 'USD ($)',
  slaEscalations: true,
  dailyDigest: true,
};

const DEFAULT_ADMIN_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'At-Risk Partner SLA Escalation',
    message: 'ABC Logistics (PRT-1032) fell below 85% SLA on Singapore–JNPT feeder vessels.',
    category: 'Partners',
    severity: 'warning',
    timestamp: '12 mins ago',
    unread: true,
    targetTab: 'partners',
    targetSubTab: 'partners-analytics',
  },
  {
    id: 'notif-2',
    title: 'Priority FCL Booking Dispatched',
    message: 'Shipment SHP-2026-4412 (Maersk Line) cleared customs pre-check at Rotterdam.',
    category: 'Shipments',
    severity: 'success',
    timestamp: '38 mins ago',
    unread: true,
    targetTab: 'shipments',
    targetSubTab: 'shipments-active',
  },
  {
    id: 'notif-3',
    title: 'Enterprise Admin Security Login Verified',
    message: 'SSO session validated for admin@globallinktradesolutions.com from India Operations IP.',
    category: 'Security',
    severity: 'info',
    timestamp: '1 hr ago',
    unread: true,
    targetTab: 'settings',
    targetSubTab: 'settings-security',
  },
  {
    id: 'notif-4',
    title: 'New Corporate Customer KYB Approved',
    message: 'Global Imports Ltd tax & trade compliance documentation verified for credit tier upgrade.',
    category: 'System',
    severity: 'success',
    timestamp: '3 hrs ago',
    unread: false,
    targetTab: 'customers',
    targetSubTab: 'customers-view',
  },
  {
    id: 'notif-5',
    title: 'Carrier Tariff Schedule Synced',
    message: 'Q4 APAC–EU freight surcharge tables updated across 14 active carrier corridors.',
    category: 'Partners',
    severity: 'info',
    timestamp: 'Yesterday · 06:15 PM',
    unread: false,
    targetTab: 'partners',
    targetSubTab: 'partners-segments',
  },
];

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export const AdminPortal = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState(null);
  const [selectedKpiId, setSelectedKpiId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMainScrolled, setIsMainScrolled] = useState(false);
  const mainScrollRef = useRef(null);
  const shipmentSessionRef = useRef(null);
  const customerSessionRef = useRef(null);
  const partnerSessionRef = useRef(null);

  const [adminProfile, setAdminProfile] = useState(() =>
    loadStoredJson('kpl_admin_profile', DEFAULT_ADMIN_PROFILE)
  );
  const [accountPrefs, setAccountPrefs] = useState(() =>
    loadStoredJson('kpl_admin_prefs', DEFAULT_ACCOUNT_PREFS)
  );
  const [adminNotifications, setAdminNotifications] = useState(() => {
    try {
      const raw = localStorage.getItem('kpl_admin_notifications_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage fallback
    }
    return DEFAULT_ADMIN_NOTIFICATIONS;
  });

  const persistNotifications = (updater) => {
    setAdminNotifications((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem('kpl_admin_notifications_v1', JSON.stringify(next));
      } catch {
        // Ignore quota error
      }
      return next;
    });
  };

  const unreadNotifCount = adminNotifications.filter((n) => n.unread).length;

  const handleMarkAllNotificationsRead = () => {
    persistNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleToggleNotificationRead = (notifId) => {
    persistNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: !n.unread } : n))
    );
  };

  const handleDismissNotification = (notifId) => {
    persistNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  const handleClearReadNotifications = () => {
    persistNotifications((prev) => prev.filter((n) => n.unread));
  };

  const handleSaveProfile = (nextProfile) => {
    setAdminProfile(nextProfile);
    try {
      localStorage.setItem('kpl_admin_profile', JSON.stringify(nextProfile));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSavePrefs = (nextPrefs) => {
    setAccountPrefs(nextPrefs);
    try {
      localStorage.setItem('kpl_admin_prefs', JSON.stringify(nextPrefs));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSignOut = () => {
    try {
      sessionStorage.setItem('kpl_current_route', 'admin-login');
      localStorage.setItem('kpl_current_route', 'admin-login');
    } catch {
      // Ignore storage errors
    }
    if (onNavigate) onNavigate('admin-login');
  };

  const handleSelectNav = (tabId, subTabId = null) => {
    const matched = ADMIN_SIDEBAR_ITEMS.find((item) => item.id === tabId);
    const resolvedSubTab = subTabId ?? matched?.subItems?.[0]?.id ?? null;
    setActiveTab(tabId);
    setActiveSubTab(resolvedSubTab);
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    setIsMainScrolled(false);
  };

  const handleToggleKpi = (kpiId) => {
    setSelectedKpiId((prev) => (prev === kpiId ? null : kpiId));
  };

  const selectedKpiCard = ADMIN_KPI_CARDS.find((c) => c.id === selectedKpiId) || null;
  const activeNavMeta = ADMIN_SIDEBAR_ITEMS.find((item) => item.id === activeTab);
  const activeSubMeta = activeNavMeta?.subItems?.find((sub) => sub.id === activeSubTab);

  return (
    <div className="kpl-admin-shell">
      <style>{ADMIN_SCOPED_STYLES}</style>

      {/* Left Sidebar Navigation */}
      <AdminSidebar
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        onSelectTab={handleSelectNav}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNavigate={handleSignOut}
      />

      {/* Right Workspace Column */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflowX: 'clip',
        }}
      >
        {/* Subtle Warm Dotted World Map Watermark Behind Top Bar & Banner Area */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '250px',
            pointerEvents: 'none',
            zIndex: 0,
            overflow: 'hidden',
          }}
        >
          <img
            src="/KPL_Background_Fitted.png"
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
              opacity: 0.42,
              maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>

        {/* Top Utility Bar */}
        <AdminTopbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onSelectTab={handleSelectNav}
          onSelectDashboard={() => handleSelectNav('dashboard')}
          onNavigate={onNavigate}
          activeTab={activeTab}
          adminProfile={adminProfile}
          showAlertBadge={accountPrefs.showAlertBadge}
          notifications={adminNotifications}
          unreadNotifCount={unreadNotifCount}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onSignOut={handleSignOut}
          isScrolled={isMainScrolled}
          onTopbarWheel={(deltaY) => {
            if (mainScrollRef.current) {
              mainScrollRef.current.scrollTop += deltaY;
            }
          }}
        />

        {/* Main Scrollable Dashboard Content */}
        <main
          ref={mainScrollRef}
          className="kpl-admin-main-scroll"
          onScroll={(e) => {
            const scrolled = e.currentTarget.scrollTop > 4;
            if (scrolled !== isMainScrolled) setIsMainScrolled(scrolled);
          }}
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '16px 18px 24px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            overscrollBehavior: 'contain',
          }}
        >
          {activeTab === 'dashboard' ? (
            <>
              {/* Row 1: Welcome Back Hero Banner */}
              <section
                className="kpl-admin-card"
                style={{
                  position: 'relative',
                  minHeight: 'clamp(118px, 10vw, 168px)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  background:
                    'linear-gradient(90deg, #FBF6F1 0%, #FAF2EA 42%, #FFF6EC 100%)',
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
                {/* Featherlight Left Scrim to guarantee sharp contrast for Welcome Text */}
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
                        Welcome Back, Admin!
                      </h1>
                      <p
                        style={{
                          fontSize: '13.5px',
                          fontWeight: '400',
                          color: '#475569',
                          margin: '5px 0 0 0',
                        }}
                      >
                        Here's a quick overview of your KPL Logistics operations.
                      </p>
                    </div>
                  </div>

                  {/* Right Floating Date Pill */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background:
                        'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.88) 100%)',
                      backdropFilter: 'blur(16px) saturate(125%)',
                      WebkitBackdropFilter: 'blur(16px) saturate(125%)',
                      border: '1px solid rgba(255, 255, 255, 0.92)',
                      borderRadius: '14px',
                      padding: '10px 18px 10px 12px',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 1), 0 0 0 1px rgba(15, 23, 42, 0.06), 0 10px 24px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.04)',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF2F6 100%)',
                        border: '1px solid #E2E8F0',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Calendar size={17} color="#334155" strokeWidth={1.85} />
                    </div>
                    <div style={{ fontVariantNumeric: 'tabular-nums' }}>
                      <div
                        style={{
                          fontSize: '13.5px',
                          fontWeight: '700',
                          color: '#0F172A',
                          letterSpacing: '-0.015em',
                          lineHeight: 1.25,
                        }}
                      >
                        Monday, 28 Apr 2025
                      </div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '500',
                          color: '#475569',
                          letterSpacing: '0.005em',
                          marginTop: '3px',
                          lineHeight: 1.25,
                        }}
                      >
                        Last Login: 28 Apr 2025, 09:15 AM
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Row 2: 4 KPI Stat Cards */}
              <section aria-label="Operations Metrics" className="kpl-admin-kpi-grid">
                {ADMIN_KPI_CARDS.map((card) => (
                  <AdminKpiCard
                    key={card.id}
                    card={card}
                    isSelected={selectedKpiId === card.id}
                    onSelect={handleToggleKpi}
                  />
                ))}
              </section>

              <AnimatePresence>
                {selectedKpiCard && (
                  <AdminKpiBreakdownBar
                    key={selectedKpiCard.id}
                    card={selectedKpiCard}
                    onClose={() => setSelectedKpiId(null)}
                    onNavigateModule={handleSelectNav}
                  />
                )}
              </AnimatePresence>

              {/* Row 3: Shipment Trend Analysis + Global Trade Footprint */}
              <div className="kpl-admin-analytics-grid">
                <ShipmentTrendChart
                  focusedSeries={
                    selectedKpiCard?.seriesFocus || (accountPrefs.emailDigest ? 'exports' : null)
                  }
                  defaultTimeframe={accountPrefs.defaultTimeframe}
                />
                <GlobalTradeFootprintCard />
              </div>

              {/* Row 4: Recent Activities + Quick Actions + System Status */}
              <div className="kpl-admin-bottom-grid">
                <RecentActivitiesCard onViewAll={() => handleSelectNav('audit-logs')} />
                <QuickActionsCard onActionClick={handleSelectNav} />
                <SystemStatusCard />
              </div>
            </>
          ) : activeTab === 'users' ? (
            <AdminUserManagementSection
              activeSubTab={activeSubTab}
              onSelectSection={handleSelectNav}
            />
          ) : activeTab === 'shipments' ? (
            <AdminShipmentManagementSection
              activeSubTab={activeSubTab}
              onSelectSection={handleSelectNav}
              sessionCacheRef={shipmentSessionRef}
            />
          ) : activeTab === 'customers' ? (
            <AdminCustomerManagementSection
              activeSubTab={activeSubTab}
              onSelectSection={handleSelectNav}
              sessionCacheRef={customerSessionRef}
            />
          ) : activeTab === 'partners' ? (
            <AdminPartnerManagementSection
              activeSubTab={activeSubTab}
              onSelectSection={handleSelectNav}
              sessionCacheRef={partnerSessionRef}
            />
          ) : activeTab === 'reports' ? (
            <AdminReportsAnalyticsSection
              activeSubTab={activeSubTab}
              onSelectSection={handleSelectNav}
            />
          ) : activeTab === 'profile' || activeTab === 'settings' ? (
            <AdminAccountSection
              mode={activeTab === 'profile' ? 'profile' : activeSubTab || 'settings-general'}
              adminProfile={adminProfile}
              onSaveProfile={handleSaveProfile}
              accountPrefs={accountPrefs}
              onSavePrefs={handleSavePrefs}
              notifications={adminNotifications}
              unreadNotifCount={unreadNotifCount}
              onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
              onToggleNotificationRead={handleToggleNotificationRead}
              onDismissNotification={handleDismissNotification}
              onClearReadNotifications={handleClearReadNotifications}
              onSelectSection={handleSelectNav}
              onBackToDashboard={() => handleSelectNav('dashboard')}
            />
          ) : (
            <section
              className="kpl-admin-card"
              style={{
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', margin: 0 }}>
                {activeNavMeta ? activeNavMeta.label : 'Admin Section'}
                {activeSubMeta ? ` / ${activeSubMeta.label}` : ''}
              </h2>
              <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                This module workspace is ready to be implemented in the next step.
              </p>
              <button
                type="button"
                onClick={() => handleSelectNav('dashboard')}
                style={{
                  marginTop: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #FF7300 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '700',
                }}
              >
                <ArrowLeft size={14} />
                <span>Back to Dashboard</span>
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
