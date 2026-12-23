import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserX, Clock, MinusCircle, CheckCircle, Search, Filter,
  Calendar, Plus, MoreVertical, X, FileText, ChevronDown,
  Edit3, Mail, ShieldAlert, ShieldCheck, RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/restrictedusers.css';

interface RestrictedUserItem {
  id: number;
  userId: string;
  name: string;
  initials: string;
  entity: string;
  role: string;
  restrictionType: 'Trading Restriction' | 'Corporate Action Restriction' | 'System Access Restriction' | 'Temporary Restriction' | 'Permanent Restriction';
  reason: string;
  restrictedOn: string;
  status: 'Active' | 'Under Review' | 'Reinstated';
  email: string;
  phone: string;
  restrictedBy: string;
  duration: string;
  notes: string;
  kycStatus: string;
  pepStatus: string;
  sanctionsCheck: string;
}


const RestrictedUsers: React.FC = () => {
  const navigate = useNavigate();

  // Control states
  const [selectedEntity, setSelectedEntity] = useState('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [isEntityMenuOpen, setIsEntityMenuOpen] = useState(false);
  const [entitySearch, setEntitySearch] = useState('');
  const entityMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (entityMenuRef.current && !entityMenuRef.current.contains(e.target as Node)) {
        setIsEntityMenuOpen(false);
        setEntitySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeTab, setActiveTab] = useState('All Users');
  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [newRestrictForm, setNewRestrictForm] = useState({
    name: '',
    entity: '',
    role: 'Shareholder',
    restrictionType: 'Temporary Restriction',
    reason: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [restrictionTypeFilter, setRestrictionTypeFilter] = useState('All Restriction Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedUserId, setSelectedUserId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [usersList, setUsersList] = useState<RestrictedUserItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getRestrictedUsers(activeTab, searchQuery, entityFilter, restrictionTypeFilter, statusFilter)
      .then((data: any) => {
        if (isMounted) {
          if (data?.users && data.users.length > 0) {
            const mapped = data.users.map((u: any, idx: number) => ({
              id: u.id || u.number || idx + 1,
              userId: u.userId || `USR-${1000 + idx}`,
              name: u.name || 'User',
              initials: (u.name || 'US').split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase(),
              email: u.email || `${(u.name || 'user').toLowerCase().replace(/\s+/g, '.')}@email.com`,
              phone: u.phone || '+91 98765 43210',
              role: u.role || 'Investor',
              entity: u.entity || 'Atirath Holdings',
              restrictionType: u.restrictionType || 'Trading Restriction',
              reason: u.reason || 'Compliance flag',
              restrictedOn: u.restrictedOn || '24 Sep 2026',
              duration: u.duration || '30 days',
              status: u.status || 'Active',
              restrictedBy: u.restrictedBy || 'Compliance Officer',
              notes: u.notes || 'Review in progress',
              kycStatus: u.kycStatus || 'Verified',
              pepStatus: u.pepStatus || 'No',
              sanctionsCheck: u.sanctionsCheck || 'Clear'
            }));
            setUsersList(mapped);
          } else {
            setUsersList([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, using mock data:', err);
        if (isMounted) setUsersList([]);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, entityFilter, restrictionTypeFilter, statusFilter]);

  // Filter logic
  const filteredData = usersList.filter(item => {
    if (activeTab === 'Temporary Restriction' && item.restrictionType !== 'Temporary Restriction' && item.duration !== '15 days' && item.duration !== '30 days') return false;
    if (activeTab === 'Permanent Restriction' && item.restrictionType !== 'Permanent Restriction') return false;
    if (activeTab === 'Reinstated Users' && item.status !== 'Reinstated') return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = (item.name || '').toLowerCase().includes(q);
      const matchId = (item.userId || '').toLowerCase().includes(q);
      const matchEmail = (item.email || '').toLowerCase().includes(q);
      const matchEntity = (item.entity || '').toLowerCase().includes(q);
      if (!matchName && !matchId && !matchEmail && !matchEntity) return false;
    }

    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (restrictionTypeFilter !== 'All Restriction Types' && item.restrictionType !== restrictionTypeFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    return true;
  });

  const selectedUser = usersList.find(u => u.id === selectedUserId) || usersList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setRestrictionTypeFilter('All Restriction Types');
    setStatusFilter('All Status');
    setActiveTab('All Users');
    setShowDatePicker(false);
  };

  const getRestrictionTypeClass = (type: string) => {
    switch (type) {
      case 'Trading Restriction':
        return 'badge-trading';
      case 'Corporate Action Restriction':
        return 'badge-corp';
      case 'System Access Restriction':
        return 'badge-system';
      case 'Temporary Restriction':
        return 'badge-temp';
      case 'Permanent Restriction':
        return 'badge-perm';
      default:
        return 'badge-trading';
    }
  };

  return (
    <div className="ru-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="ru-content">
        {/* Page Header Row */}
        <div className="ru-header-row">
          <div className="ru-title-area">
            <h1>Restricted Users</h1>
            <p>Manage users restricted from trading or corporate actions across all subsidiaries.</p>
          </div>

          <div className="ru-header-controls">
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="ru-select-btn"
                onClick={() => {
                  setIsEntityMenuOpen((o) => {
                    if (o) setEntitySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedEntity}</span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {isEntityMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={entitySearch}
                        onChange={(e) => setEntitySearch(e.target.value)}
                        placeholder="Search subsidiary..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {entitySearch && (
                        <button
                          type="button"
                          onClick={() => setEntitySearch('')}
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
                      const allOptions = ['All Subsidiaries', ...entityOptions];
                      const filtered = allOptions.filter((name) =>
                        name.toLowerCase().includes(entitySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching subsidiaries</div>
                        );
                      }
                      return filtered.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            setSelectedEntity(name);
                            setCurrentPage(1);
                            setIsEntityMenuOpen(false);
                            setEntitySearch('');
                          }}
                          style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedEntity === name ? '#eff6ff' : 'transparent', color: selectedEntity === name ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedEntity === name ? 600 : 500, cursor: 'pointer' }}
                        >
                          {name}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button
              className="ru-restrict-btn"
              onClick={() => setShowRestrictModal(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="18" y1="8" x2="23" y2="13" />
                <line x1="23" y1="8" x2="18" y2="13" />
              </svg>
              <span>Restrict User</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="ru-kpi-grid">
          {/* Card 1: Total Restricted Users */}
          <div className="ru-kpi-card">
            <div className="ru-kpi-icon-wrap red">
              <UserX size={18} strokeWidth={2.2} />
            </div>
            <div className="ru-kpi-details">
              <span className="ru-kpi-label">Total Restricted Users</span>
              <div className="ru-kpi-value">{usersList.length}</div>
              <div className="ru-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="ru-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Temporary Restrictions */}
          <div className="ru-kpi-card">
            <div className="ru-kpi-icon-wrap amber">
              <Clock size={18} strokeWidth={2.2} />
            </div>
            <div className="ru-kpi-details">
              <span className="ru-kpi-label">Temporary Restrictions</span>
              <div className="ru-kpi-value">{usersList.filter(u => u.restrictionType === 'Temporary Restriction' || u.duration.toLowerCase().includes('day') || u.duration.toLowerCase().includes('month')).length}</div>
              <div className="ru-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="ru-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Permanent Restrictions */}
          <div className="ru-kpi-card">
            <div className="ru-kpi-icon-wrap red">
              <MinusCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="ru-kpi-details">
              <span className="ru-kpi-label">Permanent Restrictions</span>
              <div className="ru-kpi-value">{usersList.filter(u => u.restrictionType === 'Permanent Restriction' || u.duration.toLowerCase().includes('permanent') || u.duration.toLowerCase().includes('indefinite')).length}</div>
              <div className="ru-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="ru-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Reinstated Users */}
          <div className="ru-kpi-card">
            <div className="ru-kpi-icon-wrap green">
              <CheckCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="ru-kpi-details">
              <span className="ru-kpi-label">Reinstated Users</span>
              <div className="ru-kpi-value">{usersList.filter(u => u.status === 'Reinstated').length}</div>
              <div className="ru-kpi-trend positive-green">
                <span>↑ +0%</span>
                <span className="ru-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="ru-tabs-box">
          <div className="ru-category-tabs">
            <button
              className={`ru-tab-btn ${activeTab === 'All Users' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Users')}
            >
              <FileText size={13} />
              <span>All Users</span>
            </button>

            <button
              className={`ru-tab-btn ${activeTab === 'Temporary Restriction' ? 'active' : ''}`}
              onClick={() => setActiveTab('Temporary Restriction')}
            >
              <Clock size={13} color="#d97706" />
              <span>Temporary Restriction ({usersList.filter(u => u.restrictionType === 'Temporary Restriction' || u.duration === '15 days' || u.duration === '30 days').length})</span>
            </button>

            <button
              className={`ru-tab-btn ${activeTab === 'Permanent Restriction' ? 'active' : ''}`}
              onClick={() => setActiveTab('Permanent Restriction')}
            >
              <ShieldAlert size={13} color="#dc2626" />
              <span>Permanent Restriction ({usersList.filter(u => u.restrictionType === 'Permanent Restriction').length})</span>
            </button>

            <button
              className={`ru-tab-btn ${activeTab === 'Reinstated Users' ? 'active' : ''}`}
              onClick={() => setActiveTab('Reinstated Users')}
            >
              <CheckCircle size={13} color="#16a34a" />
              <span>Reinstated Users ({usersList.filter(u => u.status === 'Reinstated').length})</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar */}
        <div className="ru-filters-box">
          <div className="ru-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by name, email, user ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ru-filter-controls-group">
            <select
              className="ru-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entities">All Entities</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Green Future Fund">Green Future Fund</option>
              <option value="Others">Others</option>
            </select>

            <select
              className="ru-filter-select"
              value={restrictionTypeFilter}
              onChange={(e) => setRestrictionTypeFilter(e.target.value)}
            >
              <option value="All Restriction Types">All Restriction Types</option>
              <option value="Trading Restriction">Trading Restriction</option>
              <option value="Corporate Action Restriction">Corporate Action Restriction</option>
              <option value="System Access Restriction">System Access Restriction</option>
              <option value="Temporary Restriction">Temporary Restriction</option>
              <option value="Permanent Restriction">Permanent Restriction</option>
            </select>

            <select
              className="ru-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Under Review">Under Review</option>
              <option value="Reinstated">Reinstated</option>
            </select>
          </div>
        </div>

        {/* Main Split: Left Column (Table) & Right Column (Details) */}
        <div className="ru-main-split">
          <div className="ru-left-column">
            {/* Box 3: Table Box */}
            <div className="ru-table-box">
              <div className="ru-table-scroll">
                <table className="ru-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Name</th>
                      <th>Entity</th>
                      <th>Role</th>
                      <th>Restriction Type</th>
                      <th>Reason</th>
                      <th>Restricted On</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No restricted users found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                        const isSelected = row.id === selectedUserId;

                        let statusClass = 'status-active';
                        if (row.status === 'Under Review') statusClass = 'status-review';
                        else if (row.status === 'Reinstated') statusClass = 'status-reinstated';

                        return (
                          <tr
                            key={row.id}
                            className={`ru-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedUserId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            <td
                              className="ru-id-cell clickable"
                              title="Click User ID to view details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUserId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              {row.userId}
                            </td>
                            <td className="ru-name-cell">{row.name}</td>
                            <td>{row.entity}</td>
                            <td>{row.role}</td>
                            <td>
                              <span className={`ru-badge ${getRestrictionTypeClass(row.restrictionType)}`}>
                                {row.restrictionType}
                              </span>
                            </td>
                            <td style={{ color: '#475569' }}>{row.reason}</td>
                            <td>{row.restrictedOn}</td>
                            <td>
                              <span className={`ru-badge ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>
                              <button
                                className="ru-action-eye-btn"
                                title="View Details"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedUserId(row.id);
                                  setShowRightPanel(true);
                                }}
                              >
                                <Eye size={15} />
                              </button>
                            </td>
                          </tr>
                        );
                      }))}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination Footer */}
              <div className="ru-pagination-footer">
                <span className="ru-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize + 1} to {Math.min(Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize, filteredData.length)} of {filteredData.length} users
                </span>
                <div className="ru-pagination-controls">
                  <div className="ru-page-numbers">
                    <button
                      className={`ru-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / pageSize)) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`ru-page-btn ${Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`ru-page-btn ${currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize)) ? 'disabled' : ''}`}
                      disabled={currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize))}
                      onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(filteredData.length / pageSize)), p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="ru-page-size-select"
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: User Details Card */}
          {showRightPanel && selectedUser && (
            <div className="ru-details-card">
              {/* Header */}
              <div className="ru-details-header">
                <h2>User Details</h2>
                <button
                  className="ru-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner */}
              <div className="ru-details-banner">
                <div className="ru-banner-avatar">
                  {selectedUser.initials}
                </div>
                <div className="ru-banner-meta">
                  <div className="ru-banner-top">
                    <div>
                      <div className="ru-banner-name">{selectedUser.name}</div>
                      <div className="ru-banner-role">{selectedUser.role} - {selectedUser.entity}</div>
                      <div className="ru-banner-ids">{selectedUser.userId} • Restricted On: {selectedUser.restrictedOn}</div>
                    </div>
                    <span className={`ru-badge ${selectedUser.status === 'Active' ? 'status-active' :
                      selectedUser.status === 'Under Review' ? 'status-review' : 'status-reinstated'
                      }`}>
                      {selectedUser.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="ru-details-tabs">
                {['Details', 'Restriction History', 'Related Transactions', 'Notes'].map(tab => (
                  <button
                    key={tab}
                    className={`ru-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  {/* Block 1: Basic Information */}
                  <div className="ru-section-block">
                    <div className="ru-section-title">
                      <FileText size={13} />
                      <span>Basic Information</span>
                    </div>
                    <div className="ru-info-table">
                      <div className="ru-info-row">
                        <span className="ru-info-label">Full Name</span>
                        <span className="ru-info-val">{selectedUser.name}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">User ID</span>
                        <span className="ru-info-val">{selectedUser.userId}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Entity</span>
                        <span className="ru-info-val">{selectedUser.entity}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Role</span>
                        <span className="ru-info-val">{selectedUser.role}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Email</span>
                        <span className="ru-info-val" style={{ color: '#2563eb' }}>{selectedUser.email}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Phone</span>
                        <span className="ru-info-val">{selectedUser.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Block 2: Restriction Information */}
                  <div className="ru-section-block">
                    <div className="ru-section-title">
                      <ShieldAlert size={13} color="#2563eb" />
                      <span>Restriction Information</span>
                    </div>
                    <div className="ru-info-table">
                      <div className="ru-info-row">
                        <span className="ru-info-label">Restriction Type</span>
                        <span className="ru-info-val">
                          <span className={`ru-badge ${getRestrictionTypeClass(selectedUser.restrictionType)}`}>
                            {selectedUser.restrictionType}
                          </span>
                        </span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Status</span>
                        <span className="ru-info-val">
                          <span className={`ru-badge ${selectedUser.status === 'Active' ? 'status-active' :
                            selectedUser.status === 'Under Review' ? 'status-review' : 'status-reinstated'
                            }`}>{selectedUser.status}</span>
                        </span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Restricted On</span>
                        <span className="ru-info-val">{selectedUser.restrictedOn}, 11:20 AM</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Restricted By</span>
                        <span className="ru-info-val">{selectedUser.restrictedBy}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Reason</span>
                        <span className="ru-info-val">{selectedUser.reason}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Duration</span>
                        <span className="ru-info-val">{selectedUser.duration}</span>
                      </div>
                      <div className="ru-info-row" style={{ alignItems: 'flex-start' }}>
                        <span className="ru-info-label">Notes</span>
                        <span className="ru-info-val" style={{ maxWidth: '200px', textAlign: 'right' }}>
                          {selectedUser.notes}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 3: Additional Information */}
                  <div className="ru-section-block">
                    <div className="ru-section-title">
                      <ShieldCheck size={13} color="#2563eb" />
                      <span>Additional Information</span>
                    </div>
                    <div className="ru-info-table">
                      <div className="ru-info-row">
                        <span className="ru-info-label">KYC Status</span>
                        <span className="ru-info-val" style={{ color: selectedUser.kycStatus === 'Verified' ? '#16a34a' : '#dc2626' }}>
                          {selectedUser.kycStatus}
                        </span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">PEP Status</span>
                        <span className="ru-info-val">{selectedUser.pepStatus}</span>
                      </div>
                      <div className="ru-info-row">
                        <span className="ru-info-label">Sanctions Check</span>
                        <span className="ru-info-val" style={{ color: selectedUser.sanctionsCheck === 'Clear' ? '#16a34a' : '#dc2626' }}>
                          {selectedUser.sanctionsCheck}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeDetailsTab !== 'Details' && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '11px' }}>
                  <p>No extra records available for {activeDetailsTab}</p>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="ru-details-actions">
                <button className="ru-btn-edit">
                  <Edit3 size={12} />
                  <span>Edit Restriction</span>
                </button>
                <button
                  className="ru-btn-note"
                  onClick={() => navigate('/restricted-shares')}
                >
                  <Mail size={12} />
                  <span>Add Note</span>
                </button>
                <button className="ru-btn-lift">
                  <span>⊘</span>
                  <span>Lift Restriction</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Restrict User Modal */}
      {showRestrictModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setShowRestrictModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '460px',
              padding: '20px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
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
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="8.5" cy="7" r="4" />
                    <line x1="18" y1="8" x2="23" y2="13" />
                    <line x1="23" y1="8" x2="18" y2="13" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Restrict User</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Apply trading or corporate action restrictions to a user</p>
                </div>
              </div>
              <button
                onClick={() => setShowRestrictModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newRestrictForm.name.trim() || !newRestrictForm.entity || !newRestrictForm.reason.trim()) return;
                const created: any = {
                  id: Date.now(),
                  userId: `USR-${String(usersList.length + 1).padStart(4, '0')}`,
                  name: newRestrictForm.name.trim(),
                  initials: newRestrictForm.name.trim().slice(0, 2).toUpperCase(),
                  email: '-',
                  entity: newRestrictForm.entity,
                  role: newRestrictForm.role,
                  restrictionType: newRestrictForm.restrictionType as any,
                  reason: newRestrictForm.reason.trim(),
                  restrictedOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  status: 'Active',
                  duration: newRestrictForm.restrictionType === 'Permanent Restriction' ? 'Permanent' : '30 Days',
                  notes: newRestrictForm.reason.trim(),
                  relatedCase: '-'
                };
                setUsersList(prev => [created, ...prev]);
                setNewRestrictForm({ name: '', entity: '', role: 'Shareholder', restrictionType: 'Temporary Restriction', reason: '' });
                setShowRestrictModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>User Name *</label>
                <input
                  type="text"
                  required
                  value={newRestrictForm.name}
                  onChange={(e) => setNewRestrictForm({ ...newRestrictForm, name: e.target.value })}
                  placeholder="Enter user name..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity *</label>
                <select
                  required
                  value={newRestrictForm.entity}
                  onChange={(e) => setNewRestrictForm({ ...newRestrictForm, entity: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Subsidiary</option>
                  {entityOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Role *</label>
                <select
                  required
                  value={newRestrictForm.role}
                  onChange={(e) => setNewRestrictForm({ ...newRestrictForm, role: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Shareholder">Shareholder</option>
                  <option value="Investor">Investor</option>
                  <option value="Director / KMP">Director / KMP</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Restriction Type *</label>
                <select
                  required
                  value={newRestrictForm.restrictionType}
                  onChange={(e) => setNewRestrictForm({ ...newRestrictForm, restrictionType: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Temporary Restriction">Temporary Restriction</option>
                  <option value="Permanent Restriction">Permanent Restriction</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Reason *</label>
                <textarea
                  rows={3}
                  required
                  value={newRestrictForm.reason}
                  onChange={(e) => setNewRestrictForm({ ...newRestrictForm, reason: e.target.value })}
                  placeholder="Enter restriction reason..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowRestrictModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Restrict User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestrictedUsers;
