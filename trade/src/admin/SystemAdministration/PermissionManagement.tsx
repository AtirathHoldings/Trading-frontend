import React, { useState, useEffect, useRef } from 'react';
import { adminSystemApi } from '../adminApi';
import {
  Key,
  Users,
  UserCheck,
  ShieldAlert,
  Plus,
  Search,
  Filter,
  MoreVertical,
  X,
  FileText,
  Clock,
  Edit,
  Copy,
  Ban,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PieChart,
  BarChart2,
  TrendingUp,
  Shield,
  Sliders,
  Layers,
  Folder
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/PermissionManagement.css';

interface PermissionRecord {
  id: number;
  name: string;
  code: string;
  module: string;
  type: 'Read' | 'Create' | 'Update' | 'Delete' | 'Approve' | 'Manage';
  description: string;
  assignedRoles: number;
  status: 'Active' | 'Inactive';
  createdOn: string;
  createdTime?: string;
  createdBy?: string;
  lastUpdated?: string;
  updatedBy?: string;
  rolesCount?: number;
  usersCount?: number;
  conditionsCount?: number;
  parentPermission?: string;
  dependencies?: string;
}


export const PermissionManagement: React.FC = () => {
  const [permissions, setPermissions] = useState<PermissionRecord[]>([]);

  const mapPermission = (p: any): PermissionRecord => ({
    id: p.number || Number(p.id) || 1,
    name: p.permissionName || p.name || '',
    code: p.code || `PER-${String(p.number || p.id || 1).padStart(3, '0')}`,
    module: p.module || 'System Settings',
    type: (p.permissionType || p.type || 'Read') as any,
    description: p.description || '',
    assignedRoles: p.assignedRoles ?? 1,
    status: (p.status || 'Active') as any,
    createdOn: p.createdOn || '03 Jan 2026',
    createdTime: p.createdTime || '03 Jan 2026, 10:00 AM',
    createdBy: p.createdBy || 'System',
    lastUpdated: p.lastUpdated || '01 Sep 2026, 09:15 AM',
    updatedBy: p.updatedBy || 'Admin User',
    rolesCount: p.rolesCount ?? p.assignedRoles ?? 1,
    usersCount: p.usersCount ?? 3,
    conditionsCount: p.conditionsCount ?? 1,
    parentPermission: p.parentPermission || '-',
    dependencies: p.dependencies || '-'
  });

  const [selectedPermission, setSelectedPermission] = useState<PermissionRecord | null>(null);

  useEffect(() => {
    adminSystemApi.getPermissions().then((data: any) => {
      const items = data?.permissions;
      if (items && Array.isArray(items)) {
        const mapped = items.map(mapPermission);
        setPermissions(mapped);
        if (mapped.length > 0 && !selectedPermission) {
          setSelectedPermission(mapped[0]);
        }
      }
    }).catch(err => console.error('Failed to fetch permissions:', err));
  }, []);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All Permissions');
  const [detailsSubTab, setDetailsSubTab] = useState<'Details' | 'Assigned Roles' | 'Assigned Users' | 'Activity Log'>('Details');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [moduleFilter, setModuleFilter] = useState<string>('All Modules');
  const [typeFilter, setTypeFilter] = useState<string>('All Permission Types');
  const [roleFilter, setRoleFilter] = useState<string>('All Roles');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [scopeFilter, setScopeFilter] = useState<string>('All Scope');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Assign Permission Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [newPermName, setNewPermName] = useState<string>('');
  const [newPermModule, setNewPermModule] = useState<string>('Trade Management');
  const [newPermType, setNewPermType] = useState<PermissionRecord['type']>('Read');
  const [newPermDesc, setNewPermDesc] = useState<string>('');
  const [newPermRoles, setNewPermRoles] = useState<string>('Operations Manager');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRowClick = (perm: PermissionRecord) => {
    setSelectedPermission(perm);
    setIsDetailsOpen(true);
  };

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

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setModuleFilter('All Modules');
    setTypeFilter('All Permission Types');
    setRoleFilter('All Roles');
    setStatusFilter('All Status');
    setScopeFilter('All Scope');
    setActiveTab('All Permissions');
    showToast('Filters reset successfully');
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermName.trim()) {
      showToast('Please enter Permission Name');
      return;
    }
    const newPerm: PermissionRecord = {
      id: permissions.length + 1,
      name: newPermName,
      code: `PER-0${permissions.length + 1}`,
      module: newPermModule,
      type: newPermType,
      description: newPermDesc || 'User assigned permission capability',
      assignedRoles: 1,
      status: 'Active',
      createdOn: '29 Oct 2026',
      createdTime: '29 Oct 2026, 03:00 PM',
      createdBy: 'Admin User',
      lastUpdated: '29 Oct 2026, 03:00 PM',
      updatedBy: 'Admin User',
      rolesCount: 1,
      usersCount: 5,
      conditionsCount: 1,
      parentPermission: '-',
      dependencies: '-'
    };

    setPermissions([newPerm, ...permissions]);
    setSelectedPermission(newPerm);
    setIsDetailsOpen(true);
    setIsAssignModalOpen(false);
    setNewPermName('');
    setNewPermDesc('');
    showToast(`Permission "${newPerm.name}" assigned successfully`);
  };

  // Filter Logic
  const filteredPermissions = permissions.filter(perm => {
    if (activeTab === 'Module Permissions' && perm.module !== 'Trade Management') return false;
    if (activeTab === 'Role Permissions' && perm.assignedRoles < 3) return false;
    if (activeTab === 'User Permissions' && (perm.usersCount || 0) < 5) return false;
    if (activeTab === 'Custom Permissions' && perm.id < 5) return false;

    if (moduleFilter !== 'All Modules' && perm.module !== moduleFilter) return false;
    if (typeFilter !== 'All Permission Types' && perm.type !== typeFilter) return false;
    if (statusFilter !== 'All Status' && perm.status !== statusFilter) return false;

    if (searchQuery.trim()) {
      const q = (searchQuery || '').toLowerCase();
      const matchName = (perm.name || (perm as any).permissionName || '')?.toLowerCase().includes(q);
      const matchModule = (perm.module || '')?.toLowerCase().includes(q);
      const matchDesc = (perm.description || '')?.toLowerCase().includes(q);
      const matchCode = (perm.code || '')?.toLowerCase().includes(q);
      if (!matchName && !matchModule && !matchDesc && !matchCode) return false;
    }

    return true;
  });

  return (
    <div className="perm-page-container">
      <Header
        placeholder="Search companies, subsidiaries, trades, transactions, investors..."
        userSubtitle="System Administration"
      />

      <div className="perm-page-content">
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
            <Key size={14} color="#38bdf8" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="perm-header-section">
          <div className="perm-title-area">
            <h1 className="perm-page-title">Permission Management</h1>
            <p className="perm-page-subtitle">
              Define, manage and control permissions for roles and users across all modules.
            </p>
          </div>

          <div className="perm-header-actions">
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="perm-company-select"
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
                      const allCompanies = ['All Companies', 'Atirath Holdings', 'Atirath Capital', 'Atirath Securities'];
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
                            showToast(`Company changed to ${c}`);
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
              className="perm-assign-btn"
              onClick={() => setIsAssignModalOpen(true)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
              </svg>
              <span>Assign Permissions</span>
            </button>
          </div>
        </div>

        {/* Row 1: 4 KPI Cards */}
        <div className="perm-kpi-grid">
          {/* Card 1: Total Permissions */}
          <div className="perm-kpi-card orange-1">
            <div className="perm-kpi-icon-wrap">
              <Key size={18} strokeWidth={2.2} />
            </div>
            <div className="perm-kpi-info">
              <span className="perm-kpi-title">Total Permissions</span>
              <span className="perm-kpi-value">{permissions.length}</span>
            </div>
          </div>

          {/* Card 2: Role Permissions */}
          <div className="perm-kpi-card green-1">
            <div className="perm-kpi-icon-wrap">
              <Users size={18} strokeWidth={2.2} />
            </div>
            <div className="perm-kpi-info">
              <span className="perm-kpi-title">Role Permissions</span>
              <span className="perm-kpi-value">{permissions.filter(p => ((p as any).scope || '').toLowerCase() !== 'user').length}</span>
            </div>
          </div>

          {/* Card 3: User Specific Permissions */}
          <div className="perm-kpi-card red-1">
            <div className="perm-kpi-icon-wrap">
              <UserCheck size={18} strokeWidth={2.2} />
            </div>
            <div className="perm-kpi-info">
              <span className="perm-kpi-title">User Specific Permissions</span>
              <span className="perm-kpi-value">{permissions.filter(p => ((p as any).scope || '').toLowerCase() === 'user').length}</span>
            </div>
          </div>

          {/* Card 4: Critical Permissions */}
          <div className="perm-kpi-card purple-1">
            <div className="perm-kpi-icon-wrap">
              <ShieldAlert size={18} strokeWidth={2.2} />
            </div>
            <div className="perm-kpi-info">
              <span className="perm-kpi-title">Critical Permissions</span>
              <span className="perm-kpi-value">{permissions.filter(p => p.type === 'Manage' || p.type === 'Approve').length}</span>
            </div>
          </div>
        </div>

        {/* Row 2: Filter Tabs */}
        <div className="perm-tabs-bar">
          {[
            { label: 'All Permissions', icon: Layers },
            { label: 'Module Permissions', icon: Folder },
            { label: 'Role Permissions', icon: Users },
            { label: 'User Permissions', icon: UserCheck },
            { label: 'Custom Permissions', icon: Sliders }
          ].map((tab, idx) => {
            const Icon = tab.icon;
            return (
              <button
                key={idx}
                type="button"
                className={`perm-tab-btn ${activeTab === tab.label ? 'active' : ''}`}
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
        <div className="perm-search-filter-card">
          <div className="perm-search-input-wrap">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by permission name, module..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="perm-filter-select"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          >
            <option value="All Modules">All Modules</option>
            <option value="Trade Management">Trade Management</option>
            <option value="Settlement">Settlement</option>
            <option value="Approval Workflow">Approval Workflow</option>
            <option value="User Management">User Management</option>
            <option value="Role Management">Role Management</option>
            <option value="System Settings">System Settings</option>
          </select>

          <select
            className="perm-filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All Permission Types">All Permission Types</option>
            <option value="Read">Read</option>
            <option value="Create">Create</option>
            <option value="Update">Update</option>
            <option value="Delete">Delete</option>
            <option value="Approve">Approve</option>
            <option value="Manage">Manage</option>
          </select>

          <select
            className="perm-filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All Roles">All Roles</option>
            <option value="System Administrator">System Administrator</option>
            <option value="Company Admin">Company Admin</option>
            <option value="Operations Manager">Operations Manager</option>
            <option value="Trade Analyst">Trade Analyst</option>
          </select>

          <select
            className="perm-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            className="perm-filter-select"
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
          >
            <option value="All Scope">All Scope</option>
            <option value="Global">Global</option>
            <option value="Company-Specific">Company-Specific</option>
          </select>


        </div>

        {/* Row 4: Main Layout (Table on left, Details Card on right) */}
        <div className={`perm-main-grid ${isDetailsOpen ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="perm-table-card">
            <div className="perm-table-wrap">
              <table className="perm-table">
                <thead>
                  <tr>
                    <th className="perm-col-name">Permission Name</th>
                    <th className="perm-col-module">Module</th>
                    <th className="perm-col-type">Permission Type</th>
                    <th className="perm-col-desc">Description</th>
                    <th className="perm-col-roles">Assigned Roles</th>
                    <th className="perm-col-status">Status</th>
                    <th className="perm-col-created">Created On</th>
                    <th className="perm-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPermissions.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No permissions found
                      </td>
                    </tr>
                  ) : (
                    filteredPermissions.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((p) => {
                      const isSelected = selectedPermission?.id === p.id && isDetailsOpen;
                      const typeClass = (p.type || 'Read').toLowerCase();
                      return (
                        <tr
                          key={p.id}
                          className={isSelected ? 'selected' : ''}
                          onClick={() => handleRowClick(p)}
                        >
                          <td className="perm-col-name" title={p.name}>{p.name}</td>
                          <td className="perm-col-module" title={p.module}>{p.module}</td>
                          <td className="perm-col-type">
                            <span className={`perm-type-pill ${typeClass}`}>
                              {p.type}
                            </span>
                          </td>
                          <td className="perm-col-desc" title={p.description}>{p.description}</td>
                          <td className="perm-col-roles">{p.assignedRoles}</td>
                          <td className="perm-col-status">
                            <span className={`perm-status-pill ${(p.status || 'Active').toLowerCase()}`}>
                              <span className={`perm-status-dot ${(p.status || 'Active').toLowerCase()}`}></span>
                              {p.status}
                            </span>
                          </td>
                          <td className="perm-col-created">{p.createdOn}</td>
                          <td className="perm-col-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="perm-action-btn"
                              onClick={() => showToast(`Actions for ${p.name}`)}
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
            {(() => {
              const totalItems = filteredPermissions.length;
              const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
              const safePage = Math.min(currentPage, totalPages);
              const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
              const endIdx = Math.min(safePage * pageSize, totalItems);
              const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
              return (
                <div className="perm-pagination-bar">
                  <span>Showing {startIdx} to {endIdx} of {totalItems} permissions</span>

                  <div className="perm-pagination-controls">
                    <button
                      type="button"
                      className="perm-page-num-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    >
                      <ChevronLeft size={12} />
                    </button>
                    {pageNumbers.map(p => (
                      <button
                        key={p}
                        type="button"
                        className={`perm-page-num-btn ${safePage === p ? 'active' : ''}`}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="perm-page-num-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                    >
                      <ChevronRight size={12} />
                    </button>

                    <select
                      className="perm-page-size-select"
                      value={pageSize}
                      onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    >
                      <option value={10}>10 / page</option>
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                    </select>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Side Card: Permission Details */}
          {isDetailsOpen && selectedPermission && (
            <div className="perm-details-card">
              <div className="perm-details-header">
                <span className="perm-details-title">Permission Details</span>
                <button
                  type="button"
                  className="perm-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details Panel"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Profile Summary */}
              <div className="perm-profile-summary">
                <div className="perm-profile-avatar">
                  <Key size={16} />
                </div>
                <div className="perm-profile-name-info">
                  <span className="name">{selectedPermission.name}</span>
                  <span className="code">Permission ID: {selectedPermission.code}</span>
                  <span className="desc">{selectedPermission.type} Permission</span>
                </div>
                <div className="perm-profile-status-wrap">
                  <span className={`perm-status-pill ${(selectedPermission.status || 'Active').toLowerCase()}`}>
                    {selectedPermission.status}
                  </span>
                </div>
              </div>

              {/* Subtabs */}
              <div className="perm-details-subtabs">
                {(['Details', 'Assigned Roles', 'Assigned Users', 'Activity Log'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`perm-subtab-btn ${detailsSubTab === tab ? 'active' : ''}`}
                    onClick={() => setDetailsSubTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Details Content Body */}
              <div className="perm-details-scroll-body">
                {detailsSubTab === 'Details' && (
                  <>
                    {/* Basic Information */}
                    <div className="perm-details-section">
                      <div className="perm-section-heading">
                        <FileText size={12} color="#2563eb" />
                        <span>Basic Information</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Permission Name</span>
                        <span className="perm-info-val">{selectedPermission.name}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Permission ID</span>
                        <span className="perm-info-val">{selectedPermission.code}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Module</span>
                        <span className="perm-info-val">{selectedPermission.module}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Permission Type</span>
                        <span className={`perm-type-pill ${(selectedPermission.type || 'Read').toLowerCase()}`}>
                          {selectedPermission.type}
                        </span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Description</span>
                        <span className="perm-info-val" title={selectedPermission.description}>
                          {selectedPermission.description}
                        </span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Status</span>
                        <span className={`perm-status-pill ${(selectedPermission.status || 'Active').toLowerCase()}`}>
                          <span className={`perm-status-dot ${(selectedPermission.status || 'Active').toLowerCase()}`}></span>
                          {selectedPermission.status}
                        </span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Created On</span>
                        <span className="perm-info-val">{selectedPermission.createdTime || `${selectedPermission.createdOn}, 10:00 AM`}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Created By</span>
                        <span className="perm-info-val">{selectedPermission.createdBy || 'Admin User'}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Last Updated</span>
                        <span className="perm-info-val">{selectedPermission.lastUpdated || '15 Sep 2026, 09:30 AM'}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Updated By</span>
                        <span className="perm-info-val">{selectedPermission.updatedBy || '-'}</span>
                      </div>
                    </div>

                    {/* Assignment Summary (3 mini cards) */}
                    <div className="perm-details-section">
                      <div className="perm-section-heading">
                        <Shield size={12} color="#2563eb" />
                        <span>Assignment Summary</span>
                      </div>
                      <div className="perm-access-summary-grid">
                        <div className="perm-summary-mini-card purple">
                          <Key size={13} />
                          <span className="perm-summary-mini-val">{selectedPermission.rolesCount || 5}</span>
                          <span className="perm-summary-mini-lbl">Roles</span>
                        </div>
                        <div className="perm-summary-mini-card green">
                          <Users size={13} />
                          <span className="perm-summary-mini-val">{selectedPermission.usersCount || 28}</span>
                          <span className="perm-summary-mini-lbl">Users</span>
                        </div>
                        <div className="perm-summary-mini-card orange">
                          <FileText size={13} />
                          <span className="perm-summary-mini-val">{selectedPermission.conditionsCount || 3}</span>
                          <span className="perm-summary-mini-lbl">Conditions</span>
                        </div>
                      </div>
                    </div>

                    {/* Related Information */}
                    <div className="perm-details-section">
                      <div className="perm-section-heading">
                        <Sliders size={12} color="#2563eb" />
                        <span>Related Information</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Module</span>
                        <span className="perm-info-val">{selectedPermission.module}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Parent Permission</span>
                        <span className="perm-info-val">{selectedPermission.parentPermission || '-'}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Dependencies</span>
                        <span className="perm-info-val">{selectedPermission.dependencies || '-'}</span>
                      </div>
                      <div className="perm-info-row">
                        <span className="perm-info-label">Permission Code</span>
                        <span className="perm-info-val" style={{ fontFamily: 'monospace', color: '#2563eb' }}>
                          TRADE_VIEW
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="perm-action-btn-grid">
                      <button
                        type="button"
                        className="perm-action-grid-btn primary"
                        onClick={() => {
                          setNewPermName(selectedPermission.name || '');
                          setNewPermModule(selectedPermission.module || 'Trade Management');
                          setNewPermType(selectedPermission.type || 'Read');
                          setNewPermDesc(selectedPermission.description || '');
                          setIsAssignModalOpen(true);
                        }}
                      >
                        <Edit size={12} />
                        <span>Edit Permission</span>
                      </button>
                      <button
                        type="button"
                        className="perm-action-grid-btn secondary"
                        onClick={() => {
                          const cloned = {
                            ...selectedPermission,
                            id: Date.now(),
                            name: `${selectedPermission.name}_COPY`,
                          };
                          setPermissions((prev) => [cloned, ...prev]);
                          setSelectedPermission(cloned);
                          showToast(`Permission "${selectedPermission.name}" cloned`);
                        }}
                      >
                        <Copy size={12} />
                        <span>Clone Permission</span>
                      </button>
                      <button
                        type="button"
                        className="perm-action-grid-btn danger"
                        onClick={() => {
                          const nextStatus = selectedPermission.status === 'Active' ? 'Inactive' : 'Active';
                          setPermissions((prev) =>
                            prev.map((p) => (p.id === selectedPermission.id ? { ...p, status: nextStatus } : p))
                          );
                          setSelectedPermission({ ...selectedPermission, status: nextStatus });
                          showToast(`Permission "${selectedPermission.name}" marked ${nextStatus}`);
                        }}
                      >
                        <Ban size={12} />
                        <span>{selectedPermission.status === 'Active' ? 'Deactivate Permission' : 'Activate Permission'}</span>
                      </button>
                      <button
                        type="button"
                        className="perm-action-grid-btn outline"
                        onClick={() => {
                          navigator.clipboard?.writeText(selectedPermission.name || '');
                          showToast(`Copied "${selectedPermission.name}" to clipboard`);
                        }}
                      >
                        <MoreVertical size={12} />
                        <span>Copy Code</span>
                        <ChevronDown size={10} />
                      </button>
                    </div>
                  </>
                )}

                {detailsSubTab === 'Assigned Roles' && (
                  <div style={{ padding: '6px 0', fontSize: '9.5px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Assigned Roles (5)</div>
                    {['System Administrator', 'Operations Manager', 'Trade Analyst', 'Compliance Officer', 'Settlement Executive'].map((r, i) => (
                      <div key={i} style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Shield size={12} color="#2563eb" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                )}

                {detailsSubTab === 'Assigned Users' && (
                  <div style={{ padding: '6px 0', fontSize: '9.5px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Directly Assigned Users (28)</div>
                    {[].map((u, i) => (
                      <div key={i} style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <UserCheck size={12} color="#16a34a" />
                        <span>{u}</span>
                      </div>
                    ))}
                  </div>
                )}

                {detailsSubTab === 'Activity Log' && (
                  <div style={{ padding: '6px 0', fontSize: '9px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Permission Created</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>01 Jan 2026, 10:00 AM by Admin User</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #16a34a', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Role Bindings Updated</div>
                      <div style={{ fontSize: '8px', color: '#94a3b8' }}>-</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Row 5: Bottom 3 Analytics Cards */}
        <div className="perm-row5-grid">
          {/* Card 1: Permissions by Module */}
          <div className="perm-card">
            <div className="perm-card-header">
              <div className="perm-card-title">
                <PieChart size={14} color="#2563eb" />
                <span>Permissions by Module</span>
              </div>
            </div>

            <div className="perm-donut-wrap">
              <div className="perm-donut-svg-wrap">
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  {/* Circumference = 2 * PI * 38 ~ 238.7 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="15" strokeDasharray="50 239" strokeDashoffset="0" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="15" strokeDasharray="40 239" strokeDashoffset="-50" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="15" strokeDasharray="40 239" strokeDashoffset="-90" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="15" strokeDasharray="30 239" strokeDashoffset="-130" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="15" strokeDasharray="30 239" strokeDashoffset="-160" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#64748b" strokeWidth="15" strokeDasharray="49 239" strokeDashoffset="-190" />
                </svg>
                <div className="perm-donut-center">
                  <span className="perm-donut-center-val">{permissions.length}</span>
                  <span className="perm-donut-center-lbl">Total Permissions</span>
                </div>
              </div>

              <div className="perm-donut-legend">
                {(() => {
                  const total = permissions.length;
                  const mods = Array.from(new Set(permissions.map(p => p.module).filter(Boolean)));
                  const palette = ['#ef4444', '#2563eb', '#f97316', '#06b6d4', '#a855f7', '#64748b'];
                  return mods.slice(0, 6).map((mod, idx) => {
                    const cnt = permissions.filter(p => p.module === mod).length;
                    const pct = total > 0 ? ((cnt / total) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={mod} className="perm-donut-legend-row">
                        <div className="perm-donut-legend-left">
                          <span className="perm-donut-legend-dot" style={{ backgroundColor: palette[idx % palette.length] }}></span>
                          <span className="perm-donut-legend-name">{mod}</span>
                        </div>
                        <span className="perm-donut-legend-val">{cnt} ({pct}%)</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* Card 2: Permissions by Type */}
          <div className="perm-card">
            <div className="perm-card-header">
              <div className="perm-card-title">
                <BarChart2 size={14} color="#2563eb" />
                <span>Permissions by Type</span>
              </div>
            </div>

            <div className="perm-bars-wrap">
              {(() => {
                const total = permissions.length;
                return [
                  { label: 'Read', cls: 'read' },
                  { label: 'Create', cls: 'create' },
                  { label: 'Update', cls: 'update' },
                  { label: 'Delete', cls: 'delete' },
                  { label: 'Manage', cls: 'manage' },
                ].map((t) => {
                  const cnt = permissions.filter(p => p.type === t.label).length;
                  const pct = total > 0 ? ((cnt / total) * 100).toFixed(1) : '0.0';
                  return (
                    <div key={t.label} className="perm-bar-row">
                      <span className="perm-bar-lbl">{t.label}</span>
                      <div className="perm-bar-track">
                        <div className={`perm-bar-fill ${t.cls}`} style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="perm-bar-val">{cnt} ({pct}%)</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Card 3: Permission Assignment Trend */}
          <div className="perm-card">
            <div className="perm-card-header">
              <div className="perm-card-title">
                <TrendingUp size={14} color="#2563eb" />
                <span>Permission Assignment Trend</span>
              </div>
            </div>

            <div className="perm-trend-svg-wrap">
              <svg viewBox="0 0 320 110" width="100%" height="100%">
                <defs>
                  <linearGradient id="permTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                <text x="8" y="45" fill="#64748b" fontSize="6.5" transform="rotate(-90, 8, 45)" textAnchor="middle">No. of Permissions</text>

                {/* Grid Lines */}
                {[
                  { val: 50, y: 12 },
                  { val: 40, y: 28 },
                  { val: 30, y: 44 },
                  { val: 20, y: 60 },
                  { val: 10, y: 76 },
                  { val: 0, y: 92 }
                ].map((g, idx) => (
                  <g key={idx}>
                    <text x="22" y={g.y + 3} fill="#94a3b8" fontSize="6.5" textAnchor="end">{g.val}</text>
                    <line x1="26" y1={g.y} x2="315" y2={g.y} stroke="#f1f5f9" strokeWidth="1" />
                  </g>
                ))}

                {/* Points: Apr(10)=76, May(18)=63, Jun(25)=52, Jul(33)=39, Aug(39)=30, Sep(48)=15 */}
                {/* x coords: 45, 98, 151, 204, 257, 305 */}
                <polygon
                  points="45,76 98,63 151,52 204,39 257,30 305,15 305,92 45,92"
                  fill="url(#permTrendGrad)"
                />
                <polyline
                  points="45,76 98,63 151,52 204,39 257,30 305,15"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2"
                />

                {[
                  { x: 45, y: 76 },
                  { x: 98, y: 63 },
                  { x: 151, y: 52 },
                  { x: 204, y: 39 },
                  { x: 257, y: 30 },
                  { x: 305, y: 15 }
                ].map((pt, idx) => (
                  <circle key={idx} cx={pt.x} cy={pt.y} r="2.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1" />
                ))}

                {/* X-axis Month Labels */}
                {[
                  { label: 'Apr 2026', x: 45 },
                  { label: 'May 2026', x: 98 },
                  { label: 'Jun 2026', x: 151 },
                  { label: 'Jul 2026', x: 204 },
                  { label: 'Aug 2026', x: 257 },
                  { label: 'Sep 2026', x: 305 }
                ].map((m, idx) => (
                  <text key={idx} x={m.x} y="103" fill="#64748b" fontSize="6.5" textAnchor="middle">{m.label}</text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Assign Permissions Modal */}
        {isAssignModalOpen && (
          <div className="perm-modal-overlay" onClick={() => setIsAssignModalOpen(false)}>
            <div className="perm-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="perm-modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <Key size={18} strokeWidth={2.5} />
                  </div>
                  <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Assign Permissions</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Grant module and action permissions to roles or users</p>
                </div>
              </div>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Assign module-level permissions to roles or users</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="perm-details-close-btn"
                  onClick={() => setIsAssignModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleAssignSubmit}>
                <div className="perm-modal-body">
                  <div className="perm-form-group full-width">
                    <label>Permission Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Export Reports, Bulk Upload"
                      value={newPermName}
                      onChange={(e) => setNewPermName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="perm-form-group">
                    <label>Module *</label>
                    <select
                      value={newPermModule}
                      onChange={(e) => setNewPermModule(e.target.value)}
                    >
                      <option value="Trade Management">Trade Management</option>
                      <option value="Settlement">Settlement</option>
                      <option value="Approval Workflow">Approval Workflow</option>
                      <option value="User Management">User Management</option>
                      <option value="Role Management">Role Management</option>
                      <option value="System Settings">System Settings</option>
                    </select>
                  </div>

                  <div className="perm-form-group">
                    <label>Permission Type *</label>
                    <select
                      value={newPermType}
                      onChange={(e) => setNewPermType(e.target.value as PermissionRecord['type'])}
                    >
                      <option value="Read">Read</option>
                      <option value="Create">Create</option>
                      <option value="Update">Update</option>
                      <option value="Delete">Delete</option>
                      <option value="Approve">Approve</option>
                      <option value="Manage">Manage</option>
                    </select>
                  </div>

                  <div className="perm-form-group">
                    <label>Assign To Role</label>
                    <select
                      value={newPermRoles}
                      onChange={(e) => setNewPermRoles(e.target.value)}
                    >
                      <option value="System Administrator">System Administrator</option>
                      <option value="Company Admin">Company Admin</option>
                      <option value="Operations Manager">Operations Manager</option>
                      <option value="Trade Analyst">Trade Analyst</option>
                      <option value="Settlement Executive">Settlement Executive</option>
                    </select>
                  </div>

                  <div className="perm-form-group full-width">
                    <label>Description</label>
                    <textarea
                      rows={3}
                      placeholder="Describe what actions this permission grants..."
                      value={newPermDesc}
                      onChange={(e) => setNewPermDesc(e.target.value)}
                    />
                  </div>
                </div>

                <div className="perm-modal-footer">
                  <button
                    type="button"
                    className="perm-btn-cancel"
                    onClick={() => setIsAssignModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="perm-btn-submit"
                  >
                    Assign Permission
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

export default PermissionManagement;
