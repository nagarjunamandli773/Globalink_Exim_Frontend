import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, LogOut, X } from 'lucide-react';
import kplLogo from '../../../../Images/KPL_Logo.png';
import { ADMIN_SIDEBAR_ITEMS } from './adminData';

const SIDEBAR_GROUPS = ['OVERVIEW', 'OPERATIONS', 'ANALYTICS & DOCS', 'SYSTEM & AUDIT'];

const ICON_MOTION_MAP = {
  settings: { rotate: 45, scale: 1.08 },
  shipments: { scale: 1.1 },
  reports: { scale: 1.1 },
  documents: { rotate: -5, scale: 1.08 },
  'audit-logs': { rotate: -4, scale: 1.08 },
};

/**
 * Dual-tone 3D gradient icon medallion with cursor-triggered sheen and per-icon micro-motion.
 */
const AdminNavIcon = ({ item, isActive, isHovered }) => {
  const Icon = item.icon;
  const hoverAnim = ICON_MOTION_MAP[item.id] || { scale: 1.12 };

  return (
    <motion.span
      animate={
        isHovered && !isActive
          ? { scale: 1.08, y: -0.5 }
          : { scale: 1, y: 0 }
      }
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      style={{
        position: 'relative',
        width: '27px',
        height: '27px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        background: isActive
          ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.14) 100%)'
          : isHovered
          ? 'linear-gradient(135deg, #FF9824 0%, #FF6B00 65%, #EA580C 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #FFF3E6 100%)',
        border: isActive
          ? '1px solid rgba(255, 255, 255, 0.42)'
          : isHovered
          ? '1px solid #FB923C'
          : '1px solid #F7DEC4',
        boxShadow: isActive
          ? 'inset 0 1px 0 rgba(255, 255, 255, 0.38), 0 2px 8px rgba(154, 52, 18, 0.2)'
          : isHovered
          ? 'inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 4px 12px rgba(255, 115, 0, 0.34)'
          : 'inset 0 1px 0 #FFFFFF, 0 2px 5px rgba(234, 88, 12, 0.08)',
        transition: 'background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Subtle glossy shine sweep on cursor hover */}
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ x: '-120%', opacity: 0 }}
            animate={{ x: '160%', opacity: [0, 0.65, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '70%',
              background:
                'linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.75) 50%, transparent 80%)',
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle warm radial inner highlight behind resting icon */}
      {!isActive && !isHovered && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 138, 36, 0.16) 0%, transparent 72%)',
            pointerEvents: 'none',
          }}
        />
      )}

      <motion.span
        animate={isHovered ? hoverAnim : { rotate: 0, x: 0, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon
          size={14.5}
          strokeWidth={isActive || isHovered ? 2.25 : 2}
          color={isActive || isHovered ? '#FFFFFF' : '#EA580C'}
          style={{
            filter:
              isActive || isHovered
                ? 'drop-shadow(0 1px 2px rgba(154, 52, 18, 0.28))'
                : 'none',
            transition: 'color 0.18s ease',
          }}
        />
      </motion.span>
    </motion.span>
  );
};

/**
 * Shared sub-option row used in both the expanded tree and collapsed hover flyout.
 */
const AdminSidebarSubOption = ({
  label,
  isSubActive,
  onClick,
  showTrailingArrow = false,
  role,
}) => (
  <button
    type="button"
    role={role}
    onClick={onClick}
    className={`kpl-admin-subnav-btn ${isSubActive ? 'is-sub-active' : ''}`}
    style={{
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
      padding: showTrailingArrow ? '6px 8px' : '5px 9px',
      borderRadius: '8px',
      fontSize: showTrailingArrow ? '12px' : '11.5px',
      fontWeight: isSubActive ? '700' : '500',
      color: isSubActive ? '#C2410C' : showTrailingArrow ? '#475569' : '#64748B',
      backgroundColor: isSubActive ? '#FFF7ED' : 'transparent',
      textAlign: 'left',
    }}
  >
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        minWidth: 0,
      }}
    >
      <span
        className="kpl-admin-subnav-dot"
        style={{
          width: '5px',
          height: '5px',
          borderRadius: '50%',
          backgroundColor: isSubActive ? '#EA580C' : '#CBD5E1',
          boxShadow: isSubActive ? '0 0 0 3px rgba(234, 88, 12, 0.16)' : 'none',
          flexShrink: 0,
        }}
      />
      <span
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {label}
      </span>
    </span>
    {showTrailingArrow && (
      <ChevronRight
        size={12}
        color={isSubActive ? '#EA580C' : '#CBD5E1'}
        style={{ flexShrink: 0 }}
      />
    )}
  </button>
);

/**
 * Interactive Admin Sidebar featuring 3D gradient icon medallions, crisp in-place cursor highlights,
 * expandable accordion sub-menus, desktop icon-rail collapse with tooltips, and utility footer.
 */
export const AdminSidebar = ({
  activeTab,
  activeSubTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [hoveredId, setHoveredId] = useState(null);
  const hoverCloseTimerRef = useRef(null);

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  useEffect(() => {
    const matched = ADMIN_SIDEBAR_ITEMS.find((item) => item.id === activeTab);
    if (matched?.subItems) {
      setExpandedGroups((prev) => ({ ...prev, [matched.id]: true }));
    }
  }, [activeTab]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        clearHoverTimer();
        setHoveredId(null);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearHoverTimer();
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleItemMouseEnter = (itemId) => {
    clearHoverTimer();
    setHoveredId(itemId);
  };

  const handleItemMouseLeave = (itemId) => {
    clearHoverTimer();
    hoverCloseTimerRef.current = setTimeout(() => {
      setHoveredId((prev) => (prev === itemId ? null : prev));
    }, 150);
  };

  const handleFlyoutNavigate = (itemId, subId = null) => {
    clearHoverTimer();
    setHoveredId(null);
    onSelectTab(itemId, subId);
    onCloseMobile();
  };

  const handleParentClick = (item) => {
    const hasSubs = Boolean(item.subItems?.length);

    if (collapsed) {
      clearHoverTimer();
      setHoveredId(null);
      onSelectTab(item.id, hasSubs ? item.subItems[0].id : null);
      if (hasSubs) {
        setCollapsed(false);
        setExpandedGroups((prev) => ({ ...prev, [item.id]: true }));
      }
      onCloseMobile();
      return;
    }

    if (hasSubs) {
      const nextExpanded = !expandedGroups[item.id];
      setExpandedGroups((prev) => ({ ...prev, [item.id]: nextExpanded }));
      onSelectTab(
        item.id,
        activeSubTab && activeTab === item.id ? activeSubTab : item.subItems[0].id
      );
    } else {
      onSelectTab(item.id, null);
      onCloseMobile();
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="kpl-admin-mobile-backdrop"
          aria-hidden="true"
        />
      )}

      <aside
        data-collapsed={collapsed}
        className={`kpl-admin-sidebar ${mobileOpen ? 'is-open' : ''}`}
      >
        {/* Desktop Collapse / Expand Rail Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            clearHoverTimer();
            setHoveredId(null);
            setCollapsed((prev) => !prev);
          }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="kpl-admin-collapse-btn"
        >
          {collapsed ? (
            <ChevronRight size={13.5} strokeWidth={2.2} color="#EA580C" />
          ) : (
            <ChevronLeft size={13.5} strokeWidth={2.2} color="#64748B" />
          )}
        </motion.button>

        {/* Top-left Sunset Orange Brand Corner (Locked to 72px to match AdminTopbar) */}
        <div
          style={{
            height: '72px',
            background: 'linear-gradient(135deg, #FF6A00 0%, #FF8C1A 65%, #FFA033 100%)',
            padding: collapsed ? '0 8px' : '0 18px',
            borderBottomRightRadius: collapsed ? '16px' : '20px',
            boxShadow: '0 6px 18px rgba(255, 118, 0, 0.22)',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition:
              'padding 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="kpl-admin-mobile-close"
          >
            <X size={18} color="#FFFFFF" />
          </button>

          <img
            src={kplLogo}
            alt="KPL Logo"
            style={{
              height: collapsed ? '22px' : '31px',
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
              filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.14))',
              transition: 'height 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          {!collapsed && (
            <span
              style={{
                marginTop: '2px',
                fontSize: '12px',
                fontWeight: '600',
                lineHeight: 1.15,
                color: '#FFFFFF',
                letterSpacing: '0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              Admin Portal
            </span>
          )}
        </div>

        {/* Grouped Navigation List */}
        <nav
          aria-label="Admin Navigation"
          className="kpl-admin-nav-scroll"
          style={{
            padding: collapsed ? '10px 10px' : '10px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            overflowY: collapsed ? 'visible' : 'auto',
            overflowX: 'visible',
          }}
        >
          {SIDEBAR_GROUPS.map((group) => {
            const items = ADMIN_SIDEBAR_ITEMS.filter((it) => it.section === group);
            return (
              <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {!collapsed ? (
                  <div
                    style={{
                      fontSize: '9.5px',
                      fontWeight: '700',
                      color: '#94A3B8',
                      letterSpacing: '0.08em',
                      padding: '0 8px 2px 8px',
                      userSelect: 'none',
                    }}
                  >
                    {group}
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    style={{
                      height: '1px',
                      backgroundColor: '#F1F5F9',
                      margin: '2px 8px',
                    }}
                  />
                )}

                {items.map((item) => {
                  const isActive = activeTab === item.id;
                  const isHovered = hoveredId === item.id;
                  const isExpanded = Boolean(expandedGroups[item.id]);
                  const isBottomAligned = item.section === 'SYSTEM & AUDIT';

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => handleItemMouseEnter(item.id)}
                      onMouseLeave={() => handleItemMouseLeave(item.id)}
                      style={{ position: 'relative' }}
                    >
                      <motion.button
                        type="button"
                        onFocus={() => handleItemMouseEnter(item.id)}
                        onBlur={(e) => {
                          if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                            handleItemMouseLeave(item.id);
                          }
                        }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleParentClick(item)}
                        aria-label={item.label}
                        aria-expanded={collapsed ? isHovered : undefined}
                        className={`kpl-admin-nav-btn ${isActive ? 'is-active' : ''}`}
                        style={{
                          position: 'relative',
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: collapsed ? 'center' : 'space-between',
                          padding: collapsed ? '6px' : '5px 9px',
                          borderRadius: '11px',
                          fontSize: '12.5px',
                          fontWeight: isActive ? '700' : isHovered ? '600' : '500',
                          color: isActive ? '#FFFFFF' : isHovered ? '#9A3412' : '#334155',
                          background:
                            !isActive && isHovered
                              ? 'linear-gradient(90deg, #FFF3E6 0%, #FFF9F2 100%)'
                              : 'transparent',
                          border:
                            !isActive && isHovered
                              ? '1px solid rgba(251, 146, 60, 0.34)'
                              : '1px solid transparent',
                          boxShadow:
                            !isActive && isHovered
                              ? '0 3px 10px rgba(234, 88, 12, 0.08)'
                              : 'none',
                          textAlign: 'left',
                          transition:
                            'background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, color 0.15s ease, padding 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        {/* Active Sunset Orange Pill */}
                        {isActive && (
                          <span
                            style={{
                              position: 'absolute',
                              inset: 0,
                              borderRadius: '11px',
                              background:
                                'linear-gradient(135deg, #FF7300 0%, #FF8E1C 60%, #EA580C 100%)',
                              boxShadow:
                                'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 16px rgba(255, 115, 0, 0.28)',
                              zIndex: 0,
                            }}
                          />
                        )}

                        {/* In-Place Left Hover Accent Bar (No Cross-Item Sliding) */}
                        {!isActive && isHovered && !collapsed && (
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              left: 0,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              width: '3px',
                              height: '18px',
                              borderRadius: '0 4px 4px 0',
                              backgroundColor: '#FF7300',
                              zIndex: 1,
                            }}
                          />
                        )}

                        <span
                          style={{
                            position: 'relative',
                            zIndex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            minWidth: 0,
                          }}
                        >
                          <AdminNavIcon
                            item={item}
                            isActive={isActive}
                            isHovered={isHovered}
                          />

                          {!collapsed && (
                            <span
                              style={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.label}
                            </span>
                          )}
                        </span>

                        {!collapsed && (
                          <span
                            style={{
                              position: 'relative',
                              zIndex: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              flexShrink: 0,
                            }}
                          >
                            {item.badge && (
                              <span
                                style={{
                                  minWidth: '18px',
                                  height: '17px',
                                  borderRadius: '9999px',
                                  padding: '0 5px',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: isActive
                                    ? 'rgba(255, 255, 255, 0.24)'
                                    : isHovered
                                    ? '#EA580C'
                                    : '#FFF7ED',
                                  color: isActive || isHovered ? '#FFFFFF' : '#EA580C',
                                  border: isActive
                                    ? '1px solid rgba(255, 255, 255, 0.35)'
                                    : '1px solid #FED7AA',
                                  transition: 'all 0.16s ease',
                                }}
                              >
                                {item.badge}
                              </span>
                            )}

                            {item.hasChevron && (
                              <motion.span
                                animate={{
                                  rotate: isExpanded ? 90 : 0,
                                }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                style={{ display: 'inline-flex', alignItems: 'center' }}
                              >
                                <ChevronRight
                                  size={13.5}
                                  color={
                                    isActive
                                      ? '#FFFFFF'
                                      : isHovered
                                      ? '#EA580C'
                                      : '#94A3B8'
                                  }
                                />
                              </motion.span>
                            )}
                          </span>
                        )}
                      </motion.button>

                      {/* Seamless Hover Bridge Between Rail Icon and Flyout Card */}
                      {collapsed && isHovered && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            bottom: '-6px',
                            left: '100%',
                            width: '14px',
                            pointerEvents: 'auto',
                            zIndex: 79,
                          }}
                        />
                      )}

                      {/* Interactive Floating Heading & Options Flyout in Collapsed Rail Mode */}
                      {collapsed && (
                        <AnimatePresence>
                          {isHovered && (
                            <motion.div
                              role="menu"
                              aria-label={`${item.label} navigation`}
                              initial={{ opacity: 0, x: -6, scale: 0.97 }}
                              animate={{ opacity: 1, x: 0, scale: 1 }}
                              exit={{ opacity: 0, x: -4, scale: 0.97 }}
                              transition={{ duration: 0.14, ease: 'easeOut' }}
                              style={{
                                position: 'absolute',
                                left: 'calc(100% + 10px)',
                                ...(isBottomAligned ? { bottom: '-4px' } : { top: '-4px' }),
                                width: item.subItems?.length ? '216px' : '188px',
                                backgroundColor: '#FFFFFF',
                                borderRadius: '13px',
                                border: '1px solid #E2E8F0',
                                boxShadow:
                                  '0 14px 36px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(251, 146, 60, 0.08)',
                                padding: '8px',
                                pointerEvents: 'auto',
                                zIndex: 80,
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '9.5px',
                                  fontWeight: '700',
                                  color: '#94A3B8',
                                  letterSpacing: '0.08em',
                                  padding: '2px 8px 4px 8px',
                                  userSelect: 'none',
                                }}
                              >
                                {item.section}
                              </div>

                              <button
                                type="button"
                                role="menuitem"
                                className="kpl-admin-flyout-head"
                                onClick={() =>
                                  handleFlyoutNavigate(
                                    item.id,
                                    item.subItems?.length ? item.subItems[0].id : null
                                  )
                                }
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '8px',
                                  padding: '7px 8px',
                                  borderRadius: '9px',
                                  backgroundColor: isActive ? '#FFF7ED' : '#F8FAFC',
                                  border: isActive
                                    ? '1px solid #FED7AA'
                                    : '1px solid #EEF2F6',
                                  fontSize: '12.5px',
                                  fontWeight: '700',
                                  color: isActive ? '#C2410C' : '#0F172A',
                                  textAlign: 'left',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    minWidth: 0,
                                  }}
                                >
                                  <span
                                    style={{
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {item.label}
                                  </span>
                                  {item.badge && (
                                    <span
                                      style={{
                                        minWidth: '18px',
                                        height: '16px',
                                        borderRadius: '9999px',
                                        padding: '0 5px',
                                        fontSize: '10px',
                                        fontWeight: '700',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: '#FFF7ED',
                                        border: '1px solid #FED7AA',
                                        color: '#EA580C',
                                      }}
                                    >
                                      {item.badge}
                                    </span>
                                  )}
                                </span>
                                <ChevronRight
                                  size={13.5}
                                  color={isActive ? '#EA580C' : '#94A3B8'}
                                  style={{ flexShrink: 0 }}
                                />
                              </button>

                              {item.subItems?.length > 0 && (
                                <>
                                  <div
                                    style={{
                                      height: '1px',
                                      backgroundColor: '#F1F5F9',
                                      margin: '6px 4px',
                                    }}
                                  />
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '2px',
                                    }}
                                  >
                                    {item.subItems.map((sub) => (
                                      <AdminSidebarSubOption
                                        key={sub.id}
                                        label={sub.label}
                                        isSubActive={isActive && activeSubTab === sub.id}
                                        showTrailingArrow
                                        role="menuitem"
                                        onClick={() => handleFlyoutNavigate(item.id, sub.id)}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}

                      {/* Smooth Expandable Sub-Menu Tree */}
                      {!collapsed && item.subItems && (
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: 'easeOut' }}
                              style={{ overflow: 'hidden' }}
                            >
                              <div
                                style={{
                                  margin: '3px 0 3px 22px',
                                  paddingLeft: '12px',
                                  borderLeft: '1.5px solid #FED7AA',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                }}
                              >
                                {item.subItems.map((sub) => (
                                  <AdminSidebarSubOption
                                    key={sub.id}
                                    label={sub.label}
                                    isSubActive={isActive && activeSubTab === sub.id}
                                    onClick={() => {
                                      onSelectTab(item.id, sub.id);
                                      onCloseMobile();
                                    }}
                                  />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Clean Bottom Status & Interactive Sign Out Footer */}
        <div
          style={{
            padding: collapsed ? '8px 10px 10px 10px' : '8px 11px 10px 11px',
            borderTop: '1px solid #F1F5F9',
            backgroundColor: '#FCFDFE',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            flexShrink: 0,
          }}
        >
          {!collapsed ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: '9px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #EEF2F6',
                fontSize: '11px',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontWeight: '600',
                  color: '#334155',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: '#16A34A',
                    boxShadow: '0 0 0 3px rgba(22, 163, 74, 0.16)',
                  }}
                />
                <span>Operations Online</span>
              </span>
              <span style={{ fontSize: '10px', fontWeight: '600', color: '#94A3B8' }}>v2.4</span>
            </div>
          ) : (
            <div
              onMouseEnter={() => handleItemMouseEnter('__status__')}
              onMouseLeave={() => handleItemMouseLeave('__status__')}
              style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                padding: '3px 0',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#16A34A',
                  boxShadow: '0 0 0 3px rgba(22, 163, 74, 0.18)',
                }}
              />
              {hoveredId === '__status__' && (
                <div
                  style={{
                    position: 'absolute',
                    left: 'calc(100% + 10px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.12)',
                    padding: '6px 10px',
                    whiteSpace: 'nowrap',
                    fontSize: '11.5px',
                    fontWeight: '600',
                    color: '#0F172A',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    zIndex: 80,
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: '#16A34A',
                    }}
                  />
                  <span>Operations Online · v2.4</span>
                </div>
              )}
            </div>
          )}

          <div
            onMouseEnter={() => collapsed && handleItemMouseEnter('__signout__')}
            onMouseLeave={() => collapsed && handleItemMouseLeave('__signout__')}
            style={{ position: 'relative' }}
          >
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate && onNavigate('admin-login')}
              aria-label="Sign Out"
              className="kpl-admin-signout-btn"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'space-between',
                padding: collapsed ? '7px' : '7px 11px',
                borderRadius: '9px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#475569',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <LogOut size={14} strokeWidth={2.1} />
                {!collapsed && <span>Sign Out</span>}
              </span>
            </motion.button>
            {collapsed && hoveredId === '__signout__' && (
              <div
                style={{
                  position: 'absolute',
                  left: 'calc(100% + 10px)',
                  bottom: 0,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #FECACA',
                  borderRadius: '10px',
                  boxShadow: '0 10px 26px rgba(15, 23, 42, 0.12)',
                  padding: '6px 12px',
                  whiteSpace: 'nowrap',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#DC2626',
                  zIndex: 80,
                  pointerEvents: 'none',
                }}
              >
                Sign Out
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
