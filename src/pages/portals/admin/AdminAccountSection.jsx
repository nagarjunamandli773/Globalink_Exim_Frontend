import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import {
  User,
  Mail,
  Phone,
  Building,
  Globe,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Save,
  RotateCcw,
  Settings,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  Server,
  Bell,
  Lock,
  Smartphone,
  Clock,
  Check,
  Trash2,
  Search,
  Sparkles,
  Laptop,
  ArrowRight,
  Copy,
} from 'lucide-react';
import { AdminFloatingToast } from './AdminFloatingToast';
import { CustomerDropdown, isRandomOrRepetitiveText, validateBusinessEmail } from './AdminCustomerSubViews';

const PASSWORD_RULES = [
  { id: 'length', label: '8+ characters', test: (pw) => pw.length >= 8 },
  { id: 'upper', label: '1 uppercase (A-Z)', test: (pw) => /[A-Z]/.test(pw) },
  { id: 'lower', label: '1 lowercase (a-z)', test: (pw) => /[a-z]/.test(pw) },
  { id: 'number', label: '1 number (0-9)', test: (pw) => /[0-9]/.test(pw) },
  { id: 'special', label: '1 symbol (@#$%&*!)', test: (pw) => /[@#$%&*!]/.test(pw) },
];

const TIMEZONE_OPTIONS = [
  'Asia/Kolkata (IST, UTC+05:30)',
  'UTC (GMT, UTC+00:00)',
  'America/New_York (EST, UTC-05:00)',
  'Asia/Singapore (SGT, UTC+08:00)',
  'Europe/Amsterdam (CET, UTC+01:00)',
];

const PAGE_HERO_META = {
  profile: {
    title: 'My Profile',
    subtitle: 'View and manage your executive administrator identity, contact channels, and permissions.',
    Icon: User,
  },
  'settings-general': {
    title: 'Account Settings',
    subtitle: 'Customize Admin Portal telemetry preferences, notification routing, and API connectivity.',
    Icon: Settings,
  },
  'settings-notifications': {
    title: 'System Notifications',
    subtitle: 'Monitor real-time operational alerts, partner SLA escalations, and security events.',
    Icon: Bell,
  },
  'settings-security': {
    title: 'Change Password & Security',
    subtitle: 'Strengthen credential policies, manage two-factor authentication, and audit active sessions.',
    Icon: KeyRound,
  },
};

const ORANGE_KPI_THEME = {
  accent: '#EA580C',
  tint: '#FFF7ED',
  border: '#FDBA74',
  iconBg: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
};

const inputBaseStyle = {
  width: '100%',
  height: '42px',
  borderRadius: '10px',
  border: '1px solid #CBD5E1',
  backgroundColor: '#FFFFFF',
  padding: '0 14px 0 38px',
  fontSize: '13px',
  color: '#0F172A',
  outline: 'none',
  transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
};

const iconBadgeStyle = {
  position: 'absolute',
  left: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: '#64748B',
  pointerEvents: 'none',
};

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '700',
  color: '#334155',
  marginBottom: '6px',
};

function getInitials(fullName) {
  const parts = String(fullName || 'Admin User').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1]?.[0] || ''}`.toUpperCase();
}

const OrangeToggleSwitch = ({ checked, onChange, label, description, icon: Icon }) => (
  <label
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '14px',
      padding: '14px 16px',
      borderRadius: '12px',
      backgroundColor: checked ? '#FFFBF7' : '#FAFBFD',
      border: checked ? '1.5px solid #FDBA74' : '1px solid #E2E8F0',
      cursor: 'pointer',
      transition: 'border-color 0.18s ease, background-color 0.18s ease',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0 }}>
      {Icon && (
        <span
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '9px',
            backgroundColor: checked ? '#FFF7ED' : '#F1F5F9',
            border: checked ? '1px solid #FED7AA' : '1px solid #E2E8F0',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={15} color={checked ? '#EA580C' : '#64748B'} />
        </span>
      )}
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>{label}</div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', lineHeight: 1.4 }}>
          {description}
        </div>
      </div>
    </div>
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        style={{
          position: 'absolute',
          opacity: 0,
          width: '44px',
          height: '24px',
          margin: 0,
          cursor: 'pointer',
        }}
      />
      <span
        aria-hidden="true"
        style={{
          width: '44px',
          height: '24px',
          borderRadius: '9999px',
          background: checked
            ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)'
            : '#CBD5E1',
          padding: '2px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          transition: 'background 0.18s ease',
          boxShadow: checked ? '0 3px 8px rgba(234, 88, 12, 0.25)' : 'none',
        }}
      >
        <span
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.2)',
          }}
        />
      </span>
    </span>
  </label>
);

export const AdminAccountSection = ({
  mode = 'profile',
  adminProfile,
  onSaveProfile,
  accountPrefs,
  onSavePrefs,
  notifications = [],
  unreadNotifCount = 0,
  onMarkAllNotificationsRead,
  onToggleNotificationRead,
  onDismissNotification,
  onClearReadNotifications,
  onSelectSection,
  onBackToDashboard,
}) => {
  const normalizedMode = PAGE_HERO_META[mode] ? mode : 'settings-general';
  const heroCopy = PAGE_HERO_META[normalizedMode];

  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);
  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // 1. My Profile state
  const [profileForm, setProfileForm] = useState(adminProfile);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  useEffect(() => {
    setProfileForm(adminProfile);
  }, [adminProfile]);

  // 2. Account Settings state
  const [prefsForm, setPrefsForm] = useState(accountPrefs);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    setPrefsForm(accountPrefs);
  }, [accountPrefs]);

  // 3. Notifications page state
  const [notifCategory, setNotifCategory] = useState('All');
  const [notifUnreadOnly, setNotifUnreadOnly] = useState(false);
  const [notifSearch, setNotifSearch] = useState('');
  const [hoveredNotifKpi, setHoveredNotifKpi] = useState(null);
  const [selectedNotifKpi, setSelectedNotifKpi] = useState(null);

  // 4. Security & Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [lastPasswordChange, setLastPasswordChange] = useState('28 Apr 2025, 09:15 AM');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [activeSessions, setActiveSessions] = useState([
    {
      id: 'sess-current',
      device: 'Windows Desktop · Chrome 124',
      location: 'Hyderabad, India · 10.24.0.12',
      status: 'Current Session',
      current: true,
    },
    {
      id: 'sess-mobile',
      device: 'KPL Exim Mobile Companion · iOS',
      location: 'Singapore Operations Hub',
      status: 'Active 18 mins ago',
      current: false,
    },
  ]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaved(false);

    const nm = String(profileForm.fullName || '').trim();
    const rl = String(profileForm.role || '').trim();
    const em = String(profileForm.email || '').trim();

    if (!nm || nm.length < 2 || isRandomOrRepetitiveText(nm)) {
      setProfileError('Enter a valid administrator Full Name.');
      return;
    }
    if (!rl || isRandomOrRepetitiveText(rl)) {
      setProfileError('Enter a valid Designation / Role.');
      return;
    }
    const emailErr = validateBusinessEmail(em);
    if (emailErr) {
      setProfileError(emailErr);
      return;
    }

    onSaveProfile({
      ...profileForm,
      fullName: nm,
      role: rl,
      email: em,
      phone: String(profileForm.phone || '').trim(),
      department: String(profileForm.department || '').trim(),
    });
    setProfileSaved(true);
    showToast('Administrator profile changes saved across header & directory.');
  };

  const handlePrefsSubmit = (e) => {
    e.preventDefault();
    onSavePrefs(prefsForm);
    setPrefsSaved(true);
    showToast('Account settings & telemetry preferences saved cleanly.');
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    const unmet = PASSWORD_RULES.filter((r) => !r.test(newPassword));
    if (unmet.length > 0) {
      setPasswordError(`Password must satisfy: ${unmet.map((r) => r.label).join(', ')}.`);
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('New password must differ from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setLastPasswordChange(
      new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    );
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordSuccess('Administrator password updated for the active session.');
    showToast('Password updated and security session rotated.');
  };

  const passedRuleCount = PASSWORD_RULES.filter((r) => r.test(newPassword)).length;
  const strengthLabel =
    passedRuleCount === 0
      ? 'Not Set'
      : passedRuleCount <= 2
        ? 'Weak'
        : passedRuleCount <= 4
          ? 'Moderate'
          : 'Strong Enterprise';
  const strengthColor =
    passedRuleCount <= 2 ? '#DC2626' : passedRuleCount <= 4 ? '#EA580C' : '#16A34A';

  const filteredNotifications = useMemo(() => {
    const q = notifSearch.trim().toLowerCase();
    return notifications.filter((n) => {
      if (notifUnreadOnly && !n.unread) return false;
      if (selectedNotifKpi === 'unread' && !n.unread) return false;
      if (selectedNotifKpi === 'warning' && n.severity !== 'warning') return false;
      if (selectedNotifKpi === 'resolved' && n.unread) return false;
      if (notifCategory !== 'All' && n.category !== notifCategory) return false;
      if (q && !`${n.title} ${n.message} ${n.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [notifications, notifUnreadOnly, notifCategory, notifSearch, selectedNotifKpi]);

  const dedicatedNavPills = [
    { id: 'profile', tab: 'profile', subTab: null, label: 'My Profile', Icon: User },
    { id: 'settings-general', tab: 'settings', subTab: 'settings-general', label: 'Account Settings', Icon: Settings },
    { id: 'settings-notifications', tab: 'settings', subTab: 'settings-notifications', label: 'Notifications', badge: unreadNotifCount, Icon: Bell },
    { id: 'settings-security', tab: 'settings', subTab: 'settings-security', label: 'Change Password', Icon: KeyRound },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <style>{`
        .kpl-acct-two-col {
          display: grid;
          grid-template-columns: minmax(270px, 0.85fr) minmax(0, 1.55fr);
          gap: 16px;
          align-items: start;
        }
        .kpl-acct-two-col-wide-left {
          display: grid;
          grid-template-columns: minmax(0, 1.48fr) minmax(270px, 0.92fr);
          gap: 16px;
          align-items: start;
        }
        @media (max-width: 1080px) {
          .kpl-acct-two-col,
          .kpl-acct-two-col-wide-left {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* UNIFIED HERO BANNER WITH WEBSITE-ORANGE VERTICAL ACCENT LINE */}
      <section
        className="kpl-admin-card"
        style={{
          position: 'relative',
          minHeight: 'clamp(116px, 10vw, 156px)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(90deg, #FBF6F1 0%, #FAF2EA 42%, #FFF6EC 100%)',
          border: '1px solid #F3E2D2',
        }}
      >
        <img
          src={adminDashboardHeroBg}
          alt="KPL container vessel and port gantry cranes"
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
              'linear-gradient(90deg, rgba(255, 248, 240, 0.56) 0%, rgba(255, 248, 240, 0.28) 36%, rgba(255, 248, 240, 0) 56%)',
            pointerEvents: 'none',
          }}
        />

        <div
          className="kpl-admin-hero-inner"
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '4px',
                height: '48px',
                borderRadius: '9999px',
                background: 'linear-gradient(180deg, #FF7A00 0%, #EA580C 100%)',
                flexShrink: 0,
              }}
            />
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.18 }}>
                {heroCopy.title}
              </h1>
              <p style={{ fontSize: '13.5px', fontWeight: '500', color: '#475569', margin: '4px 0 0', lineHeight: 1.4 }}>
                {heroCopy.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 15px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #FED7AA',
              color: '#C2410C',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.12)',
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </section>

      {/* DEDICATED WORKSPACE PANEL */}
      <section
        id="kpl-admin-account-panel"
        className="kpl-admin-card"
        style={{
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          overflow: 'visible',
        }}
      >
        {/* TOP HEADER & DEDICATED PAGE SWITCHER PILLS */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            paddingBottom: '14px',
            borderBottom: '1px solid #EEF2F7',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <span
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #FF9524 0%, #EA580C 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 5px 12px rgba(234, 88, 12, 0.24)',
              }}
            >
              <heroCopy.Icon size={18} color="#FFFFFF" />
            </span>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', margin: 0 }}>
                {heroCopy.title}
              </h2>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '1px' }}>
                {adminProfile.email} · {adminProfile.role}
              </div>
            </div>
          </div>

          <nav aria-label="Admin Account Dedicated Views" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {dedicatedNavPills.map((pill) => {
              const active = normalizedMode === pill.id;
              const PillIcon = pill.Icon;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => onSelectSection?.(pill.tab, pill.subTab)}
                  style={{
                    padding: '7px 13px',
                    borderRadius: '9999px',
                    fontSize: '12px',
                    fontWeight: active ? '800' : '600',
                    color: active ? '#FFFFFF' : '#475569',
                    background: active ? 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)' : '#F8FAFC',
                    border: active ? '1px solid #EA580C' : '1px solid #E2E8F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: active ? '0 4px 12px rgba(234, 88, 12, 0.22)' : 'none',
                  }}
                >
                  <PillIcon size={13} />
                  <span>{pill.label}</span>
                  {typeof pill.badge === 'number' && pill.badge > 0 && (
                    <span
                      style={{
                        minWidth: '17px',
                        height: '17px',
                        padding: '0 5px',
                        borderRadius: '9999px',
                        background: active ? '#FFFFFF' : '#EA580C',
                        color: active ? '#EA580C' : '#FFFFFF',
                        fontSize: '10px',
                        fontWeight: '800',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {pill.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ================================================================
         * PAGE 1: MY PROFILE
         * ================================================================ */}
        {normalizedMode === 'profile' && (
          <div className="kpl-acct-two-col">
            {/* LEFT IDENTITY SUMMARY CARD */}
            <aside
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                boxShadow: '0 10px 26px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(135deg, #1E3A5F 0%, #102542 100%)',
                  padding: '20px 18px',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '19px',
                    fontWeight: '800',
                    color: '#FFFFFF',
                    boxShadow: '0 6px 14px rgba(234, 88, 12, 0.35)',
                    flexShrink: 0,
                  }}
                >
                  {getInitials(profileForm.fullName)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#FFFFFF' }}>
                      {profileForm.fullName || 'Admin User'}
                    </h3>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        background: 'rgba(34, 197, 94, 0.22)',
                        border: '1px solid rgba(74, 222, 128, 0.45)',
                        color: '#86EFAC',
                        fontSize: '10.5px',
                        fontWeight: '800',
                      }}
                    >
                      Active
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '3px' }}>
                    {profileForm.role || 'System Administrator'}
                  </div>
                </div>
              </div>

              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontSize: '12px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={14} color="#EA580C" />
                    <span style={{ fontWeight: '600', wordBreak: 'break-all' }}>{profileForm.email}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Phone size={14} color="#EA580C" />
                    <span style={{ fontWeight: '600' }}>{profileForm.phone || 'Not provided'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building size={14} color="#EA580C" />
                    <span style={{ fontWeight: '600' }}>{profileForm.department}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={14} color="#EA580C" />
                    <span style={{ fontWeight: '600' }}>{profileForm.timezone}</span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #EEF2F7', paddingTop: '12px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#0F172A', marginBottom: '7px' }}>
                    Assigned Portal Permissions
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {['Full Admin Access', 'Booking & SLA Override', 'Partner Governance', 'Audit Trail Export'].map((perm) => (
                      <span
                        key={perm}
                        style={{
                          padding: '3px 9px',
                          borderRadius: '9999px',
                          background: '#FFF7ED',
                          border: '1px solid #FED7AA',
                          color: '#C2410C',
                          fontSize: '11px',
                          fontWeight: '700',
                        }}
                      >
                        ✓ {perm}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT PROFILE EDITOR FORM */}
            <form
              onSubmit={handleProfileSubmit}
              style={{
                padding: '18px 20px',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                background: '#FAFBFD',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                Personal & Operations Identity Details
              </div>

              {profileError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: '12.5px', fontWeight: '600' }}>
                  <AlertCircle size={15} />
                  <span>{profileError}</span>
                </div>
              )}

              {profileSaved && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', fontSize: '12.5px', fontWeight: '600' }}>
                  <CheckCircle2 size={15} color="#10B981" />
                  <span>Administrator profile details updated.</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
                <div>
                  <label htmlFor="admin-prof-name" style={labelStyle}>Full Name *</label>
                  <div style={{ position: 'relative' }}>
                    <User size={15} style={iconBadgeStyle} />
                    <input
                      id="admin-prof-name"
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => {
                        setProfileSaved(false);
                        setProfileError('');
                        setProfileForm((prev) => ({ ...prev, fullName: e.target.value }));
                      }}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-prof-role" style={labelStyle}>Designation / Role *</label>
                  <div style={{ position: 'relative' }}>
                    <ShieldCheck size={15} style={iconBadgeStyle} />
                    <input
                      id="admin-prof-role"
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => {
                        setProfileSaved(false);
                        setProfileError('');
                        setProfileForm((prev) => ({ ...prev, role: e.target.value }));
                      }}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-prof-email" style={labelStyle}>Work Email *</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={15} style={iconBadgeStyle} />
                    <input
                      id="admin-prof-email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => {
                        setProfileSaved(false);
                        setProfileError('');
                        setProfileForm((prev) => ({ ...prev, email: e.target.value }));
                      }}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-prof-phone" style={labelStyle}>Contact Number</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={15} style={iconBadgeStyle} />
                    <input
                      id="admin-prof-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => {
                        setProfileSaved(false);
                        setProfileForm((prev) => ({ ...prev, phone: e.target.value }));
                      }}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-prof-dept" style={labelStyle}>Operations Desk / Department</label>
                  <div style={{ position: 'relative' }}>
                    <Building size={15} style={iconBadgeStyle} />
                    <input
                      id="admin-prof-dept"
                      type="text"
                      value={profileForm.department}
                      onChange={(e) => {
                        setProfileSaved(false);
                        setProfileForm((prev) => ({ ...prev, department: e.target.value }));
                      }}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div>
                  <CustomerDropdown
                    id="admin-prof-tz"
                    label="Preferred Timezone"
                    leadingIcon={Globe}
                    triggerAriaLabel="Select Administrator Timezone"
                    listboxAriaLabel="Timezone options"
                    value={profileForm.timezone}
                    options={TIMEZONE_OPTIONS}
                    isOpen={openDropdown === 'tz'}
                    onToggle={() => setOpenDropdown((p) => (p === 'tz' ? null : 'tz'))}
                    onSelect={(val) => {
                      setProfileSaved(false);
                      setProfileForm((prev) => ({ ...prev, timezone: val }));
                      setOpenDropdown(null);
                    }}
                    width="100%"
                    minWidth="100%"
                    portalMenu
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #E2E8F0', paddingTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileForm(adminProfile);
                    setProfileError('');
                    setProfileSaved(false);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 15px',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#475569',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  <Save size={14} />
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================================================================
         * PAGE 2: ACCOUNT SETTINGS
         * ================================================================ */}
        {normalizedMode === 'settings-general' && (
          <form onSubmit={handlePrefsSubmit} className="kpl-acct-two-col-wide-left">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {prefsSaved && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', fontSize: '12.5px', fontWeight: '600' }}>
                  <CheckCircle2 size={15} color="#10B981" />
                  <span>Account preferences saved and applied.</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px' }}>
                <OrangeToggleSwitch
                  checked={prefsForm.showAlertBadge}
                  onChange={(e) => {
                    setPrefsSaved(false);
                    setPrefsForm((p) => ({ ...p, showAlertBadge: e.target.checked }));
                  }}
                  label="Shipment Alert Badges"
                  description="Display real-time unread alert badge in top navigation bar"
                  icon={Bell}
                />
                <OrangeToggleSwitch
                  checked={prefsForm.emailDigest}
                  onChange={(e) => {
                    setPrefsSaved(false);
                    setPrefsForm((p) => ({ ...p, emailDigest: e.target.checked }));
                  }}
                  label="Auto-Focus Export Series"
                  description="Highlight Export trade lane telemetry curves automatically"
                  icon={Sparkles}
                />
                <OrangeToggleSwitch
                  checked={prefsForm.slaEscalations ?? true}
                  onChange={(e) => {
                    setPrefsSaved(false);
                    setPrefsForm((p) => ({ ...p, slaEscalations: e.target.checked }));
                  }}
                  label="Partner SLA Escalations"
                  description="Auto-flag freight partners below 90% corridor SLA compliance"
                  icon={AlertTriangle}
                />
                <OrangeToggleSwitch
                  checked={prefsForm.compactDensity ?? false}
                  onChange={(e) => {
                    setPrefsSaved(false);
                    setPrefsForm((p) => ({ ...p, compactDensity: e.target.checked }));
                  }}
                  label="Compact Directory Rows"
                  description="Fit more partner & shipment rows in fixed viewport tables"
                  icon={Settings}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#FAFBFD' }}>
                <div>
                  <CustomerDropdown
                    id="admin-pref-timeframe"
                    label="Default Trend Analysis Period"
                    triggerAriaLabel="Default Trend Analysis Period"
                    listboxAriaLabel="Period options"
                    value={prefsForm.defaultTimeframe || 'Last 6 Months'}
                    options={['Last 6 Months', 'Last 12 Months', 'Last Year']}
                    isOpen={openDropdown === 'prefPeriod'}
                    onToggle={() => setOpenDropdown((p) => (p === 'prefPeriod' ? null : 'prefPeriod'))}
                    onSelect={(v) => {
                      setPrefsSaved(false);
                      setPrefsForm((p) => ({ ...p, defaultTimeframe: v }));
                      setOpenDropdown(null);
                    }}
                    width="100%"
                    minWidth="100%"
                    portalMenu
                  />
                </div>
                <div>
                  <CustomerDropdown
                    id="admin-pref-currency"
                    label="Reporting Currency"
                    triggerAriaLabel="Reporting Currency"
                    listboxAriaLabel="Currency options"
                    value={prefsForm.currency || 'USD ($)'}
                    options={['USD ($)', 'INR (₹)', 'EUR (€)', 'SGD (S$)']}
                    isOpen={openDropdown === 'prefCurrency'}
                    onToggle={() => setOpenDropdown((p) => (p === 'prefCurrency' ? null : 'prefCurrency'))}
                    onSelect={(v) => {
                      setPrefsSaved(false);
                      setPrefsForm((p) => ({ ...p, currency: v }));
                      setOpenDropdown(null);
                    }}
                    width="100%"
                    minWidth="100%"
                    portalMenu
                  />
                </div>
                <div>
                  <CustomerDropdown
                    id="admin-pref-timeout"
                    label="Session Idle Lock"
                    triggerAriaLabel="Session Idle Lock"
                    listboxAriaLabel="Timeout options"
                    value={prefsForm.sessionTimeout || '30 mins'}
                    options={['15 mins', '30 mins', '60 mins']}
                    isOpen={openDropdown === 'prefTimeout'}
                    onToggle={() => setOpenDropdown((p) => (p === 'prefTimeout' ? null : 'prefTimeout'))}
                    onSelect={(v) => {
                      setPrefsSaved(false);
                      setPrefsForm((p) => ({ ...p, sessionTimeout: v }));
                      setOpenDropdown(null);
                    }}
                    width="100%"
                    minWidth="100%"
                    portalMenu
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 20px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    boxShadow: '0 6px 14px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  <Save size={14} />
                  <span>Save Preferences</span>
                </button>
              </div>
            </div>

            {/* RIGHT CONNECTED GATEWAYS & WORKSPACE HEALTH CARD */}
            <aside style={{ padding: '16px 18px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FAFBFD', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Server size={16} color="#EA580C" />
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Connected Portal Gateways
                </h3>
              </div>
              {[
                { ep: '/api/shipments', label: 'Booking & Tracking Proxy', status: 'Healthy · 24ms' },
                { ep: '/api/partners', label: 'Partner Directory & SLA Feed', status: 'Synced Live' },
                { ep: '/api/customers', label: 'Customer Ledger & Segments', status: 'Active' },
              ].map((gw) => (
                <div key={gw.ep} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>{gw.label}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace' }}>{gw.ep}</div>
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: '9999px', background: '#ECFDF5', color: '#15803D', fontSize: '10.5px', fontWeight: '700' }}>
                    {gw.status}
                  </span>
                </div>
              ))}
            </aside>
          </form>
        )}

        {/* ================================================================
         * PAGE 3: SYSTEM NOTIFICATIONS CENTER
         * ================================================================ */}
        {normalizedMode === 'settings-notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 4 ORANGE KPI SUMMARY CARDS */}
            <div className="kpl-admin-kpi-grid">
              {[
                { id: 'all', label: 'Total Alerts', val: notifications.length, sub: 'In notification feed', Icon: Bell },
                { id: 'unread', label: 'Unread Alerts', val: unreadNotifCount, sub: 'Require review', Icon: AlertCircle },
                { id: 'warning', label: 'SLA & Priority Warnings', val: notifications.filter((n) => n.severity === 'warning').length, sub: 'Operational escalations', Icon: AlertTriangle },
                { id: 'resolved', label: 'Reviewed / Read', val: notifications.filter((n) => !n.unread).length, sub: 'Cleared by Admin', Icon: CheckCircle2 },
              ].map((card) => {
                const sel = selectedNotifKpi === card.id;
                const hov = hoveredNotifKpi === card.id;
                const CardIcon = card.Icon;
                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    aria-pressed={sel}
                    whileHover={{ y: -2 }}
                    onMouseEnter={() => setHoveredNotifKpi(card.id)}
                    onMouseLeave={() => setHoveredNotifKpi(null)}
                    onClick={() => setSelectedNotifKpi((prev) => (prev === card.id ? null : card.id))}
                    style={{
                      padding: '13px 15px',
                      borderRadius: '14px',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '13px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      background: sel ? '#FFF7ED' : '#FFFFFF',
                      border: sel ? '1.5px solid #EA580C' : hov ? '1.5px solid #FDBA74' : '1px solid #E2E8F0',
                    }}
                  >
                    <span
                      style={{
                        position: 'relative',
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        background: ORANGE_KPI_THEME.iconBg,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        overflow: 'hidden',
                      }}
                    >
                      <AnimatePresence>
                        {hov && (
                          <motion.span
                            initial={{ x: '-120%', opacity: 0 }}
                            animate={{ x: '160%', opacity: [0, 0.72, 0] }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.52 }}
                            style={{ position: 'absolute', inset: 0, width: '65%', background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)' }}
                          />
                        )}
                      </AnimatePresence>
                      <CardIcon size={18} color="#FFFFFF" style={{ position: 'relative', zIndex: 1 }} />
                    </span>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>{card.label}</div>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A' }}>{card.val}</div>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>{card.sub}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* FILTER STRIP & FEED */}
            <div className="kpl-acct-two-col-wide-left">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                    {['All', 'Partners', 'Shipments', 'Security', 'System'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNotifCategory(cat)}
                        style={{
                          padding: '5px 11px',
                          borderRadius: '9999px',
                          border: notifCategory === cat ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                          background: notifCategory === cat ? '#FFF7ED' : '#FFFFFF',
                          color: notifCategory === cat ? '#EA580C' : '#475569',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setNotifUnreadOnly((p) => !p)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '9999px',
                        border: notifUnreadOnly ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                        background: notifUnreadOnly ? '#EFF6FF' : '#FFFFFF',
                        color: notifUnreadOnly ? '#2563EB' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Unread Only
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={13} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="text"
                        value={notifSearch}
                        onChange={(e) => setNotifSearch(e.target.value)}
                        placeholder="Search alerts..."
                        style={{ height: '33px', width: '160px', padding: '0 10px 0 28px', borderRadius: '9px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                      />
                    </div>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onMarkAllNotificationsRead?.();
                          showToast('All system notifications marked as read.');
                        }}
                        style={{ height: '33px', padding: '0 12px', borderRadius: '9px', border: '1px solid #FED7AA', background: '#FFF7ED', color: '#EA580C', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Mark All Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onClearReadNotifications?.();
                        showToast('Cleared reviewed notifications.');
                      }}
                      style={{ height: '33px', padding: '0 12px', borderRadius: '9px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Clear Read
                    </button>
                  </div>
                </div>

                {/* ALERT LIST */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                  {filteredNotifications.length === 0 ? (
                    <div style={{ padding: '32px 16px', textAlign: 'center', borderRadius: '12px', border: '1px dashed #CBD5E1', color: '#64748B', fontSize: '13px' }}>
                      No alerts match your current filter.
                    </div>
                  ) : (
                    filteredNotifications.map((item) => {
                      const sevColor =
                        item.severity === 'warning' ? '#EA580C' : item.severity === 'success' ? '#16A34A' : '#2563EB';
                      const sevBg =
                        item.severity === 'warning' ? '#FFF7ED' : item.severity === 'success' ? '#ECFDF5' : '#EFF6FF';
                      return (
                        <div
                          key={item.id}
                          style={{
                            padding: '13px 15px',
                            borderRadius: '12px',
                            border: item.unread ? '1.5px solid #FED7AA' : '1px solid #E2E8F0',
                            background: item.unread ? '#FFFBF7' : '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '11px', flex: 1, minWidth: '240px' }}>
                            <span style={{ width: '34px', height: '34px', borderRadius: '10px', background: sevBg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                              {item.severity === 'warning' ? (
                                <AlertTriangle size={16} color={sevColor} />
                              ) : item.severity === 'success' ? (
                                <CheckCircle2 size={16} color={sevColor} />
                              ) : (
                                <ShieldCheck size={16} color={sevColor} />
                              )}
                            </span>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: '#0F172A' }}>{item.title}</span>
                                <span style={{ padding: '1px 7px', borderRadius: '9999px', background: '#F1F5F9', fontSize: '10.5px', fontWeight: '700', color: '#475569' }}>
                                  {item.category}
                                </span>
                                {item.unread && (
                                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#EA580C' }} title="Unread alert" />
                                )}
                              </div>
                              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px', lineHeight: 1.45 }}>
                                {item.message}
                              </div>
                              <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '3px', fontWeight: '600' }}>
                                {item.timestamp}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                            {item.targetTab && (
                              <button
                                type="button"
                                onClick={() => onSelectSection?.(item.targetTab, item.targetSubTab)}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: '8px',
                                  border: '1px solid #FED7AA',
                                  background: '#FFF7ED',
                                  color: '#EA580C',
                                  fontSize: '11.5px',
                                  fontWeight: '700',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                Inspect <ArrowRight size={12} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleNotificationRead?.(item.id)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                background: '#FFFFFF',
                                color: '#334155',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              {item.unread ? 'Mark Read' : 'Unread'}
                            </button>
                            <button
                              type="button"
                              aria-label={`Dismiss ${item.title}`}
                              onClick={() => onDismissNotification?.(item.id)}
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
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* RIGHT ALERT DELIVERY PREFERENCES PANEL */}
              <aside style={{ padding: '16px 18px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FAFBFD', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                  Alert Delivery Preferences
                </h3>
                <OrangeToggleSwitch
                  checked={prefsForm.showAlertBadge}
                  onChange={(e) => {
                    const next = { ...prefsForm, showAlertBadge: e.target.checked };
                    setPrefsForm(next);
                    onSavePrefs(next);
                    showToast('Topbar badge alert visibility updated.');
                  }}
                  label="Show Header Alert Counter"
                  description="Display red unread dot badge over the navigation bell"
                  icon={Bell}
                />
                <OrangeToggleSwitch
                  checked={prefsForm.dailyDigest ?? true}
                  onChange={(e) => {
                    const next = { ...prefsForm, dailyDigest: e.target.checked };
                    setPrefsForm(next);
                    onSavePrefs(next);
                    showToast('Executive daily digest preference updated.');
                  }}
                  label="Daily Executive Digest"
                  description="Send 08:00 AM summary of shipments & flagged partner events"
                  icon={Mail}
                />
              </aside>
            </div>
          </div>
        )}

        {/* ================================================================
         * PAGE 4: CHANGE PASSWORD & SECURITY
         * ================================================================ */}
        {normalizedMode === 'settings-security' && (
          <div className="kpl-acct-two-col-wide-left">
            <form
              onSubmit={handlePasswordSubmit}
              style={{
                padding: '18px 20px',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                background: '#FAFBFD',
                display: 'flex',
                flexDirection: 'column',
                gap: '15px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', padding: '10px 13px', borderRadius: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0', fontSize: '12px', color: '#475569' }}>
                <span>Last password verification: <strong style={{ color: '#0F172A' }}>{lastPasswordChange}</strong></span>
                <span style={{ color: '#16A34A', fontWeight: '800' }}>● AES-256 Protected</span>
              </div>

              {passwordError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: '12.5px', fontWeight: '600' }}>
                  <AlertCircle size={15} />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', fontSize: '12.5px', fontWeight: '600' }}>
                  <CheckCircle2 size={15} color="#10B981" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div>
                <label htmlFor="admin-cur-pw" style={labelStyle}>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={15} style={iconBadgeStyle} />
                  <input
                    id="admin-cur-pw"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    style={{ ...inputBaseStyle, paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', border: 'none', background: 'transparent', cursor: 'pointer' }}
                  >
                    {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label htmlFor="admin-new-pw" style={{ ...labelStyle, marginBottom: 0 }}>New Password</label>
                  <span style={{ fontSize: '11.5px', fontWeight: '800', color: strengthColor }}>{strengthLabel}</span>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={iconBadgeStyle} />
                  <input
                    id="admin-new-pw"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Create strong password"
                    style={{ ...inputBaseStyle, paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', border: 'none', background: 'transparent', cursor: 'pointer' }}
                  >
                    {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* STRENGTH PROGRESS SEGMENTS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '5px', marginTop: '8px' }}>
                  {PASSWORD_RULES.map((_, idx) => (
                    <span
                      key={idx}
                      style={{
                        height: '4px',
                        borderRadius: '9999px',
                        background: idx < passedRuleCount ? strengthColor : '#E2E8F0',
                        transition: 'background 0.2s ease',
                      }}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                  {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(newPassword);
                    return (
                      <span
                        key={rule.id}
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          backgroundColor: met ? '#ECFDF5' : '#FFFFFF',
                          border: met ? '1px solid #A7F3D0' : '1px solid #E2E8F0',
                          color: met ? '#15803D' : '#64748B',
                        }}
                      >
                        {met ? '✓ ' : ''}
                        {rule.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="admin-confirm-pw" style={labelStyle}>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={15} style={iconBadgeStyle} />
                  <input
                    id="admin-confirm-pw"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    style={{ ...inputBaseStyle, paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'Hide confirmed password' : 'Show confirmed password'}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', border: 'none', background: 'transparent', cursor: 'pointer' }}
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '10px 20px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF7B24 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    boxShadow: '0 6px 14px rgba(234, 88, 12, 0.28)',
                  }}
                >
                  <ShieldCheck size={15} />
                  <span>Update Password</span>
                </button>
              </div>
            </form>

            {/* RIGHT 2FA & ACTIVE SESSIONS PANEL */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ padding: '16px 18px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FAFBFD', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Smartphone size={16} color="#EA580C" />
                  <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                    Multi-Factor Security (2FA)
                  </h3>
                </div>
                <OrangeToggleSwitch
                  checked={twoFactorEnabled}
                  onChange={(e) => {
                    setTwoFactorEnabled(e.target.checked);
                    showToast(`Two-Factor Authentication ${e.target.checked ? 'enabled' : 'disabled'}.`);
                  }}
                  label="Authenticator App 2FA"
                  description="Require TOTP verification for admin login & credit overrides"
                  icon={ShieldCheck}
                />
                {twoFactorEnabled && (
                  <button
                    type="button"
                    onClick={() => showToast('Recovery backup code KPL-9941-SEC copied.')}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '9px',
                      border: '1px solid #FED7AA',
                      background: '#FFFFFF',
                      color: '#EA580C',
                      fontSize: '12px',
                      fontWeight: '700',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Copy size={13} /> Copy Recovery Key (KPL-9941-SEC)
                  </button>
                )}
              </div>

              <div style={{ padding: '16px 18px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#FAFBFD', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Laptop size={15} color="#EA580C" />
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>Active Sessions</h3>
                  </div>
                  {activeSessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSessions((prev) => prev.filter((s) => s.current));
                        showToast('Signed out all secondary admin devices.');
                      }}
                      style={{ border: 'none', background: 'transparent', color: '#DC2626', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Sign Out Others
                    </button>
                  )}
                </div>

                {activeSessions.map((sess) => (
                  <div key={sess.id} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>{sess.device}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{sess.location}</div>
                    </div>
                    <span style={{ padding: '2px 8px', borderRadius: '9999px', background: sess.current ? '#ECFDF5' : '#FFF7ED', color: sess.current ? '#15803D' : '#EA580C', fontSize: '10.5px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                      {sess.status}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        )}
      </section>

      <AdminFloatingToast message={toastMsg} onDismiss={() => setToastMsg('')} />
    </div>
  );
};
