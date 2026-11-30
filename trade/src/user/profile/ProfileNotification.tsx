import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import {
  CheckCircle2,
  Bell,
  AtSign,
  Monitor,
  Check,
  Search,
  MoreVertical,
  FileText,
  Handshake,
  AlertCircle,
  User,
  Settings,
  Lock,
  Mail,
} from 'lucide-react';
import '../../style/profilestyle/Notifications.css';
import '../../style/profilestyle/Profile.css';
import ProfileHeroCard from './ProfileHeroCard';
import { fetchProfileJson } from './profileApi';
import type {
  NotificationChannelsDto,
  NotificationPreferencesDto,
  ProfileNotificationsPageDto,
} from './profileApi';

const ProfileNotification: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'UNREAD' | 'MENTIONS' | 'SYSTEM_UPDATES'>('ALL');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [data, setData] = useState<ProfileNotificationsPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setError(null);
    try {
      const qs = new URLSearchParams();
      qs.set('tab', activeTab);
      if (search.trim()) qs.set('search', search.trim());
      if (typeFilter !== 'ALL') qs.set('type', typeFilter);
      const response = await fetchProfileJson<ProfileNotificationsPageDto>(
        `/profile/notifications?${qs.toString()}`,
        'Failed to load notifications.'
      );
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications.');
    }
  }, [activeTab, search, typeFilter]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await fetchProfileJson<void>('/profile/notifications/read-all', 'Failed to mark all as read.', 'PUT');
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark all as read.');
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await fetchProfileJson<void>(`/profile/notifications/${encodeURIComponent(id)}/read`, 'Failed to mark as read.', 'PUT');
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark as read.');
    }
  };

  const handleTogglePref = async (key: keyof NotificationPreferencesDto) => {
    if (!data?.preferences) return;
    const updated: NotificationPreferencesDto = {
      ...data.preferences,
      [key]: !data.preferences[key],
    };
    try {
      await fetchProfileJson<NotificationPreferencesDto>(
        '/profile/notifications/preferences',
        'Failed to update notification preferences.',
        'PUT',
        updated
      );
      setData({ ...data, preferences: updated });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update notification preferences.');
    }
  };

  const handleToggleChannel = async (key: keyof NotificationChannelsDto) => {
    if (!data?.channels) return;
    const updated: NotificationChannelsDto = {
      ...data.channels,
      [key]: !data.channels[key],
    };
    try {
      await fetchProfileJson<NotificationChannelsDto>(
        '/profile/notifications/channels',
        'Failed to update notification channels.',
        'PUT',
        updated
      );
      setData({ ...data, channels: updated });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update notification channels.');
    }
  };

  const renderIcon = (type: string) => {
    const t = (type || '').toUpperCase();
    if (t.includes('TRADE')) return { bg: '#DCFCE7', color: '#16A34A', icon: <FileText size={18} /> };
    if (t.includes('NEGOTIATION')) return { bg: '#F3E8FF', color: '#9333EA', icon: <Handshake size={18} /> };
    if (t.includes('SETTLEMENT') || t.includes('ESCROW')) return { bg: '#FFEDD5', color: '#EA580C', icon: <CheckCircle2 size={18} /> };
    if (t.includes('KYC')) return { bg: '#FEE2E2', color: '#EF4444', icon: <AlertCircle size={18} /> };
    if (t.includes('SECURITY')) return { bg: '#FEF9C3', color: '#CA8A04', icon: <Lock size={18} /> };
    if (t.includes('MEMBER')) return { bg: '#EFF6FF', color: '#2563EB', icon: <User size={18} /> };
    return { bg: '#F1F5F9', color: '#475569', icon: <Settings size={18} /> };
  };

  const prefs = data?.preferences;
  const channels = data?.channels;

  return (
    <div className="notif-container">
      <Header />
      <main className="notif-main">
        <div className="notif-header-area">
          <h1>Notifications</h1>
          <p>Stay updated with important activities, alerts and updates related to your account.</p>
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

        <ProfileHeroCard profile={data} compact />

        <div className="notif-tabs-row">
          <div className="notif-tabs">
            <button className={`n-tab ${activeTab === 'ALL' ? 'active' : ''}`} onClick={() => setActiveTab('ALL')}>
              <Bell size={16} /> All Notifications
            </button>
            <button className={`n-tab ${activeTab === 'UNREAD' ? 'active' : ''}`} onClick={() => setActiveTab('UNREAD')}>
              <CheckCircle2 size={16} /> Unread {(data?.unreadCount ?? 0) > 0 && <span className="red-dot"></span>}
            </button>
            <button className={`n-tab ${activeTab === 'MENTIONS' ? 'active' : ''}`} onClick={() => setActiveTab('MENTIONS')}>
              <AtSign size={16} /> Mentions
            </button>
            <button className={`n-tab ${activeTab === 'SYSTEM_UPDATES' ? 'active' : ''}`} onClick={() => setActiveTab('SYSTEM_UPDATES')}>
              <Monitor size={16} /> System Updates
            </button>
          </div>
          <button className="btn-mark-read" onClick={() => void handleMarkAllRead()}>
            <Check size={16} /> Mark All as Read
          </button>
        </div>

        <div className="notif-content-grid">
          <div className="notif-left-col">
            <div className="notif-list-card">
              <div className="notif-list-header">
                <div className="nl-title">
                  <h3>All Notifications</h3>
                  <p>View all your notifications and stay updated.</p>
                </div>
                <div className="nl-filters">
                  <div className="search-box">
                    <Search size={14} color="#94A3B8" />
                    <input
                      type="text"
                      placeholder="Search notifications..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <select className="type-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="ALL">All Types</option>
                    <option value="TRADE">Trade</option>
                    <option value="NEGOTIATION">Negotiation</option>
                    <option value="SETTLEMENT">Settlement</option>
                    <option value="SYSTEM">System</option>
                  </select>
                </div>
              </div>

              <div className="notif-items">
                {(data?.notifications || []).length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    No notifications to display.
                  </div>
                ) : (
                  (data?.notifications || []).map((item) => {
                    const iconMeta = renderIcon(item.type);
                    return (
                      <div
                        key={item.id}
                        className={`notif-item ${item.isUnread ? 'unread' : ''}`}
                        onClick={() => item.isUnread && void handleMarkRead(item.id)}
                        style={{ cursor: item.isUnread ? 'pointer' : 'default' }}
                      >
                        {item.isUnread ? <div className="unread-dot"></div> : <div></div>}
                        <div className="n-icon-box" style={{ background: iconMeta.bg, color: iconMeta.color }}>
                          {iconMeta.icon}
                        </div>
                        <div className="n-info">
                          <h4>{item.title}</h4>
                          <p>{item.message}</p>
                        </div>
                        <div className="n-time">{item.timeAgo}</div>
                        <MoreVertical size={16} color="#94A3B8" style={{ marginTop: '2px' }} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="notif-right-col">
            <div className="pref-card">
              <div className="pref-card-header">
                <Settings size={18} color="#1A56DB" style={{ marginTop: '2px' }} />
                <div>
                  <h4>Notification Preferences</h4>
                  <p>Choose what notifications you want to receive.</p>
                </div>
              </div>

              {(
                [
                  ['tradeNotifications', 'Trade Notifications', 'Order updates, trade confirmations, settlement alerts'],
                  ['negotiationMessages', 'Negotiation Messages', 'New messages, mentions, negotiation updates'],
                  ['settlementUpdates', 'Settlement Updates', 'Payouts, refunds, payment confirmations'],
                  ['kycCompliance', 'KYC & Compliance', 'Verification updates, document expiry reminders'],
                  ['memberRequests', 'Member Requests', 'New member requests, status updates'],
                  ['systemUpdates', 'System Updates', 'Platform announcements, new features'],
                  ['securityAlerts', 'Security Alerts', 'Login alerts, suspicious activity, password changes'],
                  ['marketingCommunications', 'Marketing Communications', 'Product updates, newsletters, offers'],
                ] as const
              ).map(([key, title, desc]) => (
                <div key={key} className="pref-item">
                  <div className="pref-info">
                    <h5>{title}</h5>
                    <p>{desc}</p>
                  </div>
                  <div
                    className={`toggle-switch ${prefs?.[key] ? 'on' : ''}`}
                    onClick={() => void handleTogglePref(key)}
                  >
                    <div className="toggle-knob"></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pref-card">
              <div className="pref-card-header">
                <Mail size={18} color="#1A56DB" style={{ marginTop: '2px' }} />
                <div>
                  <h4>Notification Channels</h4>
                  <p>Choose how you want to receive notifications.</p>
                </div>
              </div>

              {(
                [
                  ['inApp', 'In-App Notifications', 'Receive notifications within the platform'],
                  ['email', 'Email Notifications', 'Receive notifications via email'],
                  ['sms', 'SMS Notifications', 'Receive important alerts via SMS'],
                ] as const
              ).map(([key, title, desc]) => (
                <div key={key} className="pref-item">
                  <div className="pref-info">
                    <h5>{title}</h5>
                    <p>{desc}</p>
                  </div>
                  <div
                    className={`toggle-switch ${channels?.[key] ? 'on' : ''}`}
                    onClick={() => void handleToggleChannel(key)}
                  >
                    <div className="toggle-knob"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfileNotification;
