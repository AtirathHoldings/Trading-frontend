import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock, Clock, MinusCircle, PieChart as PieIcon, Search, Filter,
  Calendar, Plus, MoreVertical, X, FileText, ChevronDown,
  Edit3, Shield, User, RotateCcw, Eye, BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import Header from '../../components/Header';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/restrictedshares.css';

interface RestrictedShareItem {
  id: number;
  shareId: string;
  shareholder: string;
  initials?: string;
  entity: string;
  shareClass: string;
  shares: string;
  noOfShares?: string | number;
  faceValue?: string;
  certificateNo?: string;
  restrictionType: string;
  restrictionReason?: string;
  fromDate: string;
  toDate: string;
  status: 'Active' | 'Under Review' | 'Pending' | string;
  reason: string;
  applicableTo?: string;
  createdBy?: string;
  createdOn?: string;
  shareholderType?: string;
  pan?: string;
}

const parseShares = (s: RestrictedShareItem): number => {
  const val = s.noOfShares ?? s.shares;
  if (typeof val === 'number') return val;
  return parseInt(String(val || '0').replace(/[^0-9]/g, ''), 10) || 0;
};


const RS_TYPE_COLORS = ['#f87171', '#f59e0b', '#ea580c', '#3b82f6', '#8b5cf6', '#10b981'];

const RestrictedShares: React.FC = () => {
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
  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [newShareForm, setNewShareForm] = useState({
    shareholder: '',
    entity: '',
    shareClass: '',
    noOfShares: '',
    restrictionType: 'Lock-in',
    fromDate: '',
    toDate: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState('All Restricted Shares');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [shareClassFilter, setShareClassFilter] = useState('All Share Classes');
  const [restrictionTypeFilter, setRestrictionTypeFilter] = useState('All Restriction Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedShareId, setSelectedShareId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [sharesList, setSharesList] = useState<RestrictedShareItem[]>([]);

  const typeDistributionData = React.useMemo(() => {
    if (sharesList.length === 0) return [];
    const totalShares = sharesList.reduce((acc, s) => acc + parseShares(s), 0) || 1;
    const counts: Record<string, number> = {};
    sharesList.forEach((s) => {
      const key = s.restrictionType || 'Others';
      counts[key] = (counts[key] || 0) + parseShares(s);
    });
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      percent: `${((value / totalShares) * 100).toFixed(1)}%`,
      count: value.toLocaleString('en-IN'),
      color: RS_TYPE_COLORS[idx % RS_TYPE_COLORS.length]
    }));
  }, [sharesList]);

  const expiryTimelineData = React.useMemo(() => {
    if (sharesList.length === 0) return [];
    const byMonth: Record<string, { month: string; temp: number; perm: number }> = {};
    sharesList.forEach((s) => {
      const parsed = s.toDate && s.toDate !== 'Permanent' ? new Date(s.toDate) : null;
      const month = parsed && !isNaN(parsed.getTime())
        ? parsed.toLocaleString('en-US', { month: 'short', year: 'numeric' })
        : 'Ongoing';
      if (!byMonth[month]) byMonth[month] = { month, temp: 0, perm: 0 };
      const k = Math.round(parseShares(s) / 1000);
      if ((s.restrictionType || '').toLowerCase().includes('permanent') || s.toDate === 'Permanent') {
        byMonth[month].perm += k;
      } else {
        byMonth[month].temp += k;
      }
    });
    return Object.values(byMonth);
  }, [sharesList]);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getRestrictedShares(activeTab, searchQuery, entityFilter, shareClassFilter, restrictionTypeFilter, statusFilter)
      .then((data: any) => {
        if (isMounted) {
          if (data?.shares && data.shares.length > 0) {
            const mapped = data.shares.map((s: any, idx: number) => {
              const shareCount = s.shares ?? s.noOfShares ?? '0';
              const shareCountStr = typeof shareCount === 'number' ? shareCount.toLocaleString('en-IN') : String(shareCount);
              return {
                id: s.id || s.number || idx + 1,
                shareId: s.shareId || `RST-${1042 + idx}`,
                shareholder: s.shareholder || '',
                initials: s.initials || (s.shareholder ? s.shareholder.slice(0, 2).toUpperCase() : 'SH'),
                entity: s.entity || '',
                shareClass: s.shareClass || 'Equity Shares (ES)',
                shares: shareCountStr,
                noOfShares: shareCount,
                faceValue: s.faceValue || '₹ 10',
                certificateNo: s.certificateNo || `CERT-${s.id || 1000 + idx}`,
                restrictionType: s.restrictionType || 'Lock-in',
                restrictionReason: s.restrictionReason || s.restrictionType || 'Statutory Lock-in',
                fromDate: s.fromDate || '',
                toDate: s.toDate || '',
                reason: s.reason || 'Statutory requirement',
                status: s.status || 'Active',
                applicableTo: s.applicableTo || 'All Transactions',
                createdBy: s.createdBy || 'Compliance Officer',
                createdOn: s.createdOn || s.fromDate || 'Today',
                shareholderType: s.shareholderType || 'Individual',
                pan: s.pan || 'ABCDE1234F'
              };
            });
            setSharesList(mapped);
          } else {
            setSharesList([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, using mock data:', err);
        if (isMounted) setSharesList([]);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, entityFilter, shareClassFilter, restrictionTypeFilter, statusFilter]);

  // Filter logic
  const filteredData = sharesList.filter(item => {
    if (activeTab === 'Temporary Restrictions' && (item.restrictionType === 'Permanent Restriction' || item.restrictionType === 'Promoter Lock-in')) return false;
    if (activeTab === 'Permanent Restrictions' && item.restrictionType !== 'Promoter Lock-in' && item.restrictionType !== 'Lock-in') return false;
    if (activeTab === 'Expiring Soon' && item.toDate !== '15 Mar 2027' && item.toDate !== '20 Jun 2027') return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = (item.shareholder || '').toLowerCase().includes(q);
      const matchId = (item.shareId || '').toLowerCase().includes(q);
      const matchEntity = (item.entity || '').toLowerCase().includes(q);
      const matchType = (item.restrictionType || '').toLowerCase().includes(q);
      if (!matchName && !matchId && !matchEntity && !matchType) return false;
    }

    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (shareClassFilter !== 'All Share Classes' && item.shareClass !== shareClassFilter) return false;
    if (restrictionTypeFilter !== 'All Restriction Types' && item.restrictionType !== restrictionTypeFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    return true;
  });

  const selectedShare = sharesList.find(s => s.id === selectedShareId) || sharesList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setShareClassFilter('All Share Classes');
    setRestrictionTypeFilter('All Restriction Types');
    setStatusFilter('All Status');
    setActiveTab('All Restricted Shares');
    setShowDatePicker(false);
  };

  const getRestrictionTypeClass = (type: string) => {
    switch (type) {
      case 'Lock-in':
        return 'badge-lockin';
      case 'Regulatory Hold':
        return 'badge-regulatory';
      case 'Promoter Lock-in':
        return 'badge-promoter';
      case 'Litigation Hold':
        return 'badge-litigation';
      case 'Employee ESOP':
        return 'badge-esop';
      case 'Court Order':
        return 'badge-court';
      default:
        return 'badge-lockin';
    }
  };

  return (
    <div className="rs-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="rs-content">
        {/* Page Header Row */}
        <div className="rs-header-row">
          <div className="rs-title-area">
            <h1>Restricted Shares</h1>
            <p>Manage and monitor shares subject to trading restrictions across all subsidiaries.</p>
          </div>

          <div className="rs-header-controls">
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="rs-select-btn"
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
              className="rs-restrict-btn"
              onClick={() => setShowRestrictModal(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Restrict Shares</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="rs-kpi-grid">
          {/* Card 1: Total Restricted Shares */}
          <div className="rs-kpi-card">
            <div className="rs-kpi-icon-wrap red">
              <Lock size={18} strokeWidth={2.2} />
            </div>
            <div className="rs-kpi-details">
              <span className="rs-kpi-label">Total Restricted Shares</span>
              <div className="rs-kpi-value">
                {sharesList.reduce((acc, s) => acc + parseShares(s), 0).toLocaleString('en-IN')}
              </div>
              <div className="rs-kpi-trend positive-green">
                <span>↑ +0%</span>
                <span className="rs-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Temporary Restrictions */}
          <div className="rs-kpi-card">
            <div className="rs-kpi-icon-wrap amber">
              <Clock size={18} strokeWidth={2.2} />
            </div>
            <div className="rs-kpi-details">
              <span className="rs-kpi-label">Temporary Restrictions</span>
              <div className="rs-kpi-value">
                {sharesList.filter(s => s.restrictionType === 'Lock-in' || s.restrictionType === 'Promoter Lock-in' || s.restrictionType === 'Employee ESOP').reduce((acc, s) => acc + parseShares(s), 0).toLocaleString('en-IN')}
              </div>
              <div className="rs-kpi-trend negative-red">
                <span>+0%</span>
                <span className="rs-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Permanent Restrictions */}
          <div className="rs-kpi-card">
            <div className="rs-kpi-icon-wrap red">
              <MinusCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="rs-kpi-details">
              <span className="rs-kpi-label">Permanent Restrictions</span>
              <div className="rs-kpi-value">
                {sharesList.filter(s => s.restrictionType === 'Permanent Restriction' || s.restrictionType === 'Court Order' || s.restrictionType === 'Litigation Hold').reduce((acc, s) => acc + parseShares(s), 0).toLocaleString('en-IN')}
              </div>
              <div className="rs-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="rs-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Restriction Expiring in 30 Days */}
          <div className="rs-kpi-card">
            <div className="rs-kpi-icon-wrap green">
              <PieIcon size={18} strokeWidth={2.2} />
            </div>
            <div className="rs-kpi-details">
              <span className="rs-kpi-label">Restriction Expiring in 30 Days</span>
              <div className="rs-kpi-value">
                {sharesList.filter(s => s.restrictionType === 'Regulatory Hold' || s.status === 'Under Review').reduce((acc, s) => acc + parseShares(s), 0).toLocaleString('en-IN')}
              </div>
              <div className="rs-kpi-trend positive-green">
                <span>↓ 0%</span>
                <span className="rs-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="rs-tabs-box">
          <div className="rs-category-tabs">
            <button
              className={`rs-tab-btn ${activeTab === 'All Restricted Shares' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Restricted Shares')}
            >
              <FileText size={13} />
              <span>All Restricted Shares</span>
            </button>

            <button
              className={`rs-tab-btn ${activeTab === 'Temporary Restrictions' ? 'active' : ''}`}
              onClick={() => setActiveTab('Temporary Restrictions')}
            >
              <Lock size={13} color="#d97706" />
              <span>Temporary Restrictions ({sharesList.filter(s => s.restrictionType !== 'Promoter Lock-in' && s.restrictionType !== 'Permanent Restriction').length})</span>
            </button>

            <button
              className={`rs-tab-btn ${activeTab === 'Permanent Restrictions' ? 'active' : ''}`}
              onClick={() => setActiveTab('Permanent Restrictions')}
            >
              <MinusCircle size={13} color="#dc2626" />
              <span>Permanent Restrictions ({sharesList.filter(s => s.restrictionType === 'Promoter Lock-in' || s.restrictionType === 'Lock-in').length})</span>
            </button>

            <button
              className={`rs-tab-btn ${activeTab === 'Expiring Soon' ? 'active' : ''}`}
              onClick={() => setActiveTab('Expiring Soon')}
            >
              <Clock size={13} color="#2563eb" />
              <span>Expiring Soon (2)</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar */}
        <div className="rs-filters-box">
          <div className="rs-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by shareholder, share class, share ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="rs-filter-controls-group">
            <select
              className="rs-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entities">All Entities</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Others">Others</option>
            </select>

            <select
              className="rs-filter-select"
              value={shareClassFilter}
              onChange={(e) => setShareClassFilter(e.target.value)}
            >
              <option value="All Share Classes">All Share Classes</option>
              <option value="Equity - A">Equity - A</option>
              <option value="Equity - B">Equity - B</option>
              <option value="Equity - C">Equity - C</option>
              <option value="Preference">Preference</option>
            </select>

            <select
              className="rs-filter-select"
              value={restrictionTypeFilter}
              onChange={(e) => setRestrictionTypeFilter(e.target.value)}
            >
              <option value="All Restriction Types">All Restriction Types</option>
              <option value="Lock-in">Lock-in</option>
              <option value="Regulatory Hold">Regulatory Hold</option>
              <option value="Promoter Lock-in">Promoter Lock-in</option>
              <option value="Litigation Hold">Litigation Hold</option>
              <option value="Employee ESOP">Employee ESOP</option>
              <option value="Court Order">Court Order</option>
            </select>

            <select
              className="rs-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Under Review">Under Review</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Main Split: Left Column (Table + Charts) & Right Details Panel */}
        <div className="rs-main-split">
          <div className="rs-left-column">
            {/* Box 3: Table Box */}
            <div className="rs-table-box">
              <div className="rs-table-scroll">
                <table className="rs-table">
                  <thead>
                    <tr>
                      <th>Share ID</th>
                      <th>Shareholder</th>
                      <th>Entity</th>
                      <th>Share Class</th>
                      <th>No. of Shares</th>
                      <th>Restriction Type</th>
                      <th>From Date</th>
                      <th>To Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No restricted shares found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                        const isSelected = row.id === selectedShareId;

                        let statusClass = 'status-active';
                        if (row.status === 'Under Review') statusClass = 'status-review';
                        else if (row.status === 'Pending') statusClass = 'status-pending';

                        return (
                          <tr
                            key={row.id}
                            className={`rs-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedShareId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            <td
                              className="rs-id-cell clickable"
                              title="Click Share ID to view details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedShareId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              {row.shareId}
                            </td>
                            <td className="rs-name-cell">{row.shareholder}</td>
                            <td>{row.entity}</td>
                            <td>{row.shareClass}</td>
                            <td style={{ fontWeight: 600 }}>{row.shares}</td>
                            <td>
                              <span className={`rs-badge ${getRestrictionTypeClass(row.restrictionType)}`}>
                                {row.restrictionType}
                              </span>
                            </td>
                            <td>{row.fromDate}</td>
                            <td>{row.toDate}</td>
                            <td>
                              <span className={`rs-badge ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>
                              <button
                                className="rs-action-eye-btn"
                                title="View Details"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedShareId(row.id);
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
              <div className="rs-pagination-footer">
                <span className="rs-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize + 1} to {Math.min(Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize, filteredData.length)} of {filteredData.length} restricted shares
                </span>
                <div className="rs-pagination-controls">
                  <div className="rs-page-numbers">
                    <button
                      className={`rs-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / pageSize)) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`rs-page-btn ${Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`rs-page-btn ${currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize)) ? 'disabled' : ''}`}
                      disabled={currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize))}
                      onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(filteredData.length / pageSize)), p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="rs-page-size-select"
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

            {/* Two Charts Grid Placed Below the Table */}
            <div className="rs-charts-grid">
              {/* Chart 1: Donut Chart */}
              <div className="rs-chart-card">
                <div className="rs-chart-header">
                  <div className="rs-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Restricted Shares by Type</span>
                </div>
                <div className="rs-donut-container">
                  <div style={{ width: 140, height: 140, position: 'relative' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={typeDistributionData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={0}
                          outerRadius={65}
                          paddingAngle={1}
                        >
                          {typeDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="rs-donut-legend">
                    {typeDistributionData.map((item, idx) => (
                      <div className="rs-donut-legend-row" key={idx}>
                        <div className="rs-donut-legend-label">
                          <span className="rs-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span>{item.name}</span>
                        </div>
                        <span className="rs-donut-legend-val">{item.percent} ({item.count})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart 2: Stacked Bar Chart */}
              <div className="rs-chart-card">
                <div className="rs-chart-header">
                  <div className="rs-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Restriction Expiry Timeline</span>
                </div>
                <div style={{ width: '100%', height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={expiryTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="month" tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}k`} domain={[0, 250]} />
                      <Tooltip
                        contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }}
                        formatter={(val: any, name: any) => [`${val}k Shares`, name === 'temp' ? 'Temporary Restrictions' : 'Permanent Restrictions']}
                      />
                      <Bar dataKey="temp" stackId="b" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={16} />
                      <Bar dataKey="perm" stackId="b" fill="#f87171" radius={[3, 3, 0, 0]} barSize={16} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="rs-chart-legend">
                  <div className="rs-legend-item">
                    <span className="rs-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>Temporary Restrictions</span>
                  </div>
                  <div className="rs-legend-item">
                    <span className="rs-legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                    <span>Permanent Restrictions</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Restricted Share Details Card */}
          {showRightPanel && selectedShare && (
            <div className="rs-details-card">
              {/* Header */}
              <div className="rs-details-header">
                <h2>Restricted Share Details</h2>
                <button
                  className="rs-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner */}
              <div className="rs-details-banner">
                <div className="rs-banner-avatar">
                  {selectedShare.initials}
                </div>
                <div className="rs-banner-meta">
                  <div className="rs-banner-top">
                    <div>
                      <div className="rs-banner-name">{selectedShare.shareId}</div>
                      <div className="rs-banner-role">{selectedShare.restrictionType}</div>
                      <div className="rs-banner-ids">Created on {selectedShare.createdOn}</div>
                    </div>
                    <span className={`rs-badge ${selectedShare.status === 'Active' ? 'status-active' :
                      selectedShare.status === 'Under Review' ? 'status-review' : 'status-pending'
                      }`}>
                      {selectedShare.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="rs-details-tabs">
                {['Details', 'History', 'Related Transactions', 'Notes'].map(tab => (
                  <button
                    key={tab}
                    className={`rs-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  {/* Block 1: Share Information */}
                  <div className="rs-section-block">
                    <div className="rs-section-title">
                      <FileText size={13} />
                      <span>Share Information</span>
                    </div>
                    <div className="rs-info-table">
                      <div className="rs-info-row">
                        <span className="rs-info-label">Share ID</span>
                        <span className="rs-info-val">{selectedShare.shareId}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Entity</span>
                        <span className="rs-info-val">{selectedShare.entity}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Share Class</span>
                        <span className="rs-info-val">{selectedShare.shareClass}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">No. of Shares</span>
                        <span className="rs-info-val">{selectedShare.shares}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Face Value (₹)</span>
                        <span className="rs-info-val">{selectedShare.faceValue}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Certificate No.</span>
                        <span className="rs-info-val">{selectedShare.certificateNo}</span>
                      </div>
                    </div>
                  </div>

                  {/* Block 2: Restriction Details */}
                  <div className="rs-section-block">
                    <div className="rs-section-title">
                      <Lock size={13} color="#2563eb" />
                      <span>Restriction Details</span>
                    </div>
                    <div className="rs-info-table">
                      <div className="rs-info-row">
                        <span className="rs-info-label">Restriction Type</span>
                        <span className="rs-info-val">
                          <span className={`rs-badge ${getRestrictionTypeClass(selectedShare.restrictionType)}`}>
                            {selectedShare.restrictionType}
                          </span>
                        </span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Status</span>
                        <span className="rs-info-val">
                          <span className={`rs-badge ${selectedShare.status === 'Active' ? 'status-active' :
                            selectedShare.status === 'Under Review' ? 'status-review' : 'status-pending'
                            }`}>{selectedShare.status}</span>
                        </span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">From Date</span>
                        <span className="rs-info-val">{selectedShare.fromDate}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">To Date</span>
                        <span className="rs-info-val">{selectedShare.toDate}</span>
                      </div>
                      <div className="rs-info-row" style={{ alignItems: 'flex-start' }}>
                        <span className="rs-info-label">Reason</span>
                        <span className="rs-info-val" style={{ maxWidth: '200px', textAlign: 'right' }}>
                          {selectedShare.reason}
                        </span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Applicable To</span>
                        <span className="rs-info-val">{selectedShare.applicableTo}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Created By</span>
                        <span className="rs-info-val">{selectedShare.createdBy}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Created On</span>
                        <span className="rs-info-val">{selectedShare.createdOn}</span>
                      </div>
                    </div>
                  </div>

                  {/* Block 3: Shareholder Information */}
                  <div className="rs-section-block">
                    <div className="rs-section-title">
                      <User size={13} color="#2563eb" />
                      <span>Shareholder Information</span>
                    </div>
                    <div className="rs-info-table">
                      <div className="rs-info-row">
                        <span className="rs-info-label">Name</span>
                        <span className="rs-info-val">{selectedShare.shareholder}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">Type</span>
                        <span className="rs-info-val">{selectedShare.shareholderType}</span>
                      </div>
                      <div className="rs-info-row">
                        <span className="rs-info-label">PAN</span>
                        <span className="rs-info-val">{selectedShare.pan}</span>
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
              <div className="rs-details-actions">
                <button className="rs-btn-edit">
                  <Edit3 size={12} />
                  <span>Edit Restriction</span>
                </button>
                <button
                  className="rs-btn-lift"
                  onClick={() => navigate('/compliance-cases')}
                >
                  <Shield size={12} />
                  <span>Lift Restriction</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Restrict Shares Modal */}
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
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Restrict Shares</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Place a trading lock or restriction on specific shares</p>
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
                if (!newShareForm.shareholder.trim() || !newShareForm.entity || !newShareForm.shareClass.trim() || !newShareForm.noOfShares) return;
                const created: any = {
                  id: Date.now(),
                  shareId: `RS-${String(sharesList.length + 1).padStart(4, '0')}`,
                  shareholder: newShareForm.shareholder.trim(),
                  initials: newShareForm.shareholder.trim().slice(0, 2).toUpperCase(),
                  entity: newShareForm.entity,
                  shareClass: newShareForm.shareClass.trim(),
                  noOfShares: Number(newShareForm.noOfShares) || 0,
                  shares: String(Number(newShareForm.noOfShares) || 0),
                  restrictionType: newShareForm.restrictionType as any,
                  fromDate: newShareForm.fromDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  toDate: newShareForm.toDate || 'Permanent',
                  status: 'Active',
                  reason: 'Compliance Restriction',
                  authority: 'Compliance Team',
                  notes: 'Restricted via Compliance.'
                };
                setSharesList(prev => [created, ...prev]);
                setNewShareForm({ shareholder: '', entity: '', shareClass: 'Class A Equity', noOfShares: '', restrictionType: 'Lock-in', fromDate: '', toDate: '' });
                setShowRestrictModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Shareholder *</label>
                <input
                  type="text"
                  required
                  value={newShareForm.shareholder}
                  onChange={(e) => setNewShareForm({ ...newShareForm, shareholder: e.target.value })}
                  placeholder="Enter shareholder name..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity *</label>
                <select
                  required
                  value={newShareForm.entity}
                  onChange={(e) => setNewShareForm({ ...newShareForm, entity: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Subsidiary</option>
                  {entityOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Share Class *</label>
                  <input
                    type="text"
                    required
                    value={newShareForm.shareClass}
                    onChange={(e) => setNewShareForm({ ...newShareForm, shareClass: e.target.value })}
                    placeholder="Enter share class..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>No. of Shares *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newShareForm.noOfShares}
                    onChange={(e) => setNewShareForm({ ...newShareForm, noOfShares: e.target.value })}
                    placeholder="e.g. 10000"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Restriction Type *</label>
                <select
                  required
                  value={newShareForm.restrictionType}
                  onChange={(e) => setNewShareForm({ ...newShareForm, restrictionType: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Lock-in">Lock-in</option>
                  <option value="Regulatory Hold">Regulatory Hold</option>
                  <option value="Promoter Lock-in">Promoter Lock-in</option>
                  <option value="Employee ESOP">Employee ESOP</option>
                  <option value="Litigation Hold">Litigation Hold</option>
                </select>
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
                  Restrict Shares
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestrictedShares;
