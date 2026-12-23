import React, { useState, useMemo, useEffect, useRef } from 'react';
import { adminSystemApi } from '../adminApi';
import { 
  Send, 
  Bell, 
  PauseCircle, 
  Users, 
  Search, 
  Plus, 
  MoreVertical, 
  X, 
  FileText, 
  MessageSquare, 
  Settings, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Edit, 
  Copy, 
  Ban, 
  PieChart as PieChartIcon, 
  BarChart2, 
  TrendingUp, 
  CheckCircle2, 
  Mail, 
  Smartphone,
  Layers
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/NotificationConfiguration.css';

export interface NotificationItem {
  id: number;
  name: string;
  trigger: string;
  category: 'Trade' | 'Settlement' | 'User' | 'Compliance' | 'System' | 'Others';
  channels: 'In-App' | 'Email + In-App' | 'Email + In-App + SMS' | 'Email + SMS';
  status: 'Active' | 'Inactive';
  lastUpdated: string;
  createdOn: string;
  createdBy: string;
  updatedBy: string;
  subject: string;
  message: string;
  recipients: string;
  sendEmail: boolean;
  sendInApp: boolean;
  sendSms: boolean;
  retryOnFailure: boolean;
  maxRetries: number;
  conditions?: string[];
  templateVariables?: string[];
}


const NotificationConfiguration: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const mapNotification = (n: any): NotificationItem => ({
    id: n.number || Number(n.id) || 1,
    name: n.notificationName || n.name || '',
    category: n.category || 'Trade',
    trigger: n.eventTrigger || n.trigger || 'Order Execution Confirmation',
    channels: typeof n.channels === 'string' ? n.channels : (Array.isArray(n.channels) ? n.channels.join(' + ') : 'Email + In-App'),
    status: (n.status || 'Active') as any,
    lastUpdated: n.lastUpdated || 'Today',
    createdOn: n.createdOn || '01 Jan 2026',
    createdBy: n.createdBy || 'Admin User',
    updatedBy: n.updatedBy || 'System Admin',
    subject: n.subject || 'Action Confirmation',
    message: n.message || n.bodyTemplate || 'Your request has been successfully processed.',
    recipients: n.recipients || n.recipientRole || 'All Users',
    sendEmail: n.sendEmail ?? true,
    sendInApp: n.sendInApp ?? true,
    sendSms: n.sendSms ?? false,
    retryOnFailure: n.retryOnFailure ?? true,
    maxRetries: n.maxRetries || 3,
    conditions: n.conditions || ['Real-time trigger enabled']
  });

  const [selectedNotifId, setSelectedNotifId] = useState<number | null>(null);

  useEffect(() => {
    adminSystemApi.getNotifications().then((data: any) => {
      const items = data?.notifications || data;
      if (items && Array.isArray(items)) {
        const mapped = items.map(mapNotification);
        setNotifications(mapped);
      } else {
        setNotifications([]);
      }
    }).catch(err => {
      console.error('Failed to fetch notifications:', err);
      setNotifications([]);
    });
  }, []);
  const [activeTab, setActiveTab] = useState<string>('All Notifications');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedChannel, setSelectedChannel] = useState<string>('All Channels');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedCompany, setSelectedCompany] = useState<string>('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState<boolean>(false);
  const [companySearch, setCompanySearch] = useState<string>('');
  const companyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(e.target as Node)) {
        setShowCompanyMenu(false);
        setCompanySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Drawer Internal Tabs
  const [drawerTab, setDrawerTab] = useState<'Details' | 'Conditions' | 'Recipients' | 'Templates' | 'Activity Log'>('Details');
  const [openActionMenuId, setOpenActionMenuId] = useState<number | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Modals & Feedback
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      // Tab filter
      if (activeTab === 'Trade Notifications' && n.category !== 'Trade') return false;
      if (activeTab === 'Settlement Notifications' && n.category !== 'Settlement') return false;
      if (activeTab === 'User Notifications' && n.category !== 'User') return false;
      if (activeTab === 'System Notifications' && n.category !== 'System') return false;
      if (activeTab === 'Compliance Notifications' && n.category !== 'Compliance') return false;

      // Dropdown Category
      if (selectedCategory !== 'All Categories' && n.category !== selectedCategory) return false;

      // Dropdown Channel
      if (selectedChannel !== 'All Channels' && n.channels !== selectedChannel) return false;

      // Dropdown Status
      if (selectedStatus !== 'All Status' && n.status !== selectedStatus) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = (searchQuery || '').toLowerCase();
        const matchName = (n.name || (n as any).notificationName || '')?.toLowerCase().includes(q);
        const matchTrigger = (n.trigger || (n as any).eventTrigger || '')?.toLowerCase().includes(q);
        const matchCat = (n.category || '')?.toLowerCase().includes(q);
        const matchSubject = (n.subject || '')?.toLowerCase().includes(q);
        if (!matchName && !matchTrigger && !matchCat && !matchSubject) return false;
      }

      return true;
    });
  }, [notifications, activeTab, selectedCategory, selectedChannel, selectedStatus, searchQuery]);

  // Paginated Notifications
  const totalPages = Math.ceil(filteredNotifications.length / pageSize) || 1;
  const paginatedNotifications = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredNotifications.slice(start, start + pageSize);
  }, [filteredNotifications, currentPage, pageSize]);

  // Selected Notification
  const selectedNotif = useMemo(() => {
    return notifications.find(n => n.id === selectedNotifId) || null;
  }, [notifications, selectedNotifId]);

  const handleToggleStatus = (id: number) => {
    setNotifications(prev => prev.map(n => {
      if (n.id === id) {
        const nextStatus = n.status === 'Active' ? 'Inactive' : 'Active';
        showToast(`Notification "${n.name}" set to ${nextStatus}`);
        return { ...n, status: nextStatus };
      }
      return n;
    }));
    setOpenActionMenuId(null);
  };

  const handleCloneNotification = (notif: NotificationItem) => {
    const newNotif: NotificationItem = {
      ...notif,
      id: Math.max(...notifications.map(n => n.id), 0) + 1,
      name: `${notif.name} (Copy)`,
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      lastUpdated: 'Today'
    };
    setNotifications([newNotif, ...notifications]);
    setSelectedNotifId(newNotif.id);
    setOpenActionMenuId(null);
    showToast(`Cloned notification as "${newNotif.name}"`);
  };

  const handleDeleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (selectedNotifId === id) {
      setSelectedNotifId(null);
    }
    setOpenActionMenuId(null);
    showToast('Notification deleted successfully');
  };

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    trigger: '',
    category: 'Trade' as NotificationItem['category'],
    channels: 'In-App' as NotificationItem['channels'],
    subject: '',
    message: '',
    recipients: '',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3
  });

  const openCreateModal = () => {
    setFormData({
      name: '',
      trigger: '',
      category: 'Trade',
      channels: 'In-App',
      subject: '',
      message: '',
      recipients: '',
      sendEmail: true,
      sendInApp: true,
      sendSms: false,
      retryOnFailure: true,
      maxRetries: 3
    });
    setIsCreateModalOpen(true);
  };

  const openEditModal = (notif: NotificationItem) => {
    setFormData({
      name: notif.name,
      trigger: notif.trigger,
      category: notif.category,
      channels: notif.channels,
      subject: notif.subject,
      message: notif.message,
      recipients: notif.recipients,
      sendEmail: notif.sendEmail,
      sendInApp: notif.sendInApp,
      sendSms: notif.sendSms,
      retryOnFailure: notif.retryOnFailure,
      maxRetries: notif.maxRetries
    });
    setIsEditModalOpen(true);
    setOpenActionMenuId(null);
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newNotif: NotificationItem = {
      id: Math.max(...notifications.map(n => n.id), 0) + 1,
      name: formData.name,
      trigger: formData.trigger || 'Custom event trigger',
      category: formData.category,
      channels: formData.channels,
      status: 'Active',
      lastUpdated: 'Just now',
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      updatedBy: 'Admin User',
      subject: formData.subject || formData.name,
      message: formData.message || 'Notification content template.',
      recipients: formData.recipients,
      sendEmail: formData.sendEmail,
      sendInApp: formData.sendInApp,
      sendSms: formData.sendSms,
      retryOnFailure: formData.retryOnFailure,
      maxRetries: formData.maxRetries
    };

    setNotifications([newNotif, ...notifications]);
    setSelectedNotifId(newNotif.id);
    setIsCreateModalOpen(false);
    showToast(`Created notification: ${newNotif.name}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNotifId) return;

    setNotifications(prev => prev.map(n => {
      if (n.id === selectedNotifId) {
        return {
          ...n,
          name: formData.name,
          trigger: formData.trigger,
          category: formData.category,
          channels: formData.channels,
          subject: formData.subject,
          message: formData.message,
          recipients: formData.recipients,
          sendEmail: formData.sendEmail,
          sendInApp: formData.sendInApp,
          sendSms: formData.sendSms,
          retryOnFailure: formData.retryOnFailure,
          maxRetries: formData.maxRetries,
          lastUpdated: 'Just now',
          updatedBy: 'Admin User'
        };
      }
      return n;
    }));

    setIsEditModalOpen(false);
    showToast('Notification configuration saved');
  };

  const getChannelBadgeClass = (ch: string) => {
    if (ch === 'In-App') return 'in-app';
    if (ch === 'Email + In-App') return 'email-in-app';
    if (ch === 'Email + In-App + SMS') return 'email-in-app-sms';
    return 'email-sms';
  };

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat) {
      case 'Trade': return 'trade';
      case 'Settlement': return 'settlement';
      case 'Compliance': return 'compliance';
      case 'User': return 'user';
      default: return 'system';
    }
  };

  return (
    <div className="nc-page-container">
      <Header 
        placeholder="Search companies, subsidiaries, trades, transactions, investors..." 
        userSubtitle="System Administration" 
      />

      <div className="nc-page-content">
        {/* Header Section */}
        <div className="nc-header-section">
          <div className="nc-title-area">
            <h1 className="nc-page-title">Notification Configuration</h1>
            <p className="nc-page-subtitle">
              Configure and manage system notifications (email, in-app, SMS) for various events across the platform.
            </p>
          </div>

          <div className="nc-header-actions">
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="nc-company-select"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', cursor: 'pointer' }}
              >
                <span>{selectedCompany}</span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>▼</span>
              </button>

              {showCompanyMenu && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={companySearch}
                        onChange={(e) => setCompanySearch(e.target.value)}
                        placeholder="Search company..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {companySearch && (
                        <button
                          type="button"
                          onClick={() => setCompanySearch('')}
                          aria-label="Clear search"
                          style={{ position: 'absolute', right: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '4px', maxHeight: '220px', overflowY: 'auto' }}>
                    {(() => {
                      const allCompanies = Array.from(new Set(['All Companies', ...(notifications.map((n: any) => n.company).filter(Boolean) as string[]), 'Sunrise Ventures', 'Green Future Fund']));
                      const filtered = allCompanies.filter((c) =>
                        c.toLowerCase().includes(companySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching companies</div>
                        );
                      }
                      return filtered.map((c) => (
                        <div
                          key={c}
                          onClick={() => {
                            setSelectedCompany(c);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                            showToast(`Switched view to ${c}`);
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: selectedCompany === c ? 600 : 500, color: selectedCompany === c ? '#2563eb' : '#334155', backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
                        >
                          {c}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button 
              type="button" 
              className="nc-create-btn"
              onClick={openCreateModal}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span>Create Notification</span>
            </button>
          </div>
        </div>

        {/* Row 1: Top 4 KPI Metric Cards */}
        <div className="nc-kpi-grid">
          {/* Card 1: Total Notifications */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap blue">
              <Send size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Total Notifications</span>
              <span className="nc-kpi-value">{notifications.length}</span>
              <span className="nc-kpi-subtext">All configured rules</span>
            </div>
          </div>

          {/* Card 2: Active Notifications */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap green">
              <Bell size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Active Notifications</span>
              <span className="nc-kpi-value">{notifications.filter(n => n.status === 'Active').length}</span>
              <span className="nc-kpi-subtext">Enabled &amp; active</span>
            </div>
          </div>

          {/* Card 3: Inactive Notifications */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap red">
              <PauseCircle size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Inactive Notifications</span>
              <span className="nc-kpi-value">{notifications.filter(n => n.status === 'Inactive').length}</span>
              <span className="nc-kpi-subtext">Paused / unread</span>
            </div>
          </div>

          {/* Card 4: Notification Channels */}
          {(() => {
            const allChannels = Array.from(new Set(notifications.flatMap(n =>
              Array.isArray(n.channels) ? n.channels : typeof n.channels === 'string' ? (n.channels as string).split(',').map(s => s.trim()).filter(Boolean) : []
            )));
            return (
              <div className="nc-kpi-card">
                <div className="nc-kpi-icon-wrap purple">
                  <Users size={18} />
                </div>
                <div className="nc-kpi-details">
                  <span className="nc-kpi-title">Notification Channels</span>
                  <span className="nc-kpi-value">{allChannels.length}</span>
                  <span className="nc-kpi-subtext">
                    {allChannels.map(c => c.toUpperCase() === 'IN_APP' ? 'In-App' : c.toUpperCase() === 'SMS' ? 'SMS' : c.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()).replace(/\B\w+/g, (s: string) => s.toLowerCase())).join(', ') || 'None'}
                  </span>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Row 2: Filter Tabs */}
        <div className="nc-tabs-container">
          {[
            { id: 'All Notifications', label: 'All Notifications' },
            { id: 'Trade Notifications', label: 'Trade Notifications' },
            { id: 'Settlement Notifications', label: 'Settlement Notifications' },
            { id: 'User Notifications', label: 'User Notifications' },
            { id: 'System Notifications', label: 'System Notifications' },
            { id: 'Compliance Notifications', label: 'Compliance Notifications' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`nc-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Row 3: Clean Search and Filter Controls */}
        <div className="nc-controls-bar">
          <div className="nc-search-wrap">
            <Search size={13} className="nc-search-icon" />
            <input 
              type="text" 
              className="nc-search-input"
              placeholder="Search by notification name, event, description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select 
            className="nc-filter-select"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Categories">All Categories</option>
            <option value="Trade">Trade</option>
            <option value="Settlement">Settlement</option>
            <option value="Compliance">Compliance</option>
            <option value="User">User</option>
            <option value="System">System</option>
          </select>

          <select 
            className="nc-filter-select"
            value={selectedChannel}
            onChange={(e) => {
              setSelectedChannel(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Channels">All Channels</option>
            <option value="In-App">In-App</option>
            <option value="Email + In-App">Email + In-App</option>
            <option value="Email + In-App + SMS">Email + In-App + SMS</option>
            <option value="Email + SMS">Email + SMS</option>
          </select>

          <select 
            className="nc-filter-select"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Row 4: Main Grid (Table on Left, Details Card on Right) */}
        <div className={`nc-main-grid ${selectedNotif ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="nc-table-card">
            <div className="nc-table-wrap">
              <table className="nc-table">
                <thead>
                  <tr>
                    <th className="nc-col-name">Notification Name</th>
                    <th className="nc-col-trigger">Event Trigger</th>
                    <th className="nc-col-category">Category</th>
                    <th className="nc-col-channels">Channel(s)</th>
                    <th className="nc-col-status">Status</th>
                    <th className="nc-col-date">Last Updated</th>
                    <th className="nc-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedNotifications.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No notifications found matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedNotifications.map((item) => {
                      const isSelected = selectedNotifId === item.id;

                      return (
                        <tr 
                          key={item.id} 
                          className={isSelected ? 'selected' : ''}
                          onClick={() => setSelectedNotifId(item.id)}
                        >
                          <td className="nc-col-name">
                            <span className="nc-name-cell">{item.name}</span>
                          </td>
                          <td className="nc-col-trigger" title={item.trigger}>
                            {item.trigger}
                          </td>
                          <td className="nc-col-category">
                            <span className={`nc-cat-badge ${getCategoryBadgeClass(item.category)}`}>
                              {(item.category || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/\B\w+/g, s => s.toLowerCase())}
                            </span>
                          </td>
                          <td className="nc-col-channels">
                            <span className={`nc-channel-badge ${getChannelBadgeClass(item.channels)}`}>
                              {(item.channels || '').split(',').map(c => {
                                const t = c.trim();
                                if (t.toUpperCase() === 'IN_APP') return 'In-App';
                                if (t.toUpperCase() === 'SMS') return 'SMS';
                                return t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/\B\w+/g, s => s.toLowerCase());
                              }).join(', ')}
                            </span>
                          </td>
                          <td className="nc-col-status">
                            <span className={`nc-status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                              <span className="nc-status-dot"></span>
                              <span>{item.status}</span>
                            </span>
                          </td>
                          <td className="nc-col-date">{item.lastUpdated}</td>
                          <td className="nc-col-actions" onClick={(e) => e.stopPropagation()}>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <button 
                                type="button" 
                                className="nc-action-menu-btn"
                                onClick={() => setOpenActionMenuId(openActionMenuId === item.id ? null : item.id)}
                              >
                                <MoreVertical size={13} />
                              </button>

                              {openActionMenuId === item.id && (
                                <div className="nc-actions-popup">
                                  <button 
                                    type="button" 
                                    className="nc-actions-popup-item"
                                    onClick={() => {
                                      setSelectedNotifId(item.id);
                                      setOpenActionMenuId(null);
                                    }}
                                  >
                                    <FileText size={11} />
                                    <span>View Details</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="nc-actions-popup-item"
                                    onClick={() => openEditModal(item)}
                                  >
                                    <Edit size={11} />
                                    <span>Edit Notification</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="nc-actions-popup-item"
                                    onClick={() => handleCloneNotification(item)}
                                  >
                                    <Copy size={11} />
                                    <span>Clone Notification</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="nc-actions-popup-item"
                                    onClick={() => handleToggleStatus(item.id)}
                                  >
                                    <Ban size={11} />
                                    <span>{item.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="nc-actions-popup-item danger"
                                    onClick={() => handleDeleteNotification(item.id)}
                                  >
                                    <X size={11} />
                                    <span>Delete Notification</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="nc-pagination-footer">
              <div className="nc-pagination-info">
                Showing {filteredNotifications.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, 28)} of 28 notifications
              </div>

              <div className="nc-pagination-controls">
                <button 
                  type="button" 
                  className="nc-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                >
                  <ChevronLeft size={13} />
                </button>

                {[1, 2, 3].map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`nc-page-btn ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button 
                  type="button" 
                  className="nc-page-btn"
                  disabled={currentPage === 3}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, 3))}
                >
                  <ChevronRight size={13} />
                </button>

                <select 
                  className="nc-per-page-select"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Details Card (Right Drawer) */}
          {selectedNotif && (
            <div className="nc-details-card">
              <div className="nc-details-header">
                <span className="nc-details-title">Notification Details</span>
                <button 
                  type="button" 
                  className="nc-details-close-btn"
                  onClick={() => setSelectedNotifId(null)}
                >
                  <X size={13} />
                </button>
              </div>

              {/* Selected Notification Banner */}
              <div className="nc-details-banner">
                <div className="nc-details-avatar">
                  <Send size={16} />
                </div>
                <div className="nc-details-banner-info">
                  <div className="nc-details-name-row">
                    <span className="name">{selectedNotif.name}</span>
                    <span className={`nc-status-badge ${selectedNotif.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="nc-status-dot"></span>
                      <span>{selectedNotif.status}</span>
                    </span>
                  </div>
                  <span className="cat-text">{selectedNotif.category} Notification</span>
                  <span className="desc-text">Triggered when a {(selectedNotif.trigger || "").toLowerCase()}</span>
                </div>
              </div>

              {/* Drawer Tabs */}
              <div className="nc-drawer-tabs">
                {(['Details', 'Conditions', 'Recipients', 'Templates', 'Activity Log'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`nc-drawer-tab-btn ${drawerTab === tab ? 'active' : ''}`}
                    onClick={() => setDrawerTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Drawer Content */}
              <div className="nc-drawer-content">
                {drawerTab === 'Details' && (
                  <>
                    {/* Basic Information */}
                    <div className="nc-drawer-section">
                      <div className="nc-section-title">
                        <FileText size={11} color="#2563eb" />
                        <span>Basic Information</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Notification Name</span>
                        <span className="nc-info-val">{selectedNotif.name}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Event Trigger</span>
                        <span className="nc-info-val">{selectedNotif.trigger}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Category</span>
                        <span className="nc-info-val">{selectedNotif.category}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Channel(s)</span>
                        <span className={`nc-channel-badge ${getChannelBadgeClass(selectedNotif.channels)}`}>
                          {selectedNotif.channels}
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Status</span>
                        <span className={`nc-status-badge ${selectedNotif.status === 'Active' ? 'active' : 'inactive'}`}>
                          <span className="nc-status-dot"></span>
                          <span>{selectedNotif.status}</span>
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Created On</span>
                        <span className="nc-info-val">{selectedNotif.createdOn}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Created By</span>
                        <span className="nc-info-val">{selectedNotif.createdBy}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Last Updated</span>
                        <span className="nc-info-val">{selectedNotif.lastUpdated}, 09:30 AM</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Updated By</span>
                        <span className="nc-info-val">{selectedNotif.updatedBy}</span>
                      </div>
                    </div>

                    {/* Notification Content */}
                    <div className="nc-drawer-section">
                      <div className="nc-section-title">
                        <MessageSquare size={11} color="#2563eb" />
                        <span>Notification Content</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Subject</span>
                        <span className="nc-info-val">{selectedNotif.subject}</span>
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <span className="nc-info-label" style={{ fontSize: '9px' }}>Message</span>
                        <div className="nc-message-preview">
                          {selectedNotif.message}
                        </div>
                      </div>
                    </div>

                    {/* Delivery Settings */}
                    <div className="nc-drawer-section">
                      <div className="nc-section-title">
                        <Settings size={11} color="#2563eb" />
                        <span>Delivery Settings</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Recipients</span>
                        <span className="nc-info-val">{selectedNotif.recipients}</span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Send Email</span>
                        <span className={`nc-val-tag ${selectedNotif.sendEmail ? 'yes' : 'no'}`}>
                          {selectedNotif.sendEmail ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Send In-App</span>
                        <span className={`nc-val-tag ${selectedNotif.sendInApp ? 'yes' : 'no'}`}>
                          {selectedNotif.sendInApp ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Send SMS</span>
                        <span className={`nc-val-tag ${selectedNotif.sendSms ? 'yes' : 'no'}`}>
                          {selectedNotif.sendSms ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Retry on Failure</span>
                        <span className={`nc-val-tag ${selectedNotif.retryOnFailure ? 'yes' : 'no'}`}>
                          {selectedNotif.retryOnFailure ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="nc-info-row">
                        <span className="nc-info-label">Maximum Retries</span>
                        <span className="nc-info-val">{selectedNotif.maxRetries}</span>
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Conditions' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Delivery Trigger Conditions:</div>
                    {(selectedNotif.conditions || ['Trigger active upon event execution', 'No recipient opt-out']).map((cond, idx) => (
                      <div key={idx} style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                        <span style={{ fontWeight: 600, color: '#1d4ed8' }}>Condition {idx + 1}: </span>
                        <span style={{ color: '#334155' }}>{cond}</span>
                      </div>
                    ))}
                  </div>
                )}

                {drawerTab === 'Recipients' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Audience Routing Rules:</div>
                    <div style={{ padding: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                      <div style={{ fontWeight: 600, color: '#1d4ed8' }}>Default User Group</div>
                      <div style={{ color: '#475569' }}>{selectedNotif.recipients}</div>
                    </div>
                    <div style={{ padding: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                      <div style={{ fontWeight: 600, color: '#10b981' }}>Fallback Escalation</div>
                      <div style={{ color: '#475569' }}>Operations Desk & Admin User</div>
                    </div>
                  </div>
                )}

                {drawerTab === 'Templates' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Available Template Placeholders:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {(selectedNotif.templateVariables || ['{trade_id}', '{user_name}', '{timestamp}', '{status}']).map((tag, idx) => (
                        <span key={idx} style={{ padding: '3px 8px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe', borderRadius: '4px', fontFamily: 'monospace', fontSize: '10px' }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {drawerTab === 'Activity Log' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '9.5px' }}>
                    <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Template updated</div>
                      <div style={{ color: '#94a3b8' }}>-</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #10b981', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Delivery channels configured</div>
                      <div style={{ color: '#94a3b8' }}>10 Sep 2026, 02:15 PM by Admin User</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #64748b', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Notification initialized</div>
                      <div style={{ color: '#94a3b8' }}>01 Jan 2026, 10:00 AM by System</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Actions */}
              <div className="nc-drawer-actions-grid">
                <button 
                  type="button" 
                  className="nc-drawer-btn primary"
                  onClick={() => openEditModal(selectedNotif)}
                >
                  <Edit size={11} />
                  <span>Edit Notification</span>
                </button>

                <button 
                  type="button" 
                  className="nc-drawer-btn outline"
                  onClick={() => handleCloneNotification(selectedNotif)}
                >
                  <Copy size={11} />
                  <span>Clone Notification</span>
                </button>

                <button 
                  type="button" 
                  className="nc-drawer-btn danger"
                  onClick={() => handleToggleStatus(selectedNotif.id)}
                >
                  <Ban size={11} />
                  <span>{selectedNotif.status === 'Active' ? 'Deactivate Notification' : 'Activate Notification'}</span>
                </button>

                <button 
                  type="button" 
                  className="nc-drawer-btn outline"
                  onClick={() => showToast('Delivery dispatch history exported')}
                >
                  <MoreVertical size={11} />
                  <span>More Actions</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Row 5: Bottom 3 Analytics Cards */}
        <div className="nc-bottom-grid">
          {/* Card 1: Notifications by Category (Donut Chart) */}
          {(() => {
            const total = notifications.length || 1;
            const catCounts: Record<string, number> = {};
            notifications.forEach(n => {
              const key = n.category || 'Others';
              catCounts[key] = (catCounts[key] || 0) + 1;
            });
            const palette = ['#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#6366f1', '#94a3b8'];
            const entries = Object.entries(catCounts).slice(0, 6);
            const circumference = 238.76;
            let offset = 0;

            return (
              <div className="nc-card">
                <div className="nc-card-header">
                  <span className="nc-card-title">
                    <PieChartIcon size={14} color="#2563eb" />
                    <span>Notifications by Category</span>
                  </span>
                </div>

                <div className="nc-donut-wrapper">
                  <div className="nc-donut-chart-container">
                    <svg width="115" height="115" viewBox="0 0 100 100">
                      {entries.length === 0 ? (
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#e2e8f0" strokeWidth="15" />
                      ) : entries.map(([name, count], idx) => {
                        const dash = (count / total) * circumference;
                        const currentOffset = offset;
                        offset -= dash;
                        return (
                          <circle
                            key={name}
                            cx="50" cy="50" r="38"
                            fill="transparent"
                            stroke={palette[idx % palette.length]}
                            strokeWidth="15"
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={currentOffset}
                            transform="rotate(-90 50 50)"
                          />
                        );
                      })}
                    </svg>

                    <div className="nc-donut-center-text">
                      <span className="total">{notifications.length}</span>
                      <span className="label">Total</span>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="nc-donut-legend">
                    {entries.map(([name, count], idx) => (
                      <div key={name} className="nc-legend-item">
                        <div className="nc-legend-left">
                          <span className="nc-legend-dot" style={{ backgroundColor: palette[idx % palette.length] }}></span>
                          <span className="nc-legend-label">
                            {name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/\B\w+/g, s => s.toLowerCase())}
                          </span>
                        </div>
                        <span className="nc-legend-val">
                          {count} ({notifications.length > 0 ? ((count / notifications.length) * 100).toFixed(1) : '0.0'}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 2: Notifications by Channel (Bar Chart) */}
          {(() => {
            const total = notifications.length || 1;
            const channels = [
              { label: 'In-App', match: 'IN_APP', color: '#2563eb' },
              { label: 'Email', match: 'EMAIL', color: '#0d9488' },
              { label: 'SMS', match: 'SMS', color: '#a855f7' }
            ];

            return (
              <div className="nc-card">
                <div className="nc-card-header">
                  <span className="nc-card-title">
                    <BarChart2 size={14} color="#2563eb" />
                    <span>Notifications by Channel</span>
                  </span>
                </div>

                <div className="nc-bar-chart-list">
                  {channels.map(ch => {
                    const count = notifications.filter(n => {
                      const list = Array.isArray(n.channels) ? n.channels : typeof n.channels === 'string' ? (n.channels as string).split(',').map(s => s.trim()).filter(Boolean) : [];
                      return list.some(c => c.toUpperCase() === ch.match || c.toLowerCase() === ch.label.toLowerCase());
                    }).length;
                    const pct = notifications.length > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={ch.label} className="nc-bar-item">
                        <span className="nc-bar-name">{ch.label}</span>
                        <div className="nc-bar-track">
                          <div className="nc-bar-fill" style={{ width: `${pct}%`, backgroundColor: ch.color }}></div>
                        </div>
                        <span className="nc-bar-val">{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Card 3: Notification Trend (Line Chart) */}
          <div className="nc-card">
            <div className="nc-card-header">
              <span className="nc-card-title">
                <TrendingUp size={14} color="#2563eb" />
                <span>Notification Trend</span>
              </span>
            </div>

            <div className="nc-trend-wrapper">
              <div className="nc-trend-svg-container">
                <svg width="100%" height="100%" viewBox="0 0 320 90" preserveAspectRatio="none">
                  {/* Grid lines */}
                  <line x1="20" y1="20" x2="310" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="20" y1="45" x2="310" y2="45" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="20" y1="70" x2="310" y2="70" stroke="#f1f5f9" strokeWidth="1" />

                  {/* Y Axis Labels */}
                  <text x="12" y="24" fontSize="7" fill="#94a3b8" textAnchor="end">30</text>
                  <text x="12" y="49" fontSize="7" fill="#94a3b8" textAnchor="end">20</text>
                  <text x="12" y="74" fontSize="7" fill="#94a3b8" textAnchor="end">10</text>

                  {/* Line 1: Created (Blue #2563eb) */}
                  <polyline
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2"
                    points="30,70 85,55 140,48 195,38 250,33 305,18"
                  />
                  {/* Points for Line 1 */}
                  {[
                    [30, 70], [85, 55], [140, 48], [195, 38], [250, 33], [305, 18]
                  ].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="3" fill="#2563eb" />
                  ))}

                  {/* Line 2: Sent (Teal #06b6d4) */}
                  <polyline
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="2"
                    points="30,75 85,65 140,55 195,45 250,40 305,28"
                  />
                  {/* Points for Line 2 */}
                  {[
                    [30, 75], [85, 65], [140, 55], [195, 45], [250, 40], [305, 28]
                  ].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="3" fill="#06b6d4" />
                  ))}

                  {/* X Axis Months */}
                  <text x="30" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">Apr 2026</text>
                  <text x="85" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">May 2026</text>
                  <text x="140" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">Jun 2026</text>
                  <text x="195" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">Jul 2026</text>
                  <text x="250" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">Aug 2026</text>
                  <text x="305" y="86" fontSize="7.5" fill="#64748b" textAnchor="middle">Sep 2026</text>
                </svg>
              </div>

              {/* Trend Legend */}
              <div className="nc-trend-legend">
                <div className="nc-trend-legend-item">
                  <span className="nc-trend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                  <span>Created</span>
                </div>
                <div className="nc-trend-legend-item">
                  <span className="nc-trend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                  <span>Sent</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Create Notification */}
      {isCreateModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '660px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.12), 0 8px 10px -6px rgba(0,0,0,0.08)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Bell size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                    Create Notification
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Configure event trigger, delivery channels, and message template
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} style={{ padding: '14px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Notification Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dividend Distribution Notice"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Event Trigger *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dividend payment completed"
                    value={formData.trigger}
                    onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Trade">Trade</option>
                    <option value="Settlement">Settlement</option>
                    <option value="Compliance">Compliance</option>
                    <option value="User">User</option>
                    <option value="System">System</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Delivery Channel(s)
                  </label>
                  <select
                    value={formData.channels}
                    onChange={(e) => setFormData({ ...formData, channels: e.target.value as any })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="In-App">In-App</option>
                    <option value="Email + In-App">Email + In-App</option>
                    <option value="Email + In-App + SMS">Email + In-App + SMS</option>
                    <option value="Email + SMS">Email + SMS</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Recipients *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Assigned Users, Approvers"
                    value={formData.recipients}
                    onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Email/Notification subject line..."
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Message Template *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Write notification text with {placeholders}..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '14px',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Create Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Notification */}
      {isEditModalOpen && (
        <div className="nc-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="nc-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="nc-modal-header">
              <h3>Edit Notification</h3>
              <button 
                type="button" 
                className="nc-details-close-btn"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="nc-modal-body">
                <div className="nc-form-group full-width">
                  <label>Notification Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="nc-form-group">
                  <label>Event Trigger</label>
                  <input 
                    type="text" 
                    value={formData.trigger}
                    onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
                  />
                </div>

                <div className="nc-form-group">
                  <label>Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  >
                    <option value="Trade">Trade</option>
                    <option value="Settlement">Settlement</option>
                    <option value="Compliance">Compliance</option>
                    <option value="User">User</option>
                    <option value="System">System</option>
                  </select>
                </div>

                <div className="nc-form-group">
                  <label>Channel(s)</label>
                  <select 
                    value={formData.channels}
                    onChange={(e) => setFormData({ ...formData, channels: e.target.value as any })}
                  >
                    <option value="In-App">In-App</option>
                    <option value="Email + In-App">Email + In-App</option>
                    <option value="Email + In-App + SMS">Email + In-App + SMS</option>
                    <option value="Email + SMS">Email + SMS</option>
                  </select>
                </div>

                <div className="nc-form-group">
                  <label>Recipients</label>
                  <input 
                    type="text" 
                    value={formData.recipients}
                    onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                  />
                </div>

                <div className="nc-form-group full-width">
                  <label>Subject</label>
                  <input 
                    type="text" 
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="nc-form-group full-width">
                  <label>Message Template</label>
                  <textarea 
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
              </div>

              <div className="nc-modal-footer">
                <button 
                  type="button" 
                  className="nc-btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="nc-btn-submit">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="nc-toast">
          <Check size={14} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default NotificationConfiguration;
