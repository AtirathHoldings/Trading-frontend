import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, BarChart3, Users, Leaf, ShieldCheck, ArrowRight, Laptop, Smartphone, AlertTriangle, LogOut, X } from 'lucide-react';
import '../../style/authenticationstyle/Login.css';
import logoFull from '../../assets/images/logo-full.png';
import logoIcon from '../../assets/images/logo-icon.png';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const MicrosoftIcon = () => (
  <svg width="18" height="18" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="9" height="9" fill="#F25022"/>
    <rect x="11" y="1" width="9" height="9" fill="#7FBA00"/>
    <rect x="1" y="11" width="9" height="9" fill="#00A4EF"/>
    <rect x="11" y="11" width="9" height="9" fill="#FFB900"/>
  </svg>
);

import { API_BASE_URL } from '../../config/api';
import { saveAuthSession, getOrCreateDeviceId, getDeviceName, clearPendingRegistration } from './authUtils';

export default function Login() {
  const navigate = useNavigate();
  
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    return localStorage.getItem('trade_remember_me') === 'true';
  });

  const [email, setEmail] = useState<string>(() => {
    if (localStorage.getItem('trade_remember_me') === 'true') {
      return localStorage.getItem('trade_remember_email') || '';
    }
    return '';
  });

  const [password, setPassword] = useState<string>(() => {
    if (localStorage.getItem('trade_remember_me') === 'true') {
      return localStorage.getItem('trade_remember_password') || '';
    }
    return '';
  });

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [apiError, setApiError] = useState('');
  const [ssoNotice, setSsoNotice] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('revoked=true')) {
      return 'You were signed out because this device session was terminated from another device.';
    }
    return '';
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [deviceLimitData, setDeviceLimitData] = useState<any>(null);
  const [showDeviceLimitModal, setShowDeviceLimitModal] = useState(false);
  const [disconnectingDeviceId, setDisconnectingDeviceId] = useState<string | null>(null);
  const [deviceLimitError, setDeviceLimitError] = useState('');

  const handleEmailChange = (val: string) => {
    setEmail(val);
    setEmailError('');
    if (rememberMe) {
      localStorage.setItem('trade_remember_email', val.trim());
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    setPasswordError('');
    if (rememberMe) {
      localStorage.setItem('trade_remember_password', val);
    }
  };

  const handleRememberMeToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setRememberMe(isChecked);
    if (isChecked) {
      localStorage.setItem('trade_remember_me', 'true');
      if (email.trim()) localStorage.setItem('trade_remember_email', email.trim());
      if (password) localStorage.setItem('trade_remember_password', password);
    } else {
      localStorage.removeItem('trade_remember_me');
      localStorage.removeItem('trade_remember_email');
      localStorage.removeItem('trade_remember_password');
    }
  };

  const persistRememberMe = () => {
    if (rememberMe) {
      localStorage.setItem('trade_remember_me', 'true');
      localStorage.setItem('trade_remember_email', email.trim());
      localStorage.setItem('trade_remember_password', password);
    } else {
      localStorage.removeItem('trade_remember_me');
      localStorage.removeItem('trade_remember_email');
      localStorage.removeItem('trade_remember_password');
    }
  };

  const handleSignIn = async () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');
    setApiError('');
    setSsoNotice('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError('Please enter your email or phone number');
      isValid = false;
    } else if (/^\d+$/.test(trimmedEmail)) {
      if (trimmedEmail.length < 10 || trimmedEmail.length > 15) {
        setEmailError('Please enter a valid 10 to 15-digit phone number');
        isValid = false;
      }
    } else if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Please enter your password');
      isValid = false;
    }

    if (!isValid || isSigningIn) return;

    setIsSigningIn(true);
    try {
      const deviceId = getOrCreateDeviceId();
      const deviceName = getDeviceName();
      const payload = {
        identifier: trimmedEmail,
        password,
        deviceId,
        deviceName,
        deviceType: 'WEB'
      };
      
      // Direct API call: /auth/web/login
      const res = await fetch(`${API_BASE_URL}/auth/web/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 409 || response?.errorCode === 'DEVICE_LIMIT_EXCEEDED') {
          setDeviceLimitData(response);
          setShowDeviceLimitModal(true);
          return;
        }
        const rawMsg = String(response.message || response.error || '');
        const lowerMsg = rawMsg.toLowerCase();
        if (
          res.status === 401 ||
          res.status === 404 ||
          lowerMsg.includes('invalid credential') ||
          lowerMsg.includes('invalid email') ||
          lowerMsg.includes('invalid password') ||
          lowerMsg.includes('bad credential') ||
          lowerMsg.includes('user not found')
        ) {
          throw new Error('User not found');
        }
        throw new Error(rawMsg || 'User not found');
      }
      
      const token = response?.data?.accessToken || response?.accessToken || response?.token;
      const refreshToken = response?.data?.refreshToken || response?.refreshToken || '';
      const userData = response?.data?.user || response?.user;

      const isAdmin =
        userData?.role === 'ADMIN' ||
        userData?.role === 'admin' ||
        userData?.role === 'ROLE_ADMIN' ||
        Boolean(userData?.isAdmin);

      // Persist or clear remember me identifier
      persistRememberMe();

      // If Admin credentials, activate session immediately and route to ParentDashboard (parentdashboard.tsx)
      if (isAdmin) {
        saveAuthSession({
          accessToken: token,
          refreshToken,
          user: userData,
        });
        navigate('/parent-dashboard');
        return;
      }

      const isPhone = /^\d{10,15}$/.test(trimmedEmail);
      const userEmail = userData?.email || (!isPhone ? trimmedEmail : '');
      const userMobile = userData?.mobileNumber || (isPhone ? trimmedEmail : '');
      const target = isPhone ? (userMobile || trimmedEmail) : (userEmail || trimmedEmail);
      const channel = isPhone ? 'SMS' : 'EMAIL';

      // Save pending authentication credentials
      localStorage.setItem('pendingAuthTarget', target);
      localStorage.setItem('pendingAuthEmail', userEmail);
      localStorage.setItem('pendingAuthMobile', userMobile);
      localStorage.setItem('pendingChannel', channel);
      if (token) localStorage.setItem('pendingToken', token);
      if (refreshToken) localStorage.setItem('pendingRefreshToken', refreshToken);
      if (userData) localStorage.setItem('pendingUser', JSON.stringify(userData));

      // Trigger OTP send for LOGIN and align countdown with backend (60s)
      try {
        const otpRes = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            target,
            channel,
            purpose: 'LOGIN'
          })
        });
        const otpData = await otpRes.json().catch(() => ({}));
        const expiresIn = Number(otpData?.data?.expiresInSeconds) || 60;
        localStorage.setItem('pendingOtpExpiresIn', String(expiresIn));
      } catch (otpErr) {
        console.warn('Initial login OTP send notice:', otpErr);
        localStorage.setItem('pendingOtpExpiresIn', '60');
      }

      // Always navigate to OTP verification screen
      navigate('/verify');
    } catch (err: any) {
      setApiError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleDisconnectAndLogin = async (deviceIdToDisconnect: string) => {
    if (!deviceLimitData) return;
    setDisconnectingDeviceId(deviceIdToDisconnect);
    setDeviceLimitError('');

    try {
      const res = await fetch(`${API_BASE_URL}/auth/web/devices/disconnect-and-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          deviceIdToDisconnect,
          resolutionToken: deviceLimitData.resolutionToken,
          identifier: email.trim(),
          password,
          currentDeviceId: getOrCreateDeviceId(),
          currentDeviceType: 'WEB',
          currentDeviceName: getDeviceName()
        })
      });

      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(response.message || response.error || 'Failed to disconnect device and log in.');
      }

      setShowDeviceLimitModal(false);
      setDeviceLimitData(null);

      const token = response?.data?.accessToken || response?.accessToken || response?.token;
      const refreshToken = response?.data?.refreshToken || response?.refreshToken || '';
      const userData = response?.data?.user || response?.user;

      const isAdmin =
        userData?.role === 'ADMIN' ||
        userData?.role === 'admin' ||
        userData?.role === 'ROLE_ADMIN' ||
        Boolean(userData?.isAdmin);

      persistRememberMe();

      if (isAdmin) {
        saveAuthSession({
          accessToken: token,
          refreshToken,
          user: userData,
        });
        navigate('/parent-dashboard');
        return;
      }

      const isPhone = /^\d{10,15}$/.test(email.trim());
      const userEmail = userData?.email || (!isPhone ? email.trim() : '');
      const userMobile = userData?.mobileNumber || (isPhone ? email.trim() : '');
      const target = isPhone ? (userMobile || email.trim()) : (userEmail || email.trim());
      const channel = isPhone ? 'SMS' : 'EMAIL';

      localStorage.setItem('pendingAuthTarget', target);
      localStorage.setItem('pendingAuthEmail', userEmail);
      localStorage.setItem('pendingAuthMobile', userMobile);
      localStorage.setItem('pendingChannel', channel);
      if (token) localStorage.setItem('pendingToken', token);
      if (refreshToken) localStorage.setItem('pendingRefreshToken', refreshToken);
      if (userData) localStorage.setItem('pendingUser', JSON.stringify(userData));

      try {
        const otpRes = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            target,
            channel,
            purpose: 'LOGIN'
          })
        });
        const otpData = await otpRes.json().catch(() => ({}));
        const expiresIn = Number(otpData?.data?.expiresInSeconds) || 60;
        localStorage.setItem('pendingOtpExpiresIn', String(expiresIn));
      } catch (otpErr) {
        console.warn('Initial login OTP send notice:', otpErr);
        localStorage.setItem('pendingOtpExpiresIn', '60');
      }

      navigate('/verify');
    } catch (err: any) {
      setDeviceLimitError(err.message || 'Failed to disconnect device.');
    } finally {
      setDisconnectingDeviceId(null);
    }
  };

  return (
    <motion.div 
      className="login-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      {/* LEFT PANEL */}
      <div className="login-left">
        <div className="login-header">
          <img src={logoFull} alt="Atirath Group" className="login-main-logo" />
          <div className="header-divider"></div>
          <div className="header-tagline">Invest. Grow. Together.</div>
        </div>

        <div className="login-left-content">
          <h1 className="left-headline">
            More than<br/>Investments.<br/>
            <span className="headline-highlight">A Stronger<br/>Tomorrow.</span>
          </h1>
          <p className="left-subtext">
            Access opportunities across our group companies and be part of a growing future.
          </p>

          <div className="left-features">
            <div className="feature-box">
              <div className="feature-icon-container">
                <BarChart3 size={24} color="white" />
              </div>
              <span className="feature-title">Diverse<br/>Opportunities</span>
            </div>
            <div className="feature-box">
              <div className="feature-icon-container">
                <Users size={24} color="white" />
              </div>
              <span className="feature-title">Trusted<br/>Ecosystem</span>
            </div>
            <div className="feature-box">
              <div className="feature-icon-container">
                <Leaf size={24} color="white" />
              </div>
              <span className="feature-title">Sustainable<br/>Growth</span>
            </div>
            <div className="feature-box">
              <div className="feature-icon-container">
                <ShieldCheck size={24} color="white" />
              </div>
              <span className="feature-title">Secure<br/>Transactions</span>
            </div>
          </div>
        </div>

        <div className="left-footer">
          PEOPLE | BUSINESS | SUSTAINABILITY
        </div>
        
        {/* Swooping curve covering the right edge of left panel */}
        <div className="login-curve"></div>
      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">
        <div className="right-header">
          <a href="#">Need help?</a>
        </div>

        <div className="login-card">
          <div className="login-card-logo-container">
            <img src={logoIcon} alt="Atirath Group" className="login-card-logo" />
          </div>
          <h2>Welcome Back</h2>
          <p className="login-subtitle">Sign in to your Atirath Group account</p>

          <div className="input-group">
            <Mail className="input-icon" size={18} />
            <label className="input-label">Email or Phone number</label>
            <input 
              type="text" 
              name="userIdentifier"
              className="input-field" 
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              autoComplete="off"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSignIn(); }}
            />
            {emailError && <div className="error-text" style={{ color: 'red', fontSize: '0.75rem', marginTop: '4px', position: 'absolute', bottom: '-18px', left: '0' }}>{emailError}</div>}
          </div>

          <div className="input-group" style={{ marginTop: emailError ? '20px' : '0' }}>
            <Lock className="input-icon" size={18} />
            <label className="input-label">Password</label>
            <input 
              type={showPassword ? "text" : "password"} 
              name="userPassword"
              className="input-field" 
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              autoComplete="new-password"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSignIn(); }}
            />
            <button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
            {passwordError && <div className="error-text" style={{ color: 'red', fontSize: '0.75rem', marginTop: '4px', position: 'absolute', bottom: '-18px', left: '0' }}>{passwordError}</div>}
          </div>

          <div className="login-options" style={{ marginTop: passwordError ? '24px' : '1.2rem' }}>
            <label className="remember-me">
              <input 
                type="checkbox" 
                checked={rememberMe} 
                onChange={handleRememberMeToggle}
              />
              Remember me
            </label>
            <button 
              type="button"
              className="forgot-pwd" 
              onClick={() => navigate('/forgot-password')}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--primary-blue)', fontSize: '0.85rem', fontWeight: 500 }}
            >
              Forgot password?
            </button>
          </div>

          {apiError && (
            <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {apiError}
            </div>
          )}

          <button
            type="button"
            className="btn-primary"
            style={{ marginBottom: '2rem' }}
            onClick={handleSignIn}
            disabled={isSigningIn}
          >
            {isSigningIn ? 'Signing In...' : <>Sign In <ArrowRight size={18} /></>}
          </button>

          <div className="divider">or continue with</div>

          <div className="sso-buttons">
            <button
              type="button"
              className="btn-sso"
              onClick={() => setSsoNotice('Google SSO is not configured yet. Please sign in with your Email or Mobile number.')}
            >
              <GoogleIcon /> Google
            </button>
            <button
              type="button"
              className="btn-sso"
              onClick={() => setSsoNotice('Microsoft SSO is not configured yet. Please sign in with your Email or Mobile number.')}
            >
              <MicrosoftIcon /> Microsoft
            </button>
          </div>

          {ssoNotice && (
            <div style={{ color: '#1d4ed8', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', padding: '8px 12px', borderRadius: '8px', fontSize: '0.8rem', marginTop: '0.75rem', textAlign: 'center' }}>
              {ssoNotice}
            </div>
          )}

          <p className="create-account">
            Don't have an account? <span onClick={() => { clearPendingRegistration(); navigate('/register'); }} style={{ color: 'var(--primary-blue)', cursor: 'pointer', fontWeight: 600 }}>Create an account</span>
          </p>
        </div>

        <div className="right-footer">
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <span>|</span>
            <a href="#">Terms & Conditions</a>
            <span>|</span>
            <a href="#">Contact Us</a>
          </div>
          <div>&copy; 2026 Atirath Group. All rights reserved.</div>
        </div>
      </div>

      {/* 2-DEVICE LIMIT REACHED MODAL (Strict limit: max 2 active devices across Web & Mobile) */}
      {showDeviceLimitModal && deviceLimitData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto'
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              animation: 'fadeIn 0.25s ease-out'
            }}
          >
            {/* Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #1E3A8A 0%, #0D2167 100%)',
                color: '#FFFFFF',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    padding: '10px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <AlertTriangle size={24} color="#FCA5A5" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#FFFFFF' }}>
                    Active Device Limit Reached
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#CBD5E1' }}>
                    Maximum 2 devices allowed (Web &amp; Mobile combined)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowDeviceLimitModal(false);
                  setDeviceLimitData(null);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '24px' }}>
              <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
                Your account is currently active on <strong>2 devices</strong>. To log in on this device, please select which existing device you wish to <strong>log out</strong>:
              </p>

              {deviceLimitError && (
                <div
                  style={{
                    marginBottom: '16px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    fontSize: '13px'
                  }}
                >
                  {deviceLimitError}
                </div>
              )}

              {/* Active Devices List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(deviceLimitData.activeDevices || []).map((dev: any) => {
                  const isMobile = dev.deviceType === 'MOBILE';
                  const isBusy = disconnectingDeviceId === dev.deviceId;

                  return (
                    <div
                      key={dev.deviceId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        backgroundColor: '#F8FAFC',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            backgroundColor: isMobile ? '#EFF6FF' : '#F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isMobile ? '#2563EB' : '#475569'
                          }}
                        >
                          {isMobile ? <Smartphone size={20} /> : <Laptop size={20} />}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                            {dev.name || 'Registered Device'}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                            {dev.os || 'Active Session'} {dev.location ? `· ${dev.location}` : ''}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                            Last Active: {dev.lastActive || 'Recently'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy || disconnectingDeviceId !== null}
                        onClick={() => handleDisconnectAndLogin(dev.deviceId)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 14px',
                          backgroundColor: '#FEF2F2',
                          border: '1px solid #FECACA',
                          borderRadius: '8px',
                          color: '#DC2626',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: isBusy ? 'not-allowed' : 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#FEE2E2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#FEF2F2';
                        }}
                      >
                        <LogOut size={14} />
                        {isBusy ? 'Logging Out...' : 'Log Out & Continue'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: '18px',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#F1F5F9',
                  fontSize: '12px',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <ShieldCheck size={16} color="#0D2167" />
                <span>
                  The disconnected device will be <strong>automatically logged out</strong> immediately.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
