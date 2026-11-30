import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  User,
  Building2,
  Lock,
  FileText,
  CheckSquare,
  Eye,
  EyeOff,
  Calendar,
  ChevronDown,
  Phone,
  HelpCircle,
  Shield,
  CheckCircle2,
  Info,
  Save,
  ArrowRight,
  ArrowLeft,
  Headphones,
} from 'lucide-react';
import '../../style/externalstyle/externalaccessrequest.css';

/* ────────── Step definitions ────────── */
const steps = [
  { id: 1, label: 'Applicant Details' },
  { id: 2, label: 'Organization Details' },
  { id: 3, label: 'Access & Purpose' },
  { id: 4, label: 'Supporting Documents' },
  { id: 5, label: 'Review & Submit' },
];

const industryOptions = [
  'Renewable Energy',
  'Information Technology',
  'Finance & Banking',
  'Healthcare',
  'Manufacturing',
  'Real Estate',
  'Agriculture',
  'Retail',
  'Other',
];

const designationOptions = [
  'Director',
  'CEO / Managing Director',
  'CFO',
  'CTO',
  'Manager',
  'Analyst',
  'Partner',
  'Other',
];

const accessOptions = [
  { id: 'view_company', label: 'View Company Information' },
  { id: 'buy_shares', label: 'Buy Shares' },
  { id: 'sell_shares', label: 'Sell Shares' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'private_placements', label: 'Participate in Private Placements' },
];

const ExternalAccessRequest: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [showAadhaar, setShowAadhaar] = useState(false);

  const [form, setForm] = useState({
    fullName: 'Rohit Sharma',
    email: 'rohit.sharma@example.com',
    mobile: '98765 43210',
    dob: '12 Mar 1995',
    pan: 'ABCDE1234F',
    aadhaar: '1234 5678 9012',
    orgName: 'GreenTech Solutions Pvt Ltd',
    industry: 'Renewable Energy',
    designation: 'Director',
    website: 'https://www.greentechsolutions.com',
    purposeText:
      'To invest in ATIRATH Group renewable energy companies for strategic partnership and long-term collaboration.',
    access: ['view_company', 'buy_shares'] as string[],
  });

  const toggleAccess = (id: string) => {
    setForm((prev) => ({
      ...prev,
      access: prev.access.includes(id)
        ? prev.access.filter((a) => a !== id)
        : [...prev.access, id],
    }));
  };

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /* ─── Step 1 ─── */
  const renderStep1 = () => (
    <div className="ear-section">
      <div className="ear-section-title">
        <User size={18} color="#1A56DB" />
        <h2>1. Applicant Details</h2>
      </div>
      <div className="ear-form-grid">
        <div className="ear-field">
          <label>Full Name <span className="req">*</span></label>
          <input id="ear-full-name" type="text" value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)} placeholder="Enter full name" />
        </div>
        <div className="ear-field">
          <label>Email Address <span className="req">*</span></label>
          <input id="ear-email" type="email" value={form.email}
            onChange={(e) => handleChange('email', e.target.value)} placeholder="Enter email address" />
        </div>
        <div className="ear-field">
          <label>Mobile Number <span className="req">*</span></label>
          <div className="ear-phone-wrapper">
            <div className="ear-country-code">
              <span className="ear-flag">🇮🇳</span>
              <span>+91</span>
              <ChevronDown size={12} />
            </div>
            <input id="ear-mobile" type="tel" value={form.mobile}
              onChange={(e) => handleChange('mobile', e.target.value)}
              placeholder="Enter mobile number" className="ear-phone-input" />
          </div>
        </div>
        <div className="ear-field">
          <label>Date of Birth <span className="req">*</span></label>
          <div className="ear-input-icon-right">
            <input id="ear-dob" type="text" value={form.dob}
              onChange={(e) => handleChange('dob', e.target.value)} placeholder="DD MMM YYYY" />
            <Calendar size={16} color="#94A3B8" className="ear-icon-right" />
          </div>
        </div>
        <div className="ear-field">
          <label>PAN Number <span className="req">*</span></label>
          <input id="ear-pan" type="text" value={form.pan}
            onChange={(e) => handleChange('pan', e.target.value)} placeholder="Enter PAN number" />
        </div>
        <div className="ear-field">
          <label>Aadhaar Number <span className="req">*</span></label>
          <div className="ear-input-icon-right">
            <input id="ear-aadhaar" type={showAadhaar ? 'text' : 'password'} value={form.aadhaar}
              onChange={(e) => handleChange('aadhaar', e.target.value)} placeholder="Enter Aadhaar number" />
            <button className="ear-icon-btn" onClick={() => setShowAadhaar(!showAadhaar)} tabIndex={-1} type="button">
              {showAadhaar ? <EyeOff size={16} color="#94A3B8" /> : <Eye size={16} color="#94A3B8" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  /* ─── Step 2 ─── */
  const renderStep2 = () => (
    <div className="ear-section">
      <div className="ear-section-title">
        <Building2 size={18} color="#1A56DB" />
        <h2>2. Organization Details</h2>
      </div>
      <div className="ear-form-grid">
        <div className="ear-field">
          <label>Organization / Company Name <span className="req">*</span></label>
          <input id="ear-org-name" type="text" value={form.orgName}
            onChange={(e) => handleChange('orgName', e.target.value)} placeholder="Enter company name" />
        </div>
        <div className="ear-field">
          <label>Industry <span className="req">*</span></label>
          <div className="ear-select-wrapper">
            <select id="ear-industry" value={form.industry}
              onChange={(e) => handleChange('industry', e.target.value)}>
              {industryOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDown size={14} className="ear-select-icon" />
          </div>
        </div>
        <div className="ear-field">
          <label>Designation <span className="req">*</span></label>
          <div className="ear-select-wrapper">
            <select id="ear-designation" value={form.designation}
              onChange={(e) => handleChange('designation', e.target.value)}>
              {designationOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDown size={14} className="ear-select-icon" />
          </div>
        </div>
        <div className="ear-field">
          <label>Company Website</label>
          <input id="ear-website" type="url" value={form.website}
            onChange={(e) => handleChange('website', e.target.value)} placeholder="https://www.example.com" />
        </div>
      </div>
    </div>
  );

  /* ─── Step 3 ─── */
  const renderStep3 = () => (
    <div className="ear-section">
      <div className="ear-section-title">
        <Lock size={18} color="#1A56DB" />
        <h2>3. Access &amp; Purpose</h2>
      </div>
      <div className="ear-form-grid">
        <div className="ear-field ear-field-full">
          <label>Purpose of Request <span className="req">*</span></label>
          <div className="ear-textarea-wrapper">
            <textarea id="ear-purpose" value={form.purposeText}
              onChange={(e) => handleChange('purposeText', e.target.value)}
              placeholder="Describe why you need access..." maxLength={500} rows={4} />
            <span className="ear-char-count">{form.purposeText.length}/500</span>
          </div>
        </div>
        <div className="ear-field ear-field-full">
          <label>Requested Access <span className="req">*</span></label>
          <div className="ear-access-grid">
            {accessOptions.map((opt) => (
              <label key={opt.id} className="ear-checkbox-label">
                <input id={`ear-access-${opt.id}`} type="checkbox"
                  checked={form.access.includes(opt.id)} onChange={() => toggleAccess(opt.id)} />
                <span className="ear-custom-checkbox">
                  {form.access.includes(opt.id) && <CheckCircle2 size={12} />}
                </span>
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  /* ─── Step 4 ─── */
  const renderStep4 = () => (
    <div className="ear-section">
      <div className="ear-section-title">
        <FileText size={18} color="#1A56DB" />
        <h2>4. Supporting Documents</h2>
      </div>
      <div className="ear-docs-grid">
        {['PAN Card Copy', 'Aadhaar Card Copy', 'Company Registration Certificate', 'Board Resolution / Authorization Letter'].map((doc) => (
          <div className="ear-upload-box" key={doc}>
            <FileText size={24} color="#94A3B8" />
            <p className="ear-upload-label">{doc}</p>
            <p className="ear-upload-hint">PDF, JPG, PNG up to 5 MB</p>
            <label className="ear-upload-btn" htmlFor={`file-${doc.replace(/\s+/g, '-')}`}>
              Choose File
              <input id={`file-${doc.replace(/\s+/g, '-')}`} type="file" accept=".pdf,.jpg,.png" style={{ display: 'none' }} />
            </label>
          </div>
        ))}
      </div>
    </div>
  );

  /* ─── Step 5 ─── */
  const renderStep5 = () => (
    <div className="ear-section">
      <div className="ear-section-title">
        <CheckSquare size={18} color="#1A56DB" />
        <h2>5. Review &amp; Submit</h2>
      </div>
      <div className="ear-review-grid">
        <div className="ear-review-card">
          <h4><User size={14} /> Applicant Details</h4>
          <div className="ear-review-row"><span>Full Name</span><strong>{form.fullName}</strong></div>
          <div className="ear-review-row"><span>Email</span><strong>{form.email}</strong></div>
          <div className="ear-review-row"><span>Mobile</span><strong>+91 {form.mobile}</strong></div>
          <div className="ear-review-row"><span>Date of Birth</span><strong>{form.dob}</strong></div>
          <div className="ear-review-row"><span>PAN</span><strong>{form.pan}</strong></div>
          <div className="ear-review-row"><span>Aadhaar</span><strong>**** **** {form.aadhaar.slice(-4)}</strong></div>
        </div>
        <div className="ear-review-card">
          <h4><Building2 size={14} /> Organization Details</h4>
          <div className="ear-review-row"><span>Company</span><strong>{form.orgName}</strong></div>
          <div className="ear-review-row"><span>Industry</span><strong>{form.industry}</strong></div>
          <div className="ear-review-row"><span>Designation</span><strong>{form.designation}</strong></div>
          <div className="ear-review-row"><span>Website</span><strong>{form.website}</strong></div>
        </div>
        <div className="ear-review-card ear-review-card-full">
          <h4><Lock size={14} /> Access Requested</h4>
          <div className="ear-review-row"><span>Purpose</span><strong>{form.purposeText}</strong></div>
          <div className="ear-review-row">
            <span>Access</span>
            <div className="ear-access-tags">
              {form.access.map((id) => (
                <span key={id} className="ear-tag">{accessOptions.find((a) => a.id === id)?.label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="ear-declaration">
        <label className="ear-checkbox-label">
          <input id="ear-declaration-check" type="checkbox" />
          <span className="ear-custom-checkbox"></span>
          I declare that the information provided is accurate and I agree to the{' '}
          <a href="#terms">Terms &amp; Conditions</a>.
        </label>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return null;
    }
  };

  return (
    <div className="ear-page">
      <Header placeholder="Search companies, trades, orders, transactions, documents..." />
      <div className="ear-content">


        <div className="ear-body">
          {/* ── Left / Main Panel ── */}
          <div className="ear-main">
            <div className="ear-page-header">
              <h1>External Access Request</h1>
              <p>Submit your request to become a member and gain access to trade in ATIRATH Group companies.</p>
            </div>

            {/* Stepper */}
            <div className="ear-stepper">
              {steps.map((step, idx) => (
                <React.Fragment key={step.id}>
                  <div
                    className={`ear-step ${currentStep === step.id ? 'active' : currentStep > step.id ? 'completed' : ''}`}
                    onClick={() => setCurrentStep(step.id)}
                  >
                    <div className="ear-step-circle">
                      {currentStep > step.id ? <CheckCircle2 size={14} /> : step.id}
                    </div>
                    <span className="ear-step-label">{step.label}</span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={`ear-step-line ${currentStep > step.id ? 'done' : ''}`} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Form Card */}
            <div className="ear-form-card">
              {renderStepContent()}
            </div>

          </div>

          {/* ── Right Panel ── */}
          <aside className="ear-sidebar-panel">
            {/* Become a Member */}
            <div className="ear-info-card ear-member-card">
              <div className="ear-member-illustration">
                <div className="ear-illu-bg">
                  <div className="ear-illu-doc">
                    <FileText size={36} color="#CBD5E1" />
                  </div>
                  <div className="ear-illu-shield">
                    <Shield size={32} color="#1A56DB" />
                  </div>
                </div>
              </div>
              <h3>Become an ATIRATH Member</h3>
              <p>Gain access to trade in ATIRATH Group companies and be part of our growth journey.</p>
            </div>

            {/* Key Information */}
            <div className="ear-info-card">
              <div className="ear-info-header">
                <div style={{ background: '#1A56DB', color: 'white', borderRadius: '50%', display: 'flex' }}>
                  <Info size={18} color="white" fill="#1A56DB" />
                </div>
                <h4>Key Information</h4>
              </div>
              <ul className="ear-key-list">
                {[
                  'Access is subject to verification and approval',
                  'Only verified members can trade',
                  'KYC verification is mandatory',
                  'Supporting documents are required',
                  'You will be notified about the status via email & SMS.',
                ].map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} color="white" fill="#10B981" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

          </aside>
        </div>

        {/* Footer Buttons */}
        <div className="ear-footer-actions">
          <button id="ear-save-draft" className="ear-btn-draft">
            <Save size={16} />
            Save as Draft
          </button>
          <div className="ear-nav-btns">
            {currentStep > 1 && (
              <button id="ear-prev-btn" className="ear-btn-outline"
                onClick={() => setCurrentStep((s) => s - 1)}>
                <ArrowLeft size={16} /> Previous
              </button>
            )}
            {currentStep < 5 ? (
              <button id="ear-next-btn" className="ear-btn-primary"
                onClick={() => setCurrentStep((s) => s + 1)}>
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button id="ear-submit-btn" className="ear-btn-primary"
                onClick={() => navigate('/applicant-profile')}>
                Submit Request <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ExternalAccessRequest;
