import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Bell,
  MessageCircle,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Search,
  Check,
  Handshake,
  FileText,
  XCircle,
  Info,
  ArrowRight,
  Mail,
} from 'lucide-react';
import Header from '../../components/Header';
import logoImg from '../../assets/logo.jpg';
import logoFull from '../../assets/images/logo-full.png';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiationnotification.css';
import {
  acceptNegotiationOffer,
  fetchNegotiationNotifications,
  markAllNegotiationNotificationsRead,
  markNegotiationNotificationRead,
  markNegotiationNotificationUnread,
  type NegotiationNotificationItemDto,
  type NegotiationNotificationsPageDto,
  rememberNegotiationNo,
} from './negotiationApi';

const CompanyLogo = ({ symbol, src }: { symbol?: string; src?: string }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={symbol || 'Company'}
        style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
      />
    );
  }
  const sym = (symbol || 'A').toUpperCase();
  const palette: Record<string, string> = {
    FVT: '#22c55e',
    GEM: '#ef4444',
    CSI: '#1e293b',
    TEB: '#3b82f6',
    ROHE: '#f59e0b',
  };
  return (
    <div
      style={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor: palette[sym] || '#64748b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 'bold',
      }}
    >
      {sym.charAt(0)}
    </div>
  );
};

const TAB_TO_CATEGORY: Record<string, string> = {
  All: 'ALL',
  Unread: 'UNREAD',
  Offers: 'OFFERS',
  'Counter Offers': 'COUNTER_OFFERS',
  Agreements: 'AGREEMENTS',
  Reminders: 'REMINDERS',
  System: 'SYSTEM',
};

const renderNotifIcon = (item: NegotiationNotificationItemDto) => {
  switch (item.icon) {
    case 'HANDSHAKE':
      return { cls: 'nn-bg-green nn-c-green', icon: <Handshake size={20} /> };
    case 'CLOCK':
      return { cls: 'nn-bg-orange nn-c-orange', icon: <Clock size={20} /> };
    case 'DOCUMENT':
      return { cls: 'nn-bg-blue nn-c-blue', icon: <FileText size={20} /> };
    case 'BELL':
      return { cls: 'nn-bg-purple nn-c-purple', icon: <Bell size={20} /> };
    case 'CROSS':
      return { cls: 'nn-bg-red nn-c-red', icon: <XCircle size={20} /> };
    case 'INFO':
      return { cls: '', style: { backgroundColor: '#f1f5f9', color: '#64748b' }, icon: <Info size={20} /> };
    default:
      return { cls: 'nn-bg-blue nn-c-blue', icon: <ArrowRightLeft size={20} /> };
  }
};

const NegotiationNotification: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined);

  const [pageData, setPageData] = useState<NegotiationNotificationsPageDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadNotifications = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchNegotiationNotifications({
        category: TAB_TO_CATEGORY[activeTab] || 'ALL',
        search: debouncedSearch,
        selectedId,
      });
      setPageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    }
  }, [activeTab, debouncedSearch, selectedId]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setError(null);
    try {
      await markAllNegotiationNotificationsRead();
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark all as read.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleRead = async (notif: NegotiationNotificationItemDto) => {
    if (actionBusy) return;
    setActionBusy(true);
    setError(null);
    try {
      if (notif.unread) {
        await markNegotiationNotificationRead(notif.id);
      } else {
        await markNegotiationNotificationUnread(notif.id);
      }
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update read status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAcceptFromNotif = async (negNo: string) => {
    if (actionBusy || !negNo) return;
    setActionBusy(true);
    setError(null);
    try {
      await acceptNegotiationOffer(negNo);
      const remembered = rememberNegotiationNo(negNo);
      navigate('/dashboard/negotiations/details/agreement', {
        state: { negotiationNo: remembered },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to accept offer.');
    } finally {
      setActionBusy(false);
    }
  };

  const summary = pageData?.summary;
  const tabCounts = pageData?.tabCounts || {};
  const notifications = pageData?.notifications || [];
  const selected = pageData?.selectedNotification || notifications[0] || null;
  const selectedSummary = selected?.negotiationSummary;
  const targetNegNo = selectedSummary?.negotiationId || selected?.negotiationNo || '';

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Top Header */}
        <div className="nn-header-text" style={{ marginBottom: 0 }}>
          <h1>Negotiation Notifications</h1>
          <p>Stay updated with all your negotiation activities in real time.</p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginTop: '12px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="nn-stats-grid">
          <div className="nn-stat-card" onClick={() => setActiveTab('All')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-blue nn-c-blue">
              <Bell size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">All Notifications</span>
              <span className="nn-stat-val">{summary?.allNotifications ?? 0}</span>
            </div>
          </div>
          <div className="nn-stat-card" onClick={() => setActiveTab('Offers')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-red nn-c-red">
              <MessageCircle size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">New Offers</span>
              <span className="nn-stat-val">{summary?.newOffers ?? 0}</span>
            </div>
          </div>
          <div className="nn-stat-card" onClick={() => setActiveTab('Counter Offers')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-blue nn-c-blue">
              <ArrowRightLeft size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">Counter Offers</span>
              <span className="nn-stat-val">{summary?.counterOffers ?? 0}</span>
            </div>
          </div>
          <div className="nn-stat-card" onClick={() => setActiveTab('Agreements')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-green nn-c-green">
              <CheckCircle2 size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">Agreements</span>
              <span className="nn-stat-val">{summary?.agreements ?? 0}</span>
            </div>
          </div>
          <div className="nn-stat-card" onClick={() => setActiveTab('Unread')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-orange nn-c-orange">
              <Clock size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">Action Required</span>
              <span className="nn-stat-val">{summary?.actionRequired ?? 0}</span>
            </div>
          </div>
          <div className="nn-stat-card" onClick={() => setActiveTab('System')} style={{ cursor: 'pointer' }}>
            <div className="nn-stat-icon nn-bg-purple nn-c-purple">
              <Bell size={20} />
            </div>
            <div className="nn-stat-info">
              <span className="nn-stat-title">System Alerts</span>
              <span className="nn-stat-val">{summary?.systemAlerts ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Tabs and Search */}
        <div className="nn-tabs-row">
          <div className="nn-tabs">
            <div className={`nn-tab ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>
              All
            </div>
            <div className={`nn-tab ${activeTab === 'Unread' ? 'active' : ''}`} onClick={() => setActiveTab('Unread')}>
              Unread ({pageData?.unreadCount ?? 0}){' '}
              <span className="nn-tab-badge">{pageData?.unreadCount ?? 0}</span>
            </div>
            <div className={`nn-tab ${activeTab === 'Offers' ? 'active' : ''}`} onClick={() => setActiveTab('Offers')}>
              Offers ({tabCounts['Offers'] ?? 0})
            </div>
            <div
              className={`nn-tab ${activeTab === 'Counter Offers' ? 'active' : ''}`}
              onClick={() => setActiveTab('Counter Offers')}
            >
              Counter Offers ({tabCounts['Counter Offers'] ?? 0})
            </div>
            <div
              className={`nn-tab ${activeTab === 'Agreements' ? 'active' : ''}`}
              onClick={() => setActiveTab('Agreements')}
            >
              Agreements ({tabCounts['Agreements'] ?? 0})
            </div>
            <div
              className={`nn-tab ${activeTab === 'Reminders' ? 'active' : ''}`}
              onClick={() => setActiveTab('Reminders')}
            >
              Reminders ({tabCounts['Reminders'] ?? 0})
            </div>
            <div className={`nn-tab ${activeTab === 'System' ? 'active' : ''}`} onClick={() => setActiveTab('System')}>
              System ({tabCounts['System'] ?? 0})
            </div>
          </div>
          <div className="nn-actions">
            <div className="nn-search-input">
              <Search size={16} color="#64748b" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="nn-btn-read" disabled={actionBusy} onClick={handleMarkAllRead}>
              <Check size={16} /> Mark all as read
            </button>
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="nn-layout">
          {/* Left Column: List */}
          <div className="nn-list-card">
            {notifications.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                No notifications match your current filter.
              </div>
            ) : (
              notifications.map((item) => {
                const iconMeta = renderNotifIcon(item);
                const isActive = selected?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`nn-list-item ${item.unread ? 'unread' : ''} ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedId(item.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div
                      className="nn-unread-dot"
                      style={item.unread ? undefined : { backgroundColor: 'transparent' }}
                    ></div>
                    <div className={`nn-item-icon ${iconMeta.cls}`} style={iconMeta.style}>
                      {iconMeta.icon}
                    </div>
                    <div className="nn-item-content">
                      <div className="nn-item-header">
                        <span className="nn-item-title">{item.title}</span>
                        <span className="nn-item-time">{item.timeAgo}</span>
                      </div>
                      <span className="nn-item-desc">{item.message}</span>
                    </div>
                    <div className="nn-item-chevron">
                      <ChevronRight size={20} color="#004ae0" strokeWidth={2.5} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Details */}
          <div className="nn-detail-card">
            {selected ? (
              <>
                <div className="nn-detail-header">
                  <div className="nn-detail-title-block">
                    <div className="nn-detail-title-icon">
                      {renderNotifIcon(selected).icon}
                    </div>
                    <div>
                      <div className="nn-detail-title">{selected.title}</div>
                      <div className="nn-detail-time">{selected.timestamp}</div>
                    </div>
                  </div>
                  <button
                    className="nn-detail-btn-unread"
                    disabled={actionBusy}
                    onClick={() => handleToggleRead(selected)}
                  >
                    <Mail size={14} /> {selected.unread ? 'Mark as read' : 'Mark as unread'}
                  </button>
                </div>

                <div className="nn-detail-msg-box">{selected.message}</div>

                <div>
                  <div className="nn-detail-section-header">
                    <h3>Negotiation Summary</h3>
                    <a
                      href="#"
                      className="nn-detail-link"
                      onClick={(e) => {
                        e.preventDefault();
                        const no = rememberNegotiationNo(targetNegNo);
                        navigate('/dashboard/negotiations/details', { state: { negotiationNo: no } });
                      }}
                    >
                      View Details <ArrowRight size={14} />
                    </a>
                  </div>

                  <div style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="nn-detail-table">
                      <tbody>
                        <tr>
                          <td>Negotiation ID</td>
                          <td>{selectedSummary?.negotiationId || selected.negotiationNo}</td>
                        </tr>
                        <tr>
                          <td>Company</td>
                          <td>
                            <div className="nn-company-tag">
                              <CompanyLogo
                                symbol={selectedSummary?.companySymbol || selected.companySymbol}
                                src={
                                  (selectedSummary?.companySymbol || selected.companySymbol) === 'ATG-H'
                                    ? logoImg
                                    : undefined
                                }
                              />
                              {selectedSummary?.companyName || selected.companyName} (
                              {selectedSummary?.companySymbol || selected.companySymbol})
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Counterparty</td>
                          <td>
                            {selectedSummary?.counterparty ||
                              `${selected.counterpartyName} (${selected.counterpartyMemberId})`}
                          </td>
                        </tr>
                        <tr>
                          <td>Your Last Offer</td>
                          <td>{selectedSummary?.yourLastOffer || '-'}</td>
                        </tr>
                        <tr>
                          <td>Counterparty's Offer</td>
                          <td>{selectedSummary?.counterpartyOffer || '-'}</td>
                        </tr>
                        <tr>
                          <td>Difference</td>
                          <td className="nn-diff-red">{selectedSummary?.difference || '-'}</td>
                        </tr>
                        <tr>
                          <td>Status</td>
                          <td>
                            <span className="nn-badge">
                              <Clock size={12} /> {selectedSummary?.status || selected.status}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <button
                  className="nn-btn-primary"
                  onClick={() => {
                    const no = rememberNegotiationNo(targetNegNo);
                    navigate('/dashboard/negotiations/details/history', { state: { negotiationNo: no } });
                  }}
                >
                  View Negotiation Details <ArrowRight size={16} />
                </button>

                <div className="nn-btn-row">
                  <button
                    className="nn-btn-accept"
                    disabled={actionBusy || selectedSummary?.canAccept === false}
                    onClick={() => handleAcceptFromNotif(targetNegNo)}
                  >
                    <Check size={16} strokeWidth={3} /> Accept Offer
                  </button>
                  <button
                    className="nn-btn-counter"
                    disabled={actionBusy || selectedSummary?.canCounter === false}
                    onClick={() => {
                      const no = rememberNegotiationNo(targetNegNo);
                      navigate('/dashboard/negotiations/details/counter-offer', {
                        state: { negotiationNo: no },
                      });
                    }}
                  >
                    <ArrowRightLeft size={16} strokeWidth={2.5} /> Send Counter Offer
                  </button>
                </div>

                <div className="nn-info-box">
                  <div className="nn-info-title">
                    <Info size={16} fill="#2563eb" color="#ffffff" /> Additional Information
                  </div>
                  <ul className="nn-info-list">
                    {(selected.additionalInformation && selected.additionalInformation.length > 0
                      ? selected.additionalInformation
                      : [
                          'Please review the offer and respond at your earliest convenience.',
                          'If no action is taken within 3 days, the offer may expire.',
                          'You can propose a revised price, quantity or other terms.',
                        ]
                    ).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                Select a notification to view details.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default NegotiationNotification;
