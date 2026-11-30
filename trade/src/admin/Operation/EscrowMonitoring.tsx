import React, { useState, useEffect } from 'react';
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

const mockEscrowAccounts: EscrowAccountItem[] = [
  { id: 1, escrowId: 'ESC-401', company: 'Atirath Holdings', tradeId: 'TRD-2026-901', investor: 'Rajesh Kumar', shareClass: 'Equity - A', amount: '₹ 15,40,000', status: 'Available', createdOn: '24 Sep 2026', expectedRelease: '28 Sep 2026' },
  { id: 2, escrowId: 'ESC-402', company: 'Farm Vantara', tradeId: 'TRD-2026-902', investor: 'Sunrise Ventures', shareClass: 'Equity - B', amount: '₹ 42,00,000', status: 'On Hold', createdOn: '24 Sep 2026', expectedRelease: '30 Sep 2026' },
  { id: 3, escrowId: 'ESC-403', company: 'Atirath Technologies', tradeId: 'TRD-2026-903', investor: 'Priya Mehta', shareClass: 'Preference', amount: '₹ 8,90,000', status: 'Pending Release', createdOn: '23 Sep 2026', expectedRelease: '26 Sep 2026' },
  { id: 4, escrowId: 'ESC-404', company: 'Atirath Traders', tradeId: 'TRD-2026-904', investor: 'Anand Verma', shareClass: 'Equity - C', amount: '₹ 22,50,000', status: 'Available', createdOn: '22 Sep 2026', expectedRelease: '27 Sep 2026' },
  { id: 5, escrowId: 'ESC-405', company: 'Sunrise Ventures', tradeId: 'TRD-2026-905', investor: 'Vikram Patel', shareClass: 'Equity - A', amount: '₹ 18,00,000', status: 'Disputed', createdOn: '21 Sep 2026', expectedRelease: '05 Oct 2026' },
  { id: 6, escrowId: 'ESC-406', company: 'Green Future Fund', tradeId: 'TRD-2026-906', investor: 'Sunita Reddy', shareClass: 'Equity - B', amount: '₹ 12,00,000', status: 'Pending Release', createdOn: '20 Sep 2026', expectedRelease: '25 Sep 2026' },
  { id: 7, escrowId: 'ESC-407', company: 'Atirath Holdings', tradeId: 'TRD-2026-907', investor: 'Deepak Joshi', shareClass: 'Equity - A', amount: '₹ 35,00,000', status: 'Available', createdOn: '19 Sep 2026', expectedRelease: '29 Sep 2026' },
  { id: 8, escrowId: 'ESC-408', company: 'Farm Vantara', tradeId: 'TRD-2026-908', investor: 'Rahul Singhania', shareClass: 'Equity - B', amount: '₹ 14,00,000', status: 'On Hold', createdOn: '18 Sep 2026', expectedRelease: '02 Oct 2026' }
];

const EscrowMonitoring: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('Atirath Holdings');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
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

  // Top 5 KPI Cards exactly matching image
  const kpiData = [
    {
      label: 'Total Escrow Balance',
      value: '₹ 12.8 Cr',
      change: '+25%',
      compareText: 'vs last quarter',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      trendClass: 'green-trend'
    },
    {
      label: 'On Hold',
      value: '₹ 2.4 Cr',
      change: '+12%',
      compareText: 'vs last quarter',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      trendClass: 'red-trend'
    },
    {
      label: 'Released (This Quarter)',
      value: '₹ 8.6 Cr',
      change: '+32%',
      compareText: 'vs last quarter',
      icon: <Share2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      trendClass: 'green-trend'
    },
    {
      label: 'Pending Release',
      value: '₹ 1.8 Cr',
      change: '+18%',
      compareText: 'vs last quarter',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange',
      trendClass: 'red-trend'
    },
    {
      label: 'Exceptions',
      value: '6',
      change: '+200%',
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      trendClass: 'red-trend'
    }
  ];

  const [escrowListState, setEscrowListState] = useState<EscrowAccountItem[]>(mockEscrowAccounts);
  const [upcomingReleases, setUpcomingReleases] = useState<any[]>(
    mockEscrowAccounts.filter((e: EscrowAccountItem) => e.status === 'Pending Release').slice(0, 4).map((e: EscrowAccountItem) => ({
      id: e.id,
      escrowId: e.escrowId,
      company: e.company,
      amount: e.amount,
      expectedRelease: e.expectedRelease,
      daysLeft: '2 days'
    }))
  );
  const [escrowExceptions, setEscrowExceptions] = useState<any[]>(
    mockEscrowAccounts.filter((e: EscrowAccountItem) => e.status === 'Disputed' || e.status === 'On Hold').slice(0, 3).map((e: EscrowAccountItem) => ({
      id: e.id,
      escrowId: e.escrowId,
      type: e.status,
      amount: e.amount,
      reason: `${e.status} status flagged for verification`,
      daysSince: '2 days'
    }))
  );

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
            }
            if (data?.exceptions && Array.isArray(data.exceptions)) {
              setEscrowExceptions(data.exceptions);
            }
          } else {
            setEscrowListState(mockEscrowAccounts);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock escrow accounts:', err);
        if (isMounted) setEscrowListState(mockEscrowAccounts);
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
            <div style={{ position: 'relative' }}>
              <div
                className="em-select-box"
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
            <div className="em-select-box">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#2563eb" />
            </div>

            {/* Create Escrow Button */}
            <button className="em-create-btn">
              <Plus size={14} strokeWidth={2.8} />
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

                    {/* 6 Monthly Released Escrow Funds Column Bars */}
                    {/* Apr 2026: 1.8 Cr */}
                    <rect x="36" y="80" width="18" height="12" rx="3.5" fill="url(#emReleasedBarGrad)" />
                    {/* May 2026: 3.4 Cr */}
                    <rect x="94" y="69" width="18" height="23" rx="3.5" fill="url(#emReleasedBarGrad)" />
                    {/* Jun 2026: 4.2 Cr */}
                    <rect x="152" y="64" width="18" height="28" rx="3.5" fill="url(#emReleasedBarGrad)" />
                    {/* Jul 2026: 5.1 Cr */}
                    <rect x="210" y="57" width="18" height="35" rx="3.5" fill="url(#emReleasedBarGrad)" />
                    {/* Aug 2026: 7.8 Cr */}
                    <rect x="268" y="39" width="18" height="53" rx="3.5" fill="url(#emReleasedBarGrad)" />
                    {/* Sep 2026: 8.5 Cr */}
                    <rect x="326" y="34" width="18" height="58" rx="3.5" fill="url(#emReleasedBarGrad)" />

                    {/* Soft Gradient Area Fill under the Trend Curve */}
                    <path
                      d="M 45 76 C 74 65, 74 55, 103 55 C 132 55, 132 61, 161 61 C 190 61, 190 53, 219 53 C 248 53, 248 43, 277 43 C 306 43, 306 46, 335 46 L 335 92 L 45 92 Z"
                      fill="url(#emTrendGrad)"
                    />

                    {/* Smooth Spline Trend Line (Maintained Balance in ₹ Cr) */}
                    <path
                      d="M 45 76 C 74 65, 74 55, 103 55 C 132 55, 132 61, 161 61 C 190 61, 190 53, 219 53 C 248 53, 248 43, 277 43 C 306 43, 306 46, 335 46"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />

                    {/* Value Labels Above Dots */}
                    <text x="45" y="68" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹4.5</text>
                    <text x="103" y="47" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹10.2</text>
                    <text x="161" y="53" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹8.6</text>
                    <text x="219" y="45" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹10.8</text>
                    <text x="277" y="35" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹13.6</text>
                    <text x="335" y="38" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹12.8</text>

                    {/* Glowing Data Point Rings */}
                    <circle cx="45" cy="76" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="45" cy="76" r="1.8" fill="#2563eb" />

                    <circle cx="103" cy="55" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="103" cy="55" r="1.8" fill="#2563eb" />

                    <circle cx="161" cy="61" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="161" cy="61" r="1.8" fill="#2563eb" />

                    <circle cx="219" cy="53" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="219" cy="53" r="1.8" fill="#2563eb" />

                    <circle cx="277" cy="43" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="277" cy="43" r="1.8" fill="#2563eb" />

                    <circle cx="335" cy="46" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="335" cy="46" r="1.8" fill="#2563eb" />

                    {/* 6 Month X-axis Labels (Apr to Sep) */}
                    <text x="45" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Apr 2026</text>
                    <text x="103" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">May 2026</text>
                    <text x="161" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jun 2026</text>
                    <text x="219" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jul 2026</text>
                    <text x="277" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Aug 2026</text>
                    <text x="335" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Sep 2026</text>
                  </svg>
                </div>

                {/* Micro Metric Stat Summary Strip to utilize vertical gap */}
                <div className="em-trend-stats-strip">
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Active Balance:</span>
                    <span className="chip-val">₹12.8 Cr</span>
                  </div>
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Total Released:</span>
                    <span className="chip-val">₹30.8 Cr</span>
                  </div>
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Peak Balance:</span>
                    <span className="chip-val highlight">Aug (₹13.6 Cr)</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching right Donut Card */}
                <div className="em-donut-footer-insight">
                  <span className="em-donut-insight-dot" />
                  <span><strong>Active escrow custody</strong> stabilized at <strong>₹12.8 Cr</strong>, with cumulative fund releases reaching <strong>₹30.8 Cr</strong>.</span>
                </div>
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

                <div className="em-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="em-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Available: 67.2% (185.8) #10b981 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="11"
                          strokeDasharray="185.8 276.5"
                          strokeDashoffset="0"
                          className="em-donut-slice"
                        />
                        {/* On Hold: 18.8% (52.0) #f59e0b */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="11"
                          strokeDasharray="52.0 276.5"
                          strokeDashoffset="-185.8"
                          className="em-donut-slice"
                        />
                        {/* Pending Release: 10.2% (28.2) #ef4444 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="28.2 276.5"
                          strokeDashoffset="-237.8"
                          className="em-donut-slice"
                        />
                        {/* Disputed: 3.8% (10.5) #8b5cf6 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#8b5cf6"
                          strokeWidth="11"
                          strokeDasharray="10.5 276.5"
                          strokeDashoffset="-266.0"
                          className="em-donut-slice"
                        />
                      </g>

                      {/* SVG Centered Text */}
                      <text
                        x="60"
                        y="55"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="18"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        12.8 Cr
                      </text>
                      <text
                        x="60"
                        y="71"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="7.5"
                        fontWeight="700"
                        fill="#64748b"
                        letterSpacing="0.05em"
                      >
                        TOTAL ESCROW
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="em-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="em-breakdown-card-row">
                        <div className="em-breakdown-row-top">
                          <div className="em-breakdown-lbl">
                            <span className="em-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="em-breakdown-name">{item.label}</span>
                          </div>
                          <div className="em-breakdown-stat-group">
                            <span className="em-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="em-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Visual Progress Bar beneath row */}
                        <div className="em-breakdown-track">
                          <div
                            className="em-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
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
            <div className="em-filter-toolbar">
              <div className="em-inline-search">
                <Search size={12} color="#94a3b8" />
                <input type="text" placeholder="Search by escrow ID, company, trade ID, investor..." />
              </div>

              <div className="em-filter-dropdown-btn">
                <span>All Companies</span>
                <ChevronDown size={11} color="#64748b" />
              </div>

              <div className="em-filter-dropdown-btn">
                <span>All Share Classes</span>
                <ChevronDown size={11} color="#64748b" />
              </div>

              <div className="em-filter-dropdown-btn">
                <span>All Status</span>
                <ChevronDown size={11} color="#64748b" />
              </div>

              <div className="em-filter-dropdown-btn">
                <Calendar size={11} color="#64748b" />
                <span>Date Range</span>
                <ChevronDown size={11} color="#64748b" />
              </div>
            </div>

            {/* Main Escrow Data Table */}
            <div className="em-table-card">
              <div className="em-table-responsive-wrapper">
                <table className="em-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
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
                    {escrowListState.map(item => (
                      <tr
                        key={item.id}
                        className={isDetailsOpen && selectedEscrowId === item.escrowId ? 'selected-row' : ''}
                        onClick={() => handleSelectRow(item.escrowId)}
                      >
                        <td>{item.id}</td>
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
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="em-pagination-bar">
                <span>Showing 1 to 10 of 156 escrow accounts</span>
                <div className="em-page-controls">
                  <button className="em-page-btn"><ChevronLeft size={11} /></button>
                  <button className="em-page-btn active">1</button>
                  <button className="em-page-btn">2</button>
                  <button className="em-page-btn">3</button>
                  <button className="em-page-btn">4</button>
                  <button className="em-page-btn">5</button>
                  <span style={{ margin: '0 2px' }}>...</span>
                  <button className="em-page-btn">16</button>
                  <button className="em-page-btn"><ChevronRight size={11} /></button>
                  <select className="em-page-size-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                    <option>50 / page</option>
                  </select>
                </div>
              </div>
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
                        <th>#</th>
                        <th>Escrow ID</th>
                        <th>Company</th>
                        <th>Amount (₹)</th>
                        <th>Expected Release</th>
                        <th>Days Left</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingReleases.map(row => (
                        <tr key={row.id}>
                          <td>{row.id}</td>
                          <td className="em-code-col">{row.escrowId}</td>
                          <td>{row.company}</td>
                          <td>{row.amount}</td>
                          <td>{row.expectedRelease}</td>
                          <td className="em-days-left-red">{row.daysLeft}</td>
                        </tr>
                      ))}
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
                        <th>#</th>
                        <th>Escrow ID</th>
                        <th>Type</th>
                        <th>Amount (₹)</th>
                        <th>Reason</th>
                        <th>Days Since</th>
                      </tr>
                    </thead>
                    <tbody>
                      {escrowExceptions.map(row => (
                        <tr key={row.id}>
                          <td>{row.id}</td>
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
                      ))}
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
                        TR-2026-001
                        <span className="em-view-link">View</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor Profile</td>
                      <td className="value-td">
                        Rakesh Kumar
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
      </main>
    </div>
  );
};

export default EscrowMonitoring;
