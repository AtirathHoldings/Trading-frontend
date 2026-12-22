import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Phone, Mail, CheckCircle2, ChevronDown, ShieldCheck, ArrowLeft, ArrowRight, RefreshCw
} from 'lucide-react';
import '../../style/authenticationstyle/RegisterStep2.css';
import logoFull from '../../assets/images/logo-full.png';

import { API_BASE_URL } from '../../config/api';
import { saveAuthSession } from './authUtils';

export default function RegisterStep2() {
  const navigate = useNavigate();
  const [registeredMobile] = useState(() => localStorage.getItem('pendingAuthMobile') || '');
  const [registeredEmail] = useState(() => localStorage.getItem('pendingAuthEmail') || '');

  const [timeLeft, setTimeLeft] = useState(() => Number(localStorage.getItem('pendingRegMobileOtpExpiresIn')) || 60);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isContinuing, setIsContinuing] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [mobileVerified, setMobileVerified] = useState(() => localStorage.getItem('pendingMobileVerified') === 'true');
  const [emailVerified, setEmailVerified] = useState(() => localStorage.getItem('pendingEmailVerified') === 'true');
  const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
  const [emailTimeLeft, setEmailTimeLeft] = useState(() => Number(localStorage.getItem('pendingRegEmailOtpExpiresIn')) || 60);
  const emailInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timeLeft > 0 && !mobileVerified) {
      const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [timeLeft, mobileVerified]);

  useEffect(() => {
    if (emailTimeLeft > 0 && !emailVerified) {
      const timerId = setInterval(() => setEmailTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [emailTimeLeft, emailVerified]);

  // Direct API call: /auth/web/otp/send (Mobile)
  const handleResend = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setError('');
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: registeredMobile,
          channel: 'SMS',
          purpose: 'REGISTRATION'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to resend mobile OTP');

      const expiresIn = Number(data?.data?.expiresInSeconds) || 60;
      setTimeLeft(expiresIn);
      setOtp(['', '', '', '', '', '']);
      setMobileVerified(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err.message || 'Failed to resend mobile OTP');
    }
  };

  // Direct API call: /auth/web/otp/send (Email)
  const handleEmailResend = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setError('');
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: registeredEmail,
          channel: 'EMAIL',
          purpose: 'REGISTRATION'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to resend email verification code');

      const expiresIn = Number(data?.data?.expiresInSeconds) || 60;
      setEmailTimeLeft(expiresIn);
      setEmailOtp(['', '', '', '', '', '']);
      setEmailVerified(false);
      setTimeout(() => emailInputRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err.message || 'Failed to resend email verification code');
    }
  };

  // Direct API call: /auth/web/otp/verify (Mobile)
  const handleVerifyMobile = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      setError('Please enter complete 6-digit mobile OTP');
      return;
    }
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: registeredMobile,
          otpCode: code,
          purpose: 'REGISTRATION'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Mobile OTP verification failed');

      setMobileVerified(true);
      localStorage.setItem('pendingMobileVerified', 'true');
    } catch (err: any) {
      setError(err.message || 'Mobile OTP verification failed');
    }
  };

  // Direct API call: /auth/web/otp/verify (Email)
  const handleVerifyEmail = async () => {
    const code = emailOtp.join('');
    if (code.length < 6) {
      setError('Please enter complete 6-digit email OTP');
      return;
    }
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/web/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: registeredEmail,
          otpCode: code,
          purpose: 'REGISTRATION'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Email OTP verification failed');

      setEmailVerified(true);
      localStorage.setItem('pendingEmailVerified', 'true');
    } catch (err: any) {
      setError(err.message || 'Email OTP verification failed');
    }
  };

  const handleContinue = () => {
    if (isContinuing) return;
    if (!mobileVerified || !emailVerified) {
      setError('Please verify both Mobile and Email to proceed.');
      return;
    }
    setError('');
    setIsContinuing(true);

    localStorage.setItem('pendingMobileVerified', 'true');
    localStorage.setItem('pendingEmailVerified', 'true');
    localStorage.removeItem('pendingRegMobileOtpExpiresIn');
    localStorage.removeItem('pendingRegEmailOtpExpiresIn');

    setTimeout(() => {
      navigate('/register-step3');
    }, 250);
  };

  const handleChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value !== '' && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleEmailChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;

    const newOtp = [...emailOtp];
    newOtp[index] = value;
    setEmailOtp(newOtp);

    if (value !== '' && index < 5 && emailInputRefs.current[index + 1]) {
      emailInputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleEmailKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && emailOtp[index] === '' && index > 0) {
      emailInputRefs.current[index - 1]?.focus();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };



  return (
    <motion.div
      className="reg2-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* LEFT PANEL */}
      <div className="reg2-left">
        <div className="reg2-header">
          <img src={logoFull} alt="Atirath Group" className="register-main-logo" />
          <div className="header-divider-light"></div>
          <div className="header-tagline-light">Invest. Grow. Together.</div>
        </div>

        <div className="reg2-left-content">
          <h1 className="reg2-headline">
            Create Your<br />
            <span className="reg2-headline-highlight">Account</span>
          </h1>
          <p className="reg2-subtext">
            Join Atirath Group and unlock<br />
            opportunities across our group companies.
          </p>
          <div className="reg2-content-line"></div>
        </div>

        <div className="reg2-left-footer">
          <div className="reg2-footer-stack">
            PEOPLE &nbsp;|&nbsp; BUSINESS &nbsp;|&nbsp; SUSTAINABILITY
          </div>
          <div className="reg2-footer-stack" style={{ marginTop: '0.5rem' }}>
            A STRONGER TOMORROW
          </div>
        </div>

        <div className="reg2-curve"></div>
      </div>

      {/* RIGHT PANEL */}
      <div className="reg2-right">
        <div className="reg2-right-header">
          <span className="already-acc">Already have an account?</span>
          <button onClick={() => navigate('/login')} className="btn-link">Sign In</button>
        </div>

        <div className="reg2-card">
          <div className="reg2-card-header">
            <h2>Create Your Account</h2>
            <div className="reg2-step-info">Step 2 of 4</div>
          </div>

          {/* Stepper */}
          <div className="stepper-container">
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">Basic Details</div>
            </div>
            <div className="step-line active"></div>
            <div className="step active">
              <div className="step-circle">2</div>
              <div className="step-label">Verification</div>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <div className="step-circle">3</div>
              <div className="step-label">KYC</div>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <div className="step-circle">4</div>
              <div className="step-label">Complete</div>
            </div>
          </div>

          {/* Verification Section */}
          <div className="veri-section-title">Verification</div>
          <div className="veri-section-subtitle">Verify your mobile number and email address to proceed.</div>

          {/* Mobile Box */}
          <div className="veri-card-box">
            <div className="veri-card-header">
              <div className="veri-card-left">
                <div className="veri-icon-circle">
                  <Phone size={20} color="var(--accent-blue)" />
                </div>
                <div className="veri-info">
                  <div className="veri-title">Mobile Number</div>
                  <div className="veri-desc">We will send a 6-digit OTP to your mobile number.</div>
                  <div className="veri-input-row">
                    <div className="veri-flag"></div>
                    <div className="veri-code">+91</div>
                    <input type="text" className="veri-input-field" value={registeredMobile || ''} placeholder="Registered Mobile" readOnly />
                  </div>
                </div>
              </div>
              <div className="veri-card-right">
                {mobileVerified ? (
                  <div className="veri-status">
                    <CheckCircle2 size={16} fill="#16a34a" color="white" /> Mobile Verified
                  </div>
                ) : (
                  <button
                    onClick={handleVerifyMobile}
                    style={{ color: 'white', backgroundColor: '#1A56DB', border: 'none', padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer', transition: 'background-color 0.2s' }}
                  >
                    Verify
                  </button>
                )}
                <button className="veri-edit" onClick={() => navigate('/register', { state: { preserveRegistration: true } })}>Edit</button>
              </div>
            </div>

            {!mobileVerified && (
              <div className="otp-section" style={{ position: 'relative' }}>
                <span className="otp-label">Enter OTP</span>
                <div className="otp-boxes">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      className="otp-box"
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      ref={(el) => {
                        inputRefs.current[i] = el;
                      }}
                    />
                  ))}
                  <span className="resend-text">
                    {timeLeft > 0 ? (
                      <span style={{ color: 'var(--grey-text)' }}>Resend OTP ({formatTime(timeLeft)})</span>
                    ) : (
                      <a href="#" className="resend-link" onClick={handleResend}>Resend OTP</a>
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Email Box */}
          <div className="veri-card-box">
            <div className="veri-card-header">
              <div className="veri-card-left">
                <div className="veri-icon-circle">
                  <Mail size={20} color="var(--accent-blue)" />
                </div>
                <div className="veri-info">
                  <div className="veri-title">Email Address</div>
                  <div className="veri-desc">We will send a verification code to your email address.</div>
                  <div className="veri-input-row">
                    <input type="email" className="veri-input-field" value={registeredEmail || ''} placeholder="Registered Email" readOnly />
                  </div>
                </div>
              </div>
              <div className="veri-card-right">
                {emailVerified ? (
                  <div className="veri-status">
                    <CheckCircle2 size={16} fill="#16a34a" color="white" /> Email Verified
                  </div>
                ) : (
                  <button
                    onClick={handleVerifyEmail}
                    style={{ color: 'white', backgroundColor: '#1A56DB', border: 'none', padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer', transition: 'background-color 0.2s' }}
                  >
                    Verify
                  </button>
                )}
                <button className="veri-edit" onClick={() => navigate('/register', { state: { preserveRegistration: true } })}>Edit</button>
              </div>
            </div>

            {!emailVerified && (
              <div className="otp-section" style={{ position: 'relative' }}>
                <span className="otp-label">Enter OTP</span>
                <div className="otp-boxes">
                  {emailOtp.map((digit, i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      className="otp-box"
                      value={digit}
                      onChange={(e) => handleEmailChange(i, e.target.value)}
                      onKeyDown={(e) => handleEmailKeyDown(i, e)}
                      ref={(el) => {
                        emailInputRefs.current[i] = el;
                      }}
                    />
                  ))}
                  <span className="resend-text">
                    {emailTimeLeft > 0 ? (
                      <span style={{ color: 'var(--grey-text)' }}>Resend OTP ({formatTime(emailTimeLeft)})</span>
                    ) : (
                      <a href="#" className="resend-link" onClick={handleEmailResend}>Resend OTP</a>
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && <div className="error-text" style={{ color: 'red', fontSize: '0.85rem', marginTop: '8px', textAlign: 'center' }}>{error}</div>}

          {/* Progress Box */}
          <div className="progress-box">
            <div className="progress-icon" style={{ backgroundColor: mobileVerified && emailVerified ? '#dcfce7' : '#f1f5f9' }}>
              <ShieldCheck size={24} fill={mobileVerified && emailVerified ? "#16a34a" : "#94a3b8"} color="white" />
            </div>
            <div className="progress-content">
              <div className="progress-title">Verification Progress</div>
              <div className="progress-desc">
                {mobileVerified && emailVerified
                  ? "You're all set! Both your mobile number and email address are verified."
                  : "Please complete verification for both mobile and email to proceed."}
              </div>
              <div className="progress-checks">
                <div className="progress-check-item">
                  <CheckCircle2 size={16} fill={mobileVerified ? "#16a34a" : "#cbd5e1"} color="white" /> Mobile {mobileVerified ? 'Verified' : 'Pending'}
                </div>
                <div className="progress-check-item">
                  <CheckCircle2 size={16} fill={emailVerified ? "#16a34a" : "#cbd5e1"} color="white" /> Email {emailVerified ? 'Verified' : 'Pending'}
                </div>
              </div>
            </div>
            <div className="progress-status-box" style={{ backgroundColor: mobileVerified && emailVerified ? '#dcfce7' : '#f8fafc', borderColor: mobileVerified && emailVerified ? '#bbf7d0' : '#e2e8f0' }}>
              <span className="status-label">Status</span>
              <span className="status-value" style={{ color: mobileVerified && emailVerified ? '#166534' : '#64748b' }}>
                {mobileVerified && emailVerified ? 'Ready for KYC' : 'Pending'}
              </span>
            </div>
          </div>

          <div className="reg2-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate('/register', { state: { preserveRegistration: true } })}
              disabled={isContinuing}
            >
              <ArrowLeft size={18} /> Previous
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleContinue}
              disabled={isContinuing}
              aria-busy={isContinuing}
            >
              {isContinuing ? (
                <>
                  <RefreshCw size={18} className="reg2-spin" /> Continuing...
                </>
              ) : (
                <>
                  Continue to KYC <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

        </div>

        <div className="right-footer" style={{ marginTop: '2rem' }}>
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
    </motion.div>
  );
}
