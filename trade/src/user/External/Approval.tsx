import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import { Check, FileText, BarChart2, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../style/externalstyle/decision.css';

const Approval: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="dec-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      
      <div className="dec-content">


        <div className="dec-header">
          <h1>Approval</h1>
        </div>
        <p className="dec-subtitle">View the final decision for your external access request.</p>

        <div className="dec-card-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <motion.div 
            className="dec-card approved"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            
            <div className="dec-status-icon-wrapper">
              <div className="dec-confetti-dots">
                <span className="dot dot-1"></span>
                <span className="dot dot-2"></span>
                <span className="dot dot-3"></span>
                <span className="dot dot-4"></span>
                <span className="dot dot-5"></span>
                <span className="dot dot-6"></span>
                <span className="dot dot-7"></span>
              </div>
              <motion.div 
                className="dec-status-icon approved"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              >
                <Check size={48} color="#fff" strokeWidth={3} />
              </motion.div>
            </div>

            <h2 className="dec-status-title">Request Approved</h2>
            <p className="dec-status-desc">
              Your request to access ATIRATH Group companies has been<br/>approved successfully.
            </p>

            <div className="dec-details-box">
              <div className="dec-details-header">
                <div className="dec-details-icon-blue">
                  <FileText size={14} color="#fff" strokeWidth={2.5} />
                </div>
                Request Details
              </div>
              <div className="dec-details-grid">
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Request ID</span>
                  <span className="dec-detail-value">REQ-2026-00045</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Applicant Name</span>
                  <span className="dec-detail-value">Rohit Sharma</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Organization</span>
                  <span className="dec-detail-value">GreenTech Solutions Pvt Ltd</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Approved On</span>
                  <span className="dec-detail-value">16 Sep 2026, 11:20 AM</span>
                </div>
                
                <div className="dec-divider"></div>
                
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Approved Access</span>
                  <div className="dec-tags">
                    <span className="dec-tag">View Company Information</span>
                    <span className="dec-tag">Buy Shares</span>
                    <span className="dec-tag">Sell Shares</span>
                  </div>
                </div>
                
                <div className="dec-divider"></div>
                
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Access Valid From</span>
                  <span className="dec-detail-value">16 Sep 2026</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Access Valid Till</span>
                  <span className="dec-detail-value">15 Sep 2027 (1 Year)</span>
                </div>
              </div>
            </div>

            <div className="dec-message-box green">
              <div className="dec-message-icon green">
                <Info size={18} />
              </div>
              <div className="dec-message-content">
                <h4>Welcome to ATIRATH</h4>
                <p>You can now access the internal market and trade in ATIRATH Group companies as per the approved access level.</p>
              </div>
            </div>

            <div className="dec-actions">
              <button className="dec-btn-primary" onClick={() => navigate('/dashboard')}>
                <BarChart2 size={16} /> Go to Member Dashboard
              </button>
              <button className="dec-btn-outline" onClick={() => navigate('/kyc-review')}>
                <FileText size={16} /> View Request
              </button>
            </div>
            
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Approval;
