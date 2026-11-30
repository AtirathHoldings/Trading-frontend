import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserX, Clock, MinusCircle, CheckCircle, Search, Filter,
  Calendar, Plus, MoreVertical, X, FileText, ChevronDown, 
  Edit3, Mail, ShieldAlert, ShieldCheck, RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminComplianceApi } from '../adminApi';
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

const mockRestrictedUsers: RestrictedUserItem[] = [
  {
    id: 1,
    userId: 'USR-1001',
    name: 'Ramesh Gupta',
    initials: 'RG',
    entity: 'Atirath Traders',
    role: 'Trader',
    restrictionType: 'Trading Restriction',
    reason: 'Suspicious front-running patterns detected in trade surveillance',
    restrictedOn: '24 Sep 2026',
    status: 'Active',
    email: 'ramesh.gupta@atirathtraders.com',
    phone: '+91 98765 11223',
    restrictedBy: 'Surveillance Officer',
    duration: '30 days',
    notes: 'SEBI surveillance alert triggered 3 concurrent orders prior to corporate disclosure.',
    kycStatus: 'Verified',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 2,
    userId: 'USR-1002',
    name: 'Anita Sharma',
    initials: 'AS',
    entity: 'Farm Vantara',
    role: 'Director',
    restrictionType: 'Corporate Action Restriction',
    reason: 'Non-disclosure of interest in related party deal transaction',
    restrictedOn: '22 Sep 2026',
    status: 'Active',
    email: 'anita.sharma@farmvantara.in',
    phone: '+91 98220 44556',
    restrictedBy: 'Chief Compliance Officer',
    duration: 'Permanent',
    notes: 'Board compliance resolution #CR-2026-44 dated 22 Sep 2026.',
    kycStatus: 'Verified',
    pepStatus: 'Domestic PEP',
    sanctionsCheck: 'Clear'
  },
  {
    id: 3,
    userId: 'USR-1003',
    name: 'Vikram Malhotra',
    initials: 'VM',
    entity: 'Atirath Holdings',
    role: 'Shareholder',
    restrictionType: 'System Access Restriction',
    reason: 'Multiple failed OTP logins from non-whitelisted foreign IP addresses',
    restrictedOn: '20 Sep 2026',
    status: 'Under Review',
    email: 'vikram.m@gmail.com',
    phone: '+91 98111 77889',
    restrictedBy: 'InfoSec Admin',
    duration: '15 days',
    notes: 'Under security verification; device signature mismatched with primary token.',
    kycStatus: 'Verified',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 4,
    userId: 'USR-1004',
    name: 'Sanjay Varma',
    initials: 'SV',
    entity: 'Atirath Technologies',
    role: 'Finance Manager',
    restrictionType: 'Permanent Restriction',
    reason: 'Insider trading violation reported during quarterly silent period',
    restrictedOn: '18 Sep 2026',
    status: 'Active',
    email: 'sanjay.varma@atirathtech.com',
    phone: '+91 97110 33445',
    restrictedBy: 'Vigilance Committee',
    duration: 'Indefinite',
    notes: 'Internal vigilance committee report finding formal violation under SEBI PIT regulations.',
    kycStatus: 'Verified',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 5,
    userId: 'USR-1005',
    name: 'Pooja Patel',
    initials: 'PP',
    entity: 'Sunrise Ventures',
    role: 'Investor',
    restrictionType: 'Temporary Restriction',
    reason: 'Expired KYC documentation and pending FATCA self-declaration',
    restrictedOn: '16 Sep 2026',
    status: 'Active',
    email: 'pooja.patel@sunriseventures.in',
    phone: '+91 99887 55667',
    restrictedBy: 'KYC Operations Head',
    duration: '30 days',
    notes: 'Notice served on 16 Sep; restriction will automatically lift upon verified upload.',
    kycStatus: 'Expired',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 6,
    userId: 'USR-1006',
    name: 'Rahul Singhania',
    initials: 'RS',
    entity: 'Green Future Fund',
    role: 'Director / KMP',
    restrictionType: 'Corporate Action Restriction',
    reason: 'Restriction lifted following regulatory clearance and statutory filing',
    restrictedOn: '12 Sep 2026',
    status: 'Reinstated',
    email: 'rahul.s@greenfuturefund.org',
    phone: '+91 80 4123 9988',
    restrictedBy: 'Chief Compliance Officer',
    duration: 'Lifted',
    notes: 'SEBI clarification letter received and all past filings validated.',
    kycStatus: 'Verified',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 7,
    userId: 'USR-1007',
    name: 'Divya Krishnan',
    initials: 'DK',
    entity: 'Atirath Traders',
    role: 'Institutional Broker',
    restrictionType: 'Trading Restriction',
    reason: 'Intraday margin shortfall cleared and settlement verified',
    restrictedOn: '08 Sep 2026',
    status: 'Reinstated',
    email: 'divya.k@atirathtraders.com',
    phone: '+91 40 2345 8899',
    restrictedBy: 'Risk Officer',
    duration: 'Lifted',
    notes: 'All requisite margin calls met with bank guarantee confirmation.',
    kycStatus: 'Verified',
    pepStatus: 'No',
    sanctionsCheck: 'Clear'
  },
  {
    id: 8,
    userId: 'USR-1008',
    name: 'Arvind Mehta',
    initials: 'AM',
    entity: 'Farm Vantara',
    role: 'Investor',
    restrictionType: 'Permanent Restriction',
    reason: 'SEBI debarment interim advisory notice received from regulator',
    restrictedOn: '05 Sep 2026',
    status: 'Under Review',
    email: 'arvind.mehta@yahoo.com',
    phone: '+91 98450 66778',
    restrictedBy: 'Legal Compliance Head',
    duration: 'Permanent',
    notes: 'Legal counsel response submitted to SEBI adjudicating officer; hearing scheduled.',
    kycStatus: 'Verified',
    pepStatus: 'Close Associate of PEP',
    sanctionsCheck: 'Advisory Active'
  }
];

const RestrictedUsers: React.FC = () => {
  const navigate = useNavigate();

  // Control states
  const [selectedEntity] = useState('Atirath Holdings');
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState('All Users');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [restrictionTypeFilter, setRestrictionTypeFilter] = useState('All Restriction Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedUserId, setSelectedUserId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [usersList, setUsersList] = useState<RestrictedUserItem[]>(mockRestrictedUsers);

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
            setUsersList(mockRestrictedUsers);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, using mock data:', err);
        if (isMounted) setUsersList(mockRestrictedUsers);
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
            <div className="ru-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="ru-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="ru-restrict-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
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
                <span>↑ +50%</span>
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
                <span>↑ +33%</span>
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
                <span>↑ +200%</span>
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
                <span>↑ +100%</span>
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

            <div className="ru-filter-date-wrapper">
              <button 
                className={`ru-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Restriction Date"
              >
                <Calendar size={13} color="#64748b" />
                <span>Restriction Date</span>
              </button>

              {showDatePicker && (
                <div className="ru-date-popup">
                  <div className="ru-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                  <div className="ru-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                  <div className="ru-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                  <div className="ru-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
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
                      <th>#</th>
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
                          <td>{row.id}</td>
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
                <span className="ru-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {usersList.length} users</span>
                <div className="ru-pagination-controls">
                  <div className="ru-page-numbers">
                    <button className="ru-page-btn">&lt;</button>
                    <button className="ru-page-btn active">1</button>
                    <button className="ru-page-btn">2</button>
                    <button className="ru-page-btn">&gt;</button>
                  </div>

                  <select className="ru-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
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
                    <span className={`ru-badge ${
                      selectedUser.status === 'Active' ? 'status-active' :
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
                          <span className={`ru-badge ${
                            selectedUser.status === 'Active' ? 'status-active' :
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
    </div>
  );
};

export default RestrictedUsers;
