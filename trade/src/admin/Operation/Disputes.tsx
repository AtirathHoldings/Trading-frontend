import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MoreVertical,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  X,
  FileText,
  Clock,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Zap,
  PieChart,
  Hourglass,
  Layers,
  RotateCw,
  ArrowUpRight,
  User,
  Plus
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/Disputes.css';

interface DisputeItem {
  id: number;
  disputeId: string;
  type: 'Trade Dispute' | 'Payment Dispute' | 'Settlement Dispute' | 'Transfer Dispute';
  relatedId: string;
  investor: string;
  counterparty: string;
  amount: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Escalated';
  raisedOn: string;
  raisedTime: string;
  targetResolution: string;
  assignedTo: string;
  description: string;
  stage: string;
  daysElapsed: string;
  daysRemaining: string;
  relatedTransactions: string;
  relatedSettlements: string;
  relatedPayments: string;
  myDispute?: boolean;
}

export const Disputes: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All Disputes' | 'Open' | 'In Progress' | 'Resolved' | 'Escalated' | 'My Disputes'>('All Disputes');
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>('');
  const [activeDetailTab, setActiveDetailTab] = useState<'details' | 'timeline' | 'documents' | 'related'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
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
  const [typeFilter, setTypeFilter] = useState<string>('All Dispute Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [priorityFilter, setPriorityFilter] = useState<string>('Priority');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Bottom Trend State matching Failed Transactions
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showRaisedLine, setShowRaisedLine] = useState<boolean>(true);
  const [showResolvedLine, setShowResolvedLine] = useState<boolean>(true);


  const [disputesList, setDisputesList] = useState<DisputeItem[]>([]);
  const [showRaiseModal, setShowRaiseModal] = useState<boolean>(false);
  const [raiseForm, setRaiseForm] = useState({
    type: 'Trade Dispute',
    relatedId: '',
    investor: '',
    amount: '',
    reason: '',
    priority: 'High',
    status: 'Open',
    raisedOn: new Date().toISOString().split('T')[0],
    targetResolution: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getDisputes(statusFilter, priorityFilter).then((data: any) => {
      const items = Array.isArray(data?.disputes) ? data.disputes : (Array.isArray(data) ? data : []);
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((d: any, idx: number) => ({
            id: d.id || d.number || idx + 1,
            disputeId: d.disputeId || `DP-2026-${String(idx + 1).padStart(3, '0')}`,
            type: d.type || 'Trade Dispute',
            relatedId: d.relatedId || '-',
            investor: d.investor || (d.investorOrCounterparty ? d.investorOrCounterparty.split(' / ')[0] : 'Investor'),
            counterparty: d.counterparty || (d.investorOrCounterparty && d.investorOrCounterparty.includes(' / ') ? d.investorOrCounterparty.split(' / ')[1] : 'Atirath Traders'),
            amount: typeof d.amount === 'number' ? d.amount.toLocaleString('en-IN') : (d.amount || '0'),
            priority: d.priority || 'Medium',
            status: d.status || 'Open',
            raisedOn: d.raisedOn || 'Today',
            raisedTime: d.raisedTime || `${d.raisedOn || 'Today'}, 10:00 AM`,
            targetResolution: d.targetResolution || '3 days',
            assignedTo: d.assignedTo || 'Operations Team',
            description: d.description || `Dispute ${d.disputeId || ''} raised for ${d.type || ''}`,
            stage: d.stage || 'Investigation',
            daysElapsed: d.daysElapsed || '1 day',
            daysRemaining: d.daysRemaining || '2 days',
            relatedTransactions: '1 View',
            relatedSettlements: '-',
            relatedPayments: '-',
            myDispute: false
          }));
          setDisputesList(mapped);
        } else {
          setDisputesList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setDisputesList([]);
    });
    return () => { isMounted = false; };
  }, [statusFilter, priorityFilter]);

  // Selected item object
  const currentDispute = selectedDisputeId
    ? (disputesList.find(d => d.disputeId === selectedDisputeId) || null)
    : null;

  // ing
  const filteredDisputes = disputesList.filter(d => {
    if (activeTab === 'Open' && d.status !== 'Open') return false;
    if (activeTab === 'In Progress' && d.status !== 'In Progress') return false;
    if (activeTab === 'Resolved' && d.status !== 'Resolved') return false;
    if (activeTab === 'Escalated' && d.status !== 'Escalated') return false;
    if (activeTab === 'My Disputes' && !d.myDispute) return false;

    if (typeFilter !== 'All Dispute Types' && d.type !== typeFilter) return false;
    if (statusFilter !== 'All Status' && d.status !== statusFilter) return false;
    if (priorityFilter !== 'Priority' && d.priority !== priorityFilter) return false;

    if (searchQuery.trim() !== '') {
      const q = (searchQuery || "").toLowerCase();
      const match =
        (d.disputeId || '').toLowerCase().includes(q) ||
        (d.investor || '').toLowerCase().includes(q) ||
        (d.counterparty || '').toLowerCase().includes(q) ||
        (d.relatedId || '').toLowerCase().includes(q) ||
        (d.type || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const handleRowClick = (item: DisputeItem) => {
    setSelectedDisputeId(item.disputeId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedDisputeId('');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCompanyFilter('All Companies');
    setTypeFilter('All Dispute Types');
    setStatusFilter('All Status');
    setPriorityFilter('Priority');
    setActiveTab('All Disputes');
  };

  // Top KPI Counts dynamically derived from disputesList
  const kpiCounts = useMemo(() => {
    return {
      total: disputesList.length,
      open: disputesList.filter(d => d.status === 'Open').length,
      inProgress: disputesList.filter(d => d.status === 'In Progress').length,
      resolved: disputesList.filter(d => d.status === 'Resolved').length,
      escalated: disputesList.filter(d => d.status === 'Escalated').length,
    };
  }, [disputesList, trendTimeframe]);

  // Card 1: Donut Breakdown Data dynamically derived from disputesList
  const donutBreakdown = useMemo(() => {
    const total = disputesList.length;
    if (total === 0) return [];
    const types = ['Trade Dispute', 'Settlement Dispute', 'Transfer Dispute', 'Payment Dispute', 'Others'];
    const colors: Record<string, { color: string; bg: string }> = {
      'Trade Dispute': { color: '#ef4444', bg: '#fee2e2' },
      'Settlement Dispute': { color: '#06b6d4', bg: '#cffafe' },
      'Transfer Dispute': { color: '#a855f7', bg: '#f3e8ff' },
      'Payment Dispute': { color: '#2563eb', bg: '#dbeafe' },
      'Others': { color: '#ec4899', bg: '#fce7f3' }
    };
    return types.map(t => {
      const count = disputesList.filter(d => d.type === t || (t === 'Others' && !['Trade Dispute', 'Settlement Dispute', 'Transfer Dispute', 'Payment Dispute'].includes(d.type))).length;
      const pct = ((count / total) * 100).toFixed(1) + '%';
      return { label: t, count, pct, color: colors[t].color, bg: colors[t].bg };
    });
  }, [disputesList, trendTimeframe]);

  // Card 2: Dispute Root Cause Breakdown dynamically derived from disputesList
  const disputeReasons = useMemo(() => {
    const total = disputesList.length;
    if (total === 0) return [];
    const counts: Record<string, number> = {};
    disputesList.forEach(item => {
      const desc = item.description || 'Others';
      counts[desc] = (counts[desc] || 0) + 1;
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
  }, [disputesList, trendTimeframe]);

  // 6-Month Trend Data matching Failed Transactions design system
  const monthlyTrendData = useMemo(() => {
    const now = new Date();
    const monthCount = trendTimeframe === '1y' ? 12 : trendTimeframe === 'ytd' ? now.getMonth() + 1 : 6;
    const buckets = Array.from({ length: monthCount }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - idx), 1);
      const x = monthCount === 1 ? 410 : Math.round(75 + (idx / (monthCount - 1)) * 670);
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        month: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        raised: 0,
        resolved: 0,
        totalVal: 0,
        reasons: {} as Record<string, number>,
        x,
      };
    });

    disputesList.forEach((dp: any) => {
      const rawDate = dp.dateTime || dp.createdAt || dp.date;
      const d = rawDate ? new Date(rawDate) : now;
      const key = !Number.isNaN(d.getTime())
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : buckets[5].key;
      const b = buckets.find((m) => m.key === key) || buckets[5];
      b.raised += 1;
      const st = String(dp.status || '').toLowerCase();
      if (st.includes('resolv') || st.includes('closed')) b.resolved += 1;
      const amt = parseFloat(String(dp.amount || dp.disputedAmount || 0).replace(/[^0-9.]/g, '')) || 0;
      b.totalVal += amt;
      const r = dp.reason || dp.category || 'Other';
      b.reasons[r] = (b.reasons[r] || 0) + 1;
    });

    const maxCount = Math.max(5, ...buckets.map((b) => Math.max(b.raised, b.resolved)));
    return buckets.map((b) => {
      const topReason = Object.entries(b.reasons).sort((a, c) => c[1] - a[1])[0]?.[0] || '-';
      const rate = b.raised > 0 ? `${((b.resolved / b.raised) * 100).toFixed(1)}%` : '0.0%';
      const valStr = b.totalVal >= 10000000
        ? `₹ ${(b.totalVal / 10000000).toFixed(2)} Cr`
        : `₹ ${(b.totalVal / 100000).toFixed(1)} L`;
      return {
        month: b.month,
        raised: b.raised,
        resolved: b.resolved,
        value: valStr,
        rate,
        topReason,
        x: b.x,
        yRaised: Math.round(160 - (b.raised / maxCount) * 100),
        yResolved: Math.round(160 - (b.resolved / maxCount) * 100),
      };
    });
  }, [disputesList, trendTimeframe]);

  return (
    <div className="disputes-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* Main Dashboard Container */}
      <main className="dp-inner-dashboard">
        {/* Header Title & Controls */}
        <div className="dp-main-header-row">
          <div className="dp-main-title">
            <h1>Disputes</h1>
            <p>Manage investor and counterparty disputes related to trades, transfers, settlements and payments.</p>
          </div>

          <div className="dp-header-controls">
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="dp-select-box"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
              >
                <span>{companyFilter}</span>
                <ChevronDown size={14} color="#64748b" />
              </div>
              {showCompanyMenu && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 60, overflow: 'hidden' }}>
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
                      const allCompanies = ['All Companies', 'Atirath Holdings', 'Tata', 'Infosys', 'IBM', 'Reliance', 'Jio'];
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
                            setCompanyFilter(c);
                            setCurrentPage(1);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: companyFilter === c ? 600 : 500, color: companyFilter === c ? '#2563eb' : '#334155', backgroundColor: companyFilter === c ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
                        >
                          {c}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button className="dp-raise-btn" onClick={() => setShowRaiseModal(true)}>
              <AlertCircle size={14} strokeWidth={2.5} />
              <span>Raise Dispute</span>
            </button>
          </div>
        </div>

        {/* Top 6 KPI Cards Strip */}
        <div className="dp-kpi-strip">
          {/* Card 1 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar pink">
                <FileText size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Total Disputes</span>
                <span className="dp-metric-val">{kpiCounts.total}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar rose">
                <Hourglass size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Open Disputes</span>
                <span className="dp-metric-val">{kpiCounts.open}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend negative">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar blue">
                <RefreshCw size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">In Progress</span>
                <span className="dp-metric-val">{kpiCounts.inProgress}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar green">
                <CheckCircle2 size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Resolved</span>
                <span className="dp-metric-val">{kpiCounts.resolved}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 5 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar red">
                <AlertCircle size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Escalated</span>
                <span className="dp-metric-val">{kpiCounts.escalated}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend negative">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 6 */}
          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar indigo">
                <Clock size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Avg. Resolution Time</span>
                <span className="dp-metric-val">{disputesList.length > 0 ? '5.8 Days' : '0 Days'}</span>
              </div>
            </div>
            <div className="dp-metric-bottom-trend positive">
              <TrendingDown size={12} />
              <span>-0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Middle Two-Panel Split Layout */}
        <div className="dp-bottom-full-trend-card">
          {/* 1. Header with Title, Legend, and Timeframe controls */}
          <div className="dp-trend-card-top-header">
            <div className="dp-trend-title-group">
              <div className="dp-trend-icon-circle">
                <TrendingUp size={16} color="#2563eb" />
              </div>
              <div className="dp-trend-title-text">
                <h3>Disputes Trend Analysis</h3>
                <p>Monthly trajectory of raised disputes vs. automated resolutions (Apr 2026 – Sep 2026)</p>
              </div>
            </div>

            <div className="dp-trend-header-controls">
              {/* Interactive Legend Toggles */}
              <div className="dp-trend-legend-group">
                <button
                  type="button"
                  className={`dp-trend-legend-pill ${showRaisedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowRaisedLine(!showRaisedLine)}
                  title="Toggle Raised Disputes line"
                >
                  <span className="dp-legend-dot red" />
                  <span>Raised Disputes (57)</span>
                </button>
                <button
                  type="button"
                  className={`dp-trend-legend-pill ${showResolvedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedLine(!showResolvedLine)}
                  title="Toggle Auto-Recovered line"
                >
                  <span className="dp-legend-dot green" />
                  <span>Auto-Recovered (46)</span>
                </button>
              </div>

              {/* Timeframe Buttons */}
              <div className="dp-trend-timeframe-btns">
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
          <div className="dp-trend-kpi-summary-row">
            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Total Period Disputes</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val red">{disputesList.length}</span>
                <span className="dp-trend-kpi-chip negative">0%</span>
              </div>
              <span className="dp-trend-kpi-sub">Across {new Set(disputesList.map((d: any) => d.company).filter(Boolean)).size} subsidiaries</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Resolved Disputes</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val green">{disputesList.filter((d: any) => String(d.status || '').toLowerCase().includes('resolv') || String(d.status || '').toLowerCase().includes('closed')).length}</span>
                <span className="dp-trend-kpi-chip positive">
                  {disputesList.length > 0
                    ? `${((disputesList.filter((d: any) => String(d.status || '').toLowerCase().includes('resolv') || String(d.status || '').toLowerCase().includes('closed')).length / disputesList.length) * 100).toFixed(1)}% Rate`
                    : '0.0% Rate'}
                </span>
              </div>
              <span className="dp-trend-kpi-sub">Resolved via operations review</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Value at Risk</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val">
                  ₹ {(disputesList.reduce((sum: number, d: any) => sum + (parseFloat(String(d.amount || d.disputedAmount || 0).replace(/[^0-9.]/g, '')) || 0), 0) / 10000000).toFixed(2)} Cr
                </span>
                <span className="dp-trend-kpi-chip blue">Live API</span>
              </div>
              <span className="dp-trend-kpi-sub">{new Set(disputesList.map((d: any) => d.reason || d.category).filter(Boolean)).size} active dispute categories</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val purple">0 hrs</span>
                <span className="dp-trend-kpi-chip positive">0%</span>
              </div>
              <span className="dp-trend-kpi-sub">Based on resolved disputes</span>
            </div>
          </div>

          {/* 3. Interactive SVG Trend Chart */}
          <div className="dp-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            <svg viewBox="0 0 800 190" className="dp-trend-svg" preserveAspectRatio="none">
              <defs>
                {/* Gradient for Raised area */}
                <linearGradient id="dpTrendGradRaised" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
                  <stop offset="70%" stopColor="#ef4444" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                </linearGradient>

                {/* Gradient for Resolved area */}
                <linearGradient id="dpTrendGradResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                  <stop offset="70%" stopColor="#10b981" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>

                {/* Shadow filters for lines */}
                <filter id="dpGlowRaised" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#ef4444" floodOpacity="0.28" />
                </filter>
                <filter id="dpGlowResolved" x="-20%" y="-20%" width="140%" height="140%">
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
                    fill="url(#dpTrendGradResolved)"
                  />
                  <path
                    d="M 75 144 C 142 144, 143 130, 210 130 C 277 130, 278 102, 345 102 C 412 102, 413 109, 480 109 C 547 109, 548 95, 615 95 C 680 95, 680 88, 745 88"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.2"
                    filter="url(#dpGlowResolved)"
                  />
                </>
              )}

              {/* 2. Raised / Failed Curve Area Fill & Stroke */}
              {showRaisedLine && (
                <>
                  <path
                    d="M 75 137 C 142 137, 143 116, 210 116 C 277 116, 278 88, 345 88 C 412 88, 413 102, 480 102 C 547 102, 548 81, 615 81 C 680 81, 680 67, 745 67 L 745 165 L 75 165 Z"
                    fill="url(#dpTrendGradRaised)"
                  />
                  <path
                    d="M 75 137 C 142 137, 143 116, 210 116 C 277 116, 278 88, 345 88 C 412 88, 413 102, 480 102 C 547 102, 548 81, 615 81 C 680 81, 680 67, 745 67"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.8"
                    filter="url(#dpGlowRaised)"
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
                        className="dp-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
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
                          className="dp-node-halo-resolved"
                        />
                        <circle
                          cx={d.x}
                          cy={d.yResolved}
                          r={isActive ? 5 : 3.5}
                          fill="#ffffff"
                          stroke="#10b981"
                          strokeWidth={isActive ? 3 : 2}
                          className="dp-node-circle-resolved"
                        />
                      </g>
                    )}

                    {/* Raised point circle node & badge (clickable) */}
                    {showRaisedLine && (
                      <g
                        className="dp-clickable-node"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                        }}
                      >
                        <circle
                          cx={d.x}
                          cy={d.yRaised}
                          r="16"
                          fill="transparent"
                        />

                        <circle
                          cx={d.x}
                          cy={d.yRaised}
                          r={isActive ? 11 : 0}
                          fill="#ef4444"
                          opacity={isActive ? 0.25 : 0}
                          className="dp-node-halo"
                        />

                        <circle
                          cx={d.x}
                          cy={d.yRaised}
                          r={isActive ? 6 : 4.5}
                          fill="#ffffff"
                          stroke="#ef4444"
                          strokeWidth={isActive ? 3.5 : 2.5}
                          className="dp-node-circle"
                        />

                        {/* Value Badge above node */}
                        <g transform={`translate(${d.x}, ${d.yRaised - 13})`}>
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
                            {d.raised}
                          </text>
                        </g>
                      </g>
                    )}

                    {/* X-axis Month Label (clickable) */}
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
                className="dp-chart-interactive-tooltip"
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${(monthlyTrendData[activeHoverPoint].x / 800) * 100}%`,
                  top: `${Math.max(5, (monthlyTrendData[activeHoverPoint].yRaised / 190) * 100 - 30)}%`,
                  transform: activeHoverPoint >= 4 ? 'translate(-102%, -8px)' : 'translate(12px, -8px)'
                }}
              >
                <div className="dp-tooltip-header">
                  <div className="dp-tooltip-title-wrap">
                    <span className="dp-tooltip-month">{monthlyTrendData[activeHoverPoint].month}</span>
                    <span className="dp-tooltip-badge">{monthlyTrendData[activeHoverPoint].rate} Resolved</span>
                  </div>
                  <button
                    type="button"
                    className="dp-tooltip-close-btn"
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
                <div className="dp-tooltip-body">
                  <div className="dp-tooltip-row">
                    <span className="dp-tooltip-dot red" />
                    <span className="dp-tooltip-label">Failed Transactions:</span>
                    <span className="dp-tooltip-val red">{monthlyTrendData[activeHoverPoint].raised}</span>
                  </div>
                  <div className="dp-tooltip-row">
                    <span className="dp-tooltip-dot green" />
                    <span className="dp-tooltip-label">Auto-Recovered:</span>
                    <span className="dp-tooltip-val green">{monthlyTrendData[activeHoverPoint].resolved}</span>
                  </div>
                  <div className="dp-tooltip-row">
                    <span className="dp-tooltip-dot blue" />
                    <span className="dp-tooltip-label">Value at Risk:</span>
                    <span className="dp-tooltip-val">{monthlyTrendData[activeHoverPoint].value}</span>
                  </div>
                  <div className="dp-tooltip-divider" />
                  <div className="dp-tooltip-footer-note">
                    Primary Cause: <strong>{monthlyTrendData[activeHoverPoint].topReason}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Bottom Analytical Key Insights Strip */}
          <div className="dp-trend-insights-footer">
            <div className="dp-trend-insight-item">
              <div className="dp-insight-icon-box amber">
                <AlertTriangle size={15} />
              </div>
              <div className="dp-insight-text">
                <span className="dp-insight-title">Peak Dispute Period</span>
                <p>
                  {(() => {
                    const peak = [...monthlyTrendData].sort((a, b) => b.raised - a.raised)[0];
                    return peak && peak.raised > 0
                      ? `${peak.raised} disputes raised in ${peak.month}.`
                      : 'No disputes recorded in this period.';
                  })()}
                </p>
              </div>
            </div>

            <div className="dp-trend-insight-item">
              <div className="dp-insight-icon-box green">
                <RotateCw size={15} />
              </div>
              <div className="dp-insight-text">
                <span className="dp-insight-title">
                  {(() => {
                    const resCount = disputesList.filter((d: any) => String(d.status || '').toLowerCase().includes('resolv') || String(d.status || '').toLowerCase().includes('closed')).length;
                    const pct = disputesList.length > 0 ? ((resCount / disputesList.length) * 100).toFixed(1) : '0.0';
                    return `${pct}% Resolution Rate`;
                  })()}
                </span>
                <p>
                  {(() => {
                    const resCount = disputesList.filter((d: any) => String(d.status || '').toLowerCase().includes('resolv') || String(d.status || '').toLowerCase().includes('closed')).length;
                    return `${resCount} of ${disputesList.length} disputes resolved.`;
                  })()}
                </p>
              </div>
            </div>

            <div className="dp-trend-insight-item">
              <div className="dp-insight-icon-box red">
                <AlertCircle size={15} />
              </div>
              <div className="dp-insight-text">
                <span className="dp-insight-title">Primary Dispute Drivers</span>
                <p>
                  {(() => {
                    const counts: Record<string, number> = {};
                    disputesList.forEach((d: any) => {
                      const r = d.reason || d.category || 'Other';
                      counts[r] = (counts[r] || 0) + 1;
                    });
                    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2);
                    if (top.length === 0) return 'No dispute drivers recorded.';
                    return top.map(([r, c]) => `${r} (${disputesList.length > 0 ? ((c / disputesList.length) * 100).toFixed(1) : '0.0'}%)`).join(' & ');
                  })()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Raise Dispute Modal */}
        {showRaiseModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <AlertCircle size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Raise New Dispute</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Log investor or counterparty dispute for resolution</p>
                  </div>
                </div>
                <button onClick={() => setShowRaiseModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const newDispute: any = {
                    id: Date.now(),
                    disputeId: `DSP-${Date.now().toString().slice(-6)}`,
                    type: raiseForm.type,
                    relatedId: raiseForm.relatedId,
                    investor: raiseForm.investor,
                    amount: `₹${(Number(raiseForm.amount) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    reason: raiseForm.reason || '-',
                    priority: raiseForm.priority,
                    status: raiseForm.status,
                    raisedOn: raiseForm.raisedOn,
                    targetResolution: raiseForm.targetResolution || '-',
                  };
                  try {
                    await (adminOperationsApi as any).createDispute?.(newDispute);
                  } catch (err) {
                    console.warn('Raise dispute API error:', err);
                  }
                  setDisputesList((prev) => [newDispute, ...prev]);
                  setShowRaiseModal(false);
                  setRaiseForm({
                    type: 'Trade Dispute',
                    relatedId: '',
                    investor: '',
                    amount: '',
                    reason: '',
                    priority: 'High',
                    status: 'Open',
                    raisedOn: new Date().toISOString().split('T')[0],
                    targetResolution: ''
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Dispute Type *</label>
                    <select value={raiseForm.type} onChange={(e) => setRaiseForm({ ...raiseForm, type: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Trade Dispute">Trade Dispute</option>
                      <option value="Payment Dispute">Payment Dispute</option>
                      <option value="Settlement Dispute">Settlement Dispute</option>
                      <option value="Transfer Dispute">Transfer Dispute</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Related ID *</label>
                    <input required type="text" value={raiseForm.relatedId} onChange={(e) => setRaiseForm({ ...raiseForm, relatedId: e.target.value })} placeholder="e.g. TRD-2026-0005" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Investor / Counterparty *</label>
                    <input required type="text" value={raiseForm.investor} onChange={(e) => setRaiseForm({ ...raiseForm, investor: e.target.value })} placeholder="Investor or counterparty name" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Amount (₹) *</label>
                    <input required type="number" min="0" step="0.01" value={raiseForm.amount} onChange={(e) => setRaiseForm({ ...raiseForm, amount: e.target.value })} placeholder="e.g. 50000" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Reason *</label>
                  <input required type="text" value={raiseForm.reason} onChange={(e) => setRaiseForm({ ...raiseForm, reason: e.target.value })} placeholder="e.g. Share delivery delay / Payment mismatch" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Priority *</label>
                    <select value={raiseForm.priority} onChange={(e) => setRaiseForm({ ...raiseForm, priority: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Status *</label>
                    <select value={raiseForm.status} onChange={(e) => setRaiseForm({ ...raiseForm, status: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Escalated">Escalated</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Raised On *</label>
                    <input required type="date" value={raiseForm.raisedOn} onChange={(e) => setRaiseForm({ ...raiseForm, raisedOn: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Target Resolution *</label>
                    <input required type="date" value={raiseForm.targetResolution} onChange={(e) => setRaiseForm({ ...raiseForm, targetResolution: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowRaiseModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Raise Dispute</button>
                </div>
              </form>
            </div>
          </div>
        )}
        <div className="dp-split-layout">
          {/* Left Container */}
          <div className="dp-left-container">
            {/* Horizontal Tabs */}
            <div className="dp-tabs-bar">
              <button
                className={`dp-tab-btn ${activeTab === 'All Disputes' ? 'active' : ''}`}
                onClick={() => setActiveTab('All Disputes')}
              >
                <FileText size={13} />
                <span>All Disputes</span>
              </button>

              <button
                className={`dp-tab-btn ${activeTab === 'Open' ? 'active' : ''}`}
                onClick={() => setActiveTab('Open')}
              >
                <Hourglass size={13} />
                <span>Open</span>
              </button>

              <button
                className={`dp-tab-btn ${activeTab === 'In Progress' ? 'active' : ''}`}
                onClick={() => setActiveTab('In Progress')}
              >
                <RefreshCw size={13} />
                <span>In Progress</span>
              </button>

              <button
                className={`dp-tab-btn ${activeTab === 'Resolved' ? 'active' : ''}`}
                onClick={() => setActiveTab('Resolved')}
              >
                <CheckCircle2 size={13} />
                <span>Resolved</span>
              </button>

              <button
                className={`dp-tab-btn ${activeTab === 'Escalated' ? 'active' : ''}`}
                onClick={() => setActiveTab('Escalated')}
              >
                <AlertCircle size={13} />
                <span>Escalated</span>
              </button>

              <button
                className={`dp-tab-btn ${activeTab === 'My Disputes' ? 'active' : ''}`}
                onClick={() => setActiveTab('My Disputes')}
              >
                <User size={13} />
                <span>My Disputes</span>
              </button>
            </div>

            {/* Toolbar */}
            <div className="dp-filter-toolbar">
              <div className="dp-search-input-box">
                <Search size={13} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search by dispute ID, investor, counterparty, trade ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="dp-filter-dropdown-btn">
                <span>{companyFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="dp-filter-dropdown-btn">
                <span>{typeFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="dp-filter-dropdown-btn">
                <span>{statusFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="dp-filter-dropdown-btn">
                <span>{priorityFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="dp-filter-dropdown-btn">
                <Calendar size={12} color="#64748b" />
                <span>From Date - To Date</span>
              </div>
            </div>

            {/* Main Table Card */}
            <div className="dp-table-card">
              <div className="dp-table-responsive-wrapper">
                <table className="dp-exact-table">
                  <thead>
                    <tr>
                      <th>Dispute ID</th>
                      <th>Type</th>
                      <th>Related ID</th>
                      <th>Investor / Counterparty</th>
                      <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                      <th>Reason</th>
                      <th style={{ textAlign: 'center' }}>Priority</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Raised On</th>
                      <th>Target Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDisputes.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No disputes found
                        </td>
                      </tr>
                    ) : (
                      filteredDisputes.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row) => {
                      const isSelected = selectedDisputeId === row.disputeId;

                      let typeClass = 'trade';
                      if (row.type === 'Payment Dispute') typeClass = 'payment';
                      else if (row.type === 'Settlement Dispute') typeClass = 'settlement';
                      else if (row.type === 'Transfer Dispute') typeClass = 'transfer';

                      const priorityClass = (row.priority || "Medium").toLowerCase();

                      let statusClass = 'open';
                      if (row.status === 'In Progress') statusClass = 'in-progress';
                      else if (row.status === 'Resolved') statusClass = 'resolved';
                      else if (row.status === 'Escalated') statusClass = 'escalated';

                      return (
                        <tr
                          key={row.id}
                          className={isDetailsOpen && selectedDisputeId === row.disputeId ? 'selected-row' : ''}
                          onClick={() => handleRowClick(row)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td
                            className="dp-code-col"
                            style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRowClick(row);
                            }}
                          >
                            {row.disputeId}
                          </td>
                          <td>
                            <span className={`dp-type-text ${typeClass}`}>{row.type}</span>
                          </td>
                          <td className="dp-code-col">{row.relatedId}</td>
                          <td>{row.investor}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.amount}</td>
                          <td>{(row as any).reason || '-'}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`dp-priority-pill ${priorityClass}`}>{row.priority}</span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`dp-status-pill ${statusClass}`}>{row.status}</span>
                          </td>
                          <td>{row.raisedOn}</td>
                          <td>{row.targetResolution}</td>
                        </tr>
                      );
                    }))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              {(() => {
                const totalItems = filteredDisputes.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="dp-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} disputes</span>
                    <div className="dp-page-controls">
                      <button className="dp-page-btn" title="Previous page" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))}>
                        <ChevronLeft size={13} />
                      </button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`dp-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="dp-page-btn" title="Next page" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}>
                        <ChevronRight size={13} />
                      </button>
                      <select className="dp-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                        <option value={10}>10 / page</option>
                        <option value={25}>25 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* UPPER 2-CARDS ROW (INSIDE LEFT CONTAINER, UNDER TABLE) */}
            {false && (
            <div className="dp-bottom-charts-row">
              {/* Card 1: Disputes by Type */}
              <div className="dp-bottom-chart-card">
                <div className="dp-chart-card-header">
                  <div className="dp-chart-card-title-wrap">
                    <div className="dp-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="dp-chart-card-title">Disputes by Type</h4>
                      <p className="dp-chart-card-subtitle">Distribution across transaction categories</p>
                    </div>
                  </div>
                  <span className="dp-chart-count-badge">36 Total</span>
                </div>

                <div className="dp-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="dp-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Trade: 36.1% (99.8) #ef4444 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="99.8 276.5"
                          strokeDashoffset="0"
                          className="dp-donut-slice"
                        />
                        {/* Settlement: 19.4% (53.6) #06b6d4 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#06b6d4"
                          strokeWidth="11"
                          strokeDasharray="53.6 276.5"
                          strokeDashoffset="-99.8"
                          className="dp-donut-slice"
                        />
                        {/* Transfer: 13.9% (38.4) #a855f7 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="11"
                          strokeDasharray="38.4 276.5"
                          strokeDashoffset="-153.4"
                          className="dp-donut-slice"
                        />
                        {/* Payment: 22.2% (61.4) #2563eb */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="11"
                          strokeDasharray="61.4 276.5"
                          strokeDashoffset="-191.8"
                          className="dp-donut-slice"
                        />
                        {/* Others: 8.3% (23.3) #ec4899 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ec4899"
                          strokeWidth="11"
                          strokeDasharray="23.3 276.5"
                          strokeDashoffset="-253.2"
                          className="dp-donut-slice"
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
                        36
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
                        DISPUTES
                      </text>
                    </svg>
                  </div>

                  {/* Right: Modern Structured Category Breakdown Rows */}
                  <div className="dp-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="dp-breakdown-card-row">
                        <div className="dp-breakdown-row-top">
                          <div className="dp-breakdown-lbl">
                            <span className="dp-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="dp-breakdown-name">{item.label}</span>
                          </div>
                          <div className="dp-breakdown-stat-group">
                            <span className="dp-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="dp-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        {/* Visual Progress Bar beneath row */}
                        <div className="dp-breakdown-track">
                          <div
                            className="dp-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Insight Pill */}
                <div className="dp-donut-footer-insight">
                  <span className="dp-donut-insight-dot" />
                  <span><strong>Trade & Settlement</strong> account for <strong>55.6%</strong> of all dispute cases.</span>
                </div>
              </div>

              {/* Card 2: Dispute Reasons */}
              <div className="dp-bottom-chart-card">
                <div className="dp-chart-card-header">
                  <div className="dp-chart-card-title-wrap">
                    <div className="dp-chart-card-icon-badge" style={{ background: '#fef2f2', color: '#ef4444' }}>
                      <AlertCircle size={14} />
                    </div>
                    <div>
                      <h4 className="dp-chart-card-title">Dispute Reasons</h4>
                      <p className="dp-chart-card-subtitle">Root cause breakdown across 36 disputes</p>
                    </div>
                  </div>
                  <span className="dp-chart-count-badge">8 Reasons</span>
                </div>

                <div className="dp-reasons-list">
                  {disputeReasons.map((item, idx) => (
                    <div key={idx} className="dp-reason-bar-item">
                      <span className="dp-reason-name" title={item.reason}>{item.reason}</span>
                      <div className="dp-bar-track-wrap">
                        <div
                          className="dp-bar-fill"
                          style={{ width: `${item.widthPct}%` }}
                        />
                      </div>
                      <span className="dp-reason-stat">
                        {item.count} ({item.pct})
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Insight Pill */}
                <div className="dp-donut-footer-insight">
                  <span className="dp-donut-insight-dot" style={{ backgroundColor: '#ef4444' }} />
                  <span><strong>Share delivery & debit</strong> issues account for <strong>52.8%</strong> of all disputes.</span>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Right Container: Collapsible Dispute Details */}
          {isDetailsOpen && currentDispute && currentDispute.disputeId && (
            <aside className="dp-details-panel">
              {/* Header with Close ✕ */}
              <div className="dp-details-header">
                <h3>Dispute Details</h3>
                <button
                  className="dp-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details Panel"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div className="dp-details-content-body">
                {/* Profile Card */}
                <div className="dp-details-summary-card">
                  <div className="dp-avatar-badge">
                    <div className="dp-avatar-large">DP</div>
                    <div>
                      <div className="dp-tx-id-title">{currentDispute.disputeId}</div>
                      <div className="dp-tx-type-subtitle">{currentDispute.type}</div>
                      <div className="dp-created-time-text">Raised on {currentDispute.raisedTime}</div>
                    </div>
                  </div>
                  <div>
                    <span className={`dp-status-pill ${(currentDispute.status || 'Open').toLowerCase().replace(' ', '-')}`}>
                      {currentDispute.status}
                    </span>
                  </div>
                </div>

                {/* Drawer Tabs */}
                <div className="dp-details-tabs-bar">
                  <button
                    className={`dp-detail-tab ${activeDetailTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('details')}
                  >
                    Details
                  </button>
                  <button
                    className={`dp-detail-tab ${activeDetailTab === 'timeline' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('timeline')}
                  >
                    Timeline
                  </button>
                  <button
                    className={`dp-detail-tab ${activeDetailTab === 'documents' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('documents')}
                  >
                    Documents
                  </button>
                  <button
                    className={`dp-detail-tab ${activeDetailTab === 'related' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('related')}
                  >
                    Related Transactions
                  </button>
                </div>

                {/* Section 1: Dispute Information */}
                <div className="dp-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Dispute Information</span>
                </div>
                <table className="dp-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Dispute ID</td>
                      <td className="value-td">{currentDispute.disputeId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Type</td>
                      <td className="value-td">{currentDispute.type}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Related Trade ID</td>
                      <td className="value-td">{currentDispute.relatedId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Investor</td>
                      <td className="value-td">{currentDispute.investor}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Counterparty</td>
                      <td className="value-td">{currentDispute.counterparty}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Amount (₹)</td>
                      <td className="value-td">{currentDispute.amount}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Priority</td>
                      <td className="value-td">
                        <span className={`dp-priority-pill ${(currentDispute.priority || 'Medium').toLowerCase()}`}>
                          {currentDispute.priority}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        <span className={`dp-status-pill ${(currentDispute.status || 'Open').toLowerCase().replace(' ', '-')}`}>
                          {currentDispute.status}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Raised On</td>
                      <td className="value-td">{currentDispute.raisedTime}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Target Resolution</td>
                      <td className="value-td">{currentDispute.targetResolution}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Assigned To</td>
                      <td className="value-td">{currentDispute.assignedTo}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Description</td>
                      <td className="value-td" style={{ fontSize: '10px', lineHeight: 1.35 }}>{currentDispute.description}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 2: Current Stage */}
                <div className="dp-section-title" style={{ marginTop: '10px' }}>
                  <Calendar size={13} color="#2563eb" />
                  <span>Current Stage</span>
                </div>
                <table className="dp-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Stage</td>
                      <td className="value-td">{currentDispute.stage}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Days Elapsed</td>
                      <td className="value-td">{currentDispute.daysElapsed}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Days Remaining</td>
                      <td className="value-td">{currentDispute.daysRemaining}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 3: Related Information */}
                <div className="dp-section-title" style={{ marginTop: '10px' }}>
                  <Layers size={13} color="#2563eb" />
                  <span>Related Information</span>
                </div>
                <table className="dp-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Related Transactions</td>
                      <td className="value-td">
                        {currentDispute.relatedTransactions !== '-' ? (
                          <span>
                            {currentDispute.relatedTransactions.replace('View', '')}
                            <span className="dp-view-link">View</span>
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Related Settlements</td>
                      <td className="value-td">
                        {currentDispute.relatedSettlements !== '-' ? (
                          <span>
                            {currentDispute.relatedSettlements.replace('View', '')}
                            <span className="dp-view-link">View</span>
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Related Payments</td>
                      <td className="value-td">
                        {currentDispute.relatedPayments !== '-' ? (
                          <span>
                            {currentDispute.relatedPayments.replace('View', '')}
                            <span className="dp-view-link">View</span>
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Section 4: Dispute Actions */}
              <div className="dp-section-title" style={{ marginTop: '10px' }}>
                <Zap size={13} color="#2563eb" />
                <span>Dispute Actions</span>
              </div>
              <div className="dp-action-buttons-footer">
                <div className="dp-btn-row-dual">
                  <button className="dp-btn-update">Update</button>
                  <button className="dp-btn-assign">Assign</button>
                </div>
                <div className="dp-btn-row-trio">
                  <button className="dp-btn-escalate">⚡ Escalate</button>
                  <button className="dp-btn-resolve">✓ Resolve</button>
                  <button className="dp-btn-more">
                    <span>More</span>
                    <ChevronDown size={11} />
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
};

export default Disputes;
