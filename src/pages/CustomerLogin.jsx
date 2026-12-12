import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserRound,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  LogIn,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ShieldCheck,
  Building,
  Phone,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { KplCardTopBanner } from '../components/common/KplCardTopBanner';
import kplBackground4K from '../../Images/KPL_Background_4K.png';

/**
 * Dedicated Customer Login Page
 * Faithfully recreating the design, layout, colors, and styling from the reference screenshot:
 * - Exact typography: "Customer" in dark navy (#0E2A5C) + "Login" in vibrant orange (#FF6500)
 * - Subtitle with dual gradient horizontal lines
 * - Rounded card container with warm border and soft shadow
 * - Floating orange lock ribbon badge overlapping the card's top edge
 * - Form fields with circular orange icon badges, inner icons, and clean inputs
 * - Remember Me custom checkbox + Forgot Password? link
 * - Primary pill button: LogIn icon + "Login" + ArrowRight icon
 * - OR separator with dual gradient lines
 * - Secondary pill button: UserPlus icon + "Create Account"
 * - Full interactive functionality: Authentication validation, Forgot Password modal, Create Account modal
 */
// Portal configurations for all dedicated login portals
const PORTAL_CONFIGS = {
  customer: {
    firstWord: 'Customer',
    secondWord: 'Login',
    subtitle: 'Track your shipments, manage your orders and stay connected globally',
    idLabel: 'Email Address / Customer ID',
    idPlaceholder: 'Enter your email or customer ID',
    badge: 'Customer Portal',
    workspaceRoute: 'customer-portal',
  },
  partner: {
    firstWord: 'Partner',
    secondWord: 'Login',
    subtitle: 'Collaborate with us globally and manage partner integrations',
    idLabel: 'Partner Email / Partner ID',
    idPlaceholder: 'Enter your partner email or ID',
    badge: 'Strategic Partners',
    workspaceRoute: 'partner-portal',
  },
  agent: {
    firstWord: 'Agent',
    secondWord: 'Login',
    subtitle: 'Manage bookings, shipments and freight agent network',
    idLabel: 'Freight Agent Email / Agent ID',
    idPlaceholder: 'Enter your agent email or ID',
    badge: 'Freight Agent Network',
    workspaceRoute: 'agent-portal',
  },
  employee: {
    firstWord: 'Employee',
    secondWord: 'Portal',
    subtitle: 'Access internal systems, operations desk and staff tools',
    idLabel: 'Staff Email / Employee ID',
    idPlaceholder: 'Enter your staff email or ID',
    badge: 'Enterprise Staff',
    workspaceRoute: 'employee-portal',
  },
  admin: {
    firstWord: 'Admin',
    secondWord: 'Login',
    subtitle: 'Manage portal operations, system access and enterprise compliance',
    idLabel: 'Admin Work Email / Admin ID',
    idPlaceholder: 'Enter your administrator credentials',
    badge: 'Operations Desk',
    workspaceRoute: 'admin-portal',
  },
  vendor: {
    firstWord: 'Vendor',
    secondWord: 'Login',
    subtitle: 'Partner for growth, supplier network and purchase orders',
    idLabel: 'Supplier Email / Vendor ID',
    idPlaceholder: 'Enter your vendor email or ID',
    badge: 'Supplier Network',
    workspaceRoute: 'vendor-portal',
  },
  secure: {
    firstWord: 'Secure',
    secondWord: 'Login',
    subtitle: 'Unified Enterprise 256-Bit SSL Single Sign-On Gateway',
    idLabel: 'Corporate Email / Unified ID',
    idPlaceholder: 'Enter your corporate email or ID',
    badge: 'Unified Gateway',
    workspaceRoute: 'secure-portal',
  },
};

export const CustomerLogin = ({ onNavigate, portalType = 'customer' }) => {
  // Determine active portal config
  const getPortalConfig = () => {
    const key = (portalType || '').toLowerCase();
    if (key.includes('partner') || key === 'strategic-partners') return PORTAL_CONFIGS.partner;
    if (key.includes('agent') || key === 'global-export') return PORTAL_CONFIGS.agent;
    if (key.includes('employee') || key === 'enterprise-employee') return PORTAL_CONFIGS.employee;
    if (key.includes('admin') || key === 'logistics-operations') return PORTAL_CONFIGS.admin;
    if (key.includes('vendor') || key === 'supplier-network') return PORTAL_CONFIGS.vendor;
    if (key.includes('secure')) return PORTAL_CONFIGS.secure;
    return PORTAL_CONFIGS.customer;
  };

  const portalConfig = getPortalConfig();

  // Authentication form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState(false);

  // Modals state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [regFullName, setRegFullName] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);

  const loginTimerRef = useRef(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      clearTimeout(loginTimerRef.current);
      clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setAuthError('Please enter both your Email / Customer ID and Password.');
      return;
    }
    setAuthError('');
    setIsSubmitting(true);
    clearTimeout(loginTimerRef.current);
    clearTimeout(redirectTimerRef.current);

    // Simulate enterprise authentication handshake and open portal workspace
    loginTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setAuthSuccess(true);
      redirectTimerRef.current = setTimeout(() => {
        if (onNavigate) onNavigate(portalConfig.workspaceRoute);
      }, 700);
    }, 1100);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
    setTimeout(() => {
      setForgotSent(false);
      setShowForgotPassword(false);
      setForgotEmail('');
    }, 2400);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regFullName.trim() || !regEmail.trim() || !regPassword.trim()) return;
    setRegSubmitting(true);
    setTimeout(() => {
      setRegSubmitting(false);
      setRegSuccess(true);
      setTimeout(() => {
        setRegSuccess(false);
        setShowCreateAccount(false);
        setIdentifier(regEmail);
      }, 1800);
    }, 1200);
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
      {/* ── 1. Top Navigation Bar ── */}
      <Header
        onNavigate={onNavigate}
        currentRoute={portalType || "customer-login"}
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
          alignItems: 'center',
        }}
      >
        {/* Breadcrumb Navigation — Aligned Left */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
            color: '#626A78',
            marginBottom: '24px',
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
          <button
            onClick={() => onNavigate && onNavigate('portal-login')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#626A78',
              fontWeight: '600',
              cursor: 'pointer',
              padding: 0,
              fontSize: '12.5px',
            }}
            onMouseEnter={(e) => (e.target.style.color = '#FF7900')}
            onMouseLeave={(e) => (e.target.style.color = '#626A78')}
          >
            Portal Logins
          </button>
          <span>/</span>
          <span style={{ color: '#0E2A5C', fontWeight: '700' }}>
            {portalConfig.firstWord} {portalConfig.secondWord}
          </span>
        </div>

        {/* ── 5. Main Heading: Dual-Tone Title (Refined Reduced Font Size) ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: 'center', marginBottom: '6px' }}
        >
          <h1
            style={{
              fontSize: 'clamp(20px, 2.2vw, 24px)',
              fontWeight: '700',
              letterSpacing: '-0.35px',
              margin: 0,
              lineHeight: 1.25,
              fontFamily: 'var(--font-heading)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <span style={{ color: '#0E2A5C' }}>{portalConfig.firstWord}</span>
            <span style={{ color: '#FF6500' }}>{portalConfig.secondWord}</span>
          </h1>
        </motion.div>

        {/* ── 6. Subtitle with Dual Gradient Lines (Refined Reduced Font Size) ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginBottom: '24px',
            maxWidth: '680px',
            width: '100%',
          }}
        >
          {/* Left Decorative Gradient Line */}
          <div
            style={{
              flex: 1,
              maxWidth: '65px',
              height: '1.2px',
              background: 'linear-gradient(90deg, rgba(255, 121, 0, 0) 0%, #FF8500 100%)',
              borderRadius: '2px',
            }}
          />

          <p
            style={{
              margin: 0,
              fontSize: 'clamp(11px, 1.05vw, 12px)',
              color: '#475569',
              fontWeight: '500',
              textAlign: 'center',
              letterSpacing: '-0.05px',
              fontFamily: 'var(--font-body)',
              lineHeight: 1.4,
            }}
          >
            {portalConfig.subtitle}
          </p>

          {/* Right Decorative Gradient Line */}
          <div
            style={{
              flex: 1,
              maxWidth: '65px',
              height: '1.2px',
              background: 'linear-gradient(90deg, #FF8500 0%, rgba(255, 121, 0, 0) 100%)',
              borderRadius: '2px',
            }}
          />
        </motion.div>

        {/* ── 7. Main Login Card Container (Matches Attached Screenshot) ── */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '440px', margin: '0 auto' }}>
          {/* Ambient Lighting Orbs behind glass for refraction depth */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-30px',
              right: '-25px',
              width: '220px',
              height: '220px',
              background: 'radial-gradient(circle, rgba(255, 154, 53, 0.30) 0%, rgba(255, 121, 0, 0) 70%)',
              filter: 'blur(45px)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '-30px',
              left: '-25px',
              width: '200px',
              height: '200px',
              background: 'radial-gradient(circle, rgba(255, 183, 127, 0.25) 0%, rgba(255, 121, 0, 0) 70%)',
              filter: 'blur(50px)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
            style={{
              position: 'relative',
              width: '100%',
              background:
                'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 250, 246, 0.94) 100%)',
              backdropFilter: 'blur(22px) saturate(190%)',
              WebkitBackdropFilter: 'blur(22px) saturate(190%)',
              borderRadius: '26px',
              border: '1.5px solid #E5EAF0',
              borderTopColor: 'transparent',
              boxShadow:
                '0 24px 60px rgba(0, 0, 0, 0.07), 0 8px 24px rgba(255, 121, 0, 0.08), inset 0 1.5px 2px rgba(255, 255, 255, 1)',
              padding: '40px 28px 28px 28px',
              boxSizing: 'border-box',
              zIndex: 1,
            }}
          >
            {/* ── 8. Unified Continuous Top Orange Banner (Left Corner + Top Line + Center 3D Lock Ribbon + Right Corner) ── */}
            <KplCardTopBanner cornerRadius={26} strokeWidth={2.5} />

            {/* Error Banner */}
            <AnimatePresence>
              {authError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 12px',
                    background: '#FEF2F2',
                    border: '1px solid #FCA5A5',
                    borderRadius: '10px',
                    color: '#DC2626',
                    fontSize: '11.5px',
                    fontWeight: '600',
                    marginBottom: '16px',
                  }}
                >
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  <span>{authError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success Banner */}
            <AnimatePresence>
              {authSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    background: '#ECFDF5',
                    border: '1px solid #6EE7B7',
                    borderRadius: '10px',
                    color: '#065F46',
                    fontSize: '12px',
                    fontWeight: '700',
                    marginBottom: '16px',
                  }}
                >
                  <CheckCircle2 size={16} color="#10B981" />
                  <span>Welcome back! Opening {portalConfig.badge}...</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleLoginSubmit}>
              {/* ── 9. Field 1: Email Address / Customer ID ── */}
              <div style={{ marginBottom: '18px' }}>
                {/* Field Header: Icon Badge + Label */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 6 }}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(255, 121, 0, 0.32)',
                      flexShrink: 0,
                    }}
                  >
                    <UserRound size={14} color="#FFFFFF" strokeWidth={2.4} />
                  </motion.div>
                  <label
                    style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#0E2A5C',
                      letterSpacing: '-0.1px',
                    }}
                  >
                    {portalConfig.idLabel}
                  </label>
                </div>

                {/* Input Container with Inner Mail Icon */}
                <div style={{ position: 'relative', width: '100%' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <Mail size={15} color="#94A3B8" />
                  </div>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={portalConfig.idPlaceholder}
                    required
                    style={{
                      width: '100%',
                      height: '42px',
                      background: '#FFFFFF',
                      border: '1.5px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '0 14px 0 38px',
                      fontSize: '13px',
                      color: '#171717',
                      fontFamily: 'var(--font-body)',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#FF7900';
                      e.target.style.boxShadow = '0 0 0 3.5px rgba(255, 121, 0, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#E2E8F0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* ── 10. Field 2: Password ── */}
              <div style={{ marginBottom: '14px' }}>
                {/* Field Header: Icon Badge + Label */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: -6 }}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(255, 121, 0, 0.32)',
                      flexShrink: 0,
                    }}
                  >
                    <Lock size={14} color="#FFFFFF" strokeWidth={2.4} />
                  </motion.div>
                  <label
                    style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#0E2A5C',
                      letterSpacing: '-0.1px',
                    }}
                  >
                    Password
                  </label>
                </div>

                {/* Input Container with Inner Lock Icon & Toggle Eye */}
                <div style={{ position: 'relative', width: '100%' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <Lock size={15} color="#94A3B8" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    style={{
                      width: '100%',
                      height: '42px',
                      background: '#FFFFFF',
                      border: '1.5px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '0 40px 0 38px',
                      fontSize: '13px',
                      color: '#171717',
                      fontFamily: 'var(--font-body)',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#FF7900';
                      e.target.style.boxShadow = '0 0 0 3.5px rgba(255, 121, 0, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#E2E8F0';
                      e.target.style.boxShadow = 'none';
                    }}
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
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      color: '#94A3B8',
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* ── 11. Remember Me & Forgot Password Row ── */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '20px',
                  fontSize: '12px',
                }}
              >
                {/* Remember Me Checkbox */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    color: '#172B50',
                    fontWeight: '600',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{ display: 'none' }}
                  />
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '4px',
                      border: rememberMe ? '1.5px solid #FF7900' : '1.5px solid #CBD5E1',
                      background: rememberMe ? '#FF7900' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s',
                    }}
                  >
                    {rememberMe && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path
                          d="M1 4L3.8 7L9 1"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <span>Remember Me</span>
                </label>

                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#FF7900',
                    fontWeight: '700',
                    fontSize: '12px',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => (e.target.style.color = '#E65C00')}
                  onMouseLeave={(e) => (e.target.style.color = '#FF7900')}
                >
                  Forgot Password?
                </button>
              </div>

              {/* ── 12. Primary Action Button: "Login →" ── */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02, y: -2, boxShadow: '0 10px 28px rgba(255, 121, 0, 0.48)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  height: '42px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 55%, #FF6500 100%)',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '14.5px',
                  fontWeight: '800',
                  letterSpacing: '-0.1px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 6px 20px rgba(255, 121, 0, 0.38)',
                  fontFamily: 'var(--font-body)',
                  transition: 'box-shadow 0.25s',
                  marginBottom: '16px',
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={16} color="#FFFFFF" strokeWidth={2.4} />
                    <span>Login</span>
                  </>
                )}
              </motion.button>
            </form>

            {/* ── 13. "OR" Separator ── */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                margin: '12px 0 16px 0',
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: '1px',
                  background: 'linear-gradient(90deg, rgba(255, 121, 0, 0.05) 0%, #FF7900 100%)',
                }}
              />
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: '800',
                  color: '#171717',
                  letterSpacing: '0.04em',
                }}
              >
                OR
              </span>
              <div
                style={{
                  flex: 1,
                  height: '1px',
                  background: 'linear-gradient(90deg, #FF7900 0%, rgba(255, 121, 0, 0.05) 100%)',
                }}
              />
            </div>

            {/* ── 14. Secondary Action Button: "+ Create Account" (Vibrant Orange Border) ── */}
            <motion.button
              type="button"
              whileHover={{
                scale: 1.02,
                y: -1.5,
                background: '#FFF8F2',
                boxShadow: '0 8px 22px rgba(255, 121, 0, 0.22)',
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCreateAccount(true)}
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '999px',
                background: '#FFFFFF',
                border: '1.5px solid #FF7900',
                color: '#0E2A5C',
                fontSize: '13.5px',
                fontWeight: '800',
                letterSpacing: '-0.1px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
            >
              <UserPlus size={17} color="#0E2A5C" strokeWidth={2.4} />
              <span>Create Account</span>
            </motion.button>
          </motion.div>
        </div>
      </main>

      {/* ── 15. Functional Forgot Password Modal ── */}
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
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{
                background: 'rgba(255, 255, 255, 0.96)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                border: '1.5px solid #FFD6B5',
                boxShadow: '0 24px 60px rgba(255, 121, 0, 0.25)',
                width: '100%',
                maxWidth: '430px',
                padding: '32px 28px',
                position: 'relative',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setForgotSent(false);
                }}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #FFE5CF 0%, #FFD6B5 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px auto',
                  }}
                >
                  <Lock size={20} color="#FF7900" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#171717', margin: '0 0 4px 0' }}>
                  Reset Customer Password
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Enter your registered work email to receive password recovery instructions.
                </p>
              </div>

              {forgotSent ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '16px',
                    background: '#ECFDF5',
                    borderRadius: '12px',
                    color: '#065F46',
                    fontSize: '12.5px',
                    fontWeight: '600',
                  }}
                >
                  <CheckCircle2 size={24} color="#10B981" style={{ margin: '0 auto 6px auto' }} />
                  <div>Password reset link dispatched to {forgotEmail}!</div>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#171717', marginBottom: '6px' }}>
                      Registered Work Email
                    </label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. john@company.com"
                      required
                      style={{
                        width: '100%',
                        height: '40px',
                        borderRadius: '10px',
                        border: '1.5px solid #E2E8F0',
                        padding: '0 12px',
                        fontSize: '13px',
                        boxSizing: 'border-box',
                        outline: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                      onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: '800',
                      cursor: 'pointer',
                    }}
                  >
                    Send Reset Instructions
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 16. Functional Create Account Modal ── */}
      <AnimatePresence>
        {showCreateAccount && (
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
                background: 'rgba(255, 255, 255, 0.97)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                border: '1.5px solid #FFD6B5',
                boxShadow: '0 24px 60px rgba(255, 121, 0, 0.25)',
                width: '100%',
                maxWidth: '460px',
                padding: '30px 26px',
                position: 'relative',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => {
                  setShowCreateAccount(false);
                  setRegSuccess(false);
                }}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #FFE5CF 0%, #FFD6B5 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 10px auto',
                  }}
                >
                  <UserPlus size={18} color="#FF7900" />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#171717', margin: '0 0 4px 0' }}>
                  Register Customer Portal Account
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Instant access to real-time cargo tracking, booking management, and live rates.
                </p>
              </div>

              {regSuccess ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '18px',
                    background: '#ECFDF5',
                    borderRadius: '12px',
                    color: '#065F46',
                    fontSize: '13px',
                    fontWeight: '700',
                  }}
                >
                  <CheckCircle2 size={28} color="#10B981" style={{ margin: '0 auto 8px auto' }} />
                  <div>Account registered successfully!</div>
                  <div style={{ fontSize: '11px', color: '#047857', marginTop: '4px' }}>
                    Redirecting to your login screen...
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#171717', marginBottom: '4px' }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="John Doe"
                        required
                        style={{
                          width: '100%',
                          height: '38px',
                          borderRadius: '8px',
                          border: '1.5px solid #E2E8F0',
                          padding: '0 10px',
                          fontSize: '12px',
                          boxSizing: 'border-box',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#171717', marginBottom: '4px' }}>
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={regCompany}
                        onChange={(e) => setRegCompany(e.target.value)}
                        placeholder="Acme Global"
                        style={{
                          width: '100%',
                          height: '38px',
                          borderRadius: '8px',
                          border: '1.5px solid #E2E8F0',
                          padding: '0 10px',
                          fontSize: '12px',
                          boxSizing: 'border-box',
                          outline: 'none',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#171717', marginBottom: '4px' }}>
                      Work Email *
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="john@company.com"
                      required
                      style={{
                        width: '100%',
                        height: '38px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        padding: '0 10px',
                        fontSize: '12px',
                        boxSizing: 'border-box',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#171717', marginBottom: '4px' }}>
                      Password *
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      style={{
                        width: '100%',
                        height: '38px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        padding: '0 10px',
                        fontSize: '12px',
                        boxSizing: 'border-box',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={regSubmitting}
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: '800',
                      cursor: regSubmitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {regSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Registering Account...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Create Customer Account</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 17. Standard Global Link Footer ── */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
};
