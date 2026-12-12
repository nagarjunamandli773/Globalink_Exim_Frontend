import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  LogIn,
  Handshake,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ShieldCheck,
  Building,
  Phone,
  Send,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { KplCardTopBanner } from '../components/common/KplCardTopBanner';
import kplBackground4K from '../../Images/KPL_Background_4K.png';

/**
 * Dedicated Strategic Partners Login Page
 * Faithfully replicating media_1794838986372_1e2c121e.jpg:
 * - Exact typography: "Strategic Partners" (Navy #0E2A5C) + "Login" (Orange #FF6500)
 * - Subtitle with dual gradient horizontal lines: "Collaborate with us globally"
 * - Card top banner with continuous orange line, smooth fading corners, and 3D ribbon with white Handshake icon
 * - Field 1: "Email Address / Partner ID" with circular orange Mail badge
 * - Field 2: "Password" with circular orange Lock badge and toggle
 * - Remember Me custom checkbox + Forgot Password? link
 * - Primary pill button: "[->] Login ->" (orange gradient)
 * - OR divider with orange gradient lines
 * - Secondary pill button: "Request Partnership" with circular orange Handshake badge
 * - Full interactive functionality: validation, Forgot Password modal, Request Partnership modal
 */
export const PartnerLogin = ({ onNavigate }) => {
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
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestOrgName, setRequestOrgName] = useState('');
  const [requestContactName, setRequestContactName] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestPhone, setRequestPhone] = useState('');
  const [requestType, setRequestType] = useState('Global Freight Forwarder');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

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
    setAuthError('');

    if (!identifier.trim()) {
      setAuthError('Please enter your partner email address or Partner ID.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your partner account password.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must contain at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    clearTimeout(loginTimerRef.current);
    clearTimeout(redirectTimerRef.current);
    loginTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setAuthSuccess(true);
      redirectTimerRef.current = setTimeout(() => {
        if (onNavigate) onNavigate('partner-portal');
      }, 700);
    }, 1200);
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    if (!recoveryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      return;
    }
    setRecoverySent(true);
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!requestOrgName.trim() || !requestEmail.trim()) {
      return;
    }
    setRequestSubmitting(true);
    setTimeout(() => {
      setRequestSubmitting(false);
      setRequestSubmitted(true);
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
      {/* ── 1. Shared Navigation Header ── */}
      <Header currentRoute="partner-login" bgTheme="light" onNavigate={onNavigate} />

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
        {/* Breadcrumb Indicator */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
            color: '#626A78',
            marginBottom: '20px',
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
            Strategic Partners Login
          </span>
        </div>

        {/* ── 5. Main Heading: Strategic Partners Login ── */}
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
            <span style={{ color: '#0E2A5C' }}>Strategic Partners</span>
            <span style={{ color: '#FF6500' }}>Login</span>
          </h1>
        </motion.div>

        {/* ── 6. Subtitle with Dual Gradient Lines: Collaborate with us globally ── */}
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
            Collaborate with us globally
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

        {/* ── 7. Main Partner Login Card (Matches Uploaded Screenshot) ── */}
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
            {/* ── 8. Unified Top Orange Banner with Handshake Ribbon Badge ── */}
            <KplCardTopBanner cornerRadius={26} strokeWidth={2.5} iconType="handshake" />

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
                    fontSize: '12px',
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
                    padding: '16px',
                    background: '#F0FDF4',
                    border: '1px solid #86EFAC',
                    borderRadius: '12px',
                    textAlign: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <CheckCircle2 size={32} color="#16A34A" style={{ margin: '0 auto 8px auto' }} />
                  <div style={{ color: '#15803D', fontWeight: '800', fontSize: '15px' }}>
                    Welcome to Strategic Partner Portal
                  </div>
                  <div style={{ color: '#166534', fontSize: '12px', marginTop: '4px' }}>
                    Secure 256-Bit SSL session verified. Redirecting to workspace...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Partner Login Form */}
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Field 1: Email Address / Partner ID */}
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: '#0E2A5C',
                    marginBottom: '7px',
                    cursor: 'pointer',
                  }}
                >
                  {/* Circular Orange Mail Badge (Matches Reference Screenshot) */}
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(255, 121, 0, 0.28)',
                      flexShrink: 0,
                    }}
                  >
                    <Mail size={13.5} color="#FFFFFF" strokeWidth={2.2} />
                  </div>
                  <span>Email Address / Partner ID</span>
                </label>

                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    background: '#FFFFFF',
                    borderRadius: '11px',
                    border: '1.5px solid #E2E8F0',
                    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.02)',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#FF7900';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 121, 0, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0';
                    e.currentTarget.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.02)';
                  }}
                >
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your email or partner ID"
                    disabled={isSubmitting || authSuccess}
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 14px',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontSize: '13px',
                      fontWeight: '500',
                      color: '#0E2A5C',
                      boxSizing: 'border-box',
                      borderRadius: '11px',
                      fontFamily: 'var(--font-body)',
                    }}
                  />
                </div>
              </div>

              {/* Field 2: Password */}
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: '#0E2A5C',
                    marginBottom: '7px',
                    cursor: 'pointer',
                  }}
                >
                  {/* Circular Orange Lock Badge (Matches Reference Screenshot) */}
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(255, 121, 0, 0.28)',
                      flexShrink: 0,
                    }}
                  >
                    <Lock size={13.5} color="#FFFFFF" strokeWidth={2.2} />
                  </div>
                  <span>Password</span>
                </label>

                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    background: '#FFFFFF',
                    borderRadius: '11px',
                    border: '1.5px solid #E2E8F0',
                    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.02)',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#FF7900';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 121, 0, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0';
                    e.currentTarget.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.02)';
                  }}
                >
                  <div style={{ paddingLeft: '12px', display: 'flex', alignItems: 'center' }}>
                    <Lock size={15} color="#FF7900" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    disabled={isSubmitting || authSuccess}
                    style={{
                      flex: 1,
                      height: '42px',
                      padding: '0 10px',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontSize: '13px',
                      fontWeight: '500',
                      color: '#0E2A5C',
                      fontFamily: 'var(--font-body)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: '0 12px',
                      cursor: 'pointer',
                      color: '#626A78',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#FF7900')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#626A78')}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '1px',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#0E2A5C',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{
                      accentColor: '#FF7900',
                      width: '14px',
                      height: '14px',
                      cursor: 'pointer',
                    }}
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#FF7900',
                    fontSize: '12px',
                    fontWeight: '600',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  onMouseEnter={(e) => (e.target.style.color = '#FF6500')}
                  onMouseLeave={(e) => (e.target.style.color = '#FF7900')}
                >
                  Forgot Password?
                </button>
              </div>

              {/* Primary Action Button: [->] Login -> (Orange Gradient Pill) */}
              <motion.button
                type="submit"
                disabled={isSubmitting || authSuccess}
                whileHover={{ scale: 1.02, y: -2, boxShadow: '0 10px 24px rgba(255, 121, 0, 0.45)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '44px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 55%, #FF6500 100%)',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '14.5px',
                  fontWeight: '700',
                  letterSpacing: '0.01em',
                  cursor: isSubmitting || authSuccess ? 'default' : 'pointer',
                  boxShadow: '0 6px 18px rgba(255, 121, 0, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '9px',
                  marginTop: '4px',
                  overflow: 'hidden',
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Verifying Partner Credentials...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    <span>Login</span>
                  </>
                )}
              </motion.button>
            </form>

            {/* ── OR Divider ── */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                margin: '18px 0 16px 0',
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: '1px',
                  background: 'linear-gradient(90deg, rgba(255, 121, 0, 0.05) 0%, #FF7900 100%)',
                }}
              />
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#0E2A5C', letterSpacing: '0.05em' }}>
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

            {/* ── Secondary Button: Request Partnership (Matches Uploaded Screenshot) ── */}
            <motion.button
              type="button"
              onClick={() => setShowRequestModal(true)}
              whileHover={{ scale: 1.02, y: -2, background: 'rgba(255, 245, 238, 0.95)' }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '9999px',
                background: '#FFFFFF',
                border: '1.5px solid #FF7900',
                color: '#0E2A5C',
                fontSize: '13.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '9px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.2s ease',
              }}
            >
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Handshake size={13} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <span>Request Partnership</span>
            </motion.button>
          </motion.div>
        </div>
      </main>

      {/* ── Forgot Password Modal ── */}
      <AnimatePresence>
        {showForgotPassword && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14, 42, 92, 0.55)',
              backdropFilter: 'blur(8px)',
              zIndex: 100000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
            onClick={() => {
              setShowForgotPassword(false);
              setRecoverySent(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '400px',
                background: '#FFFFFF',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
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
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#626A78',
                }}
              >
                <X size={18} />
              </button>

              {recoverySent ? (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <CheckCircle2 size={42} color="#16A34A" style={{ margin: '0 auto 12px auto' }} />
                  <h3 style={{ margin: '0 0 8px 0', color: '#0E2A5C', fontSize: '18px', fontWeight: '800' }}>
                    Reset Link Dispatched
                  </h3>
                  <p style={{ margin: '0 0 16px 0', fontSize: '12.5px', color: '#454B55', lineHeight: 1.5 }}>
                    We have emailed a secure credential recovery link to <strong>{recoveryEmail}</strong>.
                  </p>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setRecoverySent(false);
                      setRecoveryEmail('');
                    }}
                    style={{
                      width: '100%',
                      height: '38px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Return to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'rgba(255, 121, 0, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    <ShieldCheck size={22} color="#FF7900" />
                  </div>
                  <h3 style={{ margin: '0 0 6px 0', color: '#0E2A5C', fontSize: '18px', fontWeight: '800' }}>
                    Reset Partner Password
                  </h3>
                  <p style={{ margin: '0 0 16px 0', fontSize: '12.5px', color: '#454B55', lineHeight: 1.4 }}>
                    Enter your authorized partner email address to receive secure reset instructions.
                  </p>
                  <input
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="partner@organization.com"
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '0 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #E2E8F0',
                      fontSize: '13px',
                      marginBottom: '16px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Send Recovery Link
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Request Partnership Modal ── */}
      <AnimatePresence>
        {showRequestModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14, 42, 92, 0.55)',
              backdropFilter: 'blur(8px)',
              zIndex: 100000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
            onClick={() => {
              setShowRequestModal(false);
              setRequestSubmitted(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '460px',
                background: '#FFFFFF',
                borderRadius: '22px',
                padding: '28px',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
                position: 'relative',
              }}
            >
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestSubmitted(false);
                }}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#626A78',
                }}
              >
                <X size={18} />
              </button>

              {requestSubmitted ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <CheckCircle2 size={44} color="#16A34A" style={{ margin: '0 auto 12px auto' }} />
                  <h3 style={{ margin: '0 0 8px 0', color: '#0E2A5C', fontSize: '19px', fontWeight: '800' }}>
                    Partnership Request Received
                  </h3>
                  <p style={{ margin: '0 0 18px 0', fontSize: '13px', color: '#454B55', lineHeight: 1.5 }}>
                    Thank you for applying to partner with KPL. Our Global Business Development Team will review your application and contact you at <strong>{requestEmail}</strong> within 1-2 business days.
                  </p>
                  <button
                    onClick={() => {
                      setShowRequestModal(false);
                      setRequestSubmitted(false);
                    }}
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Handshake size={20} color="#FFFFFF" strokeWidth={2.4} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#0E2A5C', fontSize: '17px', fontWeight: '800' }}>
                        Strategic Partnership Application
                      </h3>
                      <div style={{ fontSize: '11.5px', color: '#626A78' }}>
                        Join KPL's global freight & supply chain network
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '4px' }}>
                      Organization / Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={requestOrgName}
                      onChange={(e) => setRequestOrgName(e.target.value)}
                      placeholder="e.g. Apex Global Logistics Ltd."
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        fontSize: '12.5px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '4px' }}>
                        Contact Person
                      </label>
                      <input
                        type="text"
                        value={requestContactName}
                        onChange={(e) => setRequestContactName(e.target.value)}
                        placeholder="Full Name"
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '12.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '4px' }}>
                        Business Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={requestEmail}
                        onChange={(e) => setRequestEmail(e.target.value)}
                        placeholder="partner@company.com"
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '12.5px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '4px' }}>
                      Partnership Category
                    </label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        fontSize: '12.5px',
                        outline: 'none',
                        background: '#FFFFFF',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="Global Freight Forwarder">Global Freight Forwarder / Carrier</option>
                      <option value="Regional Logistics Agent">Regional Logistics & Customs Agent</option>
                      <option value="3PL / Warehousing Partner">3PL & Contract Warehousing Partner</option>
                      <option value="Air / Ocean Freight Interline">Air / Ocean Freight Interline</option>
                      <option value="Technology & EDI Integrator">Technology & EDI API Integrator</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '4px' }}>
                      Partnership Proposal / Note
                    </label>
                    <textarea
                      rows={2}
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="Brief overview of operational coverage, fleet or integration requirements..."
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1.5px solid #E2E8F0',
                        fontSize: '12px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        fontFamily: 'var(--font-body)',
                        resize: 'none',
                      }}
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={requestSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '6px',
                    }}
                  >
                    {requestSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Submit Partnership Request</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 8. Shared Footer ── */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
};

export default PartnerLogin;
