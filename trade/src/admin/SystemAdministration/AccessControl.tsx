import React, { useState, useEffect, useRef } from 'react';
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

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedTime = `${formattedDate}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newRec: AccessRecord = {
      id: accessRecords.length + 1,
      userName: newUserName,
      initials: initials,
      avatarColor: 'blue',
      email: `${newUserName.toLowerCase().replace(' ', '.')}@atirath.com`,
      empId: `EMP-${now.getFullYear()}-0${accessRecords.length + 1}`,
      department: 'Operations',
      company: 'Atirath Holdings',
      roles: newUserRole,
      moduleAccess: newModuleAccess,
      accessLevel: newAccessLevel,
      status: 'Active',
      grantedOn: formattedDate,
      expiresOn: newExpiry || '-',
      grantedTime: formattedTime,
      lastUpdated: formattedTime,
      updatedBy: 'Admin User',
      primaryRole: newUserRole,
      additionalRoles: '-',
      inheritedRoles: '-',
      modules: [
        { name: newModuleAccess, level: newAccessLevel }
      ],
      recentActivities: [
        { type: 'blue', title: 'Access granted', time: `${formattedTime} by Admin User` }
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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="access-company-select"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', cursor: 'pointer' }}
              >
                <span>{companyFilter}</span>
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
                      const allCompanies = ['All Companies', ...Array.from(new Set(accessRecords.map((r: any) => r.company).filter(Boolean))) as string[]];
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
                            setCompanyFilter(c);
                            setCurrentPage(1);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: companyFilter === c ? 600 : 500, color: companyFilter === c ? '#2563eb' : '#334155', backgroundColor: companyFilter === c ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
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
              className="access-grant-btn"
              onClick={() => setIsGrantModalOpen(true)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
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
              <span className="access-kpi-value">{accessRecords.length}</span>
              <div className="access-kpi-trend">
                <span className="access-trend-sub">From live API</span>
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
              <span className="access-kpi-value">{accessRecords.filter(r => r.status === 'Active').length}</span>
              <div className="access-kpi-trend">
                <span className="access-trend-sub">Active records</span>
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
              <span className="access-kpi-value">{accessRecords.filter(r => r.status === 'Restricted').length}</span>
              <div className="access-kpi-trend">
                <span className="access-trend-sub">Restricted records</span>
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
              <span className="access-kpi-value">{accessRecords.filter(r => r.status === 'Pending').length}</span>
              <div className="access-kpi-trend">
                <span className="access-trend-sub">Pending approval</span>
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
              <span className="access-kpi-value">{accessRecords.filter(r => r.status === 'Expired').length}</span>
              <div className="access-kpi-trend">
                <span className="access-trend-sub">Expired records</span>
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
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No access records found
                      </td>
                    </tr>
                  ) : (
                    filteredRecords
                      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                      .map((r) => {
                    const isSelected = selectedRecord?.id === r.id && isDetailsOpen;
                    const levelClass = (r.accessLevel || 'Full Access').toLowerCase().replace(' ', '-');
                    return (
                      <tr
                        key={r.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => handleRowClick(r)}
                      >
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
                  })
                )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="access-pagination-bar">
              <span>Showing {filteredRecords.length === 0 ? 0 : 1} to {filteredRecords.length} of {accessRecords.length} access records</span>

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
          {(() => {
            const total = accessRecords.length || 1;
            const modCounts: Record<string, number> = {};
            accessRecords.forEach(r => {
              const key = (r.moduleAccess || 'Others').split(',')[0].trim() || 'Others';
              modCounts[key] = (modCounts[key] || 0) + 1;
            });
            const palette = ['#ef4444', '#2563eb', '#06b6d4', '#10b981', '#a855f7', '#f59e0b'];
            const entries = Object.entries(modCounts).slice(0, 6);
            const circumference = 238.7;
            let offset = 0;

            return (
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
                      {entries.length === 0 ? (
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="15" />
                      ) : entries.map(([name, count], idx) => {
                        const dash = (count / total) * circumference;
                        const currentOffset = offset;
                        offset -= dash;
                        return (
                          <circle
                            key={name}
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke={palette[idx % palette.length]}
                            strokeWidth="15"
                            strokeDasharray={`${dash} ${circumference}`}
                            strokeDashoffset={currentOffset}
                          />
                        );
                      })}
                    </svg>
                    <div className="access-donut-center">
                      <span className="access-donut-center-val">{accessRecords.length}</span>
                      <span className="access-donut-center-lbl">Total Accesses</span>
                    </div>
                  </div>

                  <div className="access-donut-legend">
                    {entries.map(([name, count], idx) => (
                      <div key={name} className="access-donut-legend-row">
                        <div className="access-donut-legend-left">
                          <span className="access-donut-legend-dot" style={{ backgroundColor: palette[idx % palette.length] }}></span>
                          <span className="access-donut-legend-name">{name}</span>
                        </div>
                        <span className="access-donut-legend-val">
                          {accessRecords.length > 0 ? ((count / accessRecords.length) * 100).toFixed(1) : '0.0'}% ({count})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 2: Access by Access Level */}
          {(() => {
            const total = accessRecords.length || 1;
            const levels: { label: AccessRecord['accessLevel']; cls: string }[] = [
              { label: 'Full Access', cls: 'full-access' },
              { label: 'Limited', cls: 'limited' },
              { label: 'Read Only', cls: 'read-only' },
              { label: 'No Access', cls: 'no-access' }
            ];
            return (
              <div className="access-card">
                <div className="access-card-header">
                  <div className="access-card-title">
                    <BarChart2 size={14} color="#2563eb" />
                    <span>Access by Access Level</span>
                  </div>
                </div>

                <div className="access-bars-wrap">
                  {levels.map(({ label, cls }) => {
                    const count = accessRecords.filter(r => r.accessLevel === label).length;
                    const pct = accessRecords.length > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={label} className="access-bar-row">
                        <span className="access-bar-lbl">{label}</span>
                        <div className="access-bar-track">
                          <div className={`access-bar-fill ${cls}`} style={{ width: `${pct}%` }}></div>
                        </div>
                        <span className="access-bar-val">{pct}% ({count})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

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
            onClick={() => setIsGrantModalOpen(false)}
          >
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                width: '100%',
                maxWidth: '580px',
                boxShadow: '0 20px 25px -5px rgba(0,0,0,0.12), 0 8px 10px -6px rgba(0,0,0,0.08)',
                overflow: 'hidden'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px 24px',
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
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                      Grant User Access
                    </h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                      Assign role, module permissions, and access level to a user
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGrantModalOpen(false)}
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

              <form onSubmit={handleGrantSubmit} style={{ padding: '20px 24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      User Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Varma"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '9px 12px',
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
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Assign Role *
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        color: '#0f172a',
                        background: '#ffffff',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Operations Manager">Operations Manager</option>
                      <option value="Finance Executive">Finance Executive</option>
                      <option value="Trade Analyst">Trade Analyst</option>
                      <option value="Compliance Officer">Compliance Officer</option>
                      <option value="Settlement Executive">Settlement Executive</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Module Access *
                    </label>
                    <select
                      value={newModuleAccess}
                      onChange={(e) => setNewModuleAccess(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        color: '#0f172a',
                        background: '#ffffff',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Trading, Settlement +3">Trading, Settlement +3</option>
                      <option value="Payments, Reconciliation">Payments, Reconciliation</option>
                      <option value="Trading, Reports">Trading, Reports</option>
                      <option value="KYC, Compliance +2">KYC, Compliance +2</option>
                      <option value="All Modules">All Modules</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Access Level *
                    </label>
                    <select
                      value={newAccessLevel}
                      onChange={(e) => setNewAccessLevel(e.target.value as AccessRecord['accessLevel'])}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        color: '#0f172a',
                        background: '#ffffff',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Full Access">Full Access</option>
                      <option value="Limited">Limited</option>
                      <option value="Read Only">Read Only</option>
                      <option value="No Access">No Access</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Expires On *
                    </label>
                    <input
                      type="date"
                      required
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        color: '#0f172a',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    marginTop: '22px',
                    paddingTop: '16px',
                    borderTop: '1px solid #f1f5f9'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsGrantModalOpen(false)}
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
