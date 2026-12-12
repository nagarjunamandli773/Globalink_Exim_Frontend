import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Download,
  Filter,
  Plus,
  Search,
  Calendar,
  Pencil,
  Eye,
  MoreVertical,
  BarChart2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  UserPlus,
  UserRound,
  ShieldCheck,
  KeyRound,
  Trash2,
  CheckCircle2,
  Mail,
  Building2,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import adminDashboardHeroBg from '../../../../Images/admin-dashboard-hero-bg.png';
import { buildSmoothSparkPaths } from './AdminDashboardWidgets';
import { AdminRolesPermissionsView } from './AdminRolesPermissionsView';
import { AdminUserActivityLogsView } from './AdminUserActivityLogsView';
import {
  USER_MANAGEMENT_KPI_CARDS,
  USER_ROLE_BADGE_STYLES,
  USER_AVATAR_THEMES,
  USER_DIRECTORY_SEED,
  USER_ACTIVITY_LOGS,
} from './adminData';

function getInitials(name) {
  const parts = (name || 'User').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const DEFAULT_ROLE_STYLE = { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' };
const ROLES_LIST = ['Administrator', 'Manager', 'Officer', 'Viewer', 'Partner Manager'];
const ACTIVITY_TONE_STYLES = {
  green: { bg: '#ECFDF5', color: '#15803D', border: '#BBF7D0' },
  blue: { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
  red: { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  orange: { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  slate: { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
};
const ACTIVITY_FILTERS = ['All', 'Accounts', 'Roles & Access'];

const DEPARTMENT_PRESETS = [
  'Operations',
  'IT & Security',
  'Logistics',
  'Reports',
  'Business Partner',
];

const ROLE_DESCRIPTIONS = {
  Administrator: 'Full platform governance, security policy & user access control.',
  Manager: 'Oversees daily logistics operations, schedules & team workflows.',
  Officer: 'Handles shipment documentation, customs filing & tracking updates.',
  Viewer: 'Read-only access to shipments, analytics & directory reports.',
  'Partner Manager': 'Manages external freight partners, vendors & SLA compliance.',
};

/**
 * Premium interactive modal dialog for viewing, editing, or creating a user entry without leaving the page.
 */
const UserActionModal = ({
  modalState,
  onClose,
  onSave,
  onSwitchToEdit,
  existingUsers = [],
}) => {
  const [name, setName] = useState(modalState?.user?.name || '');
  const [email, setEmail] = useState(modalState?.user?.email || '');
  const [role, setRole] = useState(modalState?.user?.role || 'Manager');
  const [department, setDepartment] = useState('Operations');
  const [customDepartment, setCustomDepartment] = useState('');
  const [status, setStatus] = useState(modalState?.user?.status || 'Active');
  const [error, setError] = useState('');
  const nameInputRef = useRef(null);
  const customDeptInputRef = useRef(null);

  const isOtherDepartment = department === '__other__';
  const resolvedDepartment = isOtherDepartment
    ? customDepartment.trim()
    : (department.trim() || 'Operations');

  useEffect(() => {
    if (!modalState) return undefined;
    const rawDept = (modalState.user?.department || 'Operations').trim();
    const matchedPreset = DEPARTMENT_PRESETS.find(
      (d) => d.toLowerCase() === rawDept.toLowerCase()
    );
    setName(modalState.user?.name || '');
    setEmail(modalState.user?.email || '');
    setRole(modalState.user?.role || 'Manager');
    setDepartment(matchedPreset || '__other__');
    setCustomDepartment(matchedPreset ? '' : rawDept);
    setStatus(modalState.user?.status || 'Active');
    setError('');

    if (modalState.mode === 'add' || modalState.mode === 'edit') {
      const raf = requestAnimationFrame(() => {
        nameInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [modalState?.mode, modalState?.user?.id]);

  useEffect(() => {
    if (!modalState) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalState, onClose]);

  if (!modalState) return null;

  const isAdd = modalState.mode === 'add';
  const isEdit = modalState.mode === 'edit';
  const isViewOnly = modalState.mode === 'view';

  const hasChanges = isEdit && Boolean(modalState.user) && (
    name.trim() !== (modalState.user.name || '').trim() ||
    email.trim().toLowerCase() !== (modalState.user.email || '').trim().toLowerCase() ||
    role !== modalState.user.role ||
    (resolvedDepartment || 'Operations') !== (modalState.user.department || 'Operations').trim() ||
    status !== modalState.user.status
  );

  const heading = isAdd
    ? 'Add New User'
    : isEdit
      ? 'Edit User Details'
      : 'User Details';

  const subtitle = isAdd
    ? 'Create a portal account and configure role access.'
    : isEdit
      ? 'Update directory profile, role assignment, or status.'
      : 'Inspect portal user credentials, role, and directory status.';

  const HeaderIcon = isAdd ? UserPlus : isEdit ? Pencil : UserRound;
  const previewRoleStyle = USER_ROLE_BADGE_STYLES[role] || DEFAULT_ROLE_STYLE;
  const previewAvatarTheme = USER_AVATAR_THEMES[role] || USER_AVATAR_THEMES.Administrator;
  const isPreviewActive = status === 'Active';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isViewOnly) {
      onClose();
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid full name and email address.');
      return;
    }
    const isDuplicate = existingUsers.some(
      (u) => u.id !== modalState.user?.id && u.email.toLowerCase() === cleanEmail
    );
    if (isDuplicate) {
      setError('A user with this email address already exists in the directory.');
      return;
    }
    if (isOtherDepartment && !customDepartment.trim()) {
      setError('Please enter a new department name or select an existing department.');
      customDeptInputRef.current?.focus();
      return;
    }
    onSave({
      id: modalState.user?.id,
      name: name.trim(),
      email: email.trim(),
      role,
      department: resolvedDepartment || 'Operations',
      status,
    });
  };

  const controlBaseStyle = {
    width: '100%',
    height: '40px',
    padding: '0 12px 0 36px',
    borderRadius: '11px',
    border: isViewOnly ? '1px solid #E8EDF4' : '1px solid #CBD5E1',
    fontSize: '13px',
    fontWeight: '500',
    color: isViewOnly ? '#334155' : '#0F172A',
    backgroundColor: isViewOnly ? '#F8FAFC' : '#FFFFFF',
    cursor: isViewOnly ? 'default' : 'text',
    outline: 'none',
    transition: 'border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease',
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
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
      <style>{`
        .kpl-um-field:focus {
          border-color: #FB923C !important;
          box-shadow: 0 0 0 3.5px rgba(251, 146, 60, 0.16) !important;
          background-color: #FFFFFF !important;
        }
        .kpl-um-field:not(:disabled):hover {
          border-color: #CBD5E1;
        }
        .kpl-um-close-btn:hover {
          background-color: #FFF7ED !important;
          border-color: #FED7AA !important;
          color: #EA580C !important;
        }
        .kpl-um-chip:hover {
          border-color: #FDBA74 !important;
          background-color: #FFF7ED !important;
          color: #C2410C !important;
        }
        .kpl-um-secondary-btn:hover {
          background-color: #F8FAFC !important;
          border-color: #CBD5E1 !important;
          color: #0F172A !important;
        }
        .kpl-um-primary-btn:hover {
          filter: brightness(1.04);
          box-shadow: 0 8px 20px rgba(234, 88, 12, 0.34) !important;
          transform: translateY(-1px);
        }
      `}</style>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 430, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid rgba(226, 232, 240, 0.95)',
          boxShadow:
            '0 28px 64px rgba(15, 23, 42, 0.24), 0 8px 24px rgba(234, 88, 12, 0.08)',
        }}
      >
        {/* Branded Header */}
        <div
          style={{
            position: 'relative',
            padding: '18px 20px 16px 20px',
            borderBottom: '1px solid #F3E5D8',
            background: 'linear-gradient(135deg, #FFFBF7 0%, #FFF4E8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 58%, #EA580C 100%)',
                boxShadow:
                  'inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 6px 14px rgba(234, 88, 12, 0.26)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <HeaderIcon size={18} color="#FFFFFF" strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3
                  style={{
                    fontSize: '16px',
                    fontWeight: '800',
                    color: '#0F172A',
                    letterSpacing: '-0.015em',
                    margin: 0,
                    lineHeight: 1.2,
                  }}
                >
                  {heading}
                </h3>
                {!isAdd && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontSize: '10.5px',
                      fontWeight: '700',
                      backgroundColor: isEdit ? '#FFF7ED' : '#F1F5F9',
                      color: isEdit ? '#C2410C' : '#475569',
                      border: isEdit ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                    }}
                  >
                    {isEdit ? 'Editing' : 'View Only'}
                  </span>
                )}
              </div>
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#64748B',
                  margin: '3px 0 0 0',
                  lineHeight: 1.35,
                }}
              >
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="kpl-um-close-btn"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              flexShrink: 0,
              transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
            }}
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: '18px 20px', display: 'grid', gap: '14px' }}>
            {/* Live User Identity Preview Card */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '11px 13px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #FAFBFD 0%, #F8FAFC 100%)',
                border: '1px solid #E2E8F0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <span
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: previewAvatarTheme.bg,
                      color: previewAvatarTheme.color,
                      border: `1.5px solid ${previewAvatarTheme.border}`,
                      fontSize: '13px',
                      fontWeight: '800',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {getInitials(name || 'New User')}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      right: '-1px',
                      bottom: '-1px',
                      width: '11px',
                      height: '11px',
                      borderRadius: '50%',
                      backgroundColor: isPreviewActive ? '#16A34A' : '#EF4444',
                      border: '2px solid #FFFFFF',
                    }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: '700',
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {name.trim() || 'New Portal User'}
                  </div>
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: '#64748B',
                      marginTop: '1px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {email.trim() || 'user@kpl.com'} · {resolvedDepartment || 'New Department'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    height: '22px',
                    padding: '0 9px',
                    borderRadius: '9999px',
                    backgroundColor: previewRoleStyle.bg,
                    color: previewRoleStyle.color,
                    border: `1px solid ${previewRoleStyle.border}`,
                    fontSize: '10.5px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {role}
                </span>
                <span
                  style={{
                    height: '22px',
                    padding: '0 9px',
                    borderRadius: '9999px',
                    backgroundColor: isPreviewActive ? '#ECFDF5' : '#FEF2F2',
                    border: isPreviewActive ? '1px solid #BBF7D0' : '1px solid #FECACA',
                    color: isPreviewActive ? '#15803D' : '#DC2626',
                    fontSize: '10.5px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span
                    style={{
                      width: '5.5px',
                      height: '5.5px',
                      borderRadius: '50%',
                      backgroundColor: isPreviewActive ? '#16A34A' : '#EF4444',
                    }}
                  />
                  <span>{status}</span>
                </span>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label
                htmlFor="kpl-um-name"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '5px',
                }}
              >
                <span>Full Name</span>
                {!isViewOnly && (
                  <span style={{ fontSize: '10.5px', fontWeight: '500', color: '#94A3B8' }}>
                    Required
                  </span>
                )}
              </label>
              <div style={{ position: 'relative' }}>
                <UserRound
                  size={15}
                  color="#94A3B8"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  ref={nameInputRef}
                  id="kpl-um-name"
                  type="text"
                  autoFocus={isAdd || isEdit}
                  value={name}
                  disabled={isViewOnly}
                  placeholder="e.g. Priya Sharma"
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  className="kpl-um-field"
                  style={controlBaseStyle}
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="kpl-um-email"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '5px',
                }}
              >
                <span>Email Address</span>
                {!isViewOnly && (
                  <span style={{ fontSize: '10.5px', fontWeight: '500', color: '#94A3B8' }}>
                    Corporate Login ID
                  </span>
                )}
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={15}
                  color="#94A3B8"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="kpl-um-email"
                  type="email"
                  value={email}
                  disabled={isViewOnly}
                  placeholder="e.g. priya.sharma@kpl.com"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  className="kpl-um-field"
                  style={controlBaseStyle}
                />
              </div>
            </div>

            {/* Role + Interactive Status Toggle */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.08fr 0.92fr', gap: '12px' }}>
              <div>
                <label
                  htmlFor="kpl-um-role"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: '5px',
                  }}
                >
                  Role
                </label>
                <div style={{ position: 'relative' }}>
                  <ShieldCheck
                    size={15}
                    color="#EA580C"
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <select
                    id="kpl-um-role"
                    value={role}
                    disabled={isViewOnly}
                    onChange={(e) => setRole(e.target.value)}
                    className="kpl-um-field"
                    style={{
                      ...controlBaseStyle,
                      paddingRight: '32px',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      cursor: isViewOnly ? 'default' : 'pointer',
                    }}
                  >
                    {ROLES_LIST.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    color="#64748B"
                    style={{
                      position: 'absolute',
                      right: '11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <span
                  id="kpl-um-status-label"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#334155',
                    marginBottom: '5px',
                  }}
                >
                  Account Status
                </span>
                <div
                  id="kpl-um-status"
                  role="group"
                  aria-labelledby="kpl-um-status-label"
                  style={{
                    height: '40px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '4px',
                    padding: '3px',
                    borderRadius: '11px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {['Active', 'Inactive'].map((opt) => {
                    const isSelected = status === opt;
                    const isGreen = opt === 'Active';
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isViewOnly}
                        aria-pressed={isSelected}
                        onClick={() => setStatus(opt)}
                        style={{
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: isSelected ? '700' : '600',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          backgroundColor: isSelected
                            ? isGreen
                              ? '#ECFDF5'
                              : '#FEF2F2'
                            : 'transparent',
                          color: isSelected
                            ? isGreen
                              ? '#15803D'
                              : '#DC2626'
                            : '#64748B',
                          border: isSelected
                            ? isGreen
                              ? '1px solid #BBF7D0'
                              : '1px solid #FECACA'
                            : '1px solid transparent',
                          boxShadow: isSelected ? '0 1px 3px rgba(15, 23, 42, 0.05)' : 'none',
                          cursor: isViewOnly ? 'default' : 'pointer',
                        }}
                      >
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: isSelected
                              ? isGreen
                                ? '#16A34A'
                                : '#EF4444'
                              : '#CBD5E1',
                          }}
                        />
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Role Scope Helper */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 11px',
                borderRadius: '10px',
                backgroundColor: '#FFFBF7',
                border: '1px solid #FFEDD5',
                fontSize: '11.5px',
                color: '#7C2D12',
                lineHeight: 1.35,
              }}
            >
              <ShieldCheck size={14} color="#EA580C" style={{ flexShrink: 0 }} />
              <span>{ROLE_DESCRIPTIONS[role] || ROLE_DESCRIPTIONS.Manager}</span>
            </div>

            {/* Department Dropdown + Other Option */}
            <div>
              <label
                htmlFor="kpl-um-dept"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#334155',
                  marginBottom: '5px',
                }}
              >
                <span>Department</span>
                {!isViewOnly && (
                  <span style={{ fontSize: '10.5px', fontWeight: '500', color: isOtherDepartment ? '#EA580C' : '#94A3B8' }}>
                    {isOtherDepartment ? 'Custom Department' : 'Select department'}
                  </span>
                )}
              </label>
              <div style={{ position: 'relative' }}>
                <Building2
                  size={15}
                  color={isViewOnly ? '#94A3B8' : '#EA580C'}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <select
                  id="kpl-um-dept"
                  value={department}
                  disabled={isViewOnly}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setDepartment(nextVal);
                    if (error) setError('');
                    if (nextVal === '__other__') {
                      requestAnimationFrame(() => customDeptInputRef.current?.focus());
                    } else {
                      setCustomDepartment('');
                    }
                  }}
                  className="kpl-um-field"
                  style={{
                    ...controlBaseStyle,
                    paddingRight: '32px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    cursor: isViewOnly ? 'default' : 'pointer',
                  }}
                >
                  {DEPARTMENT_PRESETS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                  <option value="__other__">Other</option>
                </select>
                <ChevronDown
                  size={14}
                  color="#64748B"
                  style={{
                    position: 'absolute',
                    right: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              {isOtherDepartment && (
                <div style={{ position: 'relative', marginTop: '8px' }}>
                  <Plus
                    size={14}
                    color={isViewOnly ? '#94A3B8' : '#EA580C'}
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    ref={customDeptInputRef}
                    id="kpl-um-dept-custom"
                    type="text"
                    value={customDepartment}
                    disabled={isViewOnly}
                    placeholder="Enter new department name (e.g. Customs)"
                    onChange={(e) => {
                      setCustomDepartment(e.target.value);
                      if (error) setError('');
                    }}
                    className="kpl-um-field"
                    style={{
                      ...controlBaseStyle,
                      paddingRight: isViewOnly ? '12px' : '34px',
                      borderColor: isViewOnly ? '#E8EDF4' : '#FB923C',
                      backgroundColor: isViewOnly ? '#F8FAFC' : '#FFFBF7',
                    }}
                  />
                  {!isViewOnly && (
                    <button
                      type="button"
                      aria-label="Back to department list"
                      title="Choose from department list"
                      onClick={() => {
                        setDepartment(DEPARTMENT_PRESETS[0]);
                        setCustomDepartment('');
                        if (error) setError('');
                      }}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '22px',
                        height: '22px',
                        borderRadius: '6px',
                        backgroundColor: '#FFF7ED',
                        color: '#C2410C',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={12.5} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Polished Action Footer */}
          <div
            style={{
              padding: '13px 20px',
              backgroundColor: '#FAFBFD',
              borderTop: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: isEdit && hasChanges ? '600' : '500',
                color: isEdit && hasChanges ? '#C2410C' : '#64748B',
              }}
            >
              {isViewOnly
                ? 'Click Edit User to make changes'
                : isEdit
                  ? hasChanges
                    ? 'Unsaved edits ready to save'
                    : 'Update any field above'
                  : 'Changes sync immediately'}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
              <button
                key="um-btn-cancel"
                type="button"
                onClick={onClose}
                className="kpl-um-secondary-btn"
                style={{
                  padding: '8px 15px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: '600',
                  transition: 'all 0.15s ease',
                }}
              >
                {isViewOnly ? 'Close' : 'Cancel'}
              </button>
              {isViewOnly ? (
                <button
                  key="um-btn-switch-edit"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSwitchToEdit?.();
                  }}
                  className="kpl-um-primary-btn"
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
                    transition: 'all 0.16s ease',
                  }}
                >
                  <Pencil size={13} />
                  <span>Edit User</span>
                </button>
              ) : (
                <button
                  key="um-btn-submit"
                  type="submit"
                  className="kpl-um-primary-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 17px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    boxShadow: '0 4px 14px rgba(234, 88, 12, 0.28)',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {isAdd ? <UserPlus size={14} /> : <CheckCircle2 size={14} />}
                  <span>{isAdd ? 'Create User' : 'Save Changes'}</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
};

/**
 * Interactive KPI stat card for User Management with living animated sparkline wave,
 * cursor data scrubber, glossy 3D icon sweep, and click-to-filter table linkage.
 */
const UserManagementKpiCard = ({ card, idx, liveValue, isSelected, onSelect }) => {
  const Icon = card.icon;
  const spark = buildSmoothSparkPaths(card.sparkPoints);
  const [hovered, setHovered] = useState(false);
  const [scrubIndex, setScrubIndex] = useState(null);

  const isDown = card.trendDirection === 'down';
  const isNeutral = card.trendDirection === 'neutral';
  const history = card.monthlyHistory || [];
  const activeHistory = scrubIndex !== null ? history[scrubIndex] : null;
  const mappedCoordIdx =
    scrubIndex !== null && history.length > 1
      ? Math.round((scrubIndex / (history.length - 1)) * (spark.coords.length - 1))
      : spark.coords.length - 1;
  const activeDot = spark.coords[mappedCoordIdx];

  const trendBadgePalette = isDown
    ? { bg: '#FEF2F2', border: '#FECACA', color: '#DC2626', prefix: '↓' }
    : isNeutral
      ? { bg: '#F8FAFC', border: '#E2E8F0', color: '#475569', prefix: '•' }
      : { bg: '#ECFDF5', border: '#BBF7D0', color: '#15803D', prefix: '↑' };

  const handleSparkMove = (e) => {
    if (!history.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 0.999);
    setScrubIndex(Math.floor(ratio * history.length));
  };

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setScrubIndex(null);
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.992 }}
      aria-pressed={isSelected}
      aria-label={`${card.title}: ${liveValue || card.value}, ${card.change}. Click to filter table.`}
      className="kpl-admin-card"
      style={{
        width: '100%',
        padding: '16px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '104px',
        textAlign: 'left',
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
            ? '0 14px 28px rgba(234, 88, 12, 0.12), inset 0 1px 0 #FFFFFF'
            : '0 4px 20px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
        transition: 'border-color 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      {/* Left 3D Medallion + Metric Values */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', zIndex: 1 }}>
        <div
          style={{
            position: 'relative',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FFA229 0%, #FF6B00 65%, #EA580C 100%)',
            boxShadow: hovered || isSelected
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

          <Icon
            size={22}
            color="#FFFFFF"
            strokeWidth={2.05}
            style={{
              position: 'relative',
              zIndex: 1,
              filter: 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))',
            }}
          />
        </div>

        <div>
          <div
            style={{
              fontSize: '12.5px',
              fontWeight: '600',
              color: hovered || isSelected ? '#9A3412' : '#475569',
              transition: 'color 0.18s ease',
            }}
          >
            {card.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
            <motion.span
              key={liveValue || card.value}
              initial={{ y: 3, opacity: 0.65 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              style={{
                fontSize: '24px',
                fontWeight: '800',
                color: '#0F172A',
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {liveValue || card.value}
            </motion.span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                color: trendBadgePalette.color,
                backgroundColor: trendBadgePalette.bg,
                border: `1px solid ${trendBadgePalette.border}`,
                borderRadius: '9999px',
                padding: '1px 7px',
                lineHeight: 1.45,
                whiteSpace: 'nowrap',
              }}
            >
              {trendBadgePalette.prefix} {card.change}
            </span>
          </div>
          <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B', marginTop: '3px' }}>
            {card.comparison}
          </div>
        </div>
      </div>

      {/* Top-Right Scrub Tooltip or Filter Status Pill */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          right: '11px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {activeHistory ? (
          <span
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: '#9A3412',
              backgroundColor: '#FFF3E6',
              border: '1px solid #FCD9BA',
              borderRadius: '9999px',
              padding: '2px 7px',
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 6px rgba(234, 88, 12, 0.08)',
            }}
          >
            {activeHistory.label} · {activeHistory.value}
          </span>
        ) : (
          <span
            style={{
              fontSize: '10px',
              fontWeight: '700',
              color: isSelected ? '#FFFFFF' : '#EA580C',
              backgroundColor: isSelected ? '#FF7A00' : '#FFF7ED',
              border: isSelected ? '1px solid #FF7A00' : '1px solid #FED7AA',
              borderRadius: '9999px',
              padding: '2px 8px',
              opacity: isSelected || hovered ? 1 : 0,
              transition: 'opacity 0.18s ease',
            }}
          >
            {isSelected ? 'Filtering' : 'Filter'}
          </span>
        )}
      </div>

      {/* Bottom-Right Interactive Animated Sparkline Graph */}
      <div
        data-kpl-sparkline="true"
        onMouseMove={handleSparkMove}
        onMouseLeave={() => setScrubIndex(null)}
        style={{
          position: 'absolute',
          right: '4px',
          bottom: 0,
          width: `${spark.width}px`,
          height: '52px',
          display: 'flex',
          alignItems: 'flex-end',
          zIndex: 2,
          cursor: 'crosshair',
        }}
      >
        <svg
          width={spark.width}
          height={spark.height}
          viewBox={`0 0 ${spark.width} ${spark.height}`}
          aria-hidden="true"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={`kplUmSpark-${idx}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="#FB923C"
                stopOpacity={hovered || isSelected ? 0.38 : 0.24}
              />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.01" />
            </linearGradient>

            <linearGradient id={`kplUmAreaMaskGrad-${idx}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="24%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
            <mask id={`kplUmAreaMask-${idx}`}>
              <rect
                x="0"
                y="0"
                width={spark.width}
                height={spark.height}
                fill={`url(#kplUmAreaMaskGrad-${idx})`}
              />
            </mask>

            <linearGradient
              id={`kplUmLineGrad-${idx}`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2={spark.width}
              y2="0"
            >
              <stop offset="0%" stopColor={hovered || isSelected ? '#F97316' : '#FDBA74'} />
              <stop offset="30%" stopColor={hovered || isSelected ? '#F97316' : '#FB923C'} />
              <stop offset="50%" stopColor={hovered || isSelected ? '#C2410C' : '#EA580C'} />
              <stop offset="70%" stopColor={hovered || isSelected ? '#F97316' : '#FB923C'} />
              <stop offset="100%" stopColor={hovered || isSelected ? '#F97316' : '#FDBA74'} />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from={`-${spark.width} 0`}
                to={`${spark.width} 0`}
                dur={hovered ? '2.2s' : '3.4s'}
                repeatCount="indefinite"
              />
            </linearGradient>
          </defs>

          <motion.path
            d={spark.area}
            fill={`url(#kplUmSpark-${idx})`}
            mask={`url(#kplUmAreaMask-${idx})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: idx * 0.08 }}
          />

          <motion.path
            d={spark.line}
            fill="none"
            stroke={`url(#kplUmLineGrad-${idx})`}
            strokeWidth={hovered || isSelected ? '2.25' : '1.95'}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, delay: idx * 0.08, ease: 'easeOut' }}
            style={{
              filter: hovered || isSelected ? 'drop-shadow(0 2px 5px rgba(234, 88, 12, 0.22))' : 'none',
              transition: 'stroke-width 0.2s ease, filter 0.2s ease',
            }}
          />

          {activeDot && scrubIndex !== null && (
            <line
              x1={activeDot.x}
              y1={4}
              x2={activeDot.x}
              y2={spark.height}
              stroke="#FB923C"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}

          {activeDot && (
            <>
              <motion.circle
                cx={activeDot.x}
                cy={activeDot.y}
                r={hovered || isSelected ? 4.2 : 3.6}
                fill="#FF7A00"
                initial={{ scale: 1, fillOpacity: 0.34 }}
                animate={{
                  scale: [1, 1.8, 1],
                  fillOpacity: [0.34, 0.04, 0.34],
                }}
                transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                style={{ transformOrigin: `${activeDot.x}px ${activeDot.y}px` }}
              />
              <circle
                cx={activeDot.x}
                cy={activeDot.y}
                r={hovered || isSelected ? 3.1 : 2.5}
                fill="#EA580C"
                stroke="#FFFFFF"
                strokeWidth="1.35"
              />
            </>
          )}
        </svg>
      </div>
    </motion.button>
  );
};

/**
 * Replicated User Management page with hero header, KPI spark cards, filterable user directory table,
 * User Activity timeline, and Secure & Trusted card while preserving overall Admin shell behavior.
 */
export const AdminUserManagementSection = ({ activeSubTab, onSelectSection }) => {
  const [users, setUsers] = useState(USER_DIRECTORY_SEED);
  const [activities, setActivities] = useState(USER_ACTIVITY_LOGS);
  const [sessionActivities, setSessionActivities] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [dateWindow, setDateWindow] = useState('Last 30 Days');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [activeKpiId, setActiveKpiId] = useState(null);
  const [modalState, setModalState] = useState(null);
  const [openRowMenuId, setOpenRowMenuId] = useState(null);
  const [activityFilter, setActivityFilter] = useState('All');
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);
  const noticeTimerRef = useRef(null);
  const tableScrollRef = useRef(null);
  const pendingRoleFilterRef = useRef(null);
  const rbacSessionRef = useRef(null);

  useEffect(() => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTop = 0;
    }
  }, [currentPage, rowsPerPage]);

  const showNotice = (message) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setStatusNotice(message);
    noticeTimerRef.current = setTimeout(() => {
      setStatusNotice(null);
    }, 3400);
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-kpl-row-menu]')) {
        setOpenRowMenuId(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpenRowMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (activeSubTab !== 'users-roles' && activeSubTab !== 'users-activity') {
      if (pendingRoleFilterRef.current) {
        const nextRole = pendingRoleFilterRef.current;
        pendingRoleFilterRef.current = null;
        setRoleFilter(nextRole);
        setShowFilterBar(true);
        setActiveKpiId(nextRole === 'Administrator' ? 'admins' : null);
      } else {
        setRoleFilter('All Roles');
        setActiveKpiId(null);
      }
      setStatusFilter('All Status');
    }
    setCurrentPage(1);
  }, [activeSubTab]);

  const filteredUsers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const maxDays =
      dateWindow === 'Last 7 Days' ? 7 : dateWindow === 'Last 30 Days' ? 30 : dateWindow === 'Last 90 Days' ? 90 : Infinity;

    return users.filter((u) => {
      if (roleFilter !== 'All Roles' && u.role !== roleFilter) return false;
      if (statusFilter !== 'All Status' && u.status !== statusFilter) return false;
      if (u.daysAgo > maxDays) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.role.toLowerCase().includes(q) &&
        !u.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, searchText, roleFilter, statusFilter, dateWindow]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  const activeFilterCount = [
    searchText.trim() !== '',
    roleFilter !== 'All Roles',
    statusFilter !== 'All Status',
    dateWindow !== 'Last 30 Days',
  ].filter(Boolean).length;

  const totalDelta = users.length - USER_DIRECTORY_SEED.length;
  const displayTotalCount =
    activeFilterCount === 0 ? Math.max(0, 248 + totalDelta) : filteredUsers.length;
  const startEntry = filteredUsers.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endEntry = Math.min(safePage * rowsPerPage, filteredUsers.length);

  const seedActiveCount = USER_DIRECTORY_SEED.filter((u) => u.status === 'Active').length;
  const seedInactiveCount = USER_DIRECTORY_SEED.length - seedActiveCount;
  const seedAdminCount = USER_DIRECTORY_SEED.filter((u) => u.role === 'Administrator').length;
  const currActiveCount = users.filter((u) => u.status === 'Active').length;
  const currInactiveCount = users.length - currActiveCount;
  const currAdminCount = users.filter((u) => u.role === 'Administrator').length;
  const liveKpiValues = {
    'total-users': String(Math.max(0, 248 + totalDelta)),
    'active-users': String(Math.max(0, 226 + (currActiveCount - seedActiveCount))),
    'inactive-users': String(Math.max(0, 22 + (currInactiveCount - seedInactiveCount))),
    admins: String(Math.max(0, 12 + (currAdminCount - seedAdminCount))),
  };

  const handleKpiSelect = (card) => {
    if (activeKpiId === card.id) {
      setActiveKpiId(null);
      setRoleFilter('All Roles');
      setStatusFilter('All Status');
    } else {
      setActiveKpiId(card.id);
      setRoleFilter(card.filterPreset.role);
      setStatusFilter(card.filterPreset.status);
    }
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchText('');
    setRoleFilter('All Roles');
    setStatusFilter('All Status');
    setDateWindow('Last 30 Days');
    setActiveKpiId(null);
    setCurrentPage(1);
    showNotice('Filters cleared');
  };

  const handleFilterButtonClick = () => {
    setShowFilterBar((prev) => !prev);
  };

  const handleExportCsv = () => {
    const header = 'ID,Name,Email,Role,Department,Status,Last Login\n';
    const body = filteredUsers
      .map((u) => `${u.id},"${u.name}","${u.email}","${u.role}","${u.department}","${u.status}","${u.lastLogin}"`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kpl-users-export.csv';
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`Exported ${filteredUsers.length} user${filteredUsers.length === 1 ? '' : 's'} to CSV`);
  };

  const handleSaveUser = (payload) => {
    const nowLabel = '28 Apr 2025, 02:30 PM';
    if (payload.id) {
      const prevUser = users.find((u) => u.id === payload.id);
      setUsers((prev) =>
        prev.map((u) => (u.id === payload.id ? { ...u, ...payload } : u))
      );
      const statusChanged = prevUser && prevUser.status !== payload.status;
      const roleChanged = prevUser && prevUser.role !== payload.role;
      const entry = {
        id: `uact-${Date.now()}`,
        title: statusChanged
          ? payload.status === 'Active'
            ? 'User activated'
            : 'User deactivated'
          : roleChanged
            ? 'Role updated'
            : 'Profile updated',
        subject: roleChanged
          ? `${payload.name} - ${payload.role}`
          : `${payload.name} - ${payload.department}`,
        userName: payload.name,
        timestamp: nowLabel,
        category: roleChanged ? 'Roles & Access' : 'Accounts',
        badge: statusChanged
          ? payload.status === 'Active'
            ? 'Active'
            : 'Paused'
          : roleChanged
            ? 'Role'
            : 'Updated',
        tone: statusChanged ? (payload.status === 'Active' ? 'green' : 'red') : roleChanged ? 'blue' : 'orange',
        icon: UserRound,
      };
      setActivities((prev) => [entry, ...prev.slice(0, 4)]);
      setSessionActivities((prev) => [entry, ...prev]);
      showNotice(`Updated details for ${payload.name}`);
    } else {
      const nextId = users.reduce((maxId, u) => Math.max(maxId, u.id), 0) + 1;
      setUsers((prev) => [
        { ...payload, id: nextId, lastLogin: nowLabel, daysAgo: 0 },
        ...prev,
      ]);
      const entry = {
        id: `uact-${Date.now()}`,
        title: 'New user added',
        subject: payload.name,
        userName: payload.name,
        timestamp: nowLabel,
        category: 'Accounts',
        badge: 'Added',
        tone: 'green',
        icon: UserPlus,
      };
      setActivities((prev) => [entry, ...prev.slice(0, 4)]);
      setSessionActivities((prev) => [entry, ...prev]);
      setCurrentPage(1);
      showNotice(`Added user ${payload.name}`);
    }
    setModalState(null);
  };

  const handleToggleUserStatus = (user) => {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    const entry = {
      id: `uact-${Date.now()}`,
      title: nextStatus === 'Active' ? 'Permissions updated' : 'User deactivated',
      subject: user.name,
      userName: user.name,
      timestamp: '28 Apr 2025, 02:32 PM',
      category: nextStatus === 'Active' ? 'Roles & Access' : 'Accounts',
      badge: nextStatus === 'Active' ? 'Policy' : 'Paused',
      tone: nextStatus === 'Active' ? 'orange' : 'red',
      icon: nextStatus === 'Active' ? ShieldCheck : Users,
    };
    setActivities((prev) => [entry, ...prev.slice(0, 4)]);
    setSessionActivities((prev) => [entry, ...prev]);
    setOpenRowMenuId(null);
    showNotice(`${user.name} marked ${nextStatus}`);
  };

  const handleSendResetLink = (user) => {
    setOpenRowMenuId(null);
    showNotice(`Password reset link sent to ${user.email}`);
  };

  const handleDeleteUser = (user) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    const entry = {
      id: `uact-${Date.now()}`,
      title: 'User removed',
      subject: user.name,
      userName: user.name,
      timestamp: '28 Apr 2025, 02:35 PM',
      category: 'Accounts',
      badge: 'Removed',
      tone: 'red',
      icon: Trash2,
    };
    setActivities((prev) => [entry, ...prev.slice(0, 4)]);
    setSessionActivities((prev) => [entry, ...prev]);
    setOpenRowMenuId(null);
    showNotice(`Removed ${user.name} from directory`);
  };

  const visibleActivities =
    activityFilter === 'All'
      ? activities
      : activities.filter((item) => item.category === activityFilter);

  const handleActivityInspect = (item) => {
    const targetName = (item.userName || item.subject || '').toLowerCase();
    const matched = users.find((u) => u.name.toLowerCase() === targetName);
    if (matched) {
      setModalState({ mode: 'view', user: matched });
    } else {
      showNotice(`${item.userName || item.subject} was removed from active directory`);
    }
  };

  const toolbarControlStyle = {
    height: '36px',
    borderRadius: '9px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    fontSize: '12.5px',
    fontWeight: '500',
    color: '#334155',
    padding: '0 10px',
    outline: 'none',
  };

  if (activeSubTab === 'users-roles') {
    return (
      <AdminRolesPermissionsView
        users={users}
        liveTotalUsers={223 + users.length}
        sessionCacheRef={rbacSessionRef}
        onInspectRoleUsers={(roleName) => {
          pendingRoleFilterRef.current = roleName;
          onSelectSection?.('users', 'users-manage');
        }}
      />
    );
  }

  if (activeSubTab === 'users-activity') {
    return (
      <>
        <AdminUserActivityLogsView
          users={users}
          sessionActivities={sessionActivities}
          onInspectUser={(matchedUser) => setModalState({ mode: 'view', user: matchedUser })}
        />
        <UserActionModal
          modalState={modalState}
          existingUsers={users}
          onClose={() => setModalState(null)}
          onSave={handleSaveUser}
          onSwitchToEdit={() =>
            setModalState((prev) => (prev?.user ? { mode: 'edit', user: prev.user } : null))
          }
        />
      </>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Row 1: User Management Hero Header Banner */}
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
        {/* Right-Anchored Container Ship & Port Cranes Backdrop */}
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
        {/* Featherlight Left Scrim Ensuring Sharp Title Readability */}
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
                User Management
              </h1>
              <p
                style={{
                  fontSize: '13.5px',
                  fontWeight: '400',
                  color: '#475569',
                  margin: '5px 0 0 0',
                }}
              >
                Manage users, assign roles and monitor access activity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: 4 Interactive Animated KPI Stat Cards */}
      <section aria-label="User Directory Metrics" className="kpl-admin-kpi-grid">
        {USER_MANAGEMENT_KPI_CARDS.map((card, idx) => (
          <UserManagementKpiCard
            key={card.id}
            card={card}
            idx={idx}
            liveValue={liveKpiValues[card.id]}
            isSelected={activeKpiId === card.id}
            onSelect={handleKpiSelect}
          />
        ))}
      </section>

      {/* Row 3: Manage Users Grid and User Activity Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key="users-manage-grid"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="kpl-admin-users-grid"
        >
            {/* Left Main Card: Manage Users */}
            <section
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
              {/* Card Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <Users size={18} color="#EA580C" strokeWidth={2.2} />
                  <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A', margin: 0 }}>
                    Manage Users
                  </h2>
                  {statusNotice && (
                    <span
                      role="status"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#15803D',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #BBF7D0',
                        borderRadius: '9999px',
                        padding: '2px 9px',
                      }}
                    >
                      <CheckCircle2 size={12} color="#16A34A" />
                      <span>{statusNotice}</span>
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="kpl-admin-um-btn"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 12px',
                      borderRadius: '9px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: '600',
                    }}
                  >
                    <Download size={14} color="#64748B" />
                    <span>Export Users</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFilterButtonClick}
                    aria-expanded={showFilterBar}
                    className="kpl-admin-um-btn"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 12px',
                      borderRadius: '9px',
                      border:
                        showFilterBar || activeFilterCount > 0
                          ? '1px solid #FED7AA'
                          : '1px solid #E2E8F0',
                      backgroundColor:
                        showFilterBar || activeFilterCount > 0 ? '#FFF7ED' : '#FFFFFF',
                      color:
                        showFilterBar || activeFilterCount > 0 ? '#C2410C' : '#334155',
                      fontSize: '12.5px',
                      fontWeight: '600',
                    }}
                  >
                    <Filter
                      size={14}
                      color={showFilterBar || activeFilterCount > 0 ? '#EA580C' : '#64748B'}
                    />
                    <span>Filter</span>
                    {activeFilterCount > 0 && (
                      <span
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
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalState({ mode: 'add', user: null })}
                    className="kpl-admin-um-btn"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '9px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #FF7A1A 0%, #EA580C 100%)',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      boxShadow: '0 4px 12px rgba(234, 88, 12, 0.24)',
                    }}
                  >
                    <Plus size={14} strokeWidth={2.5} />
                    <span>Add New User</span>
                  </button>
                </div>
              </div>

              {/* Search & Dropdown Filters Toolbar (Revealed when clicking Filter) */}
              <AnimatePresence initial={false}>
                  {showFilterBar && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -4 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                          paddingTop: '2px',
                        }}
                      >
                        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '180px' }}>
                          <Search
                            size={15}
                            color="#94A3B8"
                            style={{
                              position: 'absolute',
                              left: '12px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              pointerEvents: 'none',
                            }}
                          />
                          <input
                            type="text"
                            value={searchText}
                            onChange={(e) => {
                              setSearchText(e.target.value);
                              setCurrentPage(1);
                            }}
                            placeholder="Search by name, email or role..."
                            aria-label="Search users"
                            style={{
                              ...toolbarControlStyle,
                              width: '100%',
                              paddingLeft: '34px',
                              paddingRight: searchText ? '30px' : '10px',
                              backgroundColor: '#F8FAFC',
                            }}
                          />
                          {searchText && (
                            <button
                              type="button"
                              aria-label="Clear search"
                              onClick={() => {
                                setSearchText('');
                                setCurrentPage(1);
                              }}
                              style={{
                                position: 'absolute',
                                right: '8px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#64748B',
                              }}
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>

                        <select
                          aria-label="Filter by role"
                          value={roleFilter}
                          onChange={(e) => {
                            setRoleFilter(e.target.value);
                            setActiveKpiId(null);
                            setCurrentPage(1);
                          }}
                          style={toolbarControlStyle}
                        >
                          <option value="All Roles">All Roles</option>
                          {ROLES_LIST.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label="Filter by status"
                          value={statusFilter}
                          onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setActiveKpiId(null);
                            setCurrentPage(1);
                          }}
                          style={toolbarControlStyle}
                        >
                          <option value="All Status">All Status</option>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>

                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            ...toolbarControlStyle,
                            padding: '0 8px 0 10px',
                          }}
                        >
                          <Calendar size={14} color="#64748B" />
                          <select
                            aria-label="Filter by date range"
                            value={dateWindow}
                            onChange={(e) => {
                              setDateWindow(e.target.value);
                              setCurrentPage(1);
                            }}
                            style={{
                              border: 'none',
                              backgroundColor: 'transparent',
                              fontSize: '12.5px',
                              fontWeight: '500',
                              color: '#334155',
                              outline: 'none',
                            }}
                          >
                            <option value="Last 7 Days">Last 7 Days</option>
                            <option value="Last 30 Days">Last 30 Days</option>
                            <option value="Last 90 Days">Last 90 Days</option>
                            <option value="All Time">All Time</option>
                          </select>
                        </div>

                        {activeFilterCount > 0 && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            aria-label="Reset active filters"
                            style={{
                              height: '36px',
                              padding: '0 10px',
                              borderRadius: '9px',
                              border: '1px solid #FED7AA',
                              backgroundColor: '#FFF7ED',
                              color: '#C2410C',
                              fontSize: '12px',
                              fontWeight: '700',
                            }}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              {/* Users Data Table */}
                    <div
                      ref={tableScrollRef}
                      className="kpl-admin-table-scroll"
                      style={{
                        overflowX: 'auto',
                        overflowY: 'auto',
                        height: '330px',
                        minHeight: '330px',
                        maxHeight: '330px',
                        overscrollBehavior: 'contain',
                      }}
                    >
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          tableLayout: 'fixed',
                          minWidth: '690px',
                        }}
                      >
                        <colgroup>
                          <col style={{ width: '4%' }} />
                          <col style={{ width: '23.5%' }} />
                          <col style={{ width: '15.5%' }} />
                          <col style={{ width: '14.5%' }} />
                          <col style={{ width: '11%' }} />
                          <col style={{ width: '19%' }} />
                          <col style={{ width: '12.5%' }} />
                        </colgroup>
                        <thead>
                          <tr
                            style={{
                              backgroundColor: '#FAFBFD',
                              textAlign: 'left',
                            }}
                          >
                            {['#', 'User Details', 'Role', 'Department', 'Status', 'Last Login', 'Actions'].map(
                              (col) => (
                                <th
                                  key={col}
                                  style={{
                                    padding:
                                      col === 'Actions' || col === '#'
                                        ? '10px 4px'
                                        : col === 'Last Login'
                                        ? '10px 8px 10px 5px'
                                        : '10px 5px',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    color: '#334155',
                                    textAlign: col === 'Actions' ? 'center' : 'left',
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
                              )
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedUsers.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                style={{
                                  padding: '28px 12px',
                                  textAlign: 'center',
                                  fontSize: '13px',
                                  color: '#64748B',
                                }}
                              >
                                <div>No users match the selected filters.</div>
                                <button
                                  type="button"
                                  onClick={handleResetFilters}
                                  style={{
                                    marginTop: '8px',
                                    padding: '5px 12px',
                                    borderRadius: '8px',
                                    backgroundColor: '#FFF7ED',
                                    border: '1px solid #FED7AA',
                                    color: '#C2410C',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                  }}
                                >
                                  Reset Filters
                                </button>
                              </td>
                            </tr>
                          ) : (
                            paginatedUsers.map((user, idx) => {
                              const rowNum = (safePage - 1) * rowsPerPage + idx + 1;
                              const roleStyle = USER_ROLE_BADGE_STYLES[user.role] || DEFAULT_ROLE_STYLE;
                              const avatarStyle = USER_AVATAR_THEMES[user.role] || USER_AVATAR_THEMES.Administrator;
                              const isActiveUser = user.status === 'Active';

                              return (
                                <tr
                                  key={user.id}
                                  className="kpl-admin-user-row"
                                  style={{
                                    borderBottom: '1px solid #F1F5F9',
                                  }}
                                >
                                  <td
                                    style={{
                                      padding: '11px 4px',
                                      fontSize: '12.5px',
                                      fontWeight: '600',
                                      color: '#475569',
                                      fontVariantNumeric: 'tabular-nums',
                                    }}
                                  >
                                    {rowNum}
                                  </td>

                                  <td style={{ padding: '11px 5px' }}>
                                    <button
                                      type="button"
                                      onClick={() => setModalState({ mode: 'view', user })}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        width: '100%',
                                        minWidth: 0,
                                        textAlign: 'left',
                                        background: 'none',
                                        padding: 0,
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: '34px',
                                          height: '34px',
                                          borderRadius: '50%',
                                          backgroundColor: avatarStyle.bg,
                                          color: avatarStyle.color,
                                          border: `1px solid ${avatarStyle.border}`,
                                          fontSize: '11.5px',
                                          fontWeight: '800',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          flexShrink: 0,
                                        }}
                                      >
                                        {getInitials(user.name)}
                                      </span>
                                      <div style={{ minWidth: 0, flex: 1 }}>
                                        <div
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
                                          {user.name}
                                        </div>
                                        <div
                                          style={{
                                            fontSize: '11.5px',
                                            color: '#64748B',
                                            lineHeight: 1.25,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                          }}
                                        >
                                          {user.email}
                                        </div>
                                      </div>
                                    </button>
                                  </td>

                                  <td style={{ padding: '11px 5px', whiteSpace: 'nowrap' }}>
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        padding: '3px 8px',
                                        borderRadius: '7px',
                                        backgroundColor: roleStyle.bg,
                                        color: roleStyle.color,
                                        border: `1px solid ${roleStyle.border}`,
                                        fontSize: '11px',
                                        fontWeight: '700',
                                      }}
                                    >
                                      {user.role}
                                    </span>
                                  </td>

                                  <td
                                    style={{
                                      padding: '11px 5px',
                                      fontSize: '12px',
                                      fontWeight: '500',
                                      color: '#334155',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {user.department}
                                  </td>

                                  <td style={{ padding: '11px 5px', whiteSpace: 'nowrap' }}>
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        padding: '3px 8px',
                                        borderRadius: '9999px',
                                        backgroundColor: isActiveUser ? '#ECFDF5' : '#FEF2F2',
                                        border: isActiveUser ? '1px solid #BBF7D0' : '1px solid #FECACA',
                                        color: isActiveUser ? '#15803D' : '#DC2626',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: '6px',
                                          height: '6px',
                                          borderRadius: '50%',
                                          backgroundColor: isActiveUser ? '#16A34A' : '#EF4444',
                                        }}
                                      />
                                      <span>{user.status}</span>
                                    </span>
                                  </td>

                                  <td
                                    style={{
                                      padding: '11px 8px 11px 5px',
                                      fontSize: '11.5px',
                                      fontWeight: '500',
                                      color: '#475569',
                                      whiteSpace: 'nowrap',
                                      fontVariantNumeric: 'tabular-nums',
                                    }}
                                  >
                                    {user.lastLogin}
                                  </td>

                                  <td style={{ padding: '11px 4px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <div
                                      data-kpl-row-menu={user.id}
                                      style={{
                                        position: 'relative',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '2px',
                                      }}
                                    >
                                      <button
                                        type="button"
                                        aria-label={`Edit ${user.name}`}
                                        title="Edit user"
                                        className="kpl-admin-table-action-btn"
                                        onClick={() => {
                                          setOpenRowMenuId(null);
                                          setModalState({ mode: 'edit', user });
                                        }}
                                      >
                                        <Pencil size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`View ${user.name}`}
                                        title="View user"
                                        className="kpl-admin-table-action-btn"
                                        onClick={() => {
                                          setOpenRowMenuId(null);
                                          setModalState({ mode: 'view', user });
                                        }}
                                      >
                                        <Eye size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`More actions for ${user.name}`}
                                        aria-expanded={openRowMenuId === user.id}
                                        aria-haspopup="menu"
                                        title="More actions"
                                        className="kpl-admin-table-action-btn"
                                        onClick={() =>
                                          setOpenRowMenuId((prev) => (prev === user.id ? null : user.id))
                                        }
                                      >
                                        <MoreVertical size={14} />
                                      </button>

                                      {openRowMenuId === user.id && (
                                        <div
                                          role="menu"
                                          aria-label={`Actions for ${user.name}`}
                                          style={{
                                            position: 'absolute',
                                            right: 0,
                                            ...(paginatedUsers.length >= 3 && idx >= paginatedUsers.length - 2
                                              ? { bottom: 'calc(100% + 4px)' }
                                              : { top: 'calc(100% + 4px)' }),
                                            minWidth: '164px',
                                            backgroundColor: '#FFFFFF',
                                            border: '1px solid #E2E8F0',
                                            borderRadius: '11px',
                                            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.16)',
                                            padding: '5px',
                                            zIndex: 35,
                                            textAlign: 'left',
                                          }}
                                        >
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="kpl-admin-dropdown-item"
                                            style={{ padding: '6px 8px', fontSize: '12px' }}
                                            onClick={() => {
                                              setOpenRowMenuId(null);
                                              setModalState({ mode: 'view', user });
                                            }}
                                          >
                                            <Eye size={13} color="#EA580C" />
                                            <span>View Details</span>
                                          </button>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="kpl-admin-dropdown-item"
                                            style={{ padding: '6px 8px', fontSize: '12px' }}
                                            onClick={() => {
                                              setOpenRowMenuId(null);
                                              setModalState({ mode: 'edit', user });
                                            }}
                                          >
                                            <Pencil size={13} color="#EA580C" />
                                            <span>Edit User</span>
                                          </button>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="kpl-admin-dropdown-item"
                                            style={{ padding: '6px 8px', fontSize: '12px' }}
                                            onClick={() => handleToggleUserStatus(user)}
                                          >
                                            <ShieldCheck size={13} color="#EA580C" />
                                            <span>{isActiveUser ? 'Deactivate User' : 'Activate User'}</span>
                                          </button>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="kpl-admin-dropdown-item"
                                            style={{ padding: '6px 8px', fontSize: '12px' }}
                                            onClick={() => handleSendResetLink(user)}
                                          >
                                            <KeyRound size={13} color="#EA580C" />
                                            <span>Send Reset Link</span>
                                          </button>
                                          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px 4px' }} />
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="kpl-admin-dropdown-item kpl-admin-dropdown-danger"
                                            style={{ padding: '6px 8px', fontSize: '12px' }}
                                            onClick={() => handleDeleteUser(user)}
                                          >
                                            <Trash2 size={13} color="#DC2626" />
                                            <span>Remove User</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Footer */}
                    <div
                      className="kpl-admin-pagination"
                      style={{
                        marginTop: 'auto',
                        paddingTop: '4px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#475569',
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Showing {startEntry} - {endEntry} of {displayTotalCount} users
                      </span>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '12px', color: '#64748B' }}>Rows per page:</span>
                        <select
                          aria-label="Rows per page"
                          value={rowsPerPage}
                          className="kpl-admin-rows-select"
                          onChange={(e) => {
                            setRowsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          style={{
                            border: '1px solid #E2E8F0',
                            borderRadius: '7px',
                            padding: '4px 6px',
                            fontSize: '12px',
                            fontWeight: '600',
                            color: '#334155',
                            backgroundColor: '#FFFFFF',
                            cursor: 'pointer',
                          }}
                        >
                          {[5, 10, 25].map((size) => (
                            <option key={size} value={size}>
                              {size}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="kpl-admin-pagination-pages">
                        <button
                          type="button"
                          aria-label="Previous page"
                          title="Previous page"
                          disabled={safePage === 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="kpl-admin-page-btn"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <span
                          aria-live="polite"
                          style={{
                            minWidth: '54px',
                            height: '28px',
                            padding: '0 8px',
                            borderRadius: '7px',
                            backgroundColor: '#FFF7ED',
                            border: '1px solid #FED7AA',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            color: '#C2410C',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '3px',
                            fontVariantNumeric: 'tabular-nums',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span>{safePage}</span>
                          <span style={{ color: '#9A3412', opacity: 0.6, fontWeight: '600' }}>/</span>
                          <span style={{ color: '#64748B', fontWeight: '600' }}>{totalPages}</span>
                        </span>
                        <button
                          type="button"
                          aria-label="Next page"
                          title="Next page"
                          disabled={safePage === totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="kpl-admin-page-btn"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Right Side Column: Interactive User Activity Feed */}
                  <section
                    aria-label="User Activity Feed"
                    className="kpl-admin-card"
                    style={{
                      padding: '18px 18px 12px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      minWidth: 0,
                      height: '100%',
                      border:
                        activeSubTab === 'users-activity'
                          ? '1.5px solid #FB923C'
                          : '1px solid #EFECE8',
                      boxShadow:
                        activeSubTab === 'users-activity'
                          ? '0 8px 24px rgba(234, 88, 12, 0.12)'
                          : '0 4px 20px rgba(15, 23, 42, 0.04)',
                      transition: 'border-color 0.18s ease, box-shadow 0.2s ease',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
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
                          <BarChart2 size={14} color="#EA580C" strokeWidth={2.4} />
                        </span>
                        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0F172A', margin: 0 }}>
                          User Activity
                        </h3>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '10px',
                            fontWeight: '700',
                            color: '#15803D',
                            backgroundColor: '#ECFDF5',
                            border: '1px solid #A7F3D0',
                            borderRadius: '9999px',
                            padding: '2px 8px 2px 7px',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'relative',
                              width: '8px',
                              height: '8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <span
                              className="kpl-admin-live-ring"
                              style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '50%',
                                backgroundColor: '#10B981',
                              }}
                            />
                            <span
                              style={{
                                position: 'relative',
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: '#16A34A',
                              }}
                            />
                          </span>
                          <span>Live</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectSection && onSelectSection('users', 'users-activity')}
                        className="kpl-admin-notif-mark"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '11.5px',
                          fontWeight: '600',
                          color: '#EA580C',
                          padding: '3px 6px',
                          marginRight: '-6px',
                          borderRadius: '7px',
                          transition: 'background-color 0.15s ease, color 0.15s ease',
                        }}
                      >
                        <span>View All</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>

                    {/* Interactive Activity Filter Pills */}
                    <div
                      role="tablist"
                      aria-label="Filter user activity"
                      style={{
                        display: 'flex',
                        width: '100%',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #EEF2F6',
                        borderRadius: '9px',
                        padding: '3px',
                        marginBottom: '10px',
                      }}
                    >
                      {ACTIVITY_FILTERS.map((tab) => {
                        const isSelected = activityFilter === tab;
                        return (
                          <button
                            key={tab}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActivityFilter(tab)}
                            style={{
                              flex: 1,
                              padding: '4px 8px',
                              borderRadius: '7px',
                              fontSize: '11px',
                              fontWeight: isSelected ? '700' : '600',
                              color: isSelected ? '#FFFFFF' : '#64748B',
                              background: isSelected
                                ? 'linear-gradient(135deg, #FF8A1D 0%, #EA580C 100%)'
                                : 'transparent',
                              boxShadow: isSelected ? '0 2px 6px rgba(234, 88, 12, 0.22)' : 'none',
                              whiteSpace: 'nowrap',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {tab}
                          </button>
                        );
                      })}
                    </div>

                    {/* Interactive Timeline Items */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      {visibleActivities.map((item, idx) => {
                        const Icon = item.icon;
                        const tone = ACTIVITY_TONE_STYLES[item.tone] || ACTIVITY_TONE_STYLES.orange;
                        const isLast = idx === visibleActivities.length - 1;

                        return (
                          <div key={item.id} style={{ position: 'relative' }}>
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="kpl-admin-activity-connector"
                                style={{
                                  position: 'absolute',
                                  left: '14.5px',
                                  top: '39px',
                                  bottom: '-12px',
                                  width: '1.5px',
                                  backgroundColor: '#FED7AA',
                                  pointerEvents: 'none',
                                  zIndex: 0,
                                }}
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => handleActivityInspect(item)}
                              className="kpl-admin-activity-row"
                              aria-label={`Inspect ${item.subject}`}
                              style={{
                                padding: '7px 6px',
                                margin: '0 -6px',
                                width: 'calc(100% + 12px)',
                                gap: 0,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0, flex: 1 }}>
                                <div
                                  className="kpl-admin-activity-node"
                                  style={{
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '50%',
                                    backgroundColor: '#FFF7ED',
                                    border: '1px solid #FED7AA',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    marginTop: '1px',
                                  }}
                                >
                                  <Icon size={14} stroke="currentColor" strokeWidth={2.2} />
                                </div>
                                <div style={{ minWidth: 0, flex: 1 }}>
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
                                        fontWeight: '700',
                                        color: '#0F172A',
                                        lineHeight: 1.25,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                      }}
                                    >
                                      {item.title}
                                    </span>
                                    {item.badge && (
                                      <span
                                        data-activity-badge="true"
                                        style={{
                                          minWidth: '52px',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '9.5px',
                                          fontWeight: '700',
                                          color: tone.color,
                                          backgroundColor: tone.bg,
                                          border: `1px solid ${tone.border}`,
                                          borderRadius: '9999px',
                                          padding: '1.5px 7px',
                                          flexShrink: 0,
                                          lineHeight: 1.35,
                                        }}
                                      >
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: '11.5px',
                                      fontWeight: '500',
                                      color: '#334155',
                                      marginTop: '1px',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {item.subject}
                                  </div>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '6px',
                                      marginTop: '2px',
                                    }}
                                  >
                                    <span style={{ fontSize: '10px', color: '#64748B' }}>
                                      {item.timestamp}
                                    </span>
                                    <ChevronRight size={11.5} className="kpl-admin-activity-arrow" style={{ marginTop: 0 }} />
                                  </div>
                                </div>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Grounded Activity Summary Footer */}
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: '12px',
                        borderTop: '1px solid #F1F5F9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '11px', fontWeight: '500', color: '#64748B' }}>
                        Showing {visibleActivities.length} recent events
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectSection && onSelectSection('audit-logs')}
                        className="kpl-admin-notif-mark"
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          color: '#C2410C',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FFEDD5',
                          borderRadius: '7px',
                          padding: '3px 8px',
                          transition: 'background-color 0.15s ease, color 0.15s ease',
                        }}
                      >
                        Audit Logs
                      </button>
                    </div>
                  </section>
                </motion.div>
              </AnimatePresence>

              <UserActionModal
                modalState={modalState}
                existingUsers={users}
                onClose={() => setModalState(null)}
                onSave={handleSaveUser}
                onSwitchToEdit={() =>
                  setModalState((prev) => (prev?.user ? { mode: 'edit', user: prev.user } : null))
                }
              />
            </div>
            );
};
