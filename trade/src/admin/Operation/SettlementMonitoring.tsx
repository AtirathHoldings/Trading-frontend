import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Landmark,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Hourglass,
  FileText,
  Layers,
  X,
  TrendingUp,
  TrendingDown,
  Lock,
  MoreVertical,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/SettlementMonitoring.css';

interface SettlementItem {
  id: number;
  settlementId: string;
  tradeId: string;
  company: string;
  investor: string;
  shareClass: string;
  amount: string;
  settlementDate: string;
  status: 'Settled' | 'Pending' | 'Failed' | 'On Hold' | 'Under Review';
}


const SettlementMonitoring: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'failed' | 'on-hold' | 'under-review'>('all');
  const [selectedSettlementId, setSelectedSettlementId] = useState<string>('');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'timeline' | 'related' | 'documents'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const [settlementListState, setSettlementListState] = useState<SettlementItem[]>([]);
  const [upcomingSettlements, setUpcomingSettlements] = useState<any[]>([]);
  const [failedSettlements, setFailedSettlements] = useState<any[]>([]);

  const totalSettlements = settlementListState.length;
  const settledCount = settlementListState.filter(s => s.status === 'Settled').length;
  const pendingCount = settlementListState.filter(s => s.status === 'Pending').length;
  const failedCount = settlementListState.filter(s => s.status === 'Failed').length;
  const onHoldCount = settlementListState.filter(s => s.status === 'On Hold').length;
  const reviewCount = settlementListState.filter(s => s.status === 'Under Review').length;

  const [apiKpis, setApiKpis] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedCompany, setSelectedCompany] = useState<string>('All Companies');
  const [detailTab, setDetailTab] = useState<'details' | 'timeline' | 'related' | 'documents'>('details');
  const [showCompanyMenu, setShowCompanyMenu] = useState<boolean>(false);
  const [companySearch, setCompanySearch] = useState<string>('');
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
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCompany, setFilterCompany] = useState<string>('All Companies');
  const [filterShareClass, setFilterShareClass] = useState<string>('All Share Classes');
  const [filterStatus, setFilterStatus] = useState<string>('All Status');
  const [filterDate, setFilterDate] = useState<string>('');

  // Top 5 KPI Metrics matching live data
  const kpiMetrics = [
    {
      title: apiKpis[0]?.label || 'Total Trade Settlements',
      val: apiKpis[0]?.value || String(totalSettlements),
      trend: apiKpis[0]?.change || '0%',
      isPositive: true,
      compare: apiKpis[0]?.subtitle || 'Live DB',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal'
    },
    {
      title: apiKpis[1]?.label || 'Settled',
      val: apiKpis[1]?.value || String(settledCount),
      trend: apiKpis[1]?.change || '0%',
      isPositive: true,
      compare: apiKpis[1]?.subtitle || 'Completed',
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      title: apiKpis[2]?.label || 'Pending Settlement',
      val: apiKpis[2]?.value || String(pendingCount),
      trend: apiKpis[2]?.change || '0%',
      isPositive: false,
      compare: apiKpis[2]?.subtitle || 'Pending',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      title: apiKpis[3]?.label || 'Failed Settlements',
      val: apiKpis[3]?.value || String(failedCount),
      trend: apiKpis[3]?.change || '0%',
      isPositive: false,
      compare: apiKpis[3]?.subtitle || 'Failed',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      title: apiKpis[4]?.label || 'Settled Gross Volume',
      val: apiKpis[4]?.value || '₹ 0',
      trend: apiKpis[4]?.change || '0%',
      isPositive: true,
      compare: apiKpis[4]?.subtitle || 'Settlements',
      icon: <Hourglass size={18} strokeWidth={2.4} />,
      colorClass: 'emerald'
    }
  ];

  // Donut chart status breakdown matching live data
  const donutBreakdown = [
    { label: 'Settled', count: settledCount, pct: totalSettlements ? `${((settledCount / totalSettlements) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Pending', count: pendingCount, pct: totalSettlements ? `${((pendingCount / totalSettlements) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Failed', count: failedCount, pct: totalSettlements ? `${((failedCount / totalSettlements) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' },
    { label: 'On Hold', count: onHoldCount, pct: totalSettlements ? `${((onHoldCount / totalSettlements) * 100).toFixed(1)}%` : '0%', color: '#a855f7', bg: '#f3e8ff' },
    { label: 'Under Review', count: reviewCount, pct: totalSettlements ? `${((reviewCount / totalSettlements) * 100).toFixed(1)}%` : '0%', color: '#2563eb', bg: '#dbeafe' }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getSettlementMonitoring(activeTab)
      .then((data: any) => {
        if (isMounted) {
          if (Array.isArray(data?.kpis)) {
            setApiKpis(data.kpis);
          }
          const items = data?.settlements && Array.isArray(data.settlements) ? data.settlements : [];
          if (items.length > 0) {
            const mapped = items.map((s: any, idx: number) => ({
              id: s.id || s.number || idx + 1,
              settlementId: s.settlementId || `SET-2026-80${idx + 1}`,
              tradeId: s.tradeId || `TRD-2026-90${idx + 1}`,
              company: s.company || 'Atirath Holdings',
              investor: s.investor || 'Investor',
              shareClass: s.shareClass || 'Equity - A',
              amount: typeof s.amount === 'number' ? s.amount.toLocaleString('en-IN') : (s.amount || '0'),
              settlementDate: s.settlementDate || '24 Sep 2026',
              status: s.status || 'Settled'
            }));
            setSettlementListState(mapped);
            if (data?.upcoming && Array.isArray(data.upcoming)) {
              setUpcomingSettlements(data.upcoming);
            } else {
              setUpcomingSettlements([]);
            }
            if (data?.failed && Array.isArray(data.failed)) {
              setFailedSettlements(data.failed);
            } else {
              setFailedSettlements([]);
            }
          } else {
            setSettlementListState([]);
            setUpcomingSettlements([]);
            setFailedSettlements([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock settlements:', err);
        if (isMounted) {
          setSettlementListState([]);
          setUpcomingSettlements([]);
          setFailedSettlements([]);
        }
      });
    return () => { isMounted = false; };
  }, [activeTab]);

  const selectedSettlement = selectedSettlementId
    ? (settlementListState.find(s => s.settlementId === selectedSettlementId) || null)
    : null;

  const handleSelectRow = (sId: string) => {
    setSelectedSettlementId(sId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedSettlementId('');
  };

  const renderStatusBadge = (status: SettlementItem['status']) => {
    switch (status) {
      case 'Settled':
        return <span className="sm-status-pill settled">Settled</span>;
      case 'Pending':
        return <span className="sm-status-pill pending">Pending</span>;
      case 'Failed':
        return <span className="sm-status-pill failed">Failed</span>;
      case 'On Hold':
        return <span className="sm-status-pill on-hold">On Hold</span>;
      case 'Under Review':
        return <span className="sm-status-pill under-review">Under Review</span>;
    }
  };

  return (
    <div className="settlement-monitoring-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN INNER BODY */}
      <main className="sm-inner-dashboard">
        {/* Title & Top Controls */}
        <div className="sm-title-row">
          <div className="sm-title-text">
            <h1>Settlement Monitoring</h1>
            <p>Monitor trade settlements, settlement cycles and pending settlements.</p>
          </div>

          <div className="sm-title-controls" ref={companyMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="sm-company-picker-btn"
              onClick={() => {
                setShowCompanyMenu((o) => {
                  if (o) setCompanySearch('');
                  return !o;
                });
              }}
            >
              <span>{selectedCompany}</span>
              <ChevronDown size={12} color="#64748b" />
            </button>
            {showCompanyMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  right: 0,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                  width: '250px',
                  zIndex: 50,
                  overflow: 'hidden'
                }}
              >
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
                    const allCompanies = ['All Companies', ...Array.from(new Set(settlementListState.map((s) => s.company).filter(Boolean)))];
                    const filtered = allCompanies.filter((c) =>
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
                          setCurrentPage(1);
                        }}
                        style={{
                          padding: '7px 10px',
                          fontSize: '12px',
                          borderRadius: '6px',
                          fontWeight: selectedCompany === c ? 600 : 500,
                          color: selectedCompany === c ? '#2563eb' : '#334155',
                          backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent',
                          cursor: 'pointer'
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
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="sm-kpi-strip">
          {kpiMetrics.map((kpi, idx) => (
            <div key={idx} className="sm-metric-card">
              <div className="sm-metric-header-row">
                <div className={`sm-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="sm-metric-text-group">
                  <span className="sm-metric-title">{kpi.title}</span>
                  <span className="sm-metric-val">{kpi.val}</span>
                </div>
              </div>

              <div className={`sm-metric-bottom-trend ${kpi.isPositive ? 'positive' : 'negative'}`}>
                {kpi.isPositive ? <TrendingUp size={11} strokeWidth={2.5} /> : <TrendingDown size={11} strokeWidth={2.5} />}
                <span>{kpi.trend}</span>
                <span className="comp-txt">{kpi.compare}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Left Content + Right Settlement Details Panel */}
        <div className="sm-split-layout">
          {/* LEFT CONTENT CONTAINER */}
          <div className="sm-left-container">
            {/* Upper Two Charts Row: Settlement Volume Trend & Settlement Status Distribution */}
            <div className="sm-top-charts-row">
              {/* Left Chart: Combo Line & Bar Chart */}
              <div className="sm-chart-card">
                <div className="sm-chart-card-header">
                  <div className="sm-chart-card-title-wrap">
                    <div className="sm-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <TrendingUp size={14} />
                    </div>
                    <div>
                      <h4 className="sm-chart-card-title">Settlement Volume Trend</h4>
                      <p className="sm-chart-card-subtitle">Monthly trajectory of settled volume & transaction values</p>
                    </div>
                  </div>
                  <div className="sm-chart-header-controls">
                    <span className="sm-chart-count-badge">6 Months</span>
                  </div>
                </div>

                <div className="sm-chart-legend-top">
                  <span className="sm-legend-item">
                    <span className="sm-legend-dot" style={{ backgroundColor: '#2563eb' }} />
                    Settled Value (₹ Cr)
                  </span>
                  <span className="sm-legend-item">
                    <span className="sm-legend-rect" style={{ backgroundColor: '#93c5fd' }} />
                    No. of Settlements
                  </span>
                </div>

                <div className="sm-combo-chart-wrap">
                  <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                    <defs>
                      {/* Gradient fill under the trend line */}
                      <linearGradient id="smTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                      </linearGradient>

                      {/* Gradient for settlement volume bars */}
                      <linearGradient id="smBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.25" />
                      </linearGradient>
                    </defs>

                    {/* Y-axis guidelines */}
                    <line x1="28" y1="20" x2="350" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="24" y="23" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">20</text>

                    <line x1="28" y1="38" x2="350" y2="38" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="24" y="41" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">15</text>

                    <line x1="28" y1="56" x2="350" y2="56" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="24" y="59" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">10</text>

                    <line x1="28" y1="74" x2="350" y2="74" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="24" y="77" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">5</text>

                    <line x1="28" y1="92" x2="350" y2="92" stroke="#e2e8f0" strokeWidth="1" />
                    <text x="24" y="94.5" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">0</text>

                    {/* Y-axis rotated unit label */}
                    <text x="8" y="56" fontSize="7" fill="#64748b" transform="rotate(-90 8,56)" textAnchor="middle" fontWeight="600">
                      Value (₹ Cr)
                    </text>

                    {(() => {
                      const now = new Date();
                      const buckets = Array.from({ length: 6 }, (_, idx) => {
                        const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
                        return {
                          key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                          label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                          cr: 0,
                          txns: 0,
                        };
                      });

                      settlementListState.forEach((s: any) => {
                        const rawDate = s.settlementDate || s.createdAt || s.date;
                        if (!rawDate) return;
                        const d = new Date(rawDate);
                        if (Number.isNaN(d.getTime())) return;
                        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                        const b = buckets.find((m) => m.key === key);
                        if (!b) return;
                        const rawAmt = parseFloat(String(s.amount || s.settlementAmount || s.netAmount || 0).replace(/[^0-9.]/g, '')) || 0;
                        b.cr += rawAmt / 10000000;
                        b.txns += 1;
                      });

                      const maxCr = Math.max(1, ...buckets.map((b) => b.cr));
                      const maxTxns = Math.max(1, ...buckets.map((b) => b.txns));
                      const xs = [45, 103, 161, 219, 277, 335];
                      const ys = buckets.map((b) => 92 - (b.cr / maxCr) * 68);
                      const linePath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x} ${ys[i].toFixed(1)}`).join(' ');
                      const areaPath = `${linePath} L ${xs[5]} 92 L ${xs[0]} 92 Z`;

                      return (
                        <>
                          {buckets.map((b, i) => {
                            const barH = (b.txns / maxTxns) * 68;
                            return (
                              <rect
                                key={`bar-${b.key}`}
                                x={xs[i] - 9}
                                y={92 - barH}
                                width="18"
                                height={barH}
                                rx="3.5"
                                fill="url(#smBarGrad)"
                              />
                            );
                          })}
                          <path d={areaPath} fill="url(#smTrendGrad)" />
                          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" />
                          {buckets.map((b, i) => (
                            <React.Fragment key={`pt-${b.key}`}>
                              <text x={xs[i]} y={Math.max(12, ys[i] - 8)} fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">
                                ₹{b.cr.toFixed(1)}
                              </text>
                              <circle cx={xs[i]} cy={ys[i]} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                              <circle cx={xs[i]} cy={ys[i]} r="1.8" fill="#2563eb" />
                              <text x={xs[i]} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">
                                {b.label}
                              </text>
                            </React.Fragment>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                {/* Micro Metric Stat Summary Strip to utilize vertical space */}
                {(() => {
                  const totalCr = settlementListState.reduce((sum: number, s: any) => {
                    const rawAmt = parseFloat(String(s.amount || s.settlementAmount || s.netAmount || 0).replace(/[^0-9.]/g, '')) || 0;
                    return sum + rawAmt / 10000000;
                  }, 0);
                  const totalTxns = settlementListState.length;
                  return (
                    <>
                      <div className="sm-trend-stats-strip">
                        <div className="sm-trend-stat-chip">
                          <span className="chip-label">Total Value:</span>
                          <span className="chip-val">₹{totalCr.toFixed(2)} Cr</span>
                        </div>
                        <div className="sm-trend-stat-chip">
                          <span className="chip-label">Settlements:</span>
                          <span className="chip-val">{totalTxns} Txns</span>
                        </div>
                        <div className="sm-trend-stat-chip">
                          <span className="chip-label">Status:</span>
                          <span className="chip-val highlight">Live API</span>
                        </div>
                      </div>

                      <div className="sm-donut-footer-insight">
                        <span className="sm-donut-insight-dot" />
                        <span><strong>Settlement volume</strong> across <strong>{totalTxns} transactions</strong> totals <strong>₹{totalCr.toFixed(2)} Cr</strong> in the current pipeline.</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Right Chart: Donut Chart matching 1st image design */}
              <div className="sm-chart-card">
                <div className="sm-chart-card-header">
                  <div className="sm-chart-card-title-wrap">
                    <div className="sm-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="sm-chart-card-title">Settlement Status Distribution</h4>
                      <p className="sm-chart-card-subtitle">Distribution across active settlement workflows</p>
                    </div>
                  </div>
                  <span className="sm-chart-count-badge">1,156 Total</span>
                </div>

                <div className="sm-donut-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
                  {/* Left: Solid Pie Chart */}
                  <div className="sm-donut-visual-box">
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
                </div>

                {/* Footer Insight Pill */}
                <div className="sm-donut-footer-insight">
                  <span className="sm-donut-insight-dot" />
                  <span><strong>Settled</strong> accounts for <strong>84.9%</strong> of all quarterly settlements.</span>
                </div>
              </div>
            </div>

            {/* Horizontal Tabs */}
            <div className="sm-tabs-bar">
              <button
                className={`sm-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <FileText size={13} />
                <span>All Settlements</span>
              </button>
              <button
                className={`sm-tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                onClick={() => setActiveTab('pending')}
              >
                <span className="sm-tab-dot" style={{ backgroundColor: '#f59e0b' }} />
                <span>Pending</span>
              </button>
              <button
                className={`sm-tab-btn ${activeTab === 'failed' ? 'active' : ''}`}
                onClick={() => setActiveTab('failed')}
              >
                <span className="sm-tab-dot" style={{ backgroundColor: '#ef4444' }} />
                <span>Failed</span>
              </button>
              <button
                className={`sm-tab-btn ${activeTab === 'on-hold' ? 'active' : ''}`}
                onClick={() => setActiveTab('on-hold')}
              >
                <span className="sm-tab-dot" style={{ backgroundColor: '#a855f7' }} />
                <span>On Hold</span>
              </button>
              <button
                className={`sm-tab-btn ${activeTab === 'under-review' ? 'active' : ''}`}
                onClick={() => setActiveTab('under-review')}
              >
                <span className="sm-tab-dot" style={{ backgroundColor: '#2563eb' }} />
                <span>Under Review</span>
              </button>
            </div>

            {/* Controls Toolbar */}
            <div className="sm-filter-toolbar" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div className="sm-search-input-box" style={{ flex: '1 1 220px' }}>
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Search by settlement ID, trade ID, company, investor..."
                />
              </div>

              <select
                className="sm-filter-dropdown-btn"
                value={filterCompany}
                onChange={(e) => { setFilterCompany(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(settlementListState.map((s) => s.company).filter(Boolean))).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                className="sm-filter-dropdown-btn"
                value={filterShareClass}
                onChange={(e) => { setFilterShareClass(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Share Classes">All Share Classes</option>
                {Array.from(new Set(settlementListState.map((s) => s.shareClass).filter(Boolean))).map((sc) => (
                  <option key={sc} value={sc}>{sc}</option>
                ))}
              </select>

              <select
                className="sm-filter-dropdown-btn"
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Status">All Status</option>
                {Array.from(new Set(settlementListState.map((s) => s.status).filter(Boolean))).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>

              <input
                type="date"
                className="sm-filter-dropdown-btn"
                value={filterDate}
                onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
                title="Filter by Settlement Date"
              />
            </div>

            {/* Main Data Table */}
            <div className="sm-table-card">
              <div className="sm-table-responsive-wrapper">
                <table className="sm-exact-table">
                  <thead>
                    <tr>
                      <th>Settlement ID</th>
                      <th>Trade ID</th>
                      <th>Company</th>
                      <th>Investor</th>
                      <th>Share Class</th>
                      <th>Amount (₹)</th>
                      <th>Settlement Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlementListState.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No settlements found
                        </td>
                      </tr>
                    ) : (
                      settlementListState.filter(s => {
                        if (selectedCompany !== 'All Companies' && s.company !== selectedCompany) return false;
                        if (filterCompany !== 'All Companies' && s.company !== filterCompany) return false;
                        if (filterShareClass !== 'All Share Classes' && s.shareClass !== filterShareClass) return false;
                        if (filterStatus !== 'All Status' && s.status !== filterStatus) return false;
                        if (activeTab !== 'all') {
                          const st = (s.status || '').toLowerCase().replace(/\s+/g, '-');
                          if ((activeTab as string) === 'settled' && st !== 'settled' && st !== 'completed') return false;
                          if (activeTab === 'pending' && st !== 'pending') return false;
                          if (activeTab === 'failed' && st !== 'failed') return false;
                          if (activeTab === 'on-hold' && st !== 'on-hold') return false;
                          if (activeTab === 'under-review' && st !== 'under-review') return false;
                        }
                        if (searchQuery.trim()) {
                          const q = searchQuery.toLowerCase();
                          if (![s.settlementId, s.tradeId, s.company, s.investor, s.shareClass].some(v => (v || '').toLowerCase().includes(q))) return false;
                        }
                        return true;
                      }).slice((currentPage - 1) * pageSize, currentPage * pageSize).map(item => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedSettlementId === item.settlementId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.settlementId)}
                        >
                          <td
                            className="sm-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.settlementId);
                            }}
                          >
                            {item.settlementId}
                          </td>
                          <td className="sm-code-col">{item.tradeId}</td>
                          <td>{item.company}</td>
                          <td>{item.investor}</td>
                          <td>{item.shareClass}</td>
                          <td style={{ fontWeight: 700, color: '#0f172a' }}>{item.amount}</td>
                          <td>{item.settlementDate}</td>
                          <td>{renderStatusBadge(item.status)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="sm-action-dots-btn">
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
              {(() => {
                const totalItems = (selectedCompany === 'All Companies' ? settlementListState : settlementListState.filter(s => s.company === selectedCompany)).length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="sm-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} settlements</span>
                    <div className="sm-page-controls">
                      <button className="sm-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))}><ChevronLeft size={11} /></button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`sm-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="sm-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}><ChevronRight size={11} /></button>
                      <select className="sm-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom Two Tables: Upcoming Settlements & Failed Settlements */}
            <div className="sm-bottom-tables-row">
              {/* Upcoming Settlements */}
              <div className="sm-bottom-mini-card">
                <div className="sm-mini-card-header">
                  <div className="sm-mini-card-title">
                    <Calendar size={13} color="#2563eb" />
                    <span>Upcoming Settlements</span>
                  </div>
                  <span className="sm-view-all-link">
                    View All <ChevronRight size={11} strokeWidth={2.4} />
                  </span>
                </div>

                <table className="sm-mini-table">
                  <thead>
                    <tr>
                      <th>Settlement ID</th>
                      <th>Trade ID</th>
                      <th>Company</th>
                      <th>Amount (₹)</th>
                      <th>Expected Date</th>
                      <th>Days Left</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingSettlements.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                          No upcoming settlements
                        </td>
                      </tr>
                    ) : (
                      upcomingSettlements.map(row => (
                        <tr key={row.id}>
                          <td className="sm-code-col">{row.settlementId}</td>
                          <td className="sm-code-col">{row.tradeId}</td>
                          <td>{row.company}</td>
                          <td>{row.amount}</td>
                          <td>{row.expectedDate}</td>
                          <td className="sm-days-left-red">{row.daysLeft}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Failed Settlements */}
              <div className="sm-bottom-mini-card">
                <div className="sm-mini-card-header">
                  <div className="sm-mini-card-title red">
                    <AlertTriangle size={13} color="#dc2626" />
                    <span>Failed Settlements</span>
                  </div>
                  <span className="sm-view-all-link">
                    View All <ChevronRight size={11} strokeWidth={2.4} />
                  </span>
                </div>

                <table className="sm-mini-table">
                  <thead>
                    <tr>
                      <th>Settlement ID</th>
                      <th>Trade ID</th>
                      <th>Company</th>
                      <th>Amount (₹)</th>
                      <th>Reason</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {failedSettlements.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                          No failed settlements
                        </td>
                      </tr>
                    ) : (
                      failedSettlements.map(row => (
                        <tr key={row.id}>
                          <td className="sm-code-col">{row.settlementId}</td>
                          <td className="sm-code-col">{row.tradeId}</td>
                          <td>{row.company}</td>
                          <td>{row.amount}</td>
                          <td className="sm-reason-red">{row.reason}</td>
                          <td>{row.date}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: SETTLEMENT DETAILS PANEL (No Overlap) */}
          {isDetailsOpen && selectedSettlement && selectedSettlement.settlementId && (
            <div className="sm-details-panel">
              {/* Header */}
              <div className="sm-details-header">
                <h3>Settlement Details</h3>
                <button
                  type="button"
                  className="sm-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* ST Profile Summary */}
              <div className="sm-details-summary-card">
                <div className="sm-avatar-badge">
                  <div className="sm-avatar-large">ST</div>
                  <div>
                    <div className="sm-settlement-id-title">{selectedSettlement.settlementId}</div>
                    <div className="sm-settlement-type-subtitle">Trade Settlement • {selectedSettlement.company}</div>
                    <div className="sm-created-time-text">Created on {selectedSettlement.settlementDate}, 10:15 AM</div>
                  </div>
                </div>
                {renderStatusBadge(selectedSettlement.status)}
              </div>

              {/* Details Tabs */}
              <div className="sm-details-tabs-bar">
                <button
                  className={`sm-details-tab-btn ${activeDetailsTab === 'details' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('details')}
                >
                  Details
                </button>
                <button
                  className={`sm-details-tab-btn ${activeDetailsTab === 'timeline' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('timeline')}
                >
                  Timeline
                </button>
                <button
                  className={`sm-details-tab-btn ${activeDetailsTab === 'related' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('related')}
                >
                  Related Transactions
                </button>
                <button
                  className={`sm-details-tab-btn ${activeDetailsTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('documents')}
                >
                  Documents
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="sm-details-content-body">
                {activeDetailsTab === 'details' && (
                  <>
                {/* Section 1: Settlement Information */}
                <div className="sm-section-title-wrap">
                  <Lock size={12} color="#2563eb" />
                  <span>Settlement Information</span>
                </div>

                <table className="sm-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Settlement ID</td>
                      <td className="value-td">{selectedSettlement.settlementId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Trade ID</td>
                      <td className="value-td">{selectedSettlement.tradeId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{selectedSettlement.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor</td>
                      <td className="value-td">{selectedSettlement.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedSettlement.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Amount (₹)</td>
                      <td className="value-td">{selectedSettlement.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Settlement Date</td>
                      <td className="value-td">{selectedSettlement.settlementDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Date</td>
                      <td className="value-td">{selectedSettlement.settlementDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedSettlement.status)}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Settlement Bank</td>
                      <td className="value-td">HDFC Bank</td>
                    </tr>
                    <tr>
                      <td className="label-td">Reference No</td>
                      <td className="value-td" style={{ wordBreak: 'break-all' }}>HDFCTST123456</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{(selectedSettlement as any)?.settledBy || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">28 Sep 2026, 10:15 AM</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 2: Settlement Steps */}
                <div className="sm-section-title-wrap" style={{ marginTop: '10px' }}>
                  <CheckCircle2 size={12} color="#2563eb" />
                  <span>Settlement Steps</span>
                </div>

                <div className="sm-steps-timeline">
                  <div className="sm-step-row">
                    <div className="sm-step-left">
                      <div className="sm-step-icon done">✓</div>
                      <span className="sm-step-title">Trade Confirmation</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className="sm-step-status-pill completed">Completed</span>
                      <span className="sm-step-time">(28 Sep, 10:15 AM)</span>
                    </div>
                  </div>

                  <div className="sm-step-row">
                    <div className="sm-step-left">
                      <div className="sm-step-icon pending">●</div>
                      <span className="sm-step-title">Payment Received</span>
                    </div>
                    <span className="sm-step-status-pill pending">Pending</span>
                  </div>

                  <div className="sm-step-row">
                    <div className="sm-step-left">
                      <div className="sm-step-icon inactive">○</div>
                      <span className="sm-step-title">Shares Transfer</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className="sm-step-status-pill not-started">Not Started</span>
                      <span className="sm-step-time">-</span>
                    </div>
                  </div>

                  <div className="sm-step-row">
                    <div className="sm-step-left">
                      <div className="sm-step-icon inactive">○</div>
                      <span className="sm-step-title">Settlement Complete</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className="sm-step-status-pill not-started">Not Started</span>
                      <span className="sm-step-time">-</span>
                    </div>
                  </div>
                </div>

                {/* Section 3: Payment Information */}
                <div className="sm-section-title-wrap" style={{ marginTop: '10px' }}>
                  <Lock size={12} color="#2563eb" />
                  <span>Payment Information</span>
                </div>

                <table className="sm-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Payment Mode</td>
                      <td className="value-td">NEFT</td>
                    </tr>
                    <tr>
                      <td className="label-td">UTR No</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Payment Date</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Amount Received (₹)</td>
                      <td className="value-td">0</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Amount (₹)</td>
                      <td className="value-td">{selectedSettlement?.amount || '-'}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 4: Additional Information */}
                <div className="sm-section-title-wrap" style={{ marginTop: '10px' }}>
                  <FileText size={12} color="#2563eb" />
                  <span>Additional Information</span>
                </div>

                <table className="sm-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Attachments</td>
                      <td className="value-td">
                        <span>2 Files</span>
                        <span style={{ color: '#2563eb', textDecoration: 'underline', marginLeft: '8px', cursor: 'pointer' }}>View</span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Settlement Cycle (T+1) Card matching second image */}
                <div className="sm-settlement-cycle-card">
                  <div className="sm-cycle-card-header">
                    <div className="sm-cycle-header-left">
                      <Clock size={13} color="#2563eb" />
                      <span className="sm-cycle-title">Settlement Cycle (T+1)</span>
                    </div>
                    <span className="sm-cycle-on-track-badge">On Track</span>
                  </div>
                  <div className="sm-cycle-dashed-divider" />
                  <div className="sm-cycle-grid">
                    <div className="sm-cycle-col">
                      <span className="sm-cycle-label">Target Cutoff</span>
                      <span className="sm-cycle-val">28 Sep 2026, 03:30 PM</span>
                    </div>
                    <div className="sm-cycle-col">
                      <span className="sm-cycle-label">SLA Window</span>
                      <span className="sm-cycle-val highlight">4h 15m remaining</span>
                    </div>
                  </div>
                  <p className="sm-cycle-desc">
                    Automated share allocation triggers upon final RTGS/NEFT settlement confirmation.
                  </p>
                </div>
                  </>
                )}

                {activeDetailsTab === 'timeline' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="sm-section-title-wrap">
                      <Clock size={12} color="#2563eb" />
                      <span>Settlement Timeline</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Settlement Initiated ({selectedSettlement.settlementId})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Date: {selectedSettlement.settlementDate || '-'} • Status: {selectedSettlement.status}</div>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'related' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="sm-section-title-wrap">
                      <Layers size={12} color="#2563eb" />
                      <span>Related Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Trade ID: {selectedSettlement.tradeId || '-'} ({selectedSettlement.company})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Investor: {selectedSettlement.investor} • Amount: {selectedSettlement.amount}</div>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'documents' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="sm-section-title-wrap">
                      <FileText size={12} color="#2563eb" />
                      <span>Supporting Documents</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No documents attached for {selectedSettlement.settlementId}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions Footer */}
              <div className="sm-action-buttons-footer">
                <button className="sm-btn-settled">Mark as Settled</button>
                <button className="sm-btn-failed">Mark as Failed</button>
                <button className="sm-btn-request-info">Request Info</button>
                <button className="sm-btn-more-dots">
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

export default SettlementMonitoring;
