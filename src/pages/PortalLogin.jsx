import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserRound,
  Handshake,
  UsersRound,
  BriefcaseBusiness,
  Settings,
  Store,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  HelpCircle,
  Loader2,
  AlertCircle,
  PhoneCall,
  MessageSquare,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import kplBackground4K from '../../Images/KPL_Background_4K.png';
import { AgentNetworkIcon } from '../components/common/AgentNetworkIcon';
import { VendorStoreIcon } from '../components/common/VendorStoreIcon';
import { EmployeeBadgeIcon } from '../components/common/EmployeeBadgeIcon';

// 6 Portal Cards Data exactly matching the reference specification
const PORTAL_CARDS = [
  {
    id: 'customer',
    title: 'Customer Login',
    description: 'Track your shipments, manage orders',
    icon: UserRound,
    route: '/customer/login',
    badge: 'Customer Portal',
    portalType: 'client-access',
  },
  {
    id: 'partner',
    title: 'Partner Login',
    description: 'Collaborate with us globally',
    icon: Handshake,
    route: '/partner/login',
    badge: 'Strategic Partners',
    portalType: 'strategic-partners',
  },
  {
    id: 'agent',
    title: 'Agent Login',
    description: 'Manage bookings and shipments',
    icon: AgentNetworkIcon,
    route: '/agent/login',
    badge: 'Freight Agent Network',
    portalType: 'global-export',
  },
  {
    id: 'employee',
    title: 'Employee Portal',
    description: 'Access internal systems',
    icon: EmployeeBadgeIcon,
    route: '/employee/login',
    badge: 'Enterprise Staff',
    portalType: 'enterprise-employee',
  },
  {
    id: 'admin',
    title: 'Admin Login',
    description: 'Manage portal operations',
    icon: Settings,
    route: '/admin/login',
    badge: 'Operations Desk',
    portalType: 'logistics-operations',
  },
  {
    id: 'vendor',
    title: 'Vendor Login',
    description: 'Partner for growth',
    icon: VendorStoreIcon,
    route: '/vendor/login',
    badge: 'Supplier Network',
    portalType: 'supplier-network',
  },
];

/**
 * Interactive Frosted-Glass Portal Card Component
 * Features:
 * - Ultra-luxurious glassmorphism styling
 * - Distinct customized micro-animations per portal icon
 * - Ambient floating/breathing micro-motion
 * - Animated sliding arrow action button
 */
const PortalLoginCard = ({ card, index, onSelect }) => {
  const IconComponent = card.icon;
  const [isHovered, setIsHovered] = useState(false);

  // Distinct customized micro-animations per portal icon type
  const getIconAnimation = () => {
    switch (card.id) {
      case 'customer':
        return isHovered
          ? { scale: [1, 1.28, 1.08, 1.2], rotate: [-5, 5, 0], transition: { duration: 0.5 } }
          : { scale: 1, rotate: 0 };
      case 'partner':
        return isHovered
          ? { rotate: [-14, 14, -8, 8, 0], scale: 1.18, transition: { duration: 0.6 } }
          : { rotate: 0, scale: 1 };
      case 'agent':
        return isHovered
          ? { rotate: 360, scale: 1.15, transition: { duration: 0.8, ease: 'easeInOut' } }
          : { rotate: 0, scale: 1 };
      case 'employee':
        return isHovered
          ? { rotate: [-10, 10, -5, 5, 0], scale: 1.18, transition: { duration: 0.55 } }
          : { rotate: 0, scale: 1 };
      case 'admin':
        return isHovered
          ? { rotate: 360, transition: { duration: 0.95, ease: 'easeInOut' } }
          : { rotate: 0 };
      case 'vendor':
        return isHovered
          ? { scale: [1, 1.28, 1.12], y: [0, -3, 0], transition: { duration: 0.5 } }
          : { scale: 1, y: 0 };
      default:
        return isHovered ? { scale: 1.15 } : { scale: 1 };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.05 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{
        y: -3,
        scale: 1.015,
        borderColor: 'rgba(255, 121, 0, 0.65)',
        boxShadow:
          '0 16px 34px rgba(255, 121, 0, 0.16), 0 6px 16px rgba(14, 42, 92, 0.06), inset 0 1px 2px rgba(255, 255, 255, 1)',
      }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(card)}
      style={{
        background: isHovered
          ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.97) 0%, rgba(255, 247, 237, 0.92) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.72) 100%)',
        backdropFilter: 'blur(16px) saturate(180%)',
        WebkitBackdropFilter: 'blur(16px) saturate(180%)',
        borderRadius: '14px',
        border: isHovered
          ? '1.5px solid rgba(255, 121, 0, 0.65)'
          : '1.5px solid rgba(226, 232, 240, 0.95)',
        boxShadow: isHovered
          ? '0 12px 28px rgba(255, 121, 0, 0.16), 0 4px 12px rgba(14, 42, 92, 0.05), inset 0 1px 2px rgba(255, 255, 255, 1)'
          : '0 4px 16px rgba(15, 23, 42, 0.04), 0 2px 6px rgba(255, 121, 0, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 0.95)',
        padding: '13px 14px 13px 15px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        cursor: 'pointer',
        transition: 'background 0.25s, border-color 0.25s, box-shadow 0.25s',
        minHeight: '72px',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      {/* Circular Orange Icon Container with Ambient Float & Hover Ring Glow */}
      <motion.div
        animate={{
          y: isHovered ? -2 : [0, -2, 0],
        }}
        transition={{
          y: isHovered
            ? { duration: 0.2 }
            : { repeat: Infinity, duration: 3 + index * 0.4, ease: 'easeInOut' },
        }}
        style={{
          width: '42px',
          height: '42px',
          minWidth: '42px',
          borderRadius: '50%',
          background: 'linear-gradient(145deg, #FF9E3D 0%, #FF7900 55%, #EA580C 100%)',
          border: '1px solid rgba(255, 255, 255, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isHovered
            ? '0 0 0 4px rgba(255, 121, 0, 0.22), 0 6px 16px rgba(234, 88, 12, 0.40), inset 0 1px 2px rgba(255, 255, 255, 0.45)'
            : '0 4px 10px rgba(234, 88, 12, 0.28), inset 0 1px 1.5px rgba(255, 255, 255, 0.4)',
          color: '#FFFFFF',
          flexShrink: 0,
          transition: 'box-shadow 0.25s ease',
        }}
      >
        <motion.div
          animate={getIconAnimation()}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <IconComponent size={card.id === 'agent' ? 22 : (card.id === 'vendor' || card.id === 'employee' ? 21 : 19)} color="#FFFFFF" strokeWidth={2.0} />
        </motion.div>
      </motion.div>

      {/* Thin Vertical Orange Separator Line */}
      <div
        style={{
          width: '1.5px',
          height: '34px',
          background: 'linear-gradient(180deg, rgba(255, 121, 0, 0.14) 0%, #FF7900 50%, rgba(255, 121, 0, 0.14) 100%)',
          borderRadius: '2px',
          flexShrink: 0,
        }}
      />

      {/* Card Title & Description */}
      <div style={{ flex: 1, minWidth: 0, paddingRight: '2px' }}>
        <motion.div
          animate={{ color: isHovered ? '#EA580C' : '#0E2A5C' }}
          transition={{ duration: 0.2 }}
          style={{
            fontSize: '15px',
            fontWeight: '750',
            fontFamily: 'var(--font-heading)',
            letterSpacing: '-0.2px',
            lineHeight: 1.25,
          }}
        >
          {card.title}
        </motion.div>
        <div
          style={{
            fontSize: '11.5px',
            color: '#475569',
            fontWeight: '500',
            lineHeight: '1.35',
            marginTop: '2px',
          }}
        >
          {card.description}
        </div>
      </div>

      {/* Circular Orange Arrow Button with Slide & Pop on Hover */}
      <motion.div
        animate={isHovered ? { x: 2, scale: 1.08 } : { x: [0, 2, 0], scale: 1 }}
        transition={
          isHovered
            ? { type: 'spring', stiffness: 450, damping: 18 }
            : { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }
        }
        style={{
          width: '30px',
          height: '30px',
          minWidth: '30px',
          borderRadius: '50%',
          background: isHovered
            ? 'linear-gradient(145deg, #FF7900 0%, #EA580C 100%)'
            : 'linear-gradient(145deg, #FF9E3D 0%, #FF7900 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isHovered
            ? '0 4px 12px rgba(234, 88, 12, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.4)'
            : '0 2.5px 8px rgba(255, 121, 0, 0.30), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
          color: '#FFFFFF',
          flexShrink: 0,
          transition: 'background 0.2s, box-shadow 0.2s',
        }}
      >
        <motion.div
          animate={isHovered ? { x: 1 } : { x: 0 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <ArrowRight size={14.5} color="#FFFFFF" strokeWidth={2.5} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const PortalLogin = ({ onNavigate, type }) => {
  // Modal states for functional authentication & recovery flows
  const [selectedPortal, setSelectedPortal] = useState(null); // card object | 'secure-login' | null
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showNeedHelp, setShowNeedHelp] = useState(false);

  // Authentication form state
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);
  const [authError, setAuthError] = useState('');

  // Password Recovery form state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle open auth modal for specific portal or redirect to dedicated page
  const handleOpenAuth = (portal) => {
    if (onNavigate) {
      if (portal.id === 'customer' || portal.id === 'client-access') {
        onNavigate('customer-login');
        return;
      }
      if (portal.id === 'partner' || portal.id === 'strategic-partners') {
        onNavigate('partner-login');
        return;
      }
      if (portal.id === 'agent' || portal.id === 'global-export') {
        onNavigate('agent-login');
        return;
      }
      if (portal.id === 'employee' || portal.id === 'enterprise-employee') {
        onNavigate('employee-login');
        return;
      }
      if (portal.id === 'admin' || portal.id === 'logistics-operations') {
        onNavigate('admin-login');
        return;
      }
      if (portal.id === 'vendor' || portal.id === 'supplier-network') {
        onNavigate('vendor-login');
        return;
      }
      if (portal.id === 'secure-login') {
        onNavigate('secure-login');
        return;
      }
    }
    setSelectedPortal(portal);
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    setAuthSuccess(false);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Please enter both your work email and password.');
      return;
    }
    setAuthError('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setAuthSuccess(true);
    }, 1000);
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    if (!recoveryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      return;
    }
    setRecoverySent(true);
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        backgroundImage: `url(${kplBackground4K})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-body)',
        color: '#171717',
        overflowX: 'hidden',
      }}
    >
      {/* ── 1. Top Navigation Bar (Consistent with Get a Quote) ── */}
      <Header
        onNavigate={onNavigate}
        currentRoute="portal-login"
        bgTheme="light"
        onQuoteClick={() => onNavigate && onNavigate('get-a-quote')}
        onTrackClick={() => onNavigate && onNavigate('track-shipment')}
      />

      {/* ── 2. Main Stage Content ── */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          width: '100%',
          padding: '24px var(--section-horizontal-padding, 132px) 64px var(--section-horizontal-padding, 132px)',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Breadcrumb / Back Indicator — Moved to Left Equal to Home */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
            color: '#626A78',
            marginBottom: '28px',
            fontWeight: '600',
          }}
        >
          <button
            onClick={() => onNavigate && onNavigate('home')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: 'transparent',
              border: 'none',
              color: '#FF7900',
              fontWeight: '700',
              cursor: 'pointer',
              padding: 0,
              fontSize: '12.5px',
            }}
          >
            <motion.span
              whileHover={{ x: -3 }}
              transition={{ type: 'spring', stiffness: 500 }}
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <ArrowLeft size={14} />
            </motion.span>
            Home
          </button>
          <span>/</span>
          <span style={{ color: '#092F70' }}>Portal Logins</span>
        </div>

        {/* ── 5. Main Login Container Card (Refined Glassmorphism Look) ── */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '780px', margin: '0 auto' }}>
          {/* Ambient Lighting Orbs behind glass for refraction depth */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-35px',
              right: '-25px',
              width: '260px',
              height: '260px',
              background: 'radial-gradient(circle, rgba(255, 154, 53, 0.32) 0%, rgba(255, 121, 0, 0) 70%)',
              filter: 'blur(45px)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '-35px',
              left: '-25px',
              width: '240px',
              height: '240px',
              background: 'radial-gradient(circle, rgba(255, 183, 127, 0.28) 0%, rgba(255, 121, 0, 0) 70%)',
              filter: 'blur(50px)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.08 }}
            style={{
              width: '100%',
              background:
                'linear-gradient(135deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.62) 50%, rgba(255, 248, 238, 0.72) 100%)',
              backdropFilter: 'blur(22px) saturate(190%)',
              WebkitBackdropFilter: 'blur(22px) saturate(190%)',
              borderRadius: '24px',
              border: '1.5px solid rgba(255, 196, 148, 0.8)',
              boxShadow:
                '0 24px 60px rgba(14, 42, 92, 0.08), 0 8px 24px rgba(255, 121, 0, 0.12), inset 0 1.5px 2px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(255, 121, 0, 0.08)',
              padding: '38px 32px 34px 32px',
              boxSizing: 'border-box',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* ── 6. Main Heading with Orange Decorative Lines ── */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                marginTop: '2px',
              }}
            >
              {/* Left Orange Decorative Gradient Line */}
              <div
                style={{
                  width: '54px',
                  height: '2.5px',
                  background: 'linear-gradient(90deg, rgba(255, 121, 0, 0) 0%, #FF7900 100%)',
                  borderRadius: '2px',
                }}
              />

              <h1
                style={{
                  fontSize: 'clamp(26px, 2.8vw, 32px)',
                  fontWeight: '800',
                  color: '#0E2A5C',
                  margin: 0,
                  letterSpacing: '-0.5px',
                  lineHeight: '1.15',
                  fontFamily: 'var(--font-heading)',
                  textAlign: 'center',
                }}
              >
                Portal Logins
              </h1>

              {/* Right Orange Decorative Gradient Line */}
              <div
                style={{
                  width: '54px',
                  height: '2.5px',
                  background: 'linear-gradient(90deg, #FF7900 0%, rgba(255, 121, 0, 0) 100%)',
                  borderRadius: '2px',
                }}
              />
            </div>

            {/* Subheading */}
            <p
              style={{
                textAlign: 'center',
                color: '#475569',
                fontSize: '13.5px',
                fontWeight: '600',
                margin: '6px 0 22px 0',
                fontFamily: 'var(--font-body)',
                letterSpacing: '-0.1px',
              }}
            >
              Access Your Account
            </p>

            {/* ── 7. Login Portal Cards: 2 Columns × 3 Rows (Corporate Glass Look & Icon Animations) ── */}
            <div
              className="portal-cards-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '14px 16px',
                marginBottom: 0,
              }}
            >
              {PORTAL_CARDS.map((card, idx) => (
                <PortalLoginCard
                  key={card.id}
                  card={card}
                  index={idx}
                  onSelect={handleOpenAuth}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      {/* ── 18. Functional Authentication Modal ── */}
      <AnimatePresence>
        {selectedPortal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 999999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{
                background: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                border: '1.5px solid #FFD6B5',
                boxShadow: '0 24px 60px rgba(255, 121, 0, 0.25)',
                width: '100%',
                maxWidth: '460px',
                padding: '36px 32px 30px 32px',
                position: 'relative',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => setSelectedPortal(null)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={16} />
              </button>

              {authSuccess ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                      boxShadow: '0 8px 24px rgba(16, 185, 129, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 18px auto',
                      color: '#FFFFFF',
                    }}
                  >
                    <CheckCircle2 size={34} strokeWidth={2.4} />
                  </motion.div>
                  <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#172B50', margin: '0 0 6px 0' }}>
                    Authentication Successful
                  </h3>
                  <p style={{ fontSize: '13.5px', color: '#626A78', margin: '0 0 24px 0', lineHeight: 1.5 }}>
                    Secure token generated for <strong>{authEmail}</strong>. Redirecting to your active logistics workspace...
                  </p>
                  <button
                    onClick={() => {
                      setSelectedPortal(null);
                      if (onNavigate) onNavigate('home');
                    }}
                    style={{
                      padding: '10px 28px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(255, 121, 0, 0.3)',
                    }}
                  >
                    Enter Workspace
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit}>
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        boxShadow: '0 4px 12px rgba(255, 121, 0, 0.25)',
                      }}
                    >
                      {React.createElement(selectedPortal.icon || UserRound, { size: 22, strokeWidth: 2.2 })}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#171717', margin: 0 }}>
                        {selectedPortal.title || 'Secure Portal Login'}
                      </h3>
                      <div style={{ fontSize: '11px', color: '#FF7900', fontWeight: '700', marginTop: '2px' }}>
                        {selectedPortal.badge || 'Enterprise Access'}
                      </div>
                    </div>
                  </div>

                  {authError && (
                    <div
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        fontSize: '11.5px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <AlertCircle size={14} />
                      <span>{authError}</span>
                    </div>
                  )}

                  {/* Work Email Field */}
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#172B50', marginBottom: '5px' }}>
                      Work Email Address
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type="email"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="name@company.com"
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px 0 38px',
                          borderRadius: '8px',
                          border: '1px solid #E5EAF0',
                          fontSize: '12.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E5EAF0')}
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                      <label style={{ fontSize: '11.5px', fontWeight: '700', color: '#172B50' }}>Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPortal(null);
                          setShowForgotPassword(true);
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#FF7900',
                          fontSize: '11px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Forgot?
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <KeyRound size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="••••••••••••"
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 38px 0 38px',
                          borderRadius: '8px',
                          border: '1px solid #E5EAF0',
                          fontSize: '12.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E5EAF0')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'transparent',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'flex',
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '22px' }}>
                    <input
                      type="checkbox"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ accentColor: '#FF7900', cursor: 'pointer' }}
                    />
                    <label htmlFor="rememberMe" style={{ fontSize: '11.5px', color: '#626A78', fontWeight: '600', cursor: 'pointer' }}>
                      Remember this workstation for 30 days
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      width: '100%',
                      height: '42px',
                      background: isSubmitting ? '#94A3B8' : 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      color: '#FFFFFF',
                      borderRadius: '999px',
                      border: 'none',
                      fontSize: '14px',
                      fontWeight: '800',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 6px 20px rgba(255, 121, 0, 0.35)',
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Sign In to Portal →</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 19. Forgot Password Modal ── */}
      <AnimatePresence>
        {showForgotPassword && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 999999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              style={{
                background: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                border: '1.5px solid #FFD6B5',
                boxShadow: '0 24px 60px rgba(255, 121, 0, 0.25)',
                width: '100%',
                maxWidth: '440px',
                padding: '36px 32px',
                position: 'relative',
              }}
            >
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setRecoverySent(false);
                }}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={16} />
              </button>

              {recoverySent ? (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      background: '#FFF7ED',
                      border: '2px solid #FF7900',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px auto',
                      color: '#FF7900',
                    }}
                  >
                    <Mail size={28} />
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#171717', margin: '0 0 6px 0' }}>
                    Reset Link Dispatched
                  </h3>
                  <p style={{ fontSize: '13px', color: '#626A78', margin: '0 0 20px 0', lineHeight: 1.5 }}>
                    Password recovery instructions have been sent to <strong>{recoveryEmail}</strong>. Please check your inbox and spam folder.
                  </p>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setRecoverySent(false);
                    }}
                    style={{
                      padding: '9px 24px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: '800',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit}>
                  <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#171717', margin: '0 0 6px 0' }}>
                    Reset Your Password
                  </h3>
                  <p style={{ fontSize: '12.5px', color: '#626A78', margin: '0 0 20px 0', lineHeight: 1.4 }}>
                    Enter your registered enterprise email address. We will send a secure verification link to reset your credentials.
                  </p>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#172B50', marginBottom: '5px' }}>
                      Registered Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="name@company.com"
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1px solid #E5EAF0',
                        fontSize: '12.5px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                      onBlur={(e) => (e.target.style.borderColor = '#E5EAF0')}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      height: '40px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      color: '#FFFFFF',
                      borderRadius: '999px',
                      border: 'none',
                      fontSize: '13.5px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      boxShadow: '0 6px 20px rgba(255, 121, 0, 0.35)',
                    }}
                  >
                    Send Recovery Link →
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 20. Need Help Modal ── */}
      <AnimatePresence>
        {showNeedHelp && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 999999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              style={{
                background: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                border: '1.5px solid #FFD6B5',
                boxShadow: '0 24px 60px rgba(255, 121, 0, 0.25)',
                width: '100%',
                maxWidth: '460px',
                padding: '36px 32px',
                position: 'relative',
              }}
            >
              <button
                onClick={() => setShowNeedHelp(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#FFF7ED',
                    border: '1.5px solid #FF7900',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FF7900',
                  }}
                >
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#171717', margin: 0 }}>
                    KPL Portal Support
                  </h3>
                  <div style={{ fontSize: '11px', color: '#FF7900', fontWeight: '700' }}>
                    24/7 Global Enterprise Help Desk
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '12.5px', color: '#626A78', lineHeight: 1.5, margin: '0 0 20px 0' }}>
                Having trouble logging in or need credential provisioning for your enterprise branch? Contact our dedicated portal administration desk.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <PhoneCall size={16} color="#FF7900" />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>Toll-Free Logistics Hotline</div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#171717' }}>+1 (800) 575-GLOBAL</div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <Mail size={16} color="#FF7900" />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>Direct Support Email</div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#171717' }}>portals@kpl-global.com</div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <MessageSquare size={16} color="#FF7900" />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>Live Chat Desk</div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#10B981' }}>Available 24/7 Online</div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowNeedHelp(false)}
                style={{
                  width: '100%',
                  height: '38px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '800',
                  cursor: 'pointer',
                }}
              >
                Close Support
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 21. Standard Global Link Footer ── */}
      <Footer onNavigate={onNavigate} />

      {/* ── Responsive Styling via Style Tag ── */}
      <style>{`
        @media (max-width: 720px) {
          .portal-cards-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
        }
      `}</style>
    </div>
  );
};
