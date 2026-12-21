import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearPendingRegistration } from './authUtils';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, ShieldCheck, Zap, Users, Mail, Phone, Info, Lock, Eye, EyeOff
} from 'lucide-react';
import '../../style/authenticationstyle/ForgotPassword.css';

const SmallLogoWhiteText = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="header-logo" style={{ width: '40px', height: '40px' }}>
    <defs>
      <linearGradient id="smRedLF" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff2a2a" />
        <stop offset="100%" stopColor="#aa0000" />
      </linearGradient>
      <linearGradient id="smRedRF" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ff0000" />
        <stop offset="100%" stopColor="#770000" />
      </linearGradient>
      <linearGradient id="smBlueF" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0066ff" />
        <stop offset="100%" stopColor="#001a66" />
      </linearGradient>
      <linearGradient id="smCircleF" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#002288" />
        <stop offset="100%" stopColor="#000b29" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="65" r="48" fill="url(#smCircleF)" />
    <path d="M 60 22 L 105 85 L 85 95 L 50 40 Z" fill="url(#smRedRF)" />
    <path d="M 60 22 L 15 85 L 35 95 L 70 40 Z" fill="url(#smRedLF)" />
    <path d="M 30 75 C 50 115, 90 115, 105 75 C 80 120, 40 120, 30 75 Z" fill="url(#smBlueF)" />
    <path d="M 45 65 C 65 100, 90 100, 95 75 C 75 110, 50 110, 45 65 Z" fill="#0088ff" />
    <path d="M 12 35 L 20 28 L 22 40 Z" fill="#ff2a2a" />
  </svg>
);

import { API_BASE_URL } from '../../config/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [resetMethod, setResetMethod] = useState<'email' | 'mobile'>('email');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [verifiedToken, setVerifiedToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleMethodChange = (method: 'email' | 'mobile') => {
    setResetMethod(method);
    setEmail('');
    setMobile('');
    setOtpSent(false);
    setOtpVerified(false);
    setOtpDigits(['', '', '', '', '', '']);
    setVerifiedToken('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccessMsg('');
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      e.preventDefault();
      const updated = ['', '', '', '', '', ''];
      pasted.split('').forEach((ch, idx) => {
        if (idx < 6) updated[idx] = ch;
      });
      setOtpDigits(updated);
      const focusIdx = Math.min(pasted.length, 5);
      otpInputRefs.current[focusIdx]?.focus();
    }
  };

  const handleSend = async () => {
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    if (resetMethod === 'email') {
      if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
        setError('Please enter a valid email address');
        return;
      }
    } else {
      if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
        setError('Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9');
        return;
      }
    }

    localStorage.removeItem('pendingResetToken');
    setLoading(true);
    try {
      const target = resetMethod === 'email' ? cleanEmail : cleanMobile;
      const channel = resetMethod === 'email' ? 'EMAIL' : 'SMS';

      const res = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          channel,
          purpose: 'PASSWORD_RESET'
        })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message ||
            data.error ||
            (resetMethod === 'email'
              ? 'Failed to send OTP to email. Please verify your email address.'
              : 'Failed to send OTP to mobile. Please verify your mobile number.')
        );
      }

      localStorage.setItem('pendingResetIdentifier', target);
      localStorage.setItem('pendingResetMethod', resetMethod);

      setOtpSent(true);
      setOtpVerified(false);
      setOtpDigits(['', '', '', '', '', '']);

      setSuccessMsg(
        data.message ||
          (resetMethod === 'email'
            ? 'OTP sent successfully to your email address.'
            : 'OTP sent successfully to your mobile number.')
      );
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setSuccessMsg('');
    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }

    const target = resetMethod === 'email' ? email.trim().toLowerCase() : mobile.trim();
    setLoading(true);
    try {
      const verifyRes = await fetch(`${API_BASE_URL}/auth/web/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          otpCode,
          purpose: 'PASSWORD_RESET'
        })
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok) {
        throw new Error(verifyData.message || verifyData.error || 'Invalid or expired OTP code.');
      }

      const token = verifyData?.data?.resetToken || verifyData?.resetToken || otpCode;
      localStorage.setItem('pendingResetIdentifier', target);
      localStorage.setItem('pendingResetMethod', resetMethod);
      localStorage.setItem('pendingResetToken', token);
      setVerifiedToken(token);
      setOtpVerified(true);
      setSuccessMsg('OTP verified! Redirecting to Reset Password...');
      navigate('/reset-password');
    } catch (err: any) {
      setError(err.message || 'Failed to verify OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setSuccessMsg('');

    const hasLength = newPassword.length >= 8 && newPassword.length <= 50;
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNum = /[0-9]/.test(newPassword);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

    if (!hasLength || !hasUpper || !hasLower || !hasNum || !hasSpecial) {
      setError('Password must be 8–50 characters with uppercase, lowercase, number, and special character.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (resetMethod === 'mobile') {
        const res = await fetch(`${API_BASE_URL}/auth/web/forgot-password/mobile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mobileNumber: mobile.trim(),
            newPassword,
            confirmPassword
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Failed to reset password.');
        }
      } else {
        const cleanEmail = email.trim().toLowerCase();
        const res = await fetch(`${API_BASE_URL}/auth/web/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            token: verifiedToken || otpDigits.join(''),
            newPassword,
            confirmPassword
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Failed to reset password.');
        }
      }

      setSuccessMsg('Password reset successfully! Redirecting to Sign In...');
      setTimeout(() => {
        localStorage.removeItem('pendingResetIdentifier');
        localStorage.removeItem('pendingResetMethod');
        localStorage.removeItem('pendingResetToken');
        navigate('/login');
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="forgot-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* LEFT PANEL */}
      <div className="forgot-left">
        <div className="forgot-header">
          <SmallLogoWhiteText />
          <div className="header-title">
            <span className="header-brand" style={{ color: 'white' }}>ATIRATH</span>
            <span className="header-brand" style={{ color: 'white' }}>GROUP</span>
          </div>
          <div className="header-divider-light"></div>
          <div className="header-tagline-light">Invest. Grow. Together.</div>
        </div>

        <div className="forgot-left-content">
          <h1 className="forgot-headline">
            Reset Your<br />
            <span className="forgot-headline-highlight">Password</span>
          </h1>
          <p className="forgot-subtext">
            Get back to your account securely<br/>
            and continue your journey with<br/>
            Atirath Group.
          </p>
          <div className="forgot-content-line"></div>
          
          <div className="forgot-features">
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <ShieldCheck size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Secure & Encrypted</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Your information is always protected</div>
              </div>
            </div>
            
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Zap size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Quick & Easy</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Reset your password in minutes</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Users size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Seamless Access</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Get back to what matters</div>
              </div>
            </div>
          </div>
        </div>

        <div className="forgot-left-footer">
          <div className="forgot-footer-stack">
            PEOPLE &nbsp;|&nbsp; BUSINESS &nbsp;|&nbsp; SUSTAINABILITY
          </div>
          <div className="forgot-stronger-tomorrow">A STRONGER TOMORROW</div>
        </div>
        
        <div className="forgot-curve"></div>
      </div>

      {/* RIGHT PANEL */}
      <div className="forgot-right">
        <div className="forgot-right-header">
          <span className="already-acc">Don't have an account?</span>
          <button onClick={() => { clearPendingRegistration(); navigate('/register'); }} className="btn-link">Sign Up</button>
        </div>

        <div className="forgot-card">
          <button onClick={() => navigate('/login')} className="forgot-back-btn">
            <ArrowLeft size={16} /> Back to Login
          </button>

          <h2 className="forgot-card-title">Forgot Password?</h2>
          <p className="forgot-card-subtitle">
            No worries! Enter your registered email address or mobile number<br/>and we'll send you a link to reset your password.
          </p>

          <div className="forgot-toggle-group">
            <button 
              className={`forgot-toggle-btn ${resetMethod === 'email' ? 'active' : ''}`}
              onClick={() => handleMethodChange('email')}
            >
              <Mail size={18} /> Email
            </button>
            <button 
              className={`forgot-toggle-btn ${resetMethod === 'mobile' ? 'active' : ''}`}
              onClick={() => handleMethodChange('mobile')}
            >
              <Phone size={18} /> Mobile Number
            </button>
          </div>

          <div className="reg-input-group" style={{ marginBottom: '1.5rem' }}>
            <label className="reg-input-label">
              {resetMethod === 'email' ? 'Email Address' : 'Mobile Number'} <span className="text-red">*</span>
            </label>
            
            {resetMethod === 'email' ? (
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} />
                <input 
                  type="text" 
                  className="reg-input-field" 
                  placeholder="Enter your registered email address"
                  value={email}
                  disabled={otpSent}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            ) : (
              <div className="phone-input-container">
                <div className="country-code-selector">
                  <img src="https://flagcdn.com/w20/in.png" alt="India flag" />
                  <span>+91</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <input 
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="phone-input-field" 
                  placeholder="Enter 10-digit mobile number"
                  value={mobile}
                  disabled={otpSent}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                />
              </div>
            )}
          </div>

          {/* 6-Box OTP Verification (shown after Send OTP, removed once verified) */}
          {otpSent && !otpVerified && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="reg-input-label" style={{ display: 'block', marginBottom: '0.6rem' }}>
                Enter 6-Digit OTP <span className="text-red">*</span>
              </label>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between', marginBottom: '1rem' }}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => { otpInputRefs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    style={{
                      width: '44px',
                      height: '46px',
                      textAlign: 'center',
                      fontSize: '18px',
                      fontWeight: 700,
                      borderRadius: '8px',
                      border: '1.5px solid #cbd5e1',
                      outline: 'none',
                      color: '#0f172a',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* New Password & Confirm Password (shown only after OTP is verified) */}
          {otpVerified && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="reg-input-group" style={{ marginBottom: 0 }}>
                <label className="reg-input-label">
                  New Password <span className="text-red">*</span>
                </label>
                <div className="input-wrapper" style={{ position: 'relative' }}>
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    className="reg-input-field"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((p) => !p)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="reg-input-group" style={{ marginBottom: 0 }}>
                <label className="reg-input-label">
                  Confirm Password <span className="text-red">*</span>
                </label>
                <div className="input-wrapper" style={{ position: 'relative' }}>
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="reg-input-field"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((p) => !p)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {successMsg && (
            <div style={{ color: '#16a34a', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {successMsg}
            </div>
          )}

          {!otpSent ? (
            <button 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleSend}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send OTP'} <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
            </button>
          ) : !otpVerified ? (
            <button 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleVerifyOtp}
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'} <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
            </button>
          ) : (
            <button 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleResetPassword}
              disabled={loading}
            >
              {loading ? 'Updating Password...' : 'Reset Password'} <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
            </button>
          )}

          <div className="forgot-divider">OR</div>

          {resetMethod === 'mobile' && (
            <button className="use-email-btn" onClick={() => handleMethodChange('email')}>
              Use Email Instead
            </button>
          )}

          <div className="forgot-alert">
            <div className="forgot-alert-icon">
              <Info size={16} color="white" />
            </div>
            <div className="forgot-alert-text">
              {resetMethod === 'email' ? (
                <>
                  We'll send you a password reset link to your registered email address.<br/>
                  Please check your inbox (and spam folder) if you don't see it.
                </>
              ) : (
                <>
                  We'll send a 6-digit OTP to your registered mobile number.<br/>
                  Please check your SMS inbox if you don't see it.
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
