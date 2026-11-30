import React, { useState, useEffect } from 'react';
import {
  FileText,
  Hourglass,
  Landmark,
  AlertTriangle,
  Search,
  ChevronDown,
  Calendar,
  Plus,
  X,
  PieChart as PieChartIcon,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Sparkles,
  CheckCircle2,
  MoreVertical
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/PendingTransfers.css';

interface PendingTransferItem {
  id: number;
  transferId: string;
  transferDate: string;
  from: string;
  to: string;
  shares: string;
  shareClass: string;
  type: 'Transfer' | 'Gift' | 'Inheritance';
  status: 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'Rejected' | 'Completed';
  settlementDate: string;
}

const mockPendingTransfers: PendingTransferItem[] = [
  { id: 1, transferId: 'TF-2026-001', transferDate: '24 Sep 2026', from: 'Ramesh Gupta', to: 'Anita Sharma', shares: '25,000', shareClass: 'Equity - A', type: 'Transfer', status: 'Approval', settlementDate: '28 Sep 2026' },
  { id: 2, transferId: 'TF-2026-002', transferDate: '24 Sep 2026', from: 'Sanjay Varma', to: 'Vikram Malhotra', shares: '50,000', shareClass: 'Equity - B', type: 'Transfer', status: 'Verification', settlementDate: '29 Sep 2026' },
  { id: 3, transferId: 'TF-2026-003', transferDate: '23 Sep 2026', from: 'Rajesh Kumar', to: 'Pooja Patel', shares: '10,000', shareClass: 'Preference', type: 'Gift', status: 'Settlement', settlementDate: '25 Sep 2026' },
  { id: 4, transferId: 'TF-2026-004', transferDate: '22 Sep 2026', from: 'Sunrise Ventures', to: 'Deepak Joshi', shares: '30,000', shareClass: 'Equity - A', type: 'Transfer', status: 'Approval', settlementDate: '27 Sep 2026' },
  { id: 5, transferId: 'TF-2026-005', transferDate: '21 Sep 2026', from: 'Sunita Reddy', to: 'Rahul Singhania', shares: '15,000', shareClass: 'Equity - B', type: 'Inheritance', status: 'Overdue', settlementDate: '20 Sep 2026' },
  { id: 6, transferId: 'TF-2026-006', transferDate: '20 Sep 2026', from: 'Priya Mehta', to: 'Amit Shah', shares: '20,000', shareClass: 'Equity - A', type: 'Transfer', status: 'Verification', settlementDate: '26 Sep 2026' },
  { id: 7, transferId: 'TF-2026-007', transferDate: '19 Sep 2026', from: 'Anand Verma', to: 'Divya Krishnan', shares: '12,000', shareClass: 'Equity - C', type: 'Transfer', status: 'Settlement', settlementDate: '24 Sep 2026' },
  { id: 8, transferId: 'TF-2026-008', transferDate: '18 Sep 2026', from: 'Blue Horizon Capital', to: 'Vikram Patel', shares: '40,000', shareClass: 'Preference', type: 'Transfer', status: 'Rejected', settlementDate: '-' },
  { id: 9, transferId: 'TF-2026-009', transferDate: '17 Sep 2026', from: 'Green Future Fund', to: 'Ramesh Gupta', shares: '8,000', shareClass: 'Equity - A', type: 'Transfer', status: 'Completed', settlementDate: '18 Sep 2026' },
  { id: 10, transferId: 'TF-2026-010', transferDate: '16 Sep 2026', from: 'Farm Vantara', to: 'Atirath Traders', shares: '60,000', shareClass: 'Equity - B', type: 'Transfer', status: 'Overdue', settlementDate: '15 Sep 2026' }
];

const PendingTransfers: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('Atirath Holdings');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'rejected' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Transfer Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'documents' | 'history' | 'related'>('details');
  const [selectedTransferId, setSelectedTransferId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const donutBreakdown = [
    { label: 'Settlement', count: 312, pct: '35.0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Approval', count: 214, pct: '24.0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Verification', count: 176, pct: '19.7%', color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Rejected', count: 100, pct: '11.2%', color: '#8b5cf6', bg: '#f3e8ff' },
    { label: 'Overdue', count: 90, pct: '10.1%', color: '#ef4444', bg: '#fee2e2' }
  ];

  // 12 table rows matching categories
  const [transferListState, setTransferListState] = useState<PendingTransferItem[]>(mockPendingTransfers);

  const totalTransfers = transferListState.length;
  const approvalTransfers = transferListState.filter(t => t.status === 'Approval').length;
  const verificationTransfers = transferListState.filter(t => t.status === 'Verification').length;
  const settlementTransfers = transferListState.filter(t => t.status === 'Settlement').length;
  const overdueTransfers = transferListState.filter(t => t.status === 'Overdue').length;

  // Top 5 KPI Cards derived from live transfers
  const kpiData = [
    {
      label: 'Total Pending Transfers',
      value: String(totalTransfers),
      change: '+12%',
      compareText: 'vs last quarter',
      icon: <FileText size={18} strokeWidth={2.4} />,
      colorClass: 'purple',
      trendClass: 'green-trend',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalTransfers),
      change: '+25%',
      compareText: 'vs last quarter',
      icon: <Hourglass size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      trendClass: 'red-trend',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationTransfers),
      change: '+18%',
      compareText: 'vs last quarter',
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      trendClass: 'red-trend',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementTransfers),
      change: '+10%',
      compareText: 'vs last quarter',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      trendClass: 'green-trend',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Transfers',
      value: String(overdueTransfers),
      change: '+67%',
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      trendClass: 'red-trend',
      tabKey: 'overdue' as const
    }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getPendingTransfers(filterStatus)
      .then((data: any) => {
        if (isMounted) {
          if (data?.transfers && Array.isArray(data.transfers) && data.transfers.length > 0) {
            const mapped = data.transfers.map((t: any, idx: number) => ({
              id: t.id || t.number || idx + 1,
              transferId: t.transferId || `TF-2026-${String(idx + 1).padStart(3, '0')}`,
              transferDate: t.transferDate || '24 Sep 2026',
              from: t.fromParty || t.from || 'Ramesh Gupta',
              to: t.toParty || t.to || 'Anita Sharma',
              shares: typeof t.shares === 'number' ? t.shares.toLocaleString('en-IN') : (t.shares || '10,000'),
              shareClass: t.shareClass || 'Equity - A',
              type: t.type || 'Transfer',
              status: t.status || 'Approval',
              settlementDate: t.settlementDate || '-'
            }));
            setTransferListState(mapped);
          } else {
            setTransferListState(mockPendingTransfers);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock transfers:', err);
        if (isMounted) setTransferListState(mockPendingTransfers);
      });
    return () => { isMounted = false; };
  }, [filterStatus, selectedCompany]);

  const handleTabClick = (tabKey: 'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'rejected' | 'completed') => {
    setActiveTab(tabKey);
    if (tabKey === 'all') setFilterStatus('All Status');
    else if (tabKey === 'approval') setFilterStatus('Approval');
    else if (tabKey === 'verification') setFilterStatus('Verification');
    else if (tabKey === 'settlement') setFilterStatus('Settlement');
    else if (tabKey === 'overdue') setFilterStatus('Overdue');
    else if (tabKey === 'rejected') setFilterStatus('Rejected');
    else if (tabKey === 'completed') setFilterStatus('Completed');

    const firstMatch = transferListState.find(item => {
      if (tabKey === 'all') return true;
      if (tabKey === 'approval') return item.status === 'Approval';
      if (tabKey === 'verification') return item.status === 'Verification';
      if (tabKey === 'settlement') return item.status === 'Settlement';
      if (tabKey === 'overdue') return item.status === 'Overdue';
      if (tabKey === 'rejected') return item.status === 'Rejected';
      if (tabKey === 'completed') return item.status === 'Completed';
      return true;
    });
    if (firstMatch && isDetailsOpen) {
      setSelectedTransferId(firstMatch.transferId);
    }
  };

  const filteredList = transferListState.filter(item => {
    // 1. Tab filter
    if (activeTab === 'approval' && item.status !== 'Approval') return false;
    if (activeTab === 'verification' && item.status !== 'Verification') return false;
    if (activeTab === 'settlement' && item.status !== 'Settlement') return false;
    if (activeTab === 'overdue' && item.status !== 'Overdue') return false;
    if (activeTab === 'rejected' && item.status !== 'Rejected') return false;
    if (activeTab === 'completed' && item.status !== 'Completed') return false;

    // 2. Status dropdown (when activeTab is 'all' and user chose a specific status)
    if (activeTab === 'all' && filterStatus !== 'All Status' && item.status !== filterStatus) return false;

    // 3. Company dropdown
    if (filterCompany !== 'All Companies') {
      const compLower = (filterCompany || "").toLowerCase();
      if (!(item.from || '').toLowerCase().includes(compLower) && !(item.to || '').toLowerCase().includes(compLower)) {
        return false;
      }
    }

    // 4. Share class dropdown
    if (filterShareClass !== 'All Share Classes' && item.shareClass !== filterShareClass) {
      return false;
    }

    // 5. Transfer Type dropdown
    if (filterType !== 'All Transfer Types' && item.type !== filterType) {
      return false;
    }

    // 6. Search input query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        (item.transferId || '').toLowerCase().includes(q) ||
        (item.from || '').toLowerCase().includes(q) ||
        (item.to || '').toLowerCase().includes(q) ||
        (item.shares || '').toLowerCase().includes(q) ||
        (item.shareClass || '').toLowerCase().includes(q) ||
        (item.type || '').toLowerCase().includes(q) ||
        (item.status || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const selectedTransfer = selectedTransferId
    ? (filteredList.find(t => t.transferId === selectedTransferId) || transferListState.find(t => t.transferId === selectedTransferId) || null)
    : null;

  const handleSelectRow = (transferId: string) => {
    setSelectedTransferId(transferId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedTransferId('');
  };

  const renderStatusBadge = (status: string) => {
    const cls = (status || "").toLowerCase().replace(/\s+/g, '-');
    return <span className={`ptr-status-pill ${cls}`}>{status}</span>;
  };

  const renderTypeBadge = (type: string) => {
    const cls = (type || "").toLowerCase();
    return <span className={`ptr-type-pill ${cls}`}>{type}</span>;
  };

  return (
    <div className="pending-transfers-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN BODY */}
      <main className="ptr-inner-dashboard">
        {/* Title Row */}
        <div className="ptr-title-row">
          <div className="ptr-title-text">
            <h1>Pending Transfers</h1>
            <p>View and process share transfer requests pending approval, verification or settlement.</p>
          </div>

          <div className="ptr-controls-cluster">
            {/* Company Select */}
            <div style={{ position: 'relative' }}>
              <div
                className="ptr-select-box"
                onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={13} color="#2563eb" />
              </div>
              {showCompanyMenu && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '3px',
                  background: '#ffffff',
                  border: '1px solid #dbeafe',
                  borderRadius: '5px',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.1)',
                  zIndex: 60,
                  minWidth: '160px',
                  overflow: 'hidden'
                }}>
                  {companies.map(c => (
                    <div
                      key={c}
                      onClick={() => { setSelectedCompany(c); setShowCompanyMenu(false); }}
                      style={{
                        padding: '6px 10px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent',
                        color: selectedCompany === c ? '#1d4ed8' : '#334155',
                        fontWeight: selectedCompany === c ? 700 : 400
                      }}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date Range Picker */}
            <div className="ptr-select-box">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#2563eb" />
            </div>

            {/* Initiate Transfer Button */}
            <button className="ptr-initiate-btn">
              <Plus size={14} strokeWidth={2.8} />
              <span>Initiate Transfer</span>
            </button>
          </div>
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="ptr-kpi-strip">
          {kpiData.map((kpi, idx) => (
            <div
              key={idx}
              className="ptr-metric-card"
              style={{ cursor: 'pointer' }}
              title={`Click to filter by ${kpi.label}`}
              onClick={() => handleTabClick(kpi.tabKey)}
            >
              <div className="ptr-metric-header-row">
                <div className={`ptr-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="ptr-metric-text-group">
                  <span className="ptr-metric-lbl">{kpi.label}</span>
                  <span className="ptr-metric-val">{kpi.value}</span>
                </div>
              </div>
              <div className={`ptr-metric-bottom-trend ${kpi.trendClass}`}>
                <span>↑ {kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Main Table & Bottom Charts (Left) + Transfer Details (Right) */}
        <div className="ptr-split-layout">
          {/* LEFT COLUMN */}
          <div className="ptr-left-container">
            {/* Horizontal Tabs */}
            <div className="ptr-tabs-bar">
              <button
                className={`ptr-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => handleTabClick('all')}
              >
                <FileText size={13} />
                <span>All Transfers</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'approval' ? 'active' : ''}`}
                onClick={() => handleTabClick('approval')}
              >
                <Hourglass size={13} />
                <span>Awaiting Approval</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'verification' ? 'active' : ''}`}
                onClick={() => handleTabClick('verification')}
              >
                <Clock size={13} />
                <span>Pending Verification</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'settlement' ? 'active' : ''}`}
                onClick={() => handleTabClick('settlement')}
              >
                <Landmark size={13} />
                <span>Pending Settlement</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'overdue' ? 'active' : ''}`}
                onClick={() => handleTabClick('overdue')}
              >
                <AlertTriangle size={13} />
                <span>Overdue</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'rejected' ? 'active' : ''}`}
                onClick={() => handleTabClick('rejected')}
              >
                <X size={13} />
                <span>Rejected</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                onClick={() => handleTabClick('completed')}
              >
                <CheckCircle2 size={13} />
                <span>Completed</span>
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="ptr-filter-toolbar">
              <div className="ptr-inline-search">
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by transfer ID, from/to, investor, company..."
                />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Companies">All Companies</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="Sunrise Ventures">Sunrise Ventures</option>
                  <option value="Green Future Fund">Green Future Fund</option>
                  <option value="Global Agri Fund">Global Agri Fund</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterShareClass}
                  onChange={(e) => setFilterShareClass(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Share Classes">All Share Classes</option>
                  <option value="Equity - A">Equity - A</option>
                  <option value="Equity - B">Equity - B</option>
                  <option value="Preference">Preference</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Transfer Types">All Transfer Types</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Gift">Gift</option>
                  <option value="Inheritance">Inheritance</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilterStatus(val);
                    if (val === 'All Status') setActiveTab('all');
                    else if (val === 'Approval') setActiveTab('approval');
                    else if (val === 'Verification') setActiveTab('verification');
                    else if (val === 'Settlement') setActiveTab('settlement');
                    else if (val === 'Overdue') setActiveTab('overdue');
                    else if (val === 'Rejected') setActiveTab('rejected');
                    else if (val === 'Completed') setActiveTab('completed');
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Status">All Status</option>
                  <option value="Approval">Approval</option>
                  <option value="Verification">Verification</option>
                  <option value="Settlement">Settlement</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Completed">Completed</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn">
                <Calendar size={11} color="#64748b" />
                <span>Transfer Date</span>
              </div>
            </div>

            {/* Data Table */}
            <div className="ptr-table-card">
              <div className="ptr-table-responsive-wrapper">
                <table className="ptr-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Transfer ID</th>
                      <th>Transfer Date</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Shares</th>
                      <th>Share Class</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Settlement Date</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b', fontSize: '12px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                            <Search size={22} color="#94a3b8" />
                            <span style={{ fontWeight: 600 }}>No transfers found matching current filters</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Try adjusting your search query or tab filter</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredList.map((item, index) => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTransfer?.transferId === item.transferId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.transferId)}
                        >
                          <td>{index + 1}</td>
                          <td
                            className="ptr-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.transferId);
                            }}
                          >
                            {item.transferId}
                          </td>
                          <td>{item.transferDate}</td>
                          <td>{item.from}</td>
                          <td>{item.to}</td>
                          <td>{item.shares}</td>
                          <td>{item.shareClass}</td>
                          <td>{renderTypeBadge(item.type)}</td>
                          <td>{renderStatusBadge(item.status)}</td>
                          <td>{item.settlementDate}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="ptr-action-dots-btn">
                              <MoreVertical size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="ptr-pagination-bar">
                <span>Showing 1 to {filteredList.length} of {activeTab === 'all' && !searchQuery && filterCompany === 'All Companies' ? '892' : filteredList.length} transfers</span>
                <div className="ptr-page-controls">
                  <button className="ptr-page-btn"><ChevronLeft size={11} /></button>
                  <button className="ptr-page-btn active">1</button>
                  <button className="ptr-page-btn">2</button>
                  <button className="ptr-page-btn">3</button>
                  <button className="ptr-page-btn">4</button>
                  <button className="ptr-page-btn">5</button>
                  <span style={{ margin: '0 2px' }}>...</span>
                  <button className="ptr-page-btn">90</button>
                  <button className="ptr-page-btn"><ChevronRight size={11} /></button>
                  <select className="ptr-page-size-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                    <option>50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 2 Charts: Transfers by Status & Transfers Trend */}
            <div className="ptr-bottom-charts-row">
              {/* Donut Chart: Transfers by Status */}
              <div className="ptr-chart-card">
                <div className="ptr-chart-card-header">
                  <div className="ptr-chart-card-title-wrap">
                    <div className="ptr-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChartIcon size={14} />
                    </div>
                    <div>
                      <h4 className="ptr-chart-card-title">Transfers by Status</h4>
                      <p className="ptr-chart-card-subtitle">Distribution across transfer execution pipeline</p>
                    </div>
                  </div>
                  <span className="ptr-chart-count-badge">892 Total</span>
                </div>

                <div className="ptr-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="ptr-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Settlement: 35.0% (96.7) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="11"
                          strokeDasharray="96.7 276.5"
                          strokeDashoffset="0"
                          className="ptr-donut-slice"
                        />
                        {/* Approval: 24.0% (66.3) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="11"
                          strokeDasharray="66.3 276.5"
                          strokeDashoffset="-96.7"
                          className="ptr-donut-slice"
                        />
                        {/* Verification: 19.7% (54.6) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="11"
                          strokeDasharray="54.6 276.5"
                          strokeDashoffset="-163.0"
                          className="ptr-donut-slice"
                        />
                        {/* Rejected: 11.2% (31.0) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#8b5cf6"
                          strokeWidth="11"
                          strokeDasharray="31.0 276.5"
                          strokeDashoffset="-217.6"
                          className="ptr-donut-slice"
                        />
                        {/* Overdue: 10.1% (27.9) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="27.9 276.5"
                          strokeDashoffset="-248.6"
                          className="ptr-donut-slice"
                        />
                      </g>

                      {/* SVG Centered Text */}
                      <text
                        x="60"
                        y="55"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="20"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        892
                      </text>
                      <text
                        x="60"
                        y="71"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="8"
                        fontWeight="700"
                        fill="#64748b"
                        letterSpacing="0.06em"
                      >
                        TRANSFERS
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="ptr-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="ptr-breakdown-card-row">
                        <div className="ptr-breakdown-row-top">
                          <div className="ptr-breakdown-lbl">
                            <span className="ptr-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="ptr-breakdown-name">{item.label}</span>
                          </div>
                          <div className="ptr-breakdown-stat-group">
                            <span className="ptr-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="ptr-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Progress Bar beneath row */}
                        <div className="ptr-breakdown-track">
                          <div
                            className="ptr-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="ptr-donut-footer-insight">
                  <span className="ptr-donut-insight-dot" />
                  <span><strong>Settlement & Approval</strong> represent <strong>59.0%</strong> of all pending transfer volume.</span>
                </div>
              </div>

              {/* Stacked Bar Chart: Transfers Trend */}
              <div className="ptr-chart-card">
                <div className="ptr-chart-card-header">
                  <div className="ptr-chart-card-title-wrap">
                    <div className="ptr-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <BarChart2 size={14} />
                    </div>
                    <div>
                      <h4 className="ptr-chart-card-title">Transfers Trend</h4>
                      <p className="ptr-chart-card-subtitle">Monthly trajectory of transfers by status phase</p>
                    </div>
                  </div>
                  <div className="ptr-chart-legend-row">
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                      Approval
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                      Verification
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#10b981' }} />
                      Settlement
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#8b5cf6' }} />
                      Rejected
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                      Overdue
                    </span>
                  </div>
                </div>

                <div className="ptr-trend-chart-container">
                  <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="trackGradTrans" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.4" />
                      </linearGradient>
                    </defs>

                    {/* Y-axis guidelines */}
                    <line x1="32" y1="16" x2="350" y2="16" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="19" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">200</text>

                    <line x1="32" y1="35" x2="350" y2="35" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="38" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">150</text>

                    <line x1="32" y1="54" x2="350" y2="54" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="57" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">100</text>

                    <line x1="32" y1="73" x2="350" y2="73" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="76" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">50</text>

                    <line x1="32" y1="92" x2="350" y2="92" stroke="#e2e8f0" strokeWidth="1" />
                    <text x="26" y="94.5" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">0</text>

                    {/* Stacked Bars with rounded top, background track & monthly totals */}
                    {/* 1. Apr 2026 (Total: 107) */}
                    <rect x="49" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="62" y="47" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">107</text>
                    <rect x="51" y="80" width="22" height="12" fill="#f59e0b" />
                    <rect x="51" y="71.5" width="22" height="8.5" fill="#3b82f6" />
                    <rect x="51" y="61" width="22" height="10.5" fill="#10b981" />
                    <rect x="51" y="56.5" width="22" height="4.5" fill="#ef4444" />
                    <rect x="51" y="51.5" width="22" height="5" rx="3" fill="#8b5cf6" />
                    <text x="62" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Apr 2026</text>

                    {/* 2. May 2026 (Total: 126) */}
                    <rect x="103" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="116" y="39.5" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">126</text>
                    <rect x="105" y="76" width="22" height="16" fill="#f59e0b" />
                    <rect x="105" y="66.5" width="22" height="9.5" fill="#3b82f6" />
                    <rect x="105" y="55" width="22" height="11.5" fill="#10b981" />
                    <rect x="105" y="49.5" width="22" height="5.5" fill="#ef4444" />
                    <rect x="105" y="44" width="22" height="5.5" rx="3" fill="#8b5cf6" />
                    <text x="116" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">May 2026</text>

                    {/* 3. Jun 2026 (Total: 131) */}
                    <rect x="157" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="170" y="37.5" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">131</text>
                    <rect x="159" y="76" width="22" height="16" fill="#f59e0b" />
                    <rect x="159" y="65.5" width="22" height="10.5" fill="#3b82f6" />
                    <rect x="159" y="53" width="22" height="12.5" fill="#10b981" />
                    <rect x="159" y="47.5" width="22" height="5.5" fill="#ef4444" />
                    <rect x="159" y="42" width="22" height="5.5" rx="3" fill="#8b5cf6" />
                    <text x="170" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jun 2026</text>

                    {/* 4. Jul 2026 (Total: 145) */}
                    <rect x="211" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="224" y="32" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">145</text>
                    <rect x="213" y="73" width="22" height="19" fill="#f59e0b" />
                    <rect x="213" y="61" width="22" height="12" fill="#3b82f6" />
                    <rect x="213" y="48" width="22" height="13" fill="#10b981" />
                    <rect x="213" y="42.5" width="22" height="5.5" fill="#ef4444" />
                    <rect x="213" y="36.5" width="22" height="6" rx="3" fill="#8b5cf6" />
                    <text x="224" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jul 2026</text>

                    {/* 5. Aug 2026 (Total: 162) */}
                    <rect x="265" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="278" y="25.5" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">162</text>
                    <rect x="267" y="70" width="22" height="22" fill="#f59e0b" />
                    <rect x="267" y="57" width="22" height="13" fill="#3b82f6" />
                    <rect x="267" y="43" width="22" height="14" fill="#10b981" />
                    <rect x="267" y="36.5" width="22" height="6.5" fill="#ef4444" />
                    <rect x="267" y="30" width="22" height="6.5" rx="3" fill="#8b5cf6" />
                    <text x="278" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Aug 2026</text>

                    {/* 6. Sep 2026 (Total: 177) */}
                    <rect x="319" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                    <text x="332" y="20.5" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">177</text>
                    <rect x="321" y="66.5" width="22" height="25.5" fill="#f59e0b" />
                    <rect x="321" y="53" width="22" height="13.5" fill="#3b82f6" />
                    <rect x="321" y="38" width="22" height="15" fill="#10b981" />
                    <rect x="321" y="31.5" width="22" height="6.5" fill="#ef4444" />
                    <rect x="321" y="25" width="22" height="6.5" rx="3" fill="#8b5cf6" />
                    <text x="332" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Sep 2026</text>
                  </svg>
                </div>

                {/* Micro Metric Stat Strip to utilize vertical gap */}
                <div className="ptr-trend-stats-strip">
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">6M Pipeline:</span>
                    <span className="chip-val">848 Transfers</span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Growth Rate:</span>
                    <span className="chip-val highlight">+65.4%</span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Peak:</span>
                    <span className="chip-val">Sep (177)</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching left Donut Card */}
                <div className="ptr-donut-footer-insight" style={{ marginTop: 'auto' }}>
                  <span className="ptr-donut-insight-dot" />
                  <span>Transfer pipeline surged by <strong>+65.4%</strong> from 107 in April to <strong>177 transfers</strong> in September, with <strong>Settlement & Approval</strong> leading throughput.</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: TRANSFER DETAILS PANEL */}
          {isDetailsOpen && selectedTransfer && selectedTransfer.transferId && (
            <div className="ptr-details-panel">
              {/* Header */}
              <div className="ptr-details-header">
                <h3>Transfer Details</h3>
                <button
                  type="button"
                  className="ptr-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* TF Profile Card */}
              <div className="ptr-details-summary-card">
                <div className="ptr-avatar-badge">
                  <div className="ptr-avatar-large">TF</div>
                  <div>
                    <div className="ptr-transfer-id-title">{selectedTransfer.transferId}</div>
                    <div className="ptr-transfer-type-subtitle">{selectedTransfer.type} • {selectedTransfer.shareClass}</div>
                    <div className="ptr-created-time-text">Created on {selectedTransfer.transferDate}, 11:20 AM</div>
                  </div>
                </div>
                {renderStatusBadge(selectedTransfer.status)}
              </div>

              {/* Details Tabs */}
              <div className="ptr-details-tabs-bar">
                <button
                  className={`ptr-detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                  onClick={() => setDetailTab('details')}
                >
                  Details
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setDetailTab('documents')}
                >
                  Documents
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'history' ? 'active' : ''}`}
                  onClick={() => setDetailTab('history')}
                >
                  History
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'related' ? 'active' : ''}`}
                  onClick={() => setDetailTab('related')}
                >
                  Related Transactions
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="ptr-details-content-body">
                {/* 1. Transfer Information */}
                <div className="ptr-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Transfer Information</span>
                </div>

                <table className="ptr-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Transfer ID</td>
                      <td className="value-td">{selectedTransfer.transferId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Type</td>
                      <td className="value-td">{selectedTransfer.type}</td>
                    </tr>
                    <tr>
                      <td className="label-td">From</td>
                      <td className="value-td">{selectedTransfer.from}</td>
                    </tr>
                    <tr>
                      <td className="label-td">To</td>
                      <td className="value-td">{selectedTransfer.to}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Shares</td>
                      <td className="value-td">{selectedTransfer.shares}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedTransfer.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">150</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedTransfer.shares ? (parseInt(selectedTransfer.shares.replace(/,/g, '')) * 150).toLocaleString('en-IN') : '15,00,000'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Transfer Date</td>
                      <td className="value-td">{selectedTransfer.transferDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Proposed Settlement</td>
                      <td className="value-td">{selectedTransfer.settlementDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedTransfer.status)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Approval Workflow */}
                <div className="ptr-section-title">
                  <CheckCircle2 size={13} color="#2563eb" />
                  <span>Approval Workflow</span>
                </div>

                <div className="ptr-workflow-list">
                  {/* Step 1: Initiated */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node done">
                        <CheckCircle2 size={13} />
                      </div>
                      <span>Initiated</span>
                      <FileText size={11} color="#64748b" />
                    </div>
                    <div className="ptr-workflow-date">29 Sep 2026, 11:20 AM</div>
                  </div>

                  {/* Step 2: Compliance Review */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node active-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Compliance Review</span>
                    </div>
                    <span className="ptr-workflow-status-pill pending">Pending</span>
                  </div>

                  {/* Step 3: Risk Approval */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Risk Approval</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>

                  {/* Step 4: Final Approval */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Final Approval</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>

                  {/* Step 5: Settlement */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Settlement</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>
                </div>

                {/* 3. Additional Information */}
                <div className="ptr-section-title">
                  <Layers size={13} color="#2563eb" />
                  <span>Additional Information</span>
                </div>

                <table className="ptr-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Reason</td>
                      <td className="value-td">Secondary Sale</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">Rakesh Kumar</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">29 Sep 2026, 11:20 AM</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons Footer */}
              <div className="ptr-action-buttons-footer">
                <button className="ptr-btn-approve">Approve</button>
                <button className="ptr-btn-reject">Reject</button>
                <button className="ptr-btn-request-info">Request Info</button>
                <button className="ptr-btn-more">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PendingTransfers;
