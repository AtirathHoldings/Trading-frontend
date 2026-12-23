import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3, ShieldCheck, Users, Leaf, User, Mail,
  Phone, Lock, Building2, EyeOff, ChevronDown,
  ArrowRight, CheckCircle2, Circle, Calendar, FileText, CreditCard, MapPin, RefreshCw
} from 'lucide-react';
import '../../style/authenticationstyle/Register.css';
import logoFull from '../../assets/images/logo-full.png';

import { API_BASE_URL } from '../../config/api';
import { clearPendingRegistration } from './authUtils';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasPendingReg = Boolean(
    localStorage.getItem('pendingAuthEmail') ||
    localStorage.getItem('pendingAuthMobile') ||
    localStorage.getItem('pendingAccountType')
  );
  const shouldPreserve = Boolean((location.state as { preserveRegistration?: boolean } | null)?.preserveRegistration) || hasPendingReg;

  const [accountType, setAccountType] = useState<'individual' | 'corporate'>(() => {
    if (!shouldPreserve) return 'individual';
    return (localStorage.getItem('pendingAccountType') as 'individual' | 'corporate') || 'individual';
  });

  const [fullName, setFullName] = useState(() => (shouldPreserve ? localStorage.getItem('pendingAuthName') || '' : ''));
  const [individualCompanyName, setIndividualCompanyName] = useState(() => {
    if (!shouldPreserve) return '';
    const saved = localStorage.getItem('pendingIndividualCompany') || '';
    return saved.toLowerCase().includes('atirath') ? '' : saved;
  });
  const [gender, setGender] = useState(() => (shouldPreserve ? localStorage.getItem('pendingGender') || '' : ''));
  const [companyName, setCompanyName] = useState(() => {
    if (!shouldPreserve) return '';
    const saved = localStorage.getItem('pendingCompanyName') || '';
    return saved.toLowerCase().includes('atirath') ? '' : saved;
  });
  const [industry, setIndustry] = useState(() => (shouldPreserve ? localStorage.getItem('pendingIndustry') || '' : ''));
  const [cin, setCin] = useState(() => (shouldPreserve ? localStorage.getItem('pendingCin') || '' : ''));
  const [incorporationDate, setIncorporationDate] = useState(() => (shouldPreserve ? localStorage.getItem('pendingIncorporationDate') || '' : ''));
  const [companyPan, setCompanyPan] = useState(() => (shouldPreserve ? localStorage.getItem('pendingCompanyPan') || '' : ''));
  const [gst, setGst] = useState(() => (shouldPreserve ? localStorage.getItem('pendingGst') || '' : ''));
  const [tan, setTan] = useState(() => (shouldPreserve ? localStorage.getItem('pendingTan') || '' : ''));
  const [contactPersonName, setContactPersonName] = useState(() => (shouldPreserve ? localStorage.getItem('pendingContactPersonName') || '' : ''));
  const [email, setEmail] = useState(() => (shouldPreserve ? localStorage.getItem('pendingAuthEmail') || '' : ''));
  const [mobile, setMobile] = useState(() => (shouldPreserve ? localStorage.getItem('pendingAuthMobile') || '' : ''));
  const [password, setPassword] = useState(() => (shouldPreserve ? localStorage.getItem('pendingPassword') || '' : ''));
  const [confirmPassword, setConfirmPassword] = useState(() => (shouldPreserve ? localStorage.getItem('pendingPassword') || '' : ''));
  const [address, setAddress] = useState(() => (shouldPreserve ? localStorage.getItem('pendingAddress') || '' : ''));
  const [termsAccepted, setTermsAccepted] = useState(() => (shouldPreserve ? localStorage.getItem('pendingTermsAccepted') === 'true' : false));
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [isContinuing, setIsContinuing] = useState(false);

  // Clear errors and wipe stale registration/KYC data on fresh entry to Create Account
  useEffect(() => {
    setErrors({});
    setApiError('');

    // Ensure company name is never defaulted to Atirath / stale user company
    localStorage.removeItem('userCompanyName');

    if (!shouldPreserve) {
      clearPendingRegistration();
      setAccountType('individual');
      setFullName('');
      setIndividualCompanyName('');
      setGender('');
      setCompanyName('');
      setIndustry('');
      setCin('');
      setIncorporationDate('');
      setCompanyPan('');
      setGst('');
      setTan('');
      setContactPersonName('');
      setEmail('');
      setMobile('');
      setPassword('');
      setConfirmPassword('');
      setAddress('');
      setTermsAccepted(false);
      return;
    }

    const curInd = localStorage.getItem('pendingIndividualCompany') || '';
    if (curInd.toLowerCase().includes('atirath')) {
      localStorage.removeItem('pendingIndividualCompany');
      setIndividualCompanyName('');
    }
    const curCorp = localStorage.getItem('pendingCompanyName') || '';
    if (curCorp.toLowerCase().includes('atirath')) {
      localStorage.removeItem('pendingCompanyName');
      setCompanyName('');
    }
  }, [shouldPreserve]);

  const validateEmailFormat = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return 'Valid email is required';

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) {
      return accountType === 'corporate'
        ? 'Please enter a valid business email (e.g., admin@domain.com, .co, .in)'
        : 'Please enter a valid email address (e.g., admin@gmail.com)';
    }

    const [localPart, domainPart] = trimmed.split('@');
    if (!localPart || !domainPart) {
      return 'Please enter a valid email address';
    }

    const domainLower = domainPart.toLowerCase();

    // For Individual accounts, require @gmail.com
    if (accountType === 'individual' && domainLower !== 'gmail.com') {
      return 'Please enter a valid Gmail address (e.g., name@gmail.com)';
    }

    // Catch common typos like admin@gmail.co or incomplete providers
    if (domainLower.startsWith('gmail.') && !domainLower.endsWith('.com') && !domainLower.endsWith('.in')) {
      return 'Please enter a valid email address (e.g., admin@gmail.com)';
    }

    const parts = domainLower.split('.');
    const tld = parts[parts.length - 1];
    if (!tld || tld.length < 2) {
      return 'Domain extension must be valid (e.g., .com, .in, .co)';
    }

    return '';
  };

  const handleFullNameChange = (val: string) => {
    setFullName(val);
    if (!val.trim()) {
      setErrors(prev => ({ ...prev, fullName: 'Full Name is required' }));
    } else if (!/^[A-Za-z\s]+$/.test(val)) {
      setErrors(prev => ({ ...prev, fullName: 'Only letters and spaces are allowed.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.fullName;
        return next;
      });
    }
  };

  const handleGenderChange = (val: string) => {
    setGender(val);
    if (!val.trim()) {
      setErrors(prev => ({ ...prev, gender: 'Gender is required' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.gender;
        return next;
      });
    }
  };

  const handleIndividualCompanyChange = (val: string) => {
    setIndividualCompanyName(val);
    if (!val.trim()) {
      setErrors(prev => ({ ...prev, individualCompanyName: 'Company Name is required' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.individualCompanyName;
        return next;
      });
    }
  };

  const handleCompanyNameChange = (val: string) => {
    setCompanyName(val);
    if (!val.trim()) {
      setErrors(prev => ({ ...prev, companyName: 'Company Name is required' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.companyName;
        return next;
      });
    }
  };

  const handleIncorporationDateChange = (val: string) => {
    setIncorporationDate(val);
    const today = new Date().toISOString().split('T')[0];
    if (val && val > today) {
      setErrors(prev => ({ ...prev, incorporationDate: 'Incorporation Date cannot be a future date.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.incorporationDate;
        return next;
      });
    }
  };

  const handleIndustryChange = (val: string) => {
    setIndustry(val);
    if (val && !/^[A-Za-z\s]+$/.test(val)) {
      setErrors(prev => ({ ...prev, industry: 'Only letters and spaces are allowed.' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.industry;
        return next;
      });
    }
  };

  const handleCinChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 21);
    setCin(cleaned);

    const cinRegex = /^[LUu]\d{5}[A-Za-z]{2}\d{4}[A-Za-z]{3}\d{6}$/;
    if (!cleaned) {
      setErrors(prev => ({ ...prev, cin: 'Registration ID / CIN is required' }));
    } else if (cleaned.length !== 21) {
      setErrors(prev => ({ ...prev, cin: 'Registration ID / CIN must be exactly 21 characters' }));
    } else if (!cinRegex.test(cleaned)) {
      setErrors(prev => ({ ...prev, cin: 'CIN must follow valid format (e.g. U74900DL2015PTC282029)' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.cin;
        return next;
      });
    }
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    const err = validateEmailFormat(val);
    setErrors(prev => {
      const next = { ...prev };
      if (err) next.email = err;
      else delete next.email;
      return next;
    });
  };

  const handleMobileChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    setMobile(digits);

    if (!digits) {
      setErrors(prev => ({ ...prev, mobile: '10-digit mobile number is required' }));
    } else if (!/^[6-9]/.test(digits)) {
      setErrors(prev => ({ ...prev, mobile: 'Mobile number must start with 6, 7, 8, or 9' }));
    } else if (digits.length !== 10) {
      setErrors(prev => ({ ...prev, mobile: 'Mobile number must be exactly 10 digits' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.mobile;
        return next;
      });
    }
  };

  const validatePasswordStrength = (val: string): string => {
    if (!val || val.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (val.length > 50) {
      return 'Password cannot exceed 50 characters';
    }
    if (!/[A-Z]/.test(val)) {
      return 'Password must include at least one uppercase letter';
    }
    if (!/[a-z]/.test(val)) {
      return 'Password must include at least one lowercase letter';
    }
    if (!/\d/.test(val)) {
      return 'Password must include at least one number';
    }
    if (!/[^A-Za-z0-9]/.test(val)) {
      return 'Password must include at least one special character';
    }
    return '';
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    const pwdErr = validatePasswordStrength(val);
    if (pwdErr) {
      setErrors(prev => ({ ...prev, password: pwdErr }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.password;
        return next;
      });
    }
  };

  const handleConfirmPasswordChange = (val: string) => {
    setConfirmPassword(val);
    if (!val) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Please confirm your password' }));
    } else if (val !== password) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.confirmPassword;
        return next;
      });
    }
  };

  const handleTermsChange = (checked: boolean) => {
    setTermsAccepted(checked);
    setErrors(prev => {
      const next = { ...prev };
      if (checked) delete next.terms;
      else next.terms = 'Please accept Terms & Conditions';
      return next;
    });
  };

  const handleAddressChange = (val: string) => {
    setAddress(val);
    if (!val.trim()) {
      setErrors(prev => ({ ...prev, address: 'Address is required' }));
    } else if (val.trim().length < 5) {
      setErrors(prev => ({ ...prev, address: 'Address must be at least 5 characters' }));
    } else if (val.trim().length > 250) {
      setErrors(prev => ({ ...prev, address: 'Address cannot exceed 250 characters' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.address;
        return next;
      });
    }
  };

  const validate = () => {
    const err: Record<string, string> = {};

    if (accountType === 'individual') {
      if (!fullName.trim()) {
        err.fullName = 'Full Name is required';
      } else if (!/^[A-Za-z\s]+$/.test(fullName)) {
        err.fullName = 'Only letters and spaces are allowed.';
      }
      if (!individualCompanyName.trim()) {
        err.individualCompanyName = 'Company Name is required';
      }
      if (!gender.trim()) {
        err.gender = 'Gender is required';
      }
    } else {
      if (!companyName.trim()) {
        err.companyName = 'Company Name is required';
      }
      if (industry.trim() && !/^[A-Za-z\s]+$/.test(industry)) {
        err.industry = 'Only letters and spaces are allowed.';
      }
      const todayStr = new Date().toISOString().split('T')[0];
      if (incorporationDate && incorporationDate > todayStr) {
        err.incorporationDate = 'Incorporation Date cannot be a future date.';
      }
      const cinRegex = /^[LUu]\d{5}[A-Za-z]{2}\d{4}[A-Za-z]{3}\d{6}$/;
      if (!cin.trim()) {
        err.cin = 'Registration ID / CIN is required';
      } else if (cin.length !== 21) {
        err.cin = 'Registration ID / CIN must be exactly 21 characters';
      } else if (!cinRegex.test(cin)) {
        err.cin = 'CIN must follow valid format (e.g. U74900DL2015PTC282029)';
      }
    }

    const emailErr = validateEmailFormat(email);
    if (emailErr) {
      err.email = emailErr;
    }

    if (!mobile.trim()) {
      err.mobile = '10-digit mobile number is required';
    } else if (!/^[6-9]/.test(mobile)) {
      err.mobile = 'Mobile number must start with 6, 7, 8, or 9';
    } else if (mobile.length !== 10) {
      err.mobile = 'Mobile number must be exactly 10 digits';
    }

    const passwordErr = validatePasswordStrength(password);
    if (passwordErr) {
      err.password = passwordErr;
    }

    if (!confirmPassword) {
      err.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      err.confirmPassword = 'Passwords do not match';
    }

    if (!address.trim()) {
      err.address = 'Address is required';
    } else if (address.trim().length < 5) {
      err.address = 'Address must be at least 5 characters';
    } else if (address.trim().length > 250) {
      err.address = 'Address cannot exceed 250 characters';
    }

    if (!termsAccepted) {
      err.terms = 'Please accept Terms & Conditions';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleAccountTypeSwitch = (nextType: 'individual' | 'corporate') => {
    if (nextType === accountType) return;
    clearPendingRegistration();
    setAccountType(nextType);
    setFullName('');
    setIndividualCompanyName('');
    setGender('');
    setCompanyName('');
    setIndustry('');
    setCin('');
    setIncorporationDate('');
    setCompanyPan('');
    setGst('');
    setTan('');
    setContactPersonName('');
    setEmail('');
    setMobile('');
    setPassword('');
    setConfirmPassword('');
    setAddress('');
    setTermsAccepted(false);
    setErrors({});
    setApiError('');
  };

  const handleContinue = async () => {
    if (isContinuing) return;
    setApiError('');
    if (!validate()) return;

    setIsContinuing(true);
    try {
      const prevMobile = (localStorage.getItem('pendingAuthMobile') || '').trim();
      const prevEmail = (localStorage.getItem('pendingAuthEmail') || '').trim();
      const nextMobile = mobile.trim();
      const nextEmail = email.trim();
      const isMobileChanged = prevMobile !== nextMobile;
      const isEmailChanged = prevEmail !== nextEmail;
      const isMobileAlreadyVerified = !isMobileChanged && localStorage.getItem('pendingMobileVerified') === 'true';
      const isEmailAlreadyVerified = !isEmailChanged && localStorage.getItem('pendingEmailVerified') === 'true';

      // Clear any stale session tokens when continuing registration
      localStorage.removeItem('accessToken');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      if (!isMobileAlreadyVerified) {
        localStorage.removeItem('pendingMobileVerified');
        localStorage.removeItem('pendingRegMobileOtpExpiresIn');
      }
      if (!isEmailAlreadyVerified) {
        localStorage.removeItem('pendingEmailVerified');
        localStorage.removeItem('pendingRegEmailOtpExpiresIn');
      }

      // Store in localStorage for steps 2, 3, 4 (Account is NOT created yet until final submit)
      localStorage.setItem('pendingAuthEmail', nextEmail);
      localStorage.setItem('pendingAuthMobile', nextMobile);
      localStorage.setItem('pendingAuthName', accountType === 'individual' ? fullName.trim() : companyName.trim());
      localStorage.setItem('pendingAccountType', accountType);
      localStorage.setItem('pendingPassword', password);
      localStorage.setItem('pendingAddress', address.trim());
      localStorage.setItem('pendingTermsAccepted', 'true');

      if (accountType === 'individual') {
        if (individualCompanyName.trim()) {
          localStorage.setItem('pendingIndividualCompany', individualCompanyName.trim());
          localStorage.setItem('pendingCompanyName', individualCompanyName.trim());
        }
        if (gender.trim()) localStorage.setItem('pendingGender', gender.trim());
      } else {
        localStorage.setItem('pendingCompanyName', companyName.trim());
        if (industry.trim()) localStorage.setItem('pendingIndustry', industry.trim());
        localStorage.setItem('pendingCin', cin.trim());
        if (incorporationDate.trim()) localStorage.setItem('pendingIncorporationDate', incorporationDate.trim());
        if (contactPersonName.trim()) localStorage.setItem('pendingContactPersonName', contactPersonName.trim());
      }

      // Trigger initial OTP send only for unverified/changed mobile or email
      if (!isMobileAlreadyVerified || !isEmailAlreadyVerified) {
        try {
          const smsPromise = !isMobileAlreadyVerified
            ? fetch(`${API_BASE_URL}/auth/web/otp/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  target: nextMobile,
                  channel: 'SMS',
                  purpose: 'REGISTRATION'
                })
              })
            : Promise.resolve(null);

          const emailPromise = !isEmailAlreadyVerified
            ? fetch(`${API_BASE_URL}/auth/web/otp/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  target: nextEmail,
                  channel: 'EMAIL',
                  purpose: 'REGISTRATION'
                })
              })
            : Promise.resolve(null);

          const [smsRes, emailRes] = await Promise.allSettled([smsPromise, emailPromise]);

          if (!isMobileAlreadyVerified) {
            let smsExpires = 60;
            if (smsRes.status === 'fulfilled' && smsRes.value) {
              const smsBody = await smsRes.value.json().catch(() => ({}));
              smsExpires = Number(smsBody?.data?.expiresInSeconds) || 60;
            }
            localStorage.setItem('pendingRegMobileOtpExpiresIn', String(smsExpires));
          }
          if (!isEmailAlreadyVerified) {
            let emailExpires = 60;
            if (emailRes.status === 'fulfilled' && emailRes.value) {
              const emailBody = await emailRes.value.json().catch(() => ({}));
              emailExpires = Number(emailBody?.data?.expiresInSeconds) || 60;
            }
            localStorage.setItem('pendingRegEmailOtpExpiresIn', String(emailExpires));
          }
        } catch (otpErr) {
          console.warn('Initial registration OTP dispatch note:', otpErr);
          if (!isMobileAlreadyVerified) localStorage.setItem('pendingRegMobileOtpExpiresIn', '60');
          if (!isEmailAlreadyVerified) localStorage.setItem('pendingRegEmailOtpExpiresIn', '60');
        }
      }

      navigate('/register-step2');
    } catch (err: any) {
      setIsContinuing(false);
      setApiError(err.message || 'Failed to proceed to verification. Please try again.');
    }
  };

  return (
    <motion.div
      className="register-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* LEFT PANEL */}
      <div className="register-left">
        <div className="register-header">
          <img src={logoFull} alt="Atirath Group" className="register-main-logo" />
          <div className="header-divider-dark"></div>
          <div className="header-tagline-dark">Invest. Grow. Together.</div>
        </div>

        <div className="register-left-content">
          <h1 className="register-headline">
            Create Your<br />
            <span className="headline-highlight">Account</span>
          </h1>
          <p className="register-subtext">
            Join Atirath Group and unlock<br />
            opportunities across our group companies.
          </p>

          <div className="register-features">
            <div className="reg-feature-item">
              <div className="reg-feature-icon">
                <BarChart3 size={20} color="var(--accent-blue)" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title">Access Investment Opportunities</div>
                <div className="reg-feature-desc">Be part of a growing ecosystem</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon">
                <ShieldCheck size={20} color="var(--accent-blue)" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title">Secure & Compliant</div>
                <div className="reg-feature-desc">Your data and investments are safe</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon">
                <Users size={20} color="var(--accent-blue)" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title">One Account, Many Possibilities</div>
                <div className="reg-feature-desc">Access across all group companies</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon">
                <Leaf size={20} color="var(--accent-blue)" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title">Build a Better Tomorrow</div>
                <div className="reg-feature-desc">Invest. Grow. Together.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="register-left-footer">
          <div className="reg-footer-line"></div>
          <div className="reg-footer-stack">
            PEOPLE &nbsp;|&nbsp; BUSINESS &nbsp;|&nbsp; SUSTAINABILITY
          </div>
          <div className="reg-footer-copy">
            &copy; 2026 Atirath Group. All rights reserved.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="register-right">
        <div className="right-header">
          <span className="already-acc">Already have an account?</span>
          <button onClick={() => navigate('/login')} className="btn-link">Sign In</button>
        </div>

        <div className="register-card">
          <h2>Create Your Account</h2>
          <p className="register-subtitle">Fill in your details to get started</p>

          {/* Stepper */}
          <div className="stepper-container">
            <div className="step active">
              <div className="step-circle">1</div>
              <div className="step-label">Basic Details</div>
            </div>
            <div className="step-line"></div>
            <div className="step">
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

          {/* Account Type Selector */}
          <div className="account-type-container">
            <div
              className={`account-type-box ${accountType === 'individual' ? 'active' : ''}`}
              onClick={() => handleAccountTypeSwitch('individual')}
              style={{ cursor: 'pointer' }}
            >
              <div className="acc-radio">
                {accountType === 'individual' ? (
                  <CheckCircle2 size={20} fill="var(--accent-blue)" color="white" />
                ) : (
                  <Circle size={20} color="#cbd5e1" />
                )}
              </div>
              <div className={`acc-icon-container ${accountType !== 'individual' ? 'grey-bg' : ''}`}>
                <User size={24} color={accountType === 'individual' ? 'var(--accent-blue)' : '#64748b'} />
              </div>
              <div className="acc-text">
                <div className="acc-title">Individual</div>
                <div className="acc-desc">Shareholder / Investor</div>
              </div>
            </div>

            <div
              className={`account-type-box ${accountType === 'corporate' ? 'active' : ''}`}
              onClick={() => handleAccountTypeSwitch('corporate')}
              style={{ cursor: 'pointer' }}
            >
              <div className="acc-radio">
                {accountType === 'corporate' ? (
                  <CheckCircle2 size={20} fill="var(--accent-blue)" color="white" />
                ) : (
                  <Circle size={20} color="#cbd5e1" />
                )}
              </div>
              <div className={`acc-icon-container ${accountType !== 'corporate' ? 'grey-bg' : ''}`}>
                <Building2 size={24} color={accountType === 'corporate' ? 'var(--accent-blue)' : '#64748b'} />
              </div>
              <div className="acc-text">
                <div className="acc-title">Corporate</div>
                <div className="acc-desc">Company / Institution</div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form
            autoComplete="off"
            onSubmit={(e) => { e.preventDefault(); handleContinue(); }}
            noValidate
          >
            {/* Form Grid */}
            <div className="form-grid">
              {accountType === 'individual' ? (
                <>
                  {/* Full Name */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Full Name <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.fullName ? 'has-error' : ''}`}>
                      <User className="input-icon" size={18} />
                      <input
                        type="text"
                        name="reg_user_fullname"
                        autoComplete="off"
                        className="reg-input-field"
                        placeholder="Enter your full name"
                        value={fullName}
                        maxLength={60}
                        onChange={(e) => handleFullNameChange(e.target.value)}
                      />
                    </div>
                    {errors.fullName && <span className="reg-error-text">{errors.fullName}</span>}
                  </div>

                  {/* Company Name */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Company Name <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.individualCompanyName ? 'has-error' : ''}`}>
                      <Building2 className="input-icon" size={18} />
                      <input
                        type="text"
                        name="reg_user_individual_company"
                        autoComplete="off"
                        className="reg-input-field"
                        placeholder="Enter your company name"
                        value={individualCompanyName}
                        onChange={(e) => handleIndividualCompanyChange(e.target.value)}
                      />
                    </div>
                    {errors.individualCompanyName && <span className="reg-error-text">{errors.individualCompanyName}</span>}
                  </div>

                  {/* Gender */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Gender <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.gender ? 'has-error' : ''}`}>
                      <Users className="input-icon" size={18} />
                      <select
                        name="reg_user_gender"
                        className="reg-input-field"
                        value={gender}
                        onChange={(e) => handleGenderChange(e.target.value)}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {errors.gender && <span className="reg-error-text">{errors.gender}</span>}
                  </div>
                </>
              ) : (
                <>
                  {/* Company Name */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Company Name <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.companyName ? 'has-error' : ''}`}>
                      <Building2 className="input-icon" size={18} />
                      <input
                        type="text"
                        name="reg_user_company"
                        autoComplete="off"
                        className="reg-input-field"
                        placeholder="Enter company name"
                        value={companyName}
                        onChange={(e) => handleCompanyNameChange(e.target.value)}
                      />
                    </div>
                    {errors.companyName && <span className="reg-error-text">{errors.companyName}</span>}
                  </div>

                  {/* Industry */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Industry</label>
                    <div className={`input-wrapper ${errors.industry ? 'has-error' : ''}`}>
                      <BarChart3 className="input-icon" size={18} />
                      <input
                        type="text"
                        name="reg_user_industry"
                        autoComplete="off"
                        className="reg-input-field"
                        placeholder="Enter industry"
                        value={industry}
                        onChange={(e) => handleIndustryChange(e.target.value)}
                      />
                    </div>
                    {errors.industry && <span className="reg-error-text">{errors.industry}</span>}
                  </div>

                  {/* Registration Number / CIN */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Registration Number / CIN <span className="text-red">*</span></label>
                    <div className={`input-wrapper ${errors.cin ? 'has-error' : ''}`}>
                      <ShieldCheck className="input-icon" size={18} />
                      <input
                        type="text"
                        name="reg_user_cin"
                        autoComplete="off"
                        className="reg-input-field"
                        placeholder="Enter 21-character CIN"
                        value={cin}
                        maxLength={21}
                        onChange={(e) => handleCinChange(e.target.value)}
                      />
                    </div>
                    {errors.cin && <span className="reg-error-text">{errors.cin}</span>}
                  </div>

                  {/* Incorporation Date */}
                  <div className="reg-input-group">
                    <label className="reg-input-label">Incorporation Date</label>
                    <div className={`input-wrapper ${errors.incorporationDate ? 'has-error' : ''}`}>
                      <Calendar className="input-icon" size={18} />
                      <input
                        type="date"
                        name="reg_user_inc_date"
                        autoComplete="off"
                        className="reg-input-field"
                        max={new Date().toISOString().split('T')[0]}
                        value={incorporationDate}
                        onChange={(e) => handleIncorporationDateChange(e.target.value)}
                      />
                    </div>
                    {errors.incorporationDate && <span className="reg-error-text">{errors.incorporationDate}</span>}
                  </div>
                </>
              )}

              {/* Email */}
              <div className="reg-input-group">
                <label className="reg-input-label">Email Address <span className="text-red">*</span></label>
                <div className={`input-wrapper ${errors.email ? 'has-error' : ''}`}>
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    name="reg_user_email"
                    autoComplete="off"
                    className="reg-input-field"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                  />
                </div>
                {errors.email && <span className="reg-error-text">{errors.email}</span>}
              </div>

              {/* Mobile Number */}
              <div className="reg-input-group">
                <label className="reg-input-label">Mobile Number <span className="text-red">*</span></label>
                <div className={`input-wrapper phone-wrapper ${errors.mobile ? 'has-error' : ''}`}>
                  <Phone className="input-icon" size={18} />
                  <div className="country-code">
                    <div className="flag-placeholder"></div>
                    <span>+91</span>
                    <ChevronDown size={14} color="#64748b" />
                  </div>
                  <div className="vertical-sep"></div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    name="reg_user_phone"
                    autoComplete="off"
                    className="reg-input-field phone-input"
                    placeholder="Enter 10-digit mobile number"
                    value={mobile}
                    maxLength={10}
                    onChange={(e) => handleMobileChange(e.target.value)}
                  />
                </div>
                {errors.mobile && <span className="reg-error-text">{errors.mobile}</span>}
              </div>

              {/* Address */}
              <div className="reg-input-group full-width">
                <label className="reg-input-label">Address <span className="text-red">*</span></label>
                <div className={`input-wrapper ${errors.address ? 'has-error' : ''}`}>
                  <MapPin className="input-icon" size={18} />
                  <input
                    type="text"
                    name="reg_user_address"
                    autoComplete="off"
                    className="reg-input-field"
                    placeholder="Enter your full address"
                    value={address}
                    maxLength={250}
                    onChange={(e) => handleAddressChange(e.target.value)}
                  />
                </div>
                {errors.address && <span className="reg-error-text">{errors.address}</span>}
              </div>

              {/* Password */}
              <div className="reg-input-group">
                <label className="reg-input-label">Create Password <span className="text-red">*</span></label>
                <div className={`input-wrapper ${errors.password ? 'has-error' : ''}`}>
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="reg_user_new_password"
                    autoComplete="new-password"
                    className="reg-input-field"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                  />
                  <button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)}>
                    <EyeOff size={18} />
                  </button>
                </div>
                {errors.password && <span className="reg-error-text">{errors.password}</span>}
              </div>

              {/* Confirm Password */}
              <div className="reg-input-group">
                <label className="reg-input-label">Confirm Password <span className="text-red">*</span></label>
                <div className={`input-wrapper ${errors.confirmPassword ? 'has-error' : ''}`}>
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="reg_user_confirm_password"
                    autoComplete="new-password"
                    className="reg-input-field"
                    placeholder="Retype your password"
                    value={confirmPassword}
                    onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                  />
                  <button type="button" className="input-action" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    <EyeOff size={18} />
                  </button>
                </div>
                {errors.confirmPassword && <span className="reg-error-text">{errors.confirmPassword}</span>}
              </div>
            </div>

            <div className="terms-checkbox">
              <label className="custom-check-label">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => handleTermsChange(e.target.checked)}
                />
                <div className="check-text">
                  I agree to the <a href="#">Terms & Conditions</a> and <a href="#">Privacy Policy</a>
                </div>
              </label>
              {errors.terms && <span className="reg-error-text">{errors.terms}</span>}
            </div>

            {apiError && (
              <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.2rem', textAlign: 'center' }}>
                {apiError}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary reg-btn"
              disabled={isContinuing}
              aria-busy={isContinuing}
            >
              {isContinuing ? (
                <>
                  <RefreshCw size={18} className="reg-spin" /> Processing...
                </>
              ) : (
                <>
                  Continue <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
