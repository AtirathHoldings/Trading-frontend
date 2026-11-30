import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Mail, Phone, Building2, Briefcase, Globe,
  Check, Clock, FileText, User, Settings, Hourglass, File, PieChart
} from 'lucide-react';
import '../../style/externalstyle/requeststatus.css';

const RequestStatus: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="rs-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      
      <div className="rs-content">

        <div className="rs-header-area">
          <div className="rs-title-area">
            <h1>Request Status</h1>
            <p className="rs-subtitle">Track the current status and verification progress of the access request.</p>
          </div>
          <div className="rs-actions">
            <button className="rs-btn rs-btn-outline-blue" onClick={() => navigate('/applicant-profile')}>
              <User size={16} /> View Applicant Profile
            </button>
            <button className="rs-btn rs-btn-outline-blue">...</button>
          </div>
        </div>

        {/* Top Summary Card */}
        <div className="rs-summary-card">
          <div className="rs-summary-left">
            <div className="rs-avatar">RS</div>
            <div className="rs-user-details">
              <h2>Rohit Sharma <span className="rs-status-badge under-review">Under Review</span></h2>
              <div className="rs-contact-info">
                <span><Mail size={12} /> rohit.sharma@example.com</span>
                <span><Phone size={12} /> +91 98765 43210</span>
              </div>
              <div className="rs-work-info">
                <span><div className="rs-icon-box"><Building2 size={12} color="#fff" /></div> GreenTech Solutions Pvt Ltd</span>
                <span><div className="rs-icon-box"><Briefcase size={12} color="#fff" /></div> Director</span>
                <span><div className="rs-icon-box"><Globe size={12} color="#fff" /></div> Renewable Energy</span>
              </div>
            </div>
          </div>
          
          <div className="rs-summary-divider"></div>
          
          <div className="rs-summary-right">
            <div className="rs-meta-row">
              <div className="rs-meta-item">
                <label>Request ID</label>
                <strong>REQ-2026-00045</strong>
              </div>
              <div className="rs-meta-item">
                <label>Submitted On</label>
                <strong>15 Sep 2026, 10:24 AM</strong>
              </div>
              <div className="rs-meta-item">
                <label>Last Updated</label>
                <strong>16 Sep 2026, 09:30 AM</strong>
              </div>
            </div>
            <div className="rs-meta-row" style={{ marginTop: '12px' }}>
              <div className="rs-meta-item" style={{ gridColumn: 'span 2' }}>
                <label>Requested Access</label>
                <div className="rs-tags">
                  <span className="rs-tag outline-teal">View Company Info</span>
                  <span className="rs-tag outline-green">Buy Shares</span>
                  <span className="rs-tag outline-green">Sell Shares</span>
                  <span className="rs-tag outline-blue">+1</span>
                </div>
              </div>
              <div className="rs-meta-item">
                <label>Source</label>
                <div className="rs-tags"><span className="rs-tag purple">Web Application</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Grid */}
        <div className="rs-grid-main">
          {/* Status Timeline */}
          <div className="rs-card">
            <h3 className="rs-card-header">Status Timeline</h3>
            <div className="rs-timeline">
              
              <div className="rs-tl-item">
                <div className="rs-tl-icon green"><Check size={16} strokeWidth={3} /></div>
                <div className="rs-tl-line green"></div>
                <div className="rs-tl-content">
                  <div className="rs-tl-header">
                    <div className="rs-tl-title-area">
                      <strong>Request Submitted</strong>
                      <p>Applicant submitted the access request.</p>
                    </div>
                    <div className="rs-tl-meta">
                      <span>15 Sep 2026, 10:24 AM</span>
                      <span>Rohit Sharma</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rs-tl-item">
                <div className="rs-tl-icon green"><Check size={16} strokeWidth={3} /></div>
                <div className="rs-tl-line"></div>
                <div className="rs-tl-content">
                  <div className="rs-tl-header">
                    <div className="rs-tl-title-area">
                      <strong className="text-blue">Under Review</strong>
                      <p>Application is under initial review.</p>
                    </div>
                    <div className="rs-tl-meta">
                      <span>16 Sep 2026, 09:30 AM</span>
                      <span>Anitha Verma<br/>(Compliance)</span>
                      <button className="rs-tl-btn">View Details</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rs-tl-item">
                <div className="rs-tl-icon blue">3</div>
                <div className="rs-tl-line"></div>
                <div className="rs-tl-content">
                  <div className="rs-tl-header">
                    <div className="rs-tl-title-area">
                      <strong>KYC Pending</strong>
                      <p>Waiting for KYC document verification.</p>
                    </div>
                    <div className="rs-tl-meta">
                      <span>-</span>
                      <span>-</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rs-tl-item">
                <div className="rs-tl-icon gray">4</div>
                <div className="rs-tl-line"></div>
                <div className="rs-tl-content">
                  <div className="rs-tl-header">
                    <div className="rs-tl-title-area">
                      <strong>Verification</strong>
                      <p>Final verification and compliance checks.</p>
                    </div>
                    <div className="rs-tl-meta">
                      <span>-</span>
                      <span>-</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rs-tl-item">
                <div className="rs-tl-icon gray">5</div>
                <div className="rs-tl-content">
                  <div className="rs-tl-header">
                    <div className="rs-tl-title-area">
                      <strong>Approved / Rejected</strong>
                      <p>Access will be granted after approval.</p>
                    </div>
                    <div className="rs-tl-meta">
                      <span>-</span>
                      <span>-</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Current Status */}
          <div className="rs-card">
            <h3 className="rs-card-header">Current Status</h3>
            
            <div className="rs-status-box">
              <div className="rs-status-icon-large">
                <Clock size={24} />
              </div>
              <div className="rs-status-info">
                <h3>Under Review</h3>
                <p>Application is under initial review.</p>
              </div>
            </div>

            <div className="rs-next-step">
              <div className="rs-ns-icon-wrapper">
                <Hourglass size={16} color="#475569" />
              </div>
              <div className="rs-next-step-content">
                <h4>Next Step</h4>
                <strong>KYC Verification</strong>
                <p>Please upload and verify all required KYC documents.</p>
              </div>
            </div>

            <div className="rs-details-grid">
              <div className="rs-detail-row">
                <label>Submitted On</label>
                <span>15 Sep 2026, 10:24 AM</span>
              </div>
              <div className="rs-detail-row">
                <label>Last Updated</label>
                <span>16 Sep 2026, 09:30 AM</span>
              </div>
              <div className="rs-detail-row">
                <label>Expected Review Timeline</label>
                <span>2 - 5 Working Days</span>
              </div>
              <div className="rs-detail-row">
                <label>Requested Access</label>
                <div className="rs-tags">
                  <span className="rs-tag outline-teal">View Company Info</span>
                  <span className="rs-tag outline-green">Buy Shares</span>
                  <span className="rs-tag outline-green">Sell Shares</span>
                  <span className="rs-tag outline-blue">Negotiation</span>
                  <span className="rs-tag outline-blue">+1</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="rs-grid-bottom">
          
          {/* Verification Progress */}
          <div className="rs-card">
            <h3 className="rs-card-header">Verification Progress</h3>
            <div className="rs-vp-list">
              
              <div className="rs-vp-item">
                <div className="rs-vp-icon green"><Check size={14} strokeWidth={3} /></div>
                <div className="rs-vp-line"></div>
                <div className="rs-vp-content">
                  <div className="rs-vp-text">
                    <strong>Applicant Information</strong>
                    <p>Basic details submitted</p>
                  </div>
                  <span className="rs-badge green">Completed</span>
                </div>
              </div>

              <div className="rs-vp-item">
                <div className="rs-vp-icon blue"><PieChart size={14} /></div>
                <div className="rs-vp-line"></div>
                <div className="rs-vp-content">
                  <div className="rs-vp-text">
                    <strong>KYC Verification</strong>
                    <p>Identity documents pending verification</p>
                  </div>
                  <span className="rs-badge blue">In Progress</span>
                </div>
              </div>

              <div className="rs-vp-item">
                <div className="rs-vp-icon gray"><PieChart size={14} /></div>
                <div className="rs-vp-line"></div>
                <div className="rs-vp-content">
                  <div className="rs-vp-text">
                    <strong>Organization Verification</strong>
                    <p>Company details under review</p>
                  </div>
                  <span className="rs-badge yellow">Pending</span>
                </div>
              </div>

              <div className="rs-vp-item">
                <div className="rs-vp-icon gray"><PieChart size={14} /></div>
                <div className="rs-vp-line"></div>
                <div className="rs-vp-content">
                  <div className="rs-vp-text">
                    <strong>Compliance Review</strong>
                    <p>Final compliance checks</p>
                  </div>
                  <span className="rs-badge yellow">Pending</span>
                </div>
              </div>

              <div className="rs-vp-item">
                <div className="rs-vp-icon gray"><PieChart size={14} /></div>
                <div className="rs-vp-content">
                  <div className="rs-vp-text">
                    <strong>Approval</strong>
                    <p>Access decision pending</p>
                  </div>
                  <span className="rs-badge yellow">Pending</span>
                </div>
              </div>

            </div>
          </div>

          {/* Required Documents */}
          <div className="rs-card">
            <h3 className="rs-card-header">Required Documents</h3>
            <div className="rs-doc-list">
              
              <div className="rs-doc-item">
                <div className="rs-doc-icon-box blue"><FileText size={14} color="#fff" /></div>
                <span className="rs-doc-name">PAN Card</span>
                <span className="rs-doc-status green">Uploaded</span>
                <button className="rs-doc-btn">View</button>
              </div>

              <div className="rs-doc-item">
                <div className="rs-doc-icon-box green"><FileText size={14} color="#fff" /></div>
                <span className="rs-doc-name">Aadhaar Card</span>
                <span className="rs-doc-status green">Uploaded</span>
                <button className="rs-doc-btn">View</button>
              </div>

              <div className="rs-doc-item">
                <div className="rs-doc-icon-box blue"><File size={14} color="#fff" /></div>
                <span className="rs-doc-name">Address Proof</span>
                <span className="rs-doc-status yellow">Under Review</span>
                <button className="rs-doc-btn">View</button>
              </div>

              <div className="rs-doc-item">
                <div className="rs-doc-icon-box yellow"><File size={14} color="#fff" /></div>
                <span className="rs-doc-name">Organization Documents</span>
                <span className="rs-doc-status yellow">Under Review</span>
                <button className="rs-doc-btn">View</button>
              </div>

              <div className="rs-doc-item">
                <div className="rs-doc-icon-box blue"><File size={14} color="#fff" /></div>
                <span className="rs-doc-name">Additional Documents</span>
                <span className="rs-doc-status gray">Not Uploaded</span>
                <button className="rs-doc-btn primary">Upload</button>
              </div>

            </div>
          </div>

          {/* Recent Activities */}
          <div className="rs-card">
            <h3 className="rs-card-header">Recent Activities</h3>
            <div className="rs-activity-list">
              
              <div className="rs-activity-item">
                <div className="rs-act-avatar purple">AV</div>
                <div className="rs-act-content">
                  <div className="rs-act-header">
                    <strong>Anitha Verma <span>(Compliance)</span></strong>
                    <span>16 Sep 2026, 09:30 AM</span>
                  </div>
                  <p>Application moved to KYC verification. Documents are under review.</p>
                </div>
              </div>

              <div className="rs-activity-item">
                <div className="rs-act-avatar purple">SK</div>
                <div className="rs-act-content">
                  <div className="rs-act-header">
                    <strong>Suresh Kumar <span>(Operations)</span></strong>
                    <span>15 Sep 2026, 02:15 PM</span>
                  </div>
                  <p>Initial review completed. KYC documents required.</p>
                </div>
              </div>

              <div className="rs-activity-item">
                <div className="rs-act-avatar gray"><Settings size={14} /></div>
                <div className="rs-act-content">
                  <div className="rs-act-header">
                    <strong>System</strong>
                    <span>15 Sep 2026, 10:24 AM</span>
                  </div>
                  <p>Request submitted successfully.</p>
                </div>
              </div>

              <div className="rs-activity-item">
                <div className="rs-act-avatar blue">RS</div>
                <div className="rs-act-content">
                  <div className="rs-act-header">
                    <strong>Rohit Sharma</strong>
                    <span>15 Sep 2026, 10:24 AM</span>
                  </div>
                  <p>External access request submitted.</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RequestStatus;
