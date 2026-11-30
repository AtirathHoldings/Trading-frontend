import React, { useState, useEffect } from 'react';
import {
  Hourglass,
  FileCheck,
  Clock,
  Landmark,
  AlertTriangle,
  Search,
  ChevronDown,
  Calendar,
  Plus,
  X,
  FileText,
  PieChart as PieChartIcon,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Lock,
  MoreVertical,
  Layers
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/PendingTrades.css';

interface PendingTradeItem {
  id: number;
  tradeId: string;
  tradeDate: string;
  company: string;
  shareClass: string;
  investor: string;
  type: 'Buy' | 'Sell' | 'Transfer';
  qty: string;
  value: string;
  status: 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'On Hold';
  pendingSince: string;
  isRedDays?: boolean;
}

const mockPendingTrades: PendingTradeItem[] = [
  { id: 1, tradeId: 'TRD-2026-001', tradeDate: '24 Sep 2026', company: 'Atirath Holdings', shareClass: 'Equity - A', investor: 'Rajesh Kumar', type: 'Buy', qty: '15,000', value: '₹ 15,00,000', status: 'Approval', pendingSince: '1 day' },
  { id: 2, tradeId: 'TRD-2026-002', tradeDate: '24 Sep 2026', company: 'Farm Vantara', shareClass: 'Equity - B', investor: 'Sunrise Ventures', type: 'Sell', qty: '40,000', value: '₹ 40,00,000', status: 'Verification', pendingSince: '2 days' },
  { id: 3, tradeId: 'TRD-2026-003', tradeDate: '23 Sep 2026', company: 'Atirath Technologies', shareClass: 'Preference', investor: 'Priya Mehta', type: 'Buy', qty: '10,000', value: '₹ 10,00,000', status: 'Settlement', pendingSince: '3 days' },
  { id: 4, tradeId: 'TRD-2026-004', tradeDate: '22 Sep 2026', company: 'Atirath Traders', shareClass: 'Equity - C', investor: 'Anand Verma', type: 'Sell', qty: '8,000', value: '₹ 8,00,000', status: 'Approval', pendingSince: '2 days' },
  { id: 5, tradeId: 'TRD-2026-005', tradeDate: '21 Sep 2026', company: 'Sunrise Ventures', shareClass: 'Equity - A', investor: 'Vikram Patel', type: 'Buy', qty: '25,000', value: '₹ 25,00,000', status: 'Overdue', pendingSince: '5 days', isRedDays: true },
  { id: 6, tradeId: 'TRD-2026-006', tradeDate: '20 Sep 2026', company: 'Green Future Fund', shareClass: 'Equity - B', investor: 'Sunita Reddy', type: 'Sell', qty: '12,000', value: '₹ 12,00,000', status: 'Verification', pendingSince: '3 days' },
  { id: 7, tradeId: 'TRD-2026-007', tradeDate: '19 Sep 2026', company: 'Atirath Holdings', shareClass: 'Equity - A', investor: 'Deepak Joshi', type: 'Buy', qty: '30,000', value: '₹ 30,00,000', status: 'Settlement', pendingSince: '4 days' },
  { id: 8, tradeId: 'TRD-2026-008', tradeDate: '18 Sep 2026', company: 'Farm Vantara', shareClass: 'Equity - B', investor: 'Rahul Singhania', type: 'Sell', qty: '18,000', value: '₹ 18,00,000', status: 'Approval', pendingSince: '1 day' },
  { id: 9, tradeId: 'TRD-2026-009', tradeDate: '17 Sep 2026', company: 'Atirath Technologies', shareClass: 'Preference', investor: 'Amit Shah', type: 'Buy', qty: '20,000', value: '₹ 20,00,000', status: 'On Hold', pendingSince: '6 days', isRedDays: true },
  { id: 10, tradeId: 'TRD-2026-010', tradeDate: '16 Sep 2026', company: 'Atirath Traders', shareClass: 'Equity - C', investor: 'Divya Krishnan', type: 'Buy', qty: '5,000', value: '₹ 5,00,000', status: 'Overdue', pendingSince: '7 days', isRedDays: true }
];

const PendingTrades: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('Atirath Holdings');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'onhold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Trade Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'history' | 'documents' | 'related'>('details');
  const [selectedTradeId, setSelectedTradeId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const [tradeListState, setTradeListState] = useState<PendingTradeItem[]>(mockPendingTrades);

  const totalTrades = tradeListState.length;
  const approvalCount = tradeListState.filter(t => t.status === 'Approval').length;
  const verificationCount = tradeListState.filter(t => t.status === 'Verification').length;
  const settlementCount = tradeListState.filter(t => t.status === 'Settlement').length;
  const overdueCount = tradeListState.filter(t => t.status === 'Overdue').length;

  const donutBreakdown = [
    { label: 'Settlement', count: settlementCount, pct: totalTrades ? `${((settlementCount / totalTrades) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Approval', count: approvalCount, pct: totalTrades ? `${((approvalCount / totalTrades) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Verification', count: verificationCount, pct: totalTrades ? `${((verificationCount / totalTrades) * 100).toFixed(1)}%` : '0%', color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Overdue', count: overdueCount, pct: totalTrades ? `${((overdueCount / totalTrades) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' }
  ];

  // Top 5 KPI Cards derived from live trades
  const kpiData = [
    {
      label: 'Total Pending Trades',
      value: String(totalTrades),
      change: '+28%',
      compareText: 'vs last quarter',
      icon: <Hourglass size={16} strokeWidth={2.4} />,
      colorClass: 'blue',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalCount),
      change: '+20%',
      compareText: 'vs last quarter',
      icon: <FileCheck size={16} strokeWidth={2.4} />,
      colorClass: 'red-light',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationCount),
      change: '+33%',
      compareText: 'vs last quarter',
      icon: <Clock size={16} strokeWidth={2.4} />,
      colorClass: 'amber',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementCount),
      change: '+35%',
      compareText: 'vs last quarter',
      icon: <Landmark size={16} strokeWidth={2.4} />,
      colorClass: 'green',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Trades',
      value: String(overdueCount),
      change: '+67%',
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={16} strokeWidth={2.4} />,
      colorClass: 'rose',
      tabKey: 'overdue' as const
    }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getPendingTrades(searchQuery, filterStatus)
      .then((data: any) => {
        if (isMounted) {
          if (data?.trades && Array.isArray(data.trades) && data.trades.length > 0) {
            const mapped = data.trades.map((t: any, idx: number) => ({
              id: t.id || t.number || idx + 1,
              tradeId: t.tradeId || `TRD-2026-${String(idx + 1).padStart(3, '0')}`,
              tradeDate: t.tradeDate || '24 Sep 2026',
              company: t.company || 'Atirath Holdings',
              shareClass: t.shareClass || 'Equity - A',
              investor: t.investor || 'Investor',
              type: t.type || 'Buy',
              qty: typeof t.qtyOrShares === 'number' ? t.qtyOrShares.toLocaleString('en-IN') : (t.qtyOrShares || t.qty || '10,000'),
              value: typeof t.value === 'number' ? t.value.toLocaleString('en-IN') : (t.value || '₹ 10,00,000'),
              status: t.status || 'Approval',
              pendingSince: t.pendingSince || '1 day',
              isRedDays: (t.status || '').toLowerCase().includes('overdue')
            }));
            setTradeListState(mapped);
          } else {
            setTradeListState(mockPendingTrades);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock trades:', err);
        if (isMounted) setTradeListState(mockPendingTrades);
      });
    return () => { isMounted = false; };
  }, [searchQuery, filterStatus, selectedCompany]);

  const handleTabClick = (tabKey: 'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'onhold') => {
    setActiveTab(tabKey);
    if (tabKey === 'all') setFilterStatus('All Status');
    else if (tabKey === 'approval') setFilterStatus('Approval');
    else if (tabKey === 'verification') setFilterStatus('Verification');
    else if (tabKey === 'settlement') setFilterStatus('Settlement');
    else if (tabKey === 'overdue') setFilterStatus('Overdue');
    else if (tabKey === 'onhold') setFilterStatus('On Hold');

    const firstMatch = tradeListState.find(item => {
      if (tabKey === 'all') return true;
      if (tabKey === 'approval') return item.status === 'Approval';
      if (tabKey === 'verification') return item.status === 'Verification';
      if (tabKey === 'settlement') return item.status === 'Settlement';
      if (tabKey === 'overdue') return item.status === 'Overdue';
      if (tabKey === 'onhold') return item.status === 'On Hold';
      return true;
    });
    if (firstMatch && isDetailsOpen) {
      setSelectedTradeId(firstMatch.tradeId);
    }
  };

  const filteredTrades = tradeListState.filter(item => {
    if (activeTab === 'approval' && item.status !== 'Approval') return false;
    if (activeTab === 'verification' && item.status !== 'Verification') return false;
    if (activeTab === 'settlement' && item.status !== 'Settlement') return false;
    if (activeTab === 'overdue' && item.status !== 'Overdue') return false;
    if (activeTab === 'onhold' && item.status !== 'On Hold') return false;

    if (activeTab === 'all' && filterStatus !== 'All Status' && item.status !== filterStatus) return false;

    if (filterCompany !== 'All Companies' && item.company !== filterCompany) return false;
    if (filterShareClass !== 'All Share Classes' && item.shareClass !== filterShareClass) return false;
    if (filterType !== 'All Trade Types' && item.type !== filterType) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        (item.tradeId || '').toLowerCase().includes(q) ||
        (item.company || '').toLowerCase().includes(q) ||
        (item.investor || '').toLowerCase().includes(q) ||
        (item.shareClass || '').toLowerCase().includes(q) ||
        (item.type || '').toLowerCase().includes(q) ||
        (item.status || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const selectedTrade = selectedTradeId
    ? (filteredTrades.find(t => t.tradeId === selectedTradeId) || tradeListState.find(t => t.tradeId === selectedTradeId) || null)
    : null;

  const handleSelectRow = (tradeId: string) => {
    setSelectedTradeId(tradeId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedTradeId('');
  };

  const renderStatusBadge = (status: string) => {
    const cls = (status || "").toLowerCase().replace(/\s+/g, '-');
    return <span className={`pt-status-pill ${cls}`}>{status}</span>;
  };

  const renderTypeBadge = (type: string) => {
    const cls = (type || "").toLowerCase();
    return <span className={`pt-type-pill ${cls}`}>{type}</span>;
  };

  return (
    <div className="pending-trades-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. BODY CONTENT */}
      <main className="pt-inner-dashboard">
        {/* Dashboard Title & Top Right Controls */}
        <div className="pt-title-row">
          <div className="pt-title-text">
            <h1>Pending Trades</h1>
            <p>View and process trades pending approval, settlement or additional verification.</p>
          </div>

          <div className="pt-controls-cluster">
            {/* Company Select */}
            <div style={{ position: 'relative' }}>
              <div
                className="pt-select-box"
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

            {/* Date Range Button */}
            <div className="pt-select-box">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#2563eb" />
            </div>

            {/* Add Trade Button */}
            <button className="pt-add-trade-btn">
              <Plus size={14} strokeWidth={2.8} />
              <span>Add Trade</span>
            </button>
          </div>
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="pt-kpi-strip">
          {kpiData.map((kpi, idx) => (
            <div
              key={idx}
              className="pt-metric-card"
              style={{ cursor: 'pointer' }}
              title={`Click to filter by ${kpi.label}`}
              onClick={() => handleTabClick(kpi.tabKey)}
            >
              <div className="pt-metric-header-row">
                <div className={`pt-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="pt-metric-text-group">
                  <span className="pt-metric-lbl">{kpi.label}</span>
                  <span className="pt-metric-val">{kpi.value}</span>
                </div>
              </div>
              <div className="pt-metric-bottom-trend red-trend">
                <span>↑ {kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. MAIN SPLIT CONTENT: Main Data Table + Trade Details Right Panel */}
        <div className="pt-split-layout">
          {/* LEFT COLUMN: Tabs + Filters + Table + Bottom 2 Charts */}
          <div className="pt-left-container">
            {/* Horizontal Tabs Bar */}
            <div className="pt-tabs-bar">
              <button
                className={`pt-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => handleTabClick('all')}
              >
                <FileText size={13} />
                <span>All Pending Trades</span>
              </button>
              <button
                className={`pt-tab-btn ${activeTab === 'approval' ? 'active' : ''}`}
                onClick={() => handleTabClick('approval')}
              >
                <FileCheck size={13} />
                <span>Awaiting Approval</span>
              </button>
              <button
                className={`pt-tab-btn ${activeTab === 'verification' ? 'active' : ''}`}
                onClick={() => handleTabClick('verification')}
              >
                <Clock size={13} />
                <span>Pending Verification</span>
              </button>
              <button
                className={`pt-tab-btn ${activeTab === 'settlement' ? 'active' : ''}`}
                onClick={() => handleTabClick('settlement')}
              >
                <Landmark size={13} />
                <span>Pending Settlement</span>
              </button>
              <button
                className={`pt-tab-btn ${activeTab === 'overdue' ? 'active' : ''}`}
                onClick={() => handleTabClick('overdue')}
              >
                <AlertTriangle size={13} />
                <span>Overdue</span>
              </button>
              <button
                className={`pt-tab-btn ${activeTab === 'onhold' ? 'active' : ''}`}
                onClick={() => handleTabClick('onhold')}
              >
                <Lock size={13} />
                <span>On Hold</span>
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="pt-filter-toolbar">
              <div className="pt-inline-search">
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by trade ID, company, investor, ISIN, share class..."
                />
              </div>

              <div className="pt-filter-dropdown-btn" style={{ position: 'relative' }}>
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

              <div className="pt-filter-dropdown-btn" style={{ position: 'relative' }}>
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

              <div className="pt-filter-dropdown-btn" style={{ position: 'relative' }}>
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
                  <option value="All Trade Types">All Trade Types</option>
                  <option value="Buy">Buy</option>
                  <option value="Sell">Sell</option>
                  <option value="Transfer">Transfer</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="pt-filter-dropdown-btn" style={{ position: 'relative' }}>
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
                    else if (val === 'On Hold') setActiveTab('onhold');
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
                  <option value="On Hold">On Hold</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="pt-filter-dropdown-btn">
                <Calendar size={11} color="#64748b" />
                <span>Trade Date</span>
              </div>
            </div>

            {/* Data Table Card */}
            <div className="pt-table-card">
              <div className="pt-table-responsive-wrapper">
                <table className="pt-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Trade ID</th>
                      <th>Trade Date</th>
                      <th>Company</th>
                      <th>Share Class</th>
                      <th>Investor</th>
                      <th>Type</th>
                      <th>Qty / Shares</th>
                      <th>Value (₹)</th>
                      <th>Status</th>
                      <th>Pending Since</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrades.length === 0 ? (
                      <tr>
                        <td colSpan={12} style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b', fontSize: '12px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                            <Search size={22} color="#94a3b8" />
                            <span style={{ fontWeight: 600 }}>No pending trades found matching current filters</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Try adjusting your search query or tab filter</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredTrades.map((item, index) => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTrade?.tradeId === item.tradeId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.tradeId)}
                        >
                          <td>{index + 1}</td>
                          <td
                            className="pt-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.tradeId);
                            }}
                          >
                            {item.tradeId}
                          </td>
                          <td>{item.tradeDate}</td>
                          <td>{item.company}</td>
                          <td>{item.shareClass}</td>
                          <td>{item.investor}</td>
                          <td>{renderTypeBadge(item.type)}</td>
                          <td>{item.qty}</td>
                          <td className="pt-strong-col">{item.value}</td>
                          <td>{renderStatusBadge(item.status)}</td>
                          <td className={`pt-pending-days ${item.isRedDays ? 'red' : ''}`}>{item.pendingSince}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="pt-action-dots-btn">
                              <MoreVertical size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination */}
              <div className="pt-pagination-bar">
                <span>Showing 1 to {filteredTrades.length} of {activeTab === 'all' && !searchQuery && filterCompany === 'All Companies' ? '156' : filteredTrades.length} pending trades</span>
                <div className="pt-page-controls">
                  <button className="pt-page-btn"><ChevronLeft size={11} /></button>
                  <button className="pt-page-btn active">1</button>
                  <button className="pt-page-btn">2</button>
                  <button className="pt-page-btn">3</button>
                  <button className="pt-page-btn">4</button>
                  <button className="pt-page-btn">5</button>
                  <span style={{ margin: '0 2px' }}>...</span>
                  <button className="pt-page-btn">16</button>
                  <button className="pt-page-btn"><ChevronRight size={11} /></button>
                  <select className="pt-page-size-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                    <option>50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 2 Charts: Pending Trades by Status + Pending Trades Trend */}
            <div className="pt-bottom-charts-row">
              {/* Donut Chart: Pending Trades by Status */}
              <div className="pt-chart-card">
                <div className="pt-chart-card-header">
                  <div className="pt-chart-card-title-wrap">
                    <div className="pt-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChartIcon size={14} />
                    </div>
                    <div>
                      <h4 className="pt-chart-card-title">Pending Trades by Status</h4>
                      <p className="pt-chart-card-subtitle">Distribution across trade pipeline lifecycle</p>
                    </div>
                  </div>
                  <span className="pt-chart-count-badge">156 Total</span>
                </div>

                <div className="pt-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="pt-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Approval: 30.8% (85.1) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="11"
                          strokeDasharray="85.1 276.5"
                          strokeDashoffset="0"
                          className="pt-donut-slice"
                        />
                        {/* Settlement: 33.3% (92.2) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="11"
                          strokeDasharray="92.2 276.5"
                          strokeDashoffset="-85.1"
                          className="pt-donut-slice"
                        />
                        {/* Verification: 23.1% (63.8) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="11"
                          strokeDasharray="63.8 276.5"
                          strokeDashoffset="-177.3"
                          className="pt-donut-slice"
                        />
                        {/* Overdue: 12.8% (35.4) */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="35.4 276.5"
                          strokeDashoffset="-241.1"
                          className="pt-donut-slice"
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
                        156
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
                        TRADES
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="pt-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="pt-breakdown-card-row">
                        <div className="pt-breakdown-row-top">
                          <div className="pt-breakdown-lbl">
                            <span className="pt-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="pt-breakdown-name">{item.label}</span>
                          </div>
                          <div className="pt-breakdown-stat-group">
                            <span className="pt-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="pt-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Progress Bar beneath row */}
                        <div className="pt-breakdown-track">
                          <div
                            className="pt-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="pt-donut-footer-insight">
                  <span className="pt-donut-insight-dot" />
                  <span><strong>Settlement & Approval</strong> account for <strong>64.1%</strong> of all pending trades.</span>
                </div>
              </div>

              {/* Stacked Bar Chart: Pending Trades Trend */}
              <div className="pt-chart-card">
                <div className="pt-chart-card-header">
                  <div className="pt-chart-card-title-wrap">
                    <div className="pt-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <BarChart2 size={14} />
                    </div>
                    <div>
                      <h4 className="pt-chart-card-title">Pending Trades Trend</h4>
                      <p className="pt-chart-card-subtitle">Monthly progression of trades awaiting completion</p>
                    </div>
                  </div>
                  <div className="pt-chart-legend-row">
                    <span className="pt-legend-item">
                      <span className="pt-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                      Approval
                    </span>
                    <span className="pt-legend-item">
                      <span className="pt-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                      Verification
                    </span>
                    <span className="pt-legend-item">
                      <span className="pt-legend-dot" style={{ backgroundColor: '#10b981' }} />
                      Settlement
                    </span>
                    <span className="pt-legend-item">
                      <span className="pt-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                      Overdue
                    </span>
                  </div>
                </div>

                <div className="pt-trend-chart-container">
                  <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="trackGradTrades" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.4" />
                      </linearGradient>
                    </defs>

                    {/* Y-axis guidelines */}
                    <line x1="32" y1="16" x2="350" y2="16" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="19" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">80</text>

                    <line x1="32" y1="35" x2="350" y2="35" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="38" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">60</text>

                    <line x1="32" y1="54" x2="350" y2="54" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="57" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">40</text>

                    <line x1="32" y1="73" x2="350" y2="73" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="26" y="76" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">20</text>

                    <line x1="32" y1="92" x2="350" y2="92" stroke="#e2e8f0" strokeWidth="1" />
                    <text x="26" y="94.5" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">0</text>

                    {/* Stacked Bars with rounded top, background track & monthly totals */}
                    {/* 1. Apr 2026 (Total: 30) */}
                    <rect x="49" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="62" y="58" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">30</text>
                    <rect x="51" y="80.5" width="22" height="11.5" fill="#f59e0b" />
                    <rect x="51" y="74.8" width="22" height="5.7" fill="#3b82f6" />
                    <rect x="51" y="67.2" width="22" height="7.6" fill="#10b981" />
                    <rect x="51" y="63.2" width="22" height="4" rx="3" fill="#ef4444" />
                    <text x="62" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Apr 2026</text>

                    {/* 2. May 2026 (Total: 38) */}
                    <rect x="103" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="116" y="50.8" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">38</text>
                    <rect x="105" y="76.8" width="22" height="15.2" fill="#f59e0b" />
                    <rect x="105" y="70.15" width="22" height="6.65" fill="#3b82f6" />
                    <rect x="105" y="60.65" width="22" height="9.5" fill="#10b981" />
                    <rect x="105" y="55.85" width="22" height="4.8" rx="3" fill="#ef4444" />
                    <text x="116" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">May 2026</text>

                    {/* 3. Jun 2026 (Total: 40) */}
                    <rect x="157" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="170" y="49" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">40</text>
                    <rect x="159" y="77.75" width="22" height="14.25" fill="#f59e0b" />
                    <rect x="159" y="69.2" width="22" height="8.55" fill="#3b82f6" />
                    <rect x="159" y="59.7" width="22" height="9.5" fill="#10b981" />
                    <rect x="159" y="54" width="22" height="5.7" rx="3" fill="#ef4444" />
                    <text x="170" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jun 2026</text>

                    {/* 4. Jul 2026 (Total: 46) */}
                    <rect x="211" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="224" y="43.3" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">46</text>
                    <rect x="213" y="74.9" width="22" height="17.1" fill="#f59e0b" />
                    <rect x="213" y="65.4" width="22" height="9.5" fill="#3b82f6" />
                    <rect x="213" y="54" width="22" height="11.4" fill="#10b981" />
                    <rect x="213" y="48.3" width="22" height="5.7" rx="3" fill="#ef4444" />
                    <text x="224" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jul 2026</text>

                    {/* 5. Aug 2026 (Total: 52) */}
                    <rect x="265" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="278" y="37.6" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">52</text>
                    <rect x="267" y="71.1" width="22" height="20.9" fill="#f59e0b" />
                    <rect x="267" y="60.65" width="22" height="10.45" fill="#3b82f6" />
                    <rect x="267" y="48.3" width="22" height="12.35" fill="#10b981" />
                    <rect x="267" y="42.6" width="22" height="5.7" rx="3" fill="#ef4444" />
                    <text x="278" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Aug 2026</text>

                    {/* 6. Sep 2026 (Total: 61) */}
                    <rect x="319" y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
                    <text x="332" y="29" fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">61</text>
                    <rect x="321" y="65.4" width="22" height="26.6" fill="#f59e0b" />
                    <rect x="321" y="54" width="22" height="11.4" fill="#3b82f6" />
                    <rect x="321" y="40.7" width="22" height="13.3" fill="#10b981" />
                    <rect x="321" y="34.05" width="22" height="6.65" rx="3" fill="#ef4444" />
                    <text x="332" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Sep 2026</text>
                  </svg>
                </div>

                {/* Micro Metric Stat Strip to utilize vertical gap */}
                <div className="pt-trend-stats-strip">
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">6M Pipeline:</span>
                    <span className="chip-val">267 Trades</span>
                  </div>
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">Growth Rate:</span>
                    <span className="chip-val highlight">+103.3%</span>
                  </div>
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">Peak:</span>
                    <span className="chip-val">Sep (61)</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching left Donut Card */}
                <div className="pt-donut-footer-insight" style={{ marginTop: 'auto' }}>
                  <span className="pt-donut-insight-dot" />
                  <span>Pending trade volume doubled (<strong>+103.3%</strong>) from 30 in April to <strong>61 trades</strong> in September, led by <strong>Approval phase</strong>.</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: TRADE DETAILS PANEL */}
          {isDetailsOpen && selectedTrade && selectedTrade.tradeId && (
            <div className="pt-details-panel">
              {/* Header with Title and Close X */}
              <div className="pt-details-header">
                <h3>Trade Details</h3>
                <button
                  type="button"
                  className="pt-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* TR Profile & Subtitle */}
              <div className="pt-details-summary-card">
                <div className="pt-avatar-badge">
                  <div className="pt-avatar-large">TR</div>
                  <div>
                    <div className="pt-trade-id-title">{selectedTrade.tradeId}</div>
                    <div className="pt-trade-type-subtitle">{selectedTrade.type} Order • {selectedTrade.company}</div>
                    <div className="pt-created-time-text">Created on {selectedTrade.tradeDate}, 11:20 AM</div>
                  </div>
                </div>
                {renderStatusBadge(selectedTrade.status)}
              </div>

              {/* Inner Details Tabs */}
              <div className="pt-details-tabs-bar">
                <button
                  className={`pt-detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                  onClick={() => setDetailTab('details')}
                >
                  Details
                </button>
                <button
                  className={`pt-detail-tab ${detailTab === 'history' ? 'active' : ''}`}
                  onClick={() => setDetailTab('history')}
                >
                  History
                </button>
                <button
                  className={`pt-detail-tab ${detailTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setDetailTab('documents')}
                >
                  Documents
                </button>
                <button
                  className={`pt-detail-tab ${detailTab === 'related' ? 'active' : ''}`}
                  onClick={() => setDetailTab('related')}
                >
                  Related Transactions
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="pt-details-content-body">
                {/* 1. Trade Information Section */}
                <div className="pt-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Trade Information</span>
                </div>

                <table className="pt-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Trade ID</td>
                      <td className="value-td">{selectedTrade.tradeId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Type</td>
                      <td className="value-td">{selectedTrade.type}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{selectedTrade.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedTrade.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor</td>
                      <td className="value-td">{selectedTrade.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">No. of Shares</td>
                      <td className="value-td">{selectedTrade.qty}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">{selectedTrade.type === 'Buy' ? '150' : '140'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedTrade.value}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Trade Date</td>
                      <td className="value-td">{selectedTrade.tradeDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedTrade.status)}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Pending Since</td>
                      <td className="value-td">{selectedTrade.pendingSince}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Settlement Date</td>
                      <td className="value-td">{selectedTrade.status === 'Settlement' ? '30 Sep 2026' : '-'}</td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Approvals Section */}
                <div className="pt-section-title">
                  <ShieldCheck size={13} color="#2563eb" />
                  <span>Approvals</span>
                </div>

                <div className="pt-approvals-list">
                  <div className="pt-approval-item">
                    <span className="pt-approval-left">
                      <span style={{ color: '#2563eb', fontSize: '13px' }}>⦿</span>
                      <span>Compliance Review</span>
                    </span>
                    <span className="pt-approval-status-pill pending">Pending</span>
                  </div>
                  <div className="pt-approval-item">
                    <span className="pt-approval-left">
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>⦿</span>
                      <span>Risk Approval</span>
                    </span>
                    <span className="pt-approval-status-pill not-started">Not Started</span>
                  </div>
                  <div className="pt-approval-item">
                    <span className="pt-approval-left">
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>⦿</span>
                      <span>Settlement Approval</span>
                    </span>
                    <span className="pt-approval-status-pill not-started">Not Started</span>
                  </div>
                </div>

                {/* 3. Additional Information Section */}
                <div className="pt-section-title">
                  <Layers size={13} color="#2563eb" />
                  <span>Additional Information</span>
                </div>

                <table className="pt-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">ISIN</td>
                      <td className="value-td">INE123A01034</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Source</td>
                      <td className="value-td">Web Portal</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">Rakesh Kumar</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">29 Sep 2026, 11:20 AM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '11.5px', color: '#475569', fontWeight: 500 }}>
                        Large volume trade. Requires approval.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons Footer */}
              <div className="pt-action-buttons-footer">
                <button className="pt-btn-approve">Approve</button>
                <button className="pt-btn-reject">Reject</button>
                <button className="pt-btn-request-info">Request Info</button>
                <button className="pt-btn-more">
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

export default PendingTrades;
