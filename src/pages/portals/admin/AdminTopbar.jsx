import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  LogOut,
  LayoutDashboard,
  CheckCircle2,
  User,
  Settings,
  KeyRound,
} from 'lucide-react';
import { ADMIN_SIDEBAR_ITEMS, RECENT_ACTIVITIES, QUICK_ACTIONS } from './adminData';

function getInitials(fullName) {
  const parts = (fullName || 'Admin User').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Top utility bar with pill search, notification popover, and animated 6-option Admin Profile dropdown.
 */
export const AdminTopbar = ({
  searchQuery,
  onSearchChange,
  onOpenMobileSidebar,
  onSelectTab,
  onSelectDashboard,
  onNavigate,
  activeTab,
  adminProfile = {
    fullName: 'Admin User',
    role: 'System Administrator',
    email: 'admin@globallinktradesolutions.com',
  },
  showAlertBadge = true,
  notifications,
  unreadNotifCount,
  onMarkAllNotificationsRead,
  onSignOut,
  isScrolled = false,
  onTopbarWheel,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [localUnreadCount, setLocalUnreadCount] = useState(3);
  const unreadCount = typeof unreadNotifCount === 'number' ? unreadNotifCount : localUnreadCount;
  const previewNotifications =
    Array.isArray(notifications) && notifications.length > 0
      ? notifications.slice(0, 3).map((n) => ({ id: n.id, text: n.title, timestamp: n.timestamp }))
      : RECENT_ACTIVITIES;
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifHovered, setNotifHovered] = useState(false);
  const [profileHovered, setProfileHovered] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const notifPinnedRef = useRef(false);
  const profilePinnedRef = useRef(false);
  const notifHoverOpenedAtRef = useRef(0);
  const profileHoverOpenedAtRef = useRef(0);
  const touchTimestampRef = useRef(0);

  const notifOpenTimerRef = useRef(null);
  const notifCloseTimerRef = useRef(null);
  const profileOpenTimerRef = useRef(null);
  const profileCloseTimerRef = useRef(null);

  const clearTimer = (timerRef) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const clearAllMenuTimers = () => {
    clearTimer(notifOpenTimerRef);
    clearTimer(notifCloseTimerRef);
    clearTimer(profileOpenTimerRef);
    clearTimer(profileCloseTimerRef);
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        clearTimer(notifOpenTimerRef);
        clearTimer(notifCloseTimerRef);
        notifPinnedRef.current = false;
        setNotifHovered(false);
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        clearTimer(profileOpenTimerRef);
        clearTimer(profileCloseTimerRef);
        profilePinnedRef.current = false;
        setProfileHovered(false);
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        clearAllMenuTimers();
        notifPinnedRef.current = false;
        profilePinnedRef.current = false;
        setNotifHovered(false);
        setProfileHovered(false);
        setProfileOpen(false);
        setNotifOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearAllMenuTimers();
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isRecentTouch = () => Date.now() - touchTimestampRef.current < 600;

  const handleNotifMouseEnter = () => {
    if (isRecentTouch()) return;
    clearTimer(notifCloseTimerRef);
    clearTimer(profileOpenTimerRef);
    clearTimer(profileCloseTimerRef);
    setNotifHovered(true);
    setProfileHovered(false);
    if (profileOpen && !profilePinnedRef.current) {
      setProfileOpen(false);
    }
    if (!notifOpen) {
      clearTimer(notifOpenTimerRef);
      notifOpenTimerRef.current = setTimeout(() => {
        notifHoverOpenedAtRef.current = Date.now();
        notifPinnedRef.current = false;
        profilePinnedRef.current = false;
        setProfileHovered(false);
        setProfileOpen(false);
        setNotifOpen(true);
      }, 90);
    }
  };

  const handleNotifMouseLeave = () => {
    clearTimer(notifOpenTimerRef);
    setNotifHovered(false);
    if (!notifPinnedRef.current) {
      clearTimer(notifCloseTimerRef);
      notifCloseTimerRef.current = setTimeout(() => {
        setNotifOpen(false);
      }, 170);
    }
  };

  const handleNotifClick = () => {
    clearAllMenuTimers();
    setProfileOpen(false);
    profilePinnedRef.current = false;
    setProfileHovered(false);
    if (!notifOpen) {
      notifPinnedRef.current = true;
      setNotifOpen(true);
    } else if (!notifPinnedRef.current && Date.now() - notifHoverOpenedAtRef.current < 450) {
      notifPinnedRef.current = true;
    } else {
      notifPinnedRef.current = false;
      setNotifOpen(false);
    }
  };

  const handleProfileMouseEnter = () => {
    if (isRecentTouch()) return;
    clearTimer(profileCloseTimerRef);
    clearTimer(notifOpenTimerRef);
    clearTimer(notifCloseTimerRef);
    setProfileHovered(true);
    setNotifHovered(false);
    if (notifOpen && !notifPinnedRef.current) {
      setNotifOpen(false);
    }
    if (!profileOpen) {
      clearTimer(profileOpenTimerRef);
      profileOpenTimerRef.current = setTimeout(() => {
        profileHoverOpenedAtRef.current = Date.now();
        profilePinnedRef.current = false;
        notifPinnedRef.current = false;
        setNotifHovered(false);
        setNotifOpen(false);
        setProfileOpen(true);
      }, 90);
    }
  };

  const handleProfileMouseLeave = () => {
    clearTimer(profileOpenTimerRef);
    setProfileHovered(false);
    if (!profilePinnedRef.current) {
      clearTimer(profileCloseTimerRef);
      profileCloseTimerRef.current = setTimeout(() => {
        setProfileOpen(false);
      }, 170);
    }
  };

  const handleProfileClick = () => {
    clearAllMenuTimers();
    setNotifOpen(false);
    notifPinnedRef.current = false;
    setNotifHovered(false);
    if (!profileOpen) {
      profilePinnedRef.current = true;
      setProfileOpen(true);
    } else if (!profilePinnedRef.current && Date.now() - profileHoverOpenedAtRef.current < 450) {
      profilePinnedRef.current = true;
    } else {
      profilePinnedRef.current = false;
      setProfileOpen(false);
    }
  };

  const closeProfileAndRun = (callback) => {
    clearAllMenuTimers();
    profilePinnedRef.current = false;
    setProfileHovered(false);
    setProfileOpen(false);
    callback();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchedNav = normalizedQuery
    ? ADMIN_SIDEBAR_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(normalizedQuery)
      )
    : [];
  const matchedActions = normalizedQuery
    ? QUICK_ACTIONS.filter((act) => act.label.toLowerCase().includes(normalizedQuery))
    : [];
  const matchedActivities = normalizedQuery
    ? RECENT_ACTIVITIES.filter((act) => act.text.toLowerCase().includes(normalizedQuery))
    : [];
  const showSearchResults = searchFocused && normalizedQuery.length > 0;

  return (
    <header
      onWheel={(e) => {
        if (onTopbarWheel && !e.target.closest('[data-kpl-popover="true"]')) {
          onTopbarWheel(e.deltaY);
        }
      }}
      style={{
        height: '72px',
        flexShrink: 0,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.72)',
        backdropFilter: isScrolled ? 'blur(12px)' : 'blur(8px)',
        WebkitBackdropFilter: isScrolled ? 'blur(12px)' : 'blur(8px)',
        borderBottom: isScrolled
          ? '1px solid rgba(226, 232, 240, 0.95)'
          : '1px solid rgba(226, 232, 240, 0.75)',
        boxShadow: isScrolled ? '0 4px 18px rgba(15, 23, 42, 0.06)' : 'none',
        transition: 'background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Left: Mobile drawer trigger + Search Pill aligned strictly to 24px guide */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="kpl-admin-mobile-toggle"
        >
          <Menu size={20} color="#334155" />
        </button>

        <div
          ref={searchRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '350px',
          }}
        >
          <Search
            size={15}
            color="#D97706"
            strokeWidth={2.2}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search anything..."
            aria-label="Search anything"
            style={{
              width: '100%',
              height: '40px',
              borderRadius: '9999px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              padding: '0 16px 0 38px',
              fontSize: '13px',
              color: '#1E293B',
              outline: 'none',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={(e) => {
              setSearchFocused(true);
              e.target.style.borderColor = '#FB923C';
              e.target.style.boxShadow = '0 0 0 3px rgba(251, 146, 60, 0.14)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#E2E8F0';
              e.target.style.boxShadow = '0 2px 6px rgba(15, 23, 42, 0.04)';
            }}
          />

          {showSearchResults && (
            <div
              data-kpl-popover="true"
              style={{
                position: 'absolute',
                top: '46px',
                left: 0,
                right: 0,
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.12)',
                padding: '8px',
                zIndex: 60,
                maxHeight: '280px',
                overflowY: 'auto',
              }}
            >
              {matchedNav.length === 0 && matchedActions.length === 0 && matchedActivities.length === 0 ? (
                <div style={{ padding: '10px', fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
                  No matching portal items found
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {matchedNav.map((item) => (
                    <button
                      key={`nav-${item.id}`}
                      type="button"
                      className="kpl-admin-dropdown-item"
                      onClick={() => {
                        onSelectTab(item.id);
                        setSearchFocused(false);
                      }}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                  {matchedActions.map((act) => (
                    <button
                      key={`act-${act.id}`}
                      type="button"
                      className="kpl-admin-dropdown-item"
                      onClick={() => {
                        onSelectTab(act.targetTab);
                        setSearchFocused(false);
                      }}
                    >
                      <span>{act.label}</span>
                    </button>
                  ))}
                  {matchedActivities.map((act) => (
                    <button
                      key={`log-${act.id}`}
                      type="button"
                      className="kpl-admin-dropdown-item"
                      onClick={() => {
                        onSelectTab('audit-logs');
                        setSearchFocused(false);
                      }}
                    >
                      <span style={{ fontWeight: '500', fontSize: '12px' }}>{act.text}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Notification Bell + Divider + Admin User Menu */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
        {/* Notification Bell */}
        <div
          ref={notifRef}
          onMouseEnter={handleNotifMouseEnter}
          onMouseLeave={handleNotifMouseLeave}
          onTouchStart={() => {
            touchTimestampRef.current = Date.now();
          }}
          style={{ position: 'relative' }}
        >
          <button
            type="button"
            className="kpl-admin-bell-btn"
            onClick={handleNotifClick}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            style={{
              position: 'relative',
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                notifOpen || notifHovered
                  ? 'linear-gradient(135deg, #FFFBF5 0%, #FFF3E6 100%)'
                  : '#FFFFFF',
              border: notifOpen || notifHovered ? '1px solid #FB923C' : '1px solid #E2E8F0',
              boxShadow:
                notifOpen || notifHovered
                  ? '0 6px 16px rgba(234, 88, 12, 0.16)'
                  : '0 2px 6px rgba(15, 23, 42, 0.05)',
            }}
          >
            <motion.span
              animate={
                notifHovered || notifOpen
                  ? { rotate: [0, -14, 12, -7, 4, 0] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.42, ease: 'easeInOut' }}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Bell
                size={18}
                color={notifOpen || notifHovered ? '#EA580C' : '#334155'}
                strokeWidth={1.95}
              />
            </motion.span>
            {showAlertBadge && unreadCount > 0 && (
              <span
                className="kpl-admin-notif-badge"
                style={{
                  position: 'absolute',
                  top: '1px',
                  right: '1px',
                  minWidth: '17px',
                  height: '17px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #F87171 0%, #DC2626 100%)',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                  border: '1.5px solid #FFFFFF',
                  lineHeight: 1,
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                width: 'min(310px, calc(100vw - 24px))',
                height: '14px',
              }}
            />
          )}

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                data-kpl-popover="true"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 'min(316px, calc(100vw - 24px))',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 18px 40px rgba(15, 23, 42, 0.14)',
                  padding: '12px',
                  zIndex: 55,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '9px',
                    marginBottom: '9px',
                    borderBottom: '1px solid #F1F5F9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#0F172A' }}>
                      System Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#EA580C',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FED7AA',
                          borderRadius: '9999px',
                          padding: '1px 7px',
                        }}
                      >
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="kpl-admin-notif-mark"
                      onClick={() => {
                        setLocalUnreadCount(0);
                        onMarkAllNotificationsRead?.();
                      }}
                      style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#EA580C',
                        padding: '3px 7px',
                        borderRadius: '6px',
                        transition: 'background-color 0.15s ease, color 0.15s ease',
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {previewNotifications.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      className="kpl-admin-notif-item"
                      onClick={() => {
                        clearAllMenuTimers();
                        notifPinnedRef.current = false;
                        setNotifHovered(false);
                        setNotifOpen(false);
                        onSelectTab('settings', 'settings-notifications');
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', minWidth: 0 }}>
                        <CheckCircle2
                          size={14}
                          color="#EA580C"
                          style={{ marginTop: '2px', flexShrink: 0 }}
                        />
                        <div>
                          <div
                            style={{
                              fontSize: '11.5px',
                              fontWeight: '600',
                              color: '#1E293B',
                              lineHeight: 1.35,
                            }}
                          >
                            {act.text}
                          </div>
                          <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px' }}>
                            {act.timestamp}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        size={13}
                        className="kpl-admin-dropdown-arrow"
                        style={{ marginTop: '3px' }}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="kpl-admin-notif-cta"
                  onClick={() => {
                    clearAllMenuTimers();
                    notifPinnedRef.current = false;
                    setNotifHovered(false);
                    setNotifOpen(false);
                    onSelectTab('settings', 'settings-notifications');
                  }}
                  style={{
                    width: '100%',
                    marginTop: '10px',
                    padding: '8px',
                    borderRadius: '9px',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FFEDD5',
                    color: '#C2410C',
                    fontSize: '11.5px',
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                >
                  Open Full Notifications Center →
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          style={{
            width: '1px',
            height: '26px',
            background:
              'linear-gradient(180deg, rgba(226, 232, 240, 0) 0%, #CBD5E1 50%, rgba(226, 232, 240, 0) 100%)',
          }}
        />

        {/* Admin Profile Menu */}
        <div
          ref={profileRef}
          onMouseEnter={handleProfileMouseEnter}
          onMouseLeave={handleProfileMouseLeave}
          onTouchStart={() => {
            touchTimestampRef.current = Date.now();
          }}
          style={{ position: 'relative' }}
        >
          <button
            type="button"
            className="kpl-admin-profile-btn"
            onClick={handleProfileClick}
            aria-label="Admin User Menu"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 10px 4px 5px',
              borderRadius: '9999px',
              background:
                profileOpen || profileHovered
                  ? 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)'
                  : 'rgba(255, 255, 255, 0.94)',
              border: profileOpen || profileHovered ? '1px solid #FB923C' : '1px solid #E2E8F0',
              boxShadow:
                profileOpen || profileHovered
                  ? '0 8px 20px rgba(234, 88, 12, 0.14)'
                  : '0 2px 8px rgba(15, 23, 42, 0.05)',
            }}
          >
            <span style={{ position: 'relative', flexShrink: 0, display: 'inline-flex' }}>
              <span
                className="kpl-admin-avatar-medallion"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FFA229 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1.5px solid rgba(255, 255, 255, 0.85)',
                  boxShadow:
                    'inset 0 1px 1px rgba(255, 255, 255, 0.35), 0 3px 8px rgba(234, 88, 12, 0.24)',
                }}
              >
                {getInitials(adminProfile.fullName)}
              </span>
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: '-1px',
                  right: '-1px',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  border: '2px solid #FFFFFF',
                }}
              />
            </span>
            <div style={{ textAlign: 'left', lineHeight: 1.25 }} className="kpl-admin-user-meta">
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: '700',
                  color: profileOpen || profileHovered ? '#9A3412' : '#0F172A',
                  transition: 'color 0.18s ease',
                }}
              >
                {adminProfile.fullName}
              </div>
              <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748B' }}>
                {adminProfile.role}
              </div>
            </div>
            <span
              className="kpl-admin-chevron-pill"
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: profileOpen || profileHovered ? '#FFEDD5' : '#F8FAFC',
                border: profileOpen || profileHovered ? '1px solid #FED7AA' : '1px solid #E2E8F0',
                flexShrink: 0,
              }}
            >
              <ChevronDown
                size={13}
                color={profileOpen || profileHovered ? '#EA580C' : '#64748B'}
                strokeWidth={2.2}
                style={{
                  transform: profileOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease, color 0.18s ease',
                }}
              />
            </span>
          </button>

          {profileOpen && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                width: 'min(268px, calc(100vw - 24px))',
                height: '14px',
              }}
            />
          )}

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                role="menu"
                aria-label="Admin account actions"
                data-kpl-popover="true"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 'min(272px, calc(100vw - 24px))',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 18px 40px rgba(15, 23, 42, 0.14)',
                  padding: '8px',
                  zIndex: 60,
                }}
              >
                {/* Dropdown Identity Summary Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 10px',
                    marginBottom: '6px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #FFFBF6 0%, #FFF3E6 100%)',
                    border: '1px solid #FFEDD5',
                  }}
                >
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9524 0%, #EA580C 100%)',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: '800',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(adminProfile.fullName)}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: '800',
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {adminProfile.fullName}
                      </span>
                      <span
                        style={{
                          fontSize: '9.5px',
                          fontWeight: '700',
                          color: '#047857',
                          backgroundColor: '#ECFDF5',
                          border: '1px solid #A7F3D0',
                          borderRadius: '9999px',
                          padding: '1px 6px',
                          flexShrink: 0,
                        }}
                      >
                        Active
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: '500',
                        color: '#64748B',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {adminProfile.email}
                    </div>
                  </div>
                </div>

                {/* 1. My Profile */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => closeProfileAndRun(() => onSelectTab('profile'))}
                  className="kpl-admin-dropdown-item"
                >
                  <span className="kpl-admin-dropdown-icon">
                    <User size={14} color="#EA580C" />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div>My Profile</div>
                    <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B' }}>
                      View and update details
                    </div>
                  </div>
                  <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                </button>

                {/* 2. Account Settings */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    closeProfileAndRun(() => onSelectTab('settings', 'settings-general'))
                  }
                  className="kpl-admin-dropdown-item"
                >
                  <span className="kpl-admin-dropdown-icon">
                    <Settings size={14} color="#EA580C" />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div>Account Settings</div>
                    <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B' }}>
                      Manage portal preferences
                    </div>
                  </div>
                  <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                </button>

                {/* 3. Notifications */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    closeProfileAndRun(() => onSelectTab('settings', 'settings-notifications'))
                  }
                  className="kpl-admin-dropdown-item"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                    <span className="kpl-admin-dropdown-icon">
                      <Bell size={14} color="#EA580C" />
                    </span>
                    <div style={{ textAlign: 'left' }}>
                      <div>Notifications</div>
                      <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B' }}>
                        System alerts & updates
                      </div>
                    </div>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    {unreadCount > 0 && (
                      <span
                        style={{
                          minWidth: '20px',
                          height: '18px',
                          borderRadius: '9999px',
                          padding: '0 6px',
                          backgroundColor: '#FFF7ED',
                          border: '1px solid #FED7AA',
                          color: '#EA580C',
                          fontSize: '10.5px',
                          fontWeight: '700',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {unreadCount}
                      </span>
                    )}
                    <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                  </span>
                </button>

                {/* 4. Change Password */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    closeProfileAndRun(() => onSelectTab('settings', 'settings-security'))
                  }
                  className="kpl-admin-dropdown-item"
                >
                  <span className="kpl-admin-dropdown-icon">
                    <KeyRound size={14} color="#EA580C" />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div>Change Password</div>
                    <div style={{ fontSize: '10.5px', fontWeight: '500', color: '#64748B' }}>
                      Update security credentials
                    </div>
                  </div>
                  <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                </button>

                <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '6px 4px' }} />

                {/* 5. Dashboard Overview */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => closeProfileAndRun(() => onSelectDashboard())}
                  className="kpl-admin-dropdown-item"
                  style={{
                    backgroundColor: activeTab === 'dashboard' ? '#FFFBF7' : undefined,
                  }}
                >
                  <span className="kpl-admin-dropdown-icon">
                    <LayoutDashboard size={14} color="#EA580C" />
                  </span>
                  <span style={{ flex: 1 }}>Dashboard Overview</span>
                  <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                </button>

                <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '6px 4px' }} />

                {/* 6. Sign Out */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    closeProfileAndRun(() => {
                      if (onSignOut) onSignOut();
                      else if (onNavigate) onNavigate('admin-login');
                    })
                  }
                  className="kpl-admin-dropdown-item kpl-admin-dropdown-danger"
                >
                  <span
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #FECACA',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <LogOut size={14} color="#DC2626" />
                  </span>
                  <span style={{ flex: 1 }}>Sign Out</span>
                  <ChevronRight size={14} className="kpl-admin-dropdown-arrow" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
