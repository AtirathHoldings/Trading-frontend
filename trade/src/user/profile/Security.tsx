import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import {
  Lock,
  Shield,
  CheckCircle2,
  Smartphone,
  FileText,
  ChevronRight,
  Monitor,
  Settings,
  Download,
  LogOut,
  AlertTriangle,
  MoreVertical,
  X,
} from 'lucide-react';
import '../../style/profilestyle/Security.css';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import {
  downloadProfileFile,
  fetchProfileJson,
} from './profileApi';
import type {
  SecurityOverviewDto,
  SecurityPreferencesDto,
} from './profileApi';

const Security: React.FC = () => {
  const [data, setData] = useState<SecurityOverviewDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [submittingPwd, setSubmittingPwd] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);

  const loadSecurity = useCallback(async () => {
    setError(null);
    try {
      const response = await fetchProfileJson<SecurityOverviewDto>(
        '/profile/security',
        'Failed to load security overview.'
      );
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load security overview.');
    }
  }, []);

  useEffect(() => {
    void loadSecurity();
  }, [loadSecurity]);

  const handleTogglePreference = async (key: keyof SecurityPreferencesDto) => {
    if (!data?.securityPreferences) return;
    setError(null);
    setStatusMessage(null);
    const updatedPrefs: SecurityPreferencesDto = {
      ...data.securityPreferences,
      [key]: !data.securityPreferences[key],
    };
    try {
      await fetchProfileJson<SecurityPreferencesDto>(
        '/profile/security/preferences',
        'Failed to save security preferences.',
        'PUT',
        updatedPrefs
      );
      setData({ ...data, securityPreferences: updatedPrefs });
      setStatusMessage('Security preference updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save security preferences.');
    }
  };

  const handleToggle2fa = async () => {
    if (!data?.twoFactor) return;
    const nextEnabled = !data.twoFactor.isEnabled;
    setError(null);
    setStatusMessage(null);
    try {
      const updated = await fetchProfileJson(
        `/profile/security/2fa?enable=${nextEnabled}`,
        'Failed to update 2FA setting.',
        'PUT'
      );
      setData({ ...data, twoFactor: updated as SecurityOverviewDto['twoFactor'] });
      setStatusMessage(`Two-factor authentication ${nextEnabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update 2FA setting.');
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        `/profile/security/sessions/${encodeURIComponent(sessionId)}`,
        'Failed to terminate session.',
        'DELETE'
      );
      setStatusMessage('Session terminated.');
      await loadSecurity();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to terminate session.');
    }
  };

  const handleTerminateAll = async () => {
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        '/profile/security/sessions',
        'Failed to terminate other sessions.',
        'DELETE'
      );
      setStatusMessage('All other sessions terminated.');
      await loadSecurity();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to terminate other sessions.');
    }
  };

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPwd(true);
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        '/profile/security/change-password',
        'Failed to change password.',
        'POST',
        pwdForm
      );
      setShowPasswordModal(false);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setStatusMessage('Password changed successfully.');
      await loadSecurity();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setSubmittingPwd(false);
    }
  };

  const handleDownloadActivity = async () => {
    setError(null);
    try {
      await downloadProfileFile('/portfolio/download/report', 'account-activity-report.csv');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export activity.');
    }
  };

  const twoFactor = data?.twoFactor;
  const prefs = data?.securityPreferences;

  return (
    <div className="security-container">
      <Header />
      <main className="security-main">
        <div className="security-header-area">
          <h1>Security</h1>
          <p>Manage your password, two-factor authentication, active devices and login activity.</p>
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

        <div className="security-content-grid">
          <div className="sec-left-col">
            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon">
                    <Lock size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Password</h3>
                    <p>Keep your account secure with a strong password.</p>
                  </div>
                </div>
              </div>
              <div className="pwd-content-row">
                <div className="pwd-details">
                  <div className="pwd-display">
                    <span className="pwd-label">Password</span>
                    <span className="pwd-dots">{data?.maskedPassword || '••••••••••••'}</span>
                  </div>
                  <div className="pwd-date-sub">
                    Last changed on {data?.passwordLastChanged || '-'}
                  </div>
                </div>
                <button className="btn-outline" onClick={() => setShowPasswordModal(true)}>
                  Change Password
                </button>
              </div>
            </div>

            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon">
                    <Shield size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Two-Factor Authentication (2FA)</h3>
                    <p>Add an extra layer of security to your account.</p>
                  </div>
                </div>
              </div>

              <div className="tfa-status-box">
                <div className="tfa-status-left">
                  <div className="tfa-circle">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 2px', fontSize: '14px', color: '#065F46' }}>
                      {twoFactor?.isEnabled ? '2FA is Enabled' : '2FA is Disabled'}
                    </h4>
                    <p style={{ margin: 0, fontSize: '12px', color: '#047857' }}>
                      {twoFactor?.isEnabled
                        ? 'Your account is protected with two-factor authentication.'
                        : 'Enable two-factor authentication for stronger protection.'}
                    </p>
                  </div>
                </div>
                <button
                  className="btn-outline"
                  style={{ background: 'white' }}
                  onClick={() => void handleToggle2fa()}
                >
                  {twoFactor?.isEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </button>
              </div>

              <div className="tfa-method" onClick={() => void handleToggle2fa()}>
                <div className="method-left">
                  <div className="method-icon">
                    <Lock size={16} color="#1A56DB" />
                  </div>
                  <div className="method-info">
                    <h4>Authenticator App</h4>
                    <p>Authenticator ({twoFactor?.authenticatorAppStatus || 'Not Configured'})</p>
                  </div>
                </div>
                <div className="method-right">
                  <span className={`badge-status ${twoFactor?.authenticatorAppEnabled ? 'enabled' : 'disabled'}`}>
                    {twoFactor?.authenticatorAppEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <ChevronRight size={16} color="#94A3B8" />
                </div>
              </div>

              <div className="tfa-method">
                <div className="method-left">
                  <div className="method-icon">
                    <Smartphone size={16} color="#1A56DB" />
                  </div>
                  <div className="method-info">
                    <h4>SMS Verification</h4>
                    <p>{twoFactor?.smsPhoneNumber || data?.mobileNumber || '-'}</p>
                  </div>
                </div>
                <div className="method-right">
                  <span className={`badge-status ${twoFactor?.smsVerificationEnabled ? 'enabled' : 'disabled'}`}>
                    {twoFactor?.smsVerificationEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <ChevronRight size={16} color="#94A3B8" />
                </div>
              </div>

              <div className="tfa-method" style={{ borderBottom: 'none' }}>
                <div className="method-left">
                  <div className="method-icon">
                    <FileText size={16} color="#1A56DB" />
                  </div>
                  <div className="method-info">
                    <h4>Backup Codes</h4>
                    <p>
                      {twoFactor?.backupCodesCount ?? 0} recovery codes available for emergency access
                    </p>
                  </div>
                </div>
                <div className="method-right">
                  <button
                    className="btn-outline"
                    style={{ fontSize: '12px', padding: '5px 12px' }}
                    onClick={() => setShowBackupModal(true)}
                  >
                    View Codes
                  </button>
                </div>
              </div>
            </div>

            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon">
                    <Lock size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Login History</h3>
                    <p>Recent login and security activity on your account.</p>
                  </div>
                </div>
              </div>

              <div className="table-responsive-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date &amp; Time</th>
                      <th>Device</th>
                      <th>Location</th>
                      <th>IP Address</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.loginHistory || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: '16px' }}>
                          No security activity recorded yet.
                        </td>
                      </tr>
                    ) : (
                      (data?.loginHistory || []).map((row, idx) => (
                        <tr key={`${row.dateTime}-${idx}`}>
                          <td>{row.dateTime}</td>
                          <td>
                            <strong>{row.device}</strong>
                          </td>
                          <td>{row.location}</td>
                          <td>{row.ipAddress}</td>
                          <td>
                            <span
                              className={
                                row.status === 'Successful' ? 'status-success' : 'status-fail'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="sec-right-col">
            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon">
                    <Monitor size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Active Sessions &amp; Devices</h3>
                    <p>Manage devices where you are currently logged in.</p>
                  </div>
                </div>
                <button className="btn-outline danger" onClick={() => void handleTerminateAll()}>
                  Terminate All
                </button>
              </div>

              {(data?.activeSessions || []).map((session) => (
                <div key={session.sessionId} className="device-item">
                  <div className="dev-left">
                    <div className="dev-icon">
                      {session.device.toLowerCase().includes('iphone') ||
                      session.device.toLowerCase().includes('android') ||
                      session.device.toLowerCase().includes('mobile') ? (
                        <Smartphone size={18} color="#475569" />
                      ) : (
                        <Monitor size={18} color="#475569" />
                      )}
                    </div>
                    <div className="dev-info">
                      <h4>{session.device}</h4>
                      <p>
                        {session.location} &middot; {session.ipAddress}
                      </p>
                    </div>
                  </div>
                  <div className="dev-right">
                    {session.isCurrentSession ? (
                      <span className="badge-current">Current Session</span>
                    ) : (
                      <button
                        className="btn-terminate"
                        onClick={() => void handleTerminateSession(session.sessionId)}
                      >
                        Terminate
                      </button>
                    )}
                    <MoreVertical size={16} color="#94A3B8" />
                  </div>
                </div>
              ))}
            </div>

            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon">
                    <Settings size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Security Settings</h3>
                    <p>Manage additional security preferences.</p>
                  </div>
                </div>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h4>Email notifications for new login</h4>
                  <p>Get notified when someone logs in to your account.</p>
                </div>
                <div
                  className={`toggle-switch ${prefs?.emailNotificationsForNewLogin ? 'on' : ''}`}
                  onClick={() => void handleTogglePreference('emailNotificationsForNewLogin')}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h4>Login alerts for unknown devices</h4>
                  <p>Receive alerts for unrecognized devices.</p>
                </div>
                <div
                  className={`toggle-switch ${prefs?.loginAlertsForUnknownDevices ? 'on' : ''}`}
                  onClick={() => void handleTogglePreference('loginAlertsForUnknownDevices')}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h4>Require 2FA for all logins</h4>
                  <p>Always require two-factor authentication.</p>
                </div>
                <div
                  className={`toggle-switch ${prefs?.require2faForAllLogins ? 'on' : ''}`}
                  onClick={() => void handleTogglePreference('require2faForAllLogins')}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h4>Auto logout for inactive sessions</h4>
                  <p>Automatically logout after 30 minutes of inactivity.</p>
                </div>
                <div
                  className={`toggle-switch ${prefs?.autoLogoutForInactiveSessions ? 'on' : ''}`}
                  onClick={() => void handleTogglePreference('autoLogoutForInactiveSessions')}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>
            </div>

            <div className="sec-card">
              <div className="sec-card-header">
                <div className="sec-header-left">
                  <div className="sec-icon" style={{ background: '#EFF6FF' }}>
                    <AlertTriangle size={18} color="#1A56DB" />
                  </div>
                  <div className="sec-title-area">
                    <h3>Account Actions</h3>
                    <p>Manage your account security.</p>
                  </div>
                </div>
              </div>

              <div className="actions-container" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  className="btn-outline"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  onClick={() => void handleDownloadActivity()}
                >
                  <Download size={16} color="#1A56DB" /> Download Account Activity
                </button>
                <button
                  className="btn-outline danger"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  onClick={() => void handleTerminateAll()}
                >
                  <LogOut size={16} /> Logout from All Devices
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showPasswordModal && (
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
            onSubmit={handlePasswordChangeSubmit}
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
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>Change Password</h3>
              <button type="button" onClick={() => setShowPasswordModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <input
                required
                type="password"
                placeholder="Current Password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                required
                type="password"
                minLength={8}
                placeholder="New Password (min 8 chars)"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                required
                type="password"
                minLength={8}
                placeholder="Confirm New Password"
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '18px' }}>
              <button type="button" className="btn-outline" onClick={() => setShowPasswordModal(false)}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-outline"
                disabled={submittingPwd}
                style={{ background: '#1A56DB', color: '#fff', borderColor: '#1A56DB' }}
              >
                {submittingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      {showBackupModal && (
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
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              width: '380px',
              maxWidth: '90vw',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F172A' }}>2FA Backup Status</h3>
              <button onClick={() => setShowBackupModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#475569' }}>
              {twoFactor?.isEnabled
                ? `Two-factor authentication is active with ${twoFactor.backupCodesCount} backup recovery slots configured.`
                : 'Enable 2FA first to generate recovery backup codes.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Security;
