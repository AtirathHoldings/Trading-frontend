import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, ShieldCheck, Zap, Users, Mail, Phone, Info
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
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSend = async () => {
    setError('');
    setSuccessMsg('');

    if (resetMethod === 'email') {
      if (!email.trim() || !email.includes('@') || !email.includes('.')) {
        setError('Please enter a valid email address');
        return;
      }
    } else {
      const cleanMobile = mobile.trim();
      if (!/^[0-9]{10,15}$/.test(cleanMobile)) {
        setError('Please enter a valid 10 to 15-digit mobile number');
        return;
      }
    }

    localStorage.removeItem('pendingResetToken');
    try {
      if (resetMethod === 'email') {
        const payload = {
          email: email.trim().toLowerCase()
        };

        const res = await fetch(`${API_BASE_URL}/auth/web/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || data.error || 'Failed to process password reset request. Please verify your details.');
        }

        const token = data?.data?.resetToken || data?.resetToken;
        localStorage.setItem('pendingResetIdentifier', email.trim().toLowerCase());
        localStorage.setItem('pendingResetMethod', 'email');
        if (token) {
          localStorage.setItem('pendingResetToken', token);
        }

        setSuccessMsg(data.message || 'Password reset link / token generated.');
        setTimeout(() => {
          navigate(token ? `/reset-password?token=${encodeURIComponent(token)}` : '/reset-password');
        }, 1000);
      } else {
        // Direct API call: /auth/web/otp/send for mobile reset
        const payload = {
          target: mobile.trim(),
          channel: 'SMS',
          purpose: 'PASSWORD_RESET'
        };

        const res = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || data.error || 'Failed to send OTP to mobile. Please verify your mobile number.');
        }

        localStorage.setItem('pendingResetIdentifier', mobile.trim());
        localStorage.setItem('pendingResetMethod', 'mobile');

        const devOtp = data?.data?.devOtp;
        if (devOtp) {
          localStorage.setItem('pendingResetToken', devOtp);
          setSuccessMsg(`OTP sent successfully! (Dev OTP: ${devOtp})`);
        } else {
          setSuccessMsg(data.message || 'OTP has been sent to your mobile number.');
        }

        setTimeout(() => {
          navigate('/reset-password');
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process password reset request. Please verify your details.');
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
          <button onClick={() => navigate('/register')} className="btn-link">Sign Up</button>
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
              onClick={() => setResetMethod('email')}
            >
              <Mail size={18} /> Email
            </button>
            <button 
              className={`forgot-toggle-btn ${resetMethod === 'mobile' ? 'active' : ''}`}
              onClick={() => setResetMethod('mobile')}
            >
              <Phone size={18} /> Mobile Number
            </button>
          </div>

          <div className="reg-input-group" style={{ marginBottom: '2rem' }}>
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
                  maxLength={15}
                  className="phone-input-field" 
                  placeholder="Enter your registered mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 15))}
                />
              </div>
            )}
          </div>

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

          <button 
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleSend}
          >
            {resetMethod === 'email' ? 'Send Reset Link' : 'Send OTP'} <ArrowRight size={18} style={{ marginLeft: '0.5rem' }} />
          </button>

          <div className="forgot-divider">OR</div>

          {resetMethod === 'mobile' && (
            <button className="use-email-btn" onClick={() => setResetMethod('email')}>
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
