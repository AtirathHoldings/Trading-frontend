import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Mail, Phone, Building2, Briefcase, Globe,
  CheckCircle2, Clock, MinusCircle, CheckCircle,
  MoreVertical, Eye, ArrowLeft, Info, Check, X, Circle
} from 'lucide-react';
import '../../style/externalstyle/kycreview.css';

const KycReview: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="kr-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      
      <div className="kr-content">
        <div className="kr-header">
          <div className="kr-title-area">
            <h1>KYC Review</h1>
          </div>
        </div>
        <p className="kr-subtitle">Verify applicant identity documents and complete KYC verification.</p>

        {/* Top Summary Card */}
        <div className="kr-summary-card">
          <div className="kr-summary-left">
            <div className="kr-avatar">RS</div>
            <div className="kr-user-details">
              <div className="kr-user-title">
                <h2>Rohit Sharma</h2>
                <span className="kr-status-badge under-review">KYC Under Review</span>
              </div>
              <div className="kr-contact-info">
                <span><Mail size={12} color="#64748B" /> rohit.sharma@example.com</span>
                <span><Phone size={12} color="#64748B" /> +91 98765 43210</span>
              </div>
              <div className="kr-work-info">
                <span><div className="kr-icon-box"><Building2 size={10} color="#fff" /></div> GreenTech Solutions Pvt Ltd</span>
                <span><div className="kr-icon-box"><Briefcase size={10} color="#fff" /></div> Director</span>
                <span><div className="kr-icon-box"><Globe size={10} color="#fff" /></div> Renewable Energy</span>
              </div>
            </div>
          </div>
          
          <div className="kr-summary-divider"></div>
          
          <div className="kr-summary-right">
            <div className="kr-meta-group">
              <div className="kr-meta-item">
                <label>Request ID</label>
                <strong>REQ-2026-00045</strong>
              </div>
              <div className="kr-meta-item">
                <label>Submitted On</label>
                <strong>15 Sep 2026, 10:24 AM</strong>
              </div>
              <div className="kr-meta-item">
                <label>Last Updated</label>
                <strong>16 Sep 2026, 09:30 AM</strong>
              </div>
            </div>
            <button className="kr-btn-outline-blue" onClick={() => navigate('/applicant-profile')}>
              View Profile
            </button>
          </div>
        </div>

        {/* Stepper */}
        <div className="kr-stepper">
          <div className="kr-stepper-bg-line"></div>
          <div className="kr-stepper-active-line" style={{ width: '12.5%' }}></div>
          {[
            { id: 1, label: 'Identity Verification', active: true },
            { id: 2, label: 'Address Verification' },
            { id: 3, label: 'Document Verification' },
            { id: 4, label: 'KYC Review' },
            { id: 5, label: 'Verification Decision' }
          ].map((step) => (
            <div key={step.id} className={`kr-step ${step.active ? 'active' : ''}`}>
              <div className="kr-step-num">{step.id}</div>
              <div className="kr-step-label">{step.label}</div>
            </div>
          ))}
        </div>

        {/* Main Layout */}
        <div className="kr-grid">
          {/* Left Column */}
          <div className="kr-main-col">
            
            <h3 className="kr-section-title">Identity Documents</h3>
            
            {/* PAN Card */}
            <div className="kr-doc-card">
              <div className="kr-doc-img pan-placeholder">
                <div className="kr-doc-placeholder-text">PAN CARD</div>
              </div>
              <div className="kr-doc-details">
                <h4 className="kr-doc-title">PAN Card</h4>
                <div className="kr-doc-grid">
                  <div className="kr-doc-field"><label>PAN Number</label><span>ABCDE1234F</span></div>
                  <div className="kr-doc-field"><label>Status</label><span className="kr-status-text green"><CheckCircle size={12}/> Verified</span></div>
                  <div className="kr-doc-field"><label>Name</label><span>Rohit Sharma</span></div>
                  <div className="kr-doc-field"><label>Verified On</label><span>15 Sep 2026, 02:15 PM</span></div>
                  <div className="kr-doc-field"></div>
                  <div className="kr-doc-field"><label>Verified By</label><span>Anitha Verma (Compliance)</span></div>
                </div>
              </div>
              <div className="kr-doc-actions">
                <button className="kr-btn-view"><Eye size={14} /> View</button>
                <div className="kr-doc-status-icon green"><CheckCircle2 size={16} color="#fff" /></div>
                <button className="kr-btn-more"><MoreVertical size={16} /></button>
              </div>
            </div>

            {/* Aadhaar Card */}
            <div className="kr-doc-card">
              <div className="kr-doc-img aadhaar-placeholder">
                <div className="kr-doc-placeholder-text">AADHAAR CARD</div>
              </div>
              <div className="kr-doc-details">
                <h4 className="kr-doc-title">Aadhaar Card</h4>
                <div className="kr-doc-grid">
                  <div className="kr-doc-field"><label>Number</label><span>1234 5678 9012</span></div>
                  <div className="kr-doc-field"><label>Status</label><span className="kr-status-text yellow"><Clock size={12}/> Under Review</span></div>
                  <div className="kr-doc-field"><label>Name</label><span>Rohit Sharma</span></div>
                  <div className="kr-doc-field"><label>Submitted On</label><span>15 Sep 2026, 10:30 AM</span></div>
                  <div className="kr-doc-field" style={{ gridColumn: 'span 2' }}>
                    <label>Remarks</label>
                    <span className="kr-remark-text">Document clear. Waiting for UIDAI verification.</span>
                  </div>
                </div>
              </div>
              <div className="kr-doc-actions">
                <button className="kr-btn-view"><Eye size={14} /> View</button>
                <div className="kr-doc-status-icon yellow"><Clock size={16} color="#fff" /></div>
                <button className="kr-btn-more"><MoreVertical size={16} /></button>
              </div>
            </div>

            <h3 className="kr-section-title mt-12">Address Proof</h3>
            
            {/* Electricity Bill */}
            <div className="kr-doc-card">
              <div className="kr-doc-img bill-placeholder">
                <div className="kr-doc-placeholder-text">ELECTRICITY BILL</div>
              </div>
              <div className="kr-doc-details">
                <div className="kr-doc-grid">
                  <div className="kr-doc-field"><label>Document Type</label><span>Electricity Bill</span></div>
                  <div className="kr-doc-field"><label>Address</label><span>Plot No. 45, Tech Park, Madhapur<br/>Hyderabad, Telangana - 500081</span></div>
                  <div className="kr-doc-field"><label>Issue Date</label><span>01 Sep 2026</span></div>
                  <div className="kr-doc-field"><label>Status</label><span className="kr-status-badge-text red">Not Verified</span></div>
                  <div className="kr-doc-field" style={{ gridColumn: 'span 2' }}>
                    <label>Remarks</label>
                    <span className="kr-remark-text">Document uploaded. Verification pending.</span>
                  </div>
                </div>
              </div>
              <div className="kr-doc-actions">
                <button className="kr-btn-view"><Eye size={14} /> View</button>
                <div className="kr-doc-status-icon red"><MinusCircle size={16} color="#fff" /></div>
                <button className="kr-btn-more"><MoreVertical size={16} /></button>
              </div>
            </div>

            <h3 className="kr-section-title mt-12">Organization Documents</h3>
            
            {/* Certificate of Incorporation */}
            <div className="kr-doc-card">
              <div className="kr-doc-img org-placeholder">
                <div className="kr-doc-placeholder-text">CERTIFICATE</div>
              </div>
              <div className="kr-doc-details">
                <div className="kr-doc-grid">
                  <div className="kr-doc-field"><label>Document Type</label><span>Certificate of Incorporation</span></div>
                  <div className="kr-doc-field"><label>Company Name</label><span>GreenTech Solutions Pvt Ltd</span></div>
                  <div className="kr-doc-field"><label>Registration Number</label><span>U40100TG2020PTC123456</span></div>
                  <div className="kr-doc-field"><label>Issue Date</label><span>12 Jan 2020</span></div>
                  <div className="kr-doc-field"><label>Status</label><span className="kr-status-text green"><CheckCircle size={12}/> Verified</span></div>
                  <div className="kr-doc-field"><label>Remarks</label><span className="kr-remark-text">Valid document.</span></div>
                </div>
              </div>
              <div className="kr-doc-actions">
                <button className="kr-btn-view"><Eye size={14} /> View</button>
                <div className="kr-doc-status-icon green"><CheckCircle2 size={16} color="#fff" /></div>
                <button className="kr-btn-more"><MoreVertical size={16} /></button>
              </div>
            </div>

          </div>

          {/* Right Column */}
          <div className="kr-side-col">
            
            {/* KYC Status */}
            <div className="kr-side-card">
              <h3 className="kr-card-title">KYC Status</h3>
              <div className="kr-status-chart-area">
                <div className="kr-chart">
                  <div className="kr-donut">
                    <div className="kr-donut-inner">
                      <strong>60%</strong>
                      <span>Completed</span>
                    </div>
                  </div>
                </div>
                <div className="kr-legend">
                  <div className="kr-legend-item">
                    <span className="kr-dot green"></span> Verified <strong>2</strong>
                  </div>
                  <div className="kr-legend-item">
                    <span className="kr-dot yellow"></span> Under Review <strong>2</strong>
                  </div>
                  <div className="kr-legend-item">
                    <span className="kr-dot red"></span> Not Verified <strong>1</strong>
                  </div>
                  <div className="kr-legend-item">
                    <span className="kr-dot gray"></span> Optional <strong>0</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Notes */}
            <div className="kr-side-card">
              <h3 className="kr-card-title">Verification Notes</h3>
              <div className="kr-note-header">
                <div className="kr-avatar-small purple">AV</div>
                <div className="kr-note-meta">
                  <strong>Anitha Verma <span>(Compliance)</span></strong>
                  <span className="kr-time">16 Sep 2026, 09:30 AM</span>
                </div>
              </div>
              <p className="kr-note-text">
                PAN verified successfully. Aadhaar is under UIDAI verification. Address proof is pending.
              </p>
            </div>

            {/* Compliance Checklist */}
            <div className="kr-side-card">
              <h3 className="kr-card-title">Compliance Checklist</h3>
              <ul className="kr-checklist">
                <li>
                  <div className="kr-cl-left"><CheckCircle2 size={14} color="#16A34A" /> Identity Proof (PAN)</div>
                  <span className="kr-badge-green">Verified</span>
                </li>
                <li>
                  <div className="kr-cl-left"><CheckCircle2 size={14} color="#16A34A" /> Identity Proof (Aadhaar)</div>
                  <span className="kr-badge-yellow">Under Review</span>
                </li>
                <li>
                  <div className="kr-cl-left"><MinusCircle size={14} color="#EF4444" /> Address Proof</div>
                  <span className="kr-badge-red">Not Uploaded</span>
                </li>
                <li>
                  <div className="kr-cl-left"><Circle size={14} color="#94A3B8" /> Organization Documents</div>
                  <span className="kr-badge-gray">Not Verified</span>
                </li>
                <li>
                  <div className="kr-cl-left"><Circle size={14} color="#94A3B8" /> Additional Documents</div>
                  <span className="kr-badge-gray">Optional</span>
                </li>
              </ul>
            </div>

            {/* Verification History */}
            <div className="kr-side-card">
              <h3 className="kr-card-title">Verification History</h3>
              <div className="kr-timeline">
                
                <div className="kr-tl-item">
                  <div className="kr-tl-icon green"><CheckCircle2 size={14} color="#fff" /></div>
                  <div className="kr-tl-content">
                    <div className="kr-tl-top">
                      <strong>PAN Verified</strong>
                      <span>Anitha Verma</span>
                    </div>
                    <div className="kr-tl-time">15 Sep 2026, 02:15 PM</div>
                  </div>
                </div>
                <div className="kr-tl-line green"></div>
                
                <div className="kr-tl-item">
                  <div className="kr-tl-icon blue"><Clock size={14} color="#fff" /></div>
                  <div className="kr-tl-content">
                    <div className="kr-tl-top">
                      <strong>Aadhaar Submitted</strong>
                      <span>Rohit Sharma</span>
                    </div>
                    <div className="kr-tl-time">15 Sep 2026, 10:30 AM</div>
                  </div>
                </div>
                <div className="kr-tl-line"></div>
                
                <div className="kr-tl-item">
                  <div className="kr-tl-icon gray"><Circle size={10} color="#94A3B8" fill="#94A3B8" /></div>
                  <div className="kr-tl-content">
                    <div className="kr-tl-top">
                      <strong>Address Proof Pending</strong>
                      <span>-</span>
                    </div>
                  </div>
                </div>
                <div className="kr-tl-line"></div>
                
                <div className="kr-tl-item">
                  <div className="kr-tl-icon gray"><Circle size={10} color="#94A3B8" fill="#94A3B8" /></div>
                  <div className="kr-tl-content">
                    <div className="kr-tl-top">
                      <strong>KYC Under Review</strong>
                      <span>Anitha Verma</span>
                    </div>
                    <div className="kr-tl-time">16 Sep 2026, 09:30 AM</div>
                  </div>
                </div>
                
              </div>
            </div>

          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="kr-footer-actions">
          <button className="kr-btn-back" onClick={() => navigate('/applicant-profile')}>
            <ArrowLeft size={16} /> Back to Applicant Profile
          </button>
          <button className="kr-btn-outline-blue" onClick={() => navigate('/request-status')}><Info size={16} /> Request More Information</button>
          <button className="kr-btn-verify" onClick={() => navigate('/approval')}><Check size={16} /> Mark as Verified</button>
          <button className="kr-btn-reject" onClick={() => navigate('/rejected')}><X size={16} /> Mark as Rejected</button>
        </div>
      </div>
    </div>
  );
};

export default KycReview;
