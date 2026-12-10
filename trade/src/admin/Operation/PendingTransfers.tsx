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
  CheckCircle2,
  MoreVertical
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/PendingTransfers.css';

interface TransferWorkflowStep {
  step: string;
  status: string; // e.g. 'Completed' | 'Pending' | 'Not Started'
  date?: string;
}

interface PendingTransferItem {
  id: number | string;
  transferId: string;
  transferDate: string;
  company: string;
  from: string;
  to: string;
  shares: string;
  shareClass: string;
  type: 'Transfer' | 'Gift' | 'Inheritance' | '';
  status: 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'Rejected' | 'Completed' | '';
  settlementDate: string;
  pricePerShare: string;
  totalValue: string;
  reason: string;
  remarks: string;
  createdBy: string;
  createdAt: string;
  workflow: TransferWorkflowStep[];
}

const TREND_SERIES = [
  { key: 'Approval', color: '#f59e0b' },
  { key: 'Verification', color: '#3b82f6' },
  { key: 'Settlement', color: '#10b981' },
  { key: 'Overdue', color: '#ef4444' },
  { key: 'Rejected', color: '#8b5cf6' }
];

const PendingTransfers: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'rejected' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Transfer Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'documents' | 'history' | 'related'>('details');
  const [selectedTransferId, setSelectedTransferId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const [transferListState, setTransferListState] = useState<PendingTransferItem[]>([]);

  // Dropdown options derived from live data
  const companyOptions = Array.from(new Set(transferListState.map(t => t.company).filter(Boolean)));
  const shareClassOptions = Array.from(new Set(transferListState.map(t => t.shareClass).filter(Boolean)));
  const companies = ['All Companies', ...companyOptions];

  const totalTransfers = transferListState.length;
  const approvalTransfers = transferListState.filter(t => t.status === 'Approval').length;
  const verificationTransfers = transferListState.filter(t => t.status === 'Verification').length;
  const settlementTransfers = transferListState.filter(t => t.status === 'Settlement').length;
  const overdueTransfers = transferListState.filter(t => t.status === 'Overdue').length;
  const rejectedTransfers = transferListState.filter(t => t.status === 'Rejected').length;

  const donutBreakdown = [
    { label: 'Settlement', count: settlementTransfers, pct: totalTransfers ? `${((settlementTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Approval', count: approvalTransfers, pct: totalTransfers ? `${((approvalTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Verification', count: verificationTransfers, pct: totalTransfers ? `${((verificationTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Rejected', count: rejectedTransfers, pct: totalTransfers ? `${((rejectedTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#8b5cf6', bg: '#f3e8ff' },
    { label: 'Overdue', count: overdueTransfers, pct: totalTransfers ? `${((overdueTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' }
  ];

  const settlementApprovalPct = totalTransfers
    ? (((settlementTransfers + approvalTransfers) / totalTransfers) * 100).toFixed(1)
    : '0.0';

  // Monthly trend computed from live transfers (last 6 months present in data)
  const monthlyTrend = (() => {
    const map = new Map<string, { key: string; label: string; ts: number; counts: Record<string, number>; total: number }>();
    transferListState.forEach(t => {
      const d = new Date(t.transferDate);
      if (isNaN(d.getTime())) return;
      if (!TREND_SERIES.some(s => s.key === t.status)) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          counts: { Approval: 0, Verification: 0, Settlement: 0, Overdue: 0, Rejected: 0 },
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

  // Top 5 KPI Cards derived from live transfers
  const kpiData = [
    {
      label: 'Total Pending Transfers',
      value: String(totalTransfers),
      icon: <FileText size={18} strokeWidth={2.4} />,
      colorClass: 'purple',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalTransfers),
      icon: <Hourglass size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationTransfers),
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementTransfers),
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Transfers',
      value: String(overdueTransfers),
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      tabKey: 'overdue' as const
    }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getPendingTransfers(filterStatus)
      .then((data: any) => {
        if (isMounted) {
          if (data?.transfers && Array.isArray(data.transfers) && data.transfers.length > 0) {
            const mapped = data.transfers.map((t: any, idx: number) => {
              const id = t.id ?? t.number ?? idx + 1;
              const sharesNum = typeof t.shares === 'number' ? t.shares : parseInt(String(t.shares ?? '').replace(/,/g, ''), 10);
              const priceNum = typeof t.pricePerShare === 'number' ? t.pricePerShare : parseFloat(String(t.pricePerShare ?? ''));
              const computedTotal =
                !isNaN(sharesNum) && !isNaN(priceNum) ? (sharesNum * priceNum).toLocaleString('en-IN') : '-';
              return {
                id,
                transferId: t.transferId || String(id),
                transferDate: t.transferDate || '-',
                company: t.company || '',
                from: t.fromParty || t.from || '-',
                to: t.toParty || t.to || '-',
                shares: typeof t.shares === 'number' ? t.shares.toLocaleString('en-IN') : (t.shares || '-'),
                shareClass: t.shareClass || '',
                type: t.type || '',
                status: t.status || '',
                settlementDate: t.settlementDate || '-',
                pricePerShare: isNaN(priceNum) ? '-' : priceNum.toLocaleString('en-IN'),
                totalValue: typeof t.totalValue === 'number' ? t.totalValue.toLocaleString('en-IN') : (t.totalValue || computedTotal),
                reason: t.reason || '-',
                remarks: t.remarks || '-',
                createdBy: t.createdBy || t.initiator || '-',
                createdAt: t.createdAt || t.createdOn || '',
                workflow: Array.isArray(t.workflow) ? t.workflow : []
              } as PendingTransferItem;
            });
            setTransferListState(mapped);
          } else {
            setTransferListState([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error:', err);
        if (isMounted) setTransferListState([]);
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
    if (filterCompany !== 'All Companies' && item.company !== filterCompany) return false;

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
        (item.company || '').toLowerCase().includes(q) ||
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

  const renderTrendBars = () =>
    monthlyTrend.map((m, i) => {
      const x = 49 + i * 54;
      let y = 92;
      const segs = TREND_SERIES.filter(s => m.counts[s.key] > 0);
      const topY = 92 - (m.total / axisMax) * 76;
      return (
        <g key={m.key}>
          <rect x={x} y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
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

  const workflowNodeClass = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'done') return 'done';
    if (s === 'pending') return 'active-node';
    return 'pending-node';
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
              <span>{dateRange || 'Select Date Range'}</span>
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
                  {companyOptions.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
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
                  {shareClassOptions.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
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
                <span>Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of {totalTransfers} transfers</span>
                <div className="ptr-page-controls">
                  <button className="ptr-page-btn"><ChevronLeft size={11} /></button>
                  <button className="ptr-page-btn active">1</button>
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
                  <span className="ptr-chart-count-badge">{totalTransfers} Total</span>
                </div>

                <div className="ptr-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="ptr-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalTransfers === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / totalTransfers) * circumference;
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
                                  className="ptr-donut-slice"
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
                        {totalTransfers}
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
                  {totalTransfers === 0 ? (
                    <span>No pending transfers to analyse yet.</span>
                  ) : (
                    <span><strong>Settlement & Approval</strong> represent <strong>{settlementApprovalPct}%</strong> of all pending transfer volume.</span>
                  )}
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
                    {TREND_SERIES.map(s => (
                      <span className="ptr-legend-item" key={s.key}>
                        <span className="ptr-legend-dot" style={{ backgroundColor: s.color }} />
                        {s.key}
                      </span>
                    ))}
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
                <div className="ptr-trend-stats-strip">
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Pipeline:</span>
                    <span className="chip-val">{trendPipeline} Transfers</span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Growth Rate:</span>
                    <span className="chip-val highlight">
                      {trendGrowth === null ? '-' : `${trendGrowth >= 0 ? '+' : ''}${trendGrowth.toFixed(1)}%`}
                    </span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Peak:</span>
                    <span className="chip-val">{trendPeak ? `${trendPeak.label} (${trendPeak.total})` : '-'}</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching left Donut Card */}
                <div className="ptr-donut-footer-insight" style={{ marginTop: 'auto' }}>
                  <span className="ptr-donut-insight-dot" />
                  {trendGrowth === null ? (
                    <span>Not enough monthly data to show a trend yet.</span>
                  ) : (
                    <span>
                      Transfer pipeline changed by <strong>{trendGrowth >= 0 ? '+' : ''}{trendGrowth.toFixed(1)}%</strong> from {trendFirst.total} in {trendFirst.label} to <strong>{trendLast.total} transfers</strong> in {trendLast.label}.
                    </span>
                  )}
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
                    <div className="ptr-created-time-text">Created on {selectedTransfer.createdAt || selectedTransfer.transferDate}</div>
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
                      <td className="value-td">{selectedTransfer.pricePerShare}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedTransfer.totalValue}</td>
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
                  {selectedTransfer.workflow.length === 0 ? (
                    <div className="ptr-workflow-item">
                      <div className="ptr-workflow-left">
                        <span>No workflow steps available</span>
                      </div>
                    </div>
                  ) : (
                    selectedTransfer.workflow.map((w, i) => {
                      const nodeCls = workflowNodeClass(w.status);
                      const pillCls = (w.status || '').toLowerCase().replace(/\s+/g, '-');
                      return (
                        <div className="ptr-workflow-item" key={i}>
                          <div className="ptr-workflow-left">
                            <div className={`ptr-workflow-node ${nodeCls}`}>
                              {nodeCls === 'done' ? (
                                <CheckCircle2 size={13} />
                              ) : (
                                <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                              )}
                            </div>
                            <span>{w.step}</span>
                          </div>
                          {nodeCls === 'done' && w.date ? (
                            <div className="ptr-workflow-date">{w.date}</div>
                          ) : (
                            <span className={`ptr-workflow-status-pill ${pillCls}`}>{w.status}</span>
                          )}
                        </div>
                      );
                    })
                  )}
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
                      <td className="value-td">{selectedTransfer.reason}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td">{selectedTransfer.remarks}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedTransfer.createdBy}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedTransfer.createdAt || selectedTransfer.transferDate}</td>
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
