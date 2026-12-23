import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import {
  FileText, CheckCircle2, Clock, Hourglass, XCircle,
  Users, Building2, Landmark, User, Layers,
  Search, Filter, ChevronDown, Calendar, Plus,
  MoreVertical, X, Edit3, ShieldAlert, CreditCard, ChevronRight,
  RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/Compliancestyle/kycreview.css';

interface KycRecord {
  id: number;
  reqId: string;
  name: string;
  entityType: string;
  panCin: string;
  reqDate: string;
  status: 'Verified' | 'Under Review' | 'Pending' | 'Rejected';
  riskLevel: 'Low' | 'Medium' | 'High';
  // Detailed info
  initials: string;
  dob: string;
  email: string;
  phone: string;
  address: string;
  aadhaar?: string;
  nationality: string;
  occupation: string;
  sourceOfFunds: string;
  pepStatus: string;
  sanctionsCheck: string;
  adverseMedia: string;
}


const KycReview: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [selectedEntity, setSelectedEntity] = useState('All Subsidiaries');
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
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeCategory, setActiveCategory] = useState('All Requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entity Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');

  const [selectedRecordId, setSelectedRecordId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<number[]>([]);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [kycData, setKycData] = useState<KycRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [showNewKycModal, setShowNewKycModal] = useState(false);
  const [newKycForm, setNewKycForm] = useState({
    name: '',
    entityType: 'Individual Investor',
    panCin: '',
    riskLevel: 'Low' as 'Low' | 'Medium' | 'High',
    email: '',
    phone: '',
    address: '',
    dob: '',
    aadhaar: '',
    occupation: '',
    sourceOfFunds: '',
    din: '',
    designation: '',
    employeeId: '',
    authorizedSignatory: '',
    companyPan: '',
    relationshipCategory: '',
    pepStatus: 'No',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [datePreset, setDatePreset] = useState('All Dates');

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);

  // Fetch Live KYC Review Page data from Backend
  useEffect(() => {
    adminComplianceApi.getKycReviewPage(activeCategory, searchQuery, entityFilter, statusFilter, riskFilter)
      .then((res: any) => {
        if (res?.requests && res.requests.length > 0) {
          const liveList: KycRecord[] = res.requests.map((r: any, idx: number) => {
            const rawStatus = (r.status || '').toUpperCase();
            let status: 'Verified' | 'Under Review' | 'Pending' | 'Rejected' = 'Pending';
            if (rawStatus === 'VERIFIED' || rawStatus === 'APPROVED') status = 'Verified';
            else if (rawStatus === 'UNDER_REVIEW' || rawStatus === 'UNDER REVIEW' || rawStatus === 'IN_PROGRESS') status = 'Under Review';
            else if (rawStatus === 'REJECTED') status = 'Rejected';
            else if (rawStatus === 'PENDING') status = 'Pending';
            else if (r.status === 'Verified' || r.status === 'Under Review' || r.status === 'Pending' || r.status === 'Rejected') status = r.status;

            return {
              id: idx + 1,
              reqId: r.requestId || `KYC-2026-${String(idx + 1).padStart(3, '0')}`,
              name: r.nameOrEntity || 'Investor',
              entityType: r.entityType || 'Individual Investor',
              panCin: r.panOrCin || '',
              reqDate: r.requestDate || 'Today',
              status,
              riskLevel: (r.riskLevel || 'Low') as any,
              initials: (r.nameOrEntity || 'IN').split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase(),
              dob: r.dob || '-',
              email: r.email || `${(r.nameOrEntity || 'investor').toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
              phone: r.phone || '-',
              address: r.address || '-',
              aadhaar: r.aadhaar || '-',
              nationality: r.nationality || '-',
              occupation: r.occupation || 'Business',
              sourceOfFunds: r.sourceOfFunds || 'Trading Income',
              pepStatus: r.pepStatus || 'No',
              sanctionsCheck: r.sanctionsCheck || 'Clear',
              adverseMedia: r.adverseMedia || 'No issues found'
            };
          });
          setKycData(liveList);
        } else {
          setKycData([]);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Backend KYC fetch error, using default data:', err);
        setKycData([]);
        setIsLoading(false);
      });
  }, [activeCategory, entityFilter, statusFilter, riskFilter]);

  // Filtered rows
  const filteredData = kycData.filter(item => {
    // Category tabs
    if (activeCategory === 'Individual Investors' && item.entityType !== 'Individual Investor') return false;
    if (activeCategory === 'Corporate Investors' && item.entityType !== 'Corporate Investor') return false;
    if (activeCategory === 'Directors / KMP' && item.entityType !== 'Director / KMP') return false;
    if (activeCategory === 'Employees' && item.entityType !== 'Employee') return false;
    if (activeCategory === 'Others' && ['Individual Investor', 'Corporate Investor', 'Director / KMP', 'Employee'].includes(item.entityType)) return false;

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = (item.name || '').toLowerCase().includes(q);
      const matchPan = (item.panCin || '').toLowerCase().includes(q);
      const matchReq = (item.reqId || '').toLowerCase().includes(q);
      const matchEmail = (item.email || '').toLowerCase().includes(q);
      if (!matchName && !matchPan && !matchReq && !matchEmail) return false;
    }

    // Entity dropdown
    if (entityFilter !== 'All Entity Types' && item.entityType !== entityFilter) return false;

    // Status dropdown
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    // Risk dropdown
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;

    return true;
  });

  const selectedRecord = kycData.find(item => item.id === selectedRecordId) || kycData[0];

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedCheckboxes(filteredData.map(item => item.id));
    } else {
      setSelectedCheckboxes([]);
    }
  };

  const handleCheckboxItem = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCheckboxes(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleVerifyKyc = async () => {
    try {
      await adminComplianceApi.updateKycStatus(selectedRecord.reqId, 'VERIFIED');
      setKycData(prev => prev.map(k => k.id === selectedRecord.id ? { ...k, status: 'Verified' } : k));
      alert(`KYC for ${selectedRecord.name} marked as Verified!`);
    } catch (err) {
      console.warn('Update KYC error:', err);
    }
  };

  const handleRejectKyc = async () => {
    try {
      await adminComplianceApi.updateKycStatus(selectedRecord.reqId, 'REJECTED');
      setKycData(prev => prev.map(k => k.id === selectedRecord.id ? { ...k, status: 'Rejected' } : k));
      alert(`KYC for ${selectedRecord.name} marked as Rejected.`);
    } catch (err) {
      console.warn('Update KYC error:', err);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entity Types');
    setStatusFilter('All Status');
    setRiskFilter('All Risk Levels');
    setActiveCategory('All Requests');
    setShowDatePicker(false);
  };

  return (
    <div className="kyc-review-container">
      {/* Top Header - edge to edge */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="kyc-review-content">
        {/* Page Title & Main Actions */}
        <div className="kyc-header-row">
          <div className="kyc-title-area">
            <h1>KYC Review</h1>
            <p>Review and verify KYC documents for investors, shareholders and key stakeholders.</p>
          </div>

          <div className="kyc-header-controls">
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="kyc-select-btn"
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

            <button className="kyc-new-request-btn" onClick={() => setShowNewKycModal(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <polyline points="17 11 19 13 23 9" />
              </svg>
              <span>New KYC Request</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <div className="kyc-kpi-grid">
          {/* Card 1: Total KYC Requests */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap blue-solid">
              <FileText size={18} color="#ffffff" />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Total KYC Requests</span>
              <div className="kyc-kpi-value">{kycData.length}</div>
              <div className="kyc-kpi-trend positive">
                <span>+0%</span>
                <span className="kyc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Verified */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap green">
              <CheckCircle2 size={20} />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Verified</span>
              <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Verified').length}</div>
              <div className="kyc-kpi-trend positive">
                <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Verified').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Under Review */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap amber">
              <Clock size={20} />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Under Review</span>
              <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Under Review').length}</div>
              <div className="kyc-kpi-trend amber">
                <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Under Review').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pending */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap cyan">
              <Hourglass size={20} />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Pending</span>
              <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Pending').length}</div>
              <div className="kyc-kpi-trend cyan">
                <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Pending').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
              </div>
            </div>
          </div>

          {/* Card 5: Rejected */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap red">
              <XCircle size={20} />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Rejected</span>
              <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Rejected').length}</div>
              <div className="kyc-kpi-trend negative">
                <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Rejected').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="kyc-tabs-box">
          <div className="kyc-category-tabs">
            <button
              className={`kyc-tab-btn ${activeCategory === 'All Requests' ? 'active' : ''}`}
              onClick={() => setActiveCategory('All Requests')}
            >
              <Layers size={13} />
              <span>All Requests ({kycData.length})</span>
            </button>

            <button
              className={`kyc-tab-btn ${activeCategory === 'Individual Investors' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Individual Investors')}
            >
              <User size={13} />
              <span>Individual Investors ({kycData.filter(i => i.entityType === 'Individual Investor').length})</span>
            </button>

            <button
              className={`kyc-tab-btn ${activeCategory === 'Corporate Investors' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Corporate Investors')}
            >
              <Building2 size={13} />
              <span>Corporate Investors ({kycData.filter(i => i.entityType === 'Corporate Investor').length})</span>
            </button>

            <button
              className={`kyc-tab-btn ${activeCategory === 'Directors / KMP' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Directors / KMP')}
            >
              <Landmark size={13} />
              <span>Directors / KMP ({kycData.filter(i => i.entityType === 'Director / KMP').length})</span>
            </button>

            <button
              className={`kyc-tab-btn ${activeCategory === 'Employees' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Employees')}
            >
              <Users size={13} />
              <span>Employees ({kycData.filter(i => i.entityType === 'Employee').length})</span>
            </button>

            <button
              className={`kyc-tab-btn ${activeCategory === 'Others' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Others')}
            >
              <FileText size={13} />
              <span>Others ({kycData.filter(i => !['Individual Investor', 'Corporate Investor', 'Director / KMP', 'Employee'].includes(i.entityType)).length})</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar */}
        <div className="kyc-filters-box" style={{ overflow: 'visible', flexWrap: 'wrap' }}>
          <div className="kyc-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by name, email, PAN, request ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="kyc-filter-controls-group">
            <select
              className="kyc-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entity Types">All Entity Types</option>
              <option value="Individual Investor">Individual Investor</option>
              <option value="Corporate Investor">Corporate Investor</option>
              <option value="Director / KMP">Director / KMP</option>
              <option value="Employee">Employee</option>
            </select>

            <select
              className="kyc-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Under Review">Under Review</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              className="kyc-filter-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All Risk Levels">All Risk Levels</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <div className="kyc-filter-date-wrapper">
              <button
                className={`kyc-filter-btn ${showDatePicker || datePreset !== 'All Dates' ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Request Date Range"
              >
                <Calendar size={13} color="#64748b" />
                <span>{datePreset === 'All Dates' ? 'Request Date' : datePreset}</span>
              </button>

              {showDatePicker && (
                <div className="kyc-date-popup">
                  {['All Dates', 'Last 7 Days', 'Last 30 Days', 'This Month'].map((preset) => (
                    <div
                      key={preset}
                      className="kyc-date-preset"
                      style={{ fontWeight: datePreset === preset ? 700 : 500, color: datePreset === preset ? '#1d4ed8' : undefined }}
                      onClick={() => {
                        setDatePreset(preset);
                        setCurrentPage(1);
                        setShowDatePicker(false);
                      }}
                    >
                      {preset}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Split: Left Column (Table) & Right Column (Details) */}
        <div className="kyc-main-split">
          <div className="kyc-left-column">
            {/* Box 3: Table Box */}
            <div className="kyc-table-box">
              <div className="kyc-table-scroll">
                <table className="kyc-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Name / Entity</th>
                      <th>Entity Type</th>
                      <th>PAN / CIN</th>
                      <th>Request Date</th>
                      <th>Status</th>
                      <th>Risk Level</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No KYC records found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                        const isSelected = row.id === selectedRecordId;

                        let statusClass = 'status-verified';
                        if (row.status === 'Under Review') statusClass = 'status-review';
                        else if (row.status === 'Pending') statusClass = 'status-pending';
                        else if (row.status === 'Rejected') statusClass = 'status-rejected';

                        let riskClass = 'risk-low';
                        if (row.riskLevel === 'Medium') riskClass = 'risk-medium';
                        else if (row.riskLevel === 'High') riskClass = 'risk-high';

                        return (
                          <tr
                            key={row.id}
                            className={`kyc-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedRecordId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            <td
                              className="kyc-req-id clickable"
                              title="Click Request ID to view details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecordId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              {row.reqId}
                            </td>
                            <td className="kyc-entity-name">{row.name}</td>
                            <td className="kyc-entity-type">{row.entityType}</td>
                            <td className="kyc-pan-cin">{row.panCin}</td>
                            <td className="kyc-req-date">{row.reqDate}</td>
                            <td>
                              <span className={`comp-badge ${statusClass}`}>
                                {row.status}
                              </span>
                            </td>
                            <td>
                              <span className={`comp-badge ${riskClass}`}>
                                {row.riskLevel}
                              </span>
                            </td>
                            <td>
                              <button
                                className="kyc-action-eye-btn"
                                title="View Details"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedRecordId(row.id);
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
              <div className="kyc-pagination-footer">
                <span className="kyc-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize + 1} to {Math.min(Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize, filteredData.length)} of {filteredData.length} requests
                </span>
                <div className="kyc-pagination-controls">
                  <div className="kyc-page-numbers">
                    <button
                      className={`kyc-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / pageSize)) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`kyc-page-btn ${Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`kyc-page-btn ${currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize)) ? 'disabled' : ''}`}
                      disabled={currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize))}
                      onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(filteredData.length / pageSize)), p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="kyc-page-size-select"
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

          {/* Right Side: KYC Details Card */}
          {showRightPanel && selectedRecord && (
            <div className="kyc-details-card">
              {/* Header */}
              <div className="kyc-details-header">
                <h2>KYC Details</h2>
                <button
                  className="kyc-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Profile Info Row */}
              <div className="kyc-profile-banner">
                <div className="kyc-avatar">{selectedRecord.initials}</div>
                <div className="kyc-profile-meta">
                  <div className="kyc-profile-meta-top">
                    <div>
                      <div className="kyc-profile-name">{selectedRecord.name}</div>
                      <div className="kyc-profile-entity">{selectedRecord.entityType}</div>
                    </div>
                    <span className={`comp-badge ${selectedRecord.status === 'Verified' ? 'status-verified' :
                      selectedRecord.status === 'Under Review' ? 'status-review' :
                        selectedRecord.status === 'Pending' ? 'status-pending' : 'status-rejected'
                      }`}>
                      {selectedRecord.status}
                    </span>
                  </div>
                  <div className="kyc-profile-subrow">
                    <span className="kyc-profile-id-tag">{selectedRecord.reqId}</span>
                    <span>Request Date: {selectedRecord.reqDate}</span>
                  </div>
                </div>
              </div>

              {/* Sub Tabs */}
              <div className="kyc-details-tabs">
                {['Details', 'Documents', 'Verification', 'Remarks', 'History'].map(tab => (
                  <button
                    key={tab}
                    className={`kyc-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Body: Details */}
              {activeDetailsTab === 'Details' && (
                <>
                  {/* 1. Basic Information */}
                  <div className="kyc-section-block">
                    <div className="kyc-section-title">
                      <User size={14} />
                      <span>Basic Information</span>
                    </div>
                    <div className="kyc-info-table">
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Full Name</span>
                        <span className="kyc-info-val">{selectedRecord.name}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Entity Type</span>
                        <span className="kyc-info-val">{selectedRecord.entityType}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Date Of Birth</span>
                        <span className="kyc-info-val">{selectedRecord.dob}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Email</span>
                        <span className="kyc-info-val">{selectedRecord.email}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Phone</span>
                        <span className="kyc-info-val">{selectedRecord.phone}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Address</span>
                        <span className="kyc-info-val">{selectedRecord.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Identity Information */}
                  <div className="kyc-section-block">
                    <div className="kyc-section-title">
                      <CreditCard size={14} />
                      <span>Identity Information</span>
                    </div>
                    <div className="kyc-info-table">
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">PAN</span>
                        <span className="kyc-info-val">{selectedRecord.panCin}</span>
                      </div>
                      {selectedRecord.aadhaar && (
                        <div className="kyc-info-row">
                          <span className="kyc-info-label">Aadhaar</span>
                          <span className="kyc-info-val">{selectedRecord.aadhaar}</span>
                        </div>
                      )}
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Nationality</span>
                        <span className="kyc-info-val">{selectedRecord.nationality}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Occupation</span>
                        <span className="kyc-info-val">{selectedRecord.occupation}</span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Source of Funds</span>
                        <span className="kyc-info-val">{selectedRecord.sourceOfFunds}</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Risk Assessment */}
                  <div className="kyc-section-block">
                    <div className="kyc-section-title">
                      <ShieldAlert size={14} />
                      <span>Risk Assessment</span>
                    </div>
                    <div className="kyc-info-table">
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Risk Level</span>
                        <span className="kyc-info-val">
                          <span className={`comp-badge ${selectedRecord.riskLevel === 'Low' ? 'risk-low' :
                            selectedRecord.riskLevel === 'Medium' ? 'risk-medium' : 'risk-high'
                            }`}>
                            {selectedRecord.riskLevel}
                          </span>
                        </span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">PEP Status</span>
                        <span className={`kyc-info-val ${selectedRecord.pepStatus === 'No' ? 'kyc-val-green' : ''}`}>
                          {selectedRecord.pepStatus}
                        </span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Sanctions Check</span>
                        <span className={`kyc-info-val ${selectedRecord.sanctionsCheck === 'Clear' ? 'kyc-val-green' : ''}`}>
                          {selectedRecord.sanctionsCheck}
                        </span>
                      </div>
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Adverse Media</span>
                        <span className={`kyc-info-val ${selectedRecord.adverseMedia === 'No issues found' ? 'kyc-val-green' : ''}`}>
                          {selectedRecord.adverseMedia}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeDetailsTab !== 'Details' && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                  <p>No extra records for {activeDetailsTab}</p>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="kyc-details-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="kyc-btn-edit"
                  style={{ background: '#10b981', color: '#fff', border: 'none' }}
                  onClick={handleVerifyKyc}
                >
                  <CheckCircle2 size={13} />
                  <span>Verify KYC</span>
                </button>
                <button
                  className="kyc-btn-edit"
                  style={{ background: '#ef4444', color: '#fff', border: 'none' }}
                  onClick={handleRejectKyc}
                >
                  <XCircle size={13} />
                  <span>Reject</span>
                </button>
                <button className="kyc-btn-edit">
                  <Edit3 size={13} />
                  <span>Edit</span>
                </button>
                <button
                  className="kyc-btn-request-info"
                  onClick={() => navigate('/compliance/alerts')}
                >
                  Request More Info
                </button>
                <button className="kyc-btn-view-docs">
                  View Documents
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New KYC Request Modal */}
      {showNewKycModal && (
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
          onClick={() => setShowNewKycModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '420px',
              padding: '20px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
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
                    <polyline points="17 11 19 13 23 9" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>New KYC Request</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Submit investor or entity KYC details for verification</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewKycModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newKycForm.name.trim() || !newKycForm.panCin.trim()) return;
                const created: KycRecord = {
                  id: Date.now(),
                  reqId: `KYC-${String(kycData.length + 1).padStart(4, '0')}`,
                  name: newKycForm.name.trim(),
                  entityType: newKycForm.entityType,
                  panCin: newKycForm.panCin.trim().toUpperCase(),
                  reqDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  status: 'Pending',
                  riskLevel: newKycForm.riskLevel,
                  initials: newKycForm.name.trim().slice(0, 2).toUpperCase(),
                  dob: newKycForm.dob || '-',
                  email: newKycForm.email.trim() || '-',
                  phone: newKycForm.phone.trim() || '-',
                  address: newKycForm.address.trim() || '-',
                  aadhaar: newKycForm.aadhaar.trim() || undefined,
                  nationality: 'Indian',
                  occupation:
                    newKycForm.entityType === 'Director / KMP'
                      ? newKycForm.designation.trim() || 'Director / KMP'
                      : newKycForm.entityType === 'Employee'
                        ? `${newKycForm.designation.trim() || 'Employee'}${newKycForm.employeeId ? ` (${newKycForm.employeeId})` : ''}`
                        : newKycForm.entityType === 'Corporate Investor'
                          ? newKycForm.authorizedSignatory.trim() || 'Corporate'
                          : newKycForm.entityType === 'Other'
                            ? newKycForm.relationshipCategory.trim() || 'Other'
                            : newKycForm.occupation.trim() || '-',
                  sourceOfFunds: newKycForm.sourceOfFunds.trim() || '-',
                  pepStatus: newKycForm.pepStatus || 'No',
                  sanctionsCheck: 'Clear',
                  adverseMedia: 'None'
                };
                setKycData(prev => [created, ...prev]);
                setNewKycForm({
                  name: '',
                  entityType: 'Individual Investor',
                  panCin: '',
                  riskLevel: 'Low',
                  email: '',
                  phone: '',
                  address: '',
                  dob: '',
                  aadhaar: '',
                  occupation: '',
                  sourceOfFunds: '',
                  din: '',
                  designation: '',
                  employeeId: '',
                  authorizedSignatory: '',
                  companyPan: '',
                  relationshipCategory: '',
                  pepStatus: 'No',
                });
                setShowNewKycModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '72vh', overflowY: 'auto', paddingRight: '4px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity / Role Type *</label>
                <select
                  required
                  value={newKycForm.entityType}
                  onChange={(e) => setNewKycForm({ ...newKycForm, entityType: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Individual Investor">Individual Investor</option>
                  <option value="Corporate Investor">Corporate Investor</option>
                  <option value="Director / KMP">Director / KMP</option>
                  <option value="Employee">Employee</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    {newKycForm.entityType === 'Corporate Investor'
                      ? 'Company / Entity Name *'
                      : newKycForm.entityType === 'Director / KMP'
                        ? 'Director / KMP Name *'
                        : newKycForm.entityType === 'Employee'
                          ? 'Employee Full Name *'
                          : newKycForm.entityType === 'Other'
                            ? 'Stakeholder / Entity Name *'
                            : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newKycForm.name}
                    onChange={(e) => setNewKycForm({ ...newKycForm, name: e.target.value })}
                    placeholder={newKycForm.entityType === 'Corporate Investor' ? 'Enter company name...' : 'Enter full name...'}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    {newKycForm.entityType === 'Corporate Investor' ? 'CIN / Registration No *' : 'PAN Number *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newKycForm.panCin}
                    onChange={(e) => setNewKycForm({ ...newKycForm, panCin: e.target.value.toUpperCase() })}
                    placeholder={newKycForm.entityType === 'Corporate Investor' ? 'e.g. U74900DL2015PTC282029' : 'e.g. ABCDE1234F'}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Email Address</label>
                  <input
                    type="email"
                    value={newKycForm.email}
                    onChange={(e) => setNewKycForm({ ...newKycForm, email: e.target.value })}
                    placeholder="Enter email..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Mobile Number</label>
                  <input
                    type="tel"
                    value={newKycForm.phone}
                    onChange={(e) => setNewKycForm({ ...newKycForm, phone: e.target.value })}
                    placeholder="Enter 10-digit mobile..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Dynamic Role-Specific Fields */}
              {newKycForm.entityType === 'Individual Investor' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={newKycForm.dob}
                      onChange={(e) => setNewKycForm({ ...newKycForm, dob: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Aadhaar Number</label>
                    <input
                      type="text"
                      maxLength={12}
                      value={newKycForm.aadhaar}
                      onChange={(e) => setNewKycForm({ ...newKycForm, aadhaar: e.target.value.replace(/\D/g, '') })}
                      placeholder="12-digit Aadhaar"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Occupation</label>
                    <input
                      type="text"
                      value={newKycForm.occupation}
                      onChange={(e) => setNewKycForm({ ...newKycForm, occupation: e.target.value })}
                      placeholder="e.g. Business, Salaried"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Source of Funds</label>
                    <input
                      type="text"
                      value={newKycForm.sourceOfFunds}
                      onChange={(e) => setNewKycForm({ ...newKycForm, sourceOfFunds: e.target.value })}
                      placeholder="e.g. Salary, Investments"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              {newKycForm.entityType === 'Corporate Investor' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Authorized Signatory *</label>
                    <input
                      type="text"
                      required
                      value={newKycForm.authorizedSignatory}
                      onChange={(e) => setNewKycForm({ ...newKycForm, authorizedSignatory: e.target.value })}
                      placeholder="Signatory full name"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Company PAN</label>
                    <input
                      type="text"
                      value={newKycForm.companyPan}
                      onChange={(e) => setNewKycForm({ ...newKycForm, companyPan: e.target.value.toUpperCase() })}
                      placeholder="e.g. AAACA1234A"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Incorporation Date</label>
                    <input
                      type="date"
                      value={newKycForm.dob}
                      onChange={(e) => setNewKycForm({ ...newKycForm, dob: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Source of Funds</label>
                    <input
                      type="text"
                      value={newKycForm.sourceOfFunds}
                      onChange={(e) => setNewKycForm({ ...newKycForm, sourceOfFunds: e.target.value })}
                      placeholder="e.g. Corporate Treasury"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              {newKycForm.entityType === 'Director / KMP' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>DIN Number *</label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      value={newKycForm.din}
                      onChange={(e) => setNewKycForm({ ...newKycForm, din: e.target.value.replace(/\D/g, '') })}
                      placeholder="8-digit DIN"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Designation *</label>
                    <input
                      type="text"
                      required
                      value={newKycForm.designation}
                      onChange={(e) => setNewKycForm({ ...newKycForm, designation: e.target.value })}
                      placeholder="e.g. Managing Director, CFO"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>PEP Status</label>
                    <select
                      value={newKycForm.pepStatus}
                      onChange={(e) => setNewKycForm({ ...newKycForm, pepStatus: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                </div>
              )}

              {newKycForm.entityType === 'Employee' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Employee ID *</label>
                    <input
                      type="text"
                      required
                      value={newKycForm.employeeId}
                      onChange={(e) => setNewKycForm({ ...newKycForm, employeeId: e.target.value })}
                      placeholder="e.g. EMP-1024"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Department / Role</label>
                    <input
                      type="text"
                      value={newKycForm.designation}
                      onChange={(e) => setNewKycForm({ ...newKycForm, designation: e.target.value })}
                      placeholder="e.g. Finance, Operations"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              {newKycForm.entityType === 'Other' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Relationship / Category *</label>
                    <input
                      type="text"
                      required
                      value={newKycForm.relationshipCategory}
                      onChange={(e) => setNewKycForm({ ...newKycForm, relationshipCategory: e.target.value })}
                      placeholder="e.g. Vendor, Advisor, Trustee"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Address</label>
                  <input
                    type="text"
                    value={newKycForm.address}
                    onChange={(e) => setNewKycForm({ ...newKycForm, address: e.target.value })}
                    placeholder="Enter address..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Risk Level *</label>
                  <select
                    required
                    value={newKycForm.riskLevel}
                    onChange={(e) => setNewKycForm({ ...newKycForm, riskLevel: e.target.value as 'Low' | 'Medium' | 'High' })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowNewKycModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KycReview;
