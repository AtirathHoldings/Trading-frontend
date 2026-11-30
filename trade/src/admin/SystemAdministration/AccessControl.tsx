import React, { useState, useEffect } from 'react';
import { adminSystemApi } from '../adminApi';
import {
  Users,
  ShieldCheck,
  Lock,
  Clock,
  UserX,
  Plus,
  Search,
  Filter,
  MoreVertical,
  X,
  FileText,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PieChart,
  BarChart2,
  TrendingUp,
  Shield,
  Sliders,
  Layers,
  CheckCircle2,
  AlertCircle,
  Edit,
  Ban,
  Briefcase
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/AccessControl.css';

interface ModuleItem {
  name: string;
  level: 'Full Access' | 'Limited' | 'Read Only' | 'No Access';
}

interface AccessRecord {
  id: number;
  userName: string;
  initials: string;
  avatarColor: string;
  email: string;
  empId: string;
  department: string;
  company: string;
  roles: string;
  moduleAccess: string;
  accessLevel: 'Full Access' | 'Limited' | 'Read Only' | 'No Access';
  status: 'Active' | 'Pending' | 'Restricted' | 'Expired';
  grantedOn: string;
  expiresOn: string;
  grantedTime?: string;
  lastUpdated?: string;
  updatedBy?: string;
  primaryRole?: string;
  additionalRoles?: string;
  inheritedRoles?: string;
  modules?: ModuleItem[];
  recentActivities?: {
    type: 'blue' | 'yellow' | 'red';
    title: string;
    time: string;
  }[];
}

const initialAccessRecords: AccessRecord[] = [
  {
    id: 1,
    userName: 'Rakesh Kumar',
    initials: 'RK',
    avatarColor: 'blue',
    email: 'rakesh.kumar@atirath.com',
    empId: 'EMP-2026-001',
    department: 'Operations',
    company: 'Atirath Holdings',
    roles: 'Operations Manager',
    moduleAccess: 'Trading, Settlement +3',
    accessLevel: 'Full Access',
    status: 'Active',
    grantedOn: '01 Jan 2026',
    expiresOn: '-',
    grantedTime: '01 Jan 2026, 10:00 AM',
    lastUpdated: '15 Sep 2026, 09:30 AM',
    updatedBy: 'Admin User',
    primaryRole: 'Operations Manager',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Trade Management', level: 'Full Access' },
      { name: 'Settlement', level: 'Full Access' },
      { name: 'Escrow', level: 'Full Access' },
      { name: 'Disputes', level: 'Limited' },
      { name: 'Reports', level: 'Read Only' },
      { name: 'System Administration', level: 'No Access' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Access updated', time: '15 Sep 2026, 09:30 AM by Admin User' },
      { type: 'yellow', title: 'Role assigned', time: '01 Jan 2026, 10:00 AM by System' },
      { type: 'red', title: 'Module access changed', time: '20 Dec 2025, 04:15 PM by Admin User' }
    ]
  },
  {
    id: 2,
    userName: 'Priya Mehta',
    initials: 'PM',
    avatarColor: 'green',
    email: 'priya.mehta@atirath.com',
    empId: 'EMP-2026-002',
    department: 'Finance',
    company: 'Atirath Holdings',
    roles: 'Finance Executive',
    moduleAccess: 'Payments, Reconciliation',
    accessLevel: 'Full Access',
    status: 'Active',
    grantedOn: '01 Jan 2026',
    expiresOn: '-',
    grantedTime: '01 Jan 2026, 10:15 AM',
    lastUpdated: '14 Sep 2026, 11:20 AM',
    updatedBy: 'Admin User',
    primaryRole: 'Finance Executive',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Payments', level: 'Full Access' },
      { name: 'Reconciliation', level: 'Full Access' },
      { name: 'Reports', level: 'Limited' },
      { name: 'Disputes', level: 'Read Only' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Payment approval rights granted', time: '14 Sep 2026, 11:20 AM by Admin User' },
      { type: 'yellow', title: 'Role assigned', time: '01 Jan 2026, 10:15 AM by System' }
    ]
  },
  {
    id: 3,
    userName: 'Vikram Rao',
    initials: 'VR',
    avatarColor: 'purple',
    email: 'vikram.rao@atirath.com',
    empId: 'EMP-2026-003',
    department: 'Trading',
    company: 'Atirath Holdings',
    roles: 'Trade Analyst',
    moduleAccess: 'Trading, Reports',
    accessLevel: 'Limited',
    status: 'Active',
    grantedOn: '02 Jan 2026',
    expiresOn: '31 Dec 2026',
    grantedTime: '02 Jan 2026, 11:00 AM',
    lastUpdated: '12 Sep 2026, 03:40 PM',
    updatedBy: 'Rakesh Kumar',
    primaryRole: 'Trade Analyst',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Trade Execution', level: 'Limited' },
      { name: 'Analytics & Reports', level: 'Read Only' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Access expiry extended to 31 Dec 2026', time: '12 Sep 2026, 03:40 PM by Rakesh Kumar' }
    ]
  },
  {
    id: 4,
    userName: 'Neha Sharma',
    initials: 'NS',
    avatarColor: 'blue',
    email: 'neha.sharma@atirath.com',
    empId: 'EMP-2026-004',
    department: 'Compliance',
    company: 'Atirath Holdings',
    roles: 'Compliance Officer',
    moduleAccess: 'KYC, Compliance +2',
    accessLevel: 'Limited',
    status: 'Active',
    grantedOn: '02 Jan 2026',
    expiresOn: '-',
    grantedTime: '02 Jan 2026, 09:30 AM',
    lastUpdated: '10 Sep 2026, 02:15 PM',
    updatedBy: 'Admin User',
    primaryRole: 'Compliance Officer',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'KYC Verification', level: 'Full Access' },
      { name: 'Compliance Review', level: 'Full Access' },
      { name: 'Audit Logs', level: 'Read Only' }
    ],
    recentActivities: [
      { type: 'blue', title: 'KYC review permissions granted', time: '10 Sep 2026, 02:15 PM by Admin User' }
    ]
  },
  {
    id: 5,
    userName: 'Suresh Kumar',
    initials: 'SK',
    avatarColor: 'blue',
    email: 'suresh.kumar@atirath.com',
    empId: 'EMP-2026-005',
    department: 'Operations',
    company: 'Atirath Holdings',
    roles: 'Settlement Executive',
    moduleAccess: 'Settlement, Escrow',
    accessLevel: 'Limited',
    status: 'Active',
    grantedOn: '03 Jan 2026',
    expiresOn: '31 Dec 2026',
    grantedTime: '03 Jan 2026, 10:45 AM',
    lastUpdated: '08 Sep 2026, 01:20 PM',
    updatedBy: 'Rakesh Kumar',
    primaryRole: 'Settlement Executive',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Settlement Clearing', level: 'Limited' },
      { name: 'Escrow Operations', level: 'Limited' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Escrow module access updated', time: '08 Sep 2026, 01:20 PM by Rakesh Kumar' }
    ]
  },
  {
    id: 6,
    userName: 'Lakshmi Narayan',
    initials: 'LN',
    avatarColor: 'green',
    email: 'lakshmi.narayan@atirath.com',
    empId: 'EMP-2026-006',
    department: 'Investor Relations',
    company: 'Atirath Holdings',
    roles: 'Investor Manager',
    moduleAccess: 'Investors, Reports',
    accessLevel: 'Read Only',
    status: 'Active',
    grantedOn: '03 Jan 2026',
    expiresOn: '-',
    grantedTime: '03 Jan 2026, 02:15 PM',
    lastUpdated: '05 Sep 2026, 10:00 AM',
    updatedBy: 'Admin User',
    primaryRole: 'Investor Manager',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Investor Directory', level: 'Read Only' },
      { name: 'Holdings Reports', level: 'Read Only' }
    ],
    recentActivities: [
      { type: 'yellow', title: 'Role assigned', time: '03 Jan 2026, 02:15 PM by System' }
    ]
  },
  {
    id: 7,
    userName: 'Ananya Reddy',
    initials: 'AR',
    avatarColor: 'orange',
    email: 'ananya.reddy@atirath.com',
    empId: 'EMP-2026-007',
    department: 'System Administration',
    company: 'Atirath Holdings',
    roles: 'System Administrator',
    moduleAccess: 'All Modules',
    accessLevel: 'Full Access',
    status: 'Active',
    grantedOn: '01 Jan 2026',
    expiresOn: '-',
    grantedTime: '01 Jan 2026, 09:00 AM',
    lastUpdated: '01 Sep 2026, 09:15 AM',
    updatedBy: 'System',
    primaryRole: 'System Administrator',
    additionalRoles: 'Security Admin',
    inheritedRoles: 'All System Roles',
    modules: [
      { name: 'All Modules', level: 'Full Access' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Full access verified', time: '01 Sep 2026, 09:15 AM by System' }
    ]
  },
  {
    id: 8,
    userName: 'Sunil Verma',
    initials: 'SV',
    avatarColor: 'pink',
    email: 'sunil.verma@atirath.com',
    empId: 'EMP-2026-008',
    department: 'Operations',
    company: 'Atirath Holdings',
    roles: 'Operations Executive',
    moduleAccess: 'Trading, Disputes',
    accessLevel: 'Limited',
    status: 'Pending',
    grantedOn: '15 Sep 2026',
    expiresOn: '-',
    grantedTime: '15 Sep 2026, 04:30 PM',
    lastUpdated: '15 Sep 2026, 04:30 PM',
    updatedBy: 'Rakesh Kumar',
    primaryRole: 'Operations Executive',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Trading Review', level: 'Limited' },
      { name: 'Disputes Management', level: 'Limited' }
    ],
    recentActivities: [
      { type: 'yellow', title: 'Access request submitted, awaiting approval', time: '15 Sep 2026, 04:30 PM by Rakesh Kumar' }
    ]
  },
  {
    id: 9,
    userName: 'Kavya Iyer',
    initials: 'KI',
    avatarColor: 'pink',
    email: 'kavya.iyer@atirath.com',
    empId: 'EMP-2026-009',
    department: 'Trading',
    company: 'Atirath Holdings',
    roles: 'Trade Executive',
    moduleAccess: 'Trading',
    accessLevel: 'Limited',
    status: 'Active',
    grantedOn: '04 Jan 2026',
    expiresOn: '31 Dec 2026',
    grantedTime: '04 Jan 2026, 01:15 PM',
    lastUpdated: '28 Aug 2026, 03:00 PM',
    updatedBy: 'Vikram Rao',
    primaryRole: 'Trade Executive',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Trading Terminal', level: 'Limited' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Terminal permissions validated', time: '28 Aug 2026, 03:00 PM by Vikram Rao' }
    ]
  },
  {
    id: 10,
    userName: 'Rajesh Mehta',
    initials: 'RM',
    avatarColor: 'orange',
    email: 'rajesh.mehta@atirath.com',
    empId: 'EMP-2026-010',
    department: 'Finance',
    company: 'Atirath Holdings',
    roles: 'Finance Manager',
    moduleAccess: 'Payments, Reports +2',
    accessLevel: 'Full Access',
    status: 'Active',
    grantedOn: '04 Jan 2026',
    expiresOn: '-',
    grantedTime: '04 Jan 2026, 03:45 PM',
    lastUpdated: '25 Aug 2026, 05:40 PM',
    updatedBy: 'Admin User',
    primaryRole: 'Finance Manager',
    additionalRoles: '-',
    inheritedRoles: '-',
    modules: [
      { name: 'Payment Approval', level: 'Full Access' },
      { name: 'Financial Statements', level: 'Full Access' },
      { name: 'Settlement Escrow', level: 'Limited' }
    ],
    recentActivities: [
      { type: 'blue', title: 'Payment approval limits updated', time: '25 Aug 2026, 05:40 PM by Admin User' }
    ]
  }
];

export const AccessControl: React.FC = () => {
  const [accessRecords, setAccessRecords] = useState<AccessRecord[]>([]);

  const mapAccess = (r: any): AccessRecord => ({
    id: r.number || Number(r.id) || 1,
    userName: r.userName || '',
    initials: r.initials || (r.userName ? r.userName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AU'),
    avatarColor: (r.avatarColor || (r.statusTheme === 'green' ? 'blue' : 'pink')) as any,
    email: r.email || `${(r.userName || 'user').toLowerCase().replace(/\s+/g, '.')}@atirath.com`,
    empId: r.empId || `EMP-${1000 + (r.number || 1)}`,
    department: r.department || 'Operations',
    company: r.company || 'Atirath Holdings',
    roles: r.roles || 'Operations Executive',
    moduleAccess: r.moduleAccess || 'Trading, Disputes',
    accessLevel: (r.accessLevel || 'Full Access') as any,
    status: (r.status || 'Active') as any,
    grantedOn: r.grantedOn || '01 Jan 2026',
    expiresOn: r.expiresOn || '-',
    grantedTime: r.grantedTime || '01 Jan 2026, 09:00 AM',
    lastUpdated: r.lastUpdated || '01 Sep 2026, 09:15 AM',
    updatedBy: r.updatedBy || 'System',
    primaryRole: r.primaryRole || r.roles || 'Operations Executive',
    additionalRoles: r.additionalRoles || '-',
    inheritedRoles: r.inheritedRoles || '-',
    modules: r.modules || [
      { name: r.moduleAccess || 'All Modules', level: (r.accessLevel || 'Full Access') as any }
    ],
    recentActivities: r.recentActivities || [
      { type: 'blue', title: 'Access permissions validated', time: '01 Sep 2026, 09:15 AM by System' }
    ]
  });

  const [selectedRecord, setSelectedRecord] = useState<AccessRecord | null>(null);

  useEffect(() => {
    adminSystemApi.getAccessControl().then((data: any) => {
      const items = data?.accesses || data?.records;
      if (items && Array.isArray(items)) {
        const mapped = items.map(mapAccess);
        setAccessRecords(mapped);
        if (mapped.length > 0 && !selectedRecord) {
          setSelectedRecord(mapped[0]);
        }
      }
    }).catch(err => console.error('Failed to fetch access records:', err));
  }, []);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All Access');
  const [detailsSubTab, setDetailsSubTab] = useState<'Overview' | 'Module Access' | 'Role Access' | 'Activity Log'>('Overview');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
  const [moduleFilter, setModuleFilter] = useState<string>('All Modules');
  const [roleFilter, setRoleFilter] = useState<string>('All Roles');
  const [statusFilter, setStatusFilter] = useState<string>('All Access Status');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Grant Access Modal
  const [isGrantModalOpen, setIsGrantModalOpen] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<string>('Operations Manager');
  const [newModuleAccess, setNewModuleAccess] = useState<string>('Trade Management');
  const [newAccessLevel, setNewAccessLevel] = useState<AccessRecord['accessLevel']>('Full Access');
  const [newExpiry, setNewExpiry] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRowClick = (rec: AccessRecord) => {
    setSelectedRecord(rec);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCompanyFilter('All Companies');
    setModuleFilter('All Modules');
    setRoleFilter('All Roles');
    setStatusFilter('All Access Status');
    setActiveTab('All Access');
    showToast('Filters reset successfully');
  };

  const handleGrantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) {
      showToast('Please enter User Name');
      return;
    }
    const initials = newUserName
      .split(' ')
      .map(w => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'NA';

    const newRec: AccessRecord = {
      id: accessRecords.length + 1,
      userName: newUserName,
      initials: initials,
      avatarColor: 'blue',
      email: `${newUserName.toLowerCase().replace(' ', '.')}@atirath.com`,
      empId: `EMP-2026-0${accessRecords.length + 1}`,
      department: 'Operations',
      company: 'Atirath Holdings',
      roles: newUserRole,
      moduleAccess: newModuleAccess,
      accessLevel: newAccessLevel,
      status: 'Active',
      grantedOn: '29 Oct 2026',
      expiresOn: newExpiry || '-',
      grantedTime: '29 Oct 2026, 04:30 PM',
      lastUpdated: '29 Oct 2026, 04:30 PM',
      updatedBy: 'Admin User',
      primaryRole: newUserRole,
      additionalRoles: '-',
      inheritedRoles: '-',
      modules: [
        { name: newModuleAccess, level: newAccessLevel }
      ],
      recentActivities: [
        { type: 'blue', title: 'Access granted', time: '29 Oct 2026, 04:30 PM by Admin User' }
      ]
    };

    setAccessRecords([newRec, ...accessRecords]);
    setSelectedRecord(newRec);
    setIsDetailsOpen(true);
    setIsGrantModalOpen(false);
    setNewUserName('');
    setNewExpiry('');
    showToast(`Access granted to "${newRec.userName}" successfully`);
  };

  // Filter Logic
  const filteredRecords = accessRecords.filter(rec => {
    if (activeTab === 'User Access' && rec.id > 6) return false;
    if (activeTab === 'Role Access' && rec.roles.includes('Executive')) return false;
    if (activeTab === 'Module Access' && !rec.moduleAccess.includes('Trading')) return false;
    if (activeTab === 'Pending Requests' && rec.status !== 'Pending') return false;
    if (activeTab === 'Access Policies' && rec.accessLevel !== 'Full Access') return false;

    if (moduleFilter !== 'All Modules' && !rec.moduleAccess.includes(moduleFilter)) return false;
    if (roleFilter !== 'All Roles' && rec.roles !== roleFilter) return false;
    if (statusFilter !== 'All Access Status' && rec.status !== statusFilter) return false;

    if (searchQuery.trim()) {
      const q = (searchQuery || '').toLowerCase();
      const matchName = (rec.userName || '')?.toLowerCase().includes(q);
      const matchRole = (rec.roles || '')?.toLowerCase().includes(q);
      const matchModule = (rec.moduleAccess || '')?.toLowerCase().includes(q);
      if (!matchName && !matchRole && !matchModule) return false;
    }

    return true;
  });

  return (
    <div className="access-page-container">
      <Header
        placeholder="Search companies, subsidiaries, trades, transactions, investors..."
        userSubtitle="System Administration"
      />

      <div className="access-page-content">
        {/* Toast Notification */}
        {toastMessage && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '11.5px',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 999999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Lock size={14} color="#38bdf8" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="access-header-section">
          <div className="access-title-area">
            <h1 className="access-page-title">Access Control</h1>
            <p className="access-page-subtitle">
              Manage user access, role assignments, module permissions and access policies across the platform.
            </p>
          </div>

          <div className="access-header-actions">
            <select className="access-company-select" defaultValue="Atirath Holdings">
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Capital">Atirath Capital</option>
              <option value="Atirath Securities">Atirath Securities</option>
            </select>

            <button
              type="button"
              className="access-grant-btn"
              onClick={() => setIsGrantModalOpen(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Grant Access</span>
            </button>
          </div>
        </div>

        {/* Row 1: 5 KPI Cards */}
        <div className="access-kpi-grid">
          {/* Card 1: Total Users */}
          <div className="access-kpi-card blue-1">
            <div className="access-kpi-icon-wrap">
              <Users size={18} strokeWidth={2.2} />
            </div>
            <div className="access-kpi-info">
              <span className="access-kpi-title">Total Users</span>
              <span className="access-kpi-value">128</span>
              <div className="access-kpi-trend">
                <span className="access-trend-val up">↑ +12%</span>
                <span className="access-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Active Accesses */}
          <div className="access-kpi-card blue-2">
            <div className="access-kpi-icon-wrap">
              <ShieldCheck size={18} strokeWidth={2.2} />
            </div>
            <div className="access-kpi-info">
              <span className="access-kpi-title">Active Accesses</span>
              <span className="access-kpi-value">1,246</span>
              <div className="access-kpi-trend">
                <span className="access-trend-val up">↑ +18%</span>
                <span className="access-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Restricted Accesses */}
          <div className="access-kpi-card red-1">
            <div className="access-kpi-icon-wrap">
              <Lock size={18} strokeWidth={2.2} />
            </div>
            <div className="access-kpi-info">
              <span className="access-kpi-title">Restricted Accesses</span>
              <span className="access-kpi-value">32</span>
              <div className="access-kpi-trend">
                <span className="access-trend-val down">↓ -20%</span>
                <span className="access-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pending Access Requests */}
          <div className="access-kpi-card amber-1">
            <div className="access-kpi-icon-wrap">
              <Clock size={18} strokeWidth={2.2} />
            </div>
            <div className="access-kpi-info">
              <span className="access-kpi-title">Pending Access Requests</span>
              <span className="access-kpi-value">6</span>
              <div className="access-kpi-trend">
                <span className="access-trend-val down">↓ -33%</span>
                <span className="access-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 5: Expired Accesses */}
          <div className="access-kpi-card pink-1">
            <div className="access-kpi-icon-wrap">
              <UserX size={18} strokeWidth={2.2} />
            </div>
            <div className="access-kpi-info">
              <span className="access-kpi-title">Expired Accesses</span>
              <span className="access-kpi-value">14</span>
              <div className="access-kpi-trend">
                <span className="access-trend-val down">↓ -13%</span>
                <span className="access-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Filter Tabs (6 Tabs) */}
        <div className="access-tabs-bar">
          {[
            { label: 'All Access', icon: Layers },
            { label: 'User Access', icon: Users },
            { label: 'Role Access', icon: Shield },
            { label: 'Module Access', icon: Briefcase },
            { label: 'Pending Requests', icon: Clock },
            { label: 'Access Policies', icon: FileText }
          ].map((tab, idx) => {
            const Icon = tab.icon;
            return (
              <button
                key={idx}
                type="button"
                className={`access-tab-btn ${activeTab === tab.label ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.label);
                  showToast(`Viewing: ${tab.label}`);
                }}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Row 3: Search & Filter Card */}
        <div className="access-search-filter-card">
          <div className="access-search-input-wrap">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by user name, role, module..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="access-filter-select"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
          >
            <option value="All Companies">All Companies</option>
            <option value="Atirath Holdings">Atirath Holdings</option>
            <option value="Atirath Capital">Atirath Capital</option>
            <option value="Atirath Securities">Atirath Securities</option>
          </select>

          <select
            className="access-filter-select"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          >
            <option value="All Modules">All Modules</option>
            <option value="Trading">Trading</option>
            <option value="Settlement">Settlement</option>
            <option value="Payments">Payments</option>
            <option value="Compliance">Compliance</option>
            <option value="Reports">Reports</option>
            <option value="System Administration">System Administration</option>
          </select>

          <select
            className="access-filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All Roles">All Roles</option>
            <option value="Operations Manager">Operations Manager</option>
            <option value="Finance Executive">Finance Executive</option>
            <option value="Trade Analyst">Trade Analyst</option>
            <option value="Compliance Officer">Compliance Officer</option>
            <option value="System Administrator">System Administrator</option>
          </select>

          <select
            className="access-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Access Status">All Access Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Restricted">Restricted</option>
            <option value="Expired">Expired</option>
          </select>

          <div className="access-date-input-wrap">
            <Calendar size={13} color="#64748b" />
            <span>From Date - To Date</span>
          </div>


        </div>

        {/* Row 4: Main Layout (Table on left, Details Card on right) */}
        <div className={`access-main-grid ${isDetailsOpen ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="access-table-card">
            <div className="access-table-wrap">
              <table className="access-table">
                <thead>
                  <tr>
                    <th className="access-col-id">#</th>
                    <th className="access-col-user">User Name</th>
                    <th className="access-col-role">Role(s)</th>
                    <th className="access-col-modules">Module Access</th>
                    <th className="access-col-level">Access Level</th>
                    <th className="access-col-status">Status</th>
                    <th className="access-col-granted">Granted On</th>
                    <th className="access-col-expires">Expires On</th>
                    <th className="access-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((r) => {
                    const isSelected = selectedRecord?.id === r.id && isDetailsOpen;
                    const levelClass = (r.accessLevel || 'Full Access').toLowerCase().replace(' ', '-');
                    return (
                      <tr
                        key={r.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => handleRowClick(r)}
                      >
                        <td className="access-col-id">{r.id}</td>
                        <td className="access-col-user" title={r.userName}>
                          <div className="access-user-cell">
                            <span className={`access-avatar-circle ${r.avatarColor}`}>
                              {r.initials}
                            </span>
                            <span>{r.userName}</span>
                          </div>
                        </td>
                        <td className="access-col-role" title={r.roles}>
                          <span className="access-role-pill">{r.roles}</span>
                        </td>
                        <td className="access-col-modules" title={r.moduleAccess}>
                          {r.moduleAccess}
                        </td>
                        <td className="access-col-level">
                          <span className={`access-level-pill ${levelClass}`}>
                            {r.accessLevel}
                          </span>
                        </td>
                        <td className="access-col-status">
                          <span className={`access-status-pill ${(r.status || 'Active').toLowerCase()}`}>
                            <span className={`access-status-dot ${(r.status || 'Active').toLowerCase()}`}></span>
                            {r.status}
                          </span>
                        </td>
                        <td className="access-col-granted">{r.grantedOn}</td>
                        <td className="access-col-expires">{r.expiresOn}</td>
                        <td className="access-col-actions" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="access-action-btn"
                            onClick={() => showToast(`Actions for ${r.userName}`)}
                          >
                            <MoreVertical size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="access-pagination-bar">
              <span>Showing 1 to 10 of 128 access records</span>

              <div className="access-pagination-controls">
                <button
                  type="button"
                  className="access-page-num-btn"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                >
                  <ChevronLeft size={12} />
                </button>
                {[1, 2, 3, 4, 5].map(p => (
                  <button
                    key={p}
                    type="button"
                    className={`access-page-num-btn ${currentPage === p ? 'active' : ''}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <span style={{ fontSize: '11px', color: '#94a3b8', padding: '0 2px' }}>...</span>
                <button
                  type="button"
                  className="access-page-num-btn"
                  onClick={() => setCurrentPage(13)}
                >
                  13
                </button>
                <button
                  type="button"
                  className="access-page-num-btn"
                  onClick={() => setCurrentPage(prev => Math.min(13, prev + 1))}
                >
                  <ChevronRight size={12} />
                </button>

                <select
                  className="access-page-size-select"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Side Card: Access Details */}
          {isDetailsOpen && selectedRecord && (
            <div className="access-details-card">
              <div className="access-details-header">
                <span className="access-details-title">Access Details</span>
                <button
                  type="button"
                  className="access-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details Panel"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Profile Summary */}
              <div className="access-profile-summary">
                <div className={`access-profile-avatar`}>
                  {selectedRecord.initials}
                </div>
                <div className="access-profile-name-info">
                  <span className="name">{selectedRecord.userName}</span>
                  <span className="role">{selectedRecord.roles}</span>
                  <span className="email">{selectedRecord.email}</span>
                </div>
                <div className="access-profile-status-wrap">
                  <span className={`access-status-pill ${(selectedRecord.status || 'Active').toLowerCase()}`}>
                    {selectedRecord.status}
                  </span>
                </div>
              </div>

              {/* Subtabs */}
              <div className="access-details-subtabs">
                {(['Overview', 'Module Access', 'Role Access', 'Activity Log'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`access-subtab-btn ${detailsSubTab === tab ? 'active' : ''}`}
                    onClick={() => setDetailsSubTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Details Content Body */}
              <div className="access-details-scroll-body">
                {detailsSubTab === 'Overview' && (
                  <>
                    {/* Basic Information */}
                    <div className="access-details-section">
                      <div className="access-section-heading">
                        <div className="access-heading-left">
                          <FileText size={12} color="#2563eb" />
                          <span>Basic Information</span>
                        </div>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">User ID</span>
                        <span className="access-info-val">{selectedRecord.empId}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Department</span>
                        <span className="access-info-val">{selectedRecord.department}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Role</span>
                        <span className="access-info-val">{selectedRecord.roles}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Company</span>
                        <span className="access-info-val">{selectedRecord.company}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Access Level</span>
                        <span className={`access-level-pill ${(selectedRecord.accessLevel || 'Full Access').toLowerCase().replace(' ', '-')}`}>
                          {selectedRecord.accessLevel}
                        </span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Status</span>
                        <span className={`access-status-pill ${(selectedRecord.status || 'Active').toLowerCase()}`}>
                          <span className={`access-status-dot ${(selectedRecord.status || 'Active').toLowerCase()}`}></span>
                          {selectedRecord.status}
                        </span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Granted On</span>
                        <span className="access-info-val">{selectedRecord.grantedTime || `${selectedRecord.grantedOn}, 10:00 AM`}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Expires On</span>
                        <span className="access-info-val">{selectedRecord.expiresOn}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Last Updated</span>
                        <span className="access-info-val">{selectedRecord.lastUpdated || '15 Sep 2026, 09:30 AM'}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Updated By</span>
                        <span className="access-info-val">{selectedRecord.updatedBy || 'Admin User'}</span>
                      </div>
                    </div>

                    {/* Module Access (6) */}
                    <div className="access-details-section">
                      <div className="access-section-heading">
                        <div className="access-heading-left">
                          <Briefcase size={12} color="#2563eb" />
                          <span>Module Access (6)</span>
                        </div>
                        <span
                          className="access-view-all-link"
                          onClick={() => setDetailsSubTab('Module Access')}
                        >
                          View All
                        </span>
                      </div>
                      <div className="access-module-list">
                        {(selectedRecord.modules || [
                          { name: 'Trade Management', level: 'Full Access' },
                          { name: 'Settlement', level: 'Full Access' },
                          { name: 'Escrow', level: 'Full Access' },
                          { name: 'Disputes', level: 'Limited' },
                          { name: 'Reports', level: 'Read Only' },
                          { name: 'System Administration', level: 'No Access' }
                        ]).map((m, idx) => (
                          <div key={idx} className="access-module-item">
                            <div className="access-module-item-left">
                              <Layers size={10} color="#64748b" />
                              <span>{m.name}</span>
                            </div>
                            <span className={`access-level-pill ${(m.level || 'Full Access').toLowerCase().replace(' ', '-')}`}>
                              {m.level}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Role Access */}
                    <div className="access-details-section">
                      <div className="access-section-heading">
                        <div className="access-heading-left">
                          <Shield size={12} color="#2563eb" />
                          <span>Role Access</span>
                        </div>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Primary Role</span>
                        <span className="access-info-val">{selectedRecord.primaryRole || selectedRecord.roles}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Additional Roles</span>
                        <span className="access-info-val">{selectedRecord.additionalRoles || '-'}</span>
                      </div>
                      <div className="access-info-row">
                        <span className="access-info-label">Inherited Roles</span>
                        <span className="access-info-val">{selectedRecord.inheritedRoles || '-'}</span>
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="access-details-section">
                      <div className="access-section-heading">
                        <div className="access-heading-left">
                          <Clock size={12} color="#2563eb" />
                          <span>Recent Activity</span>
                        </div>
                        <span
                          className="access-view-all-link"
                          onClick={() => setDetailsSubTab('Activity Log')}
                        >
                          View All
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {(selectedRecord.recentActivities || [
                          { type: 'blue', title: 'Access updated', time: '15 Sep 2026, 09:30 AM by Admin User' },
                          { type: 'yellow', title: 'Role assigned', time: '01 Jan 2026, 10:00 AM by System' },
                          { type: 'red', title: 'Module access changed', time: '20 Dec 2025, 04:15 PM by Admin User' }
                        ]).map((act, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', fontSize: '8.5px' }}>
                            <span style={{
                              width: '5px',
                              height: '5px',
                              borderRadius: '50%',
                              marginTop: '3px',
                              backgroundColor: act.type === 'blue' ? '#2563eb' : act.type === 'yellow' ? '#f59e0b' : '#ef4444'
                            }}></span>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600, color: '#0f172a', lineHeight: 1.2 }}>{act.title}</span>
                              <span style={{ fontSize: '7.5px', color: '#94a3b8' }}>{act.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions Section */}
                    <div className="access-action-btn-grid">
                      <button
                        type="button"
                        className="access-action-grid-btn primary"
                        onClick={() => showToast(`Edit Access: ${selectedRecord.userName}`)}
                      >
                        <Edit size={12} />
                        <span>Edit Access</span>
                      </button>
                      <button
                        type="button"
                        className="access-action-grid-btn danger"
                        onClick={() => showToast(`Revoke Access for ${selectedRecord.userName}`)}
                      >
                        <Ban size={12} />
                        <span>Revoke Access</span>
                      </button>
                      <button
                        type="button"
                        className="access-action-grid-btn outline"
                        style={{ gridColumn: 'span 2' }}
                        onClick={() => showToast(`More actions for ${selectedRecord.userName}`)}
                      >
                        <MoreVertical size={12} />
                        <span>More Actions</span>
                        <ChevronDown size={10} />
                      </button>
                    </div>
                  </>
                )}

                {detailsSubTab === 'Module Access' && (
                  <div style={{ padding: '6px 0', fontSize: '9.5px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Assigned Modules (6)</div>
                    {[
                      { name: 'Trade Management', desc: 'Execute and view trades' },
                      { name: 'Settlement', desc: 'Process and approve settlements' },
                      { name: 'Escrow', desc: 'Monitor escrow balances' },
                      { name: 'Disputes', desc: 'View dispute tickets' },
                      { name: 'Reports', desc: 'Download standard reports' }
                    ].map((m, i) => (
                      <div key={i} style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{m.name}</div>
                        <div style={{ fontSize: '8px', color: '#64748b' }}>{m.desc}</div>
                      </div>
                    ))}
                  </div>
                )}

                {detailsSubTab === 'Role Access' && (
                  <div style={{ padding: '6px 0', fontSize: '9.5px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Role Hierarchy</div>
                    <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedRecord.roles}</div>
                      <div style={{ fontSize: '8px', color: '#64748b' }}>Assigned on {selectedRecord.grantedOn}</div>
                    </div>
                  </div>
                )}

                {detailsSubTab === 'Activity Log' && (
                  <div style={{ padding: '6px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Access Granted</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>01 Jan 2026, 10:00 AM by System</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #16a34a', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Permissions Updated</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>15 Sep 2026, 09:30 AM by Admin User</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Row 5: Bottom 3 Analytics Cards */}
        <div className="access-row5-grid">
          {/* Card 1: Access by Module */}
          <div className="access-card">
            <div className="access-card-header">
              <div className="access-card-title">
                <PieChart size={14} color="#2563eb" />
                <span>Access by Module</span>
              </div>
            </div>

            <div className="access-donut-wrap">
              <div className="access-donut-svg-wrap">
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  {/* Circumference ~ 238.7 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="15" strokeDasharray="67 239" strokeDashoffset="0" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="15" strokeDasharray="43 239" strokeDashoffset="-67" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="15" strokeDasharray="35 239" strokeDashoffset="-110" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="15" strokeDasharray="27 239" strokeDashoffset="-145" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="15" strokeDasharray="21 239" strokeDashoffset="-172" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="15" strokeDasharray="46 239" strokeDashoffset="-193" />
                </svg>
                <div className="access-donut-center">
                  <span className="access-donut-center-val">1,246</span>
                  <span className="access-donut-center-lbl">Total Accesses</span>
                </div>
              </div>

              <div className="access-donut-legend">
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span className="access-donut-legend-name">Trade Management</span>
                  </div>
                  <span className="access-donut-legend-val">28.1% (350)</span>
                </div>
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                    <span className="access-donut-legend-name">Settlement</span>
                  </div>
                  <span className="access-donut-legend-val">18.2% (227)</span>
                </div>
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                    <span className="access-donut-legend-name">Payments</span>
                  </div>
                  <span className="access-donut-legend-val">14.5% (181)</span>
                </div>
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="access-donut-legend-name">Compliance</span>
                  </div>
                  <span className="access-donut-legend-val">11.2% (140)</span>
                </div>
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                    <span className="access-donut-legend-name">Reports</span>
                  </div>
                  <span className="access-donut-legend-val">8.9% (111)</span>
                </div>
                <div className="access-donut-legend-row">
                  <div className="access-donut-legend-left">
                    <span className="access-donut-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="access-donut-legend-name">Others</span>
                  </div>
                  <span className="access-donut-legend-val">19.1% (237)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Access by Access Level */}
          <div className="access-card">
            <div className="access-card-header">
              <div className="access-card-title">
                <BarChart2 size={14} color="#2563eb" />
                <span>Access by Access Level</span>
              </div>
            </div>

            <div className="access-bars-wrap">
              <div className="access-bar-row">
                <span className="access-bar-lbl">Full Access</span>
                <div className="access-bar-track">
                  <div className="access-bar-fill full-access" style={{ width: '42.3%' }}></div>
                </div>
                <span className="access-bar-val">42.3% (527)</span>
              </div>

              <div className="access-bar-row">
                <span className="access-bar-lbl">Limited</span>
                <div className="access-bar-track">
                  <div className="access-bar-fill limited" style={{ width: '38.7%' }}></div>
                </div>
                <span className="access-bar-val">38.7% (482)</span>
              </div>

              <div className="access-bar-row">
                <span className="access-bar-lbl">Read Only</span>
                <div className="access-bar-track">
                  <div className="access-bar-fill read-only" style={{ width: '12.4%' }}></div>
                </div>
                <span className="access-bar-val">12.4% (155)</span>
              </div>

              <div className="access-bar-row">
                <span className="access-bar-lbl">No Access</span>
                <div className="access-bar-track">
                  <div className="access-bar-fill no-access" style={{ width: '6.6%' }}></div>
                </div>
                <span className="access-bar-val">6.6% (82)</span>
              </div>
            </div>
          </div>

          {/* Card 3: Access Trend */}
          <div className="access-card">
            <div className="access-card-header">
              <div className="access-card-title">
                <TrendingUp size={14} color="#2563eb" />
                <span>Access Trend</span>
              </div>
            </div>

            <div className="access-trend-svg-wrap">
              <svg viewBox="0 0 320 100" width="100%" height="100%">
                <text x="8" y="45" fill="#64748b" fontSize="6.5" transform="rotate(-90, 8, 45)" textAnchor="middle">No. of Accesses</text>

                {/* Grid Lines */}
                {[
                  { val: 500, y: 10 },
                  { val: 400, y: 26 },
                  { val: 300, y: 42 },
                  { val: 200, y: 58 },
                  { val: 100, y: 74 },
                  { val: 0, y: 90 }
                ].map((g, idx) => (
                  <g key={idx}>
                    <text x="22" y={g.y + 3} fill="#94a3b8" fontSize="6" textAnchor="end">{g.val}</text>
                    <line x1="26" y1={g.y} x2="315" y2={g.y} stroke="#f1f5f9" strokeWidth="1" />
                  </g>
                ))}

                {/* Line 1: Active (Green) - ~210 -> ~240 -> ~280 -> ~340 -> ~410 -> ~460 */}
                <polyline
                  points="45,56 98,51 151,45 204,36 257,25 305,18"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.5"
                />
                {[
                  { x: 45, y: 56 }, { x: 98, y: 51 }, { x: 151, y: 45 }, { x: 204, y: 36 }, { x: 257, y: 25 }, { x: 305, y: 18 }
                ].map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="2" fill="#10b981" stroke="#ffffff" strokeWidth="0.8" />
                ))}

                {/* Line 2: Limited (Blue) - ~150 -> ~180 -> ~220 -> ~270 -> ~310 -> ~360 */}
                <polyline
                  points="45,66 98,61 151,55 204,47 257,41 305,33"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="1.5"
                />
                {[
                  { x: 45, y: 66 }, { x: 98, y: 61 }, { x: 151, y: 55 }, { x: 204, y: 47 }, { x: 257, y: 41 }, { x: 305, y: 33 }
                ].map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="2" fill="#2563eb" stroke="#ffffff" strokeWidth="0.8" />
                ))}

                {/* Line 3: Read Only (Yellow) - ~60 -> ~70 -> ~80 -> ~90 -> ~100 -> ~120 */}
                <polyline
                  points="45,80 98,78 151,76 204,74 257,72 305,69"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                />
                {[
                  { x: 45, y: 80 }, { x: 98, y: 78 }, { x: 151, y: 76 }, { x: 204, y: 74 }, { x: 257, y: 72 }, { x: 305, y: 69 }
                ].map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="2" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.8" />
                ))}

                {/* Line 4: No Access (Red) - ~30 -> ~35 -> ~40 -> ~45 -> ~50 -> ~60 */}
                <polyline
                  points="45,85 98,84 151,83 204,82 257,80 305,78"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                />
                {[
                  { x: 45, y: 85 }, { x: 98, y: 84 }, { x: 151, y: 83 }, { x: 204, y: 82 }, { x: 257, y: 80 }, { x: 305, y: 78 }
                ].map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="2" fill="#ef4444" stroke="#ffffff" strokeWidth="0.8" />
                ))}

                {/* Month Labels */}
                {[
                  { label: 'Apr 2026', x: 45 },
                  { label: 'May 2026', x: 98 },
                  { label: 'Jun 2026', x: 151 },
                  { label: 'Jul 2026', x: 204 },
                  { label: 'Aug 2026', x: 257 },
                  { label: 'Sep 2026', x: 305 }
                ].map((m, idx) => (
                  <text key={idx} x={m.x} y="99" fill="#64748b" fontSize="6" textAnchor="middle">{m.label}</text>
                ))}
              </svg>
            </div>

            <div className="access-trend-legend">
              <div className="access-trend-legend-item">
                <span className="access-trend-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                <span>Active</span>
              </div>
              <div className="access-trend-legend-item">
                <span className="access-trend-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                <span>Limited</span>
              </div>
              <div className="access-trend-legend-item">
                <span className="access-trend-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                <span>Read Only</span>
              </div>
              <div className="access-trend-legend-item">
                <span className="access-trend-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                <span>No Access</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grant Access Modal */}
        {isGrantModalOpen && (
          <div className="access-modal-overlay" onClick={() => setIsGrantModalOpen(false)}>
            <div className="access-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="access-modal-header">
                <h3>Grant User Access</h3>
                <button
                  type="button"
                  className="access-details-close-btn"
                  onClick={() => setIsGrantModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleGrantSubmit}>
                <div className="access-modal-body">
                  <div className="access-form-group full-width">
                    <label>User Full Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Varma"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="access-form-group">
                    <label>Assign Role *</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                    >
                      <option value="Operations Manager">Operations Manager</option>
                      <option value="Finance Executive">Finance Executive</option>
                      <option value="Trade Analyst">Trade Analyst</option>
                      <option value="Compliance Officer">Compliance Officer</option>
                      <option value="Settlement Executive">Settlement Executive</option>
                    </select>
                  </div>

                  <div className="access-form-group">
                    <label>Module Access *</label>
                    <select
                      value={newModuleAccess}
                      onChange={(e) => setNewModuleAccess(e.target.value)}
                    >
                      <option value="Trading, Settlement +3">Trading, Settlement +3</option>
                      <option value="Payments, Reconciliation">Payments, Reconciliation</option>
                      <option value="Trading, Reports">Trading, Reports</option>
                      <option value="KYC, Compliance +2">KYC, Compliance +2</option>
                      <option value="All Modules">All Modules</option>
                    </select>
                  </div>

                  <div className="access-form-group">
                    <label>Access Level *</label>
                    <select
                      value={newAccessLevel}
                      onChange={(e) => setNewAccessLevel(e.target.value as AccessRecord['accessLevel'])}
                    >
                      <option value="Full Access">Full Access</option>
                      <option value="Limited">Limited</option>
                      <option value="Read Only">Read Only</option>
                      <option value="No Access">No Access</option>
                    </select>
                  </div>

                  <div className="access-form-group">
                    <label>Expires On</label>
                    <input
                      type="date"
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                    />
                  </div>
                </div>

                <div className="access-modal-footer">
                  <button
                    type="button"
                    className="access-btn-cancel"
                    onClick={() => setIsGrantModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="access-btn-submit"
                  >
                    Grant Access
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccessControl;
