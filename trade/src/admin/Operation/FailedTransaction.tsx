import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Filter,
  MoreVertical,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  RotateCw,
  X,
  Layers,
  Landmark,
  ArrowLeftRight,
  CreditCard,
  FileText,
  Clock,
  AlertCircle,
  RefreshCw,
  Ban,
  ShieldAlert,
  ArrowRightLeft,
  ArrowUpRight,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/FailedTransaction.css';

interface FailedTxItem {
  id: number;
  transactionId: string;
  type: 'Trade' | 'Transfer' | 'Settlement' | 'Payment';
  company: string;
  investor: string;
  amount: string;
  failureReason: string;
  failedOn: string;
  retryStatus: 'Not Retried' | 'In Progress' | 'Retrying' | 'Failed';
}

const FailedTransaction: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'trades' | 'transfers' | 'settlements' | 'payments'>('all');
  const [selectedTxId, setSelectedTxId] = useState<string>('');
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'logs' | 'documents' | 'related'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showFailedLine, setShowFailedLine] = useState<boolean>(true);
  const [showResolvedLine, setShowResolvedLine] = useState<boolean>(true);

  // 6-Month Trend Data with calculated metrics
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedCompany, setSelectedCompany] = useState<string>('All Companies');
  const [detailTab, setDetailTab] = useState<'details' | 'logs' | 'documents' | 'related'>('details');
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
  const [filterType, setFilterType] = useState<string>('All Transaction Types');
  const [filterReason, setFilterReason] = useState<string>('All Failure Reasons');
  const [filterDate, setFilterDate] = useState<string>('');
  // Main failed transactions state
  const [failedListState, setFailedListState] = useState<FailedTxItem[]>([]);

  const monthlyTrendData = useMemo(() => {
    const now = new Date();
    const monthCount = trendTimeframe === '1y' ? 12 : trendTimeframe === 'ytd' ? now.getMonth() + 1 : 6;
    const buckets = Array.from({ length: monthCount }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - idx), 1);
      const x = monthCount === 1 ? 410 : Math.round(75 + (idx / (monthCount - 1)) * 670);
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        month: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        failed: 0,
        resolved: 0,
        totalVal: 0,
        reasons: {} as Record<string, number>,
        x,
      };
    });

    failedListState.forEach((f: any) => {
      const rawDate = f.dateTime || f.createdAt || f.date;
      const d = rawDate ? new Date(rawDate) : now;
      const key = !Number.isNaN(d.getTime())
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : buckets[5].key;
      const b = buckets.find((m) => m.key === key) || buckets[5];
      b.failed += 1;
      const st = String(f.status || '').toLowerCase();
      if (st.includes('resolv') || st.includes('recover') || st.includes('retried')) b.resolved += 1;
      const amt = parseFloat(String(f.amount || 0).replace(/[^0-9.]/g, '')) || 0;
      b.totalVal += amt;
      const r = f.reason || 'Other';
      b.reasons[r] = (b.reasons[r] || 0) + 1;
    });

    const maxCount = Math.max(5, ...buckets.map((b) => Math.max(b.failed, b.resolved)));
    return buckets.map((b) => {
      const topReason = Object.entries(b.reasons).sort((a, c) => c[1] - a[1])[0]?.[0] || '-';
      const rate = b.failed > 0 ? `${((b.resolved / b.failed) * 100).toFixed(1)}%` : '0.0%';
      const valStr = b.totalVal >= 10000000
        ? `₹ ${(b.totalVal / 10000000).toFixed(2)} Cr`
        : `₹ ${(b.totalVal / 100000).toFixed(1)} L`;
      return {
        month: b.month,
        failed: b.failed,
        resolved: b.resolved,
        value: valStr,
        rate,
        topReason,
        x: b.x,
        yFailed: Math.round(160 - (b.failed / maxCount) * 100),
        yResolved: Math.round(160 - (b.resolved / maxCount) * 100),
      };
    });
  }, [failedListState, trendTimeframe]);

  const normalizeFailType = (raw?: string): 'Trade' | 'Settlement' | 'Transfer' | 'Payment' => {
    const s = String(raw || '').toUpperCase();
    if (s.includes('SETTLE')) return 'Settlement';
    if (s.includes('TRANSFER')) return 'Transfer';
    if (s.includes('PAY') || s.includes('ESCROW')) return 'Payment';
    return 'Trade';
  };

  // Top 5 KPI Metrics dynamically derived from failedListState
  const kpiMetrics = useMemo(() => [
    {
      title: 'Total Failed Transactions',
      val: failedListState.length.toString(),
      trend: '+0%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <X size={18} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      title: 'Failed Trades',
      val: failedListState.filter(f => normalizeFailType(f.type) === 'Trade').length.toString(),
      trend: '+0%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'amber'
    },
    {
      title: 'Failed Transfers',
      val: failedListState.filter(f => normalizeFailType(f.type) === 'Transfer').length.toString(),
      trend: '+0%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <ArrowRightLeft size={18} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      title: 'Failed Settlements',
      val: failedListState.filter(f => normalizeFailType(f.type) === 'Settlement').length.toString(),
      trend: '+0%',
      isPositive: false,
      compare: 'vs last quarter',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      title: 'Failed Payments',
      val: failedListState.filter(f => normalizeFailType(f.type) === 'Payment').length.toString(),
      trend: '+0%',
      isPositive: false,
      compare: 'vs last quarter',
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
  }, [failedListState, trendTimeframe]);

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
        widthPct: Math.round(pctVal)
      };
    }).sort((a, b) => b.count - a.count);
  }, [failedListState, trendTimeframe]);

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
          const mapped = items.map((t: any, idx: number) => ({
            id: t.id || t.number || idx + 1,
            transactionId: t.transactionId || `FT-2026-${String(idx + 1).padStart(3, '0')}`,
            type: t.type || 'Trade',
            company: t.company || '',
            investor: t.investor || '',
            amount: typeof t.amount === 'number' ? t.amount.toLocaleString('en-IN') : (t.amount || '0'),
            failureReason: t.failureReason || 'Processing error',
            failedOn: t.failedOn || '',
            retryStatus: t.retryStatus || 'Not Retried'
          }));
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

  const renderRetryBadge = (status: FailedTxItem['retryStatus']) => {
    switch (status) {
      case 'Not Retried':
        return <span className="ft-retry-pill not-retried">Not Retried</span>;
      case 'In Progress':
        return <span className="ft-retry-pill in-progress">In Progress</span>;
      case 'Retrying':
        return <span className="ft-retry-pill retrying">Retrying</span>;
      case 'Failed':
        return <span className="ft-retry-pill failed">Failed</span>;
    }
  };

  const renderTypeColor = (type: FailedTxItem['type']) => {
    switch (type) {
      case 'Trade': return '#ef4444';
      case 'Transfer': return '#2563eb';
      case 'Settlement': return '#2563eb';
      case 'Payment': return '#2563eb';
    }
  };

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

          <div className="ft-title-controls" ref={companyMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="ft-company-picker-btn"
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
              <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', width: '250px', zIndex: 50, overflow: 'hidden' }}>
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
                    const allCompanies = ['All Companies', ...Array.from(new Set(failedListState.map((s) => s.company).filter(Boolean)))];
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
                        style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: selectedCompany === c ? 600 : 500, color: selectedCompany === c ? '#2563eb' : '#334155', backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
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

              <div className="ft-metric-bottom-trend negative">
                <TrendingUp size={11} strokeWidth={2.5} />
                <span>{kpi.trend}</span>
                <span className="comp-txt">{kpi.compare}</span>
              </div>
            </div>
          ))}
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
                    <div className="ft-created-time-text">Created on {selectedItem.failedOn}, 11:20 AM</div>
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
                {activeDetailsTab === 'details' && (
                  <>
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
                      <td className="value-td">Equity - A</td>
                    </tr>
                    <tr>
                      <td className="label-td">No. of Shares</td>
                      <td className="value-td">10,000</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">150</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedItem.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Date</td>
                      <td className="value-td">{selectedItem.failedOn}, 11:20 AM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Execution Date</td>
                      <td className="value-td">-</td>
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
                      <td className="value-td">ERR_001</td>
                    </tr>
                    <tr>
                      <td className="label-td">Error Message</td>
                      <td className="value-td" style={{ color: '#64748b', fontSize: '11px' }}>Available balance is less than required amount.</td>
                    </tr>
                    <tr>
                      <td className="label-td">Failed On</td>
                      <td className="value-td">{selectedItem.failedOn}, 11:22 AM</td>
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
                        <span style={{ color: '#16a34a', backgroundColor: '#f0fdf4', padding: '2px 7px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>Enabled</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Next Retry On</td>
                      <td className="value-td">{selectedItem.failedOn}, 01:22 PM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Retry Count</td>
                      <td className="value-td">0 / 3</td>
                    </tr>
                  </tbody>
                </table>
                  </>
                )}

                {activeDetailsTab === 'logs' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <Clock size={12} color="#2563eb" />
                      <span>Failure Logs</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#991b1b' }}>{selectedItem.transactionId} — {selectedItem.failureReason}</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Failed On: {selectedItem.failedOn}</div>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'documents' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <FileText size={12} color="#2563eb" />
                      <span>Supporting Documents</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No documents attached for {selectedItem.transactionId}
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'related' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <Layers size={12} color="#2563eb" />
                      <span>Related Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedItem.company} ({selectedItem.type})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Investor: {selectedItem.investor} • Amount: {selectedItem.amount}</div>
                    </div>
                  </div>
                )}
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

        {/* ENHANCED FAILED TRANSACTIONS TREND CARD */}
        <div className="ft-bottom-full-trend-card">
          {/* 1. Header with Title, Legend, and Timeframe controls */}
            {/* Bottom 3 Cards Row */}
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
                  {/* Left: Donut Visual with bold center metrics */}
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

                  {/* Right: Modern Structured Category Breakdown Rows */}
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
                        {/* Visual Progress Bar beneath row */}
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
                  <span>
                    <strong>Trade & Settlement</strong> account for{' '}
                    <strong>
                      {failedListState.length > 0
                        ? `${((failedListState.filter(f => {
                            const t = normalizeFailType(f.type);
                            return t === 'Trade' || t === 'Settlement';
                          }).length / failedListState.length) * 100).toFixed(1)}%`
                        : '0.0%'}
                    </strong>{' '}
                    of all transaction failures.
                  </span>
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
                      <p className="ft-chart-card-subtitle">Root cause breakdown across 28 failures</p>
                    </div>
                  </div>
                  <span className="ft-chart-count-badge">7 Reasons</span>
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
          <div className="ft-trend-card-top-header">
            <div className="ft-trend-title-group">
              <div className="ft-trend-icon-circle">
                <TrendingUp size={16} color="#2563eb" />
              </div>
              <div className="ft-trend-title-text">
                <h3>Failed Transactions Trend Analysis</h3>
                <p>Monthly trajectory of failed orders vs. automated resolutions (Apr 2026 – Sep 2026)</p>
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
                  <span>Failed Orders (57)</span>
                </button>
                <button
                  type="button"
                  className={`ft-trend-legend-pill ${showResolvedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedLine(!showResolvedLine)}
                  title="Toggle Recovered / Retried line"
                >
                  <span className="ft-legend-dot green" />
                  <span>Auto-Recovered (46)</span>
                </button>
              </div>

              {/* Timeframe Buttons */}
              <div className="ft-trend-timeframe-btns">
                <button
                  type="button"
                  className={trendTimeframe === '6m' ? 'active' : ''}
                  onClick={() => setTrendTimeframe('6m')}
                >
                  6 Months
                </button>
                <button
                  type="button"
                  className={trendTimeframe === 'ytd' ? 'active' : ''}
                  onClick={() => setTrendTimeframe('ytd')}
                >
                  YTD
                </button>
                <button
                  type="button"
                  className={trendTimeframe === '1y' ? 'active' : ''}
                  onClick={() => setTrendTimeframe('1y')}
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
                <span className="ft-trend-kpi-val red">{failedListState.length}</span>
                <span className="ft-trend-kpi-chip negative">0%</span>
              </div>
              <span className="ft-trend-kpi-sub">Across {new Set(failedListState.map((f: any) => f.company).filter(Boolean)).size} subsidiaries</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Auto-Recovered</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val green">{failedListState.filter((f: any) => String(f.status || '').toLowerCase().includes('resolv') || String(f.status || '').toLowerCase().includes('recover')).length}</span>
                <span className="ft-trend-kpi-chip positive">
                  {failedListState.length > 0
                    ? `${((failedListState.filter((f: any) => String(f.status || '').toLowerCase().includes('resolv') || String(f.status || '').toLowerCase().includes('recover')).length / failedListState.length) * 100).toFixed(1)}% Rate`
                    : '0.0% Rate'}
                </span>
              </div>
              <span className="ft-trend-kpi-sub">Resolved via escrow retries</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Value at Risk</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val">
                  ₹ {(failedListState.reduce((sum: number, f: any) => sum + (parseFloat(String(f.amount || 0).replace(/[^0-9.]/g, '')) || 0), 0) / 10000000).toFixed(2)} Cr
                </span>
                <span className="ft-trend-kpi-chip blue">Live API</span>
              </div>
              <span className="ft-trend-kpi-sub">{new Set(failedListState.map((f: any) => f.reason).filter(Boolean)).size} active failure reasons</span>
            </div>

            <div className="ft-trend-kpi-box">
              <div className="ft-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="ft-trend-kpi-val-row">
                <span className="ft-trend-kpi-val purple">0 hrs</span>
                <span className="ft-trend-kpi-chip positive">0%</span>
              </div>
              <span className="ft-trend-kpi-sub">Based on resolved failures</span>
            </div>
          </div>

          {/* 3. Interactive SVG Trend Chart */}
          <div className="ft-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            <svg viewBox="0 0 800 190" className="ft-trend-svg" preserveAspectRatio="none">
              <defs>
                {/* Gradient for Failed area */}
                <linearGradient id="ftTrendGradFailed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
                  <stop offset="70%" stopColor="#ef4444" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                </linearGradient>

                {/* Gradient for Resolved area */}
                <linearGradient id="ftTrendGradResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                  <stop offset="70%" stopColor="#10b981" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>

                {/* Shadow filters for lines */}
                <filter id="ftGlowFailed" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#ef4444" floodOpacity="0.28" />
                </filter>
                <filter id="ftGlowResolved" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#10b981" floodOpacity="0.22" />
                </filter>
              </defs>

              {/* Horizontal Grid lines */}
              <line x1="50" y1="25" x2="770" y2="25" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="28" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">20</text>

              <line x1="50" y1="60" x2="770" y2="60" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="63" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">15</text>

              <line x1="50" y1="95" x2="770" y2="95" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="98" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">10</text>

              <line x1="50" y1="130" x2="770" y2="130" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="133" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">5</text>

              {/* Baseline */}
              <line x1="50" y1="165" x2="770" y2="165" stroke="#e2e8f0" strokeWidth="1.2" />
              <text x="42" y="168" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">0</text>

              {/* Average reference line */}
              <line x1="50" y1="98.5" x2="770" y2="98.5" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="1" />
              <text x="765" y="94" fontSize="7" fill="#64748b" textAnchor="end" fontWeight="600">Avg 9.5 / mo</text>

              {/* Y-axis vertical title */}
              <text x="14" y="95" fontSize="7.5" fill="#64748b" fontWeight="600" transform="rotate(-90 14,95)" textAnchor="middle">
                Number of Transactions
              </text>

              {/* Active Hover Column Guideline */}
              {activeHoverPoint !== null && (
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
              {showResolvedLine && (
                <>
                  <path
                    d="M 75 144 C 142 144, 143 130, 210 130 C 277 130, 278 102, 345 102 C 412 102, 413 109, 480 109 C 547 109, 548 95, 615 95 C 680 95, 680 88, 745 88 L 745 165 L 75 165 Z"
                    fill="url(#ftTrendGradResolved)"
                  />
                  <path
                    d="M 75 144 C 142 144, 143 130, 210 130 C 277 130, 278 102, 345 102 C 412 102, 413 109, 480 109 C 547 109, 548 95, 615 95 C 680 95, 680 88, 745 88"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.2"
                    filter="url(#ftGlowResolved)"
                  />
                </>
              )}

              {/* 2. Failed Curve Area Fill & Stroke */}
              {showFailedLine && (
                <>
                  <path
                    d="M 75 137 C 142 137, 143 116, 210 116 C 277 116, 278 88, 345 88 C 412 88, 413 102, 480 102 C 547 102, 548 81, 615 81 C 680 81, 680 67, 745 67 L 745 165 L 75 165 Z"
                    fill="url(#ftTrendGradFailed)"
                  />
                  <path
                    d="M 75 137 C 142 137, 143 116, 210 116 C 277 116, 278 88, 345 88 C 412 88, 413 102, 480 102 C 547 102, 548 81, 615 81 C 680 81, 680 67, 745 67"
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
                    {/* Resolved point circle node (clickable) */}
                    {showResolvedLine && (
                      <g
                        className="ft-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
                        {/* Generous circular hit area centered on circle */}
                        <circle
                          cx={d.x}
                          cy={d.yResolved}
                          r="14"
                          fill="transparent"
                        />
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

                    {/* Failed point circle node & badge (clickable) */}
                    {showFailedLine && (
                      <g
                        className="ft-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
                        {/* Generous circular hit area centered right on circle */}
                        <circle
                          cx={d.x}
                          cy={d.yFailed}
                          r="16"
                          fill="transparent"
                        />

                        {/* Active / hover pulse halo */}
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

                        {/* Value Badge above node */}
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

                    {/* X-axis Month Label (also clickable) */}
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
            {activeHoverPoint !== null && (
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

          {/* 4. Bottom Analytical Key Insights Strip */}
          <div className="ft-trend-insights-footer">
            <div className="ft-trend-insight-item">
              <div className="ft-insight-icon-box amber">
                <AlertTriangle size={15} />
              </div>
              <div className="ft-insight-text">
                <span className="ft-insight-title">Peak Failure Period</span>
                <p>
                  {(() => {
                    const peak = [...monthlyTrendData].sort((a, b) => b.failed - a.failed)[0];
                    return peak && peak.failed > 0
                      ? `${peak.failed} failed transactions recorded in ${peak.month}.`
                      : 'No failed transactions recorded in this period.';
                  })()}
                </p>
              </div>
            </div>

            <div className="ft-trend-insight-item">
              <div className="ft-insight-icon-box green">
                <RotateCw size={15} />
              </div>
              <div className="ft-insight-text">
                <span className="ft-insight-title">
                  {(() => {
                    const resCount = failedListState.filter((f: any) => String(f.status || '').toLowerCase().includes('resolv') || String(f.status || '').toLowerCase().includes('recover')).length;
                    const pct = failedListState.length > 0 ? ((resCount / failedListState.length) * 100).toFixed(1) : '0.0';
                    return `${pct}% Automated Recovery`;
                  })()}
                </span>
                <p>
                  {(() => {
                    const resCount = failedListState.filter((f: any) => String(f.status || '').toLowerCase().includes('resolv') || String(f.status || '').toLowerCase().includes('recover')).length;
                    return `${resCount} of ${failedListState.length} failed transactions resolved.`;
                  })()}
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
                  {(() => {
                    const counts: Record<string, number> = {};
                    failedListState.forEach((f: any) => {
                      const r = f.reason || 'Other';
                      counts[r] = (counts[r] || 0) + 1;
                    });
                    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2);
                    if (top.length === 0) return 'No rejection drivers recorded.';
                    return top.map(([r, c]) => `${r} (${failedListState.length > 0 ? ((c / failedListState.length) * 100).toFixed(1) : '0.0'}%)`).join(' & ');
                  })()}
                </p>
              </div>
            </div>
          </div>
        </div>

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
            <div className="ft-filter-toolbar" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div className="ft-search-input-box" style={{ flex: '1 1 220px' }}>
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Search by transaction ID, company, investor, reason..."
                />
              </div>

              <select className="ft-filter-dropdown-btn" value={filterCompany} onChange={(e) => { setFilterCompany(e.target.value); setCurrentPage(1); }}>
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(failedListState.map((s) => s.company).filter(Boolean))).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select className="ft-filter-dropdown-btn" value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}>
                <option value="All Transaction Types">All Transaction Types</option>
                {Array.from(new Set(failedListState.map((s) => s.type).filter(Boolean))).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select className="ft-filter-dropdown-btn" value={filterReason} onChange={(e) => { setFilterReason(e.target.value); setCurrentPage(1); }}>
                <option value="All Failure Reasons">All Failure Reasons</option>
                {Array.from(new Set(failedListState.map((s) => s.failureReason).filter(Boolean))).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>

              <input
                type="date"
                className="ft-filter-dropdown-btn"
                value={filterDate}
                onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
                title="Filter by Transaction Date"
              />
            </div>

            {/* Main Data Table */}
            <div className="ft-table-card">
              <div className="ft-table-responsive-wrapper">
                <table className="ft-exact-table">
                  <thead>
                    <tr>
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
                      failedListState.filter(item => {
                        if (selectedCompany !== 'All Companies' && item.company !== selectedCompany) return false;
                        if (filterCompany !== 'All Companies' && item.company !== filterCompany) return false;
                        if (filterType !== 'All Transaction Types' && item.type !== filterType) return false;
                        if (filterReason !== 'All Failure Reasons' && item.failureReason !== filterReason) return false;
                        if (activeTab !== 'all') {
                          const tp = (item.type || '').toLowerCase();
                          if (activeTab === 'trades' && !tp.includes('trade')) return false;
                          if (activeTab === 'transfers' && !tp.includes('transfer')) return false;
                          if (activeTab === 'settlements' && !tp.includes('settlement')) return false;
                          if (activeTab === 'payments' && !tp.includes('payment') && !tp.includes('escrow')) return false;
                        }
                        if (searchQuery.trim()) {
                          const q = searchQuery.toLowerCase();
                          if (![item.transactionId, item.company, item.investor, item.failureReason, item.type].some(v => (v || '').toLowerCase().includes(q))) return false;
                        }
                        return true;
                      }).slice((currentPage - 1) * pageSize, currentPage * pageSize).map(item => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTxId === item.transactionId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.transactionId)}
                        >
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
              {(() => {
                const totalItems = failedListState.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="ft-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} failed transactions</span>
                    <div className="ft-page-controls">
                      <button className="ft-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))}><ChevronLeft size={11} /></button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`ft-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="ft-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}><ChevronRight size={11} /></button>
                      <select className="ft-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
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
                    <div className="ft-created-time-text">Created on {selectedItem.failedOn}, 11:20 AM</div>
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
                {activeDetailsTab === 'details' && (
                  <>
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
                      <td className="value-td">Equity - A</td>
                    </tr>
                    <tr>
                      <td className="label-td">No. of Shares</td>
                      <td className="value-td">10,000</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">150</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedItem.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Order Date</td>
                      <td className="value-td">{selectedItem.failedOn}, 11:20 AM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Execution Date</td>
                      <td className="value-td">-</td>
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
                      <td className="value-td">ERR_001</td>
                    </tr>
                    <tr>
                      <td className="label-td">Error Message</td>
                      <td className="value-td" style={{ color: '#64748b', fontSize: '11px' }}>Available balance is less than required amount.</td>
                    </tr>
                    <tr>
                      <td className="label-td">Failed On</td>
                      <td className="value-td">{selectedItem.failedOn}, 11:22 AM</td>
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
                        <span style={{ color: '#16a34a', backgroundColor: '#f0fdf4', padding: '2px 7px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>Enabled</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Next Retry On</td>
                      <td className="value-td">{selectedItem.failedOn}, 01:22 PM</td>
                    </tr>
                    <tr>
                      <td className="label-td">Retry Count</td>
                      <td className="value-td">0 / 3</td>
                    </tr>
                  </tbody>
                </table>
                  </>
                )}

                {activeDetailsTab === 'logs' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <Clock size={12} color="#2563eb" />
                      <span>Failure Logs</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#991b1b' }}>{selectedItem.transactionId} — {selectedItem.failureReason}</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Failed On: {selectedItem.failedOn}</div>
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'documents' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <FileText size={12} color="#2563eb" />
                      <span>Supporting Documents</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No documents attached for {selectedItem.transactionId}
                    </div>
                  </div>
                )}

                {activeDetailsTab === 'related' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ft-section-title-wrap">
                      <Layers size={12} color="#2563eb" />
                      <span>Related Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedItem.company} ({selectedItem.type})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Investor: {selectedItem.investor} • Amount: {selectedItem.amount}</div>
                    </div>
                  </div>
                )}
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

      </main>
    </div>
  );
};

// Helper icon component
const BarChart2Icon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"></line>
    <line x1="12" y1="20" x2="12" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="14"></line>
  </svg>
);

export default FailedTransaction;
