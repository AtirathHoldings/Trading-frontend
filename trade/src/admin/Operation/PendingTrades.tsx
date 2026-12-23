import React, { useState, useEffect, useRef } from 'react';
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
  isin?: string;
  createdBy?: string;
  date?: string;
  remarks?: string;
}


const PendingTrades: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const companyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(e.target as Node)) {
        setShowCompanyMenu(false);
        setCompanySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'onhold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Trade Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'history' | 'documents' | 'related'>('details');
  const [selectedTradeId, setSelectedTradeId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [addForm, setAddForm] = useState({
    company: '',
    shareClass: '',
    investor: '',
    type: 'Buy' as 'Buy' | 'Sell',
    qty: '',
    value: '',
    tradeDate: new Date().toISOString().split('T')[0],
    status: 'Approval' as 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'On Hold',
    notes: ''
  });

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const [tradeListState, setTradeListState] = useState<PendingTradeItem[]>([]);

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
      change: '',
      compareText: 'vs last quarter',
      icon: <Hourglass size={16} strokeWidth={2.4} />,
      colorClass: 'blue',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalCount),
      change: '',
      compareText: 'vs last quarter',
      icon: <FileCheck size={16} strokeWidth={2.4} />,
      colorClass: 'red-light',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationCount),
      change: '',
      compareText: 'vs last quarter',
      icon: <Clock size={16} strokeWidth={2.4} />,
      colorClass: 'amber',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementCount),
      change: '',
      compareText: 'vs last quarter',
      icon: <Landmark size={16} strokeWidth={2.4} />,
      colorClass: 'green',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Trades',
      value: String(overdueCount),
      change: '',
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
              company: t.company || '—',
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
            setTradeListState([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock trades:', err);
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

    if (selectedCompany !== 'All Companies' && item.company.toLowerCase() !== selectedCompany.toLowerCase()) return false;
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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="pt-select-box"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={13} color="#2563eb" />
              </div>
              {showCompanyMenu && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  right: 0,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                  zIndex: 60,
                  width: '250px',
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={companySearch}
                        onChange={(e) => setCompanySearch(e.target.value)}
                        placeholder="Search company..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {companySearch && (
                        <button
                          type="button"
                          onClick={() => setCompanySearch('')}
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
                      const filtered = companies.filter((c) =>
                        c.toLowerCase().includes(companySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching companies</div>
                        );
                      }
                      return filtered.map((c) => (
                        <div
                          key={c}
                          onClick={() => {
                            setSelectedCompany(c);
                            setFilterCompany(c);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                          }}
                          style={{
                            padding: '7px 10px',
                            fontSize: '12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent',
                            color: selectedCompany === c ? '#2563eb' : '#334155',
                            fontWeight: selectedCompany === c ? 600 : 500
                          }}
                        >
                          {c}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            {/* Add Trade Button */}
            <button className="pt-add-trade-btn" onClick={() => setShowAddModal(true)}>
              <FileCheck size={14} strokeWidth={2.8} />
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
              {kpi.change && (
                <div className="pt-metric-bottom-trend red-trend">
                  <span>↑ {kpi.change}</span>
                  <span className="comp-txt">{kpi.compareText}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 4. MAIN SPLIT CONTENT: Main Data Table + Trade Details Right Panel */}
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
              {/* Left: Solid Pie Chart */}
              <div className="pt-donut-visual-box">
                <svg viewBox="0 0 120 120">
                  {(() => {
                    const pieTotal = donutBreakdown.reduce((sum, d) => sum + (Number(d.count) || 0), 0);
                    if (pieTotal === 0) return <circle cx="60" cy="60" r="52" fill="#f1f5f9" />;
                    let currentAngle = -90;
                    const cx = 60;
                    const cy = 60;
                    const r = 52;
                    return donutBreakdown.map((item, idx) => {
                      if (item.count <= 0) return null;
                      const sliceAngle = (item.count / pieTotal) * 360;
                      const pctVal = (item.count / pieTotal) * 100;
                      const startRad = (currentAngle * Math.PI) / 180;
                      const endRad = ((currentAngle + sliceAngle) * Math.PI) / 180;
                      const midRad = ((currentAngle + sliceAngle / 2) * Math.PI) / 180;
                      let d = '';
                      if (sliceAngle >= 359.99) {
                        d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
                      } else {
                        const x1 = cx + r * Math.cos(startRad);
                        const y1 = cy + r * Math.sin(startRad);
                        const x2 = cx + r * Math.cos(endRad);
                        const y2 = cy + r * Math.sin(endRad);
                        const largeArc = sliceAngle > 180 ? 1 : 0;
                        d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                      }
                      const labelX = cx + r * 0.62 * Math.cos(midRad);
                      const labelY = cy + r * 0.62 * Math.sin(midRad);
                      currentAngle += sliceAngle;
                      return (
                        <g key={idx}>
                          <path d={d} fill={item.color} stroke="#ffffff" strokeWidth="1.5" />
                          {pctVal >= 8 && (
                            <text x={labelX} y={labelY} textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize="8" fontWeight="700">
                              {`${pctVal.toFixed(1)}%`}
                            </text>
                          )}
                        </g>
                      );
                    });
                  })()}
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

            {(() => {
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              const monthMap = new Map<string, {
                label: string;
                shortLabel: string;
                sortKey: number;
                approval: number;
                verification: number;
                settlement: number;
                overdue: number;
                total: number;
              }>();

              tradeListState.forEach((t) => {
                const rawDate = t.tradeDate || '';
                let year = new Date().getFullYear();
                let monthIdx = new Date().getMonth();

                const parsed = new Date(rawDate);
                if (!isNaN(parsed.getTime())) {
                  year = parsed.getFullYear();
                  monthIdx = parsed.getMonth();
                } else {
                  const foundIdx = monthNames.findIndex((m) => rawDate.toLowerCase().includes(m.toLowerCase()));
                  if (foundIdx !== -1) monthIdx = foundIdx;
                  const yearMatch = rawDate.match(/\b(20\d{2})\b/);
                  if (yearMatch) year = parseInt(yearMatch[1], 10);
                }

                const shortLabel = monthNames[monthIdx];
                const label = `${shortLabel} ${year}`;
                const sortKey = year * 100 + monthIdx;

                if (!monthMap.has(label)) {
                  monthMap.set(label, {
                    label,
                    shortLabel,
                    sortKey,
                    approval: 0,
                    verification: 0,
                    settlement: 0,
                    overdue: 0,
                    total: 0,
                  });
                }

                const entry = monthMap.get(label)!;
                const st = (t.status || '').toLowerCase();
                if (st.includes('approval')) entry.approval += 1;
                else if (st.includes('verification')) entry.verification += 1;
                else if (st.includes('settlement')) entry.settlement += 1;
                else if (st.includes('overdue')) entry.overdue += 1;
                entry.total = entry.approval + entry.verification + entry.settlement + entry.overdue;
              });

              const months = Array.from(monthMap.values())
                .sort((a, b) => a.sortKey - b.sortKey)
                .slice(-6);

              const rawMax = months.reduce((max, m) => Math.max(max, m.total), 0);
              const yMax = Math.max(4, Math.ceil(rawMax / 4) * 4);
              const yTicks = [yMax, (yMax * 3) / 4, yMax / 2, yMax / 4, 0];
              const chartBottom = 92;
              const chartTop = 16;
              const chartHeight = chartBottom - chartTop; // 76

              const slotStart = 49;
              const slotStep = months.length > 1 ? Math.min(54, 270 / (months.length - 1)) : 0;

              const totalPipeline = months.reduce((sum, m) => sum + m.total, 0);
              const firstMonth = months[0];
              const lastMonth = months[months.length - 1];
              const hasGrowth = months.length >= 2 && firstMonth.total > 0;
              const growthPct = hasGrowth ? ((lastMonth.total - firstMonth.total) / firstMonth.total) * 100 : 0;
              const growthStr = hasGrowth ? `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(1)}%` : 'N/A';

              const peakMonth = months.reduce(
                (best, m) => (m.total > best.total ? m : best),
                months[0] || { shortLabel: '—', total: 0 }
              );

              const phaseTotals = months.reduce(
                (acc, m) => {
                  acc.Approval += m.approval;
                  acc.Verification += m.verification;
                  acc.Settlement += m.settlement;
                  acc.Overdue += m.overdue;
                  return acc;
                },
                { Approval: 0, Verification: 0, Settlement: 0, Overdue: 0 }
              );
              const leadingPhase = (Object.entries(phaseTotals).sort((a, b) => b[1] - a[1])[0] || ['Approval'])[0];

              return (
                <>
                  <div className="pt-trend-chart-container">
                    {months.length === 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '140px', color: '#94a3b8', fontSize: '13px' }}>
                        No pending trades trend data available
                      </div>
                    ) : (
                      <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="trackGradTrades" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                            <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.4" />
                          </linearGradient>
                        </defs>

                        {/* Y-axis guidelines */}
                        {yTicks.map((tick, i) => {
                          const yPos = chartTop + (i * chartHeight) / 4;
                          const isZero = tick === 0;
                          return (
                            <g key={tick}>
                              <line
                                x1="32"
                                y1={yPos}
                                x2="350"
                                y2={yPos}
                                stroke={isZero ? '#e2e8f0' : '#f1f5f9'}
                                strokeDasharray={isZero ? undefined : '3 3'}
                                strokeWidth={isZero ? '1' : undefined}
                              />
                              <text
                                x="26"
                                y={yPos + 3}
                                fontSize="7.5"
                                fill="#94a3b8"
                                textAnchor="end"
                                fontWeight="500"
                              >
                                {tick}
                              </text>
                            </g>
                          );
                        })}

                        {/* Stacked Bars */}
                        {months.map((m, idx) => {
                          const xTrack = months.length === 1 ? 167 : slotStart + idx * slotStep;
                          const xBar = xTrack + 2;
                          const xCenter = xTrack + 13;

                          const hApproval = (m.approval / yMax) * chartHeight;
                          const hVerification = (m.verification / yMax) * chartHeight;
                          const hSettlement = (m.settlement / yMax) * chartHeight;
                          const hOverdue = (m.overdue / yMax) * chartHeight;

                          const yApproval = chartBottom - hApproval;
                          const yVerification = yApproval - hVerification;
                          const ySettlement = yVerification - hSettlement;
                          const yOverdue = ySettlement - hOverdue;
                          const topY = Math.min(yApproval, yVerification, ySettlement, yOverdue);

                          return (
                            <g key={m.label}>
                              <rect x={xTrack} y={chartTop} width="26" height={chartHeight} rx="4" fill="url(#trackGradTrades)" />
                              <text x={xCenter} y={Math.max(11, topY - 4)} fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">
                                {m.total}
                              </text>
                              {hApproval > 0 && <rect x={xBar} y={yApproval} width="22" height={hApproval} fill="#f59e0b" />}
                              {hVerification > 0 && <rect x={xBar} y={yVerification} width="22" height={hVerification} fill="#3b82f6" />}
                              {hSettlement > 0 && <rect x={xBar} y={ySettlement} width="22" height={hSettlement} fill="#10b981" />}
                              {hOverdue > 0 && <rect x={xBar} y={yOverdue} width="22" height={hOverdue} rx="3" fill="#ef4444" />}
                              <text x={xCenter} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">
                                {m.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    )}
                  </div>

                  {/* Micro Metric Stat Strip */}
                  <div className="pt-trend-stats-strip">
                    <div className="pt-trend-stat-chip">
                      <span className="chip-label">6M Pipeline:</span>
                      <span className="chip-val">{totalPipeline} Trades</span>
                    </div>
                    <div className="pt-trend-stat-chip">
                      <span className="chip-label">Growth Rate:</span>
                      <span className={`chip-val ${hasGrowth && growthPct >= 0 ? 'highlight' : ''}`}>{growthStr}</span>
                    </div>
                    <div className="pt-trend-stat-chip">
                      <span className="chip-label">Peak:</span>
                      <span className="chip-val">{months.length > 0 ? `${peakMonth.shortLabel} (${peakMonth.total})` : '—'}</span>
                    </div>
                  </div>

                  {/* Footer Insight Pill */}
                  <div className="pt-donut-footer-insight" style={{ marginTop: 'auto' }}>
                    <span className="pt-donut-insight-dot" />
                    {months.length >= 2 && hasGrowth ? (
                      <span>
                        Pending trade volume {growthPct >= 0 ? 'increased' : 'decreased'} (<strong>{growthStr}</strong>) from {firstMonth.total} in {firstMonth.shortLabel} to <strong>{lastMonth.total} trades</strong> in {lastMonth.shortLabel}, led by <strong>{leadingPhase} phase</strong>.
                      </span>
                    ) : months.length > 0 ? (
                      <span>
                        <strong>{totalPipeline} pending trades</strong> recorded{lastMonth ? ` in ${lastMonth.label}` : ''}, led by <strong>{leadingPhase} phase</strong>.
                      </span>
                    ) : (
                      <span>No pending trade trend data available from the API.</span>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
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
                      filteredTrades.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((item, index) => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTrade?.tradeId === item.tradeId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.tradeId)}
                        >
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
              {(() => {
                const totalItems = filteredTrades.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="pt-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} pending trades</span>
                    <div className="pt-page-controls">
                      <button
                        className="pt-page-btn"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                      >
                        <ChevronLeft size={11} />
                      </button>
                      {pageNumbers.map((p) => (
                        <button
                          key={p}
                          className={`pt-page-btn ${safePage === p ? 'active' : ''}`}
                          onClick={() => setCurrentPage(p)}
                        >
                          {p}
                        </button>
                      ))}
                      <button
                        className="pt-page-btn"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                      >
                        <ChevronRight size={11} />
                      </button>
                      <select
                        className="pt-page-size-select"
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                      >
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>
                  </div>
                );
              })()}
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
                {detailTab === 'details' && (
                  <>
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
                      <td className="value-td">{selectedTrade?.isin || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Source</td>
                      <td className="value-td">Web Portal</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedTrade?.createdBy || selectedTrade?.investor || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedTrade?.date || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '11.5px', color: '#475569', fontWeight: 500 }}>
                        {selectedTrade?.remarks || '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
                  </>
                )}

                {detailTab === 'history' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="pt-section-title">
                      <Clock size={13} color="#2563eb" />
                      <span>Trade History & Logs</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Trade Created ({selectedTrade.tradeId})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Date: {selectedTrade.tradeDate} • Status: {selectedTrade.status}</div>
                    </div>
                  </div>
                )}

                {detailTab === 'documents' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="pt-section-title">
                      <FileText size={13} color="#2563eb" />
                      <span>Supporting Documents</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No documents attached for {selectedTrade.tradeId}
                    </div>
                  </div>
                )}

                {detailTab === 'related' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="pt-section-title">
                      <Layers size={13} color="#2563eb" />
                      <span>Related Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedTrade.company} ({selectedTrade.shareClass})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Investor: {selectedTrade.investor} • Value: {selectedTrade.value}</div>
                    </div>
                  </div>
                )}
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

        {/* Add Trade Modal */}
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <FileCheck size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Add New Pending Trade</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Enter trade execution details to queue for approval</p>
                  </div>
                </div>
                <button onClick={() => setShowAddModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const newTrade: PendingTradeItem = {
                    id: Date.now(),
                    tradeId: `TRD-${Date.now().toString().slice(-6)}`,
                    tradeDate: addForm.tradeDate,
                    company: addForm.company,
                    shareClass: addForm.shareClass,
                    investor: addForm.investor,
                    type: addForm.type,
                    qty: String(Number(addForm.qty) || 0),
                    value: `₹${(Number(addForm.value) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    status: addForm.status,
                    pendingSince: 'Just now',
                    remarks: addForm.notes || '-'
                  };
                  try {
                    await (adminOperationsApi as any).createTrade?.(newTrade);
                  } catch (err) {
                    console.warn('Create trade API error:', err);
                  }
                  setTradeListState((prev) => [newTrade, ...prev]);
                  setShowAddModal(false);
                  setAddForm({
                    company: '',
                    shareClass: '',
                    investor: '',
                    type: 'Buy',
                    qty: '',
                    value: '',
                    tradeDate: new Date().toISOString().split('T')[0],
                    status: 'Approval',
                    notes: ''
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Company *</label>
                    <input required type="text" value={addForm.company} onChange={(e) => setAddForm({ ...addForm, company: e.target.value })} placeholder="e.g. Tata" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Share Class *</label>
                    <input required type="text" value={addForm.shareClass} onChange={(e) => setAddForm({ ...addForm, shareClass: e.target.value })} placeholder="e.g. TATA" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Investor *</label>
                    <input required type="text" value={addForm.investor} onChange={(e) => setAddForm({ ...addForm, investor: e.target.value })} placeholder="Investor name" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Trade Type *</label>
                    <select value={addForm.type} onChange={(e) => setAddForm({ ...addForm, type: e.target.value as 'Buy' | 'Sell' })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Buy">Buy</option>
                      <option value="Sell">Sell</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Qty / Shares *</label>
                    <input required type="number" min="1" value={addForm.qty} onChange={(e) => setAddForm({ ...addForm, qty: e.target.value })} placeholder="e.g. 10" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Value (₹) *</label>
                    <input required type="number" min="0" step="0.01" value={addForm.value} onChange={(e) => setAddForm({ ...addForm, value: e.target.value })} placeholder="e.g. 2420" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Trade Date *</label>
                    <input required type="date" value={addForm.tradeDate} onChange={(e) => setAddForm({ ...addForm, tradeDate: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Status *</label>
                    <select value={addForm.status} onChange={(e) => setAddForm({ ...addForm, status: e.target.value as any })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Approval">Approval</option>
                      <option value="Verification">Verification</option>
                      <option value="Settlement">Settlement</option>
                      <option value="Overdue">Overdue</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Remarks / Notes *</label>
                  <textarea required rows={2} value={addForm.notes} onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })} placeholder="Enter trade remarks or notes..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Create Trade</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PendingTrades;
