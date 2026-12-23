import React, { useState, useEffect, useRef } from 'react';
import {
  Landmark,
  Clock,
  AlertTriangle,
  Search,
  ChevronDown,
  Calendar,
  Plus,
  MoreVertical,
  X,
  FileText,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Share2,
  ExternalLink,
  Lock,
  ShieldCheck,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/EscrowMonitoring.css';

interface EscrowAccountItem {
  id: number;
  escrowId: string;
  company: string;
  tradeId: string;
  investor: string;
  shareClass: string;
  amount: string;
  status: 'Available' | 'On Hold' | 'Pending Release' | 'Disputed';
  createdOn: string;
  expectedRelease: string;
}

interface UpcomingReleaseItem {
  id: number;
  escrowId: string;
  company: string;
  amount: string;
  expectedRelease: string;
  daysLeft: number;
}

interface EscrowExceptionItem {
  id: number;
  escrowId: string;
  type: 'Dispute' | 'Hold';
  amount: string;
  reason: string;
  daysSince: number;
}


const EscrowMonitoring: React.FC = () => {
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
  const [hoveredPieIdx, setHoveredPieIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCompany, setFilterCompany] = useState<string>('All Companies');
  const [filterShareClass, setFilterShareClass] = useState<string>('All Share Classes');
  const [filterStatus, setFilterStatus] = useState<string>('All Status');
  const [filterDate, setFilterDate] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState({
    company: '',
    tradeId: '',
    investor: '',
    shareClass: '',
    amount: '',
    status: 'On Hold',
    createdOn: new Date().toISOString().split('T')[0],
    expectedRelease: '',
    notes: ''
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState<'all' | 'onhold' | 'pendingrelease' | 'released' | 'disputed' | 'exceptions'>('all');
  const [detailTab, setDetailTab] = useState<'details' | 'transactions' | 'history' | 'notes'>('details');
  const [selectedEscrowId, setSelectedEscrowId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const [apiKpis, setApiKpis] = useState<any[]>([]);

  // Top 5 KPI Cards wired to live API response
  const kpiData = [
    {
      label: apiKpis[0]?.label || 'Total Escrow Balance',
      value: apiKpis[0]?.value || '₹ 0',
      change: apiKpis[0]?.change || '0%',
      compareText: apiKpis[0]?.subtitle || 'Live DB',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      trendClass: 'green-trend'
    },
    {
      label: apiKpis[1]?.label || 'On Hold / Locked',
      value: apiKpis[1]?.value || '₹ 0',
      change: apiKpis[1]?.change || '0%',
      compareText: apiKpis[1]?.subtitle || 'Active holds',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      trendClass: 'red-trend'
    },
    {
      label: apiKpis[2]?.label || 'Released / Completed',
      value: apiKpis[2]?.value || '₹ 0',
      change: apiKpis[2]?.change || '0%',
      compareText: apiKpis[2]?.subtitle || 'Settled',
      icon: <Share2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      trendClass: 'green-trend'
    },
    {
      label: apiKpis[3]?.label || 'Pending Release',
      value: apiKpis[3]?.value || '₹ 0',
      change: apiKpis[3]?.change || '0%',
      compareText: apiKpis[3]?.subtitle || 'Awaiting release',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange',
      trendClass: 'red-trend'
    },
    {
      label: apiKpis[4]?.label || 'Exceptions / Cancelled',
      value: apiKpis[4]?.value || '0',
      change: apiKpis[4]?.change || '0%',
      compareText: apiKpis[4]?.subtitle || 'Cancelled',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      trendClass: 'red-trend'
    }
  ];

  const [escrowListState, setEscrowListState] = useState<EscrowAccountItem[]>([]);
  const [upcomingReleases, setUpcomingReleases] = useState<any[]>([]);
  const [escrowExceptions, setEscrowExceptions] = useState<any[]>([]);

  const totalEscrow = escrowListState.length;
  const onHoldCount = escrowListState.filter(e => e.status === 'On Hold').length;
  const pendingReleaseCount = escrowListState.filter(e => e.status === 'Pending Release').length;
  const availableCount = escrowListState.filter(e => e.status === 'Available').length;
  const disputedCount = escrowListState.filter(e => e.status === 'Disputed').length;

  // Donut chart status breakdown matching live data
  const donutBreakdown = [
    { label: 'Available', count: availableCount, pct: totalEscrow ? `${((availableCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'On Hold', count: onHoldCount, pct: totalEscrow ? `${((onHoldCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Pending Release', count: pendingReleaseCount, pct: totalEscrow ? `${((pendingReleaseCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' },
    { label: 'Disputed', count: disputedCount, pct: totalEscrow ? `${((disputedCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#8b5cf6', bg: '#ede9fe' }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getEscrowMonitoring(activeTab)
      .then((data: any) => {
        if (isMounted) {
          if (Array.isArray(data?.kpis)) {
            setApiKpis(data.kpis);
          }
          const items = data?.accounts || data?.escrowAccounts || [];
          if (Array.isArray(items) && items.length > 0) {
            const mapped = items.map((e: any, idx: number) => ({
              id: e.id || e.number || idx + 1,
              escrowId: e.escrowId || `ESC-40${idx + 1}`,
              company: e.company || 'Atirath Holdings',
              tradeId: e.tradeId || `TRD-2026-90${idx + 1}`,
              investor: e.investor || 'Investor',
              shareClass: e.shareClass || 'Equity - A',
              amount: typeof e.amount === 'number' ? e.amount.toLocaleString('en-IN') : (e.amount || '0'),
              status: e.status || 'Available',
              createdOn: e.createdOn || '24 Sep 2026',
              expectedRelease: e.expectedRelease || '28 Sep 2026'
            }));
            setEscrowListState(mapped);
            if (data?.upcomingReleases && Array.isArray(data.upcomingReleases)) {
              setUpcomingReleases(data.upcomingReleases);
            } else {
              setUpcomingReleases(mapped.filter((e: EscrowAccountItem) => e.status === 'Pending Release').slice(0, 4).map((e: EscrowAccountItem) => ({
                id: e.id,
                escrowId: e.escrowId,
                company: e.company,
                amount: e.amount,
                expectedRelease: e.expectedRelease,
                daysLeft: '2 days'
              })));
            }
            if (data?.exceptions && Array.isArray(data.exceptions)) {
              setEscrowExceptions(data.exceptions);
            } else {
              setEscrowExceptions(mapped.filter((e: EscrowAccountItem) => e.status === 'Disputed' || e.status === 'On Hold').slice(0, 3).map((e: EscrowAccountItem) => ({
                id: e.id,
                escrowId: e.escrowId,
                type: e.status,
                amount: e.amount,
                reason: `${e.status} status flagged for verification`,
                daysSince: '2 days'
              })));
            }
          } else {
            setEscrowListState([]);
            setUpcomingReleases([]);
            setEscrowExceptions([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock escrow accounts:', err);
        if (isMounted) {
          setEscrowListState([]);
          setUpcomingReleases([]);
          setEscrowExceptions([]);
        }
      });
    return () => { isMounted = false; };
  }, [activeTab, selectedCompany]);

  const selectedEscrow = selectedEscrowId
    ? (escrowListState.find(e => e.escrowId === selectedEscrowId) || null)
    : null;

  const handleSelectRow = (escrowId: string) => {
    setSelectedEscrowId(escrowId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedEscrowId('');
  };

  const renderStatusBadge = (status: string) => {
    const cls = (status || "").toLowerCase().replace(/\s+/g, '-');
    return <span className={`em-status-pill ${cls}`}>{status}</span>;
  };

  return (
    <div className="escrow-monitoring-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN BODY */}
      <main className="em-inner-dashboard">
        {/* Title Row */}
        <div className="em-title-row">
          <div className="em-title-text">
            <h1>Escrow Monitoring</h1>
            <p>Monitor escrow balances, holds, releases and linked transactions.</p>
          </div>

          <div className="em-controls-cluster">
            {/* Company Select */}
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="em-select-box"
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
                            setCurrentPage(1);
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

            {/* Create Escrow Button */}
            <button className="em-create-btn" onClick={() => setShowCreateModal(true)}>
              <Landmark size={14} strokeWidth={2.8} />
              <span>Create Escrow</span>
            </button>
          </div>
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="em-kpi-strip">
          {kpiData.map((kpi, idx) => (
            <div key={idx} className="em-metric-card">
              <div className="em-metric-header-row">
                <div className={`em-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="em-metric-text-group">
                  <span className="em-metric-lbl">{kpi.label}</span>
                  <span className="em-metric-val">{kpi.value}</span>
                </div>
              </div>
              <div className={`em-metric-bottom-trend ${kpi.trendClass}`}>
                <span>↑ {kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Main Content (Left) + Escrow Details (Right) */}
        <div className="em-split-layout">
          {/* LEFT COLUMN: Upper Charts + Tabs + s + Table + Bottom Tables */}
          <div className="em-left-container">
            {/* Upper Two Charts Row: Escrow Balance Trend & Escrow Status Distribution */}
            <div className="em-top-charts-row">
              {/* Left Chart: Escrow Balance Trend */}
              <div className="em-chart-card">
                <div className="em-chart-card-header">
                  <div className="em-chart-card-title-wrap">
                    <div className="em-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <TrendingUp size={14} />
                    </div>
                    <div>
                      <h4 className="em-chart-card-title">Escrow Balance Trend</h4>
                      <p className="em-chart-card-subtitle">Monthly trajectory of maintained vs. released escrow funds</p>
                    </div>
                  </div>
                  <span className="em-chart-count-badge">6 Months</span>
                </div>

                <div className="em-chart-legend-top">
                  <span className="em-legend-item">
                    <span className="em-legend-dot" style={{ backgroundColor: '#2563eb' }} />
                    Maintained Balance (₹ Cr)
                  </span>
                  <span className="em-legend-item">
                    <span className="em-legend-rect" style={{ backgroundColor: '#34d399' }} />
                    Released Funds (₹ Cr)
                  </span>
                </div>

                <div className="em-line-chart-wrap">
                  <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                    <defs>
                      {/* Gradient fill under the Maintained Balance spline curve */}
                      <linearGradient id="emTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                      </linearGradient>

                      {/* Gradient for Released Escrow Funds column bars */}
                      <linearGradient id="emReleasedBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.25" />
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
                      Amount (₹ Cr)
                    </text>

                    {(() => {
                      const now = new Date();
                      const buckets = Array.from({ length: 6 }, (_, idx) => {
                        const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
                        return {
                          key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                          label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                          maintainedCr: 0,
                          releasedCr: 0,
                        };
                      });

                      escrowListState.forEach((e: any) => {
                        const rawDate = e.createdAt || e.date || e.escrowDate;
                        if (!rawDate) return;
                        const d = new Date(rawDate);
                        if (Number.isNaN(d.getTime())) return;
                        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                        const b = buckets.find((m) => m.key === key);
                        if (!b) return;
                        const amt = parseFloat(String(e.escrowAmount || e.amount || 0).replace(/[^0-9.]/g, '')) || 0;
                        const cr = amt / 10000000;
                        const st = String(e.status || '').toLowerCase();
                        if (st.includes('releas') || st.includes('complet')) b.releasedCr += cr;
                        else b.maintainedCr += cr;
                      });

                      const maxCr = Math.max(1, ...buckets.map((b) => Math.max(b.maintainedCr, b.releasedCr)));
                      const xs = [45, 103, 161, 219, 277, 335];
                      const ys = buckets.map((b) => 92 - (b.maintainedCr / maxCr) * 68);
                      const linePath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x} ${ys[i].toFixed(1)}`).join(' ');
                      const areaPath = `${linePath} L ${xs[5]} 92 L ${xs[0]} 92 Z`;

                      return (
                        <>
                          {buckets.map((b, i) => {
                            const barH = (b.releasedCr / maxCr) * 68;
                            return (
                              <rect
                                key={`bar-${b.key}`}
                                x={xs[i] - 9}
                                y={92 - barH}
                                width="18"
                                height={barH}
                                rx="3.5"
                                fill="url(#emReleasedBarGrad)"
                              />
                            );
                          })}
                          <path d={areaPath} fill="url(#emTrendGrad)" />
                          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" />
                          {buckets.map((b, i) => (
                            <React.Fragment key={`pt-${b.key}`}>
                              <text x={xs[i]} y={Math.max(12, ys[i] - 8)} fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">
                                ₹{b.maintainedCr.toFixed(1)}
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

                {/* Micro Metric Stat Summary Strip to utilize vertical gap */}
                {(() => {
                  let activeCr = 0;
                  let releasedCr = 0;
                  escrowListState.forEach((e: any) => {
                    const amt = parseFloat(String(e.escrowAmount || e.amount || 0).replace(/[^0-9.]/g, '')) || 0;
                    const cr = amt / 10000000;
                    const st = String(e.status || '').toLowerCase();
                    if (st.includes('releas') || st.includes('complet')) releasedCr += cr;
                    else activeCr += cr;
                  });
                  return (
                    <>
                      <div className="em-trend-stats-strip">
                        <div className="em-trend-stat-chip">
                          <span className="chip-label">Active Balance:</span>
                          <span className="chip-val">₹{activeCr.toFixed(2)} Cr</span>
                        </div>
                        <div className="em-trend-stat-chip">
                          <span className="chip-label">Total Released:</span>
                          <span className="chip-val">₹{releasedCr.toFixed(2)} Cr</span>
                        </div>
                        <div className="em-trend-stat-chip">
                          <span className="chip-label">Escrows:</span>
                          <span className="chip-val highlight">{escrowListState.length} Total</span>
                        </div>
                      </div>

                      <div className="em-donut-footer-insight">
                        <span className="em-donut-insight-dot" />
                        <span><strong>Active escrow custody</strong> stands at <strong>₹{activeCr.toFixed(2)} Cr</strong>, with cumulative fund releases reaching <strong>₹{releasedCr.toFixed(2)} Cr</strong>.</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Right Chart: Escrow Status Distribution matching 1st image design */}
              <div className="em-chart-card">
                <div className="em-chart-card-header">
                  <div className="em-chart-card-title-wrap">
                    <div className="em-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="em-chart-card-title">Escrow Status Distribution</h4>
                      <p className="em-chart-card-subtitle">Capital allocation across escrow accounts</p>
                    </div>
                  </div>
                  <span className="em-chart-count-badge">₹ 12.8 Cr Total</span>
                </div>

                <div className="em-donut-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
                  {/* Solid Pie Chart */}
                  <div className="em-donut-visual-box" style={{ position: 'relative' }}>
                    {hoveredPieIdx !== null && donutBreakdown[hoveredPieIdx] && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-10px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          background: '#0f172a',
                          color: '#ffffff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.25)',
                          zIndex: 10,
                          pointerEvents: 'none',
                        }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: donutBreakdown[hoveredPieIdx].color || '#2563eb' }} />
                        <span>{donutBreakdown[hoveredPieIdx].label}</span>
                        <span style={{ color: '#93c5fd' }}>({donutBreakdown[hoveredPieIdx].pct || donutBreakdown[hoveredPieIdx].count})</span>
                      </div>
                    )}
                    <svg viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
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
                            const isHovered = hoveredPieIdx === idx;
                            const offsetR = isHovered ? 3.5 : 0;
                            const dx = Math.cos(midRad) * offsetR;
                            const dy = Math.sin(midRad) * offsetR;
                            currentAngle += sliceAngle;
                            return (
                              <g
                                key={idx}
                                transform={`translate(${dx}, ${dy})`}
                                style={{ cursor: 'pointer', transition: 'transform 0.15s ease' }}
                                onMouseEnter={() => setHoveredPieIdx(idx)}
                                onMouseLeave={() => setHoveredPieIdx(null)}
                              >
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
                <div className="em-donut-footer-insight">
                  <span className="em-donut-insight-dot" />
                  <span><strong>Available</strong> escrow balance accounts for <strong>67.2%</strong> of total capital in custody.</span>
                </div>
              </div>
            </div>

            {/* Horizontal Tabs */}
            <div className="em-tabs-bar">
              <button
                className={`em-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <Landmark size={13} />
                <span>All Escrow Accounts</span>
              </button>
              <button
                className={`em-tab-btn ${activeTab === 'onhold' ? 'active' : ''}`}
                onClick={() => setActiveTab('onhold')}
              >
                <Lock size={13} />
                <span>On Hold</span>
              </button>
              <button
                className={`em-tab-btn ${activeTab === 'pendingrelease' ? 'active' : ''}`}
                onClick={() => setActiveTab('pendingrelease')}
              >
                <Clock size={13} />
                <span>Pending Release</span>
              </button>
              <button
                className={`em-tab-btn ${activeTab === 'released' ? 'active' : ''}`}
                onClick={() => setActiveTab('released')}
              >
                <Share2 size={13} />
                <span>Released</span>
              </button>
              <button
                className={`em-tab-btn ${activeTab === 'disputed' ? 'active' : ''}`}
                onClick={() => setActiveTab('disputed')}
              >
                <AlertTriangle size={13} />
                <span>Disputed</span>
              </button>
              <button
                className={`em-tab-btn ${activeTab === 'exceptions' ? 'active' : ''}`}
                onClick={() => setActiveTab('exceptions')}
              >
                <AlertTriangle size={13} />
                <span>Exceptions</span>
              </button>
            </div>

            {/* Toolbar */}
            <div className="em-filter-toolbar" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div className="em-inline-search" style={{ flex: '1 1 220px' }}>
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Search by escrow ID, company, trade ID, investor..."
                />
              </div>

              <select
                className="em-filter-dropdown-btn"
                value={filterCompany}
                onChange={(e) => { setFilterCompany(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(escrowListState.map((s) => s.company).filter(Boolean))).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                className="em-filter-dropdown-btn"
                value={filterShareClass}
                onChange={(e) => { setFilterShareClass(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Share Classes">All Share Classes</option>
                {Array.from(new Set(escrowListState.map((s) => s.shareClass).filter(Boolean))).map((sc) => (
                  <option key={sc} value={sc}>{sc}</option>
                ))}
              </select>

              <select
                className="em-filter-dropdown-btn"
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Status">All Status</option>
                {Array.from(new Set(escrowListState.map((s) => s.status).filter(Boolean))).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>

              <input
                type="date"
                className="em-filter-dropdown-btn"
                value={filterDate}
                onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
                title="Filter by Created Date"
              />
            </div>

            {/* Main Escrow Data Table */}
            <div className="em-table-card">
              <div className="em-table-responsive-wrapper">
                <table className="em-exact-table">
                  <thead>
                    <tr>
                      <th>Escrow ID</th>
                      <th>Company</th>
                      <th>Trade ID</th>
                      <th>Investor</th>
                      <th>Share Class</th>
                      <th>Amount (₹)</th>
                      <th>Status</th>
                      <th>Created On</th>
                      <th>Expected Release</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {escrowListState.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No escrow accounts found
                        </td>
                      </tr>
                    ) : (
                      escrowListState.filter(item => {
                        if (filterCompany !== 'All Companies' && item.company !== filterCompany) return false;
                        if (filterShareClass !== 'All Share Classes' && item.shareClass !== filterShareClass) return false;
                        if (filterStatus !== 'All Status' && item.status !== filterStatus) return false;
                        if (activeTab !== 'all') {
                          const st = (item.status || '').toLowerCase().replace(/\s+/g, '-');
                          if (activeTab === 'onhold' && st !== 'on-hold') return false;
                          if (activeTab === 'pendingrelease' && st !== 'pending-release' && st !== 'pending') return false;
                          if (activeTab === 'released' && st !== 'released' && st !== 'completed' && st !== 'available') return false;
                          if (activeTab === 'disputed' && st !== 'disputed') return false;
                          if (activeTab === 'exceptions' && st !== 'exceptions' && st !== 'disputed' && st !== 'on-hold') return false;
                        }
                        if (searchQuery.trim()) {
                          const q = searchQuery.toLowerCase();
                          if (![item.escrowId, item.company, item.tradeId, item.investor, item.shareClass].some(v => (v || '').toLowerCase().includes(q))) return false;
                        }
                        return true;
                      }).slice((currentPage - 1) * pageSize, currentPage * pageSize).map(item => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedEscrowId === item.escrowId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.escrowId)}
                        >
                          <td
                            className="em-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.escrowId);
                            }}
                          >
                            {item.escrowId}
                          </td>
                          <td>{item.company}</td>
                          <td className="em-code-col">{item.tradeId}</td>
                          <td>{item.investor}</td>
                          <td>{item.shareClass}</td>
                          <td style={{ fontWeight: 700, color: '#0f172a' }}>{item.amount}</td>
                          <td>{renderStatusBadge(item.status)}</td>
                          <td>{item.createdOn}</td>
                          <td>{item.expectedRelease}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="em-action-dots-btn">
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
                const totalItems = escrowListState.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="em-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} escrow accounts</span>
                    <div className="em-page-controls">
                      <button className="em-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))}><ChevronLeft size={11} /></button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`em-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="em-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}><ChevronRight size={11} /></button>
                      <select className="em-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom Two Tables: Upcoming Releases & Escrow Exceptions */}
            <div className="em-bottom-tables-row">
              {/* Upcoming Releases */}
              <div className="em-bottom-mini-card">
                <div className="em-mini-card-title">
                  <Calendar size={13} color="#2563eb" />
                  <span>Upcoming Releases</span>
                </div>

                <div className="em-mini-table-scroll-wrap">
                  <table className="em-mini-table">
                    <thead>
                      <tr>
                        <th>Escrow ID</th>
                        <th>Company</th>
                        <th>Amount (₹)</th>
                        <th>Expected Release</th>
                        <th>Days Left</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingReleases.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                            No upcoming releases
                          </td>
                        </tr>
                      ) : (
                        upcomingReleases.map(row => (
                          <tr key={row.id}>
                            <td className="em-code-col">{row.escrowId}</td>
                            <td>{row.company}</td>
                            <td>{row.amount}</td>
                            <td>{row.expectedRelease}</td>
                            <td className="em-days-left-red">{row.daysLeft}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Escrow Exceptions */}
              <div className="em-bottom-mini-card">
                <div className="em-mini-card-title">
                  <AlertTriangle size={13} color="#dc2626" />
                  <span>Escrow Exceptions</span>
                </div>

                <div className="em-mini-table-scroll-wrap">
                  <table className="em-mini-table">
                    <thead>
                      <tr>
                        <th>Escrow ID</th>
                        <th>Type</th>
                        <th>Amount (₹)</th>
                        <th>Reason</th>
                        <th>Days Since</th>
                      </tr>
                    </thead>
                    <tbody>
                      {escrowExceptions.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                            No escrow exceptions
                          </td>
                        </tr>
                      ) : (
                        escrowExceptions.map(row => (
                          <tr key={row.id}>
                            <td className="em-code-col">{row.escrowId}</td>
                            <td>
                              <span className={`em-type-pill-mini ${(row.type || "Transfer").toLowerCase()}`}>
                                {row.type}
                              </span>
                            </td>
                            <td>{row.amount}</td>
                            <td>{row.reason}</td>
                            <td className="em-days-left-red">{row.daysSince}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: ESCROW DETAILS PANEL */}
          {isDetailsOpen && selectedEscrow && selectedEscrow.escrowId && (
            <div className="em-details-panel">
              {/* Header */}
              <div className="em-details-header">
                <h3>Escrow Details</h3>
                <button
                  type="button"
                  className="em-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* ES Profile Summary */}
              <div className="em-details-summary-card">
                <div className="em-avatar-badge">
                  <div className="em-avatar-large">ES</div>
                  <div>
                    <div className="em-escrow-id-title">{selectedEscrow.escrowId}</div>
                    <div className="em-escrow-type-subtitle">{selectedEscrow.company}</div>
                    <div className="em-created-time-text">Created on {selectedEscrow.createdOn}, 11:20 AM</div>
                  </div>
                </div>
                {renderStatusBadge(selectedEscrow.status)}
              </div>

              {/* Details Tabs */}
              <div className="em-details-tabs-bar">
                <button
                  className={`em-detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                  onClick={() => setDetailTab('details')}
                >
                  Details
                </button>
                <button
                  className={`em-detail-tab ${detailTab === 'transactions' ? 'active' : ''}`}
                  onClick={() => setDetailTab('transactions')}
                >
                  Transactions
                </button>
                <button
                  className={`em-detail-tab ${detailTab === 'history' ? 'active' : ''}`}
                  onClick={() => setDetailTab('history')}
                >
                  Hold / Release History
                </button>
                <button
                  className={`em-detail-tab ${detailTab === 'notes' ? 'active' : ''}`}
                  onClick={() => setDetailTab('notes')}
                >
                  Notes
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="em-details-content-body">
                {detailTab === 'details' && (
                  <>
                {/* 1. Escrow Information */}
                <div className="em-section-title">
                  <Landmark size={13} color="#2563eb" />
                  <span>Escrow Information</span>
                </div>

                <table className="em-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Escrow ID</td>
                      <td className="value-td">{selectedEscrow.escrowId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{selectedEscrow.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Trade ID</td>
                      <td className="value-td">{selectedEscrow.tradeId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor</td>
                      <td className="value-td">{selectedEscrow.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedEscrow.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Amount (₹)</td>
                      <td className="value-td">{selectedEscrow.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedEscrow.status)}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedEscrow.createdOn}, 11:20 AM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Release</td>
                      <td className="value-td">{selectedEscrow.expectedRelease}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Released On</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Escrow Bank</td>
                      <td className="value-td">HDFC Bank</td>
                    </tr>
                    <tr>
                      <td className="label-td">Account No</td>
                      <td className="value-td">50200012345678</td>
                    </tr>
                    <tr>
                      <td className="label-td">IFSC Code</td>
                      <td className="value-td">HDFC0001234</td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Amount Details */}
                <div className="em-section-title">
                  <CreditCard size={13} color="#2563eb" />
                  <span>Amount Details</span>
                </div>

                <table className="em-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Total Amount</td>
                      <td className="value-td">3,25,00,000</td>
                    </tr>
                    <tr>
                      <td className="label-td">Released Amount</td>
                      <td className="value-td">0</td>
                    </tr>
                    <tr>
                      <td className="label-td">On Hold Amount</td>
                      <td className="value-td">0</td>
                    </tr>
                    <tr>
                      <td className="label-td">Pending Amount</td>
                      <td className="value-td">0</td>
                    </tr>
                    <tr>
                      <td className="label-td">Available Amount</td>
                      <td className="value-td">3,25,00,000</td>
                    </tr>
                  </tbody>
                </table>

                {/* 3. Compliance Information */}
                <div className="em-section-title">
                  <ShieldCheck size={13} color="#2563eb" />
                  <span>Compliance Information</span>
                </div>

                <table className="em-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">KYC Status</td>
                      <td className="value-td">
                        <span className="em-comp-pill verified">Verified</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">AML </td>
                      <td className="value-td">
                        <span className="em-comp-pill clear">Clear</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Sanctions </td>
                      <td className="value-td">
                        <span className="em-comp-pill clear">Clear</span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 4. Related Information */}
                <div className="em-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Related Information</span>
                </div>

                <table className="em-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Related Trade</td>
                      <td className="value-td">
                        {selectedEscrow?.tradeId || '-'}
                        <span className="em-view-link">View</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor Profile</td>
                      <td className="value-td">
                        {selectedEscrow?.investor || '-'}
                        <span className="em-view-link">View</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Documents</td>
                      <td className="value-td">
                        3 Documents
                        <span className="em-view-link">View</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                  </>
                )}

                {detailTab === 'transactions' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="em-section-title">
                      <Landmark size={13} color="#2563eb" />
                      <span>Linked Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Trade ID: {selectedEscrow.tradeId || '-'}</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Investor: {selectedEscrow.investor} • Amount: {selectedEscrow.amount}</div>
                    </div>
                  </div>
                )}

                {detailTab === 'history' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="em-section-title">
                      <Clock size={13} color="#2563eb" />
                      <span>Hold / Release History</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Escrow Created ({selectedEscrow.escrowId})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Created: {selectedEscrow.createdOn} • Status: {selectedEscrow.status}</div>
                    </div>
                  </div>
                )}

                {detailTab === 'notes' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="em-section-title">
                      <FileText size={13} color="#2563eb" />
                      <span>Escrow Notes</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No notes recorded for {selectedEscrow.escrowId}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons Footer */}
              <div className="em-action-buttons-footer">
                <button className="em-btn-release">
                  <Landmark size={12} />
                  <span>Release Funds</span>
                </button>
                <button className="em-btn-hold">
                  <Lock size={12} />
                  <span>Place Hold</span>
                </button>
                <button className="em-btn-more-dropdown">
                  <span>More</span>
                  <ChevronDown size={12} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Create Escrow Modal */}
        {showCreateModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <Landmark size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Create Escrow Account</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Lock funds or shares in escrow for trade settlement</p>
                  </div>
                </div>
                <button onClick={() => setShowCreateModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const newEscrow: any = {
                    id: Date.now(),
                    escrowId: `ESC${Date.now().toString().slice(-8)}`,
                    company: createForm.company,
                    tradeId: createForm.tradeId,
                    investor: createForm.investor,
                    shareClass: createForm.shareClass,
                    amount: `₹${(Number(createForm.amount) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    status: createForm.status,
                    createdOn: createForm.createdOn,
                    expectedRelease: createForm.expectedRelease || '-',
                  };
                  try {
                    await (adminOperationsApi as any).createEscrow?.(newEscrow);
                  } catch (err) {
                    console.warn('Create escrow API error:', err);
                  }
                  setEscrowListState((prev) => [newEscrow, ...prev]);
                  setShowCreateModal(false);
                  setCreateForm({
                    company: '',
                    tradeId: '',
                    investor: '',
                    shareClass: '',
                    amount: '',
                    status: 'On Hold',
                    createdOn: new Date().toISOString().split('T')[0],
                    expectedRelease: '',
                    notes: ''
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Company *</label>
                    <input required type="text" value={createForm.company} onChange={(e) => setCreateForm({ ...createForm, company: e.target.value })} placeholder="e.g. Atirath Holdings" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Trade ID *</label>
                    <input required type="text" value={createForm.tradeId} onChange={(e) => setCreateForm({ ...createForm, tradeId: e.target.value })} placeholder="e.g. TRD-2026-0005" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Investor *</label>
                    <input required type="text" value={createForm.investor} onChange={(e) => setCreateForm({ ...createForm, investor: e.target.value })} placeholder="Investor name" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Share Class *</label>
                    <input required type="text" value={createForm.shareClass} onChange={(e) => setCreateForm({ ...createForm, shareClass: e.target.value })} placeholder="e.g. TATA" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Amount (₹) *</label>
                    <input required type="number" min="0" step="0.01" value={createForm.amount} onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })} placeholder="e.g. 120000" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Status *</label>
                    <select value={createForm.status} onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="On Hold">On Hold</option>
                      <option value="Pending Release">Pending Release</option>
                      <option value="Released">Released</option>
                      <option value="Disputed">Disputed</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Created On *</label>
                    <input required type="date" value={createForm.createdOn} onChange={(e) => setCreateForm({ ...createForm, createdOn: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Expected Release *</label>
                    <input required type="date" value={createForm.expectedRelease} onChange={(e) => setCreateForm({ ...createForm, expectedRelease: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowCreateModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Create Escrow</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EscrowMonitoring;
