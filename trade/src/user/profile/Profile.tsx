import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  User,
  Building2,
  Phone,
  MapPin,
  Edit,
  ExternalLink,
  Save,
  X,
} from 'lucide-react';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type {
  AddressInfoDto,
  ContactInfoDto,
  MemberProfileDto,
  OrganizationInfoDto,
  PersonalInfoDto,
} from './profileApi';

const TAB_PERSONAL = 'Personal Information';
const TAB_ORG = 'Organization Information';
const TAB_CONTACT = 'Contact Information';
const TAB_ADDRESS = 'Address';

const detectEntityType = (data?: MemberProfileDto | null): 'personal' | 'organization' => {
  // 1. Explicit URL override if testing (e.g. /profile?type=organization or ?type=personal)
  try {
    const params = new URLSearchParams(window.location.search);
    const qType = params.get('type')?.toLowerCase();
    if (qType === 'organization' || qType === 'corporate') return 'organization';
    if (qType === 'personal' || qType === 'individual') return 'personal';
  } catch {}

  // 2. Check explicit accountType / investorType / userType on profile payload if present
  if (data) {
    const payload = data as MemberProfileDto & {
      accountType?: string;
      userType?: string;
      investorType?: string;
    };
    const payloadAcc = (payload.accountType || payload.userType || payload.investorType || '')
      .toString()
      .toLowerCase();
    if (payloadAcc === 'corporate' || payloadAcc === 'organization' || payloadAcc === 'company' || payloadAcc === 'institutional') {
      return 'organization';
    }
    if (payloadAcc === 'individual' || payloadAcc === 'personal') {
      return 'personal';
    }
  }

  // 3. Check authenticated user's accountType stored in localStorage
  try {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const u = JSON.parse(rawUser);
      const acc = (u.accountType || u.userType || u.investorType || u.type || '').toString().toLowerCase();
      if (acc === 'corporate' || acc === 'organization' || acc === 'company' || acc === 'institutional') {
        return 'organization';
      }
      if (acc === 'individual' || acc === 'personal') {
        return 'personal';
      }
    }
  } catch {}

  // 4. Check localStorage accountType / pendingAccountType
  const storedAcc = (localStorage.getItem('accountType') || localStorage.getItem('pendingAccountType') || '').toLowerCase();
  if (storedAcc === 'corporate' || storedAcc === 'organization') {
    return 'organization';
  }
  if (storedAcc === 'individual' || storedAcc === 'personal') {
    return 'personal';
  }

  // 5. Fallback to memberBadge & organization fields only when accountType is unavailable
  if (data) {
    const badge = (data.memberBadge || '').toLowerCase();
    if (badge.includes('corporate') || badge.includes('organization') || badge.includes('company')) {
      return 'organization';
    }
    if (badge.includes('individual')) {
      return 'personal';
    }

    const hasOrgReg = !!(data.organizationInfo?.registrationNumber?.trim() && data.organizationInfo.registrationNumber !== '-');
    const orgCompany = data.organizationInfo?.companyName?.trim();
    const hasOrgName = !!(orgCompany && orgCompany !== '-' && orgCompany.toLowerCase() !== 'individual investor');
    if (hasOrgReg || hasOrgName) {
      return 'organization';
    }
  }

  return 'personal';
};

const Profile: React.FC = () => {
  const navigate = useNavigate();

  const [entityType, setEntityType] = useState<'personal' | 'organization'>(() => detectEntityType(null));

  const [activeTab, setActiveTab] = useState<string>(() =>
    entityType === 'organization' ? TAB_ORG : TAB_PERSONAL
  );

  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [profile, setProfile] = useState<MemberProfileDto | null>(null);

  const [personalForm, setPersonalForm] = useState<PersonalInfoDto>({
    fullName: '',
    dateOfBirth: '',
    gender: '',
    nationality: 'Indian',
    panNumber: '',
    aadhaarNumber: '',
    aadhaarStatus: '',
    occupation: '',
    companyName: '',
    linkedInProfile: '',
  });
  const [orgForm, setOrgForm] = useState<OrganizationInfoDto>({
    companyName: '',
    industry: '',
    companyType: '',
    designation: '',
    incorporationDate: '',
    gstNumber: '',
    tanNumber: '',
    companyPan: '',
    registrationNumber: '',
    companyAddress: '',
    website: '',
  });
  const [contactForm, setContactForm] = useState<ContactInfoDto>({
    emailAddress: '',
    emailStatus: '',
    mobileNumber: '',
    mobileStatus: '',
    alternateMobile: '',
    alternateEmail: '',
  });
  const [addressForm, setAddressForm] = useState<AddressInfoDto>({ currentAddress: '' });

  const hydrateForms = useCallback((data: MemberProfileDto) => {
    setProfile(data);
    setPersonalForm(data.personalInfo || {
      fullName: '',
      dateOfBirth: '',
      gender: '',
      nationality: 'Indian',
      panNumber: '',
      aadhaarNumber: '',
      aadhaarStatus: '',
      occupation: '',
      companyName: localStorage.getItem('pendingCompanyName') || localStorage.getItem('userCompanyName') || '',
      linkedInProfile: '',
    });
    setOrgForm(data.organizationInfo || {
      companyName: '',
      industry: '',
      companyType: '',
      designation: '',
      incorporationDate: localStorage.getItem('pendingIncorporationDate') || '',
      gstNumber: localStorage.getItem('pendingGst') || '',
      tanNumber: localStorage.getItem('pendingTan') || '',
      companyPan: '',
      registrationNumber: localStorage.getItem('pendingCin') || '',
      companyAddress: '',
      website: '',
    });
    setContactForm(data.contactInfo || {
      emailAddress: '',
      emailStatus: '',
      mobileNumber: '',
      mobileStatus: '',
      alternateMobile: '',
      alternateEmail: '',
    });
    setAddressForm(data.addressInfo || { currentAddress: '' });

    if (data.organizationInfo?.companyAddress && !data.addressInfo?.currentAddress) {
      setAddressForm({ currentAddress: data.organizationInfo.companyAddress });
    }

    const resolved = detectEntityType(data);
    setEntityType(resolved);
    localStorage.setItem('profileEntityType', resolved);

    setActiveTab((prev) => {
      if (resolved === 'organization' && prev === TAB_PERSONAL) {
        return TAB_ORG;
      }
      if (resolved === 'personal' && prev === TAB_ORG) {
        return TAB_PERSONAL;
      }
      return prev;
    });
  }, []);

  const loadProfile = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchProfileJson<MemberProfileDto>(
        '/profile',
        'Failed to load member profile.'
      );
      hydrateForms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load member profile.');
    }
  }, [hydrateForms]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const tabs = entityType === 'personal'
    ? [
        { name: TAB_PERSONAL, icon: <User size={16} /> },
        { name: TAB_CONTACT, icon: <Phone size={16} /> },
        { name: TAB_ADDRESS, icon: <MapPin size={16} /> },
      ]
    : [
        { name: TAB_ORG, icon: <Building2 size={16} /> },
        { name: TAB_CONTACT, icon: <Phone size={16} /> },
        { name: TAB_ADDRESS, icon: <MapPin size={16} /> },
      ];

  const handleSaveSection = async (tabName: string) => {
    setSaving(true);
    setError(null);
    setStatusMessage(null);
    try {
      if (tabName === TAB_PERSONAL) {
        await fetchProfileJson('/profile/personal', 'Failed to update personal information.', 'PUT', personalForm);
      } else if (tabName === TAB_ORG) {
        await fetchProfileJson('/profile/organization', 'Failed to update organization information.', 'PUT', orgForm);
      } else if (tabName === TAB_CONTACT) {
        await fetchProfileJson('/profile/contact', 'Failed to update contact information.', 'PUT', contactForm);
      } else if (tabName === TAB_ADDRESS) {
        if (entityType === 'organization') {
          await fetchProfileJson('/profile/organization', 'Failed to update organization address.', 'PUT', {
            ...orgForm,
            companyAddress: orgForm.companyAddress || addressForm.currentAddress,
          }).catch(() => {});
        }
        await fetchProfileJson('/profile/address', 'Failed to update address.', 'PUT', addressForm);
      }
      await loadProfile();
      setEditingCard(null);
      setStatusMessage(`${tabName} saved successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelClick = () => {
    if (profile) {
      hydrateForms(profile);
    }
    setEditingCard(null);
    setError(null);
  };

  const renderEditActions = (tabName: string) => {
    if (editingCard === tabName) {
      return (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn-edit-sm"
            onClick={() => void handleSaveSection(tabName)}
            disabled={saving}
            style={{ background: '#1A56DB', color: 'white', borderColor: '#1A56DB' }}
          >
            <Save size={14} /> {saving ? 'Saving...' : 'Save'}
          </button>
          <button className="btn-edit-sm" onClick={handleCancelClick} disabled={saving}>
            <X size={14} /> Cancel
          </button>
        </div>
      );
    }
    return (
      <button
        className="btn-edit-sm"
        onClick={() => {
          setStatusMessage(null);
          setEditingCard(tabName);
        }}
      >
        <Edit size={14} /> Edit
      </button>
    );
  };

  const inputStyle = {
    padding: '6px 10px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '13px',
    width: '100%',
    color: '#0f172a',
    fontFamily: 'inherit',
  };

  const completion = profile?.profileCompletion ?? 0;

  return (
    <div className="profile-container">
      <Header />
      <main className="profile-main">
        
        <div className="profile-header-row">
          <div className="profile-title">
            <h1>Profile</h1>
            <p>
              {entityType === 'personal'
                ? 'View and manage your personal profile information.'
                : 'View and manage your organization profile information.'}
            </p>
          </div>
          <button
            className="btn-edit-profile"
            onClick={() => {
              setStatusMessage(null);
              setEditingCard(activeTab);
            }}
          >
            <Edit size={16} /> Edit Profile
          </button>
        </div>

        {error && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {statusMessage && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              fontSize: '13px',
            }}
          >
            {statusMessage}
          </div>
        )}

        <ProfileHeroCard
          profile={profile}
          entityType={entityType}
          showAvatarCamera
          rightSlot={
            <div className="hero-right">
              <div
                className="donut-chart"
                style={{
                  background: `conic-gradient(#10B981 0% ${completion}%, #E2E8F0 ${completion}% 100%)`,
                }}
              >
                <div className="donut-inner">{completion}%</div>
              </div>
              <div className="completion-info">
                <h3>Profile Completion</h3>
                <p>Complete your profile to access all features.</p>
                <a
                  href="#checklist"
                  className="btn-checklist"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/kyc');
                  }}
                >
                  View Checklist &rarr;
                </a>
              </div>
            </div>
          }
        />

        <div className="profile-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              className={`profile-tab ${activeTab === tab.name ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.name);
                setEditingCard(null);
              }}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </div>

        <div className="profile-tab-content">
          {entityType === 'personal' && activeTab === TAB_PERSONAL && (
            <div className="info-card">
              <div className="ic-header">
                <div className="ic-title">
                  <User size={18} color="#1A56DB" />
                  Personal Information
                </div>
                {renderEditActions(TAB_PERSONAL)}
              </div>
              <div className="ic-body">
                <div className="info-row">
                  <span className="info-label">Full Name</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.fullName}
                      onChange={(e) => setPersonalForm({ ...personalForm, fullName: e.target.value })}
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.fullName || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">Date of Birth</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.dateOfBirth}
                      onChange={(e) => setPersonalForm({ ...personalForm, dateOfBirth: e.target.value })}
                      placeholder="DD MMM YYYY or YYYY-MM-DD"
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.dateOfBirth || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">Gender</span>
                  {editingCard === TAB_PERSONAL ? (
                    <select
                      value={personalForm.gender}
                      onChange={(e) => setPersonalForm({ ...personalForm, gender: e.target.value })}
                      style={inputStyle}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <span className="info-val">{personalForm.gender || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">Nationality</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.nationality}
                      onChange={(e) => setPersonalForm({ ...personalForm, nationality: e.target.value })}
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.nationality || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">PAN Number</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.panNumber}
                      onChange={(e) => setPersonalForm({ ...personalForm, panNumber: e.target.value })}
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.panNumber || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">Aadhaar Number</span>
                  <span className="info-val">
                    {personalForm.aadhaarNumber || '-'}{' '}
                    {personalForm.aadhaarStatus && (
                      <span className="verified-sm">{personalForm.aadhaarStatus}</span>
                    )}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Occupation</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.occupation}
                      onChange={(e) => setPersonalForm({ ...personalForm, occupation: e.target.value })}
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.occupation || '-'}</span>
                  )}
                </div>
                <div className="info-row">
                  <span className="info-label">Company Name</span>
                  {editingCard === TAB_PERSONAL ? (
                    <input
                      type="text"
                      value={personalForm.companyName || ''}
                      onChange={(e) => setPersonalForm({ ...personalForm, companyName: e.target.value })}
                      placeholder="Enter company name"
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">{personalForm.companyName || '-'}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {entityType === 'organization' && activeTab === TAB_ORG && (
            <div className="info-card">
              <div className="ic-header">
                <div className="ic-title">
                  <Building2 size={18} color="#1A56DB" />
                  Organization Information
                </div>
                {renderEditActions(TAB_ORG)}
              </div>
              <div className="ic-body">
                <div className="org-info-container">
                  <div className="org-fields">
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Organization Name</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.companyName}
                          onChange={(e) => setOrgForm({ ...orgForm, companyName: e.target.value })}
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.companyName || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Industry</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.industry}
                          onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })}
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.industry || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Company Type</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.companyType}
                          onChange={(e) => setOrgForm({ ...orgForm, companyType: e.target.value })}
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.companyType || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Incorporation Date</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="date"
                          value={orgForm.incorporationDate || ''}
                          onChange={(e) => setOrgForm({ ...orgForm, incorporationDate: e.target.value })}
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.incorporationDate || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Company PAN</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.companyPan}
                          onChange={(e) => setOrgForm({ ...orgForm, companyPan: e.target.value.toUpperCase() })}
                          maxLength={10}
                          placeholder="ABCDE1234F"
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.companyPan || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">GST Number</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.gstNumber || ''}
                          onChange={(e) => setOrgForm({ ...orgForm, gstNumber: e.target.value.toUpperCase() })}
                          maxLength={15}
                          placeholder="22AAAAA0000A1Z5"
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.gstNumber || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">TAN Number</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.tanNumber || ''}
                          onChange={(e) => setOrgForm({ ...orgForm, tanNumber: e.target.value.toUpperCase() })}
                          maxLength={10}
                          placeholder="ABCD12345E"
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.tanNumber || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Registration Number / CIN</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.registrationNumber}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, registrationNumber: e.target.value.toUpperCase() })
                          }
                          placeholder="Enter 21-character CIN"
                          maxLength={21}
                          style={inputStyle}
                        />
                      ) : (
                        <span className="info-val">{orgForm.registrationNumber || '-'}</span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Organization Address</span>
                      {editingCard === TAB_ORG ? (
                        <textarea
                          value={orgForm.companyAddress || addressForm.currentAddress}
                          onChange={(e) => {
                            const val = e.target.value;
                            setOrgForm((prev) => ({ ...prev, companyAddress: val }));
                            setAddressForm({ currentAddress: val });
                          }}
                          style={{ ...inputStyle, minHeight: '60px' }}
                        />
                      ) : (
                        <span className="info-val" style={{ lineHeight: '1.4', whiteSpace: 'pre-line' }}>
                          {orgForm.companyAddress || addressForm.currentAddress || '-'}
                        </span>
                      )}
                    </div>
                    <div className="info-row" style={{ gridTemplateColumns: '140px 1fr' }}>
                      <span className="info-label">Website</span>
                      {editingCard === TAB_ORG ? (
                        <input
                          type="text"
                          value={orgForm.website}
                          onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                          style={inputStyle}
                        />
                      ) : orgForm.website ? (
                        <span className="info-val">
                          <a
                            href={
                              orgForm.website.startsWith('http')
                                ? orgForm.website
                                : `https://${orgForm.website}`
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            {orgForm.website}
                          </a>{' '}
                          <ExternalLink size={12} color="#1A56DB" />
                        </span>
                      ) : (
                        <span className="info-val">-</span>
                      )}
                    </div>
                  </div>
                  <div className="org-logo-area">
                    <div className="org-logo-box">
                      {orgForm.logoUrl ? (
                        <img src={orgForm.logoUrl} alt="Company Logo" style={{ maxHeight: '60px' }} />
                      ) : (
                        <Building2 size={36} color="#1A56DB" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === TAB_CONTACT && (
            <div className="info-card">
              <div className="ic-header">
                <div className="ic-title">
                  <Phone size={18} color="#1A56DB" />
                  Contact Information
                </div>
                {renderEditActions(TAB_CONTACT)}
              </div>
              <div className="ic-body">
                <div className="info-row">
                  <span className="info-label">Email Address</span>
                  <span className="info-val">
                    {contactForm.emailAddress || '-'}{' '}
                    {contactForm.emailStatus && (
                      <span className="verified-sm">{contactForm.emailStatus}</span>
                    )}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Mobile Number</span>
                  {editingCard === TAB_CONTACT ? (
                    <input
                      type="tel"
                      value={contactForm.mobileNumber}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, mobileNumber: e.target.value })
                      }
                      style={inputStyle}
                    />
                  ) : (
                    <span className="info-val">
                      {contactForm.mobileNumber || '-'}{' '}
                      {contactForm.mobileStatus && (
                        <span className="verified-sm">{contactForm.mobileStatus}</span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === TAB_ADDRESS && (
            <div className="info-card">
              <div className="ic-header">
                <div className="ic-title">
                  {entityType === 'organization' ? (
                    <>
                      <Building2 size={18} color="#1A56DB" />
                      Organization Address
                    </>
                  ) : (
                    <>
                      <MapPin size={18} color="#1A56DB" />
                      Address Information
                    </>
                  )}
                </div>
                {renderEditActions(TAB_ADDRESS)}
              </div>
              <div className="ic-body">
                <div className="info-row">
                  <span className="info-label">
                    {entityType === 'organization' ? 'Organization Address' : 'Current Address'}
                  </span>
                  {editingCard === TAB_ADDRESS ? (
                    <textarea
                      value={
                        entityType === 'organization'
                          ? orgForm.companyAddress || addressForm.currentAddress
                          : addressForm.currentAddress
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (entityType === 'organization') {
                          setOrgForm((prev) => ({ ...prev, companyAddress: val }));
                        }
                        setAddressForm({ currentAddress: val });
                      }}
                      placeholder={
                        entityType === 'organization'
                          ? 'Enter organization address'
                          : 'Enter current address'
                      }
                      style={{ ...inputStyle, minHeight: '80px' }}
                    />
                  ) : (
                    <span className="info-val" style={{ lineHeight: '1.4', whiteSpace: 'pre-line' }}>
                      {entityType === 'organization'
                        ? orgForm.companyAddress || addressForm.currentAddress || '-'
                        : addressForm.currentAddress || '-'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;
