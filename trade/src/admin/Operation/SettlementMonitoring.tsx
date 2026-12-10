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

interface SettlementStep {
  step: string;
  status: string; // 'Completed' | 'Pending' | 'Not Started'
  date?: string;
}

interface SettlementCycle {
  label?: string;
  status?: string;
  targetCutoff?: string;
  slaWindow?: string;
  description?: string;
}

interface SettlementItem {
  id: number | string;
  settlementId: string;
  tradeId: string;
  company: string;
  investor: string;
  shareClass: string;
  amount: string;
  amountNum: number;
  settlementDate: string;
  expectedDate: string;
  status: 'Settled' | 'Pending' | 'Failed' | 'On Hold' | 'Under Review' | '';
  bank: string;
  referenceNo: string;
  createdBy: string;
  createdAt: string;
  steps: SettlementStep[];
  paymentMode: string;
  utrNo: string;
  paymentDate: string;
  amountReceived: string;
  remarks: string;
  attachments: number;
  cycle: SettlementCycle | null;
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

const SettlementMonitoring: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'failed' | 'on-hold' | 'under-review'>('all');
  const [selectedSettlementId, setSelectedSettlementId] = useState<string>('');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'timeline' | 'related' | 'documents'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [dateRange] = useState('');

  const [settlementListState, setSettlementListState] = useState<SettlementItem[]>([]);
  const [upcomingSettlements, setUpcomingSettlements] = useState<any[]>([]);
  const [failedSettlements, setFailedSettlements] = useState<any[]>([]);

  const totalSettlements = settlementListState.length;
  const settledCount = settlementListState.filter(s => s.status === 'Settled').length;
  const pendingCount = settlementListState.filter(s => s.status === 'Pending').length;
  const failedCount = settlementListState.filter(s => s.status === 'Failed').length;
  const onHoldCount = settlementListState.filter(s => s.status === 'On Hold').length;
  const reviewCount = settlementListState.filter(s => s.status === 'Under Review').length;

  const settledVolume = settlementListState
    .filter(s => s.status === 'Settled')
    .reduce((sum, s) => sum + s.amountNum, 0);

  const [apiKpis, setApiKpis] = useState<any[]>([]);

  // Top 5 KPI Metrics matching live data
  const kpiMetrics = [
    {
      title: apiKpis[0]?.label || 'Total Trade Settlements',
      val: apiKpis[0]?.value || String(totalSettlements),
      trend: apiKpis[0]?.change || '',
      isPositive: true,
      compare: apiKpis[0]?.subtitle || '',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal'
    },
    {
      title: apiKpis[1]?.label || 'Settled',
      val: apiKpis[1]?.value || String(settledCount),
      trend: apiKpis[1]?.change || '',
      isPositive: true,
      compare: apiKpis[1]?.subtitle || '',
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      title: apiKpis[2]?.label || 'Pending Settlement',
      val: apiKpis[2]?.value || String(pendingCount),
      trend: apiKpis[2]?.change || '',
      isPositive: false,
      compare: apiKpis[2]?.subtitle || '',
      icon: <Clock size={18} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      title: apiKpis[3]?.label || 'Failed Settlements',
      val: apiKpis[3]?.value || String(failedCount),
      trend: apiKpis[3]?.change || '',
      isPositive: false,
      compare: apiKpis[3]?.subtitle || '',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      title: apiKpis[4]?.label || 'Settled Gross Volume',
      val: apiKpis[4]?.value || `₹ ${settledVolume.toLocaleString('en-IN')}`,
      trend: apiKpis[4]?.change || '',
      isPositive: true,
      compare: apiKpis[4]?.subtitle || '',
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

  // Monthly trend computed from live settlements (last 6 months present in data)
  const monthly = (() => {
    const map = new Map<string, { key: string; label: string; ts: number; count: number; value: number }>();
    settlementListState.forEach(s => {
      const d = new Date(s.settlementDate);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          count: 0,
          value: 0
        });
      }
      const m = map.get(key)!;
      m.count += 1;
      if (s.status === 'Settled') m.value += s.amountNum / 1e7; // ₹ Cr
    });
    return Array.from(map.values()).sort((a, b) => a.ts - b.ts).slice(-6);
  })();

  const valueAxisMax = niceMax(monthly.reduce((mx, m) => Math.max(mx, m.value), 0));
  const countMax = Math.max(1, monthly.reduce((mx, m) => Math.max(mx, m.count), 0));
  const trendPts = monthly.map((m, i) => ({ x: 45 + i * 58, y: 92 - (m.value / valueAxisMax) * 72 }));
  const trendTotalValue = monthly.reduce((s, m) => s + m.value, 0);
  const trendTotalCount = monthly.reduce((s, m) => s + m.count, 0);
  const trendPeak = monthly.reduce<(typeof monthly)[number] | null>((b, m) => (!b || m.value > b.value ? m : b), null);
  const trendGrowth =
    monthly.length >= 2 && monthly[0].value > 0
      ? ((monthly[monthly.length - 1].value - monthly[0].value) / monthly[0].value) * 100
      : null;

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
            const mapped = items.map((s: any, idx: number) => {
              const id = s.id ?? s.number ?? idx + 1;
              return {
                id,
                settlementId: s.settlementId || String(id),
                tradeId: s.tradeId || '-',
                company: s.company || '-',
                investor: s.investor || '-',
                shareClass: s.shareClass || '-',
                amount: typeof s.amount === 'number' ? s.amount.toLocaleString('en-IN') : (s.amount || '-'),
                amountNum: toNum(s.amount),
                settlementDate: s.settlementDate || '-',
                expectedDate: s.expectedDate || s.settlementDate || '-',
                status: s.status || '',
                bank: s.bank || s.settlementBank || '-',
                referenceNo: s.referenceNo || '-',
                createdBy: s.createdBy || s.settledBy || '-',
                createdAt: s.createdAt || s.createdOn || '-',
                steps: Array.isArray(s.steps) ? s.steps : [],
                paymentMode: s.paymentMode || '-',
                utrNo: s.utrNo || '-',
                paymentDate: s.paymentDate || '-',
                amountReceived: s.amountReceived !== undefined && s.amountReceived !== null ? fmt(s.amountReceived) : '-',
                remarks: s.remarks || '-',
                attachments: Number(s.attachments ?? s.attachmentsCount ?? 0) || 0,
                cycle: s.cycle || null
              } as SettlementItem;
            });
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
        console.warn('Backend fetch error:', err);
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
      default:
        return null;
    }
  };

  const stepClass = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'done') return { icon: 'done', glyph: '✓', pill: 'completed' };
    if (s === 'pending') return { icon: 'pending', glyph: '●', pill: 'pending' };
    return { icon: 'inactive', glyph: '○', pill: 'not-started' };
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
              <span>All Companies</span>
              <ChevronDown size={12} color="#64748b" />
            </button>
            <div className="sm-date-range-badge">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange || 'Select Date Range'}</span>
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

              {(kpi.trend || kpi.compare) && (
                <div className={`sm-metric-bottom-trend ${kpi.isPositive ? 'positive' : 'negative'}`}>
                  {kpi.trend && (kpi.isPositive ? <TrendingUp size={11} strokeWidth={2.5} /> : <TrendingDown size={11} strokeWidth={2.5} />)}
                  {kpi.trend && <span>{kpi.trend}</span>}
                  {kpi.compare && <span className="comp-txt">{kpi.compare}</span>}
                </div>
              )}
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
                    <span className="sm-chart-count-badge">{monthly.length} {monthly.length === 1 ? 'Month' : 'Months'}</span>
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
                            {Number(((valueAxisMax * step) / 4).toFixed(2))}
                          </text>
                        </g>
                      );
                    })}

                    {/* Y-axis rotated unit label */}
                    <text x="8" y="56" fontSize="7" fill="#64748b" transform="rotate(-90 8,56)" textAnchor="middle" fontWeight="600">
                      Value (₹ Cr)
                    </text>

                    {monthly.length === 0 ? (
                      <text x="190" y="58" fontSize="9" fill="#94a3b8" textAnchor="middle" fontWeight="500">
                        No trend data available
                      </text>
                    ) : (
                      <>
                        {/* Monthly settlement count bars */}
                        {monthly.map((m, i) => {
                          const h = (m.count / countMax) * 72;
                          return <rect key={m.key} x={trendPts[i].x - 9} y={92 - h} width="18" height={h} rx="3.5" fill="url(#smBarGrad)" />;
                        })}

                        {monthly.length >= 2 && (
                          <>
                            <path
                              d={`${smoothPath(trendPts)} L ${trendPts[trendPts.length - 1].x} 92 L ${trendPts[0].x} 92 Z`}
                              fill="url(#smTrendGrad)"
                            />
                            <path
                              d={smoothPath(trendPts)}
                              fill="none"
                              stroke="#2563eb"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </>
                        )}

                        {monthly.map((m, i) => (
                          <g key={`pt-${m.key}`}>
                            <text x={trendPts[i].x} y={trendPts[i].y - 8} fontSize="7.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle">₹{fmtCr(m.value)}</text>
                            <circle cx={trendPts[i].x} cy={trendPts[i].y} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                            <circle cx={trendPts[i].x} cy={trendPts[i].y} r="1.8" fill="#2563eb" />
                            <text x={trendPts[i].x} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">{m.label}</text>
                          </g>
                        ))}
                      </>
                    )}
                  </svg>
                </div>

                {/* Micro Metric Stat Summary Strip */}
                <div className="sm-trend-stats-strip">
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Total Value:</span>
                    <span className="chip-val">₹{fmtCr(trendTotalValue)} Cr</span>
                  </div>
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Settlements:</span>
                    <span className="chip-val">{trendTotalCount} Txns</span>
                  </div>
                  <div className="sm-trend-stat-chip">
                    <span className="chip-label">Peak Month:</span>
                    <span className="chip-val highlight">{trendPeak ? `${trendPeak.label} (₹${fmtCr(trendPeak.value)} Cr)` : '-'}</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching right Donut Card */}
                <div className="sm-donut-footer-insight">
                  <span className="sm-donut-insight-dot" />
                  {trendGrowth === null || !trendPeak ? (
                    <span>Not enough monthly data to show a trend yet.</span>
                  ) : (
                    <span><strong>Settlement volume</strong> changed <strong>{trendGrowth >= 0 ? '+' : ''}{trendGrowth.toFixed(1)}%</strong> over the period, peaking at <strong>₹{fmtCr(trendPeak.value)} Cr</strong> in {trendPeak.label}.</span>
                  )}
                </div>
              </div>

              {/* Right Chart: Donut Chart */}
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
                  <span className="sm-chart-count-badge">{totalSettlements.toLocaleString('en-IN')} Total</span>
                </div>

                <div className="sm-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="sm-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalSettlements === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / totalSettlements) * circumference;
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
                                  className="sm-donut-slice"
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
                        fontSize="21"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        {totalSettlements}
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

                  {/* Right: Category Breakdown Rows */}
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
                  {totalSettlements === 0 ? (
                    <span>No settlements to analyse yet.</span>
                  ) : (
                    <span><strong>Settled</strong> accounts for <strong>{((settledCount / totalSettlements) * 100).toFixed(1)}%</strong> of all settlements.</span>
                  )}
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
                    {settlementListState.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No settlements found
                        </td>
                      </tr>
                    ) : (
                      settlementListState.map(item => (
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="sm-pagination-bar">
                <span>Showing {settlementListState.length === 0 ? 0 : 1} to {settlementListState.length} of {totalSettlements} settlements</span>
                <div className="sm-page-controls">
                  <button className="sm-page-btn"><ChevronLeft size={11} /></button>
                  <button className="sm-page-btn active">1</button>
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
                    {upcomingSettlements.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                          No upcoming settlements
                        </td>
                      </tr>
                    ) : (
                      upcomingSettlements.map(row => (
                        <tr key={row.id}>
                          <td>{row.id}</td>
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
                    {failedSettlements.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                          No failed settlements
                        </td>
                      </tr>
                    ) : (
                      failedSettlements.map(row => (
                        <tr key={row.id}>
                          <td>{row.id}</td>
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
                    <div className="sm-created-time-text">Created on {selectedSettlement.createdAt !== '-' ? selectedSettlement.createdAt : selectedSettlement.settlementDate}</div>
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
                      <td className="value-td">{selectedSettlement.expectedDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedSettlement.status)}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Settlement Bank</td>
                      <td className="value-td">{selectedSettlement.bank}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Reference No</td>
                      <td className="value-td" style={{ wordBreak: 'break-all' }}>{selectedSettlement.referenceNo}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedSettlement.createdBy}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedSettlement.createdAt}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 2: Settlement Steps */}
                <div className="sm-section-title-wrap" style={{ marginTop: '10px' }}>
                  <CheckCircle2 size={12} color="#2563eb" />
                  <span>Settlement Steps</span>
                </div>

                <div className="sm-steps-timeline">
                  {selectedSettlement.steps.length === 0 ? (
                    <div className="sm-step-row">
                      <div className="sm-step-left">
                        <span className="sm-step-title">No settlement steps available</span>
                      </div>
                    </div>
                  ) : (
                    selectedSettlement.steps.map((st, i) => {
                      const c = stepClass(st.status);
                      return (
                        <div className="sm-step-row" key={i}>
                          <div className="sm-step-left">
                            <div className={`sm-step-icon ${c.icon}`}>{c.glyph}</div>
                            <span className="sm-step-title">{st.step}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span className={`sm-step-status-pill ${c.pill}`}>{st.status}</span>
                            {st.date && <span className="sm-step-time">({st.date})</span>}
                          </div>
                        </div>
                      );
                    })
                  )}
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
                      <td className="value-td">{selectedSettlement.paymentMode}</td>
                    </tr>
                    <tr>
                      <td className="label-td">UTR No</td>
                      <td className="value-td">{selectedSettlement.utrNo}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Payment Date</td>
                      <td className="value-td">{selectedSettlement.paymentDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Amount Received (₹)</td>
                      <td className="value-td">{selectedSettlement.amountReceived}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Amount (₹)</td>
                      <td className="value-td">{selectedSettlement.amount}</td>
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
                      <td className="value-td">{selectedSettlement.remarks}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Attachments</td>
                      <td className="value-td">
                        {selectedSettlement.attachments > 0 ? (
                          <>
                            <span>{selectedSettlement.attachments} {selectedSettlement.attachments === 1 ? 'File' : 'Files'}</span>
                            <span style={{ color: '#2563eb', textDecoration: 'underline', marginLeft: '8px', cursor: 'pointer' }}>View</span>
                          </>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Settlement Cycle Card (only when backend provides it) */}
                {selectedSettlement.cycle && (
                  <div className="sm-settlement-cycle-card">
                    <div className="sm-cycle-card-header">
                      <div className="sm-cycle-header-left">
                        <Clock size={13} color="#2563eb" />
                        <span className="sm-cycle-title">{selectedSettlement.cycle.label || 'Settlement Cycle'}</span>
                      </div>
                      {selectedSettlement.cycle.status && (
                        <span className="sm-cycle-on-track-badge">{selectedSettlement.cycle.status}</span>
                      )}
                    </div>
                    <div className="sm-cycle-dashed-divider" />
                    <div className="sm-cycle-grid">
                      <div className="sm-cycle-col">
                        <span className="sm-cycle-label">Target Cutoff</span>
                        <span className="sm-cycle-val">{fmt(selectedSettlement.cycle.targetCutoff)}</span>
                      </div>
                      <div className="sm-cycle-col">
                        <span className="sm-cycle-label">SLA Window</span>
                        <span className="sm-cycle-val highlight">{fmt(selectedSettlement.cycle.slaWindow)}</span>
                      </div>
                    </div>
                    {selectedSettlement.cycle.description && (
                      <p className="sm-cycle-desc">{selectedSettlement.cycle.description}</p>
                    )}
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