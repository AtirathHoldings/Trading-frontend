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

interface PendingTradeApproval {
  name: string;
  status: string;
}

interface PendingTradeItem {
  id: number | string;
  tradeId: string;
  tradeDate: string;
  company: string;
  shareClass: string;
  investor: string;
  type: 'Buy' | 'Sell' | 'Transfer' | '';
  qty: string;
  value: string;
  status: 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'On Hold' | '';
  pendingSince: string;
  isRedDays?: boolean;
  pricePerShare: string;
  settlementDate: string;
  createdAt: string;
  orderSource: string;
  isin: string;
  createdBy: string;
  remarks: string;
  approvals: PendingTradeApproval[];
}

const TREND_SERIES = [
  { key: 'Approval', color: '#f59e0b' },
  { key: 'Verification', color: '#3b82f6' },
  { key: 'Settlement', color: '#10b981' },
  { key: 'Overdue', color: '#ef4444' }
];

const PendingTrades: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'onhold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Trade Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'history' | 'documents' | 'related'>('details');
  const [selectedTradeId, setSelectedTradeId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const [tradeListState, setTradeListState] = useState<PendingTradeItem[]>([]);

  // Dropdown options derived from live data
  const companyOptions = Array.from(new Set(tradeListState.map(t => t.company).filter(Boolean)));
  const shareClassOptions = Array.from(new Set(tradeListState.map(t => t.shareClass).filter(Boolean)));
  const companies = ['All Companies', ...companyOptions];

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

  const settlementApprovalPct = totalTrades
    ? (((settlementCount + approvalCount) / totalTrades) * 100).toFixed(1)
    : '0.0';

  // Monthly trend computed from live trades (last 6 months present in data)
  const monthlyTrend = (() => {
    const map = new Map<string, { key: string; label: string; ts: number; counts: Record<string, number>; total: number }>();
    tradeListState.forEach(t => {
      const d = new Date(t.tradeDate);
      if (isNaN(d.getTime())) return;
      if (!TREND_SERIES.some(s => s.key === t.status)) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          counts: { Approval: 0, Verification: 0, Settlement: 0, Overdue: 0 },
          total: 0
        });
      }
      const m = map.get(key)!;
      m.counts[t.status] += 1;
      m.total += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.ts - b.ts).slice(-6);
  })();

  const trendMax = monthlyTrend.reduce((mx, m) => Math.max(mx, m.total), 0);
  const axisMax = Math.max(4, Math.ceil(trendMax / 4) * 4);
  const trendPipeline = monthlyTrend.reduce((s, m) => s + m.total, 0);
  const trendFirst = monthlyTrend[0];
  const trendLast = monthlyTrend[monthlyTrend.length - 1];
  const trendGrowth =
    monthlyTrend.length >= 2 && trendFirst.total > 0
      ? (((trendLast.total - trendFirst.total) / trendFirst.total) * 100)
      : null;
  const trendPeak = monthlyTrend.reduce<typeof trendFirst | null>(
    (best, m) => (!best || m.total > best.total ? m : best),
    null
  );

  // Top 5 KPI Cards derived from live trades
  const kpiData = [
    {
      label: 'Total Pending Trades',
      value: String(totalTrades),
      icon: <Hourglass size={16} strokeWidth={2.4} />,
      colorClass: 'blue',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalCount),
      icon: <FileCheck size={16} strokeWidth={2.4} />,
      colorClass: 'red-light',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationCount),
      icon: <Clock size={16} strokeWidth={2.4} />,
      colorClass: 'amber',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementCount),
      icon: <Landmark size={16} strokeWidth={2.4} />,
      colorClass: 'green',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Trades',
      value: String(overdueCount),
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
            const mapped = data.trades.map((t: any, idx: number) => {
              const id = t.id ?? t.number ?? idx + 1;
              return {
                id,
                tradeId: t.tradeId || String(id),
                tradeDate: t.tradeDate || '-',
                company: t.company || '',
                shareClass: t.shareClass || '',
                investor: t.investor || '-',
                type: t.type || '',
                qty: typeof t.qtyOrShares === 'number' ? t.qtyOrShares.toLocaleString('en-IN') : (t.qtyOrShares || t.qty || '-'),
                value: typeof t.value === 'number' ? t.value.toLocaleString('en-IN') : (t.value || '-'),
                status: t.status || '',
                pendingSince: t.pendingSince || '-',
                isRedDays: (t.status || '').toLowerCase().includes('overdue'),
                pricePerShare: typeof t.pricePerShare === 'number' ? t.pricePerShare.toLocaleString('en-IN') : (t.pricePerShare || '-'),
                settlementDate: t.settlementDate || '-',
                createdAt: t.createdAt || t.createdOn || '',
                orderSource: t.orderSource || '-',
                isin: t.isin || '-',
                createdBy: t.createdBy || '-',
                remarks: t.remarks || '-',
                approvals: Array.isArray(t.approvals) ? t.approvals : []
              } as PendingTradeItem;
            });
            setTradeListState(mapped);
          } else {
            setTradeListState([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error:', err);
        if (isMounted) setTradeListState([]);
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
        (item.isin || '').toLowerCase().includes(q) ||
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

  const renderTrendBars = () =>
    monthlyTrend.map((m, i) => {
      const x = 49 + i * 54;
      let y = 92;
      const segs = TREND_SERIES.filter(s => m.counts[s.key] > 0);
      const topY = 92 - (m.total / axisMax) * 76;
      return (
        <g key={m.key}>
          <rect x={x} y="16" width="26" height="76" rx="4" fill="url(#trackGradTrades)" />
          <text x={x + 13} y={Math.max(12, topY - 3)} fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">{m.total}</text>
          {segs.map((s, si) => {
            const h = (m.counts[s.key] / axisMax) * 76;
            y -= h;
            return (
              <rect
                key={s.key}
                x={x + 2}
                y={y}
                width="22"
                height={h}
                rx={si === segs.length - 1 ? 3 : 0}
                fill={s.color}
              />
            );
          })}
          <text x={x + 13} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">{m.label}</text>
        </g>
      );
    });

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
              <span>{dateRange || 'Select Date Range'}</span>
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
                  {companyOptions.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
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
                  {shareClassOptions.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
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
                <span>Showing {filteredTrades.length === 0 ? 0 : 1} to {filteredTrades.length} of {totalTrades} pending trades</span>
                <div className="pt-page-controls">
                  <button className="pt-page-btn"><ChevronLeft size={11} /></button>
                  <button className="pt-page-btn active">1</button>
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
                  <span className="pt-chart-count-badge">{totalTrades} Total</span>
                </div>

                <div className="pt-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="pt-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalTrades === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / totalTrades) * circumference;
                              const currentOffset = offset;
                              offset -= dash;
                              return (
                                <circle
                                  key={idx}
                                  cx="60" cy="60" r="44"
                                  fill="none"
                                  stroke={item.color}
                                  strokeWidth="11"
                                  strokeDasharray={`${dash} ${circumference}`}
                                  strokeDashoffset={currentOffset}
                                  className="pt-donut-slice"
                                />
                              );
                            });
                          })()
                        )}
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
                        {totalTrades}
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
                  {totalTrades === 0 ? (
                    <span>No pending trades to analyse yet.</span>
                  ) : (
                    <span><strong>Settlement & Approval</strong> account for <strong>{settlementApprovalPct}%</strong> of all pending trades.</span>
                  )}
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
                    {TREND_SERIES.map(s => (
                      <span className="pt-legend-item" key={s.key}>
                        <span className="pt-legend-dot" style={{ backgroundColor: s.color }} />
                        {s.key}
                      </span>
                    ))}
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

                    {/* Y-axis guidelines (scaled from live data) */}
                    {[4, 3, 2, 1, 0].map(step => {
                      const y = 92 - (step / 4) * 76;
                      return (
                        <g key={step}>
                          <line
                            x1="32" y1={y} x2="350" y2={y}
                            stroke={step === 0 ? '#e2e8f0' : '#f1f5f9'}
                            strokeWidth={step === 0 ? 1 : undefined}
                            strokeDasharray={step === 0 ? undefined : '3 3'}
                          />
                          <text x="26" y={y + 3} fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">
                            {Math.round((axisMax * step) / 4)}
                          </text>
                        </g>
                      );
                    })}

                    {monthlyTrend.length === 0 ? (
                      <text x="190" y="58" fontSize="9" fill="#94a3b8" textAnchor="middle" fontWeight="500">
                        No trend data available
                      </text>
                    ) : (
                      renderTrendBars()
                    )}
                  </svg>
                </div>

                {/* Micro Metric Stat Strip */}
                <div className="pt-trend-stats-strip">
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">Pipeline:</span>
                    <span className="chip-val">{trendPipeline} Trades</span>
                  </div>
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">Growth Rate:</span>
                    <span className="chip-val highlight">
                      {trendGrowth === null ? '-' : `${trendGrowth >= 0 ? '+' : ''}${trendGrowth.toFixed(1)}%`}
                    </span>
                  </div>
                  <div className="pt-trend-stat-chip">
                    <span className="chip-label">Peak:</span>
                    <span className="chip-val">{trendPeak ? `${trendPeak.label} (${trendPeak.total})` : '-'}</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching left Donut Card */}
                <div className="pt-donut-footer-insight" style={{ marginTop: 'auto' }}>
                  <span className="pt-donut-insight-dot" />
                  {trendGrowth === null ? (
                    <span>Not enough monthly data to show a trend yet.</span>
                  ) : (
                    <span>
                      Pending trade volume changed by <strong>{trendGrowth >= 0 ? '+' : ''}{trendGrowth.toFixed(1)}%</strong> from {trendFirst.total} in {trendFirst.label} to <strong>{trendLast.total} trades</strong> in {trendLast.label}.
                    </span>
                  )}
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
                    <div className="pt-created-time-text">Created on {selectedTrade.createdAt || selectedTrade.tradeDate}</div>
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
                      <td className="value-td">{selectedTrade.pricePerShare}</td>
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
                      <td className="value-td">{selectedTrade.settlementDate}</td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Approvals Section */}
                <div className="pt-section-title">
                  <ShieldCheck size={13} color="#2563eb" />
                  <span>Approvals</span>
                </div>

                <div className="pt-approvals-list">
                  {selectedTrade.approvals.length === 0 ? (
                    <div className="pt-approval-item">
                      <span className="pt-approval-left">
                        <span>No approval steps available</span>
                      </span>
                    </div>
                  ) : (
                    selectedTrade.approvals.map((a, i) => {
                      const cls = (a.status || '').toLowerCase().replace(/\s+/g, '-');
                      return (
                        <div className="pt-approval-item" key={i}>
                          <span className="pt-approval-left">
                            <span style={{ color: cls === 'not-started' ? '#94a3b8' : '#2563eb', fontSize: '13px' }}>⦿</span>
                            <span>{a.name}</span>
                          </span>
                          <span className={`pt-approval-status-pill ${cls}`}>{a.status}</span>
                        </div>
                      );
                    })
                  )}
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
                      <td className="value-td">{selectedTrade.isin}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Source</td>
                      <td className="value-td">{selectedTrade.orderSource}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedTrade.createdBy !== '-' ? selectedTrade.createdBy : selectedTrade.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedTrade.createdAt || selectedTrade.tradeDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '11.5px', color: '#475569', fontWeight: 500 }}>
                        {selectedTrade.remarks}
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
