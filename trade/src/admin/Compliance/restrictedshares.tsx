import React, { useState, useEffect } from 'react';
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
import { adminComplianceApi } from '../adminApi';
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

const mockRestrictedShares: RestrictedShareItem[] = [
  {
    id: 1,
    shareId: 'RST-1042',
    shareholder: 'Ramesh Kumar',
    initials: 'RK',
    entity: 'Atirath Holdings',
    shareClass: 'Equity Shares (ES)',
    shares: '4,00,000',
    noOfShares: 400000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1042',
    restrictionType: 'Lock-in',
    restrictionReason: 'Statutory Promoter Lock-in',
    fromDate: '01 Apr 2026',
    toDate: '31 Mar 2029',
    status: 'Active',
    reason: 'Pre-IPO promoter mandatory statutory lock-in period',
    applicableTo: 'All Transactions',
    createdBy: 'Compliance Officer',
    createdOn: '01 Apr 2026',
    shareholderType: 'Promoter',
    pan: 'ABCPK1234F'
  },
  {
    id: 2,
    shareId: 'RST-1043',
    shareholder: 'Sunrise Ventures Pvt Ltd',
    initials: 'SV',
    entity: 'Farm Vantara',
    shareClass: 'Equity - A',
    shares: '3,00,000',
    noOfShares: 300000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1043',
    restrictionType: 'Regulatory Hold',
    restrictionReason: 'SEBI Regulatory Review Hold',
    fromDate: '15 May 2026',
    toDate: '15 Nov 2026',
    status: 'Active',
    reason: 'Holding under review following subsidiary restructuring',
    applicableTo: 'Sales & Transfers',
    createdBy: 'Surveillance Head',
    createdOn: '15 May 2026',
    shareholderType: 'Corporate Entity',
    pan: 'U72900TG2020PTC'
  },
  {
    id: 3,
    shareId: 'RST-1044',
    shareholder: 'Priya Mehta',
    initials: 'PM',
    entity: 'Atirath Technologies',
    shareClass: 'Equity - B',
    shares: '2,00,000',
    noOfShares: 200000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1044',
    restrictionType: 'Promoter Lock-in',
    restrictionReason: 'Promoter Minimum Contribution',
    fromDate: '01 Jan 2025',
    toDate: '31 Dec 2027',
    status: 'Active',
    reason: 'Promoter quota non-transferable lock-in under ICDR regulations',
    applicableTo: 'Transfer & Pledge',
    createdBy: 'Chief Compliance Officer',
    createdOn: '01 Jan 2025',
    shareholderType: 'Director / KMP',
    pan: 'BZMPM9876K'
  },
  {
    id: 4,
    shareId: 'RST-1045',
    shareholder: 'Anand Verma',
    initials: 'AV',
    entity: 'Atirath Traders',
    shareClass: 'Equity - C',
    shares: '1,50,000',
    noOfShares: 150000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1045',
    restrictionType: 'Employee ESOP',
    restrictionReason: 'ESOP Vesting Schedule Cliff',
    fromDate: '01 Jun 2026',
    toDate: '31 May 2027',
    status: 'Active',
    reason: 'Mandatory 1-year cliff lock-in following ESOP exercise',
    applicableTo: 'Open Market Sales',
    createdBy: 'HR / Compensation Head',
    createdOn: '01 Jun 2026',
    shareholderType: 'Employee',
    pan: 'CGHPA5432L'
  },
  {
    id: 5,
    shareId: 'RST-1046',
    shareholder: 'Vikram Patel',
    initials: 'VP',
    entity: 'Sunrise Ventures',
    shareClass: 'Equity - A',
    shares: '1,00,000',
    noOfShares: 100000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1046',
    restrictionType: 'Litigation Hold',
    restrictionReason: 'Pending Commercial Arbitration',
    fromDate: '10 Jul 2026',
    toDate: '10 Jul 2027',
    status: 'Under Review',
    reason: 'Interim stay on share disposal by High Court arbitral tribunal',
    applicableTo: 'All Disposals',
    createdBy: 'Legal Counsel',
    createdOn: '10 Jul 2026',
    shareholderType: 'Individual Investor',
    pan: 'DFGPP8765M'
  },
  {
    id: 6,
    shareId: 'RST-1047',
    shareholder: 'Blue Horizon Capital',
    initials: 'BH',
    entity: 'Atirath Holdings',
    shareClass: 'Preference',
    shares: '50,000',
    noOfShares: 50000,
    faceValue: '₹ 100',
    certificateNo: 'CERT-1047',
    restrictionType: 'Court Order',
    restrictionReason: 'Commercial Court Attachment Order',
    fromDate: '20 Aug 2026',
    toDate: '20 Feb 2027',
    status: 'Active',
    reason: 'Attachment order pending settlement in commercial suit #CS-2026-104',
    applicableTo: 'All Corporate Actions',
    createdBy: 'Legal Compliance Officer',
    createdOn: '20 Aug 2026',
    shareholderType: 'Institutional Fund',
    pan: 'U65990MH2019PTC'
  },
  {
    id: 7,
    shareId: 'RST-1048',
    shareholder: 'Sunita Reddy',
    initials: 'SR',
    entity: 'Green Future Fund',
    shareClass: 'Equity Shares (ES)',
    shares: '80,000',
    noOfShares: 80000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1048',
    restrictionType: 'Lock-in',
    restrictionReason: 'Secondary Block Deal Lock-in',
    fromDate: '15 Sep 2026',
    toDate: '15 Oct 2026',
    status: 'Active',
    reason: 'Contractual 30-day block trade lock-in agreement',
    applicableTo: 'Block Transfers',
    createdBy: 'Merchant Banker',
    createdOn: '15 Sep 2026',
    shareholderType: 'Individual Investor',
    pan: 'FGHPS2345N'
  },
  {
    id: 8,
    shareId: 'RST-1049',
    shareholder: 'Deepak Joshi',
    initials: 'DJ',
    entity: 'Farm Vantara',
    shareClass: 'Equity - B',
    shares: '70,000',
    noOfShares: 70000,
    faceValue: '₹ 10',
    certificateNo: 'CERT-1049',
    restrictionType: 'Regulatory Hold',
    restrictionReason: 'KYC Document Validation Hold',
    fromDate: '01 Sep 2026',
    toDate: '01 Oct 2026',
    status: 'Under Review',
    reason: 'Temporary restriction pending submission of updated beneficial ownership form',
    applicableTo: 'Trading & Corporate Actions',
    createdBy: 'KYC Desk Officer',
    createdOn: '01 Sep 2026',
    shareholderType: 'Individual Investor',
    pan: 'JKLPD6789P'
  }
];

// Donut Chart: Restricted Shares by Type
const typeDistributionData = [
  { name: 'Lock-in', value: 400000, percent: '33.3%', count: '4,00,000', color: '#f87171' },
  { name: 'Regulatory Hold', value: 300000, percent: '25.0%', count: '3,00,000', color: '#f59e0b' },
  { name: 'Promoter Lock-in', value: 200000, percent: '16.7%', count: '2,00,000', color: '#ea580c' },
  { name: 'Employee ESOP', value: 150000, percent: '12.5%', count: '1,50,000', color: '#3b82f6' },
  { name: 'Litigation Hold', value: 100000, percent: '8.3%', count: '1,00,000', color: '#8b5cf6' },
  { name: 'Others', value: 50000, percent: '4.2%', count: '50,000', color: '#10b981' }
];

// Stacked Bar Chart: Restriction Expiry Timeline
const expiryTimelineData = [
  { month: 'Oct 2026', temp: 80, perm: 20 },
  { month: 'Nov 2026', temp: 50, perm: 0 },
  { month: 'Dec 2026', temp: 110, perm: 25 },
  { month: 'Jan 2027', temp: 45, perm: 15 },
  { month: 'Feb 2027', temp: 110, perm: 30 },
  { month: 'Mar 2027', temp: 40, perm: 15 }
];

const RestrictedShares: React.FC = () => {
  const navigate = useNavigate();
  // Control states
  const [selectedEntity] = useState('Atirath Holdings');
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
  const [sharesList, setSharesList] = useState<RestrictedShareItem[]>(mockRestrictedShares);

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
            setSharesList(mockRestrictedShares);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, using mock data:', err);
        if (isMounted) setSharesList(mockRestrictedShares);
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
            <div className="rs-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="rs-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="rs-restrict-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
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
                <span>↑ +20%</span>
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
                <span>↑ +50%</span>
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
                <span>↓ -25%</span>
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

            <div className="rs-filter-date-wrapper">
              <button 
                className={`rs-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Restriction Date"
              >
                <Calendar size={13} color="#64748b" />
                <span>Restriction Date</span>
              </button>

              {showDatePicker && (
                <div className="rs-date-popup">
                  <div className="rs-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                  <div className="rs-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                  <div className="rs-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                  <div className="rs-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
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
                      <th>#</th>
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
                          <td>{row.id}</td>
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
                <span className="rs-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {sharesList.length} restricted shares</span>
                <div className="rs-pagination-controls">
                  <div className="rs-page-numbers">
                    <button className="rs-page-btn">&lt;</button>
                    <button className="rs-page-btn active">1</button>
                    <button className="rs-page-btn">2</button>
                    <button className="rs-page-btn">3</button>
                    <button className="rs-page-btn">&gt;</button>
                  </div>

                  <select className="rs-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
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
                          innerRadius={42}
                          outerRadius={65}
                          paddingAngle={2}
                        >
                          {typeDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>12,00,000</div>
                      <div style={{ fontSize: 8.5, color: '#64748b', whiteSpace: 'nowrap' }}>Restricted Shares</div>
                    </div>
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
                    <span className={`rs-badge ${
                      selectedShare.status === 'Active' ? 'status-active' :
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
                          <span className={`rs-badge ${
                            selectedShare.status === 'Active' ? 'status-active' :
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
    </div>
  );
};

export default RestrictedShares;
