import React, { useState, useEffect } from 'react';
import {
  Plus,
  ChevronDown,
  Search,
  MoreVertical,
  X,
  PieChart as PieChartIcon,
  BarChart2,
  Users,
  User,
  Briefcase,
  ArrowUp,
  FileText,
  Edit3,
  Check,
  ExternalLink
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/Shareholders.css';

interface ShareholderItem {
  id: number;
  initials: string;
  name: string;
  category: 'Institutional' | 'Individual' | 'Foreign';
  type: string;
  shares: string;
  sharesNum: number;
  ownership: string;
  ownershipNum: number;
  investment: string;
  status: 'Active' | 'Inactive';
  avatarBg: string;
  // Detail card fields
  pan: string;
  country: string;
  address: string;
  contactPerson: string;
  email: string;
  phone: string;
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  lastUpdated: string;
}

const Shareholders = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newShareholderForm, setNewShareholderForm] = useState({
    name: '',
    category: 'Individual',
    type: '',
    shares: '',
    ownership: '',
    investment: '',
    status: 'Active'
  });
  const [activeFilterTab, setActiveFilterTab] = useState<'All' | 'Institutional' | 'Individual' | 'Foreign'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShareholderId, setSelectedShareholderId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Overview' | 'Holdings' | 'Documents' | 'History'>('Overview');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; meta: string; details: string } | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    category: 'Individual' as 'Institutional' | 'Individual' | 'Foreign',
    type: '',
    shares: '',
    ownership: '',
    investment: '',
    pan: '',
    country: 'India',
    address: '',
    email: '',
    phone: '',
    status: 'Active' as 'Active' | 'Inactive'
  });

  // Shareholders data - exact match to user screenshot

  const mapShareholder = (s: any): ShareholderItem => ({
    id: s.number || Number(s.id) || 1,
    initials: s.initials || 'SH',
    name: s.shareholderName || s.name || '',
    category: (s.category || 'Institutional') as any,
    type: s.type || 'Corporate',
    shares: s.noOfShares || s.shares || '1,00,000',
    sharesNum: parseInt(String(s.noOfShares || s.shares || '100000').replace(/,/g, ''), 10) || 100000,
    ownership: s.ownershipPercentage || s.ownership || '5.0%',
    ownershipNum: parseFloat(String(s.ownershipPercentage || s.ownership || '5.0').replace('%', '')) || 5.0,
    investment: s.investmentCr || s.investment || '5.0',
    status: (s.status || 'Active') as any,
    avatarBg: s.avatarBg || '#3b82f6',
    pan: s.pan || 'AAACS1234K',
    country: s.country || 'India',
    address: s.address || 'Hyderabad, Telangana - 500081',
    contactPerson: s.contactPerson || s.shareholderName || s.name || 'Managing Director',
    email: s.email || `${(s.shareholderName || s.name || 'investor').toLowerCase().replace(/\s+/g, '.')}@capital.com`,
    phone: s.phone || '+91 98765 43210',
    kycStatus: (s.kycStatus || 'Verified') as any,
    lastUpdated: s.lastUpdated || 'Today'
  });

  const [shareholdersListState, setShareholdersListState] = useState<ShareholderItem[]>([]);
  const [hoveredPieIdx, setHoveredPieIdx] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareholders(selectedSubsidiary, searchQuery).then((data: any) => {
      if (isMounted && data?.shareholders) {
        setShareholdersListState(data.shareholders.map(mapShareholder));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary, searchQuery]);

  // Currently selected shareholder for details view
  const activeShareholder = (shareholdersListState && shareholdersListState.find(s => s.id === selectedShareholderId)) || shareholdersListState[0] || ({} as ShareholderItem);

  // Filtering logic
  const filteredList = (shareholdersListState || []).filter(item => {
    if (activeFilterTab !== 'All' && item.category !== activeFilterTab) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = (searchQuery || '').toLowerCase();
      return (
        (item.name || (item as any).shareholderName || '')?.toLowerCase().includes(q) ||
        (item.pan || '')?.toLowerCase().includes(q) ||
        (item.category || '')?.toLowerCase().includes(q) ||
        (item.type || '')?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleRowClick = (shareholder: ShareholderItem) => {
    setSelectedShareholderId(shareholder.id);
    setIsDetailsOpen(true);
  };

  return (
    <div className="shareholders-container">
      {/* Top Header */}
      <Header />

      {/* Main Content Area */}
      <div className="shareholders-content">
        {/* Title Section */}
        <div className="sh-header-row">
          <div className="sh-title-area">
            <h1>Shareholders</h1>
            <p>View and manage all shareholders, their holdings, categories and related information.</p>
          </div>

          <div className="sh-actions-area">
            <div className="sh-select-btn">
              <select
                value={selectedSubsidiary}
                onChange={(e) => setSelectedSubsidiary(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit', cursor: 'pointer' }}
              >
                <option value="All Subsidiaries">All Subsidiaries</option>
                {entityOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="sh-status-pill"
                onClick={() => setShowStatusDropdown(prev => !prev)}
                style={{
                  backgroundColor: statusFilter === 'Inactive' ? '#fef2f2' : statusFilter === 'All Status' ? '#eff6ff' : '#f0fdf4',
                  borderColor: statusFilter === 'Inactive' ? '#fecaca' : statusFilter === 'All Status' ? '#bfdbfe' : '#bbf7d0',
                  color: statusFilter === 'Inactive' ? '#dc2626' : statusFilter === 'All Status' ? '#1d4ed8' : '#15803d',
                  cursor: 'pointer'
                }}
              >
                <span
                  className="sh-dot-green"
                  style={{
                    backgroundColor: statusFilter === 'Inactive' ? '#ef4444' : statusFilter === 'All Status' ? '#2563eb' : '#22c55e'
                  }}
                />
                <span>{statusFilter}</span>
                <ChevronDown size={12} />
              </button>

              {showStatusDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '150px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '6px',
                    zIndex: 50
                  }}
                >
                  {[
                    { label: 'All Status', color: '#2563eb' },
                    { label: 'Active', color: '#22c55e' },
                    { label: 'Inactive', color: '#ef4444' }
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.label);
                        setShowStatusDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        border: 'none',
                        borderRadius: '7px',
                        backgroundColor: statusFilter === opt.label ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt.label ? '#2563eb' : '#334155',
                        fontSize: '13px',
                        fontWeight: statusFilter === opt.label ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: opt.color, flexShrink: 0 }} />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button className="btn-add-shareholder" type="button" onClick={() => setShowAddModal(true)}>
              <Users size={15} strokeWidth={2.5} />
              <span>Add Shareholder</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="sh-kpi-row">
          {/* Total Shareholders */}
          <div className="sh-kpi-card card-blue">
            <div className="sh-kpi-icon-box blue">
              <Users size={22} color="#2563eb" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Total Shareholders</span>
              <span className="sh-kpi-value">{shareholdersListState.length}</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Institutional Investors */}
          <div className="sh-kpi-card card-green">
            <div className="sh-kpi-icon-box green">
              <User size={22} color="#16a34a" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Institutional Investors</span>
              <span className="sh-kpi-value">{shareholdersListState.filter(s => s.category === 'Institutional').length}</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Individual Investors */}
          <div className="sh-kpi-card card-purple">
            <div className="sh-kpi-icon-box purple">
              <Briefcase size={22} color="#9333ea" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Individual Investors</span>
              <span className="sh-kpi-value">{shareholdersListState.filter(s => s.category === 'Individual').length}</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Foreign Investors */}
          <div className="sh-kpi-card card-amber">
            <div className="sh-kpi-icon-box amber">
              <PieChartIcon size={22} color="#d97706" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Foreign Investors</span>
              <span className="sh-kpi-value">{shareholdersListState.filter(s => s.category === 'Foreign' || (s.country && s.country !== 'India')).length}</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table Card (Left) + Shareholder Details Card (Right - Equal Height to Table) */}
        <div className="sh-top-section">
          {/* Table Card */}
          <div className="sh-table-card">
            {/* Filter Tabs + Search + Filter Button */}
            <div className="sh-table-header-bar">
              <div className="sh-filter-tabs">
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('All')}
                >
                  All Shareholders ({shareholdersListState.length})
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Institutional' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Institutional')}
                >
                  Institutional ({shareholdersListState.filter(s => s.category === 'Institutional').length})
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Individual' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Individual')}
                >
                  Individual ({shareholdersListState.filter(s => s.category === 'Individual').length})
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Foreign' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Foreign')}
                >
                  Foreign ({shareholdersListState.filter(s => s.category === 'Foreign' || (s.country && s.country !== 'India')).length})
                </button>
              </div>

              <div className="sh-search-filter-wrap">
                <div className="sh-search-box">
                  <Search size={13} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search by name, PAN, category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Data Table - Checkbox column removed as requested */}
            <div className="sh-table-wrapper">
              <table className="sh-table">
                <thead>
                  <tr>
                    <th style={{ minWidth: '160px' }}>Shareholder Name</th>
                    <th style={{ width: '95px' }}>Category</th>
                    <th style={{ width: '85px' }}>Type</th>
                    <th style={{ width: '95px' }}>No. of Shares</th>
                    <th style={{ width: '90px' }}>Ownership (%)</th>
                    <th style={{ width: '105px' }}>Investment (₹ Cr)</th>
                    <th style={{ width: '75px', textAlign: 'center' }}>Status</th>

                  </tr>
                </thead>
                <tbody>
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No shareholders found
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((item, index) => {
                      const isSelected = selectedShareholderId === item.id && isDetailsOpen;

                      return (
                        <tr
                          key={item.id}
                          className={isSelected ? 'selected-row' : ''}
                          onClick={() => handleRowClick(item)}
                          title="Click to view shareholder details"
                        >
                          <td>
                            <div className="sh-name-cell">
                              <span
                                className="sh-avatar"
                                style={{ backgroundColor: item.avatarBg }}
                              >
                                {item.initials}
                              </span>
                              <span className="sh-name-text" title={item.name}>
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`sh-cat-badge cat-${(item.category || '').toLowerCase()}`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="sh-type-text">{item.type}</td>
                          <td className="sh-number-cell">{item.shares}</td>
                          <td className="sh-number-cell">{item.ownership}</td>
                          <td className="sh-number-cell">{item.investment}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`sh-status-badge ${(item.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>
                              {item.status || 'Active'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer: Pagination & Per Page */}
            <div className="sh-table-footer">
              <span className="sh-footer-info">
                Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of {shareholdersListState.length} shareholders
              </span>

              <div className="sh-pagination-wrap">
                <div className="sh-pagination">
                  <button className="sh-page-nav" disabled>&lt;</button>
                  <button className={`sh-page-num ${currentPage === 1 ? 'active' : ''}`} onClick={() => setCurrentPage(1)}>1</button>
                  <button className={`sh-page-num ${currentPage === 2 ? 'active' : ''}`} onClick={() => setCurrentPage(2)}>2</button>
                  <button className="sh-page-nav">&gt;</button>
                </div>

                <div className="sh-per-page-select">
                  <span>10 / page</span>
                  <ChevronDown size={13} color="#64748b" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Shareholder Details Card - Slide in when clicked & Equal Height */}
          {isDetailsOpen && activeShareholder && (
            <div className="sh-details-right" key={activeShareholder.id}>
              {/* Header with Title and Close X button */}
              <div className="sh-details-header">
                <h3>Shareholder Details</h3>
                <button
                  type="button"
                  className="sh-close-btn"
                  onClick={() => setIsDetailsOpen(false)}
                  title="Close details"
                >
                  <X size={15} color="#64748b" />
                </button>
              </div>

              {/* Profile Card Header */}
              <div className="sh-profile-section">
                <div className="sh-profile-top">
                  <div className="sh-profile-avatar" style={{ backgroundColor: activeShareholder.avatarBg }}>
                    {activeShareholder.initials}
                  </div>
                  <div className="sh-profile-info">
                    <div className="sh-name-row">
                      <h4>{activeShareholder.name}</h4>
                      <span
                        className="sh-active-pill"
                        style={
                          activeShareholder.status === 'Inactive'
                            ? { backgroundColor: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }
                            : undefined
                        }
                      >
                        <span
                          className="sh-active-dot"
                          style={activeShareholder.status === 'Inactive' ? { backgroundColor: '#ef4444' } : undefined}
                        ></span>
                        {activeShareholder.status || 'Active'}
                      </span>
                    </div>
                    <div className="sh-sub-badges">
                      <span className="sh-sub-badge primary">
                        {activeShareholder.category === 'Institutional' ? 'Institutional Investor' : `${activeShareholder.category} Investor`}
                      </span>
                      <span className="sh-sub-badge secondary">
                        {activeShareholder.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Tabs */}
              <div className="sh-details-tabs">
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Overview' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Overview')}
                >
                  Overview
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Holdings' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Holdings')}
                >
                  Holdings
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Documents')}
                >
                  Documents
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('History')}
                >
                  History
                </button>
              </div>

              {/* Tab Body: Overview Details */}
              {activeDetailsTab === 'Overview' && (
                <div className="sh-details-list">
                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Shareholder Name</span>
                    <span className="sh-dvalue">{activeShareholder.name}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Category</span>
                    <span className="sh-dvalue">{activeShareholder.category}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Type</span>
                    <span className="sh-dvalue">{activeShareholder.type}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">No. of Shares</span>
                    <span className="sh-dvalue font-semibold">{activeShareholder.shares}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Ownership (%)</span>
                    <span className="sh-dvalue font-semibold">{activeShareholder.ownership}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Investment Amount</span>
                    <span className="sh-dvalue font-semibold">₹ {activeShareholder.investment} Cr</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">PAN</span>
                    <span className="sh-dvalue">{activeShareholder.pan}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Country</span>
                    <span className="sh-dvalue">{activeShareholder.country}</span>
                  </div>

                  <div className="sh-detail-row address-row">
                    <span className="sh-dlabel">Registered Address</span>
                    <span className="sh-dvalue address-text">{activeShareholder.address}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Contact Person</span>
                    <span className="sh-dvalue">{activeShareholder.contactPerson}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Email</span>
                    <span className="sh-dvalue email-link">{activeShareholder.email}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Phone</span>
                    <span className="sh-dvalue">{activeShareholder.phone}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">KYC Status</span>
                    <span className="sh-dvalue kyc-status">
                      <Check size={13} strokeWidth={3} color="#16a34a" />
                      <span>{activeShareholder.kycStatus}</span>
                    </span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Last Updated</span>
                    <span className="sh-dvalue">{activeShareholder.lastUpdated}</span>
                  </div>
                </div>
              )}

              {/* Tab Body: Holdings */}
              {activeDetailsTab === 'Holdings' && (
                <div className="sh-tab-alt-content">
                  <div className="sh-holdings-card">
                    <span className="sh-holdings-title">Primary Holdings</span>
                    <div className="sh-holdings-row">
                      <span>Equity Shares (ES)</span>
                      <strong>{activeShareholder.shares}</strong>
                    </div>
                    <div className="sh-holdings-row">
                      <span>Face Value</span>
                      <strong>₹ 10.00</strong>
                    </div>
                    <div className="sh-holdings-row">
                      <span>Total Value</span>
                      <strong>₹ {activeShareholder.investment} Cr</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Body: Documents */}
              {activeDetailsTab === 'Documents' && (
                <div className="sh-tab-alt-content">
                  <div
                    className="sh-doc-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setPreviewDoc({
                        title: 'Shareholder_Agreement.pdf',
                        meta: '2.4 MB • Verified',
                        details: `Shareholder Subscription & Governance Agreement for ${activeShareholder.name} (${activeShareholder.shares} shares, ${activeShareholder.ownership} ownership) in ${selectedSubsidiary}.`
                      })
                    }
                  >
                    <FileText size={14} color="#2563eb" />
                    <div className="sh-doc-meta">
                      <span>Shareholder_Agreement.pdf</span>
                      <small>2.4 MB • Verified</small>
                    </div>
                    <ExternalLink size={12} color="#2563eb" />
                  </div>
                  <div
                    className="sh-doc-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setPreviewDoc({
                        title: 'KYC_PAN_Card.pdf',
                        meta: '1.1 MB • Verified',
                        details: `KYC & Tax Verification Record for ${activeShareholder.name} — PAN: ${activeShareholder.pan}, Country: ${activeShareholder.country}, KYC Status: ${activeShareholder.kycStatus}.`
                      })
                    }
                  >
                    <FileText size={14} color="#2563eb" />
                    <div className="sh-doc-meta">
                      <span>KYC_PAN_Card.pdf</span>
                      <small>1.1 MB • Verified</small>
                    </div>
                    <ExternalLink size={12} color="#2563eb" />
                  </div>
                </div>
              )}

              {/* Tab Body: History */}
              {activeDetailsTab === 'History' && (
                <div className="sh-tab-alt-content">
                  <div className="sh-history-item">
                    <div className="sh-history-dot"></div>
                    <div className="sh-history-meta">
                      <span>Initial Share Issuance</span>
                      <small>10 Sep 2026 • 12,00,000 shares allotted</small>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons at bottom of Details Card */}
              <div className="sh-details-actions" style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="sh-btn-edit"
                  onClick={() => {
                    setEditForm({
                      name: activeShareholder.name || '',
                      category: activeShareholder.category || 'Individual',
                      type: activeShareholder.type || '',
                      shares: activeShareholder.shares || '',
                      ownership: activeShareholder.ownership || '',
                      investment: activeShareholder.investment || '',
                      pan: activeShareholder.pan || '',
                      country: activeShareholder.country || 'India',
                      address: activeShareholder.address || '',
                      email: activeShareholder.email || '',
                      phone: activeShareholder.phone || '',
                      status: activeShareholder.status || 'Active'
                    });
                    setIsEditModalOpen(true);
                  }}
                >
                  <Edit3 size={13} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="sh-btn-docs"
                  onClick={() => setActiveDetailsTab('Documents')}
                >
                  <FileText size={13} color="#475569" />
                  <span>View Documents</span>
                </button>
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    className="sh-btn-more"
                    onClick={() => setIsMoreMenuOpen((o) => !o)}
                  >
                    <span>More</span>
                    <ChevronDown size={12} color="#475569" />
                  </button>
                  {isMoreMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '165px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
                        padding: '4px',
                        zIndex: 40
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDetailsTab('History');
                          setIsMoreMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#334155',
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        View History
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus = activeShareholder.status === 'Active' ? 'Inactive' : 'Active';
                          setShareholdersListState((prev) =>
                            prev.map((s) =>
                              s.id === activeShareholder.id ? { ...s, status: nextStatus, lastUpdated: 'Today' } : s
                            )
                          );
                          setIsMoreMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#334155',
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        {activeShareholder.status === 'Active' ? 'Mark Inactive' : 'Mark Active'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShareholdersListState((prev) => prev.filter((s) => s.id !== activeShareholder.id));
                          setIsDetailsOpen(false);
                          setIsMoreMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: 'none',
                          borderRadius: '6px',
                          backgroundColor: 'transparent',
                          color: '#dc2626',
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        Remove Shareholder
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section: 3 Analytics Cards (Full Width under Table & Form) */}
        <div className="sh-analytics-row">
          {/* Card 1: Shareholding Pattern */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <PieChartIcon size={14} color="#2563eb" />
                <h3>Shareholding Pattern</h3>
              </div>
            </div>

            <div className="sh-donut-wrap">
              {(() => {
                const palette = ['#2563eb', '#10b981', '#c084fc', '#f59e0b', '#06b6d4'];
                const list = shareholdersListState || [];
                const totalShares = list.reduce((sum, s) => sum + (s.sharesNum || 0), 0);
                const sorted = [...list].sort((a, b) => (b.sharesNum || 0) - (a.sharesNum || 0));
                const topThree = sorted.slice(0, 3);
                const rest = sorted.slice(3);
                const restShares = rest.reduce((sum, s) => sum + (s.sharesNum || 0), 0);

                const patternData = [
                  ...topThree.map((s, idx) => ({
                    label: s.name,
                    percent: totalShares > 0 ? ((s.sharesNum || 0) / totalShares) * 100 : (s.ownershipNum || 0),
                    color: palette[idx % palette.length]
                  })),
                  ...(restShares > 0
                    ? [
                      {
                        label: `Others (${rest.length})`,
                        percent: totalShares > 0 ? (restShares / totalShares) * 100 : 0,
                        color: palette[3]
                      }
                    ]
                    : [])
                ].filter((d) => d.percent > 0);

                const size = 116;
                const cx = size / 2;
                const cy = size / 2;
                const r = 50;
                const totalPct = patternData.reduce((sum, d) => sum + d.percent, 0);
                let currentAngle = -Math.PI / 2;
                const slices = patternData.map((item, idx) => {
                  const fraction = totalPct > 0 ? item.percent / totalPct : 0;
                  const sliceAngle = fraction * Math.PI * 2;
                  const startAngle = currentAngle;
                  const endAngle = currentAngle + sliceAngle;
                  const midAngle = startAngle + sliceAngle / 2;
                  currentAngle = endAngle;
                  const x1 = cx + r * Math.cos(startAngle);
                  const y1 = cy + r * Math.sin(startAngle);
                  const x2 = cx + r * Math.cos(endAngle);
                  const y2 = cy + r * Math.sin(endAngle);
                  const largeArc = sliceAngle > Math.PI ? 1 : 0;
                  return {
                    ...item,
                    idx,
                    sliceAngle,
                    midAngle,
                    pathD: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
                    labelX: cx + r * 0.6 * Math.cos(midAngle),
                    labelY: cy + r * 0.6 * Math.sin(midAngle),
                    isFullCircle: sliceAngle >= Math.PI * 2 - 0.001
                  };
                });

                const hoveredSlice = hoveredPieIdx !== null ? slices.find((s) => s.idx === hoveredPieIdx) : null;

                return (
                  <>
                    <div className="sh-donut-chart" style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
                      {hoveredSlice && (
                        <div
                          style={{
                            position: 'absolute',
                            left: '0px',
                            bottom: 'calc(100% + 4px)',
                            maxWidth: '240px',
                            backgroundColor: 'rgba(15, 23, 42, 0.94)',
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: 600,
                            padding: '4px 8px',
                            borderRadius: '6px',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 4px 10px rgba(15, 23, 42, 0.2)',
                            pointerEvents: 'none',
                            zIndex: 30
                          }}
                        >
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {hoveredSlice.label}: {hoveredSlice.percent.toFixed(1)}%
                          </div>
                          <div
                            style={{
                              position: 'absolute',
                              top: '100%',
                              left: '53px',
                              width: 0,
                              height: 0,
                              borderLeft: '5px solid transparent',
                              borderRight: '5px solid transparent',
                              borderTop: '5px solid rgba(15, 23, 42, 0.94)'
                            }}
                          />
                        </div>
                      )}
                      <svg
                        width={size}
                        height={size}
                        viewBox={`0 0 ${size} ${size}`}
                        style={{ overflow: 'visible' }}
                        onMouseLeave={() => setHoveredPieIdx(null)}
                      >
                        {slices.length === 0 ? (
                          <circle cx={cx} cy={cy} r={r} fill="#e2e8f0" />
                        ) : (
                          slices.map((slice) => {
                            const isHovered = hoveredPieIdx === slice.idx;
                            const offset = isHovered ? 3 : 0;
                            const tx = offset * Math.cos(slice.midAngle);
                            const ty = offset * Math.sin(slice.midAngle);
                            return (
                              <g
                                key={slice.idx}
                                style={{
                                  transform: `translate(${tx}px, ${ty}px)`,
                                  transition: 'transform 0.18s ease',
                                  cursor: 'pointer'
                                }}
                                onMouseEnter={() => setHoveredPieIdx(slice.idx)}
                              >
                                {slice.isFullCircle ? (
                                  <circle cx={cx} cy={cy} r={r} fill={slice.color} stroke="#ffffff" strokeWidth={1.5} />
                                ) : (
                                  <path d={slice.pathD} fill={slice.color} stroke="#ffffff" strokeWidth={1.5} />
                                )}
                                {slice.sliceAngle > 0.35 && (
                                  <text
                                    x={slice.isFullCircle ? cx : slice.labelX}
                                    y={slice.isFullCircle ? cy : slice.labelY}
                                    fill="#ffffff"
                                    fontSize="9"
                                    fontWeight={700}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    style={{ pointerEvents: 'none' }}
                                  >
                                    {slice.percent.toFixed(0)}%
                                  </text>
                                )}
                              </g>
                            );
                          })
                        )}
                      </svg>
                    </div>

                    <div className="sh-donut-legend">
                      {patternData.length === 0 ? (
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>No shareholding data</div>
                      ) : (
                        patternData.map((item, idx) => (
                          <div
                            key={idx}
                            className="sh-legend-item"
                            onMouseEnter={() => setHoveredPieIdx(idx)}
                            onMouseLeave={() => setHoveredPieIdx(null)}
                            style={{ cursor: 'pointer' }}
                          >
                            <div className="sh-legend-left">
                              <span className="sh-legend-dot" style={{ backgroundColor: item.color }}></span>
                              <span title={item.label}>{item.label}</span>
                            </div>
                            <span className="sh-legend-pct">{item.percent.toFixed(1)}%</span>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Card 2: Shareholders by Category */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <BarChart2 size={14} color="#2563eb" />
                <h3>Shareholders by Category</h3>
              </div>
            </div>

            {(() => {
              const instCount = shareholdersListState.filter(s => String(s.category || '').toLowerCase().includes('instit')).length;
              const indivCount = shareholdersListState.filter(s => String(s.category || '').toLowerCase().includes('indiv')).length;
              const foreignCount = shareholdersListState.filter(s => String(s.category || '').toLowerCase().includes('foreign')).length;
              const maxCat = Math.max(6, instCount, indivCount, foreignCount);
              const step = Math.ceil(maxCat / 3);
              const topTick = step * 3;
              return (
                <div className="sh-bar-chart-container">
                  {/* Y Axis ticks */}
                  <div className="sh-y-axis">
                    <span>{topTick}</span>
                    <span>{step * 2}</span>
                    <span>{step}</span>
                    <span>0</span>
                  </div>

                  {/* Chart area with gridlines & bars */}
                  <div className="sh-bars-area">
                    <div className="sh-gridline line-6"></div>
                    <div className="sh-gridline line-4"></div>
                    <div className="sh-gridline line-2"></div>
                    <div className="sh-gridline line-0"></div>

                    <div className="sh-bars-columns">
                      <div className="sh-bar-col">
                        <span className="sh-bar-val">{instCount}</span>
                        <div className="sh-bar-fill bar-blue" style={{ height: `${topTick > 0 ? Math.round((instCount / topTick) * 100) : 0}%` }}></div>
                        <span className="sh-bar-lbl">Institutional</span>
                      </div>

                      <div className="sh-bar-col">
                        <span className="sh-bar-val">{indivCount}</span>
                        <div className="sh-bar-fill bar-purple" style={{ height: `${topTick > 0 ? Math.round((indivCount / topTick) * 100) : 0}%` }}></div>
                        <span className="sh-bar-lbl">Individual</span>
                      </div>

                      <div className="sh-bar-col">
                        <span className="sh-bar-val">{foreignCount}</span>
                        <div className="sh-bar-fill bar-orange" style={{ height: `${topTick > 0 ? Math.round((foreignCount / topTick) * 100) : 0}%` }}></div>
                        <span className="sh-bar-lbl">Foreign</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Card 3: Top Shareholders */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <Users size={14} color="#2563eb" />
                <h3>Top Shareholders</h3>
              </div>
            </div>

            <div className="sh-top-list">
              {shareholdersListState.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No shareholder data
                </div>
              ) : (
                [...shareholdersListState]
                  .sort((a, b) => (parseFloat(String(b.ownership || '0').replace(/[^0-9.]/g, '')) || 0) - (parseFloat(String(a.ownership || '0').replace(/[^0-9.]/g, '')) || 0))
                  .slice(0, 5)
                  .map((sh, idx) => {
                    const pctVal = parseFloat(String(sh.ownership || '0').replace(/[^0-9.]/g, '')) || 0;
                    const colors = ['#06b6d4', '#10b981', '#c084fc', '#f97316', '#3b82f6'];
                    return (
                      <div className="sh-top-item" key={sh.id || idx}>
                        <span className="sh-top-name">{sh.name}</span>
                        <div className="sh-top-bar-track">
                          <div className="sh-top-bar-fill" style={{ width: `${Math.min(100, Math.max(4, pctVal))}%`, backgroundColor: colors[idx % colors.length] }}></div>
                        </div>
                        <span className="sh-top-pct">{pctVal.toFixed(1)}%</span>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Shareholder Modal */}
      {isEditModalOpen && (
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
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                Edit Shareholder
              </h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                style={{ border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', padding: '4px', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editForm.name.trim()) return;
                setShareholdersListState((prev) =>
                  prev.map((s) =>
                    s.id === activeShareholder.id
                      ? {
                        ...s,
                        name: editForm.name.trim(),
                        category: editForm.category,
                        type: editForm.type.trim() || s.type,
                        shares: editForm.shares.trim() || s.shares,
                        sharesNum: Number(String(editForm.shares).replace(/[^0-9]/g, '')) || s.sharesNum,
                        ownership: editForm.ownership.trim() || s.ownership,
                        investment: editForm.investment.trim() || s.investment,
                        pan: editForm.pan.trim() || s.pan,
                        country: editForm.country.trim() || s.country,
                        address: editForm.address.trim() || s.address,
                        email: editForm.email.trim() || s.email,
                        phone: editForm.phone.trim() || s.phone,
                        status: editForm.status,
                        lastUpdated: 'Today'
                      }
                      : s
                  )
                );
                setIsEditModalOpen(false);
              }}
              style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Shareholder Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value as any }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', backgroundColor: '#fff' }}
                  >
                    <option value="Individual">Individual</option>
                    <option value="Institutional">Institutional</option>
                    <option value="Foreign">Foreign</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    No. of Shares
                  </label>
                  <input
                    type="text"
                    value={editForm.shares}
                    onChange={(e) => setEditForm((f) => ({ ...f, shares: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as 'Active' | 'Inactive' }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', backgroundColor: '#fff' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Phone
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  style={{ padding: '7px 14px', borderRadius: '7px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#475569', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '7px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#2563eb', color: '#fff', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Document Preview Modal */}
      {previewDoc && (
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
          onClick={() => setPreviewDoc(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '460px',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={16} color="#2563eb" />
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: '#0f172a' }}>
                  {previewDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                style={{ border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', padding: '4px', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '12.5px',
                  color: '#334155',
                  lineHeight: 1.55
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#16a34a', marginBottom: '6px' }}>
                  {previewDoc.meta}
                </div>
                {previewDoc.details}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  style={{ padding: '7px 14px', borderRadius: '7px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#475569', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Shareholder Modal */}
      {showAddModal && (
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
          onClick={() => setShowAddModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '440px',
              padding: '20px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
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
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Add Shareholder</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Register a new shareholder and assign equity holdings</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Shareholder Name</label>
                <input
                  type="text"
                  value={newShareholderForm.name}
                  onChange={(e) => setNewShareholderForm({ ...newShareholderForm, name: e.target.value })}
                  placeholder="Enter shareholder name..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Category</label>
                  <select
                    value={newShareholderForm.category}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, category: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Individual">Individual</option>
                    <option value="Institutional">Institutional</option>
                    <option value="Foreign">Foreign</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Type</label>
                  <input
                    type="text"
                    value={newShareholderForm.type}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, type: e.target.value })}
                    placeholder="e.g. Promoter / Public"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Shares</label>
                  <input
                    type="number"
                    value={newShareholderForm.shares}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, shares: e.target.value })}
                    placeholder="e.g. 1000"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Ownership (%)</label>
                  <input
                    type="text"
                    value={newShareholderForm.ownership}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, ownership: e.target.value })}
                    placeholder="e.g. 5.0%"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Investment (₹ Cr)</label>
                  <input
                    type="text"
                    value={newShareholderForm.investment}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, investment: e.target.value })}
                    placeholder="e.g. 1.50"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Status</label>
                  <select
                    value={newShareholderForm.status}
                    onChange={(e) => setNewShareholderForm({ ...newShareholderForm, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newShareholderForm.name.trim()) return;
                    setNewShareholderForm({ name: '', category: 'Individual', type: '', shares: '', ownership: '', investment: '', status: 'Active' });
                    setShowAddModal(false);
                  }}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Add Shareholder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shareholders;
