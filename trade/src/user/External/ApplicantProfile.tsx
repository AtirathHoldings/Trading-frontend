import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Mail, Phone, Building2, Briefcase, Globe, Send, Info, MoreHorizontal,
  Shield, Lock, FileText, UserCheck, Clock, Edit3, ExternalLink,
  CheckCircle2, XCircle, Plus, File, Circle, ChevronDown
} from 'lucide-react';
import '../../style/externalstyle/applicantprofile.css';

const ApplicantProfile: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');

  const tabs = [
    { id: 'Overview', icon: <Shield size={16} /> },
    { id: 'Requested Access', icon: <Lock size={16} /> },
    { id: 'Documents', icon: <FileText size={16} /> },
    { id: 'KYC Details', icon: <UserCheck size={16} /> },
    { id: 'Request History', icon: <Clock size={16} /> }
  ];

  return (
    <div className="ap-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      
      <div className="ap-content">


        <div className="ap-header">
          <div className="ap-title-area">
            <h1>Applicant Profile</h1>
            <span className="ap-status-badge under-review">Under Review</span>
          </div>
          <div className="ap-actions">
            <button className="ap-btn ap-btn-outline ap-btn-blue">
              <Mail size={14} color="#1A56DB" /> Send Message
            </button>
            <button type="button" className="ap-btn ap-btn-outline ap-btn-blue" onClick={(e) => { e.preventDefault(); navigate('/request-status'); }}>
              <div className="ap-info-icon-wrapper"><Info size={14} color="#fff" fill="#1A56DB" /></div> Request More Information
            </button>
            <div className="ap-btn-group">
              <button className="ap-btn ap-btn-outline ap-btn-blue ap-btn-icon-left">
                <MoreHorizontal size={16} />
              </button>
              <button className="ap-btn ap-btn-outline ap-btn-blue ap-btn-icon-right">
                <ChevronDown size={16} />
              </button>
            </div>
          </div>
        </div>
        <p className="ap-subtitle">View complete information, documents and request history of the applicant.</p>

        {/* Profile Summary Card */}
        <div className="ap-summary-card">
          <div className="ap-summary-left">
            <div className="ap-avatar">RS</div>
            <div className="ap-user-details">
              <h2>Rohit Sharma</h2>
              <div className="ap-contact-info">
                <span><Mail size={12} color="#64748B" /> rohit.sharma@example.com</span>
                <span><Phone size={12} color="#64748B" /> +91 98765 43210</span>
              </div>
              <div className="ap-work-info">
                <span>
                  <div className="ap-icon-box"><Building2 size={10} color="#fff" /></div>
                  GreenTech Solutions Pvt Ltd
                </span>
                <span>
                  <div className="ap-icon-box"><Briefcase size={10} color="#fff" /></div>
                  Director
                </span>
                <span>
                  <div className="ap-icon-box"><Globe size={10} color="#fff" /></div>
                  Renewable Energy
                </span>
              </div>
            </div>
          </div>
          
          <div className="ap-summary-divider"></div>
          
          <div className="ap-summary-right">
            <div className="ap-meta-group">
              <div className="ap-meta-item">
                <label>Request ID</label>
                <strong>REQ-2026-00045</strong>
              </div>
              <div className="ap-meta-item">
                <label>Submitted On</label>
                <strong>15 Sep 2026, 10:24 AM</strong>
              </div>
              <div className="ap-meta-item">
                <label>Last Updated</label>
                <strong>16 Sep 2026, 09:30 AM</strong>
              </div>
            </div>
            <div className="ap-meta-group">
              <div className="ap-meta-item">
                <label>Requested Access</label>
                <div className="ap-tags">
                  <span className="ap-tag outline-blue">View Company Info</span>
                  <span className="ap-tag outline-green">Buy Shares</span>
                  <span className="ap-tag outline-green">Sell Shares</span>
                  <span className="ap-tag outline-blue">+1</span>
                </div>
              </div>
              <div className="ap-meta-item">
                <label>Source</label>
                <span className="ap-tag purple">Web Application</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="ap-tabs-wrapper">
          <div className="ap-tabs">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`ap-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.id}
              </div>
            ))}
          </div>
          <div className="ap-tabs-border"></div>
        </div>

        {/* Main Grid */}
        <div className="ap-grid">
          {/* Column 1 */}
          <div className="ap-col">
            <div className="ap-card">
              <div className="ap-card-header">
                <h3>Personal Information</h3>
                <button className="ap-btn-edit"><Edit3 size={12} /> Edit</button>
              </div>
              <div className="ap-details-list">
                <div className="ap-detail-row">
                  <label>Full Name</label>
                  <span>Rohit Sharma</span>
                </div>
                <div className="ap-detail-row">
                  <label>Date of Birth</label>
                  <span>12 Mar 1995</span>
                </div>
                <div className="ap-detail-row">
                  <label>Email</label>
                  <span>rohit.sharma@example.com</span>
                </div>
                <div className="ap-detail-row">
                  <label>Mobile</label>
                  <span>+91 98765 43210</span>
                </div>
                <div className="ap-detail-row">
                  <label>PAN Number</label>
                  <span>ABCDE1234F</span>
                </div>
                <div className="ap-detail-row">
                  <label>Aadhaar Number</label>
                  <span>1234 5678 9012</span>
                </div>
                <div className="ap-detail-row">
                  <label>Address</label>
                  <span>Plot No. 45, Tech Park, Madhapur<br/>Hyderabad, Telangana - 500081<br/>India</span>
                </div>
              </div>
            </div>

            <div className="ap-card ap-card-no-pad">
              <div className="ap-section-header">
                <h3>Additional Information</h3>
              </div>
              <div className="ap-card-content">
                <div className="ap-details-list">
                  <div className="ap-detail-row">
                    <label>Nationality</label>
                    <span>Indian</span>
                  </div>
                  <div className="ap-detail-row">
                    <label>Occupation</label>
                    <span>Business Professional</span>
                  </div>
                  <div className="ap-detail-row">
                    <label>Experience</label>
                    <span>8+ Years</span>
                  </div>
                  <div className="ap-detail-row">
                    <label>LinkedIn Profile</label>
                    <div className="ap-detail-value">
                      <a href="#" className="ap-link">
                        <span>https://linkedin.com/in/rohitsharma</span> <ExternalLink size={12} style={{ flexShrink: 0 }} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="ap-section-header">
                <h3>Purpose of Request</h3>
              </div>
              <div className="ap-card-content">
                <p className="ap-text-block">
                  To invest in ATIRATH Group renewable energy companies for strategic partnership and long-term collaboration.
                </p>
              </div>
            </div>
          </div>

          {/* Column 2 */}
          <div className="ap-col">
            <div className="ap-card">
              <div className="ap-card-header">
                <h3>Organization Information</h3>
              </div>
              
              <div className="ap-org-logo">
                <div className="ap-company-icon">
                  <Building2 size={24} color="#16A34A" />
                </div>
                <div className="ap-company-title">
                  <strong>GreenTech Solutions</strong>
                  <span className="ap-org-sub">Renewable Energy for a Better Tomorrow</span>
                </div>
              </div>

              <div className="ap-details-list mt-16">
                <div className="ap-detail-row">
                  <label>Organization Name</label>
                  <span>GreenTech Solutions Pvt Ltd</span>
                </div>
                <div className="ap-detail-row">
                  <label>Industry</label>
                  <span>Renewable Energy</span>
                </div>
                <div className="ap-detail-row">
                  <label>Company Type</label>
                  <span>Private Limited</span>
                </div>
                <div className="ap-detail-row">
                  <label>Designation</label>
                  <span>Director</span>
                </div>
                <div className="ap-detail-row">
                  <label>Company PAN</label>
                  <span>AABCG1234H</span>
                </div>
                <div className="ap-detail-row">
                  <label>Registration Number</label>
                  <span>U40100TG2020PTC123456</span>
                </div>
                <div className="ap-detail-row">
                  <label>Company Address</label>
                  <span>Plot No. 45, Tech Park, Madhapur<br/>Hyderabad, Telangana - 500081</span>
                </div>
                <div className="ap-detail-row">
                  <label>Website</label>
                  <div className="ap-detail-value">
                    <a href="#" className="ap-link">
                      <span>www.greentechsolutions.com</span> <ExternalLink size={12} style={{ flexShrink: 0 }} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="ap-card ap-card-blue">
              <div className="ap-card-header">
                <h3 className="ap-flex-title"><FileText size={16} color="#1A56DB" /> Financial Profile (Self Declaration)</h3>
              </div>
              <div className="ap-details-list">
                <div className="ap-detail-row">
                  <label>Expected Investment Range</label>
                  <span>₹10,00,000 - ₹50,00,000</span>
                </div>
                <div className="ap-detail-row">
                  <label>Investment Purpose</label>
                  <span>Strategic Investment</span>
                </div>
                <div className="ap-detail-row">
                  <label>Source of Funds</label>
                  <span>Business Profits</span>
                </div>
                <div className="ap-detail-row">
                  <label>Annual Income Range</label>
                  <span>₹25,00,000 - ₹50,00,000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3 */}
          <div className="ap-col">
            <div className="ap-card">
              <div className="ap-card-header">
                <h3>Request Status</h3>
              </div>
              <div className="ap-timeline">
                <div className="ap-timeline-item completed">
                  <div className="ap-tl-icon"><CheckCircle2 size={16} color="#fff" fill="#16A34A" /></div>
                  <div className="ap-tl-content">
                    <div className="ap-tl-top">
                      <strong className="text-green">Submitted</strong>
                      <span>15 Sep 2026, 10:24 AM</span>
                    </div>
                    <p>Request submitted successfully.</p>
                  </div>
                </div>
                <div className="ap-timeline-line active"></div>
                
                <div className="ap-timeline-item active">
                  <div className="ap-tl-icon ap-bg-blue"><Clock size={12} color="#fff" /></div>
                  <div className="ap-tl-content">
                    <div className="ap-tl-top">
                      <strong className="text-blue">Under Review</strong>
                      <span>16 Sep 2026, 09:30 AM</span>
                    </div>
                    <p>Application is under initial review.</p>
                  </div>
                </div>
                <div className="ap-timeline-line"></div>
                
                <div className="ap-timeline-item pending">
                  <div className="ap-tl-icon ap-bg-gray"><Circle size={8} fill="#94A3B8" color="#94A3B8" /></div>
                  <div className="ap-tl-content">
                    <div className="ap-tl-top">
                      <strong>KYC Pending</strong>
                      <span>-</span>
                    </div>
                    <p>Waiting for KYC document verification.</p>
                  </div>
                </div>
                <div className="ap-timeline-line"></div>
                
                <div className="ap-timeline-item pending">
                  <div className="ap-tl-icon ap-bg-gray"><Circle size={8} fill="#94A3B8" color="#94A3B8" /></div>
                  <div className="ap-tl-content">
                    <div className="ap-tl-top">
                      <strong>Verification</strong>
                      <span>-</span>
                    </div>
                    <p>Final verification and compliance checks.</p>
                  </div>
                </div>
                <div className="ap-timeline-line"></div>
                
                <div className="ap-timeline-item pending">
                  <div className="ap-tl-icon ap-bg-gray"><Circle size={8} fill="#94A3B8" color="#94A3B8" /></div>
                  <div className="ap-tl-content">
                    <div className="ap-tl-top">
                      <strong>Approved / Rejected</strong>
                      <span>-</span>
                    </div>
                    <p>Access will be granted after approval.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="ap-card">
              <div className="ap-card-header">
                <h3>Quick Actions</h3>
              </div>
              <div className="ap-quick-actions">
                <button className="ap-btn-action approve" onClick={() => navigate('/approval')}><CheckCircle2 size={16} /> Approve Request</button>
                <button className="ap-btn-action reject" onClick={() => navigate('/rejected')}><XCircle size={16} /> Reject Request</button>
                <button className="ap-btn-action outline" onClick={() => navigate('/kyc-review')}><FileText size={16} color="#1A56DB" /> View KYC Details</button>
                <button className="ap-btn-action outline"><File size={16} color="#1A56DB" /> View Documents</button>
              </div>
            </div>

            <div className="ap-card">
              <div className="ap-card-header">
                <h3>Notes & Remarks</h3>
                <button className="ap-btn-add"><Plus size={12} /> Add Note</button>
              </div>
              <div className="ap-notes-list">
                <div className="ap-note">
                  <div className="ap-note-avatar purple">AV</div>
                  <div className="ap-note-content">
                    <div className="ap-note-header">
                      <strong>Anitha Verma <span>(Compliance)</span></strong>
                      <span>16 Sep 2026, 09:30 AM</span>
                      <MoreHorizontal size={14} color="#94A3B8" className="ap-note-more" />
                    </div>
                    <p>Initial verification completed. KYC documents pending.</p>
                  </div>
                </div>
                <div className="ap-note">
                  <div className="ap-note-avatar blue">SK</div>
                  <div className="ap-note-content">
                    <div className="ap-note-header">
                      <strong>Suresh Kumar <span>(Operations)</span></strong>
                      <span>15 Sep 2026, 02:15 PM</span>
                      <MoreHorizontal size={14} color="#94A3B8" className="ap-note-more" />
                    </div>
                    <p>Applicant details verified. Company is valid and active.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicantProfile;
