import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ShieldCheck,
  Building,
  Phone,
  Send,
  Globe2,
  FileText,
  MapPin,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { KplCardTopBanner } from '../components/common/KplCardTopBanner';
import { AgentNetworkIcon } from '../components/common/AgentNetworkIcon';
import kplBackground4K from '../../Images/KPL_Background_4K.png';

/**
 * Dedicated Agent Login Page
 * Faithfully replicating media_1794915919831_680ba57f.jpg:
 * - Exact typography: "Agent" (Navy #0E2A5C) + "Login" (Orange #FF6500)
 * - Subtitle with dual gradient horizontal lines: "Sign in to your agent portal"
 * - Card top banner with continuous orange line, smooth fading corners, and 3D ribbon with white Agent Network Globe icon
 * - Field 1: "Email Address / Agent ID" with circular orange Mail badge
 * - Field 2: "Password" with circular orange Lock badge and inner lock icon + eye toggle
 * - Remember Me custom checkbox + Forgot Password? link
 * - Primary pill button: "[->] Login ->" (orange gradient)
 * - OR divider with orange gradient lines
 * - Secondary pill button: "Request Agent Access" with circular orange Agent Network badge
 * - Full interactive functionality: validation, Forgot Password modal, Request Agent Access modal
 */
export const AgentLogin = ({ onNavigate }) => {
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
  const [requestLicense, setRequestLicense] = useState('');
  const [requestRegion, setRequestRegion] = useState('');
  const [requestType, setRequestType] = useState('Freight Forwarding Agent');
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
      setAuthError('Please enter your agent email address or Agent ID.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your agent account password.');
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
        if (onNavigate) onNavigate('agent-portal');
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
    if (!requestOrgName.trim() || !requestContactName.trim() || !requestEmail.trim()) {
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
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#F8FAFC',
        backgroundImage: `url(${kplBackground4K})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        color: '#0E2A5C',
        overflowX: 'hidden',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* ── 1. Global Navigation Header ── */}
      <Header
        currentRoute="agent-login"
        bgTheme="light"
        onNavigate={onNavigate}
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
            Agent Login
          </span>
        </div>

        {/* ── 5. Main Heading: Agent Login ── */}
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
            <span style={{ color: '#0E2A5C' }}>Agent</span>
            <span style={{ color: '#FF6500' }}>Login</span>
          </h1>
        </motion.div>

        {/* ── 6. Subtitle with Dual Gradient Lines: Sign in to your agent portal ── */}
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
            Sign in to your agent portal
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

        {/* ── 7. Main Agent Login Card (Matches Uploaded Screenshot) ── */}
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
            {/* ── 8. Unified Top Orange Banner with Agent Network Globe Ribbon Badge ── */}
            <KplCardTopBanner cornerRadius={26} strokeWidth={2.5} iconType="agent" />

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
                    Welcome to Freight Agent Portal
                  </div>
                  <div style={{ color: '#166534', fontSize: '12px', marginTop: '4px' }}>
                    Authenticated agent session verified. Connecting to global bookings desk...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Agent Login Form */}
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Field 1: Email Address / Agent ID */}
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
                  <span>Email Address / Agent ID</span>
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
                    placeholder="Enter your email or agent ID"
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
                    <span>Verifying Agent Credentials...</span>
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

            {/* ── Secondary Button: Request Agent Access (Matches Uploaded Screenshot) ── */}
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
                gap: '10px',
                boxShadow: '0 3px 10px rgba(255, 121, 0, 0.12)',
                transition: 'border-color 0.2s, background-color 0.2s',
              }}
            >
              {/* Circular Orange Badge with Agent Globe Network Icon */}
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(255, 121, 0, 0.28)',
                  flexShrink: 0,
                }}
              >
                <AgentNetworkIcon size={19} color="#FFFFFF" strokeWidth={1.8} />
              </div>
              <span>Request Agent Access</span>
            </motion.button>
          </motion.div>
        </div>
      </main>

      {/* ── 9. Global Footer ── */}
      <Footer onNavigate={onNavigate} />

      {/* ── 10. Forgot Password Modal ── */}
      <AnimatePresence>
        {showForgotPassword && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(14, 42, 92, 0.45)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              boxSizing: 'border-box',
            }}
            onClick={() => {
              setShowForgotPassword(false);
              setRecoverySent(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '430px',
                background: '#FFFFFF',
                borderRadius: '20px',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.22)',
                border: '1.5px solid #FF8500',
                padding: '30px 26px',
                boxSizing: 'border-box',
              }}
              onClick={(e) => e.stopPropagation()}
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
                  color: '#626A78',
                }}
              >
                <X size={16} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: 'rgba(255, 121, 0, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px auto',
                  }}
                >
                  <Lock size={22} color="#FF7900" />
                </div>
                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#0E2A5C',
                    margin: '0 0 6px 0',
                    fontFamily: 'var(--font-heading)',
                  }}
                >
                  Reset Agent Password
                </h3>
                <p style={{ fontSize: '12.5px', color: '#626A78', margin: 0, lineHeight: 1.45 }}>
                  Enter your registered agent work email or Agent ID. We will send an authenticated password reset link.
                </p>
              </div>

              {recoverySent ? (
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                  <CheckCircle2 size={44} color="#16A34A" style={{ margin: '0 auto 12px auto' }} />
                  <div style={{ fontWeight: '700', color: '#0E2A5C', fontSize: '15px' }}>
                    Password Reset Link Dispatched
                  </div>
                  <p style={{ fontSize: '12px', color: '#626A78', margin: '8px 0 20px 0', lineHeight: 1.45 }}>
                    We have dispatched verification instructions to <strong>{recoveryEmail}</strong>. Please check your inbox and corporate spam filter.
                  </p>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setRecoverySent(false);
                      setRecoveryEmail('');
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
                      fontSize: '13px',
                    }}
                  >
                    Back to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#0E2A5C',
                        marginBottom: '6px',
                      }}
                    >
                      Agent Work Email or Agent ID
                    </label>
                    <input
                      type="text"
                      required
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="agent@company.com or AG-XXXX"
                      style={{
                        width: '100%',
                        height: '42px',
                        padding: '0 12px',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: '10px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#0E2A5C',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                      onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      height: '42px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '13.5px',
                      marginTop: '4px',
                      boxShadow: '0 4px 14px rgba(255, 121, 0, 0.3)',
                    }}
                  >
                    Send Reset Link
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 11. Request Agent Access Modal ── */}
      <AnimatePresence>
        {showRequestModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(14, 42, 92, 0.50)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              boxSizing: 'border-box',
            }}
            onClick={() => {
              if (!requestSubmitting) {
                setShowRequestModal(false);
                setRequestSubmitted(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '540px',
                maxHeight: '90vh',
                overflowY: 'auto',
                background: '#FFFFFF',
                borderRadius: '24px',
                boxShadow: '0 30px 70px rgba(0, 0, 0, 0.25)',
                border: '1.5px solid #FF8500',
                padding: '32px 28px',
                boxSizing: 'border-box',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestSubmitted(false);
                }}
                disabled={requestSubmitting}
                style={{
                  position: 'absolute',
                  top: '18px',
                  right: '18px',
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#626A78',
                }}
              >
                <X size={16} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '22px' }}>
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(255, 154, 53, 0.2) 0%, rgba(255, 121, 0, 0.15) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px auto',
                  }}
                >
                  <AgentNetworkIcon size={26} color="#FF7900" />
                </div>
                <h3
                  style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#0E2A5C',
                    margin: '0 0 6px 0',
                    fontFamily: 'var(--font-heading)',
                  }}
                >
                  Request Freight Agent Access
                </h3>
                <p style={{ fontSize: '12.5px', color: '#626A78', margin: 0, lineHeight: 1.45 }}>
                  Join the KPL Freight Forwarding Network. Access preferred carrier rates, spot rate calculators, and dedicated agent support.
                </p>
              </div>

              {requestSubmitted ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <CheckCircle2 size={52} color="#16A34A" style={{ margin: '0 auto 14px auto' }} />
                  <div style={{ fontWeight: '800', color: '#0E2A5C', fontSize: '17px' }}>
                    Agent Access Application Received
                  </div>
                  <p style={{ fontSize: '13px', color: '#626A78', margin: '10px 0 22px 0', lineHeight: 1.5 }}>
                    Thank you for applying for agent credentials with KPL. Our Agency Network Onboarding Desk will review your application and contact you at <strong>{requestEmail}</strong> within 1-2 business days with your portal credentials.
                  </p>
                  <button
                    onClick={() => {
                      setShowRequestModal(false);
                      setRequestSubmitted(false);
                      setRequestOrgName('');
                      setRequestContactName('');
                      setRequestEmail('');
                      setRequestPhone('');
                      setRequestLicense('');
                      setRequestRegion('');
                      setRequestMessage('');
                    }}
                    style={{
                      width: '100%',
                      height: '44px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Agency / Company Name */}
                  <div>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#0E2A5C',
                        marginBottom: '5px',
                      }}
                    >
                      <Building size={14} color="#FF7900" />
                      <span>Agency / Logistics Organization Name *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={requestOrgName}
                      onChange={(e) => setRequestOrgName(e.target.value)}
                      placeholder="e.g. Apex Global Cargo Logistics Ltd."
                      style={{
                        width: '100%',
                        height: '40px',
                        padding: '0 12px',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: '9px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#0E2A5C',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                      onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                    />
                  </div>

                  {/* Primary Contact Person */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        Contact Person Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={requestContactName}
                        onChange={(e) => setRequestContactName(e.target.value)}
                        placeholder="Full Name"
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        <Phone size={13} color="#FF7900" />
                        <span>Direct Phone / Mobile *</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={requestPhone}
                        onChange={(e) => setRequestPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      />
                    </div>
                  </div>

                  {/* Corporate Email & License */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        <Mail size={13} color="#FF7900" />
                        <span>Corporate Email *</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={requestEmail}
                        onChange={(e) => setRequestEmail(e.target.value)}
                        placeholder="agent@company.com"
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        <FileText size={13} color="#FF7900" />
                        <span>IATA / FMC / License No.</span>
                      </label>
                      <input
                        type="text"
                        value={requestLicense}
                        onChange={(e) => setRequestLicense(e.target.value)}
                        placeholder="Optional"
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      />
                    </div>
                  </div>

                  {/* Operating Territory & Specialization */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        <MapPin size={13} color="#FF7900" />
                        <span>Primary Operating Country / Region</span>
                      </label>
                      <input
                        type="text"
                        value={requestRegion}
                        onChange={(e) => setRequestRegion(e.target.value)}
                        placeholder="e.g. UAE / North America / Europe"
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#0E2A5C',
                          marginBottom: '5px',
                        }}
                      >
                        <Globe2 size={13} color="#FF7900" />
                        <span>Freight Specialization</span>
                      </label>
                      <select
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value)}
                        style={{
                          width: '100%',
                          height: '40px',
                          padding: '0 12px',
                          border: '1.5px solid #E2E8F0',
                          borderRadius: '9px',
                          fontSize: '13px',
                          outline: 'none',
                          background: '#FFFFFF',
                          boxSizing: 'border-box',
                          color: '#0E2A5C',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                        onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                      >
                        <option value="Freight Forwarding Agent">Freight Forwarding Agent</option>
                        <option value="Ocean Freight Broker">Ocean Freight Broker</option>
                        <option value="Air Cargo Agent">Air Cargo Agent</option>
                        <option value="Customs Clearing Agent">Customs Clearing Agent</option>
                        <option value="Multimodal Logistics Partner">Multimodal Logistics Partner</option>
                      </select>
                    </div>
                  </div>

                  {/* Message / Monthly Volume */}
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#0E2A5C',
                        marginBottom: '5px',
                      }}
                    >
                      Brief Agency Overview & Projected Volume
                    </label>
                    <textarea
                      rows={3}
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="Tell us about your trade lanes, monthly container / air cargo volume, and port preferences..."
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: '9px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#0E2A5C',
                        fontFamily: 'var(--font-body)',
                        resize: 'none',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#FF7900')}
                      onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '8px',
                      padding: '10px 12px',
                      background: 'rgba(255, 121, 0, 0.05)',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 121, 0, 0.2)',
                    }}
                  >
                    <ShieldCheck size={16} color="#FF7900" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.4 }}>
                      By requesting access, you agree to KPL's Freight Agency Code of Conduct and Verified Agent Agreement.
                    </span>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={requestSubmitting}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    style={{
                      width: '100%',
                      height: '44px',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: requestSubmitting ? 'default' : 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '6px',
                      boxShadow: '0 4px 14px rgba(255, 121, 0, 0.35)',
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
                        <span>Submit Agent Application</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentLogin;
