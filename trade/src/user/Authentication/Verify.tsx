import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, ArrowRight, RotateCcw, Phone, ShieldCheck, Users, TrendingUp } from 'lucide-react';
import '../../style/authenticationstyle/Verify.css';
import logoFull from '../../assets/images/logo-full.png';

import { API_BASE_URL } from '../../config/api';
import { saveAuthSession } from './authUtils';

export default function Verify() {
  const navigate = useNavigate();
  
  const savedEmail = localStorage.getItem('pendingAuthEmail') || '';
  const savedMobile = localStorage.getItem('pendingAuthMobile') || '';
  const defaultTarget = localStorage.getItem('pendingAuthTarget') || savedEmail || savedMobile || 'your registered account';
  const initialChannel = (localStorage.getItem('pendingChannel') as 'SMS' | 'EMAIL') || (/^\d{10,15}$/.test(defaultTarget) ? 'SMS' : 'EMAIL');

  const [channel, setChannel] = useState<'SMS' | 'EMAIL'>(initialChannel);
  const [currentTarget, setCurrentTarget] = useState<string>(() => {
    if (initialChannel === 'SMS') {
      return savedMobile || defaultTarget;
    }
    return savedEmail || defaultTarget;
  });

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(() => Number(localStorage.getItem('pendingOtpExpiresIn')) || 60); // 1 minute
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Direct API call: /auth/web/otp/send (Resend or Switch Channel OTP)
  const handleSendOTP = async (targetChannel: 'SMS' | 'EMAIL', targetValue?: string) => {
    const activeTarget = targetValue || (targetChannel === 'SMS' ? (savedMobile || currentTarget) : (savedEmail || currentTarget));
    try {
      setResending(true);
      setError('');
      setInfoMessage('');

      const payload = {
        target: activeTarget,
        channel: targetChannel,
        purpose: 'LOGIN'
      };
      
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to send OTP.');

      const expiresIn = Number(data?.data?.expiresInSeconds) || 60;
      localStorage.setItem('pendingOtpExpiresIn', String(expiresIn));
      setChannel(targetChannel);
      setCurrentTarget(activeTarget);
      setTimeLeft(expiresIn);
      setOtp(['', '', '', '', '', '']);
      setInfoMessage(`OTP sent successfully to your ${targetChannel === 'SMS' ? 'mobile number' : 'email address'}.`);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [timeLeft]);

  const handleChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;
    
    if (error) setError('');
    if (infoMessage) setInfoMessage('');
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input
    if (value !== '' && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const newOtp = [...otp];
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pasted[i] || '';
      }
      setOtp(newOtp);
      const nextIdx = Math.min(pasted.length, 5);
      inputRefs.current[nextIdx]?.focus();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Direct API call: /auth/web/otp/verify
  const handleVerify = async () => {
    if (verifying) return;
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }
    setError('');
    setInfoMessage('');
    setVerifying(true);
    try {
      const payload = {
        target: currentTarget,
        otpCode,
        purpose: 'LOGIN'
      };
      
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'OTP verification failed. Please enter a valid OTP.');
      }

      // Activate active session tokens
      const token = data?.data?.accessToken || data?.accessToken || data?.token || localStorage.getItem('pendingToken');
      const refreshToken = data?.data?.refreshToken || localStorage.getItem('pendingRefreshToken');

      let userData = data?.data?.user || data?.user;
      if (!userData && localStorage.getItem('pendingUser')) {
        try {
          userData = JSON.parse(localStorage.getItem('pendingUser')!);
        } catch {}
      }

      localStorage.removeItem('pendingOtpExpiresIn');
      saveAuthSession({
        accessToken: token,
        refreshToken,
        user: userData,
      });

      const isAdmin =
        userData?.role === 'ADMIN' ||
        userData?.role === 'admin' ||
        userData?.role === 'ROLE_ADMIN' ||
        Boolean(userData?.isAdmin);

      navigate(isAdmin ? '/parent-dashboard' : '/dashboard');
    } catch (err: any) {
      setError(err.message || 'OTP verification failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };
  
  return (
    <motion.div 
      className="verify-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* LEFT PANEL */}
      <div className="verify-left">
        <div className="verify-header">
          <img src={logoFull} alt="Atirath Group" className="verify-main-logo" />
          <div style={{ width: 1, height: 25, backgroundColor: 'rgba(255,255,255,0.3)' }}></div>
          <div style={{ fontSize: '0.75rem', fontWeight: 500, opacity: 0.9 }}>Invest. Grow. Together.</div>
        </div>

        <div className="verify-left-content">
          <h1 style={{ fontSize: '3.5rem', fontWeight: 700, lineHeight: 1.1, marginBottom: '1.5rem' }}>
            Secure<br/>Access to<br/>
            <span style={{ color: '#88ccff' }}>Greater<br/>Opportunities.</span>
          </h1>
          <p style={{ fontSize: '1rem', lineHeight: 1.5, opacity: 0.9, maxWidth: 400, marginBottom: '3rem' }}>
            Your security helps us build a stronger, more trusted investment ecosystem across Atirath Group.
          </p>

          <div style={{ display: 'flex', gap: '2.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '0.5rem' }}>
                <ShieldCheck size={24} color="white" />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 500, maxWidth: 80 }}>Secure<br/>Platform</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '0.5rem' }}>
                <Users size={24} color="white" />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 500, maxWidth: 80 }}>Trusted<br/>Network</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '0.5rem' }}>
                <TrendingUp size={24} color="white" />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 500, maxWidth: 80 }}>Grow<br/>Together</span>
            </div>
          </div>
        </div>

        <div className="verify-left-footer-container">
           <div className="verify-stronger-tomorrow">A STRONGER TOMORROW</div>
           <div className="verify-left-footer-stack">
             <span>PEOPLE</span>
             <span>BUSINESS</span>
             <span>SUSTAINABILITY</span>
           </div>
        </div>
        
        <div className="verify-curve"></div>
      </div>

      {/* RIGHT PANEL */}
      <div className="verify-right">
        <div className="right-header">
          <button onClick={() => navigate('/login')} className="back-link" style={{ background: 'none', border: 'none', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer' }}>
            <ArrowLeft size={16} /> Back to login
          </button>
        </div>

        <div className="verify-card">
          <div className="mail-circle">
            {channel === 'SMS' ? <Phone size={30} /> : <Mail size={30} />}
          </div>
          
          <h2>Verify Sign-In</h2>
          <p className="verify-subtitle">
            We've sent a 6-digit OTP to your {channel === 'SMS' ? 'mobile number' : 'email address'}:<br/>
            <strong>{channel === 'SMS' && !currentTarget.startsWith('+') ? `+91 ${currentTarget}` : currentTarget}</strong>
          </p>

          <div className="otp-container">
            {otp.map((digit, i) => (
              <input 
                key={i}
                type="text" 
                maxLength={1} 
                inputMode="numeric"
                className="otp-input"
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
              />
            ))}
          </div>
          
          {timeLeft > 0 ? (
            <div className="otp-expires">
              OTP expires in <span style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <div className="otp-expires" style={{ color: '#ef4444' }}>
              OTP Expired. Please request a new code.
            </div>
          )}

          {infoMessage && (
            <div style={{ color: '#16a34a', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
              {infoMessage}
            </div>
          )}

          {error && (
            <div className="error-text" style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <button
            type="button"
            className="btn-primary"
            style={{ marginBottom: '1.25rem' }}
            onClick={handleVerify}
            disabled={verifying}
          >
            {verifying ? 'Verifying...' : <>Verify & Sign In <ArrowRight size={18} /></>}
          </button>

          <div className="divider">Didn't receive the OTP?</div>

          <div className="verify-options" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <button className="btn-text" onClick={() => handleSendOTP(channel, currentTarget)} disabled={resending}>
              <RotateCcw size={16} /> {resending ? 'Sending...' : 'Resend OTP'}
            </button>

            {/* If user has an alternate channel (e.g. mobile available when email is active, or vice-versa) */}
            {savedMobile && channel === 'EMAIL' && (
              <>
                <div className="options-divider"></div>
                <button 
                  className="btn-text" 
                  onClick={() => handleSendOTP('SMS', savedMobile)} 
                  disabled={resending}
                >
                  <Phone size={16} /> Send to Mobile (+91 {savedMobile.slice(-4).padStart(savedMobile.length, '*')})
                </button>
              </>
            )}

            {savedEmail && channel === 'SMS' && (
              <>
                <div className="options-divider"></div>
                <button 
                  className="btn-text" 
                  onClick={() => handleSendOTP('EMAIL', savedEmail)} 
                  disabled={resending}
                >
                  <Mail size={16} /> Send to Email
                </button>
              </>
            )}
          </div>
        </div>

        <div className="right-footer">
          <div>&copy; 2026 Atirath Group. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span>Secure</span> &bull; <span>Trusted</span> &bull; <span>Compliant</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
