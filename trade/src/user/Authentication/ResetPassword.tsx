import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, ShieldCheck, Users, Leaf, Lock, Check, EyeOff, Eye
} from 'lucide-react';
import '../../style/authenticationstyle/ResetPassword.css';

const SmallLogoWhiteText = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="header-logo" style={{ width: '40px', height: '40px' }}>
    <defs>
      <linearGradient id="smRedLR" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff2a2a" />
        <stop offset="100%" stopColor="#aa0000" />
      </linearGradient>
      <linearGradient id="smRedRR" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ff0000" />
        <stop offset="100%" stopColor="#770000" />
      </linearGradient>
      <linearGradient id="smBlueR" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0066ff" />
        <stop offset="100%" stopColor="#001a66" />
      </linearGradient>
      <linearGradient id="smCircleR" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#002288" />
        <stop offset="100%" stopColor="#000b29" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="65" r="48" fill="url(#smCircleR)" />
    <path d="M 60 22 L 105 85 L 85 95 L 50 40 Z" fill="url(#smRedRR)" />
    <path d="M 60 22 L 15 85 L 35 95 L 70 40 Z" fill="url(#smRedLR)" />
    <path d="M 30 75 C 50 115, 90 115, 105 75 C 80 120, 40 120, 30 75 Z" fill="url(#smBlueR)" />
    <path d="M 45 65 C 65 100, 90 100, 95 75 C 75 110, 50 110, 45 65 Z" fill="#0088ff" />
    <path d="M 12 35 L 20 28 L 22 40 Z" fill="#ff2a2a" />
  </svg>
);

import { API_BASE_URL } from '../../config/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [resetMethod, setResetMethod] = useState<'email' | 'mobile'>('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const method = localStorage.getItem('pendingResetMethod') as 'email' | 'mobile' | null;
    if (method) setResetMethod(method);

    const savedId = localStorage.getItem('pendingResetIdentifier');
    if (savedId) setIdentifier(savedId);

    const tokenFromUrl = searchParams.get('token');
    const tokenFromStorage = localStorage.getItem('pendingResetToken');
    if (tokenFromUrl) {
      setOtp(tokenFromUrl);
    } else if (tokenFromStorage) {
      setOtp(tokenFromStorage);
    }
  }, [searchParams]);

  // Validation rules
  const rules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const handleReset = async () => {
    setError('');
    setSuccess('');

    if (!rules.length || !rules.uppercase || !rules.lowercase || !rules.number || !rules.special) {
      setError('Password does not meet all security criteria.');
      return;
    }

    if (password.length > 50) {
      setError('Password cannot exceed 50 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!otp.trim()) {
      setError(resetMethod === 'mobile' ? 'Please enter the 6-digit OTP code.' : 'Reset token is required.');
      return;
    }

    try {
      if (resetMethod === 'mobile') {
        const currentTarget = identifier || localStorage.getItem('pendingResetIdentifier') || '';
        if (!currentTarget) {
          throw new Error('Mobile number not found. Please initiate password reset again.');
        }

        // 1. Verify OTP with Web Otp Service
        const verifyRes = await fetch(`${API_BASE_URL}/auth/web/otp/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            target: currentTarget,
            otpCode: otp.trim(),
            purpose: 'PASSWORD_RESET'
          })
        });
        const verifyData = await verifyRes.json().catch(() => ({}));
        if (!verifyRes.ok) {
          throw new Error(verifyData.message || verifyData.error || 'Invalid or expired OTP code.');
        }

        // 2. Complete password reset via Web mobile verified endpoint
        const resetRes = await fetch(`${API_BASE_URL}/auth/web/forgot-password/mobile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mobileNumber: currentTarget,
            newPassword: password,
            confirmPassword: confirmPassword
          })
        });
        const resetData = await resetRes.json().catch(() => ({}));
        if (!resetRes.ok) {
          throw new Error(resetData.message || resetData.error || 'Failed to reset password.');
        }

      } else {
        // Direct API call: /auth/web/reset-password
        const res = await fetch(`${API_BASE_URL}/auth/web/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: otp.trim(),
            newPassword: password,
            confirmPassword: confirmPassword
          })
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || data.error || 'Failed to reset password. Please check your reset token.');
        }
      }

      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        localStorage.removeItem('pendingResetIdentifier');
        localStorage.removeItem('pendingResetMethod');
        localStorage.removeItem('pendingResetToken');
        navigate('/login');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. Please check your OTP or link.');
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
            Create New<br />
            <span className="forgot-headline-highlight">Password</span>
          </h1>
          <p className="forgot-subtext">
            Set a new password to secure your<br/>
            account and continue your journey<br/>
            with Atirath Group.
          </p>
          <div className="forgot-content-line"></div>
          
          <div className="forgot-features">
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Lock size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Keep Your Account Safe</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Use a strong and unique password</div>
              </div>
            </div>
            
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <ShieldCheck size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Your Data, Our Priority</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>We follow industry best practices</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Users size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Access Without Interruption</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Get back to what matters</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Leaf size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Build a Better Tomorrow</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Invest. Grow. Together.</div>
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
          <span className="already-acc">Back to Login?</span>
          <button onClick={() => navigate('/login')} className="btn-link">Sign In</button>
        </div>

        <div className="forgot-card">
          <button onClick={() => navigate('/forgot-password')} className="forgot-back-btn">
            <ArrowLeft size={16} /> Back
          </button>

          <div className="reset-icon-wrapper">
            <Lock size={28} />
          </div>

          <h2 className="reset-card-title">Create New Password</h2>
          <p className="reset-card-subtitle">
            {identifier ? `Setting new password for ${identifier}` : 'Please set a new password for your account.'}
          </p>

          <div className="reg-input-group" style={{ marginBottom: '1.5rem' }}>
            <label className="reg-input-label">New Password <span className="text-red">*</span></label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                className="reg-input-field" 
                placeholder="Enter your new password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', display: 'flex' }}
                className="input-icon-right"
              >
                {showPassword ? (
                  <Eye size={18} style={{ color: 'var(--primary-blue)', cursor: 'pointer' }} />
                ) : (
                  <EyeOff size={18} style={{ color: '#94a3b8', cursor: 'pointer' }} />
                )}
              </button>
            </div>
          </div>

          <ul className="password-rules">
            <li className="password-rule-item">
              <Check size={16} className="password-rule-icon" style={{ color: rules.length ? '#16a34a' : '#cbd5e1' }} /> Minimum 8 characters
            </li>
            <li className="password-rule-item">
              <Check size={16} className="password-rule-icon" style={{ color: rules.uppercase ? '#16a34a' : '#cbd5e1' }} /> At least one uppercase letter
            </li>
            <li className="password-rule-item">
              <Check size={16} className="password-rule-icon" style={{ color: rules.lowercase ? '#16a34a' : '#cbd5e1' }} /> At least one lowercase letter
            </li>
            <li className="password-rule-item">
              <Check size={16} className="password-rule-icon" style={{ color: rules.number ? '#16a34a' : '#cbd5e1' }} /> At least one number
            </li>
            <li className="password-rule-item">
              <Check size={16} className="password-rule-icon" style={{ color: rules.special ? '#16a34a' : '#cbd5e1' }} /> At least one special character (e.g. ! @ # $ %)
            </li>
          </ul>

          <div className="reg-input-group" style={{ marginBottom: '1.5rem' }}>
            <label className="reg-input-label">Confirm New Password <span className="text-red">*</span></label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                className="reg-input-field" 
                placeholder="Re-enter your new password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button 
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{ background: 'none', border: 'none', display: 'flex' }}
                className="input-icon-right"
              >
                {showConfirmPassword ? (
                  <Eye size={18} style={{ color: 'var(--primary-blue)', cursor: 'pointer' }} />
                ) : (
                  <EyeOff size={18} style={{ color: '#94a3b8', cursor: 'pointer' }} />
                )}
              </button>
            </div>
          </div>

          <div className="reg-input-group" style={{ marginBottom: '2rem' }}>
            <label className="reg-input-label">
              {resetMethod === 'mobile' ? '6-Digit SMS OTP' : 'Password Reset Token'} <span className="text-red">*</span>
            </label>
            <div className="input-wrapper">
              <input 
                type="text" 
                className="reg-input-field" 
                placeholder={resetMethod === 'mobile' ? "Enter 6-digit OTP code" : "Enter Reset Token"} 
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
            {resetMethod === 'email' && otp && (
              <span style={{ fontSize: '0.75rem', color: '#16a34a', marginTop: '4px', display: 'block' }}>
                ✓ Reset token linked
              </span>
            )}
          </div>

          {error && (
            <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ color: '#16a34a', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {success}
            </div>
          )}

          <button 
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center' }} 
            onClick={handleReset}
          >
            Reset Password <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
          </button>

        </div>
      </div>
    </motion.div>
  );
}
