import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  TrendingDown,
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
  id: number;
  recordId: string;
  recordType: 'Trade' | 'Settlement' | 'Transfer' | 'Payment';
  referenceId: string;
  company: string;
  expectedAmount: string;
  actualAmount: string;
  variance: number;
  status: 'Matched' | 'Unmatched' | 'Under Review' | 'Exceptions';
  reconciledOn: string;
  reconciledBy?: string;
  reason?: string;
}

interface TopExceptionItem {
  id: number;
  recordId: string;
  type: 'Trade' | 'Settlement' | 'Transfer' | 'Payment';
  referenceId: string;
  variance: number;
  reason: string;
  status: 'Under Review' | 'Unmatched' | 'Exceptions';
}

const Reconsiliation: React.FC = () => {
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
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'unmatched' | 'under_review' | 'exceptions'>('all');
  const [detailTab, setDetailTab] = useState<'details' | 'differences' | 'logs' | 'notes'>('details');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [recordTypeFilter, setRecordTypeFilter] = useState<string>('All');
  const [showRecordTypeMenu, setShowRecordTypeMenu] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showStatusMenu, setShowStatusMenu] = useState<boolean>(false);

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund',
    'Global Agri Fund',
    'Atirath Technologies'
  ];


  // Main Records Dataset
  const [recordsListState, setRecordsListState] = useState<ReconciliationRecord[]>([]);
  const [showRunModal, setShowRunModal] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [runForm, setRunForm] = useState({
    recordType: 'Settlement',
    referenceId: '',
    company: '',
    expectedAmount: '',
    actualAmount: '',
    status: 'Matched',
    reconciledOn: new Date().toISOString().split('T')[0]
  });

  // Top 5 KPI Cards dynamically derived from recordsListState
  const kpiData = useMemo(() => [
    {
      label: 'Total Records',
      value: recordsListState.length.toString(),
      change: '+0%',
      compareText: 'vs last quarter',
      icon: <CheckCircle2 size={16} strokeWidth={2.4} />,
      colorClass: 'green',
      isPositive: true
    },
    {
      label: 'Matched',
      value: recordsListState.filter(r => r.status === 'Matched').length.toString(),
      change: '+0%',
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={16} strokeWidth={2.4} />,
      colorClass: 'red',
      isPositive: true
    },
    {
      label: 'Unmatched',
      value: recordsListState.filter(r => r.status === 'Unmatched').length.toString(),
      change: '+0%',
      compareText: 'vs last quarter',
      icon: <Clock size={16} strokeWidth={2.4} />,
      colorClass: 'amber',
      isPositive: false
    },
    {
      label: 'Under Review',
      value: recordsListState.filter(r => r.status === 'Under Review').length.toString(),
      change: '+0%',
      compareText: 'vs last quarter',
      icon: <RefreshCw size={16} strokeWidth={2.4} />,
      colorClass: 'purple',
      isPositive: false
    },
    {
      label: 'Exceptions',
      value: recordsListState.filter(r => r.status !== 'Matched').length.toString(),
      change: '+0%',
      compareText: 'vs last quarter',
      icon: <AlertCircle size={16} strokeWidth={2.4} />,
      colorClass: 'rose',
      isPositive: false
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
        variance: typeof r.variance === 'number' ? r.variance : (parseFloat(String(r.variance || '0').replace(/[^0-9.-]/g, '')) || 0),
        reason: r.reason || 'Variance flagged',
        status: r.status
      }));
  }, [recordsListState]);

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getReconciliation(statusFilter).then((data: any) => {
      const items = Array.isArray(data?.records) ? data.records : (Array.isArray(data) ? data : []);
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((r: any, idx: number) => ({
            id: r.id || r.number || idx + 1,
            recordId: r.recordId || `RC-2026-${String(idx + 1).padStart(3, '0')}`,
            recordType: r.recordType || 'Trade',
            referenceId: r.referenceId || '-',
            company: r.company || '',
            expectedAmount: typeof r.expectedAmount === 'number' ? r.expectedAmount.toLocaleString('en-IN') : (r.expectedAmount || '0'),
            actualAmount: typeof r.actualAmount === 'number' ? r.actualAmount.toLocaleString('en-IN') : (r.actualAmount || '0'),
            variance: typeof r.variance === 'number' ? r.variance : (parseFloat(String(r.variance || '0').replace(/[^0-9.-]/g, '')) || 0),
            status: r.status || 'Matched',
            reconciledOn: r.reconciledOn || 'Today',
            reason: r.reason || 'Normal'
          }));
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

  // Donut chart status breakdown matching 1st image design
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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="rc-select-box"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={12} color="#64748b" />
              </div>
              {showCompanyMenu && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    right: 0,
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    zIndex: 60,
                    width: '250px',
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
                          style={{
                            padding: '7px 10px',
                            fontSize: '12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            color: selectedCompany === c ? '#2563eb' : '#334155',
                            fontWeight: selectedCompany === c ? 600 : 500,
                            backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent'
                          }}
                          onClick={() => {
                            setSelectedCompany(c);
                            setCurrentPage(1);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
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

            {/* Run Reconciliation Button */}
            <button className="rc-run-btn" onClick={() => { setFormErrors({}); setShowRunModal(true); }}>
              <RefreshCw size={13} strokeWidth={2.5} />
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
              <div className={`rc-metric-bottom-trend ${kpi.isPositive ? 'positive' : 'negative'}`}>
                {kpi.isPositive ? <TrendingUp size={11} strokeWidth={2.5} /> : <TrendingDown size={11} strokeWidth={2.5} />}
                <span>{kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. TWO-PANEL SPLIT LAYOUT (Matching Escrow Monitoring structure) */}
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
                    <span className="rc-chart-count-badge">6 Months</span>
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
                  {recordsListState.length === 0 ? (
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

                      {/* Y-axis ticks & lines */}
                      <line x1="28" y1="20" x2="350" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                      <text x="24" y="23" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">2,000</text>

                      <line x1="28" y1="38" x2="350" y2="38" stroke="#f1f5f9" strokeDasharray="3 3" />
                      <text x="24" y="41" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">1,500</text>

                      <line x1="28" y1="56" x2="350" y2="56" stroke="#f1f5f9" strokeDasharray="3 3" />
                      <text x="24" y="59" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">1,000</text>

                      <line x1="28" y1="74" x2="350" y2="74" stroke="#f1f5f9" strokeDasharray="3 3" />
                      <text x="24" y="77" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">500</text>

                      <line x1="28" y1="92" x2="350" y2="92" stroke="#e2e8f0" strokeWidth="1" />
                      <text x="24" y="94.5" fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">0</text>

                      {/* X-axis Month Labels */}
                      <text x="45" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Apr 2026</text>
                      <text x="103" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">May 2026</text>
                      <text x="161" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jun 2026</text>
                      <text x="219" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Jul 2026</text>
                      <text x="277" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Aug 2026</text>
                      <text x="335" y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">Sep 2026</text>
                    </svg>
                  )}
                </div>

                {/* Micro Metric Stat Summary Strip to utilize vertical gap */}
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

              {/* Right Chart: Donut Chart matching 1st image design */}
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
                        {totalRecs > 0 && donutBreakdown.map((item: any, idx: number) => {
                          const pctVal = parseFloat(item.pct) || 0;
                          const circumference = 2 * Math.PI * 44;
                          const dash = (pctVal / 100) * circumference;
                          return (
                            <circle
                              key={idx}
                              cx="60" cy="60" r="44"
                              fill="none"
                              stroke={item.color}
                              strokeWidth={11}
                              strokeDasharray={`${dash} ${circumference}`}
                              strokeDashoffset={0}
                              className="rc-donut-slice"
                            />
                          );
                        })}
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

                  {/* Right: Modern Structured Category Breakdown Rows */}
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
                        {/* Visual Progress Bar beneath row */}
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

            {/* Horizontal Tabs matching Escrow Monitoring */}
        <div className="rc-bottom-cards-row">
          {/* Card 1: Variance by Record Type */}
          <div className="rc-bottom-card" style={{ minHeight: '320px' }}>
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

                {/* Horizontal gridlines */}
                <line x1="56" y1="18" x2="405" y2="18" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="50" y="21" fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">1,00,000</text>

                <line x1="56" y1="38" x2="405" y2="38" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="50" y="41" fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">75,000</text>

                <line x1="56" y1="58" x2="405" y2="58" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="50" y="61" fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">50,000</text>

                <line x1="56" y1="78" x2="405" y2="78" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="50" y="81" fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">25,000</text>

                <line x1="56" y1="98" x2="405" y2="98" stroke="#e2e8f0" strokeWidth="1" />
                <text x="50" y="100.5" fill="#94a3b8" fontSize="7.5" fontWeight="500" textAnchor="end">0</text>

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

                {(() => {
                  const types: Array<'Trade' | 'Transfer' | 'Settlement' | 'Payment'> = ['Trade', 'Transfer', 'Settlement', 'Payment'];
                  const trackXs = [86, 176, 266, 356];
                  const stats = types.map((tp) => {
                    let pos = 0;
                    let neg = 0;
                    recordsListState.forEach((r) => {
                      if (r.recordType === tp) {
                        if (r.variance > 0) pos += r.variance;
                        else if (r.variance < 0) neg += Math.abs(r.variance);
                      }
                    });
                    return { tp, pos, neg };
                  });
                  const maxVal = Math.max(100000, ...stats.map((s) => Math.max(s.pos, s.neg)));
                  const fmtK = (v: number) => (v >= 1000 ? `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}K` : `₹${v}`);

                  return stats.map((s, idx) => {
                    const tx = trackXs[idx];
                    const hPos = s.pos > 0 ? Math.max(4, (s.pos / maxVal) * 80) : 0;
                    const hNeg = s.neg > 0 ? Math.max(4, (s.neg / maxVal) * 80) : 0;
                    const yPos = 98 - hPos;
                    const yNeg = 98 - hNeg;
                    return (
                      <React.Fragment key={s.tp}>
                        <rect x={tx} y="18" width="38" height="80" rx="4" fill="url(#trackGrad)" />
                        {hPos > 0 && (
                          <>
                            <rect x={tx + 3} y={yPos} width="14" height={hPos} fill="url(#varRedGrad)" rx="3" />
                            <text x={tx + 10} y={Math.max(12, yPos - 4)} fill="#dc2626" fontSize="7.5" fontWeight="700" textAnchor="middle">
                              {fmtK(s.pos)}
                            </text>
                          </>
                        )}
                        {hNeg > 0 && (
                          <>
                            <rect x={tx + 20} y={yNeg} width="14" height={hNeg} fill="url(#varGreenGrad)" rx="3" />
                            <text x={tx + 27} y={Math.max(12, yNeg - 4)} fill="#059669" fontSize="7.5" fontWeight="700" textAnchor="middle">
                              {fmtK(s.neg)}
                            </text>
                          </>
                        )}
                        <text x={tx + 19} y="113" fill="#1e293b" fontSize="8.5" fontWeight="700" textAnchor="middle">
                          {s.tp}
                        </text>
                      </React.Fragment>
                    );
                  });
                })()}
              </svg>
            </div>

            {/* Micro Metric Stat Strip to utilize vertical gap */}
            <div className="rc-variance-stats-strip">
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Total Discrepancy:</span>
                <span className="chip-val">₹2,58,500</span>
              </div>
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Positive:</span>
                <span className="chip-val red">₹1,54,000 (59.6%)</span>
              </div>
              <div className="rc-variance-stat-chip">
                <span className="chip-label">Negative:</span>
                <span className="chip-val green">₹1,04,500 (40.4%)</span>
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
                        <td className="col-id">{exc.recordId}</td>
                        <td className="col-type">{exc.type}</td>
                        <td className="col-ref">{exc.referenceId}</td>
                        <td className="col-variance">
                          {typeof exc.variance === 'number'
                            ? (exc.variance === 0 ? '0' : exc.variance < 0 ? `-${Math.abs(exc.variance).toLocaleString('en-IN')}` : `+${exc.variance.toLocaleString('en-IN')}`)
                            : (exc.variance || '0')}
                        </td>
                        <td className="col-reason">{exc.reason}</td>
                        <td>
                          <span
                            className={`rc-status-pill ${exc.status === 'Under Review'
                              ? 'under-review'
                              : exc.status === 'Unmatched'
                                ? 'unmatched'
                                : 'exceptions'
                              }`}
                          >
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

        <div className="rc-split-layout">
          {/* LEFT CONTAINER (Contains Upper Charts, Tabs, Table, and Bottom Cards) */}
          <div className="rc-left-container">
            {/* Upper Two Charts Row: 1.15fr : 1fr */}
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
              <select
                className="rc-filter-dropdown-btn"
                value={selectedCompany}
                onChange={(e) => { setSelectedCompany(e.target.value); setCurrentPage(1); }}
              >
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(recordsListState.map((r) => r.company).filter(Boolean))).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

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

            {/* Main Data Table Card matching Escrow Monitoring .em-table-card */}
            <div className="rc-table-card">
              <div className="rc-table-responsive-wrapper">
                <table className="rc-exact-table">
                  <thead>
                    <tr>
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
                      filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((rec) => {
                        const isRowActive = selectedRecordId === rec.recordId && isDetailsOpen;

                        return (
                          <tr
                            key={rec.id}
                            className={isRowActive ? 'selected-row' : ''}
                            onClick={() => handleRowClick(rec)}
                            style={{ cursor: 'pointer' }}
                          >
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
                              <span
                                className={`rc-status-pill ${rec.status === 'Matched'
                                  ? 'matched'
                                  : rec.status === 'Unmatched'
                                    ? 'unmatched'
                                    : rec.status === 'Under Review'
                                      ? 'under-review'
                                      : 'exceptions'
                                  }`}
                              >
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
              {(() => {
                const totalItems = filteredRecords.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="rc-pagination-bar">
                    <div>Showing {startIdx} to {endIdx} of {totalItems} records</div>
                    <div className="rc-page-controls">
                      <button className="rc-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))} title="Previous page">
                        <ChevronLeft size={13} />
                      </button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`rc-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="rc-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))} title="Next page">
                        <ChevronRight size={13} />
                      </button>
                      <select className="rc-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                        <option value={10}>10 / page</option>
                        <option value={25}>25 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* RIGHT PANEL: RECONCILIATION DETAILS (Matching Escrow Monitoring .em-details-panel) */}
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
                    <div className="rc-created-time-text">Reconciled on {selectedRecord.reconciledOn !== '-' ? selectedRecord.reconciledOn : '29 Sep 2026, 10:20 AM'}</div>
                  </div>
                </div>
                <span className={`rc-status-pill ${selectedRecord.status === 'Matched'
                  ? 'matched'
                  : selectedRecord.status === 'Unmatched'
                    ? 'unmatched'
                    : selectedRecord.status === 'Under Review'
                      ? 'under-review'
                      : 'exceptions'
                  }`}>
                  {selectedRecord.status}
                </span>
              </div>

              {/* Details Tabs matching Escrow Monitoring */}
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
                      <td className="value-td">Trading, Escrow & Banks</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        <span className={`rc-status-pill ${selectedRecord.status === 'Matched'
                          ? 'matched'
                          : selectedRecord.status === 'Unmatched'
                            ? 'unmatched'
                            : selectedRecord.status === 'Under Review'
                              ? 'under-review'
                              : 'exceptions'
                          }`} style={{ padding: '2px 7px', fontSize: '10px' }}>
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
                      <td className="value-td">{recordsListState.filter((r: any) => r.status === 'Matched').length}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Unmatched Records</td>
                      <td className="value-td">{recordsListState.filter((r: any) => r.status === 'Unmatched').length}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Under Review</td>
                      <td className="value-td">{recordsListState.filter((r: any) => r.status === 'Under Review').length}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Exceptions</td>
                      <td className="value-td">{recordsListState.filter((r: any) => r.status === 'Exceptions').length}</td>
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
                      <td className="value-td">{selectedRecord.reconciledOn !== '-' ? selectedRecord.reconciledOn : '29 Sep 2026, 10:20 AM'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Completed On</td>
                      <td className="value-td">{selectedRecord.status === 'Matched' ? selectedRecord.reconciledOn : '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedRecord?.reconciledBy || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '11px', color: '#64748b' }}>
                        {selectedRecord.reason || (selectedRecord.variance !== 0 ? 'Settlement amount variance' : 'Reconciliation verified')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons Footer matching Escrow Monitoring footer */}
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

        {/* 5. BOTTOM 2 CARDS ROW: FULL WIDTH ACROSS THE ENTIRE DASHBOARD (Replaces gap, matches Image 2) */}

        {/* Run Reconciliation Modal */}
        {showRunModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <RefreshCw size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Run Reconciliation</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Match expected vs. actual ledger amounts</p>
                  </div>
                </div>
                <button onClick={() => setShowRunModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  const errs: Record<string, string> = {};
                  if (!runForm.referenceId.trim()) errs.referenceId = 'Reference ID is required';
                  if (!runForm.company.trim()) errs.company = 'Company is required';
                  if (runForm.expectedAmount === '' || Number(runForm.expectedAmount) < 0) errs.expectedAmount = 'Valid expected amount is required';
                  if (runForm.actualAmount === '' || Number(runForm.actualAmount) < 0) errs.actualAmount = 'Valid actual amount is required';
                  if (!runForm.reconciledOn) errs.reconciledOn = 'Reconciled date is required';
                  if (Object.keys(errs).length > 0) {
                    setFormErrors(errs);
                    return;
                  }
                  const exp = Number(runForm.expectedAmount) || 0;
                  const act = Number(runForm.actualAmount) || 0;
                  const variance = act - exp;
                  const newRec: any = {
                    id: Date.now(),
                    recordId: `REC-${Date.now().toString().slice(-4)}`,
                    recordType: runForm.recordType,
                    referenceId: runForm.referenceId.trim(),
                    company: runForm.company.trim(),
                    expectedAmount: exp.toLocaleString('en-IN', { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
                    actualAmount: act.toLocaleString('en-IN', { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
                    variance: variance === 0 ? '0' : variance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                    status: runForm.status,
                    reconciledOn: runForm.reconciledOn,
                  };
                  try {
                    await (adminOperationsApi as any).createReconciliation?.(newRec);
                  } catch (err) {
                    console.warn('Reconciliation API error:', err);
                  }
                  setRecordsListState((prev) => [newRec, ...prev]);
                  setShowRunModal(false);
                  setFormErrors({});
                  setRunForm({
                    recordType: 'Settlement',
                    referenceId: '',
                    company: '',
                    expectedAmount: '',
                    actualAmount: '',
                    status: 'Matched',
                    reconciledOn: new Date().toISOString().split('T')[0]
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Record Type *</label>
                    <select value={runForm.recordType} onChange={(e) => setRunForm({ ...runForm, recordType: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Settlement">Settlement</option>
                      <option value="Trade">Trade</option>
                      <option value="Transfer">Transfer</option>
                      <option value="Escrow">Escrow</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Reference ID *</label>
                    <input type="text" value={runForm.referenceId} onChange={(e) => { setRunForm({ ...runForm, referenceId: e.target.value }); setFormErrors({ ...formErrors, referenceId: '' }); }} placeholder="e.g. SET-2026-0006" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.referenceId ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.referenceId && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.referenceId}</span>}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Company *</label>
                    <input type="text" value={runForm.company} onChange={(e) => { setRunForm({ ...runForm, company: e.target.value }); setFormErrors({ ...formErrors, company: '' }); }} placeholder="e.g. IBM" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.company ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.company && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.company}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Status *</label>
                    <select value={runForm.status} onChange={(e) => setRunForm({ ...runForm, status: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Matched">Matched</option>
                      <option value="Unmatched">Unmatched</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Exceptions">Exceptions</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Expected Amount (₹) *</label>
                    <input type="number" min="0" step="0.01" value={runForm.expectedAmount} onChange={(e) => { setRunForm({ ...runForm, expectedAmount: e.target.value }); setFormErrors({ ...formErrors, expectedAmount: '' }); }} placeholder="e.g. 54875" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.expectedAmount ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.expectedAmount && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.expectedAmount}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Actual Amount (₹) *</label>
                    <input type="number" min="0" step="0.01" value={runForm.actualAmount} onChange={(e) => { setRunForm({ ...runForm, actualAmount: e.target.value }); setFormErrors({ ...formErrors, actualAmount: '' }); }} placeholder="e.g. 54875" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.actualAmount ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.actualAmount && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.actualAmount}</span>}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Reconciled On *</label>
                  <input type="date" value={runForm.reconciledOn} onChange={(e) => { setRunForm({ ...runForm, reconciledOn: e.target.value }); setFormErrors({ ...formErrors, reconciledOn: '' }); }} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.reconciledOn ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                  {formErrors.reconciledOn && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.reconciledOn}</span>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowRunModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Run Reconciliation</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Reconsiliation;
