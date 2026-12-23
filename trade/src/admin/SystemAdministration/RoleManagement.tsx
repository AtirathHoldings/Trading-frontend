import React, { useState, useEffect, useRef } from 'react';
import { adminSystemApi } from '../adminApi';
import {
  Users,
  ShieldCheck,
  UserCheck,
  Plus,
  Search,
  Filter,
  MoreVertical,
  X,
  FileText,
  Layers,
  Key,
  Clock,
  Sliders,
  Edit,
  Copy,
  Ban,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PieChart,
  BarChart2,
  TrendingUp,
  Check,
  Shield,
  Settings,
  UserPlus,
  Lock,
  CheckCircle2
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/RoleManagement.css';

interface RoleRecord {
  id: number;
  name: string;
  type: 'System' | 'Custom';
  description: string;
  usersAssigned: number;
  status: 'Active' | 'Inactive';
  accessLevel: 'Full Access' | 'High' | 'Medium' | 'Low';
  createdOn: string;
  initials: string;
  createdTime?: string;
  createdBy?: string;
  lastUpdated?: string;
  totalPermissions?: number;
  modulesCount?: number;
  conditionsCount?: number;
}


interface CustomSelectOption {
  label: string;
  value: string;
}

interface RoleCustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  className?: string;
  icon?: React.ReactNode;
}

const RoleCustomSelect: React.FC<RoleCustomSelectProps> = ({
  value,
  onChange,
  options,
  placeholder,
  className = '',
  icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOpt = options.find(o => o.value === value) || options[0];

  return (
    <div className={`role-custom-select-container ${className} ${isOpen ? 'open' : ''}`} ref={ref}>
      <button
        type="button"
        className="role-custom-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="role-custom-select-label-wrap">
          {icon && <span className="role-custom-select-lead-icon">{icon}</span>}
          <span className="role-custom-select-text">
            {selectedOpt ? selectedOpt.label : (placeholder || 'Select...')}
          </span>
        </div>
        <ChevronDown size={13} className={`role-custom-select-arrow ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen && (
        <div className="role-custom-select-menu">
          {options.map((opt, i) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={i}
                type="button"
                className={`role-custom-select-option ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
              >
                <span className="role-custom-option-label">{opt.label}</span>
                {isSelected && <Check size={13} className="role-custom-option-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function RoleManagement() {
  const [roles, setRoles] = useState<RoleRecord[]>([]);

  const mapRole = (r: any): RoleRecord => ({
    id: r.number || Number(r.id) || 1,
    name: r.roleName || r.name || '',
    type: (r.roleType || r.type || 'System') as any,
    description: r.description || '',
    usersAssigned: r.usersAssigned ?? 0,
    status: (r.status || 'Active') as any,
    accessLevel: (r.accessLevel || 'Full Access') as any,
    createdOn: r.createdOn || '01 Jan 2026',
    initials: r.initials || (r.roleName || r.name || 'RO').substring(0, 2).toUpperCase(),
    createdTime: r.createdTime || '01 Jan 2026, 09:00 AM',
    createdBy: r.createdBy || 'System',
    lastUpdated: r.lastUpdated || '01 Sep 2026, 10:00 AM',
    totalPermissions: r.totalPermissions ?? 12,
    modulesCount: r.modulesCount ?? 4
  });

  const [selectedRole, setSelectedRole] = useState<RoleRecord | null>(null);

  useEffect(() => {
    adminSystemApi.getRoles().then((data: any) => {
      const items = data?.roles;
      if (items && Array.isArray(items)) {
        const mapped = items.map(mapRole);
        setRoles(mapped);
        if (mapped.length > 0 && !selectedRole) {
          setSelectedRole(mapped[0]);
        }
      }
    }).catch(err => console.error('Failed to fetch roles:', err));
  }, []);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All Roles');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('All Role Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [levelFilter, setLevelFilter] = useState<string>('All Access Levels');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [detailsSubTab, setDetailsSubTab] = useState<'Details' | 'Permissions' | 'Users' | 'Activity Logs'>('Details');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isTabDropdownOpen, setIsTabDropdownOpen] = useState<boolean>(false);
  const tabDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tabDropdownRef.current && !tabDropdownRef.current.contains(event.target as Node)) {
        setIsTabDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleTabItems = [
    { label: 'All Roles', icon: Users, badge: roles.length },
    { label: 'Active Roles', icon: ShieldCheck, badge: roles.filter(r => r.status === 'Active').length },
    { label: 'Inactive Roles', icon: Ban, badge: roles.filter(r => r.status === 'Inactive').length },
    { label: 'System Roles', icon: Shield, badge: roles.filter(r => r.type === 'System').length },
    { label: 'Custom Roles', icon: Settings, badge: roles.filter(r => r.type === 'Custom').length },
  ];
  const currentTabItem = roleTabItems.find(t => t.label === activeTab) || roleTabItems[0];
  const CurrentTabIcon = currentTabItem.icon;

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

  const typeOptions = [
    { label: 'All Role Types', value: 'All Role Types' },
    { label: 'System', value: 'System' },
    { label: 'Custom', value: 'Custom' },
  ];

  const statusOptions = [
    { label: 'All Status', value: 'All Status' },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
  ];

  const levelOptions = [
    { label: 'All Access Levels', value: 'All Access Levels' },
    { label: 'Full Access', value: 'Full Access' },
    { label: 'High', value: 'High' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Low', value: 'Low' },
  ];

  const companyOptions = [
    { label: 'All Companies', value: 'All Companies' },
    { label: 'Atirath Holdings', value: 'Atirath Holdings' },
    { label: 'Farm Vantara', value: 'Farm Vantara' },
    { label: 'Atirath Traders', value: 'Atirath Traders' },
    { label: 'Sunrise Ventures', value: 'Sunrise Ventures' },
  ];

  const pageSizeOptions = [
    { label: '10 / page', value: '10' },
    { label: '25 / page', value: '25' },
    { label: '50 / page', value: '50' },
  ];

  // Create Role Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleType, setNewRoleType] = useState<'System' | 'Custom'>('Custom');
  const [newRoleDesc, setNewRoleDesc] = useState<string>('');
  const [newRoleLevel, setNewRoleLevel] = useState<'Full Access' | 'High' | 'Medium' | 'Low'>('Medium');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRowClick = (role: RoleRecord) => {
    setSelectedRole(role);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('All Role Types');
    setStatusFilter('All Status');
    setLevelFilter('All Access Levels');
    setActiveTab('All Roles');
    showToast('Filters reset successfully');
  };

  const handleCreateRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      showToast('Please enter Role Name');
      return;
    }
    const initials = newRoleName
      .split(' ')
      .map(w => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'CR';

    const newRole: RoleRecord = {
      id: roles.length + 1,
      name: newRoleName,
      type: newRoleType,
      description: newRoleDesc || 'Custom defined role',
      usersAssigned: 0,
      status: 'Active',
      accessLevel: newRoleLevel,
      createdOn: '29 Oct 2026',
      initials: initials,
      createdTime: '29 Oct 2026, 12:00 PM',
      createdBy: 'Admin',
      lastUpdated: '29 Oct 2026, 12:00 PM',
      totalPermissions: 24,
      modulesCount: 6,
      conditionsCount: 1
    };

    setRoles([newRole, ...roles]);
    setSelectedRole(newRole);
    setIsDetailsOpen(true);
    setIsCreateModalOpen(false);
    setNewRoleName('');
    setNewRoleDesc('');
    showToast(`Role "${newRole.name}" created successfully`);
  };

  // Filtered Roles
  const filteredRoles = roles.filter(role => {
    // Tab filter
    if (activeTab === 'Active Roles' && role.status !== 'Active') return false;
    if (activeTab === 'Inactive Roles' && role.status !== 'Inactive') return false;
    if (activeTab === 'System Roles' && role.type !== 'System') return false;
    if (activeTab === 'Custom Roles' && role.type !== 'Custom') return false;

    // Dropdown filters
    if (typeFilter !== 'All Role Types' && role.type !== typeFilter) return false;
    if (statusFilter !== 'All Status' && role.status !== statusFilter) return false;
    if (levelFilter !== 'All Access Levels' && role.accessLevel !== levelFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = (searchQuery || '').toLowerCase();
      const matchName = (role.name || (role as any).roleName || '')?.toLowerCase().includes(q);
      const matchDesc = (role.description || '')?.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }

    return true;
  });

  return (
    <div className="role-page-container">
      <Header
        placeholder="Search companies, subsidiaries, trades, transactions, investors..."
        userSubtitle="System Administration"
      />

      <div className="role-page-content">
        {/* Toast Notification */}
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
        <div className="role-header-section">
          <div className="role-title-area">
            <h1 className="role-page-title">Role Management</h1>
            <p className="role-page-subtitle">
              Create, view and manage roles and their permissions across the platform.
            </p>
          </div>

          <div className="role-header-actions">
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="role-header-company-custom-select"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '8px 12px', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', fontWeight: 500, color: '#1e293b', cursor: 'pointer', minWidth: '165px' }}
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
                      const filtered = companyOptions.filter((opt) =>
                        opt.label.toLowerCase().includes(companySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching companies</div>
                        );
                      }
                      return filtered.map((opt) => (
                        <div
                          key={opt.value}
                          onClick={() => {
                            setSelectedCompany(opt.value);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                            showToast(`Company changed to ${opt.label}`);
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: selectedCompany === opt.value ? 600 : 500, color: selectedCompany === opt.value ? '#2563eb' : '#334155', backgroundColor: selectedCompany === opt.value ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
                        >
                          {opt.label}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="role-create-btn"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>Create Role</span>
            </button>
          </div>
        </div>

        {/* Row 1: 4 KPI Cards */}
        <div className="role-kpi-grid">
          {/* Card 1: Total Roles */}
          <div className="role-kpi-card blue-1">
            <div className="role-kpi-icon-wrap">
              <Users size={18} strokeWidth={2.2} />
            </div>
            <div className="role-kpi-info">
              <span className="role-kpi-title">Total Roles</span>
              <span className="role-kpi-value">{roles.length}</span>
            </div>
          </div>

          {/* Card 2: Active Roles */}
          <div className="role-kpi-card blue-2">
            <div className="role-kpi-icon-wrap">
              <ShieldCheck size={18} strokeWidth={2.2} />
            </div>
            <div className="role-kpi-info">
              <span className="role-kpi-title">Active Roles</span>
              <span className="role-kpi-value">{roles.filter(r => r.status === 'Active').length}</span>
            </div>
          </div>

          {/* Card 3: Inactive Roles */}
          <div className="role-kpi-card red-1">
            <div className="role-kpi-icon-wrap">
              <Ban size={18} strokeWidth={2.2} />
            </div>
            <div className="role-kpi-info">
              <span className="role-kpi-title">Inactive Roles</span>
              <span className="role-kpi-value">{roles.filter(r => r.status === 'Inactive').length}</span>
            </div>
          </div>

          {/* Card 4: Users Assigned */}
          <div className="role-kpi-card green-1">
            <div className="role-kpi-icon-wrap">
              <UserCheck size={18} strokeWidth={2.2} />
            </div>
            <div className="role-kpi-info">
              <span className="role-kpi-title">Users Assigned</span>
              <span className="role-kpi-value">{roles.reduce((sum, r) => sum + (Number(r.usersAssigned) || 0), 0)}</span>
            </div>
          </div>
        </div>

        {/* Row 2: Filter Tabs (Desktop Bar & Mobile Dropdown) */}
        <div className="role-tabs-desktop">
          <div className="role-tabs-bar">
            {[
              { label: 'All Roles', icon: Users },
              { label: 'Active Roles', icon: ShieldCheck },
              { label: 'Inactive Roles', icon: Ban },
              { label: 'System Roles', icon: Shield },
              { label: 'Custom Roles', icon: Settings }
            ].map((tab, idx) => {
              const Icon = tab.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`role-tab-btn ${activeTab === tab.label ? 'active' : ''}`}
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
        </div>

        {/* Mobile Filter Tabs Custom Dropdown */}
        <div className="role-tabs-mobile-dropdown" ref={tabDropdownRef}>
          <button
            type="button"
            className={`role-tab-custom-trigger ${isTabDropdownOpen ? 'open' : ''}`}
            onClick={() => setIsTabDropdownOpen(!isTabDropdownOpen)}
          >
            <div className="role-tab-trigger-left">
              <span className="role-tab-trigger-icon-wrap">
                <CurrentTabIcon size={15} />
              </span>
              <span className="role-tab-trigger-title">{currentTabItem.label}</span>
            </div>
            <div className="role-tab-trigger-right">
              <span className="role-tab-trigger-badge">{currentTabItem.badge}</span>
              <ChevronDown
                size={16}
                className={`role-tab-trigger-arrow ${isTabDropdownOpen ? 'rotated' : ''}`}
              />
            </div>
          </button>

          {isTabDropdownOpen && (
            <div className="role-tab-custom-menu">
              <div className="role-tab-menu-header">Filter by Category</div>
              {roleTabItems.map((item, idx) => {
                const ItemIcon = item.icon;
                const isSelected = activeTab === item.label;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`role-tab-menu-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setActiveTab(item.label);
                      setIsTabDropdownOpen(false);
                      showToast(`Viewing: ${item.label}`);
                    }}
                  >
                    <div className="role-tab-menu-item-left">
                      <span className={`role-tab-item-icon-box ${isSelected ? 'active' : ''}`}>
                        <ItemIcon size={14} />
                      </span>
                      <span className="role-tab-item-label">{item.label}</span>
                    </div>
                    <div className="role-tab-menu-item-right">
                      <span className="role-tab-item-count">{item.badge}</span>
                      {isSelected && <Check size={14} className="role-tab-item-check" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Row 3: Search & Filter Card */}
        <div className="role-search-filter-card">
          <div className="role-search-input-wrap">
            <Search size={13} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by role name, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <RoleCustomSelect
            className="role-filter-select-custom"
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
            options={typeOptions}
          />

          <RoleCustomSelect
            className="role-filter-select-custom"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={statusOptions}
          />

          <RoleCustomSelect
            className="role-filter-select-custom role-filter-level-col"
            value={levelFilter}
            onChange={(val) => setLevelFilter(val)}
            options={levelOptions}
          />


        </div>

        {/* Row 4: Main Layout (Table on left, Details Card on right) */}
        <div className={`role-main-grid ${isDetailsOpen ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="role-table-card">
            <div className="role-table-wrap">
              <table className="role-table">
                <thead>
                  <tr>
                    <th className="role-col-name">Role Name</th>
                    <th className="role-col-type">Role Type</th>
                    <th className="role-col-desc">Description</th>
                    <th className="role-col-users">Users Assigned</th>
                    <th className="role-col-status">Status</th>
                    <th className="role-col-level">Access Level</th>
                    <th className="role-col-created">Created On</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoles.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No roles found
                      </td>
                    </tr>
                  ) : (
                    filteredRoles.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((r) => {
                      const isSelected = selectedRole?.id === r.id && isDetailsOpen;
                      const levelClass = (r.accessLevel || 'Full Access').toLowerCase().replace(' ', '-');
                      return (
                        <tr
                          key={r.id}
                          className={isSelected ? 'selected' : ''}
                          onClick={() => handleRowClick(r)}
                        >
                          <td className="role-col-name" title={r.name}>{r.name}</td>
                          <td className="role-col-type">
                            <span className={`role-type-pill ${(r.type || 'System').toLowerCase()}`}>
                              {r.type}
                            </span>
                          </td>
                          <td className="role-col-desc" title={r.description}>{r.description}</td>
                          <td className="role-col-users">{r.usersAssigned}</td>
                          <td className="role-col-status">
                            <span className={`role-status-pill ${(r.status || 'Active').toLowerCase()}`}>
                              <span className={`role-status-dot ${(r.status || 'Active').toLowerCase()}`}></span>
                              {r.status}
                            </span>
                          </td>
                          <td className="role-col-level">
                            <span className={`role-level-pill ${levelClass}`}>
                              {r.accessLevel}
                            </span>
                          </td>
                          <td className="role-col-created">{r.createdOn}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {(() => {
              const totalItems = filteredRoles.length;
              const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
              const safePage = Math.min(currentPage, totalPages);
              const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
              const endIdx = Math.min(safePage * pageSize, totalItems);
              const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
              return (
                <div className="role-pagination-bar">
                  <span>Showing {startIdx} to {endIdx} of {totalItems} roles</span>

                  <div className="role-pagination-controls">
                    <button
                      type="button"
                      className="role-page-num-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    >
                      <ChevronLeft size={12} />
                    </button>
                    {pageNumbers.map(p => (
                      <button
                        key={p}
                        type="button"
                        className={`role-page-num-btn ${safePage === p ? 'active' : ''}`}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="role-page-num-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                    >
                      <ChevronRight size={12} />
                    </button>

                    <RoleCustomSelect
                      className="role-page-size-custom-select"
                      value={String(pageSize)}
                      onChange={(val) => { setPageSize(Number(val)); setCurrentPage(1); }}
                  options={pageSizeOptions}
                />
              </div>
            </div>
              );
            })()}
          </div>

          {/* Right Side Card: Role Details */}
          {isDetailsOpen && selectedRole && (
            <div className="role-details-card">
              <div className="role-details-header">
                <span className="role-details-title">Role Details</span>
                <button
                  type="button"
                  className="role-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details Panel"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Profile Summary */}
              <div className="role-profile-summary">
                <div className="role-profile-avatar">
                  {selectedRole.initials}
                </div>
                <div className="role-profile-name-info">
                  <span className="name">{selectedRole.name}</span>
                  <span className="type">{selectedRole.type} Role</span>
                  <span className="desc">{selectedRole.description}</span>
                </div>
                <div className="role-profile-status-wrap">
                  <span className={`role-status-pill ${(selectedRole.status || 'Active').toLowerCase()}`}>
                    {selectedRole.status}
                  </span>
                </div>
              </div>

              {/* Subtabs */}
              <div className="role-details-subtabs">
                {(['Details', 'Permissions', 'Users', 'Activity Logs'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`role-subtab-btn ${detailsSubTab === tab ? 'active' : ''}`}
                    onClick={() => setDetailsSubTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Scrollable Content Body */}
              <div className="role-details-scroll-body">
                {detailsSubTab === 'Details' && (
                  <>
                    {/* Basic Information */}
                    <div className="role-details-section">
                      <div className="role-section-heading">
                        <FileText size={12} color="#2563eb" />
                        <span>Basic Information</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Role Name</span>
                        <span className="role-info-val">{selectedRole.name}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Role Type</span>
                        <span className="role-info-val">{selectedRole.type} Role</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Description</span>
                        <span className="role-info-val" title={selectedRole.description}>{selectedRole.description}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Access Level</span>
                        <span className={`role-level-pill ${(selectedRole.accessLevel || 'Full Access').toLowerCase().replace(' ', '-')}`}>
                          {selectedRole.accessLevel}
                        </span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Status</span>
                        <span className={`role-status-pill ${(selectedRole.status || 'Active').toLowerCase()}`}>
                          <span className={`role-status-dot ${(selectedRole.status || 'Active').toLowerCase()}`}></span>
                          {selectedRole.status}
                        </span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Created On</span>
                        <span className="role-info-val">{selectedRole.createdTime || `${selectedRole.createdOn}, 10:30 AM`}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Created By</span>
                        <span className="role-info-val">{selectedRole.createdBy || 'System'}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Last Updated</span>
                        <span className="role-info-val">{selectedRole.lastUpdated || '15 Sep 2026, 09:45 AM'}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Total Permissions</span>
                        <span className="role-info-val">{selectedRole.totalPermissions || 48}</span>
                      </div>
                      <div className="role-info-row">
                        <span className="role-info-label">Users Assigned</span>
                        <span className="role-info-val">{selectedRole.usersAssigned}</span>
                      </div>
                    </div>

                    {/* Access Summary */}
                    <div className="role-details-section">
                      <div className="role-section-heading">
                        <ShieldCheck size={12} color="#2563eb" />
                        <span>Access Summary</span>
                      </div>
                      <div className="role-access-summary-grid">
                        <div className="role-summary-mini-card blue">
                          <Layers size={13} />
                          <span className="role-summary-mini-val">{selectedRole.modulesCount || 13}</span>
                          <span className="role-summary-mini-lbl">Modules</span>
                        </div>
                        <div className="role-summary-mini-card purple">
                          <Key size={13} />
                          <span className="role-summary-mini-val">{selectedRole.totalPermissions || 48}</span>
                          <span className="role-summary-mini-lbl">Permissions</span>
                        </div>
                        <div className="role-summary-mini-card green">
                          <Users size={13} />
                          <span className="role-summary-mini-val">{selectedRole.usersAssigned || 8}</span>
                          <span className="role-summary-mini-lbl">Users</span>
                        </div>
                        <div className="role-summary-mini-card orange">
                          <FileText size={13} />
                          <span className="role-summary-mini-val">{selectedRole.conditionsCount ?? 2}</span>
                          <span className="role-summary-mini-lbl">Conditions</span>
                        </div>
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="role-details-section">
                      <div className="role-section-heading">
                        <Clock size={12} color="#2563eb" />
                        <span>Recent Activity</span>
                      </div>
                      <div className="role-timeline-list">
                        <div className="role-timeline-item">
                          <span className="role-timeline-dot blue"></span>
                          <div className="role-timeline-content">
                            <span className="role-timeline-title">Updated permissions</span>
                            <span className="role-timeline-time">15 Sep 2026, 09:45 AM by Admin</span>
                          </div>
                        </div>
                        <div className="role-timeline-item">
                          <span className="role-timeline-dot green"></span>
                          <div className="role-timeline-content">
                            <span className="role-timeline-title">User assigned</span>
                            <span className="role-timeline-time">-</span>
                          </div>
                        </div>
                        <div className="role-timeline-item">
                          <span className="role-timeline-dot orange"></span>
                          <div className="role-timeline-content">
                            <span className="role-timeline-title">Role details updated</span>
                            <span className="role-timeline-time">05 Sep 2026, 11:10 AM by Admin</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="role-action-btn-grid">
                      <button
                        type="button"
                        className="role-action-grid-btn primary"
                        onClick={() => showToast(`Edit Role: ${selectedRole.name}`)}
                      >
                        <Edit size={12} />
                        <span>Edit Role</span>
                      </button>
                      <button
                        type="button"
                        className="role-action-grid-btn secondary"
                        onClick={() => showToast(`Role "${selectedRole.name}" cloned`)}
                      >
                        <Copy size={12} />
                        <span>Clone Role</span>
                      </button>
                      <button
                        type="button"
                        className="role-action-grid-btn danger"
                        onClick={() => showToast(`Deactivate role ${selectedRole.name}`)}
                      >
                        <Ban size={12} />
                        <span>Deactivate Role</span>
                      </button>
                      <button
                        type="button"
                        className="role-action-grid-btn outline"
                        onClick={() => showToast(`More actions for ${selectedRole.name}`)}
                      >
                        <MoreVertical size={12} />
                        <span>More Actions</span>
                        <ChevronDown size={10} />
                      </button>
                    </div>
                  </>
                )}

                {detailsSubTab === 'Permissions' && (
                  <div style={{ padding: '6px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>Granted Permissions (48)</div>
                      <div style={{ lineHeight: 1.6 }}>
                        • Trading Terminal Execution<br />
                        • Order Book View &amp; Manage<br />
                        • Settlement Approval Rights<br />
                        • Group Holding Analytics<br />
                        • Escrow Fund Transfers<br />
                        • Share Allocation Approvals
                      </div>
                    </div>
                  </div>
                )}

                {detailsSubTab === 'Users' && (
                  <div style={{ padding: '6px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Assigned Users ({selectedRole.usersAssigned})</div>
                    {[].map((u, i) => (
                      <div key={i} style={{ padding: '6px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <UserCheck size={12} color="#16a34a" />
                        <span>{u}</span>
                      </div>
                    ))}
                  </div>
                )}

                {detailsSubTab === 'Activity Logs' && (
                  <div style={{ padding: '6px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Permission Set Modified</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>15 Sep 2026, 09:45 AM - Admin User</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #16a34a', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Added 2 New Users to Role</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>-</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #ea580c', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Role Description Updated</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>05 Sep 2026, 11:10 AM - Admin User</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Row 5: Bottom 3 Analytics Cards */}
        <div className="role-row5-grid">
          {/* Card 1: Roles by Type */}
          <div className="role-card">
            <div className="role-card-header">
              <div className="role-card-title">
                <PieChart size={14} color="#2563eb" />
                <span>Roles by Type</span>
              </div>
            </div>

            <div className="role-donut-wrap">
              <div className="role-donut-svg-wrap">
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  {roles.length === 0 ? (
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="15" />
                  ) : (
                    <>
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="15" strokeDasharray="109 239" strokeDashoffset="0" />
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="15" strokeDasharray="90 239" strokeDashoffset="-109" />
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="15" strokeDasharray="40 239" strokeDashoffset="-199" />
                    </>
                  )}
                </svg>
                <div className="role-donut-center">
                  <span className="role-donut-center-val">{roles.length}</span>
                  <span className="role-donut-center-lbl">Total Roles</span>
                </div>
              </div>

              <div className="role-donut-legend">
                {(() => {
                  const total = roles.length;
                  return [
                    { name: 'System Role', type: 'System', color: '#2563eb' },
                    { name: 'Custom Role', type: 'Custom', color: '#10b981' },
                    { name: 'Predefined Role', type: 'Predefined', color: '#f97316' },
                  ].map((item) => {
                    const cnt = roles.filter(r => r.type === item.type).length;
                    const pct = total > 0 ? ((cnt / total) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={item.name} className="role-donut-legend-row">
                        <div className="role-donut-legend-left">
                          <span className="role-donut-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span className="role-donut-legend-name">{item.name}</span>
                        </div>
                        <span className="role-donut-legend-val">{pct}% ({cnt})</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* Card 2: Roles by Access Level */}
          <div className="role-card">
            <div className="role-card-header">
              <div className="role-card-title">
                <BarChart2 size={14} color="#2563eb" />
                <span>Roles by Access Level</span>
              </div>
            </div>

            <div className="role-bars-wrap">
              {(() => {
                const total = roles.length;
                return [
                  { label: 'Full Access', cls: 'full-access' },
                  { label: 'High', cls: 'high' },
                  { label: 'Medium', cls: 'medium' },
                  { label: 'Low', cls: 'low' },
                ].map((lvl) => {
                  const cnt = roles.filter(r => r.accessLevel === lvl.label).length;
                  const pct = total > 0 ? ((cnt / total) * 100).toFixed(1) : '0.0';
                  return (
                    <div key={lvl.label} className="role-bar-row">
                      <span className="role-bar-lbl">{lvl.label}</span>
                      <div className="role-bar-track">
                        <div className={`role-bar-fill ${lvl.cls}`} style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="role-bar-val">{cnt} ({pct}%)</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Card 3: Role Creation Trend */}
          <div className="role-card">
            <div className="role-card-header">
              <div className="role-card-title">
                <TrendingUp size={14} color="#2563eb" />
                <span>Role Creation Trend</span>
              </div>
            </div>

            <div className="role-trend-svg-wrap">
              <svg viewBox="0 0 320 110" width="100%" height="100%">
                <defs>
                  <linearGradient id="roleTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Y-axis label */}
                <text x="8" y="45" fill="#64748b" fontSize="6.5" transform="rotate(-90, 8, 45)" textAnchor="middle">No. of Roles</text>

                {/* Grid Lines */}
                {[
                  { val: 10, y: 12 },
                  { val: 8, y: 28 },
                  { val: 6, y: 44 },
                  { val: 4, y: 60 },
                  { val: 2, y: 76 },
                  { val: 0, y: 92 }
                ].map((g, idx) => (
                  <g key={idx}>
                    <text x="22" y={g.y + 3} fill="#94a3b8" fontSize="6.5" textAnchor="end">{g.val}</text>
                    <line x1="26" y1={g.y} x2="315" y2={g.y} stroke="#f1f5f9" strokeWidth="1" />
                  </g>
                ))}

                {/* Points: Apr(2)=76, May(3)=68, Jun(4)=60, Jul(6)=44, Aug(6)=44, Sep(8)=28 */}
                {/* x coords: 45, 98, 151, 204, 257, 305 */}
                <polygon
                  fill="url(#roleTrendGrad)"
                  points="45,76 98,68 151,60 204,44 257,44 305,28 305,92 45,92"
                />
                <polyline
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2"
                  points="45,76 98,68 151,60 204,44 257,44 305,28"
                />

                {[
                  { m: 'Apr 2026', x: 45, y: 76 },
                  { m: 'May 2026', x: 98, y: 68 },
                  { m: 'Jun 2026', x: 151, y: 60 },
                  { m: 'Jul 2026', x: 204, y: 44 },
                  { m: 'Aug 2026', x: 257, y: 44 },
                  { m: 'Sep 2026', x: 305, y: 28 }
                ].map((pt, idx) => (
                  <g key={idx}>
                    <circle cx={pt.x} cy={pt.y} r="3" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
                    <text x={pt.x} y="102" fill="#64748b" fontSize="6" textAnchor="middle">{pt.m}</text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Create Role Modal */}
        {isCreateModalOpen && (
          <div className="role-modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
            <div className="role-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="role-modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <ShieldCheck size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Create New Role</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Define a new system or custom role and its access level</p>
                  </div>
                </div>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateRoleSubmit}>
                <div className="role-modal-body">
                  <div className="role-form-group full-width">
                    <label>Role Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Risk Manager, Trade Auditor"
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="role-form-group">
                    <label>Role Type *</label>
                    <select
                      value={newRoleType}
                      onChange={(e) => setNewRoleType(e.target.value as 'System' | 'Custom')}
                    >
                      <option value="Custom">Custom Role</option>
                      <option value="System">System Role</option>
                    </select>
                  </div>

                  <div className="role-form-group">
                    <label>Access Level *</label>
                    <select
                      value={newRoleLevel}
                      onChange={(e) => setNewRoleLevel(e.target.value as 'Full Access' | 'High' | 'Medium' | 'Low')}
                    >
                      <option value="Full Access">Full Access</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div className="role-form-group full-width">
                    <label>Description</label>
                    <textarea
                      rows={3}
                      placeholder="Brief description of the role's responsibilities..."
                      value={newRoleDesc}
                      onChange={(e) => setNewRoleDesc(e.target.value)}
                    />
                  </div>
                </div>

                <div className="role-modal-footer">
                  <button
                    type="button"
                    className="role-btn-cancel"
                    onClick={() => setIsCreateModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="role-btn-submit"
                  >
                    Create Role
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
