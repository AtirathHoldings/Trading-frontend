import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Hourglass,
  Landmark,
  AlertTriangle,
  Search,
  ChevronDown,
  Calendar,
  Plus,
  ArrowLeftRight,
  X,
  PieChart as PieChartIcon,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Sparkles,
  CheckCircle2,
  MoreVertical
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/PendingTransfers.css';

interface PendingTransferItem {
  id: number;
  transferId: string;
  transferDate: string;
  from: string;
  to: string;
  shares: string;
  shareClass: string;
  type: 'Transfer' | 'Gift' | 'Inheritance';
  status: 'Approval' | 'Verification' | 'Settlement' | 'Overdue' | 'Rejected' | 'Completed';
  settlementDate: string;
}


const PendingTransfers: React.FC = () => {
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [addForm, setAddForm] = useState({
    from: '',
    to: '',
    shares: '',
    shareClass: '',
    type: 'Transfer',
    status: 'Approval',
    transferDate: new Date().toISOString().split('T')[0],
    settlementDate: '',
    notes: ''
  });
  const [activeTab, setActiveTab] = useState<'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'rejected' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompany, setFilterCompany] = useState('All Companies');
  const [filterShareClass, setFilterShareClass] = useState('All Share Classes');
  const [filterType, setFilterType] = useState('All Transfer Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [detailTab, setDetailTab] = useState<'details' | 'documents' | 'history' | 'related'>('details');
  const [selectedTransferId, setSelectedTransferId] = useState<string>('');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const [transferListState, setTransferListState] = useState<PendingTransferItem[]>([]);

  const normalizeStatus = (raw?: string): 'Approval' | 'Verification' | 'Settlement' | 'Rejected' | 'Overdue' => {
    const s = String(raw || '').toUpperCase();
    if (s.includes('VERIF') || s === 'IN_REVIEW') return 'Verification';
    if (s.includes('SETTLE') || s.includes('COMPLET') || s === 'APPROVED' || s === 'TRANSFERRED' || s === 'DONE') return 'Settlement';
    if (s.includes('REJECT') || s === 'FAILED' || s === 'CANCELLED') return 'Rejected';
    if (s.includes('OVERDUE') || s === 'EXPIRED') return 'Overdue';
    return 'Approval';
  };

  const totalTransfers = transferListState.length;
  const approvalTransfers = transferListState.filter(t => normalizeStatus(t.status) === 'Approval').length;
  const verificationTransfers = transferListState.filter(t => normalizeStatus(t.status) === 'Verification').length;
  const settlementTransfers = transferListState.filter(t => normalizeStatus(t.status) === 'Settlement').length;
  const overdueTransfers = transferListState.filter(t => normalizeStatus(t.status) === 'Overdue').length;
  const rejectedTransfers = transferListState.filter(t => normalizeStatus(t.status) === 'Rejected').length;

  const donutBreakdown = [
    { label: 'Settlement', count: settlementTransfers, pct: totalTransfers ? `${((settlementTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#10b981', bg: '#d1fae5' },
    { label: 'Approval', count: approvalTransfers, pct: totalTransfers ? `${((approvalTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Verification', count: verificationTransfers, pct: totalTransfers ? `${((verificationTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Rejected', count: rejectedTransfers, pct: totalTransfers ? `${((rejectedTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#8b5cf6', bg: '#f3e8ff' },
    { label: 'Overdue', count: overdueTransfers, pct: totalTransfers ? `${((overdueTransfers / totalTransfers) * 100).toFixed(1)}%` : '0%', color: '#ef4444', bg: '#fee2e2' }
  ];

  const settlementAndApprovalPct = totalTransfers
    ? (((settlementTransfers + approvalTransfers) / totalTransfers) * 100).toFixed(1)
    : '0.0';

  // Compute 6-month Transfers Trend dynamically from API transferListState
  const trendMonths = React.useMemo(() => {
    const now = new Date();
    const months: {
      key: string;
      label: string;
      approval: number;
      verification: number;
      settlement: number;
      rejected: number;
      overdue: number;
      total: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      months.push({
        key,
        label,
        approval: 0,
        verification: 0,
        settlement: 0,
        rejected: 0,
        overdue: 0,
        total: 0,
      });
    }

    transferListState.forEach((t: any) => {
      const rawDate = t.submittedAt || t.createdAt || t.transferDate || t.date;
      if (!rawDate) return;
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = months.find((m) => m.key === key);
      if (!bucket) return;

      const norm = normalizeStatus(t.status);
      if (norm === 'Approval') bucket.approval += 1;
      else if (norm === 'Verification') bucket.verification += 1;
      else if (norm === 'Settlement') bucket.settlement += 1;
      else if (norm === 'Rejected') bucket.rejected += 1;
      else if (norm === 'Overdue') bucket.overdue += 1;
      bucket.total += 1;
    });

    return months;
  }, [transferListState]);

  const total6MPipeline = trendMonths.reduce((sum, m) => sum + m.total, 0);
  const firstMonthTotal = trendMonths[0]?.total ?? 0;
  const lastMonthTotal = trendMonths[trendMonths.length - 1]?.total ?? 0;
  const growthRateVal =
    firstMonthTotal > 0
      ? ((lastMonthTotal - firstMonthTotal) / firstMonthTotal) * 100
      : lastMonthTotal > 0
        ? 100
        : 0;
  const growthRateStr = `${growthRateVal >= 0 ? '+' : ''}${growthRateVal.toFixed(1)}%`;
  const peakMonth = trendMonths.reduce(
    (best, m) => (m.total > best.total ? m : best),
    trendMonths[0] || { label: '-', total: 0 }
  );
  const maxTrendScale = Math.max(10, ...trendMonths.map((m) => m.total));

  // Top 5 KPI Cards derived from live transfers
  const kpiData = [
    {
      label: 'Total Pending Transfers',
      value: String(totalTransfers),
      change: '+12%',
      compareText: 'vs last quarter',
      icon: <FileText size={18} strokeWidth={2.4} />,
      colorClass: 'purple',
      trendClass: 'green-trend',
      tabKey: 'all' as const
    },
    {
      label: 'Awaiting Approval',
      value: String(approvalTransfers),
      change: '+25%',
      compareText: 'vs last quarter',
      icon: <Hourglass size={18} strokeWidth={2.4} />,
      colorClass: 'red-light',
      trendClass: 'red-trend',
      tabKey: 'approval' as const
    },
    {
      label: 'Pending Verification',
      value: String(verificationTransfers),
      change: '+18%',
      compareText: 'vs last quarter',
      icon: <CheckCircle2 size={18} strokeWidth={2.4} />,
      colorClass: 'green',
      trendClass: 'red-trend',
      tabKey: 'verification' as const
    },
    {
      label: 'Pending Settlement',
      value: String(settlementTransfers),
      change: '+10%',
      compareText: 'vs last quarter',
      icon: <Landmark size={18} strokeWidth={2.4} />,
      colorClass: 'teal',
      trendClass: 'green-trend',
      tabKey: 'settlement' as const
    },
    {
      label: 'Overdue Transfers',
      value: String(overdueTransfers),
      change: '+67%',
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={18} strokeWidth={2.4} />,
      colorClass: 'rose',
      trendClass: 'red-trend',
      tabKey: 'overdue' as const
    }
  ];

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getPendingTransfers(filterStatus)
      .then((data: any) => {
        if (isMounted) {
          if (data?.transfers && Array.isArray(data.transfers) && data.transfers.length > 0) {
            const mapped = data.transfers.map((t: any, idx: number) => ({
              id: t.id || t.number || idx + 1,
              transferId: t.transferId || `TF-2026-${String(idx + 1).padStart(3, '0')}`,
              transferDate: t.transferDate || '24 Sep 2026',
              from: t.fromParty || t.from || 'Ramesh Gupta',
              to: t.toParty || t.to || 'Anita Sharma',
              shares: typeof t.shares === 'number' ? t.shares.toLocaleString('en-IN') : (t.shares || '10,000'),
              shareClass: t.shareClass || 'Equity - A',
              type: t.type || 'Transfer',
              status: t.status || 'Approval',
              settlementDate: t.settlementDate || '-'
            }));
            setTransferListState(mapped);
          } else {
            setTransferListState([]);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend fetch error, fallback to mock transfers:', err);
        if (isMounted) setTransferListState([]);
      });
    return () => { isMounted = false; };
  }, [filterStatus, selectedCompany]);

  const handleTabClick = (tabKey: 'all' | 'approval' | 'verification' | 'settlement' | 'overdue' | 'rejected' | 'completed') => {
    setActiveTab(tabKey);
    if (tabKey === 'all') setFilterStatus('All Status');
    else if (tabKey === 'approval') setFilterStatus('Approval');
    else if (tabKey === 'verification') setFilterStatus('Verification');
    else if (tabKey === 'settlement') setFilterStatus('Settlement');
    else if (tabKey === 'overdue') setFilterStatus('Overdue');
    else if (tabKey === 'rejected') setFilterStatus('Rejected');
    else if (tabKey === 'completed') setFilterStatus('Completed');

    const firstMatch = transferListState.find(item => {
      if (tabKey === 'all') return true;
      if (tabKey === 'approval') return item.status === 'Approval';
      if (tabKey === 'verification') return item.status === 'Verification';
      if (tabKey === 'settlement') return item.status === 'Settlement';
      if (tabKey === 'overdue') return item.status === 'Overdue';
      if (tabKey === 'rejected') return item.status === 'Rejected';
      if (tabKey === 'completed') return item.status === 'Completed';
      return true;
    });
    if (firstMatch && isDetailsOpen) {
      setSelectedTransferId(firstMatch.transferId);
    }
  };

  const filteredList = transferListState.filter(item => {
    // 1. Tab filter
    if (activeTab === 'approval' && item.status !== 'Approval') return false;
    if (activeTab === 'verification' && item.status !== 'Verification') return false;
    if (activeTab === 'settlement' && item.status !== 'Settlement') return false;
    if (activeTab === 'overdue' && item.status !== 'Overdue') return false;
    if (activeTab === 'rejected' && item.status !== 'Rejected') return false;
    if (activeTab === 'completed' && item.status !== 'Completed') return false;

    // 2. Status dropdown (when activeTab is 'all' and user chose a specific status)
    if (activeTab === 'all' && filterStatus !== 'All Status' && item.status !== filterStatus) return false;

    // 3. Company dropdown
    if (filterCompany !== 'All Companies') {
      const compLower = (filterCompany || "").toLowerCase();
      if (!(item.from || '').toLowerCase().includes(compLower) && !(item.to || '').toLowerCase().includes(compLower)) {
        return false;
      }
    }

    // 4. Share class dropdown
    if (filterShareClass !== 'All Share Classes' && item.shareClass !== filterShareClass) {
      return false;
    }

    // 5. Transfer Type dropdown
    if (filterType !== 'All Transfer Types' && item.type !== filterType) {
      return false;
    }

    // 6. Search input query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        (item.transferId || '').toLowerCase().includes(q) ||
        (item.from || '').toLowerCase().includes(q) ||
        (item.to || '').toLowerCase().includes(q) ||
        (item.shares || '').toLowerCase().includes(q) ||
        (item.shareClass || '').toLowerCase().includes(q) ||
        (item.type || '').toLowerCase().includes(q) ||
        (item.status || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const selectedTransfer = selectedTransferId
    ? (filteredList.find(t => t.transferId === selectedTransferId) || transferListState.find(t => t.transferId === selectedTransferId) || null)
    : null;

  const handleSelectRow = (transferId: string) => {
    setSelectedTransferId(transferId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedTransferId('');
  };

  const renderStatusBadge = (status: string) => {
    const cls = (status || "").toLowerCase().replace(/\s+/g, '-');
    return <span className={`ptr-status-pill ${cls}`}>{status}</span>;
  };

  const renderTypeBadge = (type: string) => {
    const cls = (type || "").toLowerCase();
    return <span className={`ptr-type-pill ${cls}`}>{type}</span>;
  };

  return (
    <div className="pending-transfers-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. MAIN BODY */}
      <main className="ptr-inner-dashboard">
        {/* Title Row */}
        <div className="ptr-title-row">
          <div className="ptr-title-text">
            <h1>Pending Transfers</h1>
            <p>View and process share transfer requests pending approval, verification or settlement.</p>
          </div>

          <div className="ptr-controls-cluster">
            {/* Company Select */}
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="ptr-select-box"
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

            {/* Initiate Transfer Button */}
            <button className="ptr-initiate-btn" onClick={() => setShowAddModal(true)}>
              <ArrowLeftRight size={14} strokeWidth={2.8} />
              <span>Initiate Transfer</span>
            </button>
          </div>
        </div>

        {/* 3. TOP 5 KPIS ROW */}
        <div className="ptr-kpi-strip">
          {kpiData.map((kpi, idx) => (
            <div
              key={idx}
              className="ptr-metric-card"
              style={{ cursor: 'pointer' }}
              title={`Click to filter by ${kpi.label}`}
              onClick={() => handleTabClick(kpi.tabKey)}
            >
              <div className="ptr-metric-header-row">
                <div className={`ptr-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="ptr-metric-text-group">
                  <span className="ptr-metric-lbl">{kpi.label}</span>
                  <span className="ptr-metric-val">{kpi.value}</span>
                </div>
              </div>
              <div className={`ptr-metric-bottom-trend ${kpi.trendClass}`}>
                <span>↑ {kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. SPLIT LAYOUT: Main Table & Bottom Charts (Left) + Transfer Details (Right) */}
            {/* Bottom 2 Charts: Transfers by Status & Transfers Trend */}
            <div className="ptr-bottom-charts-row">
              {/* Donut Chart: Transfers by Status */}
              <div className="ptr-chart-card">
                <div className="ptr-chart-card-header">
                  <div className="ptr-chart-card-title-wrap">
                    <div className="ptr-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChartIcon size={14} />
                    </div>
                    <div>
                      <h4 className="ptr-chart-card-title">Transfers by Status</h4>
                      <p className="ptr-chart-card-subtitle">Distribution across transfer execution pipeline</p>
                    </div>
                  </div>
                  <span className="ptr-chart-count-badge">{totalTransfers} Total</span>
                </div>

                <div className="ptr-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="ptr-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {totalTransfers === 0 ? (
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                        ) : (
                          (() => {
                            let offset = 0;
                            const circumference = 276.5;
                            return donutBreakdown.map((item, idx) => {
                              const dash = (item.count / totalTransfers) * circumference;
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
                                  className="ptr-donut-slice"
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
                        fontSize="20"
                        fontWeight="800"
                        fill="#0f172a"
                      >
                        {totalTransfers}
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
                        TRANSFERS
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="ptr-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="ptr-breakdown-card-row">
                        <div className="ptr-breakdown-row-top">
                          <div className="ptr-breakdown-lbl">
                            <span className="ptr-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="ptr-breakdown-name">{item.label}</span>
                          </div>
                          <div className="ptr-breakdown-stat-group">
                            <span className="ptr-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="ptr-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Progress Bar beneath row */}
                        <div className="ptr-breakdown-track">
                          <div
                            className="ptr-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="ptr-donut-footer-insight">
                  <span className="ptr-donut-insight-dot" />
                  <span><strong>Settlement & Approval</strong> represent <strong>{settlementAndApprovalPct}%</strong> of all pending transfer volume.</span>
                </div>
              </div>

              {/* Stacked Bar Chart: Transfers Trend */}
              <div className="ptr-chart-card">
                <div className="ptr-chart-card-header">
                  <div className="ptr-chart-card-title-wrap">
                    <div className="ptr-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <BarChart2 size={14} />
                    </div>
                    <div>
                      <h4 className="ptr-chart-card-title">Transfers Trend</h4>
                      <p className="ptr-chart-card-subtitle">Monthly trajectory of transfers by status phase</p>
                    </div>
                  </div>
                  <div className="ptr-chart-legend-row">
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                      Approval
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                      Verification
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#10b981' }} />
                      Settlement
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#8b5cf6' }} />
                      Rejected
                    </span>
                    <span className="ptr-legend-item">
                      <span className="ptr-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                      Overdue
                    </span>
                  </div>
                </div>

                <div className="ptr-trend-chart-container">
                  <svg viewBox="0 0 360 115" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="trackGradTrans" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.4" />
                      </linearGradient>
                    </defs>

                    {/* Y-axis guidelines */}
                    {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => {
                      const y = 16 + (1 - ratio) * 76;
                      const val = Math.round(maxTrendScale * ratio);
                      return (
                        <React.Fragment key={i}>
                          <line
                            x1="32"
                            y1={y}
                            x2="350"
                            y2={y}
                            stroke={ratio === 0 ? '#e2e8f0' : '#f1f5f9'}
                            strokeDasharray={ratio === 0 ? undefined : '3 3'}
                            strokeWidth={ratio === 0 ? 1 : undefined}
                          />
                          <text x="26" y={y + 3} fontSize="7.5" fill="#94a3b8" textAnchor="end" fontWeight="500">
                            {val}
                          </text>
                        </React.Fragment>
                      );
                    })}

                    {/* Dynamic Stacked Bars from API */}
                    {trendMonths.map((m, idx) => {
                      const xTrack = 49 + idx * 54;
                      const xBar = xTrack + 2;
                      const xCenter = xTrack + 13;
                      const chartBottom = 92;
                      const maxBarH = 76;

                      const segments = [
                        { count: m.approval, color: '#f59e0b', rx: 0 },
                        { count: m.verification, color: '#3b82f6', rx: 0 },
                        { count: m.settlement, color: '#10b981', rx: 0 },
                        { count: m.overdue, color: '#ef4444', rx: 0 },
                        { count: m.rejected, color: '#8b5cf6', rx: 3 },
                      ];

                      let currentY = chartBottom;
                      const totalH = (m.total / maxTrendScale) * maxBarH;
                      const labelY = Math.max(12, chartBottom - totalH - 4);

                      return (
                        <React.Fragment key={m.key}>
                          <rect x={xTrack} y="16" width="26" height="76" rx="4" fill="url(#trackGradTrans)" />
                          <text x={xCenter} y={labelY} fontSize="7.5" fontWeight="700" fill="#0f172a" textAnchor="middle">
                            {m.total}
                          </text>
                          {segments.map((seg, sIdx) => {
                            if (seg.count <= 0) return null;
                            const h = (seg.count / maxTrendScale) * maxBarH;
                            currentY -= h;
                            return (
                              <rect
                                key={sIdx}
                                x={xBar}
                                y={currentY}
                                width="22"
                                height={h}
                                rx={seg.rx}
                                fill={seg.color}
                              />
                            );
                          })}
                          <text x={xCenter} y="104" fontSize="7.5" fill="#64748b" textAnchor="middle" fontWeight="500">
                            {m.label}
                          </text>
                        </React.Fragment>
                      );
                    })}
                  </svg>
                </div>

                {/* Micro Metric Stat Strip to utilize vertical gap */}
                <div className="ptr-trend-stats-strip">
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">6M Pipeline:</span>
                    <span className="chip-val">{total6MPipeline} Transfers</span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Growth Rate:</span>
                    <span className="chip-val highlight">{growthRateStr}</span>
                  </div>
                  <div className="ptr-trend-stat-chip">
                    <span className="chip-label">Peak:</span>
                    <span className="chip-val">{peakMonth.label} ({peakMonth.total})</span>
                  </div>
                </div>

                {/* Footer Insight Pill matching left Donut Card */}
                <div className="ptr-donut-footer-insight" style={{ marginTop: 'auto' }}>
                  <span className="ptr-donut-insight-dot" />
                  <span>Transfer pipeline changed by <strong>{growthRateStr}</strong> from {firstMonthTotal} in {trendMonths[0]?.label} to <strong>{lastMonthTotal} transfers</strong> in {trendMonths[trendMonths.length - 1]?.label}.</span>
                </div>
              </div>
            </div>
        <div className="ptr-split-layout">
          {/* LEFT COLUMN */}
          <div className="ptr-left-container">
            {/* Horizontal Tabs */}
            <div className="ptr-tabs-bar">
              <button
                className={`ptr-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => handleTabClick('all')}
              >
                <FileText size={13} />
                <span>All Transfers</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'approval' ? 'active' : ''}`}
                onClick={() => handleTabClick('approval')}
              >
                <Hourglass size={13} />
                <span>Awaiting Approval</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'verification' ? 'active' : ''}`}
                onClick={() => handleTabClick('verification')}
              >
                <Clock size={13} />
                <span>Pending Verification</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'settlement' ? 'active' : ''}`}
                onClick={() => handleTabClick('settlement')}
              >
                <Landmark size={13} />
                <span>Pending Settlement</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'overdue' ? 'active' : ''}`}
                onClick={() => handleTabClick('overdue')}
              >
                <AlertTriangle size={13} />
                <span>Overdue</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'rejected' ? 'active' : ''}`}
                onClick={() => handleTabClick('rejected')}
              >
                <X size={13} />
                <span>Rejected</span>
              </button>
              <button
                className={`ptr-tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                onClick={() => handleTabClick('completed')}
              >
                <CheckCircle2 size={13} />
                <span>Completed</span>
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="ptr-filter-toolbar">
              <div className="ptr-inline-search">
                <Search size={12} color="#94a3b8" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by transfer ID, from/to, investor, company..."
                />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Companies">All Companies</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="Sunrise Ventures">Sunrise Ventures</option>
                  <option value="Green Future Fund">Green Future Fund</option>
                  <option value="Global Agri Fund">Global Agri Fund</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterShareClass}
                  onChange={(e) => setFilterShareClass(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Share Classes">All Share Classes</option>
                  <option value="Equity - A">Equity - A</option>
                  <option value="Equity - B">Equity - B</option>
                  <option value="Preference">Preference</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Transfer Types">All Transfer Types</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Gift">Gift</option>
                  <option value="Inheritance">Inheritance</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn" style={{ position: 'relative' }}>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilterStatus(val);
                    if (val === 'All Status') setActiveTab('all');
                    else if (val === 'Approval') setActiveTab('approval');
                    else if (val === 'Verification') setActiveTab('verification');
                    else if (val === 'Settlement') setActiveTab('settlement');
                    else if (val === 'Overdue') setActiveTab('overdue');
                    else if (val === 'Rejected') setActiveTab('rejected');
                    else if (val === 'Completed') setActiveTab('completed');
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '11px',
                    color: '#475569',
                    cursor: 'pointer',
                    paddingRight: '14px',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    fontWeight: 500
                  }}
                >
                  <option value="All Status">All Status</option>
                  <option value="Approval">Approval</option>
                  <option value="Verification">Verification</option>
                  <option value="Settlement">Settlement</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Completed">Completed</option>
                </select>
                <ChevronDown size={11} color="#64748b" style={{ position: 'absolute', right: '6px', pointerEvents: 'none' }} />
              </div>

              <div className="ptr-filter-dropdown-btn">
                <Calendar size={11} color="#64748b" />
                <span>Transfer Date</span>
              </div>
            </div>

            {/* Data Table */}
            <div className="ptr-table-card">
              <div className="ptr-table-responsive-wrapper">
                <table className="ptr-exact-table">
                  <thead>
                    <tr>
                      <th>Transfer ID</th>
                      <th>Transfer Date</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Shares</th>
                      <th>Share Class</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Settlement Date</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b', fontSize: '12px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                            <Search size={22} color="#94a3b8" />
                            <span style={{ fontWeight: 600 }}>No transfers found matching current filters</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Try adjusting your search query or tab filter</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredList.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((item, index) => (
                        <tr
                          key={item.id}
                          className={isDetailsOpen && selectedTransfer?.transferId === item.transferId ? 'selected-row' : ''}
                          onClick={() => handleSelectRow(item.transferId)}
                        >
                          <td
                            className="ptr-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item.transferId);
                            }}
                          >
                            {item.transferId}
                          </td>
                          <td>{item.transferDate}</td>
                          <td>{item.from}</td>
                          <td>{item.to}</td>
                          <td>{item.shares}</td>
                          <td>{item.shareClass}</td>
                          <td>{renderTypeBadge(item.type)}</td>
                          <td>{renderStatusBadge(item.status)}</td>
                          <td>{item.settlementDate}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="ptr-action-dots-btn">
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
                const totalItems = filteredList.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="ptr-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} transfers</span>
                    <div className="ptr-page-controls">
                      <button className="ptr-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))}><ChevronLeft size={11} /></button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`ptr-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="ptr-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}><ChevronRight size={11} /></button>
                      <select className="ptr-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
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

          {/* RIGHT COLUMN: TRANSFER DETAILS PANEL */}
          {isDetailsOpen && selectedTransfer && selectedTransfer.transferId && (
            <div className="ptr-details-panel">
              {/* Header */}
              <div className="ptr-details-header">
                <h3>Transfer Details</h3>
                <button
                  type="button"
                  className="ptr-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                  aria-label="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* TF Profile Card */}
              <div className="ptr-details-summary-card">
                <div className="ptr-avatar-badge">
                  <div className="ptr-avatar-large">TF</div>
                  <div>
                    <div className="ptr-transfer-id-title">{selectedTransfer.transferId}</div>
                    <div className="ptr-transfer-type-subtitle">{selectedTransfer.type} • {selectedTransfer.shareClass}</div>
                    <div className="ptr-created-time-text">Created on {selectedTransfer.transferDate}, 11:20 AM</div>
                  </div>
                </div>
                {renderStatusBadge(selectedTransfer.status)}
              </div>

              {/* Details Tabs */}
              <div className="ptr-details-tabs-bar">
                <button
                  className={`ptr-detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                  onClick={() => setDetailTab('details')}
                >
                  Details
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setDetailTab('documents')}
                >
                  Documents
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'history' ? 'active' : ''}`}
                  onClick={() => setDetailTab('history')}
                >
                  History
                </button>
                <button
                  className={`ptr-detail-tab ${detailTab === 'related' ? 'active' : ''}`}
                  onClick={() => setDetailTab('related')}
                >
                  Related Transactions
                </button>
              </div>

              {/* Scrollable / Flexible details content body */}
              <div className="ptr-details-content-body">
                {detailTab === 'details' && (
                  <>
                {/* 1. Transfer Information */}
                <div className="ptr-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Transfer Information</span>
                </div>

                <table className="ptr-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Transfer ID</td>
                      <td className="value-td">{selectedTransfer.transferId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Type</td>
                      <td className="value-td">{selectedTransfer.type}</td>
                    </tr>
                    <tr>
                      <td className="label-td">From</td>
                      <td className="value-td">{selectedTransfer.from}</td>
                    </tr>
                    <tr>
                      <td className="label-td">To</td>
                      <td className="value-td">{selectedTransfer.to}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Shares</td>
                      <td className="value-td">{selectedTransfer.shares}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Share Class</td>
                      <td className="value-td">{selectedTransfer.shareClass}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Price per Share (₹)</td>
                      <td className="value-td">150</td>
                    </tr>
                    <tr>
                      <td className="label-td">Total Value (₹)</td>
                      <td className="value-td">{selectedTransfer.shares ? (parseInt(selectedTransfer.shares.replace(/,/g, '')) * 150).toLocaleString('en-IN') : '15,00,000'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Transfer Date</td>
                      <td className="value-td">{selectedTransfer.transferDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Proposed Settlement</td>
                      <td className="value-td">{selectedTransfer.settlementDate}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        {renderStatusBadge(selectedTransfer.status)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 2. Approval Workflow */}
                <div className="ptr-section-title">
                  <CheckCircle2 size={13} color="#2563eb" />
                  <span>Approval Workflow</span>
                </div>

                <div className="ptr-workflow-list">
                  {/* Step 1: Initiated */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node done">
                        <CheckCircle2 size={13} />
                      </div>
                      <span>Initiated</span>
                      <FileText size={11} color="#64748b" />
                    </div>
                    <div className="ptr-workflow-date">29 Sep 2026, 11:20 AM</div>
                  </div>

                  {/* Step 2: Compliance Review */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node active-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Compliance Review</span>
                    </div>
                    <span className="ptr-workflow-status-pill pending">Pending</span>
                  </div>

                  {/* Step 3: Risk Approval */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Risk Approval</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>

                  {/* Step 4: Final Approval */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Final Approval</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>

                  {/* Step 5: Settlement */}
                  <div className="ptr-workflow-item">
                    <div className="ptr-workflow-left">
                      <div className="ptr-workflow-node pending-node">
                        <span style={{ fontSize: '12px', lineHeight: 1 }}>⦿</span>
                      </div>
                      <span>Settlement</span>
                    </div>
                    <span className="ptr-workflow-status-pill not-started">Not Started</span>
                  </div>
                </div>

                {/* 3. Additional Information */}
                <div className="ptr-section-title">
                  <Layers size={13} color="#2563eb" />
                  <span>Additional Information</span>
                </div>

                <table className="ptr-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Reason</td>
                      <td className="value-td">Secondary Sale</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td">-</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created By</td>
                      <td className="value-td">{selectedTransfer?.from || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Created On</td>
                      <td className="value-td">{selectedTransfer?.transferDate || '-'}</td>
                    </tr>
                  </tbody>
                </table>
                  </>
                )}

                {detailTab === 'documents' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ptr-section-title">
                      <FileText size={13} color="#2563eb" />
                      <span>Supporting Documents</span>
                    </div>
                    <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No documents attached for {selectedTransfer.transferId}
                    </div>
                  </div>
                )}

                {detailTab === 'history' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ptr-section-title">
                      <Clock size={13} color="#2563eb" />
                      <span>Transfer History</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Transfer Initiated ({selectedTransfer.transferId})</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Date: {selectedTransfer.transferDate} • Status: {selectedTransfer.status}</div>
                    </div>
                  </div>
                )}

                {detailTab === 'related' && (
                  <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="ptr-section-title">
                      <Layers size={13} color="#2563eb" />
                      <span>Related Transactions</span>
                    </div>
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedTransfer.from} → {selectedTransfer.to}</div>
                      <div style={{ color: '#64748b', marginTop: '2px' }}>Shares: {selectedTransfer.shares} ({selectedTransfer.shareClass})</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons Footer */}
              <div className="ptr-action-buttons-footer">
                <button className="ptr-btn-approve">Approve</button>
                <button className="ptr-btn-reject">Reject</button>
                <button className="ptr-btn-request-info">Request Info</button>
                <button className="ptr-btn-more">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Initiate Transfer Modal */}
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <ArrowLeftRight size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Initiate Share Transfer</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Submit share transfer request for compliance & settlement</p>
                  </div>
                </div>
                <button onClick={() => setShowAddModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const newTransfer: any = {
                    id: Date.now(),
                    transferId: `TRF-${Date.now().toString().slice(-6)}`,
                    transferDate: addForm.transferDate,
                    from: addForm.from,
                    to: addForm.to,
                    shares: addForm.shares,
                    shareClass: addForm.shareClass,
                    type: addForm.type,
                    status: addForm.status,
                    settlementDate: addForm.settlementDate || '-',
                  };
                  try {
                    await (adminOperationsApi as any).createTransfer?.(newTransfer);
                  } catch (err) {
                    console.warn('Create transfer API error:', err);
                  }
                  setTransferListState((prev: any[]) => [newTransfer, ...prev]);
                  setShowAddModal(false);
                  setAddForm({
                    from: '',
                    to: '',
                    shares: '',
                    shareClass: '',
                    type: 'Transfer',
                    status: 'Approval',
                    transferDate: new Date().toISOString().split('T')[0],
                    settlementDate: '',
                    notes: ''
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>From (Sender) *</label>
                    <input required type="text" value={addForm.from} onChange={(e) => setAddForm({ ...addForm, from: e.target.value })} placeholder="From investor / entity" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>To (Recipient) *</label>
                    <input required type="text" value={addForm.to} onChange={(e) => setAddForm({ ...addForm, to: e.target.value })} placeholder="To investor / entity" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Shares *</label>
                    <input required type="number" min="1" value={addForm.shares} onChange={(e) => setAddForm({ ...addForm, shares: e.target.value })} placeholder="e.g. 50" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Share Class *</label>
                    <input required type="text" value={addForm.shareClass} onChange={(e) => setAddForm({ ...addForm, shareClass: e.target.value })} placeholder="e.g. TATA" style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Transfer Type *</label>
                    <select value={addForm.type} onChange={(e) => setAddForm({ ...addForm, type: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Transfer">Transfer</option>
                      <option value="Off-Market">Off-Market</option>
                      <option value="Internal">Internal</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Status *</label>
                    <select value={addForm.status} onChange={(e) => setAddForm({ ...addForm, status: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Approval">Approval</option>
                      <option value="Verification">Verification</option>
                      <option value="Settlement">Settlement</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Transfer Date *</label>
                    <input required type="date" value={addForm.transferDate} onChange={(e) => setAddForm({ ...addForm, transferDate: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Settlement Date *</label>
                    <input required type="date" value={addForm.settlementDate} onChange={(e) => setAddForm({ ...addForm, settlementDate: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Notes / Remarks *</label>
                  <textarea required rows={2} value={addForm.notes} onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })} placeholder="Enter transfer notes or remarks..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Initiate Transfer</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PendingTransfers;
