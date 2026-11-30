import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ChevronRight,
  Settings as SettingsIcon,
  Shield,
  Palette,
  Globe,
  Database,
  AlertTriangle,
  Mail,
  Phone,
  Building2,
  UserCheck,
  Check,
  FileDown,
  FileText,
  LogOut,
  X,
} from 'lucide-react';
import '../../style/profilestyle/Settings.css';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import {
  downloadProfileFile,
  fetchProfileJson,
} from './profileApi';
import type {
  GeneralSettingsDto,
  LanguageRegionDto,
  PlatformPreferencesDto,
  PlatformSettingsPageDto,
} from './profileApi';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('General');
  const [data, setData] = useState<PlatformSettingsPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [showEditGeneral, setShowEditGeneral] = useState(false);
  const [generalForm, setGeneralForm] = useState<GeneralSettingsDto>({
    emailAddress: '',
    emailStatus: '',
    mobileNumber: '',
    mobileStatus: '',
    company: '',
    designation: '',
  });
  const [savingGeneral, setSavingGeneral] = useState(false);

  const loadSettings = useCallback(async () => {
    setError(null);
    try {
      const response = await fetchProfileJson<PlatformSettingsPageDto>(
        '/profile/settings',
        'Failed to load platform settings.'
      );
      setData(response);
      setGeneralForm(response.general);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load platform settings.');
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleTogglePref = async (key: keyof PlatformPreferencesDto) => {
    if (!data?.platformPreferences) return;
    setError(null);
    setStatusMessage(null);
    const updated: PlatformPreferencesDto = {
      ...data.platformPreferences,
      [key]: !data.platformPreferences[key],
    };
    try {
      await fetchProfileJson<PlatformPreferencesDto>(
        '/profile/settings/preferences',
        'Failed to update platform preferences.',
        'PUT',
        updated
      );
      setData({ ...data, platformPreferences: updated });
      setStatusMessage('Platform preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update platform preferences.');
    }
  };

  const handleAutoLogoutChange = async (value: string) => {
    if (!data?.platformPreferences) return;
    setError(null);
    setStatusMessage(null);
    const updated: PlatformPreferencesDto = {
      ...data.platformPreferences,
      autoLogout: value,
    };
    try {
      await fetchProfileJson<PlatformPreferencesDto>(
        '/profile/settings/preferences',
        'Failed to update auto-logout setting.',
        'PUT',
        updated
      );
      setData({ ...data, platformPreferences: updated });
      setStatusMessage(`Auto logout timer set to ${value}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update auto-logout setting.');
    }
  };

  const handleThemeSelect = async (selectedTheme: string) => {
    if (!data) return;
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson(
        '/profile/settings/appearance',
        'Failed to update appearance theme.',
        'PUT',
        { selectedTheme }
      );
      setData({ ...data, appearance: { selectedTheme } });
      setStatusMessage(`Theme updated to ${selectedTheme}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update appearance theme.');
    }
  };

  const handleLangRegionUpdate = async (patch: Partial<LanguageRegionDto>) => {
    if (!data?.languageRegion) return;
    setError(null);
    setStatusMessage(null);
    const updated: LanguageRegionDto = {
      ...data.languageRegion,
      ...patch,
    };
    try {
      await fetchProfileJson<LanguageRegionDto>(
        '/profile/settings/language-region',
        'Failed to update language & region.',
        'PUT',
        updated
      );
      setData({ ...data, languageRegion: updated });
      setStatusMessage('Language & region preferences updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update language & region.');
    }
  };

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGeneral(true);
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<GeneralSettingsDto>(
        '/profile/settings/general',
        'Failed to save general settings.',
        'PUT',
        generalForm
      );
      setShowEditGeneral(false);
      setStatusMessage('General settings updated successfully.');
      await loadSettings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save general settings.');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleExport = async (mode: 'account' | 'statements') => {
    setError(null);
    setStatusMessage(null);
    try {
      const meta = await fetchProfileJson<{ downloadUrl: string }>(
        mode === 'account' ? '/profile/settings/export' : '/profile/settings/download-statements',
        'Failed to prepare download.'
      );
      const apiPath = meta.downloadUrl.startsWith('/api/v1')
        ? meta.downloadUrl.replace('/api/v1', '')
        : '/portfolio/download/report';
      await downloadProfileFile(
        apiPath,
        mode === 'account' ? 'account-data-export.csv' : 'trade-statements.csv'
      );
      setStatusMessage(
        mode === 'account' ? 'Account data exported.' : 'Trade statements downloaded.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data.');
    }
  };

  const handleTerminateOtherSessions = async () => {
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        '/profile/security/sessions',
        'Failed to logout from all other devices.',
        'DELETE'
      );
      setStatusMessage('Logged out from all other devices.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to logout from all other devices.');
    }
  };

  const prefs = data?.platformPreferences;
  const theme = data?.appearance?.selectedTheme || 'Light';
  const langRegion = data?.languageRegion;

  return (
    <div className="settings-container">
      <Header />
      <main className="settings-main">
        <div className="breadcrumb">
          <span>Profile &amp; Settings</span>
          <ChevronRight size={14} />
          <span style={{ color: '#0F172A', fontWeight: 500 }}>Settings</span>
        </div>

        <div className="settings-header-area">
          <h1>Settings</h1>
          <p>Manage your general account settings, preferences, appearance, privacy and data.</p>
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

        <ProfileHeroCard profile={data} compact />

        <div className="settings-tabs-row">
          <div className="settings-tabs">
            <button className={`s-tab ${activeTab === 'General' ? 'active' : ''}`} onClick={() => setActiveTab('General')}>
              <SettingsIcon size={16} /> General
            </button>
            <button className={`s-tab ${activeTab === 'Privacy' ? 'active' : ''}`} onClick={() => setActiveTab('Privacy')}>
              <Shield size={16} /> Privacy
            </button>
            <button className={`s-tab ${activeTab === 'Appearance' ? 'active' : ''}`} onClick={() => setActiveTab('Appearance')}>
              <Palette size={16} /> Appearance
            </button>
            <button className={`s-tab ${activeTab === 'Language & Region' ? 'active' : ''}`} onClick={() => setActiveTab('Language & Region')}>
              <Globe size={16} /> Language &amp; Region
            </button>
            <button className={`s-tab ${activeTab === 'Data & Export' ? 'active' : ''}`} onClick={() => setActiveTab('Data & Export')}>
              <Database size={16} /> Data &amp; Export
            </button>
            <button className={`s-tab ${activeTab === 'Account Actions' ? 'active' : ''}`} onClick={() => setActiveTab('Account Actions')}>
              <AlertTriangle size={16} /> Account Actions
            </button>
          </div>
        </div>

        <div className="settings-content-grid">
          <div className="settings-left-col">
            {(activeTab === 'General' || activeTab === 'Privacy') && (
              <>
                <div className="settings-card">
                  <div className="settings-card-header">
                    <div className="settings-card-title">
                      <h3>General</h3>
                      <p>Update your general account settings.</p>
                    </div>
                    <button className="btn-outline-small" onClick={() => setShowEditGeneral(true)}>
                      Edit Settings
                    </button>
                  </div>

                  <div>
                    <div className="setting-row">
                      <div className="row-label">
                        <Mail size={16} className="row-icon" /> Email Address
                      </div>
                      <div className="row-value">
                        {data?.general?.emailAddress || '-'}
                        {data?.general?.emailStatus && (
                          <span className="badge-verified">{data.general.emailStatus}</span>
                        )}
                      </div>
                    </div>

                    <div className="setting-row">
                      <div className="row-label">
                        <Phone size={16} className="row-icon" /> Mobile Number
                      </div>
                      <div className="row-value">
                        {data?.general?.mobileNumber || '-'}
                        {data?.general?.mobileStatus && (
                          <span className="badge-verified">{data.general.mobileStatus}</span>
                        )}
                      </div>
                    </div>

                    <div className="setting-row">
                      <div className="row-label">
                        <Building2 size={16} className="row-icon" /> Company
                      </div>
                      <div className="row-value">{data?.general?.company || '-'}</div>
                    </div>

                    <div className="setting-row" style={{ borderBottom: 'none' }}>
                      <div className="row-label">
                        <UserCheck size={16} className="row-icon" /> Designation
                      </div>
                      <div className="row-value">{data?.general?.designation || '-'}</div>
                    </div>
                  </div>
                </div>

                <div className="settings-card">
                  <div className="settings-card-header" style={{ marginBottom: '12px' }}>
                    <div className="settings-card-title">
                      <h3>Platform Preferences</h3>
                      <p>Customize your platform preferences.</p>
                    </div>
                  </div>

                  <div>
                    <div className="toggle-row">
                      <div className="toggle-info">
                        <Mail size={16} className="row-icon" style={{ marginTop: '2px' }} />
                        <div className="toggle-text">
                          <h4>Receive Email Notifications</h4>
                          <p>Get notifications and alerts via email.</p>
                        </div>
                      </div>
                      <div
                        className={`toggle-switch ${prefs?.receiveEmailNotifications ? 'on' : ''}`}
                        onClick={() => void handleTogglePref('receiveEmailNotifications')}
                      >
                        <div className="toggle-circle"></div>
                      </div>
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-info">
                        <Phone size={16} className="row-icon" style={{ marginTop: '2px' }} />
                        <div className="toggle-text">
                          <h4>Receive SMS Notifications</h4>
                          <p>Get important security and account alerts via SMS.</p>
                        </div>
                      </div>
                      <div
                        className={`toggle-switch ${prefs?.receiveSmsNotifications ? 'on' : ''}`}
                        onClick={() => void handleTogglePref('receiveSmsNotifications')}
                      >
                        <div className="toggle-circle"></div>
                      </div>
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-info">
                        <SettingsIcon size={16} className="row-icon" style={{ marginTop: '2px' }} />
                        <div className="toggle-text">
                          <h4>Marketing Communications</h4>
                          <p>Receive newsletters, product updates and offers.</p>
                        </div>
                      </div>
                      <div
                        className={`toggle-switch ${prefs?.marketingCommunications ? 'on' : ''}`}
                        onClick={() => void handleTogglePref('marketingCommunications')}
                      >
                        <div className="toggle-circle"></div>
                      </div>
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-info">
                        <FileText size={16} className="row-icon" style={{ marginTop: '2px' }} />
                        <div className="toggle-text">
                          <h4>Show Portfolio Summary on Login</h4>
                          <p>Display quick portfolio summary after signing in.</p>
                        </div>
                      </div>
                      <div
                        className={`toggle-switch ${prefs?.showPortfolioSummaryOnLogin ? 'on' : ''}`}
                        onClick={() => void handleTogglePref('showPortfolioSummaryOnLogin')}
                      >
                        <div className="toggle-circle"></div>
                      </div>
                    </div>

                    <div className="toggle-row" style={{ borderBottom: 'none' }}>
                      <div className="toggle-info">
                        <LogOut size={16} className="row-icon" style={{ marginTop: '2px' }} />
                        <div className="toggle-text">
                          <h4>Auto Logout</h4>
                          <p>Automatically log out after a period of inactivity.</p>
                        </div>
                      </div>
                      <select
                        className="setting-select"
                        value={prefs?.autoLogout || '15 mins'}
                        onChange={(e) => void handleAutoLogoutChange(e.target.value)}
                      >
                        <option value="15 mins">15 mins</option>
                        <option value="30 mins">30 mins</option>
                        <option value="1 hour">1 hour</option>
                        <option value="Never">Never</option>
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            {(activeTab === 'Appearance' || activeTab === 'General') && (
              <div className="settings-card">
                <div className="settings-card-header" style={{ marginBottom: '12px' }}>
                  <div className="settings-card-title">
                    <h3>Appearance</h3>
                    <p>Customize the theme appearance of the platform.</p>
                  </div>
                </div>

                <div className="themes-grid">
                  {(['Light', 'Dark', 'System'] as const).map((option) => (
                    <div
                      key={option}
                      className={`theme-option ${theme === option ? 'selected' : ''}`}
                      onClick={() => void handleThemeSelect(option)}
                    >
                      {theme === option && (
                        <div className="theme-check">
                          <Check size={12} />
                        </div>
                      )}
                      <div
                        className={
                          option === 'Light'
                            ? 'theme-mock-light'
                            : option === 'Dark'
                              ? 'theme-mock-dark'
                              : 'theme-mock-system'
                        }
                      ></div>
                      <h4>{option}</h4>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="settings-right-col">
            <div className="right-card">
              <div className="right-card-header">
                <Globe size={18} color="#1A56DB" />
                <div className="right-card-title">
                  <h4>Language &amp; Region</h4>
                  <p>Set your language and timezone preferences.</p>
                </div>
              </div>

              <div className="lr-row">
                <span className="lr-label">Language</span>
                <select
                  className="lr-select"
                  value={langRegion?.language || 'English (India)'}
                  onChange={(e) => void handleLangRegionUpdate({ language: e.target.value })}
                >
                  <option value="English (India)">English (India)</option>
                  <option value="English (US)">English (US)</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                </select>
              </div>

              <div className="lr-row">
                <span className="lr-label">Timezone</span>
                <select
                  className="lr-select"
                  value={langRegion?.timezone || '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi'}
                  onChange={(e) => void handleLangRegionUpdate({ timezone: e.target.value })}
                >
                  <option value="(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi">
                    (UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi
                  </option>
                  <option value="(UTC+00:00) UTC">(UTC+00:00) UTC</option>
                  <option value="(UTC-05:00) Eastern Time (US & Canada)">
                    (UTC-05:00) Eastern Time (US &amp; Canada)
                  </option>
                </select>
              </div>
            </div>

            <div className="right-card">
              <div className="right-card-header">
                <Database size={18} color="#1A56DB" />
                <div className="right-card-title">
                  <h4>Data &amp; Export</h4>
                  <p>Download a copy of your account data or statements.</p>
                </div>
              </div>

              <div className="export-row">
                <div className="export-info">
                  <div className="export-icon">
                    <FileDown size={18} />
                  </div>
                  <div>
                    <h5>Export Account Data</h5>
                    <p>Download your portfolio and holdings CSV</p>
                  </div>
                </div>
                <button className="btn-outline-small" onClick={() => void handleExport('account')}>
                  Export
                </button>
              </div>

              <div className="export-row">
                <div className="export-info">
                  <div className="export-icon">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h5>Download Statements</h5>
                    <p>Download ownership statements and trade activity</p>
                  </div>
                </div>
                <button className="btn-outline-small" onClick={() => void handleExport('statements')}>
                  Download
                </button>
              </div>
            </div>

            <div className="right-card">
              <div className="right-card-header">
                <AlertTriangle size={18} color="#DC2626" />
                <div className="right-card-title">
                  <h4>Account Actions</h4>
                  <p>Manage your active sessions and security settings.</p>
                </div>
              </div>

              <div className="action-card-row">
                <div className="action-icon" style={{ background: '#FFF7ED', color: '#EA580C' }}>
                  <LogOut size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ margin: '0 0 2px', fontSize: '13.5px', color: '#0F172A' }}>
                    Logout Other Devices
                  </h5>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                    Revoke access on all other active sessions.
                  </p>
                </div>
                <button className="btn-danger-outline" onClick={() => void handleTerminateOtherSessions()}>
                  Logout All
                </button>
              </div>

              <div className="action-card-row">
                <div className="action-icon" style={{ background: '#FEF2F2', color: '#DC2626' }}>
                  <Shield size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ margin: '0 0 2px', fontSize: '13.5px', color: '#0F172A' }}>
                    Security &amp; 2FA Settings
                  </h5>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                    Update your password or manage two-factor authentication.
                  </p>
                </div>
                <button className="btn-danger-solid" onClick={() => navigate('/security')}>
                  Manage
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showEditGeneral && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleSaveGeneral}
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '420px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>Edit General Settings</h3>
              <button type="button" onClick={() => setShowEditGeneral(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <input
                type="email"
                required
                placeholder="Email Address"
                value={generalForm.emailAddress}
                onChange={(e) => setGeneralForm({ ...generalForm, emailAddress: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={generalForm.mobileNumber}
                onChange={(e) => setGeneralForm({ ...generalForm, mobileNumber: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                placeholder="Company"
                value={generalForm.company}
                onChange={(e) => setGeneralForm({ ...generalForm, company: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                placeholder="Designation"
                value={generalForm.designation}
                onChange={(e) => setGeneralForm({ ...generalForm, designation: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '18px' }}>
              <button type="button" className="btn-outline-small" onClick={() => setShowEditGeneral(false)}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-outline-small"
                disabled={savingGeneral}
                style={{ background: '#1A56DB', color: '#fff', borderColor: '#1A56DB' }}
              >
                {savingGeneral ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Settings;
