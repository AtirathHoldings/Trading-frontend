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
  Lock,
  ShieldCheck,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/EscrowMonitoring.css';

interface EscrowAccountItem {
  id: number | string;
  escrowId: string;
  company: string;
  tradeId: string;
  investor: string;
  shareClass: string;
  amount: string;
  amountNum: number;
  status: 'Available' | 'On Hold' | 'Pending Release' | 'Disputed' | 'Released' | '';
  createdOn: string;
  expectedRelease: string;
  releasedOn: string;
  bank: string;
  accountNo: string;
  ifsc: string;
  totalAmount: string;
  releasedAmount: string;
  onHoldAmount: string;
  pendingAmount: string;
  availableAmount: string;
  kyc: string;
  aml: string;
  sanctions: string;
  documents: number;
  reason: string;
}

// ---------- helpers ----------
const toNum = (v: any): number => {
  if (typeof v === 'number') return v;
  const n = parseFloat(String(v ?? '').replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? 0 : n;
};

const fmt = (v: any): string => {
  if (v === undefined || v === null || v === '') return '-';
  if (typeof v === 'number') return v.toLocaleString('en-IN');
  return String(v);
};

const niceMax = (v: number): number => {
  if (v <= 0) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(v)));
  return Math.ceil(v / step) * step;
};

const smoothPath = (pts: { x: number; y: number }[]): string =>
  pts
    .map((p, i) =>
      i === 0
        ? `M ${p.x} ${p.y}`
        : `C ${(pts[i - 1].x + p.x) / 2} ${pts[i - 1].y}, ${(pts[i - 1].x + p.x) / 2} ${p.y}, ${p.x} ${p.y}`
    )
    .join(' ');

const fmtCr = (v: number): string => (v >= 0.1 ? v.toFixed(1) : v.toFixed(2));

const daysDiff = (dateStr: string, direction: 'until' | 'since'): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  const ms = direction === 'until' ? d.getTime() - Date.now() : Date.now() - d.getTime();
  return `${Math.max(Math.ceil(ms / 86400000), 0)} days`;
};

const pillCls = (s: string) => (s || '').toLowerCase().replace(/\s+/g, '-');

const EscrowMonitoring: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'onhold' | 'pendingrelease' | 'released' | 'disputed' | 'exceptions'>('all');
  const [detailTab, setDetailTab] = useState<'details' | 'transactions' | 'history' | 'notes'>('details');
  const [selectedEscrowId, setSelectedEscrowId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const [apiKpis, setApiKpis] = useState<any[]>([]);
  const [escrowListState, setEscrowListState] = useState<EscrowAccountItem[]>([]);
  const [upcomingReleases, setUpcomingReleases] = useState<any[]>([]);
  const [escrowExceptions, setEscrowExceptions] = useState<any[]>([]);

  // Company options derived from live data
  const companies = ['All Companies', ...Array.from(new Set(escrowListState.map(e => e.company).filter(c => c && c !== '-')))];

  const totalEscrow = escrowListState.length;
  const onHoldCount = escrowListState.filter(e => e.status === 'On Hold').length;
  const pendingReleaseCount = escrowListState.filter(e => e.status === 'Pending Release').length;
  const availableCount = escrowListState.filter(e => e.status === 'Available').length;
  const disputedCount = escrowListState.filter(e => e.status === 'Disputed').length;

  const sumBy = (pred: (e: EscrowAccountItem) => boolean) =>
    escrowListState.filter(pred).reduce((s, e) => s + e.amountNum, 0);
  const rupees = (v: number) => `₹ ${v.toLocaleString('en-IN')}`;

  const totalAmount = sumBy(() => true);
  const availableAmount = sumBy(e => e.status === 'Available');
  const releasedAmountTotal = sumBy(e => e.status === 'Released');
  const maintainedAmountTotal = sumBy(e => e.status !== 'Released');

  // Top 5 KPI Cards wired to live API response (fallback: computed from live list)
  const kpiData = [
    {
      label: apiKpis[0]?.label || 'Total Escrow Balance',
      value: apiKpis[0]?.value || rupees(totalAmount),
      change: apiKpis[0]?.change || '',
      compareText: apiKpis[0]?.subtitle || '',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      trendClass: 'green-trend'
    },
    {
      label: apiKpis[1]?.label || 'On Hold / Locked',
      value: apiKpis[1]?.value || rupees(sumBy(e => e.status === 'On Hold')),
      change: apiKpis[1]?.change || '',
      compareText: apiKpis[1]?.subtitle || '',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      trendClass: 'red-trend'
    },
    {
      label: apiKpis[2]?.label || 'Released / Completed',
      value: apiKpis[2]?.value || rupees(releasedAmountTotal),
      change: apiKpis[2]?.change || '',
      compareText: apiKpis[2]?.subtitle || '',
      icon: <Share2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      trendClass: 'green-trend'
    },
    {
      label: apiKpis[3]?.label || 'Pending Release',
      value: apiKpis[3]?.value || rupees(sumBy(e => e.status === 'Pending Release')),
      change: apiKpis[3]?.change || '',
      compareText: apiKpis[3]?.subtitle || '',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange',
      trendClass: 'red-trend'
    },
    {
      label: apiKpis[4]?.label || 'Exceptions / Cancelled',
      value: apiKpis[4]?.value || String(disputedCount),
      change: apiKpis[4]?.change || '',
      compareText: apiKpis[4]?.subtitle || '',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      trendClass: 'red-trend'
    }
  ];

  // Donut chart status breakdown matching live data
  const donutBreakdown = [
    { label: 'Available', count: availableCount, pct: totalEscrow ? `${((availableCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'On Hold', count: onHoldCount, pct: totalEscrow ? `${((onHoldCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Pending Release', count: pendingReleaseCount, pct: totalEscrow ? `${((pendingReleaseCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' },
    { label: 'Disputed', count: disputedCount, pct: totalEscrow ? `${((disputedCount / totalEscrow) * 100).toFixed(1)}%` : '0%', color: '#8b5cf6', bg: '#ede9fe' }
  ];

  // Monthly trend (₹ Cr) computed from live data, grouped by createdOn month
  const monthly = (() => {
    const map = new Map<string, { key: string; label: string; ts: number; maintained: number; released: number }>();
    escrowListState.forEach(e => {
      const d = new Date(e.createdOn);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          maintained: 0,
          released: 0
        });
      }
      const m = map.get(key)!;
      if (e.status === 'Released') m.released += e.amountNum / 1e7;
      else m.maintained += e.amountNum / 1e7;
    });
    return Array.from(map.values()).sort((a, b) => a.ts - b.ts).slice(-6);
  })();

  const axisMax = niceMax(monthly.reduce((mx, m) => Math.max(mx, m.maintained, m.released), 0));
  const pts = monthly.map((m, i) => ({ x: 45 + i * 58, y: 92 - (m.maintained / axisMax) * 72 }));
  const peakBalance = monthly.reduce<(typeof monthly)[number] | null>((b, m) => (!b || m.maintained > b.maintained ? m : b), null);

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
            const mapped = items.map((e: any, idx: number) => {
              const id = e.id ?? e.number ?? idx + 1;
              return {
                id,
                escrowId: e.escrowId || String(id),
                company: e.company || '-',
                tradeId: e.tradeId || '-',
                investor: e.investor || '-',
                shareClass: e.shareClass || '-',
                amount: typeof e.amount === 'number' ? e.amount.toLocaleString('en-IN') : (e.amount || '-'),
                amountNum: toNum(e.amount),
                status: e.status || '',
                createdOn: e.createdOn || '-',
                expectedRelease: e.expectedRelease || '-',
                releasedOn: e.releasedOn || '-',
                bank: e.bank || e.escrowBank || '-',
                accountNo: e.accountNo || '-',
                ifsc: e.ifsc || e.ifscCode || '-',
                totalAmount: fmt(e.totalAmount ?? e.amount),
                releasedAmount: fmt(e.releasedAmount),
                onHoldAmount: fmt(e.onHoldAmount),
                pendingAmount: fmt(e.pendingAmount),
                availableAmount: fmt(e.availableAmount),
                kyc: e.kycStatus || e.kyc || '-',
                aml: e.aml || e.amlStatus || '-',
                sanctions: e.sanctions || e.sanctionsStatus || '-',
                documents: Number(e.documents ?? e.documentsCount ?? 0) || 0,
                reason: e.reason || '-'
              } as EscrowAccountItem;
            });
            setEscrowListState(mapped);
            if (data?.upcomingReleases && Array.isArray(data.upcomingReleases)) {
              setUpcomingReleases(data.upcomingReleases);
            } else {
              setUpcomingReleases(
                mapped
                  .filter((e: EscrowAccountItem) => e.status === 'Pending Release')
                  .slice(0, 4)
                  .map((e: EscrowAccountItem) => ({
                    id: e.id,
                    escrowId: e.escrowId,
                    company: e.company,
                    amount: e.amount,
                    expectedRelease: e.expectedRelease,
                    daysLeft: daysDiff(e.expectedRelease, 'until')
                  }))
              );
            }
            if (data?.exceptions && Array.isArray(data.exceptions)) {
              setEscrowExceptions(data.exceptions);
            } else {
              setEscrowExceptions(
                mapped
                  .filter((e: EscrowAccountItem) => e.status === 'Disputed' || e.status === 'On Hold')
                  .slice(0, 3)
                  .map((e: EscrowAccountItem) => ({
                    id: e.id,
                    escrowId: e.escrowId,
                    type: e.status,
                    amount: e.amount,
                    reason: e.reason,
                    daysSince: daysDiff(e.createdOn, 'since')
                  }))
              );
            }
          } else {
            setEscrowListState([]);
            setUpcomingReleases([]);
            setEscrowExceptions([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error:', err);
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
    const cls = pillCls(status);
    return <span className={`em-status-pill ${cls}`}>{status}</span>;
  };

  const renderCompPill = (value: string) =>
    value && value !== '-' ? <span className={`em-comp-pill ${pillCls(value)}`}>{value}</span> : <>-</>;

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
              <span>{dateRange || 'Select Date Range'}</span>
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
              {(kpi.change || kpi.compareText) && (
                <div className={`em-metric-bottom-trend ${kpi.trendClass}`}>
                  {kpi.change && <span>↑ {kpi.change}</span>}
                  {kpi.compareText && <span className="comp-txt">{kpi.compareText}</span>}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Main Content (Left) + Escrow Details (Right) */}
        <div className="em-split-layout">
          {/* LEFT COLUMN */}
          <div className="em-left-container">
            {/* Upper Two Charts Row */}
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
                  <span className="em-chart-count-badge">{monthly.length} {monthly.length === 1 ? 'Month' : 'Months'}</span>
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
                      <linearGradient id="emTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="emReleasedBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.25" />
                      </linearGradient>
                    </defs>

                    {/* Y-axis guidelines (scaled from live data) */}
                    {[4, 3, 2, 1, 0].map(step => {
                      const y = 92 - (step / 4) * 72;
                      return (
                        <g key={step}>
                          <line
                            x1="28" y1={y} x2="350" y2={y}
                            stroke={step === 0 ? '#e2e8f0' : '#f1f5f9'}
                            strokeWidth={step === 0 ? 1 : undefined}
                            strokeDasharray={step === 0 ? undefined : '3 3'}
                          />
                          <text x="24" y={y + 3} fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">
                            {Number(((axisMax * step) / 4).toFixed(2))}
                          </text>
                        </g>
                      );
                    })}

                    <text x="8" y="56" fontSize="7" fill="#64748b" transform="rotate(-90 8,56)" textAnchor="middle" fontWeight="600">
                      Amount (₹ Cr)
                    </text>

                    {monthly.length === 0 ? (
                      <text x="190" y="58" fontSize="9" fill="#94a3b8" textAnchor="middle" fontWeight="500">
                        No trend data available
                      </text>
                    ) : (
                      <>
                        {/* Released funds bars */}
                        {monthly.map((m, i) => {
                          const h = (m.released / axisMax) * 72;
                          return <rect key={m.key} x={pts[i].x - 9} y={92 - h} width="18" height={h} rx="3.5" fill="url(#emReleasedBarGrad)" />;
                        })}

                        {monthly.length >= 2 && (
                          <>
                            <path
                              d={`${smoothPath(pts)} L ${pts[pts.length - 1].x} 92 L ${pts[0].x} 92 Z`}
                              fill="url(#emTrendGrad)"
                            />
                            <path
                              d={smoothPath(pts)}
                              fill="none"
                              stroke="#2563eb"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </>
                        )}

                        {monthly.map((m, i) => (
                          <g key={`pt-${m.key}`}>
                            <text x={pts[i].x} y={pts[i].y - 8} fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹{fmtCr(m.maintained)}</text>
                            <circle cx={pts[i].x} cy={pts[i].y} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                            <circle cx={pts[i].x} cy={pts[i].y} r="1.8" fill="#2563eb" />
                            <text x={pts[i].x} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">{m.label}</text>
                          </g>
                        ))}
                      </>
                    )}
                  </svg>
                </div>

                {/* Micro Metric Stat Summary Strip */}
                <div className="em-trend-stats-strip">
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Active Balance:</span>
                    <span className="chip-val">₹{fmtCr(maintainedAmountTotal / 1e7)} Cr</span>
                  </div>
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Total Released:</span>
                    <span className="chip-val">₹{fmtCr(releasedAmountTotal / 1e7)} Cr</span>
                  </div>
                  <div className="em-trend-stat-chip">
                    <span className="chip-label">Peak Balance:</span>
                    <span className="chip-val highlight">{peakBalance ? `${peakBalance.label} (₹${fmtCr(peakBalance.maintained)} Cr)` : '-'}</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching right Donut Card */}
                <div className="em-donut-footer-insight">
                  <span className="em-donut-insight-dot" />
                  {totalEscrow === 0 ? (
                    <span>No escrow balance data available yet.</span>
                  ) : (
                    <span><strong>Active escrow custody</strong> is <strong>₹{fmtCr(maintainedAmountTotal / 1e7)} Cr</strong>, with cumulative fund releases of <strong>₹{fmtCr(releasedAmountTotal / 1e7)} Cr</strong>.</span>
                  )}
                </div>
              </div>

              {/* Right Chart: Escrow Status Distribution */}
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
                  <span className="em-chart-count-badge">₹ {fmtCr(totalAmount / 1e7)} Cr Total</span>
                </div>

                <div className="em-donut-layout">
                  <div className="em-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalEscrow === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / totalEscrow) * circumference;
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
                                  className="em-donut-slice"
                                />
                              );
                            });
                          })()
                        )}
                      </g>

                      <text
                        x="60"
                        y="55"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="18"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        {totalEscrow}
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
                  {totalAmount === 0 ? (
                    <span>No escrow capital in custody yet.</span>
                  ) : (
                    <span><strong>Available</strong> escrow balance accounts for <strong>{((availableAmount / totalAmount) * 100).toFixed(1)}%</strong> of total capital in custody.</span>
                  )}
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
                    {escrowListState.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No escrow accounts found
                        </td>
                      </tr>
                    ) : (
                      escrowListState.map(item => (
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="em-pagination-bar">
                <span>Showing {escrowListState.length === 0 ? 0 : 1} to {escrowListState.length} of {escrowListState.length} escrow accounts</span>
                <div className="em-page-controls">
                  <button className="em-page-btn"><ChevronLeft size={11} /></button>
                  <button className="em-page-btn active">1</button>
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
                      {upcomingReleases.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                            No upcoming releases
                          </td>
                        </tr>
                      ) : (
                        upcomingReleases.map(row => (
                          <tr key={row.id}>
                            <td>{row.id}</td>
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
                        <th>#</th>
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
                            <td>{row.id}</td>
                            <td className="em-code-col">{row.escrowId}</td>
                            <td>
                              <span className={`em-type-pill-mini ${pillCls(row.type)}`}>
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
                    <div className="em-created-time-text">Created on {selectedEscrow.createdOn}</div>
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
                      <td className="value-td">{selectedEscrow.createdOn}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Release</td>
                      <td className="value-td">{selectedEscrow.expectedRelease}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Released On</td>
                      <td className="value-td">{selectedEscrow.releasedOn}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Escrow Bank</td>
                      <td className="value-td">{selectedEscrow.bank}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Account No</td>
                      <td className="value-td">{selectedEscrow.accountNo}</td>
                    </tr>
                    <tr>
                      <td className="label-td">IFSC Code</td>
                      <td className="value-td">{selectedEscrow.ifsc}</td>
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
                      <td className="value-td">{selectedEscrow.totalAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Released Amount</td>
                      <td className="value-td">{selectedEscrow.releasedAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">On Hold Amount</td>
                      <td className="value-td">{selectedEscrow.onHoldAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Pending Amount</td>
                      <td className="value-td">{selectedEscrow.pendingAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Available Amount</td>
                      <td className="value-td">{selectedEscrow.availableAmount}</td>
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
                      <td className="value-td">{renderCompPill(selectedEscrow.kyc)}</td>
                    </tr>
                    <tr>
                      <td className="label-td">AML </td>
                      <td className="value-td">{renderCompPill(selectedEscrow.aml)}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Sanctions </td>
                      <td className="value-td">{renderCompPill(selectedEscrow.sanctions)}</td>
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
                        {selectedEscrow.tradeId}
                        {selectedEscrow.tradeId !== '-' && <span className="em-view-link">View</span>}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor Profile</td>
                      <td className="value-td">
                        {selectedEscrow.investor}
                        {selectedEscrow.investor !== '-' && <span className="em-view-link">View</span>}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Documents</td>
                      <td className="value-td">
                        {selectedEscrow.documents > 0 ? (
                          <>
                            {selectedEscrow.documents} {selectedEscrow.documents === 1 ? 'Document' : 'Documents'}
                            <span className="em-view-link">View</span>
                          </>
                        ) : (
                          '-'
                        )}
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
