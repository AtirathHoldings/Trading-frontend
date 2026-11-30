import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import { X, FileText, AlertCircle, Info, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../style/externalstyle/decision.css';

const Rejected: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="dec-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      
      <div className="dec-content">


        <div className="dec-header">
          <h1>Rejection</h1>
        </div>
        <p className="dec-subtitle">View the final decision for your external access request.</p>

        <div className="dec-card-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <motion.div 
            className="dec-card rejected"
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
                className="dec-status-icon rejected"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              >
                <X size={48} color="#fff" strokeWidth={3} />
              </motion.div>
            </div>

            <h2 className="dec-status-title">Request Rejected</h2>
            <p className="dec-status-desc">
              Your request to access ATIRATH Group companies has been rejected.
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
                  <span className="dec-detail-value">REQ-2026-00046</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Applicant Name</span>
                  <span className="dec-detail-value">Priya Mehta</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Organization</span>
                  <span className="dec-detail-value">Sunrise Ventures LLP</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Rejected On</span>
                  <span className="dec-detail-value">16 Sep 2026, 04:15 PM</span>
                </div>
                <div className="dec-detail-row">
                  <span className="dec-detail-label">Rejected By</span>
                  <span className="dec-detail-value">Anitha Verma (Compliance)</span>
                </div>
              </div>
            </div>

            <div className="dec-message-box red">
              <div className="dec-message-icon red">
                <AlertCircle size={18} />
              </div>
              <div className="dec-message-content">
                <h4>Reason for Rejection</h4>
                <p>The submitted KYC documents are incomplete. Please provide a valid address proof and updated organization registration certificate.</p>
              </div>
            </div>

            <div className="dec-message-box blue">
              <div className="dec-message-icon blue">
                <Info size={18} />
              </div>
              <div className="dec-message-content">
                <h4>What You Can Do</h4>
                <ul>
                  <li>Review the reason for rejection.</li>
                  <li>Update the required documents and submit a new request.</li>
                  <li>For further assistance, contact our support team.</li>
                </ul>
              </div>
            </div>

            <div className="dec-actions">
              <button className="dec-btn-outline" onClick={() => navigate('/applicant-profile')}>
                <ArrowLeft size={16} /> Back to Requests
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

export default Rejected;
