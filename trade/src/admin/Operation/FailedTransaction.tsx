import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MoreVertical,
  AlertTriangle,
  TrendingUp,
  RotateCw,
  X,
  Layers,
  Landmark,
  ArrowLeftRight,
  CreditCard,
  AlertCircle,
  RefreshCw,
  Ban,
  ArrowRightLeft,
  ArrowUpRight,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/FailedTransaction.css';

interface FailedTxItem {
  id: number | string;
  transactionId: string;
  type: 'Trade' | 'Transfer' | 'Settlement' | 'Payment' | '';
  company: string;
  investor: string;
  amount: string;
  amountNum: number;
  failureReason: string;
  failedOn: string;
  retryStatus: string; // 'Not Retried' | 'In Progress' | 'Retrying' | 'Failed' | 'Resolved' ...
  resolved: boolean;
  resolutionHours: number | null;
  shareClass: string;
  shares: string;
  pricePerShare: string;
  orderDate: string;
  executionDate: string;
  errorCode: string;
  errorMessage: string;
  failedAt: string;
  autoRetry: string;
  nextRetryOn: string;
  retryCount: string;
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

const smoothPath = (pts: { x: number; y: number }[]): string =>
  pts
    .map((p, i) =>
      i === 0
        ? `M ${p.x} ${p.y}`
        : `C ${(pts[i - 1].x + p.x) / 2} ${pts[i - 1].y}, ${(pts[i - 1].x + p.x) / 2} ${p.y}, ${p.x} ${p.y}`
    )
    .join(' ');

const formatValue = (v: number): string => {
  if (v >= 1e7) return `₹ ${(v / 1e7).toFixed(2)} Cr`;
  if (v >= 1e5) return `₹ ${(v / 1e5).toFixed(1)} L`;
  return `₹ ${v.toLocaleString('en-IN')}`;
};

const RESOLVED_WORDS = ['resolved', 'recovered', 'success', 'completed'];

const FailedTransaction: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'trades' | 'transfers' | 'settlements' | 'payments'>('all');
  const [selectedTxId, setSelectedTxId] = useState<string>('');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'logs' | 'documents' | 'related'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showFailedLine, setShowFailedLine] = useState<boolean>(true);
  const [showResolvedLine, setShowResolvedLine] = useState<boolean>(true);
  const [dateRange] = useState('');

  // Main failed transactions state
  const [failedListState, setFailedListState] = useState<FailedTxItem[]>([]);

  // Top 5 KPI Metrics dynamically derived from failedListState
  const kpiMetrics = useMemo(() => [
    {
      title: 'Total Failed Transactions',
      val: failedListState.length.toString(),
      icon: <X size={18} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      title: 'Failed Trades',
      val: failedListState.filter(f => f.type === 'Trade').length.toString(),
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'amber'
    },
    {
      title: 'Failed Transfers',
      val: failedListState.filter(f => f.type === 'Transfer').length.toString(),
      icon: <ArrowRightLeft size={18} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      title: 'Failed Settlements',
      val: failedListState.filter(f => f.type === 'Settlement').length.toString(),
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      title: 'Failed Payments',
      val: failedListState.filter(f => f.type === 'Payment').length.toString(),
      icon: <CreditCard size={18} strokeWidth={2.4} />,
      colorClass: 'rose'
    }
  ], [failedListState]);

  // Donut chart status breakdown dynamically derived
  const donutBreakdown = useMemo(() => {
    const total = failedListState.length;
    if (total === 0) return [];
    const types = ['Trade', 'Settlement', 'Transfer', 'Payment'] as const;
    const colors: Record<string, { color: string; bg: string }> = {
      Trade: { color: '#ef4444', bg: '#fee2e2' },
      Settlement: { color: '#f59e0b', bg: '#fef3c7' },
      Transfer: { color: '#3b82f6', bg: '#dbeafe' },
      Payment: { color: '#8b5cf6', bg: '#f3e8ff' }
    };
    return types.map(t => {
      const count = failedListState.filter(item => item.type === t).length;
      const pct = ((count / total) * 100).toFixed(1) + '%';
      return { label: t, count, pct, color: colors[t].color, bg: colors[t].bg };
    });
  }, [failedListState]);

  const tradeSettlementPct = useMemo(() => {
    const total = failedListState.length;
    if (!total) return null;
    const n = failedListState.filter(i => i.type === 'Trade' || i.type === 'Settlement').length;
    return ((n / total) * 100).toFixed(1);
  }, [failedListState]);

  // Root cause breakdown dynamically derived
  const failureReasons = useMemo(() => {
    const total = failedListState.length;
    if (total === 0) return [];
    const counts: Record<string, number> = {};
    failedListState.forEach(item => {
      counts[item.failureReason] = (counts[item.failureReason] || 0) + 1;
    });
    return Object.entries(counts).map(([reason, count]) => {
      const pctVal = (count / total) * 100;
      return {
        reason,
        count,
        pct: pctVal.toFixed(1) + '%',
        pctVal,
        widthPct: Math.round(pctVal)
      };
    }).sort((a, b) => b.count - a.count);
  }, [failedListState]);

  // Monthly trend computed from live data
  const allMonths = useMemo(() => {
    const map = new Map<string, {
      key: string; label: string; ts: number; year: number;
      failed: number; resolved: number; valueNum: number; savedNum: number; reasons: Record<string, number>;
    }>();
    failedListState.forEach(item => {
      const d = new Date(item.failedOn);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          year: d.getFullYear(),
          failed: 0, resolved: 0, valueNum: 0, savedNum: 0, reasons: {}
        });
      }
      const m = map.get(key)!;
      m.failed += 1;
      m.valueNum += item.amountNum;
      m.reasons[item.failureReason] = (m.reasons[item.failureReason] || 0) + 1;
      if (item.resolved) {
        m.resolved += 1;
        m.savedNum += item.amountNum;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.ts - b.ts);
  }, [failedListState]);

  const visibleMonths = useMemo(() => {
    if (trendTimeframe === '6m') return allMonths.slice(-6);
    if (trendTimeframe === '1y') return allMonths.slice(-12);
    if (allMonths.length === 0) return [];
    const lastYear = allMonths[allMonths.length - 1].year;
    return allMonths.filter(m => m.year === lastYear);
  }, [allMonths, trendTimeframe]);

  const nMonths = visibleMonths.length;
  const maxFailed = visibleMonths.reduce((mx, m) => Math.max(mx, m.failed, m.resolved), 0);
  const axisMax = Math.max(4, Math.ceil(maxFailed / 4) * 4);

  const monthlyTrendData = visibleMonths.map((m, i) => {
    const topReason = Object.entries(m.reasons).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
    return {
      month: m.label,
      failed: m.failed,
      resolved: m.resolved,
      value: formatValue(m.valueNum),
      rate: m.failed ? `${((m.resolved / m.failed) * 100).toFixed(1)}%` : '0%',
      topReason,
      x: nMonths > 1 ? 75 + i * (670 / (nMonths - 1)) : 410,
      yFailed: 165 - (m.failed / axisMax) * 140,
      yResolved: 165 - (m.resolved / axisMax) * 140
    };
  });

  const failedPts = monthlyTrendData.map(d => ({ x: d.x, y: d.yFailed }));
  const resolvedPts = monthlyTrendData.map(d => ({ x: d.x, y: d.yResolved }));

  // Period summary
  const periodFailed = visibleMonths.reduce((s, m) => s + m.failed, 0);
  const periodResolved = visibleMonths.reduce((s, m) => s + m.resolved, 0);
  const periodValue = visibleMonths.reduce((s, m) => s + m.valueNum, 0);
  const periodSaved = visibleMonths.reduce((s, m) => s + m.savedNum, 0);
  const periodReasonCount = new Set(visibleMonths.flatMap(m => Object.keys(m.reasons))).size;
  const recoveryRate = periodFailed ? ((periodResolved / periodFailed) * 100).toFixed(1) : null;
  const companyCount = new Set(failedListState.map(i => i.company).filter(c => c && c !== '-')).size;
  const monthChange =
    nMonths >= 2 && visibleMonths[nMonths - 2].failed > 0
      ? ((visibleMonths[nMonths - 1].failed - visibleMonths[nMonths - 2].failed) / visibleMonths[nMonths - 2].failed) * 100
      : null;
  const hoursList = failedListState.map(i => i.resolutionHours).filter((h): h is number => h !== null);
  const avgResolution = hoursList.length ? (hoursList.reduce((s, h) => s + h, 0) / hoursList.length).toFixed(1) : null;
  const avgPerMonth = nMonths ? periodFailed / nMonths : 0;
  const peakMonth = monthlyTrendData.reduce<(typeof monthlyTrendData)[number] | null>(
    (b, d) => (!b || d.failed > b.failed ? d : b),
    null
  );

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getFailedTransactions(activeTab).then((data: any) => {
      const items = Array.isArray(data?.transactions)
        ? data.transactions
        : (Array.isArray(data?.failedTransactions)
          ? data.failedTransactions
          : (Array.isArray(data) ? data : []));
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((t: any, idx: number) => {
            const id = t.id ?? t.number ?? idx + 1;
            const retry = String(t.retryStatus || '');
            return {
              id,
              transactionId: t.transactionId || String(id),
              type: t.type || '',
              company: t.company || '',
              investor: t.investor || '',
              amount: typeof t.amount === 'number' ? t.amount.toLocaleString('en-IN') : (t.amount || '-'),
              amountNum: toNum(t.amount),
              failureReason: t.failureReason || '-',
              failedOn: t.failedOn || '',
              retryStatus: retry,
              resolved: t.resolved === true || RESOLVED_WORDS.includes(retry.toLowerCase()),
              resolutionHours: typeof t.resolutionHours === 'number' ? t.resolutionHours : null,
              shareClass: t.shareClass || '-',
              shares: fmt(t.shares ?? t.noOfShares),
              pricePerShare: fmt(t.pricePerShare),
              orderDate: t.orderDate || '-',
              executionDate: t.executionDate || '-',
              errorCode: t.errorCode || '-',
              errorMessage: t.errorMessage || '-',
              failedAt: t.failedAt || t.failedOn || '-',
              autoRetry: t.autoRetry === true ? 'Enabled' : t.autoRetry === false ? 'Disabled' : (t.autoRetry || '-'),
              nextRetryOn: t.nextRetryOn || '-',
              retryCount: t.retryCount !== undefined && t.retryCount !== null
                ? `${t.retryCount}${t.maxRetries !== undefined ? ` / ${t.maxRetries}` : ''}`
                : '-'
            } as FailedTxItem;
          });
          setFailedListState(mapped);
        } else {
          setFailedListState([]);
        }
      }
    }).catch(() => {
      if (isMounted) {
        setFailedListState([]);
      }
    });
    return () => { isMounted = false; };
  }, [activeTab]);

  const selectedItem = selectedTxId
    ? (failedListState.find(item => item.transactionId === selectedTxId) || null)
    : null;

  const handleSelectRow = (txId: string) => {
    setSelectedTxId(txId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedTxId('');
  };

  const renderRetryBadge = (status: string) => {
    switch (status) {
      case 'Not Retried':
        return <span className="ft-retry-pill not-retried">Not Retried</span>;
      case 'In Progress':
        return <span className="ft-retry-pill in-progress">In Progress</span>;
      case 'Retrying':
        return <span className="ft-retry-pill retrying">Retrying</span>;
      case 'Failed':
        return <span className="ft-retry-pill failed">Failed</span>;
      case '':
        return <>-</>;
      default:
        return <span className="ft-retry-pill">{status}</span>;
    }
  };

  const renderTypeColor = (type: FailedTxItem['type']) => {
    switch (type) {
      case 'Trade': return '#ef4444';
      default: return '#2563eb';
    }
  };

  const topReasonsInsight = (() => {
    if (failureReasons.length === 0) return null;
    const [a, b] = failureReasons;
    const sum = (a?.pctVal || 0) + (b?.pctVal || 0);
    return { a, b, sum };
  })();

  return (
    <div className="failed-transactions-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN BODY */}
      <main className="ft-inner-dashboard">
        {/* Title Row */}
        <div className="ft-title-row">
          <div className="ft-title-text">
            <h1>Failed Transactions</h1>
            <p>View and manage failed trades, transfers, settlements and payment transactions.</p>
          </div>

          <div className="ft-title-controls">
            <button className="ft-company-picker-btn">
              <span>All Companies</span>
              <ChevronDown size={12} color="#64748b" />
            </button>
            <div className="ft-date-range-badge">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange || 'Select Date Range'}</span>
              <ChevronDown size={12} color="#64748b" />
            </div>
          </div>
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="ft-kpi-strip">
          {kpiMetrics.map((kpi, idx) => (
            <div key={idx} className="ft-metric-card">
              <div className="ft-metric-header-row">
                <div className={`ft-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="ft-metric-text-group">
                  <span className="ft-metric-title">{kpi.title}</span>
                  <span className="ft-metric-val">{kpi.val}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Main Table + Right Details Drawer */}
        <div className="ft-split-layout">
          {/* LEFT CONTENT */}
          <div className="ft-left-container">
            {/* Horizontal Tabs Bar */}
            <div className="ft-tabs-bar">
              <button
                className={`ft-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <Layers size={13} />
                <span>All Failed Transactions</span>
              </button>
              <button
                className={`ft-tab-btn ${activeTab === 'trades' ? 'active' : ''}`}
                onClick={() => setActiveTab('trades')}
              >
                <ArrowLeftRight size={13} />
                <span>Trades</span>
              </button>
              <button
                className={`ft-tab-btn ${activeTab === 'transfers' ? 'active' : ''}`}
                onClick={() => setActiveTab('transfers')}
              >
                <ArrowRightLeft size={13} />
                <span>Transfers</span>
              </button>
              <button
                className={`ft-tab-btn ${activeTab === 'settlements' ? 'active' : ''}`}
                onClick={() => setActiveTab('settlements')}
              >
                <Landmark size={13} />
                <span>Settlements</span>
              </button>
              <button
                className={`ft-tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
                onClick={() => setActiveTab('payments')}
              >
                <CreditCard size={13} />
                <span>Payments</span>
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="ft-filter-toolbar">
              <div className="ft-search-input-box">
                <Search size={12} color="#94a3b8" />
                <input type="text" placeholder="Search by transaction ID, company, investor, reason..." />
              </div>

              <button className="ft-filter-dropdown-btn">
                <span>All Companies</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="ft-filter-dropdown-btn">
                <span>All Transaction Types</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="ft-filter-dropdown-btn">
                <span>All Failure Reasons</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              <button className="ft-filter-dropdown-btn">
                <Calendar size={11} color="#2563eb" />
                <span>Transaction Date</span>
                <ChevronDown size={11} color="#64748b" />
              </button>
            </div>

            {/* Main Data Table */}
            <div className="ft-table-card">
              <div className="ft-table-responsive-wrapper">
                <table className="ft-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Transaction ID</th>
                      <th>Type</th>
                      <th>Company</th>
                      <th>Investor</th>
                      <th>Amount (₹)</th>
                      <th>Failure Reason</th>
                      <th>Failed On</th>
                      <th>Retry Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {failedListState.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No failed transactions found
                        </td>
                      </tr>
                    ) : (
                      failedListState.map(item => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTxId === item.transactionId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.transactionId)}
                        >
                          <td>{item.id}</td>
                          <td
                            className="ft-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.transactionId);
                            }}
                          >
                            {item.transactionId}
                          </td>
                          <td style={{ color: renderTypeColor(item.type), fontWeight: 500 }}>{item.type}</td>
                          <td>{item.company}</td>
                          <td>{item.investor}</td>
                          <td style={{ fontWeight: 700, color: '#0f172a' }}>{item.amount}</td>
                          <td>
                            <span className="ft-reason-pill">{item.failureReason}</span>
                          </td>
                          <td>{item.failedOn}</td>
                          <td>{renderRetryBadge(item.retryStatus)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              className="ft-action-dots-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectRow(item.transactionId);
                              }}
                            >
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
              <div className="ft-pagination-bar">
                <span>Showing {failedListState.length === 0 ? 0 : 1} to {failedListState.length} of {failedListState.length} failed transactions</span>
                <div className="ft-page-controls">
                  <button className="ft-page-btn"><ChevronLeft size={11} /></button>
                  <button className="ft-page-btn active">1</button>
                  <button className="ft-page-btn"><ChevronRight size={11} /></button>
                  <select className="ft-page-size-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                    <option>50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 2 Cards Row */}
            <div className="ft-bottom-charts-row">
              {/* Bottom Card 1: Failed Transactions by Type */}
              <div className="ft-bottom-chart-card">
                <div className="ft-chart-card-header">
                  <div className="ft-chart-card-title-wrap">
                    <div className="ft-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="ft-chart-card-title">Failed Transactions by Type</h4>
                      <p className="ft-chart-card-subtitle">Distribution across transaction categories</p>
                    </div>
                  </div>
                  <span className="ft-chart-count-badge">{failedListState.length} Total</span>
                </div>

                <div className="ft-donut-layout">
                  <div className="ft-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {failedListState.length === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / failedListState.length) * circumference;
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
                                  className="ft-donut-slice"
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
                        fontSize="21"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        {failedListState.length}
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
                        FAILED
                      </text>
                    </svg>
                  </div>

                  <div className="ft-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="ft-breakdown-card-row">
                        <div className="ft-breakdown-row-top">
                          <div className="ft-breakdown-lbl">
                            <span className="ft-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="ft-breakdown-name">{item.label}</span>
                          </div>
                          <div className="ft-breakdown-stat-group">
                            <span className="ft-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="ft-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        <div className="ft-breakdown-track">
                          <div
                            className="ft-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="ft-donut-footer-insight">
                  <span className="ft-donut-insight-dot" />
                  {tradeSettlementPct === null ? (
                    <span>No failed transactions to analyse yet.</span>
                  ) : (
                    <span><strong>Trade & Settlement</strong> account for <strong>{tradeSettlementPct}%</strong> of all transaction failures.</span>
                  )}
                </div>
              </div>

              {/* Bottom Card 2: Failure Reasons */}
              <div className="ft-bottom-chart-card">
                <div className="ft-chart-card-header">
                  <div className="ft-chart-card-title-wrap">
                    <div className="ft-chart-card-icon-badge" style={{ background: '#fef2f2', color: '#ef4444' }}>
                      <AlertCircle size={14} />
                    </div>
                    <div>
                      <h4 className="ft-chart-card-title">Failure Reasons</h4>
                      <p className="ft-chart-card-subtitle">Root cause breakdown across {failedListState.length} failures</p>
                    </div>
                  </div>
                  <span className="ft-chart-count-badge">{failureReasons.length} {failureReasons.length === 1 ? 'Reason' : 'Reasons'}</span>
                </div>

                <div className="ft-reasons-list">
                  {failureReasons.map((item, idx) => (
                    <div key={idx} className="ft-reason-bar-item">
                      <span className="ft-reason-name" title={item.reason}>{item.reason}</span>
                      <div className="ft-bar-track-wrap">
                        <div
                          className="ft-bar-fill"
                          style={{ width: `${item.widthPct}%` }}
                        />
                      </div>
                      <span className="ft-reason-stat">
                        {item.count} ({item.pct})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: FAILED TRANSACTION DETAILS PANEL */}
          {isDetailsOpen && selectedItem && selectedItem.transactionId && (
            <div className="ft-details-panel">
              {/* Header */}
              <div className="ft-details-header">
                <h3>Failed Transaction Details</h3>
                <button
                  type="button"
                  className="ft-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Failed Transaction Details"
                >
                  <X size={16} strokeWidth={2.4} />
                </button>
              </div>

              {/* Profile summary */}
              <div className="ft-details-summary-card">
                <div className="ft-avatar-badge">
                  <div className="ft-avatar-large">FT</div>
                  <div>
                    <div className="ft-tx-id-title">{selectedItem.transactionId}</div>
                    <div className="ft-tx-type-subtitle">{selectedItem.type} Transaction</div>
                    <div className="ft-created-time-text">Created on {selectedItem.failedOn}</div>
                  </div>
                </div>
                <span className="ft-reason-pill" style={{ padding: '2px 8px', borderRadius: '4px' }}>Failed</span>
              </div>

              {/* Details tabs */}
              <div className="ft-details-tabs-bar">
                <button
                  className={`ft-details-tab-btn ${activeDetailsTab === 'details' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('details')}
                >
                  Details
                </button>
                <button
                  className={`ft-details-tab-btn ${activeDetailsTab === 'logs' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('logs')}
                >
                  Logs
                </button>
                <button
                  className={`ft-details-tab-btn ${activeDetailsTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('documents')}
                >
                  Documents
                </button>
                <button
                  className={`ft-details-tab-btn ${activeDetailsTab === 'related' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('related')}
                >
                  Related Transactions
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="ft-details-content-body">
                {/* Section 1: Transaction Information */}
                <div className="ft-section-title-wrap">
                  <Layers size={12} color="#2563eb" />
                  <span>Transaction Information</span>
                </div>

                <table className="ft-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Transaction ID</td>
                      <td className="value-td">{selectedItem.transactionId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Type</td>
                      <td className="value-td">{selectedItem.type}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{selectedItem.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor</td>
                      <td className="value-td">{selectedItem.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedItem.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">No. of Shares</td>
                      <td className="value-td">{selectedItem.shares}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">{selectedItem.pricePerShare}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedItem.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Date</td>
                      <td className="value-td">{selectedItem.orderDate !== '-' ? selectedItem.orderDate : selectedItem.failedOn}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Execution Date</td>
                      <td className="value-td">{selectedItem.executionDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        <span className="ft-reason-pill" style={{ padding: '2px 7px', fontSize: '10px' }}>Failed</span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 2: Failure Information */}
                <div className="ft-section-title-wrap red" style={{ marginTop: '10px' }}>
                  <AlertCircle size={12} color="#dc2626" />
                  <span>Failure Information</span>
                </div>

                <table className="ft-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Failure Reason</td>
                      <td className="value-td" style={{ color: '#dc2626', fontWeight: 600 }}>{selectedItem.failureReason}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Error Code</td>
                      <td className="value-td">{selectedItem.errorCode}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Error Message</td>
                      <td className="value-td" style={{ color: '#64748b', fontSize: '11px' }}>{selectedItem.errorMessage}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Failed On</td>
                      <td className="value-td">{selectedItem.failedAt}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 3: Retry Information */}
                <div className="ft-section-title-wrap" style={{ marginTop: '10px' }}>
                  <RefreshCw size={12} color="#2563eb" />
                  <span>Retry Information</span>
                </div>

                <table className="ft-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Retry Status</td>
                      <td className="value-td">
                        {renderRetryBadge(selectedItem.retryStatus)}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Auto Retry</td>
                      <td className="value-td">
                        {selectedItem.autoRetry === '-' ? (
                          '-'
                        ) : (
                          <span
                            style={{
                              color: selectedItem.autoRetry === 'Enabled' ? '#16a34a' : '#64748b',
                              backgroundColor: selectedItem.autoRetry === 'Enabled' ? '#f0fdf4' : '#f1f5f9',
                              padding: '2px 7px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: 600
                            }}
                          >
                            {selectedItem.autoRetry}
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Next Retry On</td>
                      <td className="value-td">{selectedItem.nextRetryOn}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Retry Count</td>
                      <td className="value-td">{selectedItem.retryCount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bottom Actions Footer */}
              <div className="ft-action-buttons-footer">
                <button className="ft-btn-retry">
                  <RotateCw size={12} />
                  <span>Retry Transaction</span>
                </button>
                <button className="ft-btn-cancel" onClick={handleCloseDetails}>
                  <Ban size={12} />
                  <span>Cancel</span>
                </button>
                <button className="ft-btn-more-dots">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FAILED TRANSACTIONS TREND CARD */}
        <div className="ft-bottom-full-trend-card">
          {/* 1. Header with Title, Legend, and Timeframe controls */}
          <div className="ft-trend-card-top-header">
            <div className="ft-trend-title-group">
              <div className="ft-trend-icon-circle">
                <TrendingUp size={16} color="#2563eb" />
              </div>
              <div className="ft-trend-title-text">
                <h3>Failed Transactions Trend Analysis</h3>
                <p>
                  Monthly trajectory of failed orders vs. automated resolutions
                  {nMonths > 0 && ` (${visibleMonths[0].label}${nMonths > 1 ? ` – ${visibleMonths[nMonths - 1].label}` : ''})`}
                </p>
              </div>
            </div>

            <div className="ft-trend-header-controls">
              {/* Interactive Legend Toggles */}
              <div className="ft-trend-legend-group">
                <button
                  type="button"
                  className={`ft-trend-legend-pill ${showFailedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowFailedLine(!showFailedLine)}
                  title="Toggle Failed Transactions line"
                >
                  <span className="ft-legend-dot red" />
                  <span>Failed Orders ({periodFailed})</span>
                </button>
                <button
                  type="button"
                  className={`ft-trend-legend-pill ${showResolvedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedLine(!showResolvedLine)}
                  title="Toggle Recovered / Retried line"
                >
                  <span className="ft-legend-dot green" />
                  <span>Auto-Recovered ({periodResolved})</span>
                </button>
              </div>

              {/* Timeframe Buttons */}
              <div className="ft-trend-timeframe-btns">
                <button
                  type="button"
                  className={trendTimeframe === '6m' ? 'active' : ''}
                  onClick={() => { setTrendTimeframe('6m'); setActiveHoverPoint(null); }}
                >
                  6 Months
                </button>
                <button
                  type="button"
                  className={trendTimeframe === 'ytd' ? 'active' : ''}
                  onClick={() => { setTrendTimeframe('ytd'); setActiveHoverPoint(null); }}
                >
                  YTD
                </button>
                <button
                  type="button"
                  className={trendTimeframe === '1y' ? 'active' : ''}
                  onClick={() => { setTrendTimeframe('1y'); setActiveHoverPoint(null); }}
                >
                  1 Year
                </button>
              </div>
            </div>
          </div>

          {/* 2. Top Summary KPI Row */}
          <div className="ft-trend-kpi-summary-row">
            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Total Period Failures</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val red">{periodFailed}</span>
                {monthChange !== null && (
                  <span className={`ft-trend-kpi-chip ${monthChange > 0 ? 'negative' : 'positive'}`}>
                    <ArrowUpRight size={10} /> {monthChange >= 0 ? '+' : ''}{monthChange.toFixed(1)}%
                  </span>
                )}
              </div>
              <span className="ft-trend-kpi-sub">Across {companyCount} {companyCount === 1 ? 'company' : 'companies'}</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Auto-Recovered</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val green">{periodResolved}</span>
                {recoveryRate !== null && <span className="ft-trend-kpi-chip positive">{recoveryRate}% Rate</span>}
              </div>
              <span className="ft-trend-kpi-sub">Resolved via retries</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Value at Risk</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val">{formatValue(periodValue)}</span>
                {periodSaved > 0 && <span className="ft-trend-kpi-chip blue">{formatValue(periodSaved)} saved</span>}
              </div>
              <span className="ft-trend-kpi-sub">{periodReasonCount} active failure {periodReasonCount === 1 ? 'reason' : 'reasons'}</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val purple">{avgResolution !== null ? `${avgResolution} hrs` : '-'}</span>
              </div>
              <span className="ft-trend-kpi-sub">{avgResolution !== null ? 'Average across resolved transactions' : 'No resolution data available'}</span>
            </div>
          </div>

          {/* 3. Interactive SVG Trend Chart */}
          <div className="ft-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            <svg viewBox="0 0 800 190" className="ft-trend-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="ftTrendGradFailed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
                  <stop offset="70%" stopColor="#ef4444" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                </linearGradient>

                <linearGradient id="ftTrendGradResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                  <stop offset="70%" stopColor="#10b981" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>

                <filter id="ftGlowFailed" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#ef4444" floodOpacity="0.28" />
                </filter>
                <filter id="ftGlowResolved" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#10b981" floodOpacity="0.22" />
                </filter>
              </defs>

              {/* Horizontal Grid lines (scaled from live data) */}
              {[4, 3, 2, 1, 0].map(step => {
                const y = 165 - (step / 4) * 140;
                return (
                  <g key={step}>
                    <line
                      x1="50" y1={y} x2="770" y2={y}
                      stroke={step === 0 ? '#e2e8f0' : '#f1f5f9'}
                      strokeWidth={step === 0 ? 1.2 : undefined}
                      strokeDasharray={step === 0 ? undefined : '3 3'}
                    />
                    <text x="42" y={y + 3} fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">
                      {Math.round((axisMax * step) / 4)}
                    </text>
                  </g>
                );
              })}

              {/* Average reference line */}
              {nMonths > 0 && (
                <>
                  <line
                    x1="50" y1={165 - (avgPerMonth / axisMax) * 140}
                    x2="770" y2={165 - (avgPerMonth / axisMax) * 140}
                    stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="1"
                  />
                  <text x="765" y={165 - (avgPerMonth / axisMax) * 140 - 4} fontSize="7" fill="#64748b" textAnchor="end" fontWeight="600">
                    Avg {avgPerMonth.toFixed(1)} / mo
                  </text>
                </>
              )}

              {/* Y-axis vertical title */}
              <text x="14" y="95" fontSize="7.5" fill="#64748b" fontWeight="600" transform="rotate(-90 14,95)" textAnchor="middle">
                Number of Transactions
              </text>

              {nMonths === 0 && (
                <text x="410" y="95" fontSize="10" fill="#94a3b8" textAnchor="middle" fontWeight="500">
                  No trend data available
                </text>
              )}

              {/* Active Hover Column Guideline */}
              {activeHoverPoint !== null && monthlyTrendData[activeHoverPoint] && (
                <line
                  x1={monthlyTrendData[activeHoverPoint].x}
                  y1="25"
                  x2={monthlyTrendData[activeHoverPoint].x}
                  y2="165"
                  stroke="#3b82f6"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.8"
                />
              )}

              {/* 1. Resolved Curve Area Fill & Stroke */}
              {showResolvedLine && nMonths >= 2 && (
                <>
                  <path
                    d={`${smoothPath(resolvedPts)} L ${resolvedPts[nMonths - 1].x} 165 L ${resolvedPts[0].x} 165 Z`}
                    fill="url(#ftTrendGradResolved)"
                  />
                  <path
                    d={smoothPath(resolvedPts)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.2"
                    filter="url(#ftGlowResolved)"
                  />
                </>
              )}

              {/* 2. Failed Curve Area Fill & Stroke */}
              {showFailedLine && nMonths >= 2 && (
                <>
                  <path
                    d={`${smoothPath(failedPts)} L ${failedPts[nMonths - 1].x} 165 L ${failedPts[0].x} 165 Z`}
                    fill="url(#ftTrendGradFailed)"
                  />
                  <path
                    d={smoothPath(failedPts)}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.8"
                    filter="url(#ftGlowFailed)"
                  />
                </>
              )}

              {/* Data Points and Value Badges */}
              {monthlyTrendData.map((d, idx) => {
                const isActive = activeHoverPoint === idx;
                return (
                  <g key={idx}>
                    {showResolvedLine && (
                      <g
                        className="ft-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
                        <circle cx={d.x} cy={d.yResolved} r="14" fill="transparent" />
                        <circle
                          cx={d.x}
                          cy={d.yResolved}
                          r={isActive ? 8 : 0}
                          fill="#10b981"
                          opacity={isActive ? 0.25 : 0}
                          className="ft-node-halo-resolved"
                        />
                        <circle
                          cx={d.x}
                          cy={d.yResolved}
                          r={isActive ? 5 : 3.5}
                          fill="#ffffff"
                          stroke="#10b981"
                          strokeWidth={isActive ? 3 : 2}
                          className="ft-node-circle-resolved"
                        />
                      </g>
                    )}

                    {showFailedLine && (
                      <g
                        className="ft-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
                        <circle cx={d.x} cy={d.yFailed} r="16" fill="transparent" />

                        <circle
                          cx={d.x}
                          cy={d.yFailed}
                          r={isActive ? 11 : 0}
                          fill="#ef4444"
                          opacity={isActive ? 0.25 : 0}
                          className="ft-node-halo"
                        />

                        <circle
                          cx={d.x}
                          cy={d.yFailed}
                          r={isActive ? 6 : 4.5}
                          fill="#ffffff"
                          stroke="#ef4444"
                          strokeWidth={isActive ? 3.5 : 2.5}
                          className="ft-node-circle"
                        />

                        <g transform={`translate(${d.x}, ${d.yFailed - 13})`}>
                          <rect
                            x="-11"
                            y="-9"
                            width="22"
                            height="13"
                            rx="3.5"
                            fill={isActive ? "#dc2626" : "#ffffff"}
                            stroke={isActive ? "#dc2626" : "#fca5a5"}
                            strokeWidth="1"
                          />
                          <text
                            x="0"
                            y="0.5"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="8"
                            fontWeight="800"
                            fill={isActive ? "#ffffff" : "#dc2626"}
                          >
                            {d.failed}
                          </text>
                        </g>
                      </g>
                    )}

                    <text
                      x={d.x}
                      y="180"
                      fontSize="8"
                      fontWeight={isActive ? "800" : "600"}
                      fill={isActive ? "#1d4ed8" : "#64748b"}
                      textAnchor="middle"
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                      }}
                    >
                      {d.month}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Interactive Floating HTML Tooltip */}
            {activeHoverPoint !== null && monthlyTrendData[activeHoverPoint] && (
              <div
                className="ft-chart-interactive-tooltip"
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${(monthlyTrendData[activeHoverPoint].x / 800) * 100}%`,
                  top: `${Math.max(5, (monthlyTrendData[activeHoverPoint].yFailed / 190) * 100 - 30)}%`,
                  transform: activeHoverPoint >= 4 ? 'translate(-102%, -8px)' : 'translate(12px, -8px)'
                }}
              >
                <div className="ft-tooltip-header">
                  <div className="ft-tooltip-title-wrap">
                    <span className="ft-tooltip-month">{monthlyTrendData[activeHoverPoint].month}</span>
                    <span className="ft-tooltip-badge">{monthlyTrendData[activeHoverPoint].rate} Resolved</span>
                  </div>
                  <button
                    type="button"
                    className="ft-tooltip-close-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveHoverPoint(null);
                    }}
                    title="Close box"
                    aria-label="Close box"
                  >
                    <X size={12} strokeWidth={2.4} />
                  </button>
                </div>
                <div className="ft-tooltip-body">
                  <div className="ft-tooltip-row">
                    <span className="ft-tooltip-dot red" />
                    <span className="ft-tooltip-label">Failed Transactions:</span>
                    <span className="ft-tooltip-val red">{monthlyTrendData[activeHoverPoint].failed}</span>
                  </div>
                  <div className="ft-tooltip-row">
                    <span className="ft-tooltip-dot green" />
                    <span className="ft-tooltip-label">Auto-Recovered:</span>
                    <span className="ft-tooltip-val green">{monthlyTrendData[activeHoverPoint].resolved}</span>
                  </div>
                  <div className="ft-tooltip-row">
                    <span className="ft-tooltip-dot blue" />
                    <span className="ft-tooltip-label">Value at Risk:</span>
                    <span className="ft-tooltip-val">{monthlyTrendData[activeHoverPoint].value}</span>
                  </div>
                  <div className="ft-tooltip-divider" />
                  <div className="ft-tooltip-footer-note">
                    Primary Cause: <strong>{monthlyTrendData[activeHoverPoint].topReason}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Bottom Analytical Key Insights Strip (computed from live data) */}
          <div className="ft-trend-insights-footer">
            <div className="ft-trend-insight-item">
              <div className="ft-insight-icon-box amber">
                <AlertTriangle size={15} />
              </div>
              <div className="ft-insight-text">
                <span className="ft-insight-title">{peakMonth ? `${peakMonth.month} Failure Peak` : 'Failure Peak'}</span>
                <p>
                  {peakMonth
                    ? `${peakMonth.failed} failed transactions recorded in ${peakMonth.month}${peakMonth.topReason !== '-' ? `, mostly due to ${peakMonth.topReason}` : ''}.`
                    : 'Not enough data yet.'}
                </p>
              </div>
            </div>

            <div className="ft-trend-insight-item">
              <div className="ft-insight-icon-box green">
                <RotateCw size={15} />
              </div>
              <div className="ft-insight-text">
                <span className="ft-insight-title">{recoveryRate !== null ? `${recoveryRate}% Automated Recovery` : 'Automated Recovery'}</span>
                <p>
                  {periodFailed > 0
                    ? `${periodResolved} of ${periodFailed} failed transactions were resolved through retry cycles.`
                    : 'Not enough data yet.'}
                </p>
              </div>
            </div>

            <div className="ft-trend-insight-item">
              <div className="ft-insight-icon-box red">
                <AlertCircle size={15} />
              </div>
              <div className="ft-insight-text">
                <span className="ft-insight-title">Primary Rejection Drivers</span>
                <p>
                  {topReasonsInsight
                    ? topReasonsInsight.b
                      ? `${topReasonsInsight.a.reason} (${topReasonsInsight.a.pct}) & ${topReasonsInsight.b.reason} (${topReasonsInsight.b.pct}) represent ${topReasonsInsight.sum.toFixed(1)}% of total rejections.`
                      : `${topReasonsInsight.a.reason} (${topReasonsInsight.a.pct}) represents all rejections.`
                    : 'Not enough data yet.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FailedTransaction;