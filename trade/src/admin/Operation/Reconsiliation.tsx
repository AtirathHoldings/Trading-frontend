import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  Search,
  ChevronDown,
  Calendar,
  Plus,
  MoreVertical,
  X,
  FileText,
  BarChart2,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  AlertCircle,
  Check,
  PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/Reconsiliation.css';

interface ReconciliationRecord {
  id: number | string;
  recordId: string;
  recordType: 'Trade' | 'Settlement' | 'Transfer' | 'Payment' | '';
  referenceId: string;
  company: string;
  expectedAmount: string;
  actualAmount: string;
  variance: number;
  status: 'Matched' | 'Unmatched' | 'Under Review' | 'Exceptions' | '';
  reconciledOn: string;
  reason?: string;
  dataSources: string;
  startedOn: string;
  reconciledBy: string;
}

// ---------- helpers ----------
const toNum = (v: any): number => {
  if (typeof v === 'number') return v;
  const n = parseFloat(String(v ?? '').replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? 0 : n;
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

const compactRupees = (v: number): string => {
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(1)}L`;
  if (v >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`;
  return `₹${v.toLocaleString('en-IN')}`;
};

const statusCls = (s: string) =>
  s === 'Matched' ? 'matched' : s === 'Unmatched' ? 'unmatched' : s === 'Under Review' ? 'under-review' : 'exceptions';

const Reconsiliation: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'unmatched' | 'under_review' | 'exceptions'>('all');
  const [detailTab, setDetailTab] = useState<'details' | 'differences' | 'logs' | 'notes'>('details');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [recordTypeFilter, setRecordTypeFilter] = useState<string>('All');
  const [showRecordTypeMenu, setShowRecordTypeMenu] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showStatusMenu, setShowStatusMenu] = useState<boolean>(false);

  // Main Records Dataset
  const [recordsListState, setRecordsListState] = useState<ReconciliationRecord[]>([]);

  // Company options derived from live data
  const companies = ['All Companies', ...Array.from(new Set(recordsListState.map(r => r.company).filter(Boolean)))];

  // Top 5 KPI Cards dynamically derived from recordsListState
  const kpiData = useMemo(() => [
    {
      label: 'Total Records',
      value: recordsListState.length.toString(),
      icon: <CheckCircle2 size={16} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      label: 'Matched',
      value: recordsListState.filter(r => r.status === 'Matched').length.toString(),
      icon: <AlertTriangle size={16} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      label: 'Unmatched',
      value: recordsListState.filter(r => r.status === 'Unmatched').length.toString(),
      icon: <Clock size={16} strokeWidth={2.4} />,
      colorClass: 'amber'
    },
    {
      label: 'Under Review',
      value: recordsListState.filter(r => r.status === 'Under Review').length.toString(),
      icon: <RefreshCw size={16} strokeWidth={2.4} />,
      colorClass: 'purple'
    },
    {
      label: 'Exceptions',
      value: recordsListState.filter(r => r.status !== 'Matched').length.toString(),
      icon: <AlertCircle size={16} strokeWidth={2.4} />,
      colorClass: 'rose'
    }
  ], [recordsListState]);

  // Top Reconciliation Exceptions data dynamically derived
  const topExceptionsData = useMemo(() => {
    return recordsListState
      .filter(r => r.status !== 'Matched')
      .map(r => ({
        id: r.id,
        recordId: r.recordId,
        type: r.recordType,
        referenceId: r.referenceId,
        variance: typeof r.variance === 'number' ? r.variance : toNum(r.variance),
        reason: r.reason || '-',
        status: r.status
      }));
  }, [recordsListState]);

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getReconciliation(statusFilter).then((data: any) => {
      const items = Array.isArray(data?.records) ? data.records : (Array.isArray(data) ? data : []);
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((r: any, idx: number) => {
            const id = r.id ?? r.number ?? idx + 1;
            return {
              id,
              recordId: r.recordId || String(id),
              recordType: r.recordType || '',
              referenceId: r.referenceId || '-',
              company: r.company || '',
              expectedAmount: typeof r.expectedAmount === 'number' ? r.expectedAmount.toLocaleString('en-IN') : (r.expectedAmount || '-'),
              actualAmount: typeof r.actualAmount === 'number' ? r.actualAmount.toLocaleString('en-IN') : (r.actualAmount || '-'),
              variance: toNum(r.variance),
              status: r.status || '',
              reconciledOn: r.reconciledOn || '-',
              reason: r.reason || '',
              dataSources: r.dataSources || '-',
              startedOn: r.startedOn || '',
              reconciledBy: r.reconciledBy || r.createdBy || '-'
            } as ReconciliationRecord;
          });
          setRecordsListState(mapped);
        } else {
          setRecordsListState([]);
        }
      }
    }).catch(() => {
      if (isMounted) {
        setRecordsListState([]);
      }
    });
    return () => { isMounted = false; };
  }, [statusFilter, selectedCompany]);

  // records based on active tab and search
  const filteredRecords = recordsListState.filter((rec) => {
    if (activeTab === 'matched' && rec.status !== 'Matched') return false;
    if (activeTab === 'unmatched' && rec.status !== 'Unmatched') return false;
    if (activeTab === 'under_review' && rec.status !== 'Under Review') return false;
    if (activeTab === 'exceptions' && rec.status !== 'Exceptions') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        (rec.recordId || '').toLowerCase().includes(q) ||
        (rec.referenceId || '').toLowerCase().includes(q) ||
        (rec.company || '').toLowerCase().includes(q) ||
        (rec.recordType || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    if (recordTypeFilter !== 'All' && rec.recordType !== recordTypeFilter) {
      return false;
    }

    if (statusFilter !== 'All' && rec.status !== statusFilter) {
      return false;
    }

    return true;
  });

  const selectedRecord = selectedRecordId
    ? (recordsListState.find((r) => r.recordId === selectedRecordId) || null)
    : null;

  const handleRowClick = (rec: ReconciliationRecord) => {
    setSelectedRecordId(rec.recordId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedRecordId('');
  };

  // Donut chart status breakdown
  const totalRecs = recordsListState.length;
  const matchedRecs = recordsListState.filter(r => r.status === 'Matched').length;
  const unmatchedRecs = recordsListState.filter(r => r.status === 'Unmatched').length;
  const reviewRecs = recordsListState.filter(r => r.status === 'Under Review').length;
  const exceptionRecs = recordsListState.filter(r => r.status === 'Exceptions').length;

  const donutBreakdown = useMemo(() => [
    { label: 'Matched', count: matchedRecs, pct: totalRecs ? `${((matchedRecs / totalRecs) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Unmatched', count: unmatchedRecs, pct: totalRecs ? `${((unmatchedRecs / totalRecs) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' },
    { label: 'Under Review', count: reviewRecs, pct: totalRecs ? `${((reviewRecs / totalRecs) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Exceptions', count: exceptionRecs, pct: totalRecs ? `${((exceptionRecs / totalRecs) * 100).toFixed(1)}%` : '0%', color: '#a855f7', bg: '#f3e8ff' }
  ], [totalRecs, matchedRecs, unmatchedRecs, reviewRecs, exceptionRecs]);

  // Monthly reconciliation trend computed from live data (by reconciledOn month)
  const monthly = useMemo(() => {
    const map = new Map<string, { key: string; label: string; ts: number; matched: number; unmatched: number; exceptions: number }>();
    recordsListState.forEach(r => {
      const d = new Date(r.reconciledOn);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          matched: 0, unmatched: 0, exceptions: 0
        });
      }
      const m = map.get(key)!;
      if (r.status === 'Matched') m.matched += 1;
      else if (r.status === 'Unmatched') m.unmatched += 1;
      else if (r.status === 'Exceptions') m.exceptions += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.ts - b.ts).slice(-6);
  }, [recordsListState]);

  const trendAxisMax = niceMax(monthly.reduce((mx, m) => Math.max(mx, m.matched, m.unmatched, m.exceptions), 0));
  const trendX = (i: number) => 45 + i * 58;
  const trendY = (v: number) => 92 - (v / trendAxisMax) * 72;
  const matchedPts = monthly.map((m, i) => ({ x: trendX(i), y: trendY(m.matched) }));
  const unmatchedPts = monthly.map((m, i) => ({ x: trendX(i), y: trendY(m.unmatched) }));
  const exceptionPts = monthly.map((m, i) => ({ x: trendX(i), y: trendY(m.exceptions) }));

  // Variance by record type computed from live data
  const varianceByType = useMemo(() => {
    const types = ['Trade', 'Transfer', 'Settlement', 'Payment'] as const;
    return types.map(t => {
      const recs = recordsListState.filter(r => r.recordType === t);
      const positive = recs.filter(r => r.variance > 0).reduce((s, r) => s + r.variance, 0);
      const negative = recs.filter(r => r.variance < 0).reduce((s, r) => s + Math.abs(r.variance), 0);
      return { type: t, positive, negative };
    });
  }, [recordsListState]);

  const totalPositive = varianceByType.reduce((s, v) => s + v.positive, 0);
  const totalNegative = varianceByType.reduce((s, v) => s + v.negative, 0);
  const totalDiscrepancy = totalPositive + totalNegative;
  const varAxisMax = niceMax(varianceByType.reduce((mx, v) => Math.max(mx, v.positive, v.negative), 0));
  const varH = (v: number) => (v / varAxisMax) * 80;

  return (
    <div className="reconciliation-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN INNER DASHBOARD */}
      <main className="rc-inner-dashboard">
        {/* Header Row */}
        <div className="rc-main-header-row">
          <div className="rc-main-title">
            <h1>Reconciliation</h1>
            <p>Reconcile trades, transfers, settlements and payments across systems.</p>
          </div>

          <div className="rc-header-controls">
            {/* Company Dropdown */}
            <div style={{ position: 'relative' }}>
              <div
                className="rc-select-box"
                onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={12} color="#64748b" />
              </div>
              {showCompanyMenu && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '4px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    zIndex: 60,
                    minWidth: '180px',
                    padding: '4px 0'
                  }}
                >
                  {companies.map((c) => (
                    <div
                      key={c}
                      style={{
                        padding: '6px 12px',
                        fontSize: '11.5px',
                        cursor: 'pointer',
                        color: selectedCompany === c ? '#2563eb' : '#334155',
                        fontWeight: selectedCompany === c ? 700 : 500,
                        backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent'
                      }}
                      onClick={() => {
                        setSelectedCompany(c);
                        setShowCompanyMenu(false);
                      }}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date Range Selector */}
            <div className="rc-select-box">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange || 'Select Date Range'}</span>
              <ChevronDown size={12} color="#64748b" />
            </div>

            {/* Run Reconciliation Button */}
            <button className="rc-run-btn">
              <Plus size={13} strokeWidth={2.5} />
              <span>Run Reconciliation</span>
            </button>
          </div>
        </div>

        {/* 3. TOP 5 KPI STRIP */}
        <div className="rc-kpi-strip">
          {kpiData.map((kpi, idx) => (
            <div className="rc-metric-card" key={idx}>
              <div className="rc-metric-top-row">
                <div className={`rc-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="rc-metric-text-group">
                  <span className="rc-metric-lbl">{kpi.label}</span>
                  <span className="rc-metric-val">{kpi.value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. TWO-PANEL SPLIT LAYOUT */}
        <div className="rc-split-layout">
          {/* LEFT CONTAINER */}
          <div className="rc-left-container">
            {/* Upper Two Charts Row */}
            <div className="rc-top-charts-row">
              {/* Left Chart: Reconciliation Trend */}
              <div className="rc-chart-card">
                <div className="rc-chart-card-header">
                  <div className="rc-chart-card-title-wrap">
                    <div className="rc-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <TrendingUp size={14} />
                    </div>
                    <div>
                      <h4 className="rc-chart-card-title">Reconciliation Trend</h4>
                      <p className="rc-chart-card-subtitle">Trajectory of matched vs. unmatched transaction volume</p>
                    </div>
                  </div>
                  <div className="rc-chart-header-controls">
                    <span className="rc-chart-count-badge">{monthly.length} {monthly.length === 1 ? 'Month' : 'Months'}</span>
                  </div>
                </div>

                <div className="rc-chart-legend-row" style={{ marginBottom: '8px' }}>
                  <div className="rc-legend-item">
                    <span className="rc-legend-dot green" />
                    <span>Matched</span>
                  </div>
                  <div className="rc-legend-item">
                    <span className="rc-legend-dot red" />
                    <span>Unmatched</span>
                  </div>
                  <div className="rc-legend-item">
                    <span className="rc-legend-dot amber" />
                    <span>Exceptions</span>
                  </div>
                </div>

                {/* SVG Trend Line Chart */}
                <div className="rc-trend-chart-box">
                  {monthly.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '115px', color: '#94a3b8' }}>
                      <Clock size={24} strokeWidth={1.5} style={{ marginBottom: '6px', color: '#cbd5e1' }} />
                      <span style={{ fontSize: '12px', fontWeight: 500 }}>No monthly trajectory data</span>
                      <span style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>Reconciliation trends will appear as records are processed</span>
                    </div>
                  ) : (
                    <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="rcGreenGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Y-axis ticks & lines (scaled from live data) */}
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
                              {Math.round((trendAxisMax * step) / 4).toLocaleString('en-IN')}
                            </text>
                          </g>
                        );
                      })}

                      {monthly.length >= 2 && (
                        <>
                          <path
                            d={`${smoothPath(matchedPts)} L ${matchedPts[matchedPts.length - 1].x} 92 L ${matchedPts[0].x} 92 Z`}
                            fill="url(#rcGreenGrad)"
                          />
                          <path d={smoothPath(matchedPts)} fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" />
                          <path d={smoothPath(unmatchedPts)} fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                          <path d={smoothPath(exceptionPts)} fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                        </>
                      )}

                      {monthly.map((m, i) => (
                        <g key={m.key}>
                          <circle cx={matchedPts[i].x} cy={matchedPts[i].y} r="3.2" fill="#ffffff" stroke="#10b981" strokeWidth="1.8" />
                          <circle cx={unmatchedPts[i].x} cy={unmatchedPts[i].y} r="3.2" fill="#ffffff" stroke="#ef4444" strokeWidth="1.8" />
                          <circle cx={exceptionPts[i].x} cy={exceptionPts[i].y} r="3.2" fill="#ffffff" stroke="#f59e0b" strokeWidth="1.8" />
                          <text x={trendX(i)} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">{m.label}</text>
                        </g>
                      ))}
                    </svg>
                  )}
                </div>

                {/* Micro Metric Stat Summary Strip */}
                <div className="rc-trend-stats-strip">
                  <div className="rc-trend-stat-chip">
                    <span className="chip-label">Matched Rate:</span>
                    <span className="chip-val highlight">{totalRecs > 0 ? `${((matchedRecs / totalRecs) * 100).toFixed(1)}%` : '0%'}</span>
                  </div>
                  <div className="rc-trend-stat-chip">
                    <span className="chip-label">Unmatched:</span>
                    <span className="chip-val">{unmatchedRecs} Recs</span>
                  </div>
                  <div className="rc-trend-stat-chip">
                    <span className="chip-label">Exceptions:</span>
                    <span className="chip-val">{exceptionRecs} Recs</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching right Donut Card */}
                <div className="rc-donut-footer-insight">
                  <span className="rc-donut-insight-dot" />
                  {recordsListState.length > 0 ? (
                    <span><strong>Reconciliation trend</strong> tracked across <strong>{recordsListState.length} records</strong>.</span>
                  ) : (
                    <span>No reconciliation history recorded.</span>
                  )}
                </div>
              </div>

              {/* Right Chart: Donut Chart */}
              <div className="rc-chart-card">
                <div className="rc-chart-card-header">
                  <div className="rc-chart-card-title-wrap">
                    <div className="rc-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="rc-chart-card-title">Reconciliation Status Distribution</h4>
                      <p className="rc-chart-card-subtitle">System ledger reconciliation breakdown</p>
                    </div>
                  </div>
                  <span className="rc-chart-count-badge">{recordsListState.length} Total</span>
                </div>

                <div className="rc-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="rc-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalRecs > 0 && (() => {
                          const circumference = 2 * Math.PI * 44;
                          let offset = 0;
                          return donutBreakdown.map((item: any, idx: number) => {
                            const pctVal = parseFloat(item.pct) || 0;
                            const dash = (pctVal / 100) * circumference;
                            const currentOffset = offset;
                            offset -= dash;
                            return (
                              <circle
                                key={idx}
                                cx="60" cy="60" r="44"
                                fill="none"
                                stroke={item.color}
                                strokeWidth={11}
                                strokeDasharray={`${dash} ${circumference}`}
                                strokeDashoffset={currentOffset}
                                className="rc-donut-slice"
                              />
                            );
                          });
                        })()}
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
                        {recordsListState.length}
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
                        RECORDS
                      </text>
                    </svg>
                  </div>

                  {/* Right: Category Breakdown Rows */}
                  <div className="rc-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="rc-breakdown-card-row">
                        <div className="rc-breakdown-row-top">
                          <div className="rc-breakdown-lbl">
                            <span className="rc-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="rc-breakdown-name">{item.label}</span>
                          </div>
                          <div className="rc-breakdown-stat-group">
                            <span className="rc-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="rc-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        <div className="rc-breakdown-track">
                          <div
                            className="rc-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="rc-donut-footer-insight">
                  <span className="rc-donut-insight-dot" />
                  {recordsListState.length > 0 ? (
                    <span><strong>Matched records</strong> calculated dynamically from {recordsListState.length} total transactions.</span>
                  ) : (
                    <span>No reconciliation distribution records.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Horizontal Tabs */}
            <div className="rc-tabs-bar">
              <button
                className={`rc-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <FileText size={13} />
                <span>All Records</span>
              </button>
              <button
                className={`rc-tab-btn ${activeTab === 'matched' ? 'active' : ''}`}
                onClick={() => setActiveTab('matched')}
              >
                <span className="rc-tab-dot" style={{ backgroundColor: '#10b981' }} />
                <span>Matched</span>
              </button>
              <button
                className={`rc-tab-btn ${activeTab === 'unmatched' ? 'active' : ''}`}
                onClick={() => setActiveTab('unmatched')}
              >
                <span className="rc-tab-dot" style={{ backgroundColor: '#ef4444' }} />
                <span>Unmatched</span>
              </button>
              <button
                className={`rc-tab-btn ${activeTab === 'under_review' ? 'active' : ''}`}
                onClick={() => setActiveTab('under_review')}
              >
                <span className="rc-tab-dot" style={{ backgroundColor: '#f59e0b' }} />
                <span>Under Review</span>
              </button>
              <button
                className={`rc-tab-btn ${activeTab === 'exceptions' ? 'active' : ''}`}
                onClick={() => setActiveTab('exceptions')}
              >
                <span className="rc-tab-dot" style={{ backgroundColor: '#8b5cf6' }} />
                <span>Exceptions</span>
              </button>
            </div>

            {/* Controls Toolbar */}
            <div className="rc-filter-toolbar">
              <div className="rc-search-input-box">
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search by record ID, trade ID, type, reference..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Companies */}
              <button
                className="rc-filter-dropdown-btn"
                onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={11} color="#64748b" />
              </button>

              {/* Record Types */}
              <div style={{ position: 'relative' }}>
                <button
                  className="rc-filter-dropdown-btn"
                  onClick={() => setShowRecordTypeMenu(!showRecordTypeMenu)}
                >
                  <span>{recordTypeFilter === 'All' ? 'All Record Types' : recordTypeFilter}</span>
                  <ChevronDown size={11} color="#64748b" />
                </button>
                {showRecordTypeMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      marginTop: '4px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 60,
                      minWidth: '140px',
                      padding: '4px 0'
                    }}
                  >
                    {['All', 'Trade', 'Settlement', 'Transfer', 'Payment'].map((t) => (
                      <div
                        key={t}
                        style={{
                          padding: '5px 10px',
                          fontSize: '11px',
                          cursor: 'pointer',
                          color: recordTypeFilter === t ? '#2563eb' : '#334155',
                          fontWeight: recordTypeFilter === t ? 700 : 500,
                          backgroundColor: recordTypeFilter === t ? '#eff6ff' : 'transparent'
                        }}
                        onClick={() => {
                          setRecordTypeFilter(t);
                          setShowRecordTypeMenu(false);
                        }}
                      >
                        {t === 'All' ? 'All Record Types' : t}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status */}
              <div style={{ position: 'relative' }}>
                <button
                  className="rc-filter-dropdown-btn"
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                >
                  <span>{statusFilter === 'All' ? 'All Status' : statusFilter}</span>
                  <ChevronDown size={11} color="#64748b" />
                </button>
                {showStatusMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      marginTop: '4px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 60,
                      minWidth: '130px',
                      padding: '4px 0'
                    }}
                  >
                    {['All', 'Matched', 'Unmatched', 'Under Review', 'Exceptions'].map((s) => (
                      <div
                        key={s}
                        style={{
                          padding: '5px 10px',
                          fontSize: '11px',
                          cursor: 'pointer',
                          color: statusFilter === s ? '#2563eb' : '#334155',
                          fontWeight: statusFilter === s ? 700 : 500,
                          backgroundColor: statusFilter === s ? '#eff6ff' : 'transparent'
                        }}
                        onClick={() => {
                          setStatusFilter(s);
                          setShowStatusMenu(false);
                        }}
                      >
                        {s === 'All' ? 'All Status' : s}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Date Range Dropdown */}
              <button className="rc-filter-dropdown-btn">
                <Calendar size={11} color="#64748b" />
                <span>Date Range</span>
                <ChevronDown size={11} color="#64748b" />
              </button>
            </div>

            {/* Main Data Table Card */}
            <div className="rc-table-card">
              <div className="rc-table-responsive-wrapper">
                <table className="rc-exact-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Record ID</th>
                      <th>Record Type</th>
                      <th>Reference ID</th>
                      <th>Company</th>
                      <th>Expected Amount (₹)</th>
                      <th>Actual Amount (₹)</th>
                      <th>Variance (₹)</th>
                      <th>Status</th>
                      <th>Reconciled On</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                          No reconciliation records found.
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((rec) => {
                        const isRowActive = selectedRecordId === rec.recordId && isDetailsOpen;

                        return (
                          <tr
                            key={rec.id}
                            className={isRowActive ? 'selected-row' : ''}
                            onClick={() => handleRowClick(rec)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td style={{ color: '#64748b' }}>{rec.id}</td>
                            <td
                              className="rc-code-col"
                              style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(rec);
                              }}
                            >
                              {rec.recordId}
                            </td>
                            <td>
                              <span
                                style={{
                                  color:
                                    rec.recordType === 'Trade'
                                      ? '#ea580c'
                                      : rec.recordType === 'Settlement'
                                        ? '#dc2626'
                                        : rec.recordType === 'Transfer'
                                          ? '#d97706'
                                          : '#2563eb',
                                  fontWeight: 600
                                }}
                              >
                                {rec.recordType}
                              </span>
                            </td>
                            <td className="rc-code-col">{rec.referenceId}</td>
                            <td style={{ fontWeight: 600 }}>{rec.company}</td>
                            <td style={{ fontWeight: 700 }}>{rec.expectedAmount}</td>
                            <td style={{ fontWeight: 700 }}>{rec.actualAmount}</td>
                            <td>
                              {rec.variance === 0 ? (
                                <span className="rc-variance-zero">0</span>
                              ) : (
                                <span className="rc-variance-neg">
                                  {rec.variance < 0 ? `-${Math.abs(rec.variance).toLocaleString('en-IN')}` : `+${rec.variance.toLocaleString('en-IN')}`}
                                </span>
                              )}
                            </td>
                            <td>
                              <span className={`rc-status-pill ${statusCls(rec.status)}`}>
                                {rec.status}
                              </span>
                            </td>
                            <td style={{ color: rec.reconciledOn === '-' ? '#94a3b8' : '#334155' }}>
                              {rec.reconciledOn}
                            </td>
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button className="rc-action-dots-btn" title="Options">
                                <MoreVertical size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              <div className="rc-pagination-bar">
                <div>Showing {filteredRecords.length > 0 ? 1 : 0} to {Math.min(filteredRecords.length, 10)} of {recordsListState.length} records</div>
                <div className="rc-page-controls">
                  <button className="rc-page-btn" disabled title="Previous page">
                    <ChevronLeft size={13} />
                  </button>
                  <button className="rc-page-btn active">1</button>
                  {filteredRecords.length > 10 && <button className="rc-page-btn">2</button>}
                  <button className="rc-page-btn" disabled={filteredRecords.length <= 10} title="Next page">
                    <ChevronRight size={13} />
                  </button>

                  <select className="rc-page-size-select" defaultValue="10">
                    <option value="10">10 / page</option>
                    <option value="25">25 / page</option>
                    <option value="50">50 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: RECONCILIATION DETAILS */}
          {isDetailsOpen && selectedRecord && selectedRecord.recordId && (
            <div className="rc-details-panel">
              {/* Header with Title and Close X */}
              <div className="rc-details-header">
                <h3>Reconciliation Details</h3>
                <button
                  className="rc-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* RC Profile Summary Card */}
              <div className="rc-details-summary-card">
                <div className="rc-avatar-badge">
                  <div className="rc-avatar-large">RC</div>
                  <div>
                    <div className="rc-tx-id-title">{selectedRecord.recordId}</div>
                    <div className="rc-tx-type-subtitle">{selectedRecord.recordType} Reconciliation • {selectedRecord.company}</div>
                    <div className="rc-created-time-text">Reconciled on {selectedRecord.reconciledOn}</div>
                  </div>
                </div>
                <span className={`rc-status-pill ${statusCls(selectedRecord.status)}`}>
                  {selectedRecord.status}
                </span>
              </div>

              {/* Details Tabs */}
              <div className="rc-details-tabs-bar">
                <button
                  className={`rc-detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                  onClick={() => setDetailTab('details')}
                >
                  Details
                </button>
                <button
                  className={`rc-detail-tab ${detailTab === 'differences' ? 'active' : ''}`}
                  onClick={() => setDetailTab('differences')}
                >
                  Differences
                </button>
                <button
                  className={`rc-detail-tab ${detailTab === 'logs' ? 'active' : ''}`}
                  onClick={() => setDetailTab('logs')}
                >
                  Audit Logs
                </button>
                <button
                  className={`rc-detail-tab ${detailTab === 'notes' ? 'active' : ''}`}
                  onClick={() => setDetailTab('notes')}
                >
                  Notes
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="rc-details-content-body">
                {/* 1. Reconciliation Information Section */}
                <div className="rc-section-title">
                  <Lock size={13} color="#2563eb" />
                  <span>Reconciliation Information</span>
                </div>

                <table className="rc-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Reconciliation ID</td>
                      <td className="value-td">{selectedRecord.recordId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Record Type</td>
                      <td className="value-td">{selectedRecord.recordType}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Reference ID</td>
                      <td className="value-td">{selectedRecord.referenceId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{selectedRecord.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Amount</td>
                      <td className="value-td">₹ {selectedRecord.expectedAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Actual Amount</td>
                      <td className="value-td">₹ {selectedRecord.actualAmount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Variance</td>
                      <td className="value-td">
                        {selectedRecord.variance === 0 ? (
                          <span style={{ color: '#10b981', fontWeight: 600 }}>0 (Matched)</span>
                        ) : (
                          <span style={{ color: '#ef4444', fontWeight: 600 }}>
                            {selectedRecord.variance < 0 ? `-₹ ${Math.abs(selectedRecord.variance).toLocaleString('en-IN')}` : `+₹ ${selectedRecord.variance.toLocaleString('en-IN')}`}
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Data Sources</td>
                      <td className="value-td">{selectedRecord.dataSources}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        <span className={`rc-status-pill ${statusCls(selectedRecord.status)}`} style={{ padding: '2px 7px', fontSize: '10px' }}>
                          {selectedRecord.status}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Record Statistics Section */}
                <div className="rc-section-title">
                  <BarChart2 size={13} color="#2563eb" />
                  <span>Record Statistics</span>
                </div>

                <table className="rc-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Total Records</td>
                      <td className="value-td">{recordsListState.length}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Matched Records</td>
                      <td className="value-td">{matchedRecs}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Unmatched Records</td>
                      <td className="value-td">{unmatchedRecs}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Under Review</td>
                      <td className="value-td">{reviewRecs}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Exceptions</td>
                      <td className="value-td">{exceptionRecs}</td>
                    </tr>
                  </tbody>
                </table>

                {/* 3. Execution & Audit Information */}
                <div className="rc-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Execution & Notes</span>
                </div>

                <table className="rc-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Started On</td>
                      <td className="value-td">{selectedRecord.startedOn || selectedRecord.reconciledOn}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Completed On</td>
                      <td className="value-td">{selectedRecord.status === 'Matched' ? selectedRecord.reconciledOn : '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedRecord.reconciledBy}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '11px', color: '#64748b' }}>
                        {selectedRecord.reason || '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons Footer */}
              <div className="rc-action-buttons-footer">
                <button className="rc-btn-primary">
                  <Check size={12} />
                  <span>Approve</span>
                </button>
                <button className="rc-btn-secondary">
                  <Search size={12} />
                  <span>Differences</span>
                </button>
                <button className="rc-btn-more-dropdown" title="More options">
                  <span>More</span>
                  <ChevronDown size={11} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. BOTTOM 2 CARDS ROW */}
        <div className="rc-bottom-cards-row">
          {/* Card 1: Variance by Record Type */}
          <div className="rc-bottom-card">
            <div className="rc-bottom-card-header">
              <div className="rc-bottom-card-title-wrap">
                <div className="rc-card-icon-badge">
                  <BarChart2 size={13} color="#ffffff" />
                </div>
                <div>
                  <span className="rc-bottom-card-title">Variance by Record Type</span>
                  <p className="rc-bottom-card-subtitle">Distribution of positive vs. negative discrepancy amounts</p>
                </div>
              </div>

              <div className="rc-variance-legend-top">
                <div className="rc-legend-item">
                  <span className="rc-legend-dot red" />
                  <span>Positive</span>
                </div>
                <div className="rc-legend-item">
                  <span className="rc-legend-dot green" />
                  <span>Negative</span>
                </div>
              </div>
            </div>

            <div className="rc-variance-bar-box">
              <svg viewBox="0 0 420 126" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="varRedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f87171" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                  <linearGradient id="varGreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                  <linearGradient id="trackGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.4" />
                  </linearGradient>
                </defs>

                {/* Horizontal gridlines (scaled from live data) */}
                {[4, 3, 2, 1, 0].map(step => {
                  const y = 98 - (step / 4) * 80;
                  return (
                    <g key={step}>
                      <line
                        x1="56" y1={y} x2="405" y2={y}
                        stroke={step === 0 ? '#e2e8f0' : '#f1f5f9'}
                        strokeWidth={step === 0 ? 1 : undefined}
                        strokeDasharray={step === 0 ? undefined : '3 3'}
                      />
                      <text x="50" y={y + 3} fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">
                        {Math.round((varAxisMax * step) / 4).toLocaleString('en-IN')}
                      </text>
                    </g>
                  );
                })}

                {/* Rotated Y-axis label */}
                <text
                  x="16"
                  y="58"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#2563eb"
                  transform="rotate(-90 16,58)"
                  textAnchor="middle"
                >
                  Variance (₹)
                </text>

                {/* Grouped bars per record type */}
                {varianceByType.map((v, i) => {
                  const gx = 86 + i * 90;
                  const posH = varH(v.positive);
                  const negH = varH(v.negative);
                  return (
                    <g key={v.type}>
                      <rect x={gx} y="18" width="38" height="80" rx="4" fill="url(#trackGrad)" />
                      {v.positive > 0 && (
                        <>
                          <rect x={gx + 3} y={98 - posH} width="14" height={posH} fill="url(#varRedGrad)" rx="3" />
                          <text x={gx + 10} y={98 - posH - 4} fill="#dc2626" fontSize="7.5" fontWeight="700" textAnchor="middle">{compactRupees(v.positive)}</text>
                        </>
                      )}
                      {v.negative > 0 && (
                        <>
                          <rect x={gx + 20} y={98 - negH} width="14" height={negH} fill="url(#varGreenGrad)" rx="3" />
                          <text x={gx + 27} y={98 - negH - 4} fill="#059669" fontSize="7.5" fontWeight="700" textAnchor="middle">{compactRupees(v.negative)}</text>
                        </>
                      )}
                      <text x={gx + 19} y="113" fill="#1e293b" fontSize="8.5" fontWeight="700" textAnchor="middle">{v.type}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Micro Metric Stat Strip */}
            <div className="rc-variance-stats-strip">
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Total Discrepancy:</span>
                <span className="chip-val">₹{totalDiscrepancy.toLocaleString('en-IN')}</span>
              </div>
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Positive:</span>
                <span className="chip-val red">
                  ₹{totalPositive.toLocaleString('en-IN')}
                  {totalDiscrepancy > 0 && ` (${((totalPositive / totalDiscrepancy) * 100).toFixed(1)}%)`}
                </span>
              </div>
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Negative:</span>
                <span className="chip-val green">
                  ₹{totalNegative.toLocaleString('en-IN')}
                  {totalDiscrepancy > 0 && ` (${((totalNegative / totalDiscrepancy) * 100).toFixed(1)}%)`}
                </span>
              </div>
            </div>

            {/* Anchored Footer Insight Pill */}
            <div className="rc-donut-footer-insight" style={{ marginTop: 'auto' }}>
              <span className="rc-donut-insight-dot" />
              {recordsListState.length > 0 ? (
                <span>Reconciliation analysis tracks <strong>{recordsListState.length} records</strong> across active ledgers.</span>
              ) : (
                <span>No reconciliation exceptions recorded.</span>
              )}
            </div>
          </div>

          {/* Card 2: Top Reconciliation Exceptions */}
          <div className="rc-bottom-card">
            <div className="rc-bottom-card-header">
              <div className="rc-bottom-card-title-wrap">
                <div className="rc-card-icon-badge">
                  <FileText size={13} color="#ffffff" />
                </div>
                <span className="rc-bottom-card-title">Top Reconciliation Exceptions</span>
              </div>
            </div>

            <div className="rc-exceptions-table-wrap">
              <table className="rc-exceptions-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Record ID</th>
                    <th>Type</th>
                    <th>Reference ID</th>
                    <th>Variance (₹)</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {topExceptionsData.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No reconciliation exceptions found.
                      </td>
                    </tr>
                  ) : (
                    topExceptionsData.map((exc) => (
                      <tr key={exc.id}>
                        <td className="col-hash">{exc.id}</td>
                        <td className="col-id">{exc.recordId}</td>
                        <td className="col-type">{exc.type}</td>
                        <td className="col-ref">{exc.referenceId}</td>
                        <td className="col-variance">
                          {exc.variance === 0 ? '0' : exc.variance < 0 ? `-${Math.abs(exc.variance).toLocaleString('en-IN')}` : `+${exc.variance.toLocaleString('en-IN')}`}
                        </td>
                        <td className="col-reason">{exc.reason}</td>
                        <td>
                          <span className={`rc-status-pill ${statusCls(exc.status)}`}>
                            {exc.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reconsiliation;
