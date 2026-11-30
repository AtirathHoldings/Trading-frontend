import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Mail, Smartphone, Bell, Monitor,
  BarChart2, Handshake, Wallet, ArrowLeftRight, CheckCircle2,
  PieChart, TrendingUp, FileText, ShieldCheck, Lock, Settings, Clock, Moon, RotateCcw
} from 'lucide-react';
import '../../style/notificationstyle/notificationpreferences.css';
import { fetchPortfolioJson } from '../portfolio/portfolioApi';

interface NotificationChannelStatusDto {
  channel: string;
  title: string;
  description: string;
  isActive: boolean;
  icon: string;
}

interface NotificationPreferenceRowDto {
  id: string;
  title: string;
  description: string;
  icon: string;
  inApp: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  frequency: string;
}

interface FrequencyOptionDto {
  value: string;
  label: string;
  description: string;
}

interface QuietHoursDto {
  enabled: boolean;
  label: string;
  fromTime: string;
  toTime: string;
}

interface NotificationPreferencesResponseDto {
  channelStatuses: NotificationChannelStatusDto[];
  preferenceRows: NotificationPreferenceRowDto[];
  frequencyOptions: FrequencyOptionDto[];
  quietHours: QuietHoursDto;
}

const getRowVisual = (id: string): { icon: React.ReactNode; bg: string } => {
  switch (id) {
    case 'trade':
      return { icon: <BarChart2 size={16} color="#10b981" />, bg: '#d1fae5' };
    case 'negotiation':
      return { icon: <Handshake size={16} color="#f59e0b" />, bg: '#fef3c7' };
    case 'escrow':
      return { icon: <Wallet size={16} color="#3b82f6" />, bg: '#dbeafe' };
    case 'shareTransfer':
      return { icon: <ArrowLeftRight size={16} color="#8b5cf6" />, bg: '#ede9fe' };
    case 'settlement':
      return { icon: <CheckCircle2 size={16} color="#10b981" />, bg: '#d1fae5' };
    case 'portfolio':
      return { icon: <PieChart size={16} color="#f59e0b" />, bg: '#fef3c7' };
    case 'priceAlerts':
      return { icon: <TrendingUp size={16} color="#ef4444" />, bg: '#fee2e2' };
    case 'corporateActions':
      return { icon: <FileText size={16} color="#8b5cf6" />, bg: '#ede9fe' };
    case 'kyc':
      return { icon: <ShieldCheck size={16} color="#475569" />, bg: '#f1f5f9' };
    case 'accountSecurity':
      return { icon: <Lock size={16} color="#3b82f6" />, bg: '#dbeafe' };
    default:
      return { icon: <Settings size={16} color="#475569" />, bg: '#f1f5f9' };
  }
};

const getChannelIcon = (channel: string) => {
  switch (channel.toUpperCase()) {
    case 'EMAIL':
      return <Mail size={20} />;
    case 'SMS':
      return <Smartphone size={20} />;
    case 'PUSH':
      return <Bell size={20} />;
    default:
      return <Monitor size={20} />;
  }
};

const NotificationPreferences = () => {
  const navigate = useNavigate();
  const [channelStatuses, setChannelStatuses] = useState<NotificationChannelStatusDto[]>([]);
  const [prefs, setPrefs] = useState<NotificationPreferenceRowDto[]>([]);
  const [frequencyOptions, setFrequencyOptions] = useState<FrequencyOptionDto[]>([]);
  const [quietHours, setQuietHours] = useState<QuietHoursDto>({
    enabled: false,
    label: 'Stop non-critical notifications during specific hours.',
    fromTime: '10:00 PM',
    toTime: '06:00 AM',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const applyResponse = (res: NotificationPreferencesResponseDto) => {
    setChannelStatuses(res.channelStatuses || []);
    setPrefs(res.preferenceRows || []);
    setFrequencyOptions(res.frequencyOptions || []);
    if (res.quietHours) {
      setQuietHours(res.quietHours);
    }
  };

  const loadPreferences = useCallback(async () => {
    setError('');
    try {
      const res = await fetchPortfolioJson<NotificationPreferencesResponseDto>(
        '/notifications/preferences',
        'Failed to load notification preferences'
      );
      applyResponse(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load notification preferences');
    }
  }, []);

  useEffect(() => {
    void loadPreferences();
  }, [loadPreferences]);

  const toggleSwitch = (id: string, field: 'inApp' | 'email' | 'sms' | 'push') => {
    setStatusMessage('');
    setPrefs((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p)));
  };

  const changeFreq = (id: string, newFreq: string) => {
    setStatusMessage('');
    setPrefs((prev) => prev.map((p) => (p.id === id ? { ...p, frequency: newFreq } : p)));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    setStatusMessage('');
    try {
      const res = await fetchPortfolioJson<NotificationPreferencesResponseDto>(
        '/notifications/preferences',
        'Failed to save notification preferences',
        'PUT',
        { preferenceRows: prefs, quietHours }
      );
      applyResponse(res);
      setStatusMessage('Notification preferences saved successfully.');
    } catch (err: any) {
      setError(err?.message || 'Unable to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    setStatusMessage('');
    try {
      const res = await fetchPortfolioJson<NotificationPreferencesResponseDto>(
        '/notifications/preferences/reset',
        'Failed to reset notification preferences',
        'POST'
      );
      applyResponse(res);
      setStatusMessage('Preferences reset to default settings.');
    } catch (err: any) {
      setError(err?.message || 'Unable to reset preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="np-page">
      <Header />
      <div className="np-content">
        {/* Page Title */}
        <div className="np-header">
          <h1>Notification Preferences</h1>
          <p>Manage how and when you want to receive notifications. Stay informed about the activities that matter to you.</p>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {statusMessage && (
          <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#047857', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {statusMessage}
          </div>
        )}

        {/* Top Cards */}
        <div className="np-top-cards">
          {channelStatuses.map((ch) => (
            <div className="np-global-card" key={ch.channel}>
              <div className="np-gc-icon blue">{getChannelIcon(ch.channel)}</div>
              <div className="np-gc-info">
                <div className="np-gc-title">{ch.title}</div>
                <div className={`np-gc-status ${ch.isActive ? 'active' : ''}`} style={!ch.isActive ? { color: '#64748b' } : undefined}>
                  <CheckCircle2 size={12} /> {ch.isActive ? 'Active' : 'Disabled'}
                </div>
                <div className="np-gc-desc">{ch.description}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="np-main-layout">
          {/* Main Table */}
          <div className="np-table-container">
            <div className="np-table-inner">
            <div className="np-table-header">
              <div className="np-th-title">
                <div className="np-th-main">Notification Type</div>
                <div className="np-th-sub">Choose which activities you want to be notified about</div>
              </div>
              <div className="np-th-col">In-App<br /><Bell size={14} /></div>
              <div className="np-th-col">Email<br /><Mail size={14} /></div>
              <div className="np-th-col">SMS<br /><Smartphone size={14} /></div>
              <div className="np-th-col">Push<br /><Smartphone size={14} /></div>
              <div className="np-th-freq">Frequency</div>
            </div>

            <div className="np-table-body">
              {prefs.length === 0 ? (
                <div style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                  No preferences found.
                </div>
              ) : (
                prefs.map((p) => {
                  const visual = getRowVisual(p.id);
                  const freqList = frequencyOptions.length
                    ? frequencyOptions
                    : [
                        { value: 'Instant', label: 'Instant', description: '' },
                        { value: 'Daily Summary', label: 'Daily Summary', description: '' },
                        { value: 'Weekly Summary', label: 'Weekly Summary', description: '' },
                        { value: 'As it happens', label: 'As it happens', description: '' },
                      ];
                  return (
                    <div className="np-tr" key={p.id}>
                      <div className="np-td-type">
                        <div className="np-td-icon" style={{ backgroundColor: visual.bg }}>{visual.icon}</div>
                        <div className="np-td-info">
                          <div className="np-td-title">{p.title}</div>
                          <div className="np-td-desc">{p.description}</div>
                        </div>
                      </div>
                      <div className="np-td-toggle">
                        <div className={`np-toggle ${p.inApp ? 'active' : ''}`} onClick={() => toggleSwitch(p.id, 'inApp')}>
                          <div className="np-toggle-knob"></div>
                        </div>
                      </div>
                      <div className="np-td-toggle">
                        <div className={`np-toggle ${p.email ? 'active' : ''}`} onClick={() => toggleSwitch(p.id, 'email')}>
                          <div className="np-toggle-knob"></div>
                        </div>
                      </div>
                      <div className="np-td-toggle">
                        <div className={`np-toggle ${p.sms ? 'active' : ''}`} onClick={() => toggleSwitch(p.id, 'sms')}>
                          <div className="np-toggle-knob"></div>
                        </div>
                      </div>
                      <div className="np-td-toggle">
                        <div className={`np-toggle ${p.push ? 'active' : ''}`} onClick={() => toggleSwitch(p.id, 'push')}>
                          <div className="np-toggle-knob"></div>
                        </div>
                      </div>
                      <div className="np-td-freq">
                        <select
                          className="np-freq-select"
                          value={p.frequency}
                          onChange={(e) => changeFreq(p.id, e.target.value)}
                        >
                          {freqList.map((f) => (
                            <option key={f.value} value={f.value}>{f.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="np-sidebar">
            <div className="np-sidebar-card">
              <div className="np-sb-title">
                <Monitor size={16} /> Notification Channels
              </div>
              <div className="np-sb-list">
                {channelStatuses.map((ch) => (
                  <div className="np-sb-item" key={ch.channel}>
                    <div className="np-sb-icon blue-light">{getChannelIcon(ch.channel)}</div>
                    <div className="np-sb-info">
                      <div className="np-sb-item-title">{ch.title}</div>
                      <div className="np-sb-item-desc">{ch.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="np-sidebar-card">
              <div className="np-sb-title">
                <Clock size={16} /> Frequency Options
              </div>
              <div className="np-sb-list">
                {frequencyOptions.map((opt, idx) => (
                  <div className={`np-sb-info ${idx > 0 ? 'mt-3' : ''}`} key={opt.value}>
                    <div className="np-sb-item-title">{opt.label}</div>
                    <div className="np-sb-item-desc">{opt.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="np-sidebar-card">
              <div className="np-sb-header-row">
                <div className="np-sb-title mb-0">
                  <Moon size={16} /> Quiet Hours
                </div>
                <div
                  className={`np-toggle ${quietHours.enabled ? 'active' : ''}`}
                  onClick={() => {
                    setStatusMessage('');
                    setQuietHours((q) => ({ ...q, enabled: !q.enabled }));
                  }}
                >
                  <div className="np-toggle-knob"></div>
                </div>
              </div>
              <div className="np-sb-item-desc mb-3">
                {quietHours.label || 'Stop non-critical notifications during specific hours.'}
              </div>
              <div className="np-time-inputs">
                <div className="np-time-label">From</div>
                <select
                  className="np-time-input"
                  value={quietHours.fromTime}
                  onChange={(e) => setQuietHours((q) => ({ ...q, fromTime: e.target.value }))}
                  style={{ border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}
                >
                  <option value="09:00 PM">09:00 PM</option>
                  <option value="10:00 PM">10:00 PM</option>
                  <option value="11:00 PM">11:00 PM</option>
                </select>
                <div className="np-time-label">To</div>
                <select
                  className="np-time-input"
                  value={quietHours.toTime}
                  onChange={(e) => setQuietHours((q) => ({ ...q, toTime: e.target.value }))}
                  style={{ border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}
                >
                  <option value="06:00 AM">06:00 AM</option>
                  <option value="07:00 AM">07:00 AM</option>
                  <option value="08:00 AM">08:00 AM</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="np-bottom-actions">
          <button className="np-btn-reset" type="button" disabled={saving} onClick={() => void handleReset()}>
            <RotateCcw size={16} /> Reset to Default
          </button>
          <div className="np-action-right">
            <button className="np-btn-cancel" type="button" onClick={() => navigate('/notifications')}>Cancel</button>
            <button className="np-btn-save" type="button" disabled={saving} onClick={() => void handleSave()}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;
