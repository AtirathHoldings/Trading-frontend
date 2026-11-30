import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BellOff,
  Building2,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  Handshake,
  MoreVertical,
  RefreshCw,
  Repeat,
  Settings,
  Shield,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/memberdashboardstyle/transactions.css';
import '../../style/notificationstyle/notifications.css';
import logoFull from '../../assets/images/logo-full.png';
import { fetchPortfolioJson } from '../portfolio/portfolioApi';

interface NotificationSummaryCounts {
  totalNotifications: number;
  unread: number;
  tradeRelated: number;
  orderUpdates: number;
  negotiations: number;
  escrow: number;
  companyUpdates: number;
  system: number;
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  category: string;
  timeAgo: string;
  timestampFormatted: string;
  unread: boolean;
  iconType: string;
  route: string;
  persisted: boolean;
}

interface MemberNotificationsData {
  userId: number;
  memberId: string;
  userName: string;
  asOfFormatted: string;
  activeCategory: string;
  totalCount: number;
  unreadCount: number;
  categoryCounts: Record<string, number>;
  summary: NotificationSummaryCounts;
  items: NotificationItem[];
}

const NOTIFICATION_TABS = [
  'All',
  'Unread',
  'Trade',
  'Orders',
  'Negotiations',
  'Escrow',
  'Account',
  'System',
] as const;

const renderNotificationVisual = (
  iconType: string
): { icon: React.ReactNode; bgColor: string } => {
  switch (iconType) {
    case 'order':
      return { icon: <ShoppingCart size={20} color="#ef4444" />, bgColor: '#fee2e2' };
    case 'kyc':
      return { icon: <FileText size={20} color="#f59e0b" />, bgColor: '#fef3c7' };
    case 'negotiation':
      return { icon: <Handshake size={20} color="#22c55e" />, bgColor: '#dcfce7' };
    case 'escrow':
      return { icon: <Shield size={20} color="#8b5cf6" />, bgColor: '#ede9fe' };
    case 'announcement':
      return { icon: <Building2 size={20} color="#3b82f6" />, bgColor: '#eff6ff' };
    case 'trade-up':
      return { icon: <ArrowUp size={20} color="#22c55e" />, bgColor: '#dcfce7' };
    case 'trade-down':
      return { icon: <ArrowDown size={20} color="#ef4444" />, bgColor: '#fee2e2' };
    case 'transfer':
      return { icon: <Repeat size={20} color="#a855f7" />, bgColor: '#f3e8ff' };
    case 'shield':
      return { icon: <Shield size={20} color="#3b82f6" />, bgColor: '#eff6ff' };
    default:
      return { icon: <Settings size={20} color="#64748b" />, bgColor: '#f1f5f9' };
  }
};

const Notifications: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);

  const [data, setData] = useState<MemberNotificationsData | null>(null);
  const [mutating, setMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);

  const triggerReload = useCallback(() => {
    setError(null);
    setRefreshNonce((prev) => prev + 1);
  }, []);

  const handleTabChange = useCallback((nextTab: string) => {
    setOpenMenuId(null);
    setActiveTab(nextTab);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      try {
        const result = await fetchPortfolioJson<MemberNotificationsData>(
          `/notifications/member?category=${encodeURIComponent(activeTab)}`,
          'Failed to load notifications.'
        );
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Unable to load notifications.');
        }
      }
    };

    void loadNotifications();
    return () => {
      cancelled = true;
    };
  }, [activeTab, refreshNonce]);

  const handleMarkAsRead = async (item: NotificationItem) => {
    setOpenMenuId(null);
    if (!item.unread || mutating) return;
    setMutating(true);
    setError(null);
    try {
      await fetchPortfolioJson<string>(
        `/notifications/member/${encodeURIComponent(item.id)}/read`,
        'Failed to mark notification as read.',
        'PATCH'
      );
      window.dispatchEvent(new Event('notificationsUpdated'));
      setRefreshNonce((prev) => prev + 1);
    } catch (err: any) {
      setError(err?.message || 'Failed to mark notification as read.');
    } finally {
      setMutating(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    if ((data?.unreadCount ?? 0) === 0 || mutating) return;
    setMutating(true);
    setError(null);
    try {
      await fetchPortfolioJson<string>(
        '/notifications/member/mark-all-read',
        'Failed to mark all notifications as read.',
        'POST'
      );
      window.dispatchEvent(new Event('notificationsUpdated'));
      setRefreshNonce((prev) => prev + 1);
    } catch (err: any) {
      setError(err?.message || 'Failed to mark all notifications as read.');
    } finally {
      setMutating(false);
    }
  };

  const handleRemove = async (item: NotificationItem) => {
    setOpenMenuId(null);
    if (mutating) return;
    setMutating(true);
    setError(null);
    try {
      await fetchPortfolioJson<string>(
        `/notifications/member/${encodeURIComponent(item.id)}`,
        'Failed to remove notification.',
        'DELETE'
      );
      window.dispatchEvent(new Event('notificationsUpdated'));
      setRefreshNonce((prev) => prev + 1);
    } catch (err: any) {
      setError(err?.message || 'Failed to remove notification.');
    } finally {
      setMutating(false);
    }
  };

  const handleOpenNotification = async (item: NotificationItem) => {
    if (item.unread) {
      void handleMarkAsRead(item);
    }
    navigate(item.route || '/dashboard');
  };

  const categoryCounts = data?.categoryCounts ?? {};
  const summary = data?.summary;
  const items = data?.items ?? [];

  return (
    <div className="dashboard-container" onClick={() => openMenuId && setOpenMenuId(null)}>
      <Header />
      <div className="t-main-content">
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '10px 14px',
              borderRadius: '10px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={triggerReload}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                color: '#991b1b',
                border: '1px solid #fca5a5',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={12} />
              Retry
            </button>
          </div>
        )}

        {/* Date */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            marginBottom: '8px',
          }}
        >
          <div style={{ fontSize: '13px', color: '#64748b' }}>
            {data?.asOfFormatted ?? 'Live'}
          </div>
        </div>

        {/* Page Header */}
        <div className="t-header notif-header">
          <div>
            <h1 className="notif-page-title">
              Notifications
            </h1>
            <p className="notif-page-desc">
              Stay updated with all important updates, activities and alerts related to your investments.
            </p>
          </div>
          <button
            type="button"
            className="notif-settings-btn"
            onClick={() => navigate('/notification-preferences')}
          >
            <Settings size={14} /> Notification Settings
          </button>
        </div>

        {/* Main Layout Grid */}
        <div className="t-layout-grid notif-layout-grid">
          {/* Left Column */}
          <div className="t-left-col">
            <div className="t-main-card" style={{ padding: 0 }}>
              {/* Tabs */}
              <div className="notif-tabs">
                {NOTIFICATION_TABS.map((tabName) => {
                  const count = categoryCounts[tabName] ?? 0;
                  return (
                    <button
                      type="button"
                      key={tabName}
                      className={`notif-tab ${activeTab === tabName ? 'active' : ''}`}
                      onClick={() => handleTabChange(tabName)}
                    >
                      {tabName} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Notifications List */}
              <div className="notif-list">
                {items.length === 0 ? (
                  <div style={{ padding: '48px 24px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                    No notifications found in {activeTab}.
                  </div>
                ) : (
                  items.map((item) => {
                    const visual = renderNotificationVisual(item.iconType);
                    const isMenuOpen = openMenuId === item.id;

                    return (
                      <div
                        key={item.id}
                        className="notif-item"
                        style={{ cursor: 'pointer', position: 'relative' }}
                        onClick={() => void handleOpenNotification(item)}
                      >
                        <div className="notif-icon" style={{ backgroundColor: visual.bgColor }}>
                          {visual.icon}
                        </div>
                        <div className="notif-content">
                          <div className="notif-title">{item.title}</div>
                          <div className="notif-desc">{item.desc}</div>
                        </div>
                        <div className="notif-meta" onClick={(e) => e.stopPropagation()}>
                          <span className="notif-time" title={item.timestampFormatted}>
                            {item.timeAgo}
                          </span>
                          {item.unread && <span className="notif-unread-dot"></span>}
                          <div style={{ position: 'relative' }}>
                            <button
                              type="button"
                              aria-label={`Actions for ${item.title}`}
                              className="notif-more-btn"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                              }
                            >
                              <MoreVertical size={16} />
                            </button>
                            {isMenuOpen && (
                              <div
                                style={{
                                  position: 'absolute',
                                  right: 0,
                                  top: '110%',
                                  background: '#ffffff',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '8px',
                                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                                  minWidth: '155px',
                                  zIndex: 30,
                                  padding: '6px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => void handleOpenNotification(item)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    padding: '8px 10px',
                                    background: 'none',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    color: '#0f172a',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <ExternalLink size={13} /> Open Section
                                </button>
                                {item.unread && (
                                  <button
                                    type="button"
                                    disabled={mutating}
                                    onClick={() => void handleMarkAsRead(item)}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      width: '100%',
                                      padding: '8px 10px',
                                      background: 'none',
                                      border: 'none',
                                      borderRadius: '6px',
                                      fontSize: '12px',
                                      color: '#2563eb',
                                      cursor: 'pointer',
                                      textAlign: 'left',
                                    }}
                                  >
                                    <Check size={13} /> Mark as Read
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={mutating}
                                  onClick={() => void handleRemove(item)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    padding: '8px 10px',
                                    background: 'none',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    color: '#dc2626',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <Trash2 size={13} /> Dismiss
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="t-right-col">
            {/* Notification Summary */}
            <div className="t-widget" style={{ padding: '24px' }}>
              <div className="notif-widget-title" style={{ marginBottom: '20px' }}>
                Notification Summary
              </div>

              <div className="notif-summary-list">
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <Bell size={16} className="notif-summary-icon blue" /> Total Notifications
                  </div>
                  <div className="notif-summary-val">
                    {summary?.totalNotifications ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <div className="notif-summary-dot blue"></div> Unread
                  </div>
                  <div className="notif-summary-val">
                    {summary?.unread ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <ArrowUp size={16} className="notif-summary-icon green" /> Trade Related
                  </div>
                  <div className="notif-summary-val">
                    {summary?.tradeRelated ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <FileText size={16} className="notif-summary-icon orange" /> Order Updates
                  </div>
                  <div className="notif-summary-val">
                    {summary?.orderUpdates ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <Handshake size={16} className="notif-summary-icon purple" /> Negotiations
                  </div>
                  <div className="notif-summary-val">
                    {summary?.negotiations ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <Shield size={16} className="notif-summary-icon pink" /> Escrow
                  </div>
                  <div className="notif-summary-val">
                    {summary?.escrow ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <Building2 size={16} className="notif-summary-icon blue" /> Company Updates
                  </div>
                  <div className="notif-summary-val">
                    {summary?.companyUpdates ?? 0}
                  </div>
                </div>
                <div className="notif-summary-item">
                  <div className="notif-summary-label">
                    <Settings size={16} className="notif-summary-icon gray" /> System
                  </div>
                  <div className="notif-summary-val">
                    {summary?.system ?? 0}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="t-widget" style={{ padding: '24px' }}>
              <div className="notif-widget-title" style={{ marginBottom: '16px' }}>
                Quick Actions
              </div>

              <div className="notif-quick-actions">
                <div
                  className="notif-action-item"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate('/notification-preferences')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/notification-preferences');
                    }
                  }}
                >
                  <div className="notif-action-icon-wrapper">
                    <Settings size={20} />
                  </div>
                  <div className="notif-action-text">
                    <div className="notif-action-title">Notification Settings</div>
                    <div className="notif-action-desc">Manage your notification preferences</div>
                  </div>
                  <div className="notif-action-arrow">
                    <ChevronRight size={16} />
                  </div>
                </div>

                <div
                  className="notif-action-item"
                  role="button"
                  tabIndex={0}
                  onClick={() => void handleMarkAllAsRead()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleMarkAllAsRead();
                    }
                  }}
                  style={{
                    opacity: mutating || (data?.unreadCount ?? 0) === 0 ? 0.65 : 1,
                  }}
                >
                  <div className="notif-action-icon-wrapper">
                    <BellOff size={20} />
                  </div>
                  <div className="notif-action-text">
                    <div className="notif-action-title">
                      {mutating ? 'Marking Read...' : 'Mark All as Read'}
                    </div>
                    <div className="notif-action-desc">
                      {(data?.unreadCount ?? 0) > 0
                        ? `Clear ${data?.unreadCount} unread notification(s)`
                        : 'All notifications are read'}
                    </div>
                  </div>
                  <div className="notif-action-arrow">
                    <ChevronRight size={16} />
                  </div>
                </div>
              </div>
            </div>

            {/* Stay Informed Banner */}
            <div className="notif-banner">
              <div className="notif-banner-content">
                <div className="notif-banner-title">
                  Stay Informed
                  <br />
                  Stay Ahead
                </div>
                <div className="notif-banner-desc">
                  Get real-time updates on your investments and opportunities across Atirath Group.
                </div>
                <button
                  type="button"
                  className="notif-banner-btn"
                  onClick={() => navigate('/notification-preferences')}
                >
                  View Settings →
                </button>
              </div>
              <div className="notif-banner-icon">
                <Bell size={64} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support Modal */}
      {showSupportModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSupportModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '400px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              Member Support Desk
            </h3>
            <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>
              Reach out with your Member ID (<strong>{data?.memberId ?? 'Member'}</strong>) at{' '}
              <strong>support@atirathgroup.com</strong> for assistance with alerts or transactions.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
