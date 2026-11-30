import React, { useState, useEffect } from 'react';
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

const mockSettlements: SettlementItem[] = [
  { id: 1, settlementId: 'SET-2026-801', tradeId: 'TRD-2026-901', company: 'Atirath Holdings', investor: 'Rajesh Kumar', shareClass: 'Equity - A', amount: '₹ 15,40,000', settlementDate: '24 Sep 2026', status: 'Settled' },
  { id: 2, settlementId: 'SET-2026-802', tradeId: 'TRD-2026-902', company: 'Farm Vantara', investor: 'Sunrise Ventures', shareClass: 'Equity - B', amount: '₹ 42,00,000', settlementDate: '25 Sep 2026', status: 'Pending' },
  { id: 3, settlementId: 'SET-2026-803', tradeId: 'TRD-2026-903', company: 'Atirath Technologies', investor: 'Priya Mehta', shareClass: 'Preference', amount: '₹ 8,90,000', settlementDate: '24 Sep 2026', status: 'Settled' },
  { id: 4, settlementId: 'SET-2026-804', tradeId: 'TRD-2026-904', company: 'Atirath Traders', investor: 'Anand Verma', shareClass: 'Equity - C', amount: '₹ 22,50,000', settlementDate: '26 Sep 2026', status: 'Pending' },
  { id: 5, settlementId: 'SET-2026-805', tradeId: 'TRD-2026-905', company: 'Sunrise Ventures', investor: 'Vikram Patel', shareClass: 'Equity - A', amount: '₹ 18,00,000', settlementDate: '23 Sep 2026', status: 'Failed' },
  { id: 6, settlementId: 'SET-2026-806', tradeId: 'TRD-2026-906', company: 'Green Future Fund', investor: 'Sunita Reddy', shareClass: 'Equity - B', amount: '₹ 12,00,000', settlementDate: '24 Sep 2026', status: 'Settled' },
  { id: 7, settlementId: 'SET-2026-807', tradeId: 'TRD-2026-907', company: 'Atirath Holdings', investor: 'Deepak Joshi', shareClass: 'Equity - A', amount: '₹ 35,00,000', settlementDate: '27 Sep 2026', status: 'On Hold' },
  { id: 8, settlementId: 'SET-2026-808', tradeId: 'TRD-2026-908', company: 'Farm Vantara', investor: 'Rahul Singhania', shareClass: 'Equity - B', amount: '₹ 14,00,000', settlementDate: '28 Sep 2026', status: 'Under Review' }
];

const SettlementMonitoring: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'failed' | 'on-hold' | 'under-review'>('all');
  const [selectedSettlementId, setSelectedSettlementId] = useState<string>('');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'timeline' | 'related' | 'documents'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const [settlementListState, setSettlementListState] = useState<SettlementItem[]>(mockSettlements);
  const [upcomingSettlements, setUpcomingSettlements] = useState<any[]>(
    mockSettlements.filter((s: SettlementItem) => s.status === 'Pending').slice(0, 4).map((s: SettlementItem) => ({
      id: s.id,
      settlementId: s.settlementId,
      tradeId: s.tradeId,
      company: s.company,
      amount: s.amount,
      expectedDate: s.settlementDate || 'Upcoming',
      daysLeft: '1 day'
    }))
  );
  const [failedSettlements, setFailedSettlements] = useState<any[]>(
    mockSettlements.filter((s: SettlementItem) => s.status === 'Failed').slice(0, 4).map((s: SettlementItem) => ({
      id: s.id,
      settlementId: s.settlementId,
      tradeId: s.tradeId,
      company: s.company,
      amount: s.amount,
      reason: 'Validation failure',
      action: 'Retry'
    }))
  );

  const totalSettlements = settlementListState.length;
  const settledCount = settlementListState.filter(s => s.status === 'Settled').length;
  const pendingCount = settlementListState.filter(s => s.status === 'Pending').length;
  const failedCount = settlementListState.filter(s => s.status === 'Failed').length;
  const onHoldCount = settlementListState.filter(s => s.status === 'On Hold').length;
  const reviewCount = settlementListState.filter(s => s.status === 'Under Review').length;

  // Top 5 KPI Metrics matching live data
  const kpiMetrics = [
    {
      title: 'Total Trade Settlements',
      val: String(totalSettlements),
      trend: '+16%',
      isPositive: true,
      compare: 'vs last quarter',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal'
    },
    {
      title: 'Settled',
      val: String(settledCount),
      trend: '+16%',
      isPositive: true,
      compare: 'vs last quarter',
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      title: 'Pending Settlement',
      val: String(pendingCount),
      trend: '+25%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      title: 'Failed Settlements',
      val: String(failedCount),
      trend: '+133%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      title: 'Avg. Settlement Time',
      val: '1.6 Days',
      trend: '-20%',
      isPositive: true,
      compare: 'vs last quarter',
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
            }
            if (data?.failed && Array.isArray(data.failed)) {
              setFailedSettlements(data.failed);
            }
          } else {
            setSettlementListState(mockSettlements);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock settlements:', err);
        if (isMounted) setSettlementListState(mockSettlements);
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

          <div className="sm-title-controls">
            <button className="sm-company-picker-btn">
              <span>Atirath Holdings</span>
              <ChevronDown size={12} color="#64748b" />
            </button>
            <div className="sm-date-range-badge">
              <Calendar size={13} color="#2563eb" />
              <span>01 Apr 2026 - 30 Sep 2026</span>
              <ChevronDown size={12} color="#64748b" />
            </div>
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

                    {/* 6 Monthly Settlement Volume Column Bars */}
                    {/* Apr 2026: 15 txns */}
                    <rect x="36" y="72" width="18" height="20" rx="3.5" fill="url(#smBarGrad)" />
                    {/* May 2026: 20 txns */}
                    <rect x="94" y="64" width="18" height="28" rx="3.5" fill="url(#smBarGrad)" />
                    {/* Jun 2026: 26 txns */}
                    <rect x="152" y="55" width="18" height="37" rx="3.5" fill="url(#smBarGrad)" />
                    {/* Jul 2026: 34 txns */}
                    <rect x="210" y="44" width="18" height="48" rx="3.5" fill="url(#smBarGrad)" />
                    {/* Aug 2026: 42 txns */}
                    <rect x="268" y="32" width="18" height="60" rx="3.5" fill="url(#smBarGrad)" />
                    {/* Sep 2026: 48 txns */}
                    <rect x="326" y="24" width="18" height="68" rx="3.5" fill="url(#smBarGrad)" />

                    {/* Soft Gradient Area Fill under the Trend Curve */}
                    <path
                      d="M 45 78 C 74 76, 74 72, 103 72 C 132 72, 132 65, 161 65 C 190 65, 190 52, 219 52 C 248 52, 248 36, 277 36 C 306 36, 306 32, 335 32 L 335 92 L 45 92 Z"
                      fill="url(#smTrendGrad)"
                    />

                    {/* Smooth Spline Trend Line (Settled Value in ₹ Cr) */}
                    <path
                      d="M 45 78 C 74 76, 74 72, 103 72 C 132 72, 132 65, 161 65 C 190 65, 190 52, 219 52 C 248 52, 248 36, 277 36 C 306 36, 306 32, 335 32"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />

                    {/* Value Labels Above Dots */}
                    <text x="45" y="70" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹3.8</text>
                    <text x="103" y="64" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹5.4</text>
                    <text x="161" y="57" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹7.2</text>
                    <text x="219" y="44" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹10.1</text>
                    <text x="277" y="28" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹13.8</text>
                    <text x="335" y="24" fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹14.5</text>

                    {/* Glowing Data Point Rings */}
                    <circle cx="45" cy="78" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="45" cy="78" r="1.8" fill="#2563eb" />

                    <circle cx="103" cy="72" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="103" cy="72" r="1.8" fill="#2563eb" />

                    <circle cx="161" cy="65" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="161" cy="65" r="1.8" fill="#2563eb" />

                    <circle cx="219" cy="52" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="219" cy="52" r="1.8" fill="#2563eb" />

                    <circle cx="277" cy="36" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="277" cy="36" r="1.8" fill="#2563eb" />

                    <circle cx="335" cy="32" r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                    <circle cx="335" cy="32" r="1.8" fill="#2563eb" />

                    {/* Exact 6 Month X-axis Labels (Apr to Sep) */}
                    <text x="45" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Apr 2026</text>
                    <text x="103" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">May 2026</text>
                    <text x="161" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jun 2026</text>
                    <text x="219" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jul 2026</text>
                    <text x="277" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Aug 2026</text>
                    <text x="335" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Sep 2026</text>
                  </svg>
                </div>

                {/* Micro Metric Stat Summary Strip to utilize vertical space */}
                <div className="sm-trend-stats-strip">
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Total Value:</span>
                    <span className="chip-val">₹54.8 Cr</span>
                  </div>
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Settlements:</span>
                    <span className="chip-val">185 Txns</span>
                  </div>
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Peak Month:</span>
                    <span className="chip-val highlight">Sep (₹14.5 Cr)</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching right Donut Card */}
                <div className="sm-donut-footer-insight">
                  <span className="sm-donut-insight-dot" />
                  <span><strong>Settlement volume</strong> surged <strong>+281%</strong> over the 6-month cycle, peaking at <strong>₹14.5 Cr</strong> in September.</span>
                </div>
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

                <div className="sm-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="sm-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Settled: 84.9% (234.7) #10b981 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="11"
                          strokeDasharray="234.7 276.5"
                          strokeDashoffset="0"
                          className="sm-donut-slice"
                        />
                        {/* Pending: 9.4% (26.0) #f59e0b */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="11"
                          strokeDasharray="26.0 276.5"
                          strokeDashoffset="-234.7"
                          className="sm-donut-slice"
                        />
                        {/* Failed: 2.4% (6.6) #ef4444 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="6.6 276.5"
                          strokeDashoffset="-260.7"
                          className="sm-donut-slice"
                        />
                        {/* On Hold: 2.1% (5.8) #a855f7 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="11"
                          strokeDasharray="5.8 276.5"
                          strokeDashoffset="-267.3"
                          className="sm-donut-slice"
                        />
                        {/* Under Review: 1.2% (3.3) #2563eb */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="11"
                          strokeDasharray="3.3 276.5"
                          strokeDashoffset="-273.1"
                          className="sm-donut-slice"
                        />
                      </g>

                      {/* SVG Centered Text */}
                      <text
                        x="60"
                        y="55"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="21"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        1,156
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
                        SETTLEMENTS
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="sm-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="sm-breakdown-card-row">
                        <div className="sm-breakdown-row-top">
                          <div className="sm-breakdown-lbl">
                            <span className="sm-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="sm-breakdown-name">{item.label}</span>
                          </div>
                          <div className="sm-breakdown-stat-group">
                            <span className="sm-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="sm-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Visual Progress Bar beneath row */}
                        <div className="sm-breakdown-track">
                          <div
                            className="sm-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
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
            <div className="sm-filter-toolbar">
              <div className="sm-search-input-box">
                <Search size={12} color="#94a3b8" />
                <input type="text" placeholder="Search by settlement ID, trade ID, company, investor..." />
              </div>

              <button className="sm-filter-dropdown-btn">
                <span>All Companies</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="sm-filter-dropdown-btn">
                <span>All Share Classes</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="sm-filter-dropdown-btn">
                <span>All Status</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="sm-filter-dropdown-btn">
                <Calendar size={11} color="#2563eb" />
                <span>Settlement Date</span>
                <ChevronDown size={11} color="#64748b" />
              </button>
            </div>

            {/* Main Data Table */}
            <div className="sm-table-card">
              <div className="sm-table-responsive-wrapper">
                <table className="sm-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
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
                    {settlementListState.map(item => (
                      <tr
                        key={item.id}
                        className={isDetailsOpen && selectedSettlementId === item.settlementId ? 'selected-row' : ''}
                        onClick={() => handleSelectRow(item.settlementId)}
                      >
                        <td>{item.id}</td>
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
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="sm-pagination-bar">
                <span>Showing 1 to 10 of 1,156 settlements</span>
                <div className="sm-page-controls">
                  <button className="sm-page-btn"><ChevronLeft size={11} /></button>
                  <button className="sm-page-btn active">1</button>
                  <button className="sm-page-btn">2</button>
                  <button className="sm-page-btn">3</button>
                  <button className="sm-page-btn">4</button>
                  <button className="sm-page-btn">5</button>
                  <span style={{ margin: '0 2px' }}>...</span>
                  <button className="sm-page-btn">116</button>
                  <button className="sm-page-btn"><ChevronRight size={11} /></button>
                  <select className="sm-page-size-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                    <option>50 / page</option>
                  </select>
                </div>
              </div>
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
                      <th>#</th>
                      <th>Settlement ID</th>
                      <th>Trade ID</th>
                      <th>Company</th>
                      <th>Amount (₹)</th>
                      <th>Expected Date</th>
                      <th>Days Left</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingSettlements.map(row => (
                      <tr key={row.id}>
                        <td>{row.id}</td>
                        <td className="sm-code-col">{row.settlementId}</td>
                        <td className="sm-code-col">{row.tradeId}</td>
                        <td>{row.company}</td>
                        <td>{row.amount}</td>
                        <td>{row.expectedDate}</td>
                        <td className="sm-days-left-red">{row.daysLeft}</td>
                      </tr>
                    ))}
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
                      <th>#</th>
                      <th>Settlement ID</th>
                      <th>Trade ID</th>
                      <th>Company</th>
                      <th>Amount (₹)</th>
                      <th>Reason</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {failedSettlements.map(row => (
                      <tr key={row.id}>
                        <td>{row.id}</td>
                        <td className="sm-code-col">{row.settlementId}</td>
                        <td className="sm-code-col">{row.tradeId}</td>
                        <td>{row.company}</td>
                        <td>{row.amount}</td>
                        <td className="sm-reason-red">{row.reason}</td>
                        <td>{row.date}</td>
                      </tr>
                    ))}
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
                      <td className="value-td">Rakesh Kumar</td>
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
                      <td className="value-td">18,50,000</td>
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
