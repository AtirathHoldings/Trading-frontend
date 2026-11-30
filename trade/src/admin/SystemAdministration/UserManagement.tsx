import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  Shield, 
  Download, 
  Search, 
  Calendar, 
  Plus, 
  MoreVertical, 
  X, 
  FileText, 
  ShieldCheck, 
  Lock, 
  Sliders, 
  Check, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Mail,
  Phone,
  Building,
  MapPin,
  Edit,
  RotateCcw,
  UserMinus
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSystemApi } from '../adminApi';
import '../../adminstyle/systemadministrationstyle/UserManagement.css';

interface UserRecord {
  id: number;
  initials: string;
  avatarColor: 'blue' | 'green' | 'orange' | 'purple' | 'red';
  name: string;
  email: string;
  company: string;
  department: string;
  role: string;
  status: 'Active' | 'Inactive' | 'Pending';
  lastLogin: string;
  createdOn: string;
  phone?: string;
  empId?: string;
  reportingManager?: string;
  location?: string;
  timeZone?: string;
  loginAttempts?: number;
  passwordLastChanged?: string;
  mfaEnabled?: boolean;
  primaryRole?: string;
  additionalRoles?: string;
  accessLevel?: string;
}

const initialUsers: UserRecord[] = [
  {
    id: 1,
    initials: 'RK',
    avatarColor: 'blue',
    name: 'Rakesh Kumar',
    email: 'rakesh.kumar@atirath.com',
    company: 'Atirath Holdings',
    department: 'Operations',
    role: 'Operations Manager',
    status: 'Active',
    lastLogin: '29 Sep 2026 10:15 AM',
    createdOn: '01 Jan 2026',
    phone: '+91 98765 43210',
    empId: 'EMP-2026-001',
    reportingManager: 'Priya Mehta',
    location: 'Hyderabad, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '15 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Operations Manager',
    additionalRoles: 'Trade Viewer, Report Viewer',
    accessLevel: 'Company Level'
  },
  {
    id: 2,
    initials: 'PM',
    avatarColor: 'green',
    name: 'Priya Mehta',
    email: 'priya.mehta@farmvantara.com',
    company: 'Farm Vantara',
    department: 'Finance',
    role: 'Finance Executive',
    status: 'Active',
    lastLogin: '28 Sep 2026 05:42 PM',
    createdOn: '15 Jan 2026',
    phone: '+91 98765 43211',
    empId: 'EMP-2026-002',
    reportingManager: 'Rakesh Kumar',
    location: 'Mumbai, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '12 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Finance Executive',
    additionalRoles: 'Escrow Approver',
    accessLevel: 'Company Level'
  },
  {
    id: 3,
    initials: 'VR',
    avatarColor: 'orange',
    name: 'Vikram Rao',
    email: 'vikram.rao@atirath.com',
    company: 'Atirath Traders',
    department: 'Trading',
    role: 'Trade Analyst',
    status: 'Active',
    lastLogin: '27 Sep 2026 11:20 AM',
    createdOn: '10 Jan 2026',
    phone: '+91 98765 43212',
    empId: 'EMP-2026-003',
    reportingManager: 'Rakesh Kumar',
    location: 'Bengaluru, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '10 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Trade Analyst',
    additionalRoles: 'Market Observer',
    accessLevel: 'Subsidiary Level'
  },
  {
    id: 4,
    initials: 'NS',
    avatarColor: 'purple',
    name: 'Neha Sharma',
    email: 'neha.sharma@sunrise.com',
    company: 'Sunrise Ventures',
    department: 'Compliance',
    role: 'Compliance Officer',
    status: 'Active',
    lastLogin: '26 Sep 2026 09:18 AM',
    createdOn: '12 Jan 2026',
    phone: '+91 98765 43213',
    empId: 'EMP-2026-004',
    reportingManager: 'Rakesh Kumar',
    location: 'Delhi, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '18 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Compliance Officer',
    additionalRoles: 'KYC Verifier, Audit Reviewer',
    accessLevel: 'Group Level'
  },
  {
    id: 5,
    initials: 'SK',
    avatarColor: 'blue',
    name: 'Suresh Kumar',
    email: 'suresh.kumar@greenfuture.com',
    company: 'Green Future Fund',
    department: 'Settlements',
    role: 'Settlement Executive',
    status: 'Inactive',
    lastLogin: '18 Sep 2026 04:32 PM',
    createdOn: '05 Jan 2026',
    phone: '+91 98765 43214',
    empId: 'EMP-2026-005',
    reportingManager: 'Rakesh Kumar',
    location: 'Chennai, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 2,
    passwordLastChanged: '01 Aug 2026',
    mfaEnabled: false,
    primaryRole: 'Settlement Executive',
    additionalRoles: '-',
    accessLevel: 'Subsidiary Level'
  },
  {
    id: 6,
    initials: 'LN',
    avatarColor: 'green',
    name: 'Lakshmi Narayan',
    email: 'lakshmi.n@globalagri.com',
    company: 'Global Agri Fund',
    department: 'Investor Relations',
    role: 'Investor Manager',
    status: 'Active',
    lastLogin: '29 Sep 2026 09:05 AM',
    createdOn: '08 Jan 2026',
    phone: '+91 98765 43215',
    empId: 'EMP-2026-006',
    reportingManager: 'Priya Mehta',
    location: 'Hyderabad, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '20 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Investor Manager',
    additionalRoles: 'Request Approver',
    accessLevel: 'Company Level'
  },
  {
    id: 7,
    initials: 'AR',
    avatarColor: 'orange',
    name: 'Ananya Reddy',
    email: 'ananya.reddy@atirathtech.com',
    company: 'Atirath Technologies',
    department: 'IT',
    role: 'System Administrator',
    status: 'Active',
    lastLogin: '29 Sep 2026 08:55 AM',
    createdOn: '03 Jan 2026',
    phone: '+91 98765 43216',
    empId: 'EMP-2026-007',
    reportingManager: 'Rakesh Kumar',
    location: 'Hyderabad, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '22 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'System Administrator',
    additionalRoles: 'Super Admin, Security Admin',
    accessLevel: 'System Wide'
  },
  {
    id: 8,
    initials: 'SV',
    avatarColor: 'purple',
    name: 'Sunil Verma',
    email: 'sunil.verma@farmvantara.com',
    company: 'Farm Vantara',
    department: 'Operations',
    role: 'Operations Executive',
    status: 'Pending',
    lastLogin: '-',
    createdOn: '20 Sep 2026',
    phone: '+91 98765 43217',
    empId: 'EMP-2026-008',
    reportingManager: 'Priya Mehta',
    location: 'Ahmedabad, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '-',
    mfaEnabled: false,
    primaryRole: 'Operations Executive',
    additionalRoles: '-',
    accessLevel: 'Subsidiary Level'
  },
  {
    id: 9,
    initials: 'KI',
    avatarColor: 'red',
    name: 'Kavya Iyer',
    email: 'kavya.iyer@atirath.com',
    company: 'Atirath Traders',
    department: 'Trading',
    role: 'Trade Executive',
    status: 'Active',
    lastLogin: '28 Sep 2026 03:45 PM',
    createdOn: '18 Jan 2026',
    phone: '+91 98765 43218',
    empId: 'EMP-2026-009',
    reportingManager: 'Vikram Rao',
    location: 'Kolkata, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 0,
    passwordLastChanged: '14 Sep 2026',
    mfaEnabled: true,
    primaryRole: 'Trade Executive',
    additionalRoles: 'Order Creator',
    accessLevel: 'Company Level'
  },
  {
    id: 10,
    initials: 'RM',
    avatarColor: 'red',
    name: 'Rajesh Mehta',
    email: 'rajesh.mehta@sunrise.com',
    company: 'Sunrise Ventures',
    department: 'Finance',
    role: 'Finance Manager',
    status: 'Inactive',
    lastLogin: '12 Sep 2026 11:30 AM',
    createdOn: '02 Jan 2026',
    phone: '+91 98765 43219',
    empId: 'EMP-2026-010',
    reportingManager: 'Rakesh Kumar',
    location: 'Pune, India',
    timeZone: 'IST (UTC+5:30)',
    loginAttempts: 3,
    passwordLastChanged: '15 Jul 2026',
    mfaEnabled: false,
    primaryRole: 'Finance Manager',
    additionalRoles: '-',
    accessLevel: 'Company Level'
  }
];

export default function UserManagement() {
  const [users, setUsers] = useState<UserRecord[]>([]);

  const mapUser = (u: any): UserRecord => {
    const name = u.userName || u.name || '';
    const initials = u.initials || (name ? name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AU');
    return {
      id: u.number || Number(u.id) || 1,
      name,
      initials,
      avatarColor: (u.avatarColor || (u.statusTheme === 'green' ? 'green' : u.statusTheme === 'orange' ? 'orange' : 'blue')) as any,
      email: u.email || `${(name || 'user').toLowerCase().replace(/\s+/g, '.')}@atirath.com`,
      company: u.company || 'Atirath Holdings',
      department: u.department || 'Operations',
      role: u.role || 'Member',
      status: u.status || 'Active',
      lastLogin: u.lastLogin || 'Today, 09:30 AM',
      createdOn: u.createdOn || '01 Jan 2026',
      phone: u.phone || '+91 98765 43210',
      empId: u.empId || `EMP-${1000 + (u.number || 1)}`,
      reportingManager: u.reportingManager || 'Rajesh Mehta',
      location: u.location || 'Hyderabad, India',
      timeZone: u.timeZone || 'Asia/Kolkata (IST)',
      loginAttempts: u.loginAttempts || 0,
      passwordLastChanged: u.passwordLastChanged || '30 days ago',
      mfaEnabled: u.mfaEnabled ?? true
    };
  };

  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All Users');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState<string>('Atirath Holdings');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
  const [deptFilter, setDeptFilter] = useState<string>('All Departments');
  const [roleFilter, setRoleFilter] = useState<string>('All Roles');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');

  useEffect(() => {
    let isMounted = true;
    adminSystemApi.getUsers(statusFilter, roleFilter, searchQuery).then((data: any) => {
      if (isMounted && data?.users) {
        const mapped = data.users.map(mapUser);
        setUsers(mapped);
        if (mapped.length > 0 && !selectedUser) {
          setSelectedUser(mapped[0]);
        }
      }
    });
    return () => { isMounted = false; };
  }, [statusFilter, roleFilter, searchQuery, activeTab]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [detailsSubTab, setDetailsSubTab] = useState<'Details' | 'Roles' | 'Activity'>('Details');
  
  // Add User Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserCompany, setNewUserCompany] = useState('Atirath Holdings');
  const [newUserDept, setNewUserDept] = useState('Operations');
  const [newUserRole, setNewUserRole] = useState('Operations Manager');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRowClick = (user: UserRecord) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCompanyFilter('All Companies');
    setDeptFilter('All Departments');
    setRoleFilter('All Roles');
    setStatusFilter('All Status');
    setActiveTab('All Users');
    showToast('Filters reset successfully');
  };

  const handleExport = () => {
    showToast('Exporting User Management Report (Excel/CSV)...');
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      showToast('Please provide Name and Email');
      return;
    }
    const initials = newUserName
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const newUser: UserRecord = {
      id: users.length + 1,
      initials: initials || 'NU',
      avatarColor: 'blue',
      name: newUserName,
      email: newUserEmail,
      company: newUserCompany,
      department: newUserDept,
      role: newUserRole,
      status: 'Active',
      lastLogin: '-',
      createdOn: '28 Oct 2026',
      phone: newUserPhone || '+91 98765 00000',
      empId: `EMP-2026-${String(users.length + 1).padStart(3, '0')}`,
      reportingManager: 'Rakesh Kumar',
      location: 'Hyderabad, India',
      timeZone: 'IST (UTC+5:30)',
      loginAttempts: 0,
      passwordLastChanged: '28 Oct 2026',
      mfaEnabled: true,
      primaryRole: newUserRole,
      additionalRoles: 'Standard Access',
      accessLevel: 'Company Level'
    };

    setUsers([newUser, ...users]);
    setSelectedUser(newUser);
    setIsDetailsOpen(true);
    setIsAddModalOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    showToast(`User ${newUser.name} created successfully!`);
  };

  // Filtered Users List
  const filteredUsers = users.filter(u => {
    // Tab filter
    if (activeTab === 'Active Users' && u.status !== 'Active') return false;
    if (activeTab === 'Inactive Users' && u.status !== 'Inactive') return false;
    if (activeTab === 'Pending Activation' && u.status !== 'Pending') return false;
    if (activeTab === 'Administrators' && !u.role.includes('Admin') && !u.role.includes('Manager')) return false;

    // Search query
    if (searchQuery) {
      const q = (searchQuery || '').toLowerCase();
      const match = 
        (u.name || (u as any).userName || '')?.toLowerCase().includes(q) || 
        (u.email || '')?.toLowerCase().includes(q) || 
        (u.department || '')?.toLowerCase().includes(q) ||
        (u.role || '')?.toLowerCase().includes(q);
      if (!match) return false;
    }

    // Dropdown filters
    if (companyFilter !== 'All Companies' && u.company !== companyFilter) return false;
    if (deptFilter !== 'All Departments' && u.department !== deptFilter) return false;
    if (roleFilter !== 'All Roles' && u.role !== roleFilter) return false;
    if (statusFilter !== 'All Status' && u.status !== statusFilter) return false;

    return true;
  });

  return (
    <div className="usr-page-container">
      <Header 
        placeholder="Search companies, subsidiaries, trades, transactions, investors..." 
        userSubtitle="System Administration" 
      />

      <div className="usr-page-content">
        {/* Floating Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: '8px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
          zIndex: 99999,
          fontSize: '12px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'fadeIn 0.2s ease-in-out'
        }}>
          <Check size={14} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="usr-header-section">
        <div className="usr-title-area">
          <h1 className="usr-page-title">User Management</h1>
          <p className="usr-page-subtitle">
            Create, view and manage system users, roles and access across the platform.
          </p>
        </div>

        <div className="usr-header-actions">
          {/* Company Filter Dropdown */}
          <select 
            className="usr-company-select"
            value={selectedCompanyFilter}
            onChange={(e) => {
              setSelectedCompanyFilter(e.target.value);
              showToast(`Company filtered: ${e.target.value}`);
            }}
          >
            <option value="Atirath Holdings">Atirath Holdings</option>
            <option value="Atirath Traders">Atirath Traders</option>
            <option value="Atirath Technologies">Atirath Technologies</option>
            <option value="Farm Vantara">Farm Vantara</option>
            <option value="Sunrise Ventures">Sunrise Ventures</option>
            <option value="Green Future Fund">Green Future Fund</option>
          </select>

          {/* Add User Button */}
          <button 
            type="button" 
            className="usr-add-btn"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus size={14} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Row 1: Top 5 KPI Metric Cards */}
      <div className="usr-kpi-grid">
        {/* Card 1: Total Users */}
        <div className="usr-kpi-card green">
          <div className="usr-kpi-icon-wrap">
            <Users size={17} strokeWidth={2.2} />
          </div>
          <div className="usr-kpi-info">
            <span className="usr-kpi-title">Total Users</span>
            <span className="usr-kpi-value">128</span>
            <div className="usr-kpi-trend">
              <span className="usr-trend-val up">↑ +12%</span>
              <span className="usr-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 2: Active Users */}
        <div className="usr-kpi-card blue">
          <div className="usr-kpi-icon-wrap">
            <UserCheck size={17} strokeWidth={2.2} />
          </div>
          <div className="usr-kpi-info">
            <span className="usr-kpi-title">Active Users</span>
            <span className="usr-kpi-value">112</span>
            <div className="usr-kpi-trend">
              <span className="usr-trend-val up">↑ +15%</span>
              <span className="usr-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 3: Inactive Users */}
        <div className="usr-kpi-card red">
          <div className="usr-kpi-icon-wrap">
            <UserX size={17} strokeWidth={2.2} />
          </div>
          <div className="usr-kpi-info">
            <span className="usr-kpi-title">Inactive Users</span>
            <span className="usr-kpi-value">12</span>
            <div className="usr-kpi-trend">
              <span className="usr-trend-val down">↓ -25%</span>
              <span className="usr-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 4: Pending Activation */}
        <div className="usr-kpi-card orange">
          <div className="usr-kpi-icon-wrap">
            <Clock size={17} strokeWidth={2.2} />
          </div>
          <div className="usr-kpi-info">
            <span className="usr-kpi-title">Pending Activation</span>
            <span className="usr-kpi-value">4</span>
            <div className="usr-kpi-trend">
              <span className="usr-trend-val down">↓ -33%</span>
              <span className="usr-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 5: Admin Users */}
        <div className="usr-kpi-card purple">
          <div className="usr-kpi-icon-wrap">
            <Shield size={17} strokeWidth={2.2} />
          </div>
          <div className="usr-kpi-info">
            <span className="usr-kpi-title">Admin Users</span>
            <span className="usr-kpi-value">16</span>
            <div className="usr-kpi-trend">
              <span className="usr-trend-val up">↑ +7%</span>
              <span className="usr-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Tabs & Export Bar */}
      <div className="usr-tabs-export-bar">
        <div className="usr-tab-group">
          {[
            { label: 'All Users', icon: Users },
            { label: 'Active Users', icon: UserCheck },
            { label: 'Inactive Users', icon: UserX },
            { label: 'Pending Activation', icon: Clock },
            { label: 'Administrators', icon: Shield }
          ].map((tab, idx) => {
            const Icon = tab.icon;
            return (
              <button
                key={idx}
                type="button"
                className={`usr-tab-btn ${activeTab === tab.label ? 'active' : ''}`}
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

        <button 
          type="button" 
          className="usr-export-btn"
          onClick={handleExport}
        >
          <Download size={13} />
          <span>Export</span>
        </button>
      </div>

      {/* Row 3: Search & Filter Card */}
      <div className="usr-search-filter-card">
        <div className="usr-search-input-wrap">
          <Search size={13} color="#94a3b8" />
          <input 
            type="text" 
            placeholder="Search by name, email, department..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select 
          className="usr-filter-select"
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
        >
          <option value="All Companies">All Companies</option>
          <option value="Atirath Holdings">Atirath Holdings</option>
          <option value="Farm Vantara">Farm Vantara</option>
          <option value="Atirath Traders">Atirath Traders</option>
          <option value="Sunrise Ventures">Sunrise Ventures</option>
          <option value="Green Future Fund">Green Future Fund</option>
          <option value="Global Agri Fund">Global Agri Fund</option>
          <option value="Atirath Technologies">Atirath Technologies</option>
        </select>

        <select 
          className="usr-filter-select"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="All Departments">All Departments</option>
          <option value="Operations">Operations</option>
          <option value="Finance">Finance</option>
          <option value="Trading">Trading</option>
          <option value="Compliance">Compliance</option>
          <option value="Settlements">Settlements</option>
          <option value="Investor Relations">Investor Relations</option>
          <option value="IT">IT</option>
        </select>

        <select 
          className="usr-filter-select"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="All Roles">All Roles</option>
          <option value="Operations Manager">Operations Manager</option>
          <option value="Finance Executive">Finance Executive</option>
          <option value="Trade Analyst">Trade Analyst</option>
          <option value="Compliance Officer">Compliance Officer</option>
          <option value="Settlement Executive">Settlement Executive</option>
          <option value="Investor Manager">Investor Manager</option>
          <option value="System Administrator">System Administrator</option>
        </select>

        <select 
          className="usr-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All Status">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Pending">Pending</option>
        </select>

        <button 
          type="button" 
          className="usr-date-picker-btn"
          onClick={() => showToast('Date filter: Created Date')}
        >
          <Calendar size={12} />
          <span>Created Date</span>
        </button>
      </div>

      {/* Row 4: Main Layout (Table on left, Details Card on right) */}
      <div className={`usr-main-grid ${isDetailsOpen ? 'with-details' : 'full-width'}`}>
        {/* Table Card */}
        <div className="usr-table-card">
          <div className="usr-table-wrap">
            <table className="usr-table">
              <thead>
                <tr>
                  <th className="usr-col-id">#</th>
                  <th className="usr-col-name">User Name</th>
                  <th className="usr-col-email">Email</th>
                  <th className="usr-col-company">Company</th>
                  <th className="usr-col-dept">Department</th>
                  <th className="usr-col-role">Role(s)</th>
                  <th className="usr-col-status">Status</th>
                  <th className="usr-col-login">Last Login</th>
                  <th className="usr-col-created">Created On</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelected = selectedUser?.id === u.id && isDetailsOpen;
                  return (
                    <tr 
                      key={u.id}
                      className={isSelected ? 'selected' : ''}
                      onClick={() => handleRowClick(u)}
                    >
                      <td className="usr-col-id">{u.id}</td>
                      <td className="usr-col-name" title={u.name}>
                        <div className="usr-avatar-cell">
                          <span className={`usr-initials-badge ${u.avatarColor || 'blue'}`}>
                            {u.initials || 'AU'}
                          </span>
                          <span className="usr-name-text">{u.name}</span>
                        </div>
                      </td>
                      <td className="usr-col-email" title={u.email}>{u.email}</td>
                      <td className="usr-col-company" title={u.company}>{u.company}</td>
                      <td className="usr-col-dept" title={u.department}>{u.department}</td>
                      <td className="usr-col-role" title={u.role}>
                        <span className="usr-role-pill">{u.role}</span>
                      </td>
                      <td className="usr-col-status">
                        <span className={`usr-status-pill ${(u.status || 'Active').toLowerCase()}`}>
                          <span className={`usr-status-dot ${(u.status || 'Active').toLowerCase()}`}></span>
                          {u.status}
                        </span>
                      </td>
                      <td className="usr-col-login">{u.lastLogin}</td>
                      <td className="usr-col-created">{u.createdOn}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="usr-pagination-bar">
            <span>Showing 1 to 10 of 128 users</span>

            <div className="usr-pagination-controls">
              <button 
                type="button" 
                className="usr-page-num-btn"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                <ChevronLeft size={12} />
              </button>
              {[1, 2, 3, 4, 5].map(p => (
                <button 
                  key={p}
                  type="button" 
                  className={`usr-page-num-btn ${currentPage === p ? 'active' : ''}`}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ))}
              <span style={{ padding: '0 4px', color: '#94a3b8' }}>...</span>
              <button 
                type="button" 
                className="usr-page-num-btn"
                onClick={() => setCurrentPage(13)}
              >
                13
              </button>
              <button 
                type="button" 
                className="usr-page-num-btn"
                onClick={() => setCurrentPage(prev => Math.min(13, prev + 1))}
              >
                <ChevronRight size={12} />
              </button>

              <select 
                className="usr-page-size-select"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Side Card: User Details */}
        {isDetailsOpen && selectedUser && (
          <div className="usr-details-card">
            <div className="usr-details-header">
              <span className="usr-details-title">User Details</span>
              <button 
                type="button" 
                className="usr-details-close-btn"
                onClick={handleCloseDetails}
                title="Close Details Panel"
              >
                <X size={14} />
              </button>
            </div>

            {/* Profile summary banner */}
            <div className="usr-profile-summary">
              <div className="usr-profile-avatar-large">
                {selectedUser.initials}
              </div>
              <div className="usr-profile-name-info">
                <span className="name">{selectedUser.name}</span>
                <span className="title">{selectedUser.role}</span>
                <span className="email">{selectedUser.email}</span>
              </div>
              <div className="usr-profile-status-wrap">
                <span className={`usr-status-pill ${(selectedUser.status || 'Active').toLowerCase()}`}>
                  <span className={`usr-status-dot ${(selectedUser.status || 'Active').toLowerCase()}`}></span>
                  {selectedUser.status}
                </span>
              </div>
            </div>

            {/* Subtabs */}
            <div className="usr-details-subtabs">
              <button 
                type="button" 
                className={`usr-subtab-btn ${detailsSubTab === 'Details' ? 'active' : ''}`}
                onClick={() => setDetailsSubTab('Details')}
              >
                Details
              </button>
              <button 
                type="button" 
                className={`usr-subtab-btn ${detailsSubTab === 'Roles' ? 'active' : ''}`}
                onClick={() => setDetailsSubTab('Roles')}
              >
                Roles &amp; Permissions
              </button>
              <button 
                type="button" 
                className={`usr-subtab-btn ${detailsSubTab === 'Activity' ? 'active' : ''}`}
                onClick={() => setDetailsSubTab('Activity')}
              >
                Activity Logs
              </button>
            </div>

            <div className="usr-details-scroll-body">
              {detailsSubTab === 'Details' && (
                <>
                  {/* Basic Information */}
                  <div className="usr-details-section">
                    <div className="usr-section-heading">
                      <FileText size={12} color="#2563eb" />
                      <span>Basic Information</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Full Name</span>
                      <span className="usr-info-val">{selectedUser.name}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Email</span>
                      <span className="usr-info-val" style={{ color: '#2563eb' }}>{selectedUser.email}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Phone</span>
                      <span className="usr-info-val">{selectedUser.phone || '+91 98765 43210'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Employee ID</span>
                      <span className="usr-info-val">{selectedUser.empId || 'EMP-2026-001'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Department</span>
                      <span className="usr-info-val">{selectedUser.department}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Company</span>
                      <span className="usr-info-val">{selectedUser.company}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Reporting Manager</span>
                      <span className="usr-info-val">{selectedUser.reportingManager || 'Priya Mehta'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Location</span>
                      <span className="usr-info-val">{selectedUser.location || 'Hyderabad, India'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Time Zone</span>
                      <span className="usr-info-val">{selectedUser.timeZone || 'IST (UTC+5:30)'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Created On</span>
                      <span className="usr-info-val">{selectedUser.createdOn}, 10:00 AM</span>
                    </div>
                  </div>

                  {/* Account Status */}
                  <div className="usr-details-section">
                    <div className="usr-section-heading">
                      <ShieldCheck size={12} color="#2563eb" />
                      <span>Account Status</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Status</span>
                      <span className="usr-status-pill active">
                        <span className="usr-status-dot active"></span>
                        {selectedUser.status}
                      </span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Last Login</span>
                      <span className="usr-info-val">{selectedUser.lastLogin}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Login Attempts</span>
                      <span className="usr-info-val">{selectedUser.loginAttempts ?? 0}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Password Last Changed</span>
                      <span className="usr-info-val">{selectedUser.passwordLastChanged || '15 Sep 2026'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">MFA Enabled</span>
                      <span className="usr-status-pill active">Yes</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Account Expires</span>
                      <span className="usr-info-val">-</span>
                    </div>
                  </div>

                  {/* Role Information */}
                  <div className="usr-details-section">
                    <div className="usr-section-heading">
                      <UserCheck size={12} color="#2563eb" />
                      <span>Role Information</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Primary Role</span>
                      <span className="usr-info-val">{selectedUser.primaryRole || selectedUser.role}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Additional Roles</span>
                      <span className="usr-info-val">{selectedUser.additionalRoles || 'Trade Viewer, Report Viewer'}</span>
                    </div>
                    <div className="usr-info-row">
                      <span className="usr-info-label">Access Level</span>
                      <span className="usr-info-val">{selectedUser.accessLevel || 'Company Level'}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="usr-details-section">
                    <div className="usr-section-heading">
                      <Sliders size={12} color="#2563eb" />
                      <span>Actions</span>
                    </div>
                    <div className="usr-action-btn-grid">
                      <button 
                        type="button" 
                        className="usr-action-grid-btn primary"
                        onClick={() => showToast(`Edit User: ${selectedUser.name}`)}
                      >
                        <Edit size={11} />
                        <span>Edit User</span>
                      </button>
                      <button 
                        type="button" 
                        className="usr-action-grid-btn secondary"
                        onClick={() => showToast(`Password reset link sent to ${selectedUser.email}`)}
                      >
                        <Lock size={11} />
                        <span>Reset Password</span>
                      </button>
                      <button 
                        type="button" 
                        className="usr-action-grid-btn danger"
                        onClick={() => showToast(`Deactivate user ${selectedUser.name}`)}
                      >
                        <UserMinus size={11} />
                        <span>Deactivate User</span>
                      </button>
                      <button 
                        type="button" 
                        className="usr-action-grid-btn outline"
                        onClick={() => showToast(`More actions for ${selectedUser.name}`)}
                      >
                        <MoreVertical size={11} />
                        <span>More Actions</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {detailsSubTab === 'Roles' && (
                <div style={{ padding: '8px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Assigned Permissions</div>
                    <div style={{ marginTop: '4px', lineHeight: 1.5 }}>
                      • View Company Dashboard &amp; Reports<br/>
                      • View Active Orders &amp; Executions<br/>
                      • Submit Trade Approval Requests<br/>
                      • Access Compliance Documents
                    </div>
                  </div>
                </div>
              )}

              {detailsSubTab === 'Activity' && (
                <div style={{ padding: '8px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Logged in via Web</div>
                    <div style={{ fontSize: '8px', color: '#94a3b8' }}>29 Sep 2026, 10:15 AM - IP: 182.73.12.9</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #10b981', paddingLeft: '8px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Approved Settlement #4829</div>
                    <div style={{ fontSize: '8px', color: '#94a3b8' }}>28 Sep 2026, 04:20 PM</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Row 5: Bottom 3 Analytics Cards */}
      <div className="usr-row4-grid">
        {/* Card 1: Users by Role (Donut Chart) */}
        <div className="usr-card">
          <div className="usr-card-header">
            <div className="usr-card-title">
              <Users size={14} color="#2563eb" />
              <span>Users by Role</span>
            </div>
          </div>

          <div className="usr-role-donut-wrap">
            <div className="usr-donut-svg-wrap">
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                {/* Segments: Operations Manager (14.1%), Trade Executive (18.8%), Finance Executive (15.6%), Compliance Officer (12.5%), System Administrator (9.4%), Others (29.7%) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="15" strokeDasharray="34 238" strokeDashoffset="0" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#3b82f6" strokeWidth="15" strokeDasharray="45 238" strokeDashoffset="-34" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#eab308" strokeWidth="15" strokeDasharray="37 238" strokeDashoffset="-79" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="15" strokeDasharray="30 238" strokeDashoffset="-116" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="15" strokeDasharray="22 238" strokeDashoffset="-146" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="15" strokeDasharray="70 238" strokeDashoffset="-168" />
              </svg>
              <div className="usr-donut-center">
                <span className="usr-donut-center-val">128</span>
                <span className="usr-donut-center-lbl">Total Users</span>
              </div>
            </div>

            <div className="usr-role-legend">
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                  <span className="usr-role-legend-name">Operations Manager</span>
                </div>
                <span className="usr-role-legend-val">18 (14.1%)</span>
              </div>
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                  <span className="usr-role-legend-name">Trade Executive</span>
                </div>
                <span className="usr-role-legend-val">24 (18.8%)</span>
              </div>
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#eab308' }}></span>
                  <span className="usr-role-legend-name">Finance Executive</span>
                </div>
                <span className="usr-role-legend-val">20 (15.6%)</span>
              </div>
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                  <span className="usr-role-legend-name">Compliance Officer</span>
                </div>
                <span className="usr-role-legend-val">16 (12.5%)</span>
              </div>
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                  <span className="usr-role-legend-name">System Administrator</span>
                </div>
                <span className="usr-role-legend-val">12 (9.4%)</span>
              </div>
              <div className="usr-role-legend-row">
                <div className="usr-role-legend-left">
                  <span className="usr-role-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                  <span className="usr-role-legend-name">Others</span>
                </div>
                <span className="usr-role-legend-val">38 (29.7%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Users by Status */}
        <div className="usr-card">
          <div className="usr-card-header">
            <div className="usr-card-title">
              <Users size={14} color="#2563eb" />
              <span>Users by Status</span>
            </div>
          </div>

          <div className="usr-status-bars-wrap">
            <div className="usr-status-bar-row">
              <span className="usr-status-bar-lbl">Active</span>
              <div className="usr-status-bar-track">
                <div className="usr-status-bar-fill active" style={{ width: '87.5%' }}></div>
              </div>
              <span className="usr-status-bar-val">112 (87.5%)</span>
            </div>

            <div className="usr-status-bar-row">
              <span className="usr-status-bar-lbl">Inactive</span>
              <div className="usr-status-bar-track">
                <div className="usr-status-bar-fill inactive" style={{ width: '9.4%' }}></div>
              </div>
              <span className="usr-status-bar-val">12 (9.4%)</span>
            </div>

            <div className="usr-status-bar-row">
              <span className="usr-status-bar-lbl">Pending</span>
              <div className="usr-status-bar-track">
                <div className="usr-status-bar-fill pending" style={{ width: '3.1%' }}></div>
              </div>
              <span className="usr-status-bar-val">4 (3.1%)</span>
            </div>
          </div>
        </div>

        {/* Card 3: User Registration Trend */}
        <div className="usr-card">
          <div className="usr-card-header">
            <div className="usr-card-title">
              <TrendingUp size={14} color="#2563eb" />
              <span>User Registration Trend</span>
            </div>
          </div>

          <div className="usr-trend-svg-wrap">
            <svg viewBox="0 0 320 135" width="100%" height="100%">
              <defs>
                <linearGradient id="usrTrendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Y-axis label */}
              <text x="8" y="55" fill="#64748b" fontSize="7" transform="rotate(-90, 8, 55)" textAnchor="middle">No. of Users</text>

              {/* Grid Lines */}
              {[
                { val: 40, y: 15 },
                { val: 30, y: 40 },
                { val: 20, y: 65 },
                { val: 10, y: 90 },
                { val: 0, y: 115 }
              ].map((g, idx) => (
                <g key={idx}>
                  <text x="24" y={g.y + 3} fill="#94a3b8" fontSize="7" textAnchor="end">{g.val}</text>
                  <line x1="28" y1={g.y} x2="315" y2={g.y} stroke="#f1f5f9" strokeWidth="1" />
                </g>
              ))}

              {/* Months & Trend Line: Apr(10), May(16), Jun(22), Jul(28), Aug(33), Sep(40) */}
              {/* Coordinates for points: Apr: x=45, y=90; May: x=98, y=75; Jun: x=151, y=60; Jul: x=204, y=45; Aug: x=257, y=32; Sep: x=305, y=18 */}
              <polygon 
                fill="url(#usrTrendGrad)"
                points="45,90 98,75 151,60 204,45 257,32 305,18 305,115 45,115"
              />
              <polyline 
                fill="none" 
                stroke="#2563eb" 
                strokeWidth="2" 
                points="45,90 98,75 151,60 204,45 257,32 305,18"
              />

              {[
                { m: 'Apr 2026', x: 45, y: 90 },
                { m: 'May 2026', x: 98, y: 75 },
                { m: 'Jun 2026', x: 151, y: 60 },
                { m: 'Jul 2026', x: 204, y: 45 },
                { m: 'Aug 2026', x: 257, y: 32 },
                { m: 'Sep 2026', x: 305, y: 18 }
              ].map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.x} cy={pt.y} r="3" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={pt.x} y="127" fill="#64748b" fontSize="6.5" textAnchor="middle">{pt.m}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="usr-modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="usr-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="usr-modal-header">
              <h3>Add New System User</h3>
              <button 
                type="button" 
                className="usr-details-close-btn"
                onClick={() => setIsAddModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddUserSubmit}>
              <div className="usr-modal-body">
                <div className="usr-form-group">
                  <label>Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Ramesh Varma" 
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    required
                  />
                </div>
                <div className="usr-form-group">
                  <label>Email Address *</label>
                  <input 
                    type="email" 
                    placeholder="e.g. ramesh.v@atirath.com" 
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="usr-form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="+91 98765 43210" 
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                  />
                </div>
                <div className="usr-form-group">
                  <label>Company</label>
                  <select 
                    value={newUserCompany}
                    onChange={(e) => setNewUserCompany(e.target.value)}
                  >
                    <option value="Atirath Holdings">Atirath Holdings</option>
                    <option value="Farm Vantara">Farm Vantara</option>
                    <option value="Atirath Traders">Atirath Traders</option>
                    <option value="Sunrise Ventures">Sunrise Ventures</option>
                    <option value="Green Future Fund">Green Future Fund</option>
                    <option value="Atirath Technologies">Atirath Technologies</option>
                  </select>
                </div>
                <div className="usr-form-group">
                  <label>Department</label>
                  <select 
                    value={newUserDept}
                    onChange={(e) => setNewUserDept(e.target.value)}
                  >
                    <option value="Operations">Operations</option>
                    <option value="Finance">Finance</option>
                    <option value="Trading">Trading</option>
                    <option value="Compliance">Compliance</option>
                    <option value="IT">IT</option>
                    <option value="Settlements">Settlements</option>
                  </select>
                </div>
                <div className="usr-form-group">
                  <label>Role</label>
                  <select 
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                  >
                    <option value="Operations Manager">Operations Manager</option>
                    <option value="Finance Executive">Finance Executive</option>
                    <option value="Trade Analyst">Trade Analyst</option>
                    <option value="Compliance Officer">Compliance Officer</option>
                    <option value="System Administrator">System Administrator</option>
                    <option value="Investor Manager">Investor Manager</option>
                  </select>
                </div>
              </div>
              <div className="usr-modal-footer">
                <button 
                  type="button" 
                  className="usr-btn-cancel"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="usr-btn-submit"
                >
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
