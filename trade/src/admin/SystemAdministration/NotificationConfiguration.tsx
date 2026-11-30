import React, { useState, useMemo, useEffect } from 'react';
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

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    name: 'Trade Created',
    trigger: 'New trade created',
    category: 'Trade',
    channels: 'In-App',
    status: 'Active',
    lastUpdated: '15 Sep 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    subject: 'New Trade Created',
    message: 'A new trade has been created with Trade ID: {trade_id}. Please review the trade details.',
    recipients: 'Assigned Users, Approvers',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3,
    conditions: ['Trade value > ₹0', 'Counterparty verified'],
    templateVariables: ['{trade_id}', '{trade_value}', '{counterparty}', '{timestamp}']
  },
  {
    id: 2,
    name: 'Trade Approval',
    trigger: 'Trade approved',
    category: 'Trade',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '14 Sep 2026',
    createdOn: '02 Jan 2026, 11:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    subject: 'Trade Authorization Confirmed',
    message: 'Trade #{trade_id} has been successfully authorized by Level {level} approver.',
    recipients: 'Trader, Operations Team',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3,
    conditions: ['Approver signoff recorded', 'Status changed to Approved'],
    templateVariables: ['{trade_id}', '{approver_name}', '{approval_level}']
  },
  {
    id: 3,
    name: 'Trade Rejected',
    trigger: 'Trade rejected',
    category: 'Trade',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '14 Sep 2026',
    createdOn: '02 Jan 2026, 03:15 PM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    subject: 'Trade Authorization Rejected',
    message: 'Trade #{trade_id} was rejected during verification. Reason: {rejection_reason}',
    recipients: 'Trader, Compliance Desk',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 2,
    conditions: ['Rejection flag set by compliance or risk officer'],
    templateVariables: ['{trade_id}', '{rejection_reason}', '{officer_name}']
  },
  {
    id: 4,
    name: 'Settlement Initiated',
    trigger: 'Settlement process started',
    category: 'Settlement',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '12 Sep 2026',
    createdOn: '05 Jan 2026, 09:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    subject: 'Settlement Process Commenced',
    message: 'Settlement instruction #{settlement_id} for Trade #{trade_id} is now processing.',
    recipients: 'Escrow Trustee, Buyer, Seller',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3,
    conditions: ['Escrow fund lock verified', 'Share certificates dematerialized'],
    templateVariables: ['{settlement_id}', '{trade_id}', '{amount}', '{bank_reference}']
  },
  {
    id: 5,
    name: 'Settlement Completed',
    trigger: 'Settlement completed',
    category: 'Settlement',
    channels: 'Email + In-App + SMS',
    status: 'Active',
    lastUpdated: '12 Sep 2026',
    createdOn: '05 Jan 2026, 04:45 PM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    subject: 'Settlement Successfully Finalized',
    message: 'Settlement #{settlement_id} has settled. Funds released and ownership recorded.',
    recipients: 'Buyer, Seller, Depository',
    sendEmail: true,
    sendInApp: true,
    sendSms: true,
    retryOnFailure: true,
    maxRetries: 5,
    conditions: ['Clearing house acknowledgment received'],
    templateVariables: ['{settlement_id}', '{payout_amount}', '{completion_time}']
  },
  {
    id: 6,
    name: 'Settlement Failed',
    trigger: 'Settlement failed',
    category: 'Settlement',
    channels: 'Email + SMS',
    status: 'Active',
    lastUpdated: '10 Sep 2026',
    createdOn: '08 Jan 2026, 02:20 PM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    subject: 'URGENT: Settlement Processing Failure',
    message: 'Settlement #{settlement_id} encountered an error: {error_description}. Immediate attention required.',
    recipients: 'Settlement Operations, Risk Officer',
    sendEmail: true,
    sendInApp: true,
    sendSms: true,
    retryOnFailure: true,
    maxRetries: 5,
    conditions: ['Bank transfer rejection or gateway timeout'],
    templateVariables: ['{settlement_id}', '{error_description}', '{gateway_code}']
  },
  {
    id: 7,
    name: 'KYC Verification',
    trigger: 'KYC status updated',
    category: 'Compliance',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '09 Sep 2026',
    createdOn: '10 Jan 2026, 11:10 AM',
    createdBy: 'Compliance Officer',
    updatedBy: 'Priya Mehta',
    subject: 'KYC Document Verification Status',
    message: 'Your investor account KYC status has been updated to: {kyc_status}.',
    recipients: 'Applicant User, Account Manager',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3,
    conditions: ['KYC verification report signed by compliance'],
    templateVariables: ['{user_name}', '{kyc_status}', '{remarks}']
  },
  {
    id: 8,
    name: 'User Registration',
    trigger: 'New user registration',
    category: 'User',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '08 Sep 2026',
    createdOn: '12 Jan 2026, 10:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    subject: 'Welcome to Atirath Trade Portal',
    message: 'Welcome {user_name}! Your account registration has been received and is under review.',
    recipients: 'Registered User, System Admin',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3,
    conditions: ['Email verification confirmed'],
    templateVariables: ['{user_name}', '{email}', '{portal_link}']
  },
  {
    id: 9,
    name: 'Role Assignment',
    trigger: 'Role assigned to user',
    category: 'User',
    channels: 'In-App',
    status: 'Active',
    lastUpdated: '07 Sep 2026',
    createdOn: '15 Jan 2026, 01:45 PM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    subject: 'Security Role Access Updated',
    message: 'Your system access role has been updated to: {role_name}.',
    recipients: 'User, Department Manager',
    sendEmail: false,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: false,
    maxRetries: 1,
    conditions: ['Access control permission change saved'],
    templateVariables: ['{user_name}', '{role_name}', '{assigned_by}']
  },
  {
    id: 10,
    name: 'System Alert',
    trigger: 'Critical system alert',
    category: 'System',
    channels: 'Email + SMS',
    status: 'Inactive',
    lastUpdated: '05 Sep 2026',
    createdOn: '20 Jan 2026, 08:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    subject: 'CRITICAL: System Service Notice',
    message: 'High priority system alert: {service_name} reporting {status_message}.',
    recipients: 'DevOps Team, Site Reliability Engineers',
    sendEmail: true,
    sendInApp: true,
    sendSms: true,
    retryOnFailure: true,
    maxRetries: 5,
    conditions: ['Heartbeat ping failure > 60s'],
    templateVariables: ['{service_name}', '{status_message}', '{incident_id}']
  },
  // Additional notifications to reach 28 total count
  {
    id: 11,
    name: 'Order Book Matching Alert',
    trigger: 'Order book price crossed',
    category: 'Trade',
    channels: 'In-App',
    status: 'Active',
    lastUpdated: '02 Sep 2026',
    createdOn: '25 Jan 2026, 02:00 PM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    subject: 'Order Match Notification',
    message: 'Your order #{order_id} has found matching counterparties on the book.',
    recipients: 'Trading Participant',
    sendEmail: false,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: false,
    maxRetries: 1
  },
  {
    id: 12,
    name: 'Counter-Offer Received',
    trigger: 'Counter-offer submitted',
    category: 'Trade',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '01 Sep 2026',
    createdOn: '01 Feb 2026, 11:20 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    subject: 'New Negotiation Counter-Offer',
    message: 'Counterparty proposed ₹{offered_price} per share for {shares_count} shares.',
    recipients: 'Negotiating Parties',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 2
  },
  {
    id: 13,
    name: 'Escrow Fund Release Authorization',
    trigger: 'Escrow release signoff',
    category: 'Settlement',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '28 Aug 2026',
    createdOn: '05 Feb 2026, 09:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    subject: 'Escrow Release Authorization',
    message: 'Escrow release authorized for transfer of ₹{amount} to {beneficiary}.',
    recipients: 'Escrow Agent, Trustee',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 3
  },
  {
    id: 14,
    name: 'Password Reset Request',
    trigger: 'User requested password reset',
    category: 'User',
    channels: 'Email + SMS',
    status: 'Active',
    lastUpdated: '25 Aug 2026',
    createdOn: '10 Feb 2026, 04:10 PM',
    createdBy: 'System',
    updatedBy: 'System',
    subject: 'Security Code for Password Reset',
    message: 'Your one-time security OTP is {otp_code}. Valid for 10 minutes.',
    recipients: 'Requesting User',
    sendEmail: true,
    sendInApp: false,
    sendSms: true,
    retryOnFailure: true,
    maxRetries: 3
  },
  {
    id: 15,
    name: 'Suspicious Transaction Flag',
    trigger: 'AML score threshold exceeded',
    category: 'Compliance',
    channels: 'Email + In-App',
    status: 'Active',
    lastUpdated: '20 Aug 2026',
    createdOn: '15 Feb 2026, 12:00 PM',
    createdBy: 'Compliance Officer',
    updatedBy: 'Admin User',
    subject: 'AML Alert: Transaction Under Audit',
    message: 'Trade #{trade_id} flagged by automated AML filter for elevated risk score {risk_score}.',
    recipients: 'Head of Compliance',
    sendEmail: true,
    sendInApp: true,
    sendSms: false,
    retryOnFailure: true,
    maxRetries: 4
  }
];

const NotificationConfiguration: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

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
      const items = data?.notifications;
      if (items && Array.isArray(items) && items.length > 0) {
        const mapped = items.map(mapNotification);
        setNotifications(mapped);
      }
    }).catch(err => console.error('Failed to fetch notifications:', err));
  }, []);
  const [activeTab, setActiveTab] = useState<string>('All Notifications');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedChannel, setSelectedChannel] = useState<string>('All Channels');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedCompany, setSelectedCompany] = useState<string>('Atirath Holdings');
  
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
    recipients: 'Assigned Users, Approvers',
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
      recipients: 'Assigned Users, Approvers',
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
            <select 
              className="nc-company-select"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                showToast(`Switched view to ${e.target.value}`);
              }}
            >
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Green Future Fund">Green Future Fund</option>
            </select>

            <button 
              type="button" 
              className="nc-create-btn"
              onClick={openCreateModal}
            >
              <Plus size={14} />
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
              <span className="nc-kpi-value">28</span>
              <span className="nc-kpi-trend positive">↑ +17% vs last quarter</span>
            </div>
          </div>

          {/* Card 2: Active Notifications */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap green">
              <Bell size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Active Notifications</span>
              <span className="nc-kpi-value">24</span>
              <span className="nc-kpi-trend positive">↑ +20% vs last quarter</span>
            </div>
          </div>

          {/* Card 3: Inactive Notifications */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap red">
              <PauseCircle size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Inactive Notifications</span>
              <span className="nc-kpi-value">4</span>
              <span className="nc-kpi-trend negative">↓ -33% vs last quarter</span>
            </div>
          </div>

          {/* Card 4: Notification Channels */}
          <div className="nc-kpi-card">
            <div className="nc-kpi-icon-wrap purple">
              <Users size={18} />
            </div>
            <div className="nc-kpi-details">
              <span className="nc-kpi-title">Notification Channels</span>
              <span className="nc-kpi-value">3</span>
              <span className="nc-kpi-subtext">Email, In-App, SMS</span>
            </div>
          </div>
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
                    <th className="nc-col-id">#</th>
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
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No notifications found matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedNotifications.map((item, index) => {
                      const rowNumber = (currentPage - 1) * pageSize + index + 1;
                      const isSelected = selectedNotifId === item.id;

                      return (
                        <tr 
                          key={item.id} 
                          className={isSelected ? 'selected' : ''}
                          onClick={() => setSelectedNotifId(item.id)}
                        >
                          <td className="nc-col-id">{rowNumber}</td>
                          <td className="nc-col-name">
                            <span className="nc-name-cell">{item.name}</span>
                          </td>
                          <td className="nc-col-trigger" title={item.trigger}>
                            {item.trigger}
                          </td>
                          <td className="nc-col-category">
                            <span className={`nc-cat-badge ${getCategoryBadgeClass(item.category)}`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="nc-col-channels">
                            <span className={`nc-channel-badge ${getChannelBadgeClass(item.channels)}`}>
                              {item.channels}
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
                      <div style={{ color: '#94a3b8' }}>15 Sep 2026, 09:30 AM by Priya Mehta</div>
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
                  {/* Total: 28. Circumference = 2 * PI * 38 = 238.76 */}
                  {/* Trade: 8 (28.6%) -> 68.3 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="15"
                    strokeDasharray="68.3 170.5"
                    strokeDashoffset="0"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Settlement: 6 (21.4%) -> 51.1 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="15"
                    strokeDasharray="51.1 187.7"
                    strokeDashoffset="-68.3"
                    transform="rotate(-90 50 50)"
                  />
                  {/* User: 5 (17.9%) -> 42.7 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="15"
                    strokeDasharray="42.7 196.1"
                    strokeDashoffset="-119.4"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Compliance: 4 (14.3%) -> 34.1 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#8b5cf6"
                    strokeWidth="15"
                    strokeDasharray="34.1 204.7"
                    strokeDashoffset="-162.1"
                    transform="rotate(-90 50 50)"
                  />
                  {/* System: 3 (10.7%) -> 25.5 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#6366f1"
                    strokeWidth="15"
                    strokeDasharray="25.5 213.3"
                    strokeDashoffset="-196.2"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Others: 2 (7.1%) -> 17.0 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#94a3b8"
                    strokeWidth="15"
                    strokeDasharray="17.0 221.8"
                    strokeDashoffset="-221.7"
                    transform="rotate(-90 50 50)"
                  />
                </svg>

                <div className="nc-donut-center-text">
                  <span className="total">28</span>
                  <span className="label">Total</span>
                </div>
              </div>

              {/* Legend */}
              <div className="nc-donut-legend">
                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span className="nc-legend-label">Trade</span>
                  </div>
                  <span className="nc-legend-val">8 (28.6%)</span>
                </div>

                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span className="nc-legend-label">Settlement</span>
                  </div>
                  <span className="nc-legend-val">6 (21.4%)</span>
                </div>

                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="nc-legend-label">User</span>
                  </div>
                  <span className="nc-legend-val">5 (17.9%)</span>
                </div>

                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                    <span className="nc-legend-label">Compliance</span>
                  </div>
                  <span className="nc-legend-val">4 (14.3%)</span>
                </div>

                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#6366f1' }}></span>
                    <span className="nc-legend-label">System</span>
                  </div>
                  <span className="nc-legend-val">3 (10.7%)</span>
                </div>

                <div className="nc-legend-item">
                  <div className="nc-legend-left">
                    <span className="nc-legend-dot" style={{ backgroundColor: '#94a3b8' }}></span>
                    <span className="nc-legend-label">Others</span>
                  </div>
                  <span className="nc-legend-val">2 (7.1%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Notifications by Channel (Bar Chart) */}
          <div className="nc-card">
            <div className="nc-card-header">
              <span className="nc-card-title">
                <BarChart2 size={14} color="#2563eb" />
                <span>Notifications by Channel</span>
              </span>
            </div>

            <div className="nc-bar-chart-list">
              <div className="nc-bar-item">
                <span className="nc-bar-name">In-App</span>
                <div className="nc-bar-track">
                  <div className="nc-bar-fill" style={{ width: '78.6%', backgroundColor: '#2563eb' }}></div>
                </div>
                <span className="nc-bar-val">22 (78.6%)</span>
              </div>

              <div className="nc-bar-item">
                <span className="nc-bar-name">Email</span>
                <div className="nc-bar-track">
                  <div className="nc-bar-fill" style={{ width: '64.3%', backgroundColor: '#0d9488' }}></div>
                </div>
                <span className="nc-bar-val">18 (64.3%)</span>
              </div>

              <div className="nc-bar-item">
                <span className="nc-bar-name">SMS</span>
                <div className="nc-bar-track">
                  <div className="nc-bar-fill" style={{ width: '21.4%', backgroundColor: '#a855f7' }}></div>
                </div>
                <span className="nc-bar-val">6 (21.4%)</span>
              </div>
            </div>
          </div>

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
        <div className="nc-modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="nc-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="nc-modal-header">
              <h3>Create Notification</h3>
              <button 
                type="button" 
                className="nc-details-close-btn"
                onClick={() => setIsCreateModalOpen(false)}
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSaveCreate}>
              <div className="nc-modal-body">
                <div className="nc-form-group full-width">
                  <label>Notification Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Dividend Distribution Notice"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="nc-form-group">
                  <label>Event Trigger *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Dividend payment completed"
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
                  <label>Delivery Channel(s)</label>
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
                    placeholder="Email/Notification subject line..."
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="nc-form-group full-width">
                  <label>Message Template</label>
                  <textarea 
                    rows={3}
                    placeholder="Write notification text with {placeholders}..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
              </div>

              <div className="nc-modal-footer">
                <button 
                  type="button" 
                  className="nc-btn-cancel"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="nc-btn-submit">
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
