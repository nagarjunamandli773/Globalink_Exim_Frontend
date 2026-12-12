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
  Building,
  Phone,
  Send,
  UserCheck,
  Briefcase,
  Headphones,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { KplCardTopBanner } from '../components/common/KplCardTopBanner';
import { EmployeeBadgeIcon } from '../components/common/EmployeeBadgeIcon';
import kplBackground4K from '../../Images/KPL_Background_4K.png';

/**
 * Dedicated Employee Login Page (Employee Portal)
 * Faithfully replicating media_1794926556499_fb5f653f.jpg:
 * - Exact typography: "Employee" (Navy #0E2A5C) + "Portal" (Orange #FF6500)
 * - Subtitle: "Sign in to access your workspace"
 * - Card top banner with continuous orange line, smooth fading corners, and 3D ribbon with employee lanyard badge icon
 * - Field 1: "Email Address / Employee ID" with circular orange Mail badge
 * - Field 2: "Password" with circular orange Lock badge and inner lock icon + eye toggle
 * - Remember Me custom checkbox + Forgot Password? link
 * - Primary pill button: "[->] Login ->" (orange gradient)
 * - OR divider with orange gradient lines
 * - Secondary pill button: "Contact HR Support" with circular orange Employee Badge icon
 * - Full interactive functionality: validation, Forgot Password modal, Contact HR Support modal
 */
export const EmployeeLogin = ({ onNavigate }) => {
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

  const [showHrSupportModal, setShowHrSupportModal] = useState(false);
  const [employeeName, setEmployeeName] = useState('');
  const [employeeIdInput, setEmployeeIdInput] = useState('');
  const [employeeEmail, setEmployeeEmail] = useState('');
  const [department, setDepartment] = useState('Global Freight Operations');
  const [issueType, setIssueType] = useState('Account Locked / Password Reset');
  const [priority, setPriority] = useState('Standard');
  const [supportMessage, setSupportMessage] = useState('');
  const [hrSubmitting, setHrSubmitting] = useState(false);
  const [hrSubmitted, setHrSubmitted] = useState(false);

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
      setAuthError('Please enter your corporate email or Employee ID.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your employee portal password.');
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
        if (onNavigate) onNavigate('employee-portal');
      }, 700);
    }, 1200);
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    if (!recoveryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      return;
    }
    setRecoverySent(true);
    setTimeout(() => {
      setRecoverySent(false);
      setShowForgotPassword(false);
      setRecoveryEmail('');
    }, 3200);
  };

  const handleHrSupportSubmit = (e) => {
    e.preventDefault();
    if (!employeeName.trim() || !employeeEmail.trim()) {
      return;
    }
    setHrSubmitting(true);
    setTimeout(() => {
      setHrSubmitting(false);
      setHrSubmitted(true);
      setTimeout(() => {
        setHrSubmitted(false);
        setShowHrSupportModal(false);
        setEmployeeName('');
        setEmployeeIdInput('');
        setEmployeeEmail('');
        setSupportMessage('');
      }, 3500);
    }, 1300);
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
        currentRoute="employee-login"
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
        {/* Breadcrumb Navigation — Aligned Equal to Home Nav Bar */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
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
            Employee Portal
          </span>
        </div>

        {/* ── 5. Main Heading: Employee Portal ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: 'center', marginBottom: '6px' }}
        >
          <h1
            style={{
              fontSize: 'clamp(22px, 2.4vw, 28px)',
              fontWeight: '800',
              letterSpacing: '-0.35px',
              margin: 0,
              lineHeight: 1.25,
              fontFamily: 'var(--font-heading)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ color: '#0E2A5C' }}>Employee</span>
            <span style={{ color: '#FF6500' }}>Portal</span>
          </h1>
        </motion.div>

        {/* ── 6. Subtitle with Dual Gradient Lines: Sign in to access your workspace ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginBottom: '26px',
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
              fontSize: 'clamp(11.5px, 1.1vw, 13px)',
              color: '#475569',
              fontWeight: '600',
              textAlign: 'center',
              letterSpacing: '-0.05px',
              fontFamily: 'var(--font-body)',
              lineHeight: 1.4,
            }}
          >
            Sign in to access your workspace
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

        {/* ── 7. Main Employee Login Card (Replicating media_1794926556499_fb5f653f.jpg) ── */}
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
              filter: 'blur(36px)',
              zIndex: 0,
              pointerEvents: 'none',
              borderRadius: '50%',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '-25px',
              left: '-25px',
              width: '200px',
              height: '200px',
              background: 'radial-gradient(circle, rgba(255, 183, 127, 0.25) 0%, rgba(255, 121, 0, 0) 70%)',
              filter: 'blur(34px)',
              zIndex: 0,
              pointerEvents: 'none',
              borderRadius: '50%',
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'relative',
              zIndex: 1,
              width: '100%',
              borderRadius: '26px',
              background:
                'linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.92) 100%)',
              backdropFilter: 'blur(20px) saturate(180%)',
              border: '1.5px solid rgba(255, 121, 0, 0.40)',
              boxShadow:
                '0 24px 56px rgba(14, 42, 92, 0.08), 0 8px 24px rgba(255, 121, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
              padding: '48px 32px 30px 32px',
              boxSizing: 'border-box',
            }}
          >
            {/* Top 3D Orange Ribbon Banner with Employee Lanyard Badge Icon */}
            <KplCardTopBanner iconType="employee" cornerRadius={26} strokeWidth={2.5} />

            {/* Error Message Alert */}
            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  color: '#991B1B',
                  fontSize: '12px',
                  fontWeight: '600',
                  marginBottom: '14px',
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{authError}</span>
              </motion.div>
            )}

            {/* Success Message Alert */}
            {authSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: '#F0FDF4',
                  border: '1px solid #86EFAC',
                  color: '#166534',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  marginBottom: '14px',
                }}
              >
                <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0 }} />
                <span>SSO Authenticated! Redirecting to employee intranet...</span>
              </motion.div>
            )}

            {/* Employee Login Form */}
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Field 1: Email Address / Employee ID */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      boxShadow: '0 2px 5px rgba(255, 121, 0, 0.3)',
                      flexShrink: 0,
                    }}
                  >
                    <Mail size={13} strokeWidth={2.4} />
                  </div>
                  <label
                    htmlFor="emp-id-input"
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: '#0E2A5C',
                      letterSpacing: '-0.1px',
                    }}
                  >
                    Email Address / Employee ID
                  </label>
                </div>

                <div style={{ position: 'relative' }}>
                  <input
                    id="emp-id-input"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your email or employee ID"
                    required
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 16px',
                      borderRadius: '12px',
                      border: '1.2px solid #E2E8F0',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0E2A5C',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                      boxSizing: 'border-box',
                      fontFamily: 'var(--font-body)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#FF7900';
                      e.target.style.boxShadow = '0 0 0 3px rgba(255, 121, 0, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#E2E8F0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Field 2: Password */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      boxShadow: '0 2px 5px rgba(255, 121, 0, 0.3)',
                      flexShrink: 0,
                    }}
                  >
                    <Lock size={13} strokeWidth={2.4} />
                  </div>
                  <label
                    htmlFor="emp-password-input"
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: '#0E2A5C',
                      letterSpacing: '-0.1px',
                    }}
                  >
                    Password
                  </label>
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  {/* Left Inner Orange Padlock Icon */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '12px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '5px',
                      background: 'rgba(255, 121, 0, 0.10)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FF7900',
                      pointerEvents: 'none',
                    }}
                  >
                    <Lock size={12} strokeWidth={2.4} color="#FF6500" />
                  </div>

                  <input
                    id="emp-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '0 40px 0 38px',
                      borderRadius: '12px',
                      border: '1.2px solid #E2E8F0',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0E2A5C',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                      boxSizing: 'border-box',
                      fontFamily: 'var(--font-body)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#FF7900';
                      e.target.style.boxShadow = '0 0 0 3px rgba(255, 121, 0, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#E2E8F0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />

                  {/* Right Eye Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'transparent',
                      border: 'none',
                      color: '#64748B',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#FF7900')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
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
                    cursor: 'pointer',
                    userSelect: 'none',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#0E2A5C',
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
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: 0,
                    textDecoration: 'underline',
                    textUnderlineOffset: '2px',
                  }}
                  onMouseEnter={(e) => (e.target.style.color = '#E65100')}
                  onMouseLeave={(e) => (e.target.style.color = '#FF7900')}
                >
                  Forgot Password?
                </button>
              </div>

              {/* ── Primary Pill Button: [-> Login ->] ── */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02, y: -1.5, boxShadow: '0 8px 24px rgba(255, 101, 0, 0.45)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 55%, #FF6500 100%)',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: '750',
                  letterSpacing: '0.2px',
                  border: 'none',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(255, 121, 0, 0.35)',
                  marginTop: '4px',
                  fontFamily: 'var(--font-body)',
                  transition: 'background 0.2s ease',
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="spinner" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={16} strokeWidth={2.4} />
                    <span>Login</span>
                  </>
                )}
              </motion.button>
            </form>

            {/* ── OR Separator with Orange Horizontal Lines ── */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                margin: '18px 0 14px 0',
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
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#FF7900',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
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

            {/* ── Secondary Pill Button: Contact HR Support ── */}
            <motion.button
              type="button"
              onClick={() => setShowHrSupportModal(true)}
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
              {/* Circular Orange Badge with Employee ID Badge Icon */}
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
                <EmployeeBadgeIcon size={17} color="#FFFFFF" strokeWidth={1.8} />
              </div>
              <span>Contact HR Support</span>
            </motion.button>
          </motion.div>
        </div>
      </main>

      {/* ── 8. Forgot Password Modal ── */}
      <AnimatePresence>
        {showForgotPassword && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              background: 'rgba(14, 42, 92, 0.45)',
              backdropFilter: 'blur(8px)',
            }}
            onClick={() => setShowForgotPassword(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '380px',
                background: '#FFFFFF',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.20)',
                border: '1px solid #FED7AA',
                position: 'relative',
              }}
            >
              <button
                onClick={() => setShowForgotPassword(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                  padding: '4px',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: '#FFEDD5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#EA580C',
                  }}
                >
                  <Lock size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0E2A5C' }}>
                    Reset Corporate Password
                  </h3>
                  <p style={{ margin: 0, fontSize: '11px', color: '#64748B' }}>
                    Enterprise IAM security recovery
                  </p>
                </div>
              </div>

              {recoverySent ? (
                <div
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    color: '#15803D',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '12px',
                  }}
                >
                  <CheckCircle2 size={16} color="#16A34A" />
                  <span>Password recovery link dispatched to {recoveryEmail}.</span>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: 1.45 }}>
                    Enter your registered corporate email or Employee ID. A temporary credential reset token will be sent to your verified corporate mailbox.
                  </p>

                  <input
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="Enter employee corporate email"
                    required
                    style={{
                      height: '38px',
                      padding: '0 12px',
                      borderRadius: '8px',
                      border: '1.2px solid #E2E8F0',
                      fontSize: '12px',
                      color: '#0E2A5C',
                      outline: 'none',
                    }}
                  />

                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(false)}
                      style={{
                        flex: 1,
                        height: '36px',
                        borderRadius: '8px',
                        background: '#F1F5F9',
                        border: 'none',
                        color: '#475569',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        flex: 1,
                        height: '36px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Send Reset Token
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 9. Contact HR Support Modal ── */}
      <AnimatePresence>
        {showHrSupportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              background: 'rgba(14, 42, 92, 0.55)',
              backdropFilter: 'blur(8px)',
            }}
            onClick={() => setShowHrSupportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '460px',
                maxHeight: '90vh',
                overflowY: 'auto',
                background: '#FFFFFF',
                borderRadius: '22px',
                padding: '24px 24px 20px 24px',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
                border: '1.5px solid #FFD8A8',
                position: 'relative',
              }}
            >
              <button
                onClick={() => setShowHrSupportModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                  padding: '4px',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    boxShadow: '0 3px 8px rgba(255, 121, 0, 0.35)',
                  }}
                >
                  <EmployeeBadgeIcon size={20} color="#FFFFFF" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0E2A5C' }}>
                    Contact HR & IT Support
                  </h3>
                  <p style={{ margin: 0, fontSize: '11.5px', color: '#64748B' }}>
                    Enterprise workspace helpdesk assistance
                  </p>
                </div>
              </div>

              {hrSubmitted ? (
                <div
                  style={{
                    padding: '20px',
                    borderRadius: '14px',
                    background: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    color: '#15803D',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                    margin: '16px 0',
                  }}
                >
                  <CheckCircle2 size={36} color="#16A34A" />
                  <div style={{ fontSize: '14px', fontWeight: '800' }}>Support Ticket Created!</div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#166534', lineHeight: 1.5 }}>
                    Thank you, <strong>{employeeName}</strong>. Ticket ID <strong>#KPL-HR-{Math.floor(100000 + Math.random() * 900000)}</strong> has been opened with your department helpdesk. An IT administrator will assist you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleHrSupportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Employee Full Name *
                      </label>
                      <input
                        type="text"
                        value={employeeName}
                        onChange={(e) => setEmployeeName(e.target.value)}
                        placeholder="John Doe"
                        required
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Employee ID
                      </label>
                      <input
                        type="text"
                        value={employeeIdInput}
                        onChange={(e) => setEmployeeIdInput(e.target.value)}
                        placeholder="e.g. EMP-4892"
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        value={employeeEmail}
                        onChange={(e) => setEmployeeEmail(e.target.value)}
                        placeholder="j.doe@globallink.com"
                        required
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Department
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 8px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                          background: '#FFFFFF',
                          color: '#0E2A5C',
                        }}
                      >
                        <option>Global Freight Operations</option>
                        <option>Customs & Trade Compliance</option>
                        <option>Procurement & Quality Audit</option>
                        <option>Enterprise IT & Cybersecurity</option>
                        <option>Finance & Invoicing</option>
                        <option>HR & Global Talent</option>
                        <option>Executive Leadership</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Issue Category
                      </label>
                      <select
                        value={issueType}
                        onChange={(e) => setIssueType(e.target.value)}
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 8px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                          background: '#FFFFFF',
                          color: '#0E2A5C',
                        }}
                      >
                        <option>Account Locked / Password Reset</option>
                        <option>MFA / Authenticator Device Reset</option>
                        <option>Intranet & Workspace Access</option>
                        <option>ERP / Core Logistics System</option>
                        <option>VPN / Secure Tunnel Connection</option>
                        <option>Payroll / Benefits Inquiry</option>
                        <option>General Support Request</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                        Priority Level
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        style={{
                          width: '100%',
                          height: '34px',
                          padding: '0 8px',
                          borderRadius: '8px',
                          border: '1.2px solid #E2E8F0',
                          fontSize: '11.5px',
                          boxSizing: 'border-box',
                          background: '#FFFFFF',
                          color: '#0E2A5C',
                        }}
                      >
                        <option>Standard (Within 4 Hours)</option>
                        <option>High (Workstation Blocked)</option>
                        <option>Critical (Live Shipment Operation)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: '#0E2A5C', display: 'block', marginBottom: '3px' }}>
                      Issue Details / Error Description
                    </label>
                    <textarea
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Please specify any error codes or access issues you are experiencing..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1.2px solid #E2E8F0',
                        fontSize: '11.5px',
                        boxSizing: 'border-box',
                        resize: 'none',
                        fontFamily: 'var(--font-body)',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setShowHrSupportModal(false)}
                      style={{
                        flex: 1,
                        height: '38px',
                        borderRadius: '8px',
                        background: '#F1F5F9',
                        border: 'none',
                        color: '#475569',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={hrSubmitting}
                      style={{
                        flex: 1.5,
                        height: '38px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #FF9A35 0%, #FF7900 100%)',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: '750',
                        cursor: hrSubmitting ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxShadow: '0 3px 10px rgba(255, 121, 0, 0.35)',
                      }}
                    >
                      {hrSubmitting ? (
                        <>
                          <Loader2 size={14} className="spinner" />
                          <span>Dispatching...</span>
                        </>
                      ) : (
                        <>
                          <Send size={14} />
                          <span>Submit Support Request</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 10. Global Footer ── */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
};

export default EmployeeLogin;
