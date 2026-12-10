import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, ArrowRight, ShieldCheck, Users, Leaf, Info, Check, Clock, FileText, BarChart3, Database
} from 'lucide-react';
import '../../style/authenticationstyle/RegisterStep4.css';
import logoFull from '../../assets/images/logo-full.png';
import { getStoredUser } from './authUtils';

export default function RegisterStep4() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const registeredName = storedUser?.name || storedUser?.companyName || localStorage.getItem('pendingAuthName') || localStorage.getItem('userName') || '';
  const submissionDateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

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
          <p className="reg2-subtext" style={{ marginBottom: '1.5rem' }}>
            Join Atirath Group and unlock<br/>
            opportunities across our group companies.
          </p>
          <div className="reg2-content-line"></div>
          
          <div className="register-features" style={{ marginTop: '2rem' }}>
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <BarChart3 size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Access Investment<br/>Opportunities</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Be part of a growing ecosystem</div>
              </div>
            </div>
            
            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <ShieldCheck size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>Secure & Compliant</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Your data and investments are safe</div>
              </div>
            </div>

            <div className="reg-feature-item">
              <div className="reg-feature-icon" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Users size={20} color="white" />
              </div>
              <div className="reg-feature-text">
                <div className="reg-feature-title" style={{ color: 'white' }}>One Account, Many Possibilities</div>
                <div className="reg-feature-desc" style={{ color: 'rgba(255,255,255,0.8)' }}>Access across all group companies</div>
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

        <div className="reg2-left-footer">
          <div className="reg2-content-line" style={{ marginTop: 0, marginBottom: '0.5rem', width: '30px' }}></div>
          <div className="reg2-footer-stack">
            PEOPLE &nbsp;|&nbsp; BUSINESS &nbsp;|&nbsp; SUSTAINABILITY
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
          {/* Stepper */}
          <div className="stepper-container" style={{ marginBottom: '2rem' }}>
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">Basic Details</div>
            </div>
            <div className="step-line active"></div>
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">Verification</div>
            </div>
            <div className="step-line active"></div>
            <div className="step completed">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label">KYC</div>
            </div>
            <div className="step-line active"></div>
            <div className="step active">
              <div className="step-circle">
                <CheckCircle2 size={18} color="white" />
              </div>
              <div className="step-label" style={{ color: 'var(--primary-blue)' }}>Complete</div>
            </div>
          </div>

          <div className="reg4-success-container">
            <motion.div 
              className="success-icon-wrapper"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            >
              {/* Confetti decoration */}
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="confetti" style={{ top: '-10px', left: '20px', backgroundColor: '#0ea5e9', transform: 'rotate(25deg)' }}></motion.div>
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="confetti" style={{ top: '10px', right: '-15px', backgroundColor: '#22c55e', transform: 'rotate(-45deg)' }}></motion.div>
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="confetti" style={{ bottom: '15px', left: '-5px', backgroundColor: '#eab308', transform: 'rotate(-30deg)' }}></motion.div>
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }} className="confetti" style={{ bottom: '-5px', right: '30px', backgroundColor: '#eab308', transform: 'rotate(45deg)' }}></motion.div>
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55 }} className="confetti" style={{ top: '30px', left: '-20px', backgroundColor: '#0ea5e9', transform: 'rotate(-60deg)' }}></motion.div>
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.65 }} className="confetti" style={{ bottom: '20px', right: '-25px', backgroundColor: '#22c55e', transform: 'rotate(60deg)' }}></motion.div>

              <div className="success-icon-inner">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
                >
                  <Check size={48} color="#16a34a" strokeWidth={3} />
                </motion.div>
              </div>
            </motion.div>
            
            <motion.h2 
              className="success-title"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              Account Created Successfully!
            </motion.h2>
            <motion.p 
              className="success-desc"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              Thank you {registeredName ? `"${registeredName}"` : ''} for joining Atirath Group.<br />
              All registration, verification, KYC, and bank details have been saved to the database successfully.
            </motion.p>

            <motion.div 
              className="kyc-review-box"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              <div className="kyc-review-header">
                <div className="kyc-review-icon">
                  <Clock size={24} />
                </div>
                <div>
                  <div className="kyc-review-title">KYC Under Review</div>
                  <div className="kyc-review-text">
                    Your KYC documents have been submitted and are currently under review by our team. This usually takes <strong>1-2 business days</strong>.
                  </div>
                  <div className="kyc-review-text" style={{ marginTop: '0.8rem' }}>
                    You will receive an email and SMS notification once your KYC is approved.
                  </div>
                </div>
              </div>

              <div className="mini-stepper">
                {/* Connecting lines */}
                <div className="mini-step-line gold" style={{ left: '40px', right: '50%' }}></div>
                <div className="mini-step-line grey" style={{ left: '50%', right: '40px' }}></div>
                
                {/* Steps */}
                <div className="mini-step completed">
                  <div className="mini-step-circle">
                    <CheckCircle2 size={24} color="#d97706" fill="white" style={{ strokeWidth: 1.5 }} />
                  </div>
                  <div className="mini-step-title">Submitted</div>
                  <div className="mini-step-date">{submissionDateStr}</div>
                </div>
                <div className="mini-step active">
                  <div className="mini-step-circle"></div>
                  <div className="mini-step-title" style={{ color: 'var(--text-blue)' }}>Under Review</div>
                  <div className="mini-step-date">In Progress</div>
                </div>
                <div className="mini-step pending">
                  <div className="mini-step-circle"></div>
                  <div className="mini-step-title" style={{ color: 'var(--grey-text)' }}>Approved</div>
                  <div className="mini-step-date">Pending</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="reg3-alert" style={{ marginBottom: '2rem', textAlign: 'left', width: '100%', alignItems: 'flex-start' }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.5 }}
            >
              <div style={{ marginTop: '0.1rem' }}>
                <Info size={18} color="var(--primary-blue)" />
              </div>
              <div className="reg3-alert-text">
                You can explore limited features of the platform while your KYC is under review.<br/>
                Full access will be enabled after KYC approval.
              </div>
            </motion.div>

            <motion.div 
              style={{ display: 'flex', gap: '1rem', width: '100%' }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.3, duration: 0.5 }}
            >
              <button className="btn-outline-primary" onClick={() => navigate('/dashboard')}>
                Go to Dashboard <ArrowRight size={18} />
              </button>
              <button className="btn-solid-blue" onClick={() => navigate('/kyc')}>
                <FileText size={18} /> View Application Status
              </button>
            </motion.div>

          </div>

        </div>
      </div>
    </motion.div>
  );
}
