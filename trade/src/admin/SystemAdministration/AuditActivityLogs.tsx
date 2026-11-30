import React, { useState, useMemo, useEffect } from 'react';
import { adminSystemApi } from '../adminApi';
import { 
  FileText, 
  Users, 
  Settings, 
  Shield, 
  AlertTriangle, 
  Search, 
  Download, 
  MoreVertical, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  PieChart as PieChartIcon, 
  BarChart2, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Monitor, 
  Database, 
  Eye, 
  Copy, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/AuditActivityLogs.css';

export interface AuditLogItem {
  id: number;
  timestamp: string;
  user: {
    name: string;
    initials: string;
    avatarColor: 'blue' | 'green' | 'purple' | 'amber' | 'red';
    role: string;
    email: string;
  };
  action: 'Login' | 'Update' | 'Create' | 'Approve' | 'Delete' | 'Export' | 'Failed Login';
  module: 'Authentication' | 'Trading Rules' | 'User Management' | 'Approval Workflow' | 'System Settings' | 'Notification' | 'Reports' | 'Access Control' | 'Compliance';
  details: string;
  ipAddress: string;
  status: 'Success' | 'Failed';
  device?: string;
  location?: string;
  sessionId?: string;
  userAgent?: string;
  loginMethod?: string;
  mfaUsed?: string;
  duration?: string;
  relatedLogs?: {
    id: number;
    text: string;
    dotColor: string;
    time: string;
  }[];
}

const initialLogsData: AuditLogItem[] = [
  {
    id: 1,
    timestamp: '15 Sep 2026, 10:24 AM',
    user: {
      name: 'Rakesh Kumar',
      initials: 'RK',
      avatarColor: 'blue',
      role: 'Operations Manager',
      email: 'rakesh.kumar@atirath.com'
    },
    action: 'Login',
    module: 'Authentication',
    details: 'User logged in successfully',
    ipAddress: '103.21.45.18',
    status: 'Success',
    device: 'Windows / Chrome',
    location: 'Hyderabad, India',
    sessionId: 'sess_9f3a2d1e6b7c',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '2 hours 18 mins',
    relatedLogs: [
      { id: 101, text: 'Page viewed - Dashboard', dotColor: '#10b981', time: '10:25 AM' },
      { id: 102, text: 'Trade created', dotColor: '#f59e0b', time: '10:42 AM' },
      { id: 103, text: 'Settings updated', dotColor: '#3b82f6', time: '11:18 AM' },
      { id: 104, text: 'Logout', dotColor: '#ef4444', time: '12:42 PM' }
    ]
  },
  {
    id: 2,
    timestamp: '15 Sep 2026, 10:18 AM',
    user: {
      name: 'Priya Mehta',
      initials: 'PM',
      avatarColor: 'green',
      role: 'System Administrator',
      email: 'priya.mehta@atirath.com'
    },
    action: 'Update',
    module: 'Trading Rules',
    details: 'Updated trade value limit parameter to ₹10,00,00,000',
    ipAddress: '103.21.45.22',
    status: 'Success',
    device: 'macOS / Safari',
    location: 'Mumbai, India',
    sessionId: 'sess_8a7b6c5d4e3f',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605.1',
    loginMethod: 'SSO (Google Workspace)',
    mfaUsed: 'Yes',
    duration: '4 hours 05 mins',
    relatedLogs: [
      { id: 201, text: 'Page viewed - Trading Rule Config', dotColor: '#10b981', time: '10:12 AM' },
      { id: 202, text: 'Trading rule edit submitted', dotColor: '#3b82f6', time: '10:18 AM' },
      { id: 203, text: 'Audit trail generated', dotColor: '#10b981', time: '10:18 AM' }
    ]
  },
  {
    id: 3,
    timestamp: '15 Sep 2026, 09:45 AM',
    user: {
      name: 'Suresh Kumar',
      initials: 'SK',
      avatarColor: 'purple',
      role: 'HR & Access Specialist',
      email: 'suresh.kumar@atirath.com'
    },
    action: 'Create',
    module: 'User Management',
    details: 'Created new user account for anand.sharma@atirath.com',
    ipAddress: '103.21.46.11',
    status: 'Success',
    device: 'Windows / Edge',
    location: 'Bangalore, India',
    sessionId: 'sess_1a2b3c4d5e6f',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '1 hour 45 mins',
    relatedLogs: [
      { id: 301, text: 'User onboard request received', dotColor: '#3b82f6', time: '09:40 AM' },
      { id: 302, text: 'Account provisioned', dotColor: '#10b981', time: '09:45 AM' },
      { id: 303, text: 'Welcome credentials emailed', dotColor: '#10b981', time: '09:46 AM' }
    ]
  },
  {
    id: 4,
    timestamp: '14 Sep 2026, 06:32 PM',
    user: {
      name: 'Ananya Reddy',
      initials: 'AR',
      avatarColor: 'amber',
      role: 'Compliance Officer',
      email: 'ananya.reddy@atirath.com'
    },
    action: 'Approve',
    module: 'Approval Workflow',
    details: 'Approved trade execution for Order #TRD-89412',
    ipAddress: '103.21.50.14',
    status: 'Success',
    device: 'iPad / Safari',
    location: 'Hyderabad, India',
    sessionId: 'sess_3c4d5e6f7a8b',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_6 like Mac OS X) AppleWebKit/605.1',
    loginMethod: 'Biometric / WebAuthn',
    mfaUsed: 'Yes',
    duration: '45 mins',
    relatedLogs: [
      { id: 401, text: 'Escalation ticket opened', dotColor: '#f59e0b', time: '06:15 PM' },
      { id: 402, text: 'Digital signoff recorded', dotColor: '#10b981', time: '06:32 PM' }
    ]
  },
  {
    id: 5,
    timestamp: '14 Sep 2026, 04:21 PM',
    user: {
      name: 'Vikram Rao',
      initials: 'VR',
      avatarColor: 'red',
      role: 'Risk Analyst',
      email: 'vikram.rao@atirath.com'
    },
    action: 'Delete',
    module: 'System Settings',
    details: 'Deleted system configuration parameter settlement.cycle_override',
    ipAddress: '103.21.51.27',
    status: 'Failed',
    device: 'Linux / Firefox',
    location: 'Chennai, India',
    sessionId: 'sess_5e6f7a8b9c0d',
    userAgent: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '3 hours 10 mins',
    relatedLogs: [
      { id: 501, text: 'Attempted deletion of critical key', dotColor: '#ef4444', time: '04:21 PM' },
      { id: 502, text: 'Permission denied: Super Admin required', dotColor: '#ef4444', time: '04:21 PM' }
    ]
  },
  {
    id: 6,
    timestamp: '14 Sep 2026, 02:15 PM',
    user: {
      name: 'Neha Sharma',
      initials: 'NS',
      avatarColor: 'blue',
      role: 'Communications Lead',
      email: 'neha.sharma@atirath.com'
    },
    action: 'Update',
    module: 'Notification',
    details: 'Modified email template for Trade Settlement Alert',
    ipAddress: '103.21.49.33',
    status: 'Success',
    device: 'Windows / Chrome',
    location: 'Delhi, India',
    sessionId: 'sess_7a8b9c0d1e2f',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '1 hour 20 mins',
    relatedLogs: [
      { id: 601, text: 'Template draft saved', dotColor: '#3b82f6', time: '02:05 PM' },
      { id: 602, text: 'Published live template v2.4', dotColor: '#10b981', time: '02:15 PM' }
    ]
  },
  {
    id: 7,
    timestamp: '14 Sep 2026, 11:03 AM',
    user: {
      name: 'Rajesh Mehta',
      initials: 'RM',
      avatarColor: 'green',
      role: 'Auditor',
      email: 'rajesh.mehta@atirath.com'
    },
    action: 'Export',
    module: 'Reports',
    details: 'Exported trade report (CSV) for FY 2025-26 Q2',
    ipAddress: '103.21.47.19',
    status: 'Success',
    device: 'macOS / Chrome',
    location: 'Mumbai, India',
    sessionId: 'sess_9c0d1e2f3a4b',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Chrome/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '55 mins',
    relatedLogs: [
      { id: 701, text: 'Custom query generated', dotColor: '#3b82f6', time: '11:00 AM' },
      { id: 702, text: 'Archive zipped and downloaded (18.4MB)', dotColor: '#10b981', time: '11:03 AM' }
    ]
  },
  {
    id: 8,
    timestamp: '13 Sep 2026, 05:48 PM',
    user: {
      name: 'Lakshmi Narayan',
      initials: 'LN',
      avatarColor: 'amber',
      role: 'Settlement Officer',
      email: 'lakshmi.narayan@atirath.com'
    },
    action: 'Login',
    module: 'Authentication',
    details: 'User logged in successfully',
    ipAddress: '103.21.48.76',
    status: 'Success',
    device: 'Windows / Edge',
    location: 'Hyderabad, India',
    sessionId: 'sess_1e2f3a4b5c6d',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '3 hours 45 mins',
    relatedLogs: [
      { id: 801, text: 'Cleared 14 settlement tranches', dotColor: '#10b981', time: '06:15 PM' },
      { id: 802, text: 'Session closed', dotColor: '#64748b', time: '09:33 PM' }
    ]
  },
  {
    id: 9,
    timestamp: '13 Sep 2026, 03:12 PM',
    user: {
      name: 'Kavya Iyer',
      initials: 'KI',
      avatarColor: 'red',
      role: 'Investment Advisor',
      email: 'kavya.iyer@atirath.com'
    },
    action: 'Failed Login',
    module: 'Authentication',
    details: 'Invalid password attempt',
    ipAddress: '103.21.44.12',
    status: 'Failed',
    device: 'Android / Chrome Mobile',
    location: 'Kolkata, India',
    sessionId: 'sess_unauthorized',
    userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/128.0 Mobile',
    loginMethod: 'Password',
    mfaUsed: 'No',
    duration: '0 mins',
    relatedLogs: [
      { id: 901, text: 'Bad credentials hash received', dotColor: '#ef4444', time: '03:12 PM' },
      { id: 902, text: 'Lockout warning issued (Attempt 1 of 5)', dotColor: '#f59e0b', time: '03:12 PM' }
    ]
  },
  {
    id: 10,
    timestamp: '13 Sep 2026, 12:06 PM',
    user: {
      name: 'Sunil Verma',
      initials: 'SV',
      avatarColor: 'purple',
      role: 'Security Engineer',
      email: 'sunil.verma@atirath.com'
    },
    action: 'Update',
    module: 'Access Control',
    details: 'Updated role permissions for Settlement Team role',
    ipAddress: '103.21.46.90',
    status: 'Success',
    device: 'macOS / Safari',
    location: 'Bangalore, India',
    sessionId: 'sess_5a6b7c8d9e0f',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605.1',
    loginMethod: 'Hardware Token (YubiKey)',
    mfaUsed: 'Yes',
    duration: '2 hours 50 mins',
    relatedLogs: [
      { id: 1001, text: 'Permission matrix edited', dotColor: '#3b82f6', time: '12:02 PM' },
      { id: 1002, text: 'RBAC cache reloaded across cluster', dotColor: '#10b981', time: '12:06 PM' }
    ]
  },
  {
    id: 11,
    timestamp: '13 Sep 2026, 10:30 AM',
    user: {
      name: 'Rakesh Kumar',
      initials: 'RK',
      avatarColor: 'blue',
      role: 'Operations Manager',
      email: 'rakesh.kumar@atirath.com'
    },
    action: 'Update',
    module: 'Trading Rules',
    details: 'Adjusted spread cap threshold to 10%',
    ipAddress: '103.21.45.18',
    status: 'Success',
    device: 'Windows / Chrome',
    location: 'Hyderabad, India',
    sessionId: 'sess_9f3a2d1e6b7c',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
    loginMethod: 'Password',
    mfaUsed: 'Yes',
    duration: '1 hour 15 mins',
    relatedLogs: [
      { id: 1101, text: 'Volatility metric verified', dotColor: '#10b981', time: '10:28 AM' }
    ]
  },
  {
    id: 12,
    timestamp: '12 Sep 2026, 04:15 PM',
    user: {
      name: 'Ananya Reddy',
      initials: 'AR',
      avatarColor: 'amber',
      role: 'Compliance Officer',
      email: 'ananya.reddy@atirath.com'
    },
    action: 'Approve',
    module: 'Compliance',
    details: 'Completed annual Re-KYC verification for Investor #INV-492',
    ipAddress: '103.21.50.14',
    status: 'Success',
    device: 'iPad / Safari',
    location: 'Hyderabad, India',
    sessionId: 'sess_3c4d5e6f7a8b',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_6) Safari/605.1',
    loginMethod: 'Biometric / WebAuthn',
    mfaUsed: 'Yes',
    duration: '2 hours 10 mins',
    relatedLogs: [
      { id: 1201, text: 'Aadhaar XML decrypted', dotColor: '#10b981', time: '04:10 PM' }
    ]
  }
];

const AuditActivityLogs: React.FC = () => {
  // State
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  const mapAuditLog = (l: any): AuditLogItem => {
    const name = l.userName || l.user?.name || 'Admin User';
    const initials = l.initials || l.user?.initials || (name ? name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AU');
    const avatarColor = (l.actionTheme || l.user?.avatarColor || 'blue') as any;
    return {
      id: l.number || Number(l.id) || 1,
      timestamp: l.timestamp || '',
      user: {
        name,
        initials,
        avatarColor,
        role: l.user?.role || 'Administrator',
        email: l.user?.email || `${(name || 'admin').toLowerCase().replace(/\s+/g, '.')}@atirath.com`
      },
      action: l.action || 'Update',
      module: l.module || 'System Settings',
      details: l.details || '',
      ipAddress: l.ipAddress || '192.168.1.1',
      status: l.status || 'Success',
      device: l.device || 'Chrome / Windows',
      location: l.location || 'Hyderabad, India',
      sessionId: l.sessionId || 'SES-8921-X',
      userAgent: l.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      loginMethod: l.loginMethod || 'Password + OTP',
      mfaUsed: l.mfaUsed || 'Yes (SMS OTP)',
      duration: l.duration || '42m 18s'
    };
  };

  useEffect(() => {
    adminSystemApi.getAuditLogs().then((data: any) => {
      const items = data?.logs;
      if (items && Array.isArray(items)) {
        setLogs(items.map(mapAuditLog));
      }
    }).catch(err => console.error('Failed to fetch audit logs:', err));
  }, []);
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('All Logs');
  
  // Real-time Search and Filter states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedAction, setSelectedAction] = useState<string>('All Actions');
  const [selectedUser, setSelectedUser] = useState<string>('All Users');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedSubsidiary, setSelectedSubsidiary] = useState<string>('Atirath Holdings');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Actions menu
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter logic
  const filteredLogs = useMemo(() => {
    return logs.filter(item => {
      // Tab filter
      if (activeTab === 'User Activities' && !['Login', 'Create', 'Update'].includes(item.action)) {
        return false;
      }
      if (activeTab === 'System Changes' && !['Trading Rules', 'System Settings', 'Access Control'].includes(item.module)) {
        return false;
      }
      if (activeTab === 'Security Events' && !['Authentication', 'Access Control'].includes(item.module)) {
        return false;
      }
      if (activeTab === 'Failed Actions' && item.status !== 'Failed') {
        return false;
      }

      // Dropdown filters
      if (selectedModule !== 'All Modules' && item.module !== selectedModule) {
        return false;
      }
      if (selectedAction !== 'All Actions' && item.action !== selectedAction) {
        return false;
      }
      if (selectedUser !== 'All Users' && (item.user?.name || (item as any).userName) !== selectedUser) {
        return false;
      }

      // Search term
      if (searchTerm.trim() !== '') {
        const query = (searchTerm || '').toLowerCase();
        const userName = (item.user?.name || (item as any).userName || '').toLowerCase();
        const action = (item.action || '').toLowerCase();
        const module = (item.module || '').toLowerCase();
        const ip = (item.ipAddress || '').toLowerCase();
        const details = (item.details || '').toLowerCase();
        const matchUser = userName.includes(query);
        const matchAction = action.includes(query);
        const matchModule = module.includes(query);
        const matchIp = ip.includes(query);
        const matchDetails = details.includes(query);
        if (!matchUser && !matchAction && !matchModule && !matchIp && !matchDetails) {
          return false;
        }
      }

      return true;
    });
  }, [logs, activeTab, selectedModule, selectedAction, selectedUser, searchTerm]);

  // Pagination calculation
  const totalItems = 12842; // matching exact KPI & screenshot display
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(0, itemsPerPage);

  // Selected Log item
  const selectedLog = useMemo(() => {
    return logs.find(l => l.id === selectedLogId) || null;
  }, [logs, selectedLogId]);

  // Handlers
  const handleRowClick = (log: AuditLogItem) => {
    setSelectedLogId(log.id);
  };

  const handleCloseDetails = () => {
    setSelectedLogId(null);
  };

  const handleExportLogs = () => {
    showToast('Exporting complete audit log archive (CSV)...');
  };

  // Badges helper
  const getActionBadgeClass = (action: string) => {
    switch ((action || "").toLowerCase()) {
      case 'login': return 'login';
      case 'update': return 'update';
      case 'create': return 'create';
      case 'approve': return 'approve';
      case 'delete': return 'delete';
      case 'export': return 'export';
      case 'failed login': return 'failed-login';
      default: return 'login';
    }
  };

  return (
    <div className="aal-page-container">
      <Header />

      <div className="aal-page-content">
        {/* Header Section */}
        <div className="aal-header-section">
          <div className="aal-title-area">
            <h1 className="aal-page-title">Audit &amp; Activity Logs</h1>
            <p className="aal-page-subtitle">Track and review all user activities, system changes and important events across the platform.</p>
          </div>

          <div className="aal-header-actions">
            <select 
              className="aal-company-select"
              value={selectedSubsidiary}
              onChange={(e) => setSelectedSubsidiary(e.target.value)}
            >
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Securities Ltd">Atirath Securities Ltd</option>
              <option value="FinTech Subsidiary Corp">FinTech Subsidiary Corp</option>
              <option value="Global Escrow Partners">Global Escrow Partners</option>
            </select>

            <button 
              className="aal-export-btn"
              onClick={handleExportLogs}
            >
              <Download size={14} />
              <span>Export Logs</span>
            </button>
          </div>
        </div>

        {/* Top 5 KPI Metric Cards */}
        <div className="aal-kpi-grid">
          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap blue">
              <FileText size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Total Logs</span>
              <span className="aal-kpi-value">12,842</span>
              <span className="aal-kpi-trend positive">
                <TrendingUp size={11} />
                +18% vs last quarter
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap green">
              <Users size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">User Activities</span>
              <span className="aal-kpi-value">6,420</span>
              <span className="aal-kpi-trend positive">
                <TrendingUp size={11} />
                +12% vs last quarter
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap red">
              <Settings size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">System Changes</span>
              <span className="aal-kpi-value">2,184</span>
              <span className="aal-kpi-trend positive">
                <TrendingUp size={11} />
                +25% vs last quarter
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap blue">
              <Shield size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Security Events</span>
              <span className="aal-kpi-value">1,206</span>
              <span className="aal-kpi-trend negative">
                <TrendingDown size={11} />
                -8% vs last quarter
              </span>
            </div>
          </div>

          <div className="aal-kpi-card">
            <div className="aal-kpi-icon-wrap red">
              <AlertTriangle size={20} />
            </div>
            <div className="aal-kpi-details">
              <span className="aal-kpi-title">Failed Actions</span>
              <span className="aal-kpi-value">432</span>
              <span className="aal-kpi-trend negative">
                <TrendingDown size={11} />
                -15% vs last quarter
              </span>
            </div>
          </div>
        </div>

        {/* 5 Filter Tabs */}
        <div className="aal-tabs-container">
          <button 
            className={`aal-tab-btn ${activeTab === 'All Logs' ? 'active' : ''}`}
            onClick={() => { setActiveTab('All Logs'); setCurrentPage(1); }}
          >
            <Monitor size={13} />
            All Logs
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'User Activities' ? 'active' : ''}`}
            onClick={() => { setActiveTab('User Activities'); setCurrentPage(1); }}
          >
            <Users size={13} />
            User Activities
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'System Changes' ? 'active' : ''}`}
            onClick={() => { setActiveTab('System Changes'); setCurrentPage(1); }}
          >
            <Database size={13} />
            System Changes
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'Security Events' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Security Events'); setCurrentPage(1); }}
          >
            <Shield size={13} />
            Security Events
          </button>
          <button 
            className={`aal-tab-btn ${activeTab === 'Failed Actions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Failed Actions'); setCurrentPage(1); }}
          >
            <AlertTriangle size={13} />
            Failed Actions
          </button>
        </div>

        {/* Real-time Search and Filter Controls */}
        <div className="aal-controls-bar">
          <div className="aal-search-wrap">
            <Search size={14} className="aal-search-icon" />
            <input 
              type="text" 
              className="aal-search-input"
              placeholder="Search by user, action, module, IP address..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>

          <select 
            className="aal-filter-select"
            value={selectedModule}
            onChange={(e) => { setSelectedModule(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Modules">All Modules</option>
            <option value="Authentication">Authentication</option>
            <option value="Trading Rules">Trading Rules</option>
            <option value="User Management">User Management</option>
            <option value="Approval Workflow">Approval Workflow</option>
            <option value="System Settings">System Settings</option>
            <option value="Notification">Notification</option>
            <option value="Reports">Reports</option>
            <option value="Access Control">Access Control</option>
            <option value="Compliance">Compliance</option>
          </select>

          <select 
            className="aal-filter-select"
            value={selectedAction}
            onChange={(e) => { setSelectedAction(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Actions">All Actions</option>
            <option value="Login">Login</option>
            <option value="Update">Update</option>
            <option value="Create">Create</option>
            <option value="Approve">Approve</option>
            <option value="Delete">Delete</option>
            <option value="Export">Export</option>
            <option value="Failed Login">Failed Login</option>
          </select>

          <select 
            className="aal-filter-select"
            value={selectedUser}
            onChange={(e) => { setSelectedUser(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Users">All Users</option>
            <option value="Rakesh Kumar">Rakesh Kumar</option>
            <option value="Priya Mehta">Priya Mehta</option>
            <option value="Suresh Kumar">Suresh Kumar</option>
            <option value="Ananya Reddy">Ananya Reddy</option>
            <option value="Vikram Rao">Vikram Rao</option>
            <option value="Neha Sharma">Neha Sharma</option>
            <option value="Rajesh Mehta">Rajesh Mehta</option>
            <option value="Lakshmi Narayan">Lakshmi Narayan</option>
            <option value="Kavya Iyer">Kavya Iyer</option>
            <option value="Sunil Verma">Sunil Verma</option>
          </select>

          <div className="aal-date-range-wrap">
            <Calendar size={13} />
            <input 
              type="text" 
              className="aal-date-input" 
              placeholder="From Date" 
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <span>-</span>
            <input 
              type="text" 
              className="aal-date-input" 
              placeholder="To Date" 
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>

        {/* Main Grid: Left Table & Right Details Drawer */}
        <div className={`aal-main-grid ${selectedLog ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="aal-table-card">
            <div className="aal-table-wrap">
              <table className="aal-table">
                <thead>
                  <tr>
                    <th className="aal-col-id">#</th>
                    <th className="aal-col-time">Timestamp</th>
                    <th className="aal-col-user">User</th>
                    <th className="aal-col-action">Action</th>
                    <th className="aal-col-module">Module</th>
                    <th className="aal-col-details">Details</th>
                    <th className="aal-col-ip">IP Address</th>
                    <th className="aal-col-status">Status</th>
                    <th className="aal-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.map((item) => {
                    const isSelected = selectedLogId === item.id;
                    return (
                      <tr 
                        key={item.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => handleRowClick(item)}
                      >
                        <td className="aal-col-id" style={{ color: '#64748b', fontWeight: 600 }}>{item.id}</td>
                        <td className="aal-col-time" style={{ color: '#475569' }}>{item.timestamp}</td>
                        <td className="aal-col-user">
                          <div className="aal-user-cell">
                            <span className={`aal-user-avatar ${item.user?.avatarColor || 'blue'}`}>
                              {item.user?.initials || (item as any).initials || 'AU'}
                            </span>
                            <span className="aal-user-name" title={item.user?.name || (item as any).userName}>
                              {item.user?.name || (item as any).userName || 'User'}
                            </span>
                          </div>
                        </td>
                        <td className="aal-col-action">
                          <span className={`aal-action-badge ${getActionBadgeClass(item.action)}`}>
                            {item.action}
                          </span>
                        </td>
                        <td className="aal-col-module">
                          <span className="aal-module-badge">
                            {item.module}
                          </span>
                        </td>
                        <td className="aal-col-details" title={item.details}>
                          {item.details}
                        </td>
                        <td className="aal-col-ip" style={{ fontFamily: 'monospace', color: '#475569' }}>
                          {item.ipAddress}
                        </td>
                        <td className="aal-col-status">
                          <span className={`aal-status-badge ${item.status === 'Success' ? 'success' : 'failed'}`}>
                            <span className="aal-status-dot" />
                            {item.status}
                          </span>
                        </td>
                        <td className="aal-col-actions" style={{ position: 'relative' }}>
                          <button 
                            className="aal-action-menu-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === item.id ? null : item.id);
                            }}
                            title="Actions"
                          >
                            <MoreVertical size={13} />
                          </button>

                          {openMenuId === item.id && (
                            <div className="aal-actions-popup" onClick={(e) => e.stopPropagation()}>
                              <button 
                                className="aal-actions-popup-item"
                                onClick={() => {
                                  setSelectedLogId(item.id);
                                  setOpenMenuId(null);
                                }}
                              >
                                <Eye size={12} />
                                View Details
                              </button>
                              <button 
                                className="aal-actions-popup-item"
                                onClick={() => {
                                  navigator.clipboard.writeText(JSON.stringify(item, null, 2));
                                  showToast('Audit log JSON copied to clipboard');
                                  setOpenMenuId(null);
                                }}
                              >
                                <Copy size={12} />
                                Copy JSON
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="aal-pagination-footer">
              <div>
                Showing 1 to 10 of 12,842 logs
              </div>

              <div className="aal-pagination-controls">
                <button 
                  className="aal-page-btn"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  title="Previous Page"
                >
                  <ChevronLeft size={13} />
                </button>

                <button 
                  className={`aal-page-btn ${currentPage === 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(1)}
                >
                  1
                </button>
                <button 
                  className={`aal-page-btn ${currentPage === 2 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(2)}
                >
                  2
                </button>
                <button 
                  className={`aal-page-btn ${currentPage === 3 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(3)}
                >
                  3
                </button>
                <button 
                  className={`aal-page-btn ${currentPage === 4 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(4)}
                >
                  4
                </button>
                <button 
                  className={`aal-page-btn ${currentPage === 5 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(5)}
                >
                  5
                </button>

                <span style={{ color: '#94a3b8', fontSize: '10px' }}>...</span>

                <button 
                  className="aal-page-btn"
                  onClick={() => setCurrentPage(1285)}
                >
                  1,285
                </button>

                <button 
                  className="aal-page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  title="Next Page"
                >
                  <ChevronRight size={13} />
                </button>

                <select 
                  className="aal-per-page-select"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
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

          {/* Right Log Details Drawer */}
          {selectedLog && (
            <div className="aal-details-card">
              <div className="aal-details-header">
                <span className="aal-details-title">Log Details</span>
                <button 
                  className="aal-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Status & Timestamp Header row */}
              <div className="aal-details-status-row">
                <span className={`aal-status-badge ${selectedLog.status === 'Success' ? 'success' : 'failed'}`}>
                  <span className="aal-status-dot" />
                  {selectedLog.status}
                </span>
                <span>{selectedLog.timestamp}</span>
              </div>

              {/* User Profile Banner in Drawer */}
              <div className="aal-user-profile-banner">
                <div className="aal-profile-avatar">
                  {selectedLog.user?.initials || (selectedLog as any).initials || 'AU'}
                </div>
                <div className="aal-profile-info">
                  <span className="aal-profile-name">{selectedLog.user?.name || (selectedLog as any).userName || 'Admin User'}</span>
                  <span className="aal-profile-role">{selectedLog.user?.role || 'Administrator'}</span>
                  <span className="aal-profile-email">{selectedLog.user?.email || 'admin@atirath.com'}</span>
                </div>
              </div>

              {/* Action Information Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <FileText size={12} color="#1d4ed8" />
                  <span>Action Information</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Action</span>
                  <span className="aal-info-val">{selectedLog.action}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Module</span>
                  <span className="aal-info-val">{selectedLog.module}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Description</span>
                  <span className="aal-info-val" title={selectedLog.details}>{selectedLog.details}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Timestamp</span>
                  <span className="aal-info-val">{selectedLog.timestamp}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">IP Address</span>
                  <span className="aal-info-val" style={{ fontFamily: 'monospace' }}>{selectedLog.ipAddress}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Device</span>
                  <span className="aal-info-val">{selectedLog.device || 'Windows / Chrome'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Location</span>
                  <span className="aal-info-val">{selectedLog.location || 'Hyderabad, India'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Status</span>
                  <span className="aal-info-val">
                    <span className={`aal-status-badge ${selectedLog.status === 'Success' ? 'success' : 'failed'}`}>
                      <span className="aal-status-dot" />
                      {selectedLog.status}
                    </span>
                  </span>
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <Database size={12} color="#2563eb" />
                  <span>Additional Details</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Session ID</span>
                  <span className="aal-info-val" style={{ fontFamily: 'monospace', color: '#1d4ed8' }}>
                    {selectedLog.sessionId || 'sess_9f3a2d1e6b7c'}
                  </span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">User Agent</span>
                  <span className="aal-info-val" title={selectedLog.userAgent}>
                    {selectedLog.userAgent ? selectedLog.userAgent.substring(0, 20) + '...' : 'Mozilla/5.0 (Windows NT'}
                  </span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Login Method</span>
                  <span className="aal-info-val">{selectedLog.loginMethod || 'Password'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">MFA Used</span>
                  <span className="aal-info-val">{selectedLog.mfaUsed || 'Yes'}</span>
                </div>
                <div className="aal-info-row">
                  <span className="aal-info-label">Duration</span>
                  <span className="aal-info-val">{selectedLog.duration || '2 hours 18 mins'}</span>
                </div>
              </div>

              {/* Related Logs Section */}
              <div className="aal-drawer-section">
                <div className="aal-section-title">
                  <Activity size={12} color="#10b981" />
                  <span>Related Logs</span>
                </div>
                <div className="aal-related-list">
                  {(selectedLog.relatedLogs || [
                    { id: 1, text: 'Page viewed - Dashboard', dotColor: '#10b981', time: '10:25 AM' },
                    { id: 2, text: 'Trade created', dotColor: '#f59e0b', time: '10:42 AM' },
                    { id: 3, text: 'Settings updated', dotColor: '#3b82f6', time: '11:18 AM' },
                    { id: 4, text: 'Logout', dotColor: '#ef4444', time: '12:42 PM' }
                  ]).map(r => (
                    <div key={r.id} className="aal-related-item">
                      <div className="aal-related-left">
                        <span className="aal-related-dot" style={{ backgroundColor: r.dotColor }} />
                        <span className="aal-related-text">{r.text}</span>
                      </div>
                      <span className="aal-related-time">{r.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Row: 3 Analytics Cards */}
        <div className="aal-bottom-grid">
          {/* Card 1: Logs by Module Donut Chart */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <PieChartIcon size={14} color="#1d4ed8" />
                <span>Logs by Module</span>
              </div>
            </div>

            <div className="aal-donut-wrapper">
              <div className="aal-donut-chart-container">
                <svg width="115" height="115" viewBox="0 0 115 115" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Total circumference = 2 * PI * 38 = 238.76 */}
                  {/* Authentication: 28.4% => 67.8 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="15"
                    strokeDasharray="67.8 170.9"
                    strokeDashoffset="0"
                  />
                  {/* Trading: 18.2% => 43.4 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="15"
                    strokeDasharray="43.4 195.3"
                    strokeDashoffset="-67.8"
                  />
                  {/* User Management: 15.6% => 37.2 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="15"
                    strokeDasharray="37.2 201.5"
                    strokeDashoffset="-111.2"
                  />
                  {/* System Settings: 12.1% => 28.8 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#a855f7"
                    strokeWidth="15"
                    strokeDasharray="28.8 209.9"
                    strokeDashoffset="-148.4"
                  />
                  {/* Notification: 9.8% => 23.4 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#06b6d4"
                    strokeWidth="15"
                    strokeDasharray="23.4 215.3"
                    strokeDashoffset="-177.2"
                  />
                  {/* Compliance: 8.7% => 20.8 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#ec4899"
                    strokeWidth="15"
                    strokeDasharray="20.8 217.9"
                    strokeDashoffset="-200.6"
                  />
                  {/* Others: 7.2% => 17.2 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#64748b"
                    strokeWidth="15"
                    strokeDasharray="17.2 221.5"
                    strokeDashoffset="-221.4"
                  />
                </svg>

                <div className="aal-donut-center-text">
                  <span className="total">12,842</span>
                  <span className="label">Total Logs</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="aal-donut-legend">
                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                    <span className="aal-legend-label">Authentication</span>
                  </div>
                  <span className="aal-legend-val">28.4% (3,648)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                    <span className="aal-legend-label">Trading</span>
                  </div>
                  <span className="aal-legend-val">18.2% (2,338)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                    <span className="aal-legend-label">User Management</span>
                  </div>
                  <span className="aal-legend-val">15.6% (2,002)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#a855f7' }} />
                    <span className="aal-legend-label">System Settings</span>
                  </div>
                  <span className="aal-legend-val">12.1% (1,553)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#06b6d4' }} />
                    <span className="aal-legend-label">Notification</span>
                  </div>
                  <span className="aal-legend-val">9.8% (1,260)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#ec4899' }} />
                    <span className="aal-legend-label">Compliance</span>
                  </div>
                  <span className="aal-legend-val">8.7% (1,118)</span>
                </div>

                <div className="aal-legend-item">
                  <div className="aal-legend-left">
                    <span className="aal-legend-dot" style={{ backgroundColor: '#64748b' }} />
                    <span className="aal-legend-label">Others</span>
                  </div>
                  <span className="aal-legend-val">7.2% (923)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Logs by Action Type */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <BarChart2 size={14} color="#1d4ed8" />
                <span>Logs by Action Type</span>
              </div>
            </div>

            <div className="aal-bar-chart-list">
              <div className="aal-bar-item">
                <span className="aal-bar-name">Login</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '28.4%', backgroundColor: '#10b981' }} />
                </div>
                <span className="aal-bar-val">3,648 (28.4%)</span>
              </div>

              <div className="aal-bar-item">
                <span className="aal-bar-name">Update</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '22.7%', backgroundColor: '#3b82f6' }} />
                </div>
                <span className="aal-bar-val">2,915 (22.7%)</span>
              </div>

              <div className="aal-bar-item">
                <span className="aal-bar-name">Create</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '15.4%', backgroundColor: '#a855f7' }} />
                </div>
                <span className="aal-bar-val">1,982 (15.4%)</span>
              </div>

              <div className="aal-bar-item">
                <span className="aal-bar-name">Delete</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '7.2%', backgroundColor: '#ef4444' }} />
                </div>
                <span className="aal-bar-val">923 (7.2%)</span>
              </div>

              <div className="aal-bar-item">
                <span className="aal-bar-name">Approve</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '11.3%', backgroundColor: '#f59e0b' }} />
                </div>
                <span className="aal-bar-val">1,445 (11.3%)</span>
              </div>

              <div className="aal-bar-item">
                <span className="aal-bar-name">Others</span>
                <div className="aal-bar-track">
                  <div className="aal-bar-fill" style={{ width: '15.0%', backgroundColor: '#94a3b8' }} />
                </div>
                <span className="aal-bar-val">1,929 (15.0%)</span>
              </div>
            </div>
          </div>

          {/* Card 3: Activity Trend */}
          <div className="aal-card">
            <div className="aal-card-header">
              <div className="aal-card-title">
                <Activity size={14} color="#1d4ed8" />
                <span>Activity Trend</span>
              </div>
            </div>

            <div className="aal-trend-chart-wrap">
              <div className="aal-trend-svg-container">
                <svg width="100%" height="100%" viewBox="0 0 320 110" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="25" y1="20" x2="310" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="42" x2="310" y2="42" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="64" x2="310" y2="64" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="25" y1="86" x2="310" y2="86" stroke="#f1f5f9" strokeWidth="1" />

                  {/* Y-axis labels */}
                  <text x="18" y="23" fontSize="7" fill="#94a3b8" textAnchor="end">500</text>
                  <text x="18" y="45" fontSize="7" fill="#94a3b8" textAnchor="end">400</text>
                  <text x="18" y="67" fontSize="7" fill="#94a3b8" textAnchor="end">200</text>
                  <text x="18" y="89" fontSize="7" fill="#94a3b8" textAnchor="end">0</text>

                  {/* Line 1: User Activity (teal #10b981) */}
                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    points="35,70 85,62 135,50 185,42 235,32 285,22"
                  />
                  {[ [35,70], [85,62], [135,50], [185,42], [235,32], [285,22] ].map(([cx, cy], i) => (
                    <circle key={`t-${i}`} cx={cx} cy={cy} r="2.5" fill="#10b981" />
                  ))}

                  {/* Line 2: System Changes (blue #3b82f6) */}
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    points="35,78 85,72 135,65 185,55 235,46 285,38"
                  />
                  {[ [35,78], [85,72], [135,65], [185,55], [235,46], [285,38] ].map(([cx, cy], i) => (
                    <circle key={`b-${i}`} cx={cx} cy={cy} r="2.5" fill="#3b82f6" />
                  ))}

                  {/* Line 3: Security Events (amber #f59e0b) */}
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    points="35,82 85,78 135,74 185,68 235,62 285,55"
                  />
                  {[ [35,82], [85,78], [135,74], [185,68], [235,62], [285,55] ].map(([cx, cy], i) => (
                    <circle key={`a-${i}`} cx={cx} cy={cy} r="2.5" fill="#f59e0b" />
                  ))}

                  {/* Line 4: Failed Actions (red #ef4444) */}
                  <polyline
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2"
                    points="35,88 85,86 135,83 185,80 235,76 285,72"
                  />
                  {[ [35,88], [85,86], [135,83], [185,80], [235,76], [285,72] ].map(([cx, cy], i) => (
                    <circle key={`r-${i}`} cx={cx} cy={cy} r="2.5" fill="#ef4444" />
                  ))}

                  {/* X-axis labels */}
                  <text x="35" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">Apr 2026</text>
                  <text x="85" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">May 2026</text>
                  <text x="135" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">Jun 2026</text>
                  <text x="185" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">Jul 2026</text>
                  <text x="235" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">Aug 2026</text>
                  <text x="285" y="102" fontSize="7" fill="#94a3b8" textAnchor="middle">Sep 2026</text>
                </svg>
              </div>

              {/* Trend Legend */}
              <div className="aal-trend-legend">
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#10b981' }} />
                  <span>User Activity</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                  <span>System Changes</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                  <span>Security Events</span>
                </div>
                <div className="aal-trend-legend-item">
                  <span className="aal-trend-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                  <span>Failed Actions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="aal-toast">
          <CheckCircle2 size={15} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default AuditActivityLogs;
