import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ChevronRight,
  Monitor,
  Smartphone,
  Clock,
  RefreshCw,
  MapPin,
  Shield,
  AlertCircle,
  Lock,
  MoreVertical,
} from 'lucide-react';
import '../../style/profilestyle/ActiveDevices.css';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type { ActiveDevicesPageDto } from './profileApi';

const ActiveDevices: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'Active Devices' | 'Login Activity'>('Active Devices');
  const [data, setData] = useState<ActiveDevicesPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    try {
      const response = await fetchProfileJson<ActiveDevicesPageDto>(
        '/profile/devices',
        'Failed to load active devices.'
      );
      setData(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load active devices.');
    }
  }, []);

  useEffect(() => {
    void loadDevices();
    // Auto-refresh active devices list and heartbeat check every 8 seconds
    const interval = setInterval(() => {
      void loadDevices();
    }, 8000);
    return () => clearInterval(interval);
  }, [loadDevices]);

  const handleRevokeDevice = async (deviceId: string) => {
    setError(null);
    setStatusMessage(null);
    try {
      await fetchProfileJson<void>(
        `/profile/devices/${encodeURIComponent(deviceId)}`,
        'Failed to revoke device.',
        'DELETE'
      );
      setStatusMessage('Device access revoked.');
      await loadDevices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke device.');
    }
  };

  const activeCount = data?.activeDevicesCount ?? 0;
  const maxLimit = data?.maxDevicesLimit ?? 5;
  const usagePct = Math.min(100, Math.round((activeCount / Math.max(1, maxLimit)) * 100));

  return (
    <div className="devices-container">
      <Header />
      <main className="devices-main">
        <div className="breadcrumb">
          <span>Profile &amp; Settings</span>
          <ChevronRight size={14} />
          <span style={{ color: '#0F172A', fontWeight: 500 }}>Active Devices</span>
        </div>

        <div className="devices-header-area">
          <h1>Active Devices</h1>
          <p>View and manage devices that are currently or recently logged in to your account.</p>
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

        <div className="devices-tabs-row">
          <div className="devices-tabs">
            <button
              className={`d-tab ${activeTab === 'Active Devices' ? 'active' : ''}`}
              onClick={() => setActiveTab('Active Devices')}
            >
              <Monitor size={16} /> Active Devices
            </button>
            <button
              className={`d-tab ${activeTab === 'Login Activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('Login Activity')}
            >
              <Clock size={16} /> Login Activity
            </button>
          </div>
        </div>

        <div className="devices-content-grid">
          <div className="dev-left-col">
            {activeTab === 'Active Devices' && (
              <div className="dev-card">
                <div className="dev-card-header">
                  <div className="dev-card-title">
                    <h3>Your Devices</h3>
                    <p>These are the devices currently or recently logged in to your account.</p>
                  </div>
                  <button className="btn-refresh" onClick={() => void loadDevices()}>
                    <RefreshCw size={14} /> Refresh
                  </button>
                </div>

                <div>
                  {(data?.devices || []).map((dev) => {
                    const isActive = dev.status !== 'Inactive';
                    return (
                      <div key={dev.id} className="device-list-item">
                        <div className="d-icon">
                          {dev.deviceType === 'MOBILE' ? (
                            <Smartphone size={22} color="#1A56DB" />
                          ) : (
                            <Monitor size={22} color="#1A56DB" />
                          )}
                        </div>
                        <div className="d-info">
                          <h4>
                            {dev.name}{' '}
                            {dev.isCurrentDevice && (
                              <span className="badge-current">Current Device</span>
                            )}
                          </h4>
                          <p>{dev.osBrowser}</p>
                        </div>
                        <div className="d-location">
                          <div className="loc-row">
                            <MapPin size={14} color="#1A56DB" /> {dev.location}
                          </div>
                          <div className="d-meta">ID / IP: {dev.ipAddress}</div>
                        </div>
                        <div className="d-status-col">
                          {dev.status === 'Active Now' ? (
                            <span className="badge-active-now">Active Now</span>
                          ) : (
                            <>
                              <span className={`status-text ${isActive ? 'active' : 'inactive'}`}>
                                {dev.status}
                              </span>
                              {dev.lastActive && (
                                <span className="last-active">Last active: {dev.lastActive}</span>
                              )}
                            </>
                          )}
                        </div>
                        <div className="d-actions">
                          {dev.canRevoke && (
                            <button
                              className="btn-revoke"
                              onClick={() => void handleRevokeDevice(dev.id)}
                            >
                              Revoke
                            </button>
                          )}
                          <MoreVertical size={16} color="#94A3B8" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="dev-card">
              <div className="dev-card-header" style={{ borderBottom: 'none', paddingBottom: '8px' }}>
                <div className="dev-card-title" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <Clock size={18} color="#1A56DB" />
                  <div>
                    <h3>Recent Device Activity</h3>
                    <p>View the latest login activity on your account.</p>
                  </div>
                </div>
                <button className="btn-link" onClick={() => setActiveTab('Login Activity')}>
                  View All
                </button>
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
                    {(data?.recentActivity || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: '16px' }}>
                          No device activity recorded yet.
                        </td>
                      </tr>
                    ) : (
                      (data?.recentActivity || []).map((row, idx) => (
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

          <div className="dev-right-col">
            <div className="side-card">
              <div className="side-card-header">
                <Monitor size={18} color="#1A56DB" />
                <h4>Device Limit</h4>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: '12.5px', color: '#475569' }}>
                You can have up to {maxLimit} active devices at a time.
              </p>
              <div className="progress-container">
                <div className="progress-bar" style={{ width: `${usagePct}%` }}></div>
              </div>
              <div className="progress-text">
                {activeCount} / {maxLimit} devices in use
              </div>
            </div>

            <div className="side-card">
              <div className="side-card-header">
                <Shield size={18} color="#1A56DB" />
                <h4>Security Tips</h4>
              </div>
              <ul className="bullet-list">
                {(data?.securityTips && data.securityTips.length > 0
                  ? data.securityTips
                  : [
                      'Never share your login credentials or OTP with anyone.',
                      'Regularly revoke access from devices you no longer recognize.',
                      'Keep your browser and operating system up to date.',
                    ]
                ).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="side-card alert-card">
              <div className="side-card-header">
                <AlertCircle size={18} color="#EF4444" />
                <h4 style={{ color: '#B91C1C' }}>Suspicious Activity?</h4>
              </div>
              <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#7F1D1D', lineHeight: '1.5' }}>
                If you notice any unauthorized device or location, immediately revoke the device and change your password.
              </p>
              <button className="btn-danger-outline" onClick={() => navigate('/security')}>
                <Lock size={14} color="#EF4444" /> Change Password
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ActiveDevices;
