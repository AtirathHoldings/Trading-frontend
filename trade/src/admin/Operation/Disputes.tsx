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
  User,
  Plus
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/Disputes.css';

interface DisputeItem {
  id: number;
  disputeId: string;
  type: 'Trade Dispute' | 'Payment Dispute' | 'Settlement Dispute' | 'Transfer Dispute' | string;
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

// Builds a smooth bezier path through the given points
const smoothPath = (pts: { x: number; y: number }[]) =>
  pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = pts[i - 1];
    const mx = (prev.x + p.x) / 2;
    return `${acc} C ${mx} ${prev.y}, ${mx} ${p.y}, ${p.x} ${p.y}`;
  }, '');

const CIRC = 2 * Math.PI * 44;

export const Disputes: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All Disputes' | 'Open' | 'In Progress' | 'Resolved' | 'Escalated' | 'My Disputes'>('All Disputes');
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>('');
  const [activeDetailTab, setActiveDetailTab] = useState<'details' | 'timeline' | 'documents' | 'related'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
  const [typeFilter, setTypeFilter] = useState<string>('All Dispute Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [priorityFilter, setPriorityFilter] = useState<string>('Priority');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Bottom Trend State
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showRaisedLine, setShowRaisedLine] = useState<boolean>(true);
  const [showResolvedLine, setShowResolvedLine] = useState<boolean>(true);

  const [disputesList, setDisputesList] = useState<DisputeItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getDisputes(statusFilter, priorityFilter).then((data: any) => {
      const items = Array.isArray(data?.disputes) ? data.disputes : (Array.isArray(data) ? data : []);
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((d: any, idx: number) => ({
            id: d.id || d.number || idx + 1,
            disputeId: d.disputeId || '-',
            type: d.type || 'Others',
            relatedId: d.relatedId || '-',
            investor: d.investor || (d.investorOrCounterparty ? d.investorOrCounterparty.split(' / ')[0] : '-'),
            counterparty: d.counterparty || (d.investorOrCounterparty && d.investorOrCounterparty.includes(' / ') ? d.investorOrCounterparty.split(' / ')[1] : '-'),
            amount: typeof d.amount === 'number' ? d.amount.toLocaleString('en-IN') : (d.amount || '-'),
            priority: d.priority || 'Low',
            status: d.status || 'Open',
            raisedOn: d.raisedOn || '-',
            raisedTime: d.raisedTime || d.raisedOn || '-',
            targetResolution: d.targetResolution || '-',
            assignedTo: d.assignedTo || '-',
            description: d.description || '-',
            stage: d.stage || '-',
            daysElapsed: d.daysElapsed || '-',
            daysRemaining: d.daysRemaining || '-',
            relatedTransactions: d.relatedTransactions || '-',
            relatedSettlements: d.relatedSettlements || '-',
            relatedPayments: d.relatedPayments || '-',
            myDispute: !!d.myDispute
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

  // Filtering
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
      const q = (searchQuery || '').toLowerCase();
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

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredDisputes.length / pageSize));
  const pagedDisputes = filteredDisputes.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const startIdx = filteredDisputes.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, filteredDisputes.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, typeFilter, statusFilter, priorityFilter, pageSize]);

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

  // Top KPI Counts
  const kpiCounts = useMemo(() => {
    return {
      total: disputesList.length,
      open: disputesList.filter(d => d.status === 'Open').length,
      inProgress: disputesList.filter(d => d.status === 'In Progress').length,
      resolved: disputesList.filter(d => d.status === 'Resolved').length,
      escalated: disputesList.filter(d => d.status === 'Escalated').length,
    };
  }, [disputesList]);

  // Card 1: Donut breakdown
  const donutBreakdown = useMemo(() => {
    const total = disputesList.length;
    if (total === 0) return [];
    const types = ['Trade Dispute', 'Settlement Dispute', 'Transfer Dispute', 'Payment Dispute', 'Others'];
    const known = types.slice(0, 4);
    const colors: Record<string, { color: string; bg: string }> = {
      'Trade Dispute': { color: '#ef4444', bg: '#fee2e2' },
      'Settlement Dispute': { color: '#06b6d4', bg: '#cffafe' },
      'Transfer Dispute': { color: '#a855f7', bg: '#f3e8ff' },
      'Payment Dispute': { color: '#2563eb', bg: '#dbeafe' },
      'Others': { color: '#ec4899', bg: '#fce7f3' }
    };
    return types.map(t => {
      const count = disputesList.filter(d => d.type === t || (t === 'Others' && !known.includes(d.type))).length;
      const pct = ((count / total) * 100).toFixed(1) + '%';
      return { label: t, count, pct, color: colors[t].color, bg: colors[t].bg };
    });
  }, [disputesList]);

  const donutSlices = useMemo(() => {
    const total = disputesList.length;
    let offset = 0;
    return donutBreakdown.map(item => {
      const len = total ? (item.count / total) * CIRC : 0;
      const slice = { ...item, len, offset };
      offset += len;
      return slice;
    });
  }, [donutBreakdown, disputesList.length]);

  const typeInsight = useMemo(() => {
    if (donutBreakdown.length === 0) return null;
    const top2 = [...donutBreakdown].sort((a, b) => b.count - a.count).slice(0, 2).filter(i => i.count > 0);
    if (top2.length === 0) return null;
    const sum = top2.reduce((s, i) => s + i.count, 0);
    return {
      names: top2.map(i => i.label.replace(' Dispute', '')).join(' & '),
      pct: ((sum / disputesList.length) * 100).toFixed(1) + '%'
    };
  }, [donutBreakdown, disputesList.length]);

  // Card 2: Root cause breakdown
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
  }, [disputesList]);

  // Trend data derived from real disputes (uses raisedOn date)
  const trend = useMemo(() => {
    const map = new Map<string, { date: Date; raised: number; resolved: number }>();
    disputesList.forEach(d => {
      const dt = new Date(d.raisedOn);
      if (isNaN(dt.getTime())) return;
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const e = map.get(key) || { date: new Date(dt.getFullYear(), dt.getMonth(), 1), raised: 0, resolved: 0 };
      e.raised++;
      if (d.status === 'Resolved') e.resolved++;
      map.set(key, e);
    });

    let rows = Array.from(map.values()).sort((a, b) => a.date.getTime() - b.date.getTime());
    if (trendTimeframe === 'ytd') rows = rows.filter(r => r.date.getFullYear() === new Date().getFullYear());
    else rows = rows.slice(trendTimeframe === '6m' ? -6 : -12);

    const maxVal = Math.max(...rows.map(r => r.raised), 0);
    const maxY = Math.max(4, Math.ceil(maxVal / 4) * 4);
    const step = rows.length > 1 ? 670 / (rows.length - 1) : 0;

    const data = rows.map((r, i) => {
      const x = rows.length > 1 ? 75 + i * step : 410;
      return {
        month: r.date.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
        raised: r.raised,
        resolved: r.resolved,
        rate: r.raised ? ((r.resolved / r.raised) * 100).toFixed(1) + '%' : '0%',
        x,
        yRaised: 165 - (r.raised / maxY) * 140,
        yResolved: 165 - (r.resolved / maxY) * 140
      };
    });

    const raisedLine = smoothPath(data.map(d => ({ x: d.x, y: d.yRaised })));
    const resolvedLine = smoothPath(data.map(d => ({ x: d.x, y: d.yResolved })));
    const area = (line: string) =>
      data.length ? `${line} L ${data[data.length - 1].x} 165 L ${data[0].x} 165 Z` : '';

    const totalRaised = data.reduce((s, d) => s + d.raised, 0);
    const totalResolved = data.reduce((s, d) => s + d.resolved, 0);
    const peak = data.reduce(
      (m, d) => (d.raised > (m?.raised ?? -1) ? d : m),
      null as null | (typeof data)[0]
    );
    const avgNum = data.length ? totalRaised / data.length : 0;

    return {
      data,
      maxY,
      raisedLine,
      resolvedLine,
      raisedArea: area(raisedLine),
      resolvedArea: area(resolvedLine),
      totalRaised,
      totalResolved,
      rate: totalRaised ? ((totalResolved / totalRaised) * 100).toFixed(1) + '%' : '0%',
      avg: avgNum.toFixed(1),
      avgY: 165 - (avgNum / maxY) * 140,
      peak
    };
  }, [disputesList, trendTimeframe]);

  const monthlyTrendData = trend.data;
  const hover = activeHoverPoint !== null ? monthlyTrendData[activeHoverPoint] : null;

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
            <button className="dp-raise-btn">
              <Plus size={14} strokeWidth={2.5} />
              <span>Raise Dispute</span>
            </button>
          </div>
        </div>

        {/* Top 6 KPI Cards Strip */}
        <div className="dp-kpi-strip">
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
          </div>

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
          </div>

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
          </div>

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
          </div>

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
          </div>

          <div className="dp-metric-card">
            <div className="dp-metric-top-row">
              <div className="dp-circle-avatar indigo">
                <Clock size={15} strokeWidth={2.2} />
              </div>
              <div className="dp-metric-text-group">
                <span className="dp-metric-lbl">Avg. Resolution Time</span>
                <span className="dp-metric-val">-</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Two-Panel Split Layout */}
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
                      <th style={{ width: '26px' }}>#</th>
                      <th>Dispute ID</th>
                      <th>Type</th>
                      <th>Related ID</th>
                      <th>Investor / Counterparty</th>
                      <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                      <th style={{ textAlign: 'center' }}>Priority</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Raised On</th>
                      <th>Target Resolution</th>
                      <th style={{ width: '30px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedDisputes.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No disputes found
                        </td>
                      </tr>
                    ) : (
                      pagedDisputes.map((row) => {
                        let typeClass = 'trade';
                        if (row.type === 'Payment Dispute') typeClass = 'payment';
                        else if (row.type === 'Settlement Dispute') typeClass = 'settlement';
                        else if (row.type === 'Transfer Dispute') typeClass = 'transfer';

                        const priorityClass = (row.priority || 'Low').toLowerCase();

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
                            <td>{row.id}</td>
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
                            <td style={{ textAlign: 'center' }}>
                              <span className={`dp-priority-pill ${priorityClass}`}>{row.priority}</span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`dp-status-pill ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>{row.raisedOn}</td>
                            <td>{row.targetResolution}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="dp-action-dots-btn" title="Actions" onClick={(e) => e.stopPropagation()}>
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
              <div className="dp-pagination-bar">
                <span>Showing {startIdx} to {endIdx} of {filteredDisputes.length} disputes</span>

                <div className="dp-page-controls">
                  <button
                    className="dp-page-btn"
                    title="Previous page"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    <ChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`dp-page-btn ${currentPage === p ? 'active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className="dp-page-btn"
                    title="Next page"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    <ChevronRight size={13} />
                  </button>

                  <select
                    className="dp-page-size-select"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2-CARDS ROW (INSIDE LEFT CONTAINER, UNDER TABLE) */}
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
                  <span className="dp-chart-count-badge">{kpiCounts.total} Total</span>
                </div>

                <div className="dp-donut-layout">
                  {/* Left: Donut Visual */}
                  <div className="dp-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {donutSlices.filter(s => s.count > 0).map(s => (
                          <circle
                            key={s.label}
                            cx="60"
                            cy="60"
                            r="44"
                            fill="none"
                            stroke={s.color}
                            strokeWidth="11"
                            strokeDasharray={`${s.len} ${CIRC}`}
                            strokeDashoffset={-s.offset}
                            className="dp-donut-slice"
                          />
                        ))}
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
                        {kpiCounts.total}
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

                  {/* Right: Category Breakdown Rows */}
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

                {typeInsight && (
                  <div className="dp-donut-footer-insight">
                    <span className="dp-donut-insight-dot" />
                    <span>
                      <strong>{typeInsight.names}</strong> account for <strong>{typeInsight.pct}</strong> of all dispute cases.
                    </span>
                  </div>
                )}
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
                      <p className="dp-chart-card-subtitle">{`Root cause breakdown across ${kpiCounts.total} disputes`}</p>
                    </div>
                  </div>
                  <span className="dp-chart-count-badge">{disputeReasons.length} Reasons</span>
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

                {disputeReasons[0] && (
                  <div className="dp-donut-footer-insight">
                    <span className="dp-donut-insight-dot" style={{ backgroundColor: '#ef4444' }} />
                    <span>
                      Top reason: <strong>{disputeReasons[0].reason}</strong> — <strong>{disputeReasons[0].pct}</strong> of all disputes.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Container: Collapsible Dispute Details */}
          {isDetailsOpen && currentDispute && currentDispute.disputeId && (
            <aside className="dp-details-panel">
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
                        <span className={`dp-priority-pill ${(currentDispute.priority || 'Low').toLowerCase()}`}>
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

        {/* BOTTOM FULL TREND CARD (100% FULL WIDTH) */}
        <div className="dp-bottom-full-trend-card">
          {/* 1. Header */}
          <div className="dp-trend-card-top-header">
            <div className="dp-trend-title-group">
              <div className="dp-trend-icon-circle">
                <TrendingUp size={16} color="#2563eb" />
              </div>
              <div className="dp-trend-title-text">
                <h3>Disputes Trend Analysis</h3>
                <p>Monthly trajectory of raised disputes vs. resolved disputes</p>
              </div>
            </div>

            <div className="dp-trend-header-controls">
              <div className="dp-trend-legend-group">
                <button
                  type="button"
                  className={`dp-trend-legend-pill ${showRaisedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowRaisedLine(!showRaisedLine)}
                  title="Toggle Raised Disputes line"
                >
                  <span className="dp-legend-dot red" />
                  <span>Raised Disputes ({trend.totalRaised})</span>
                </button>
                <button
                  type="button"
                  className={`dp-trend-legend-pill ${showResolvedLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedLine(!showResolvedLine)}
                  title="Toggle Resolved line"
                >
                  <span className="dp-legend-dot green" />
                  <span>Resolved ({trend.totalResolved})</span>
                </button>
              </div>

              <div className="dp-trend-timeframe-btns">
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

          {/* 2. Summary KPI Row */}
          <div className="dp-trend-kpi-summary-row">
            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Total Raised</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val red">{trend.totalRaised}</span>
              </div>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Resolved</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val green">{trend.totalResolved}</span>
                <span className="dp-trend-kpi-chip positive">{trend.rate} Rate</span>
              </div>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Avg. Raised / Month</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val">{trend.avg}</span>
              </div>
            </div>
          </div>

          {/* 3. Interactive SVG Trend Chart */}
          <div className="dp-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            {monthlyTrendData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b', fontSize: '12px' }}>
                No trend data available
              </div>
            ) : (
              <svg viewBox="0 0 800 190" className="dp-trend-svg" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dpTrendGradRaised" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
                    <stop offset="70%" stopColor="#ef4444" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                  </linearGradient>

                  <linearGradient id="dpTrendGradResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                    <stop offset="70%" stopColor="#10b981" stopOpacity="0.03" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>

                  <filter id="dpGlowRaised" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#ef4444" floodOpacity="0.28" />
                  </filter>
                  <filter id="dpGlowResolved" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#10b981" floodOpacity="0.22" />
                  </filter>
                </defs>

                {/* Horizontal Grid lines */}
                <line x1="50" y1="25" x2="770" y2="25" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="28" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY}</text>

                <line x1="50" y1="60" x2="770" y2="60" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="63" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.75}</text>

                <line x1="50" y1="95" x2="770" y2="95" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="98" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.5}</text>

                <line x1="50" y1="130" x2="770" y2="130" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="133" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.25}</text>

                {/* Baseline */}
                <line x1="50" y1="165" x2="770" y2="165" stroke="#e2e8f0" strokeWidth="1.2" />
                <text x="42" y="168" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">0</text>

                {/* Average reference line (dynamic) */}
                <line x1="50" y1={trend.avgY} x2="770" y2={trend.avgY} stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="1" />
                <text x="765" y={trend.avgY - 4} fontSize="7" fill="#64748b" textAnchor="end" fontWeight="600">
                  Avg {trend.avg} / mo
                </text>

                {/* Y-axis title */}
                <text x="14" y="95" fontSize="7.5" fill="#64748b" fontWeight="600" transform="rotate(-90 14,95)" textAnchor="middle">
                  Number of Disputes
                </text>

                {/* Active Hover Column Guideline */}
                {hover && (
                  <line
                    x1={hover.x}
                    y1="25"
                    x2={hover.x}
                    y2="165"
                    stroke="#3b82f6"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity="0.8"
                  />
                )}

                {/* Resolved Curve */}
                {showResolvedLine && (
                  <>
                    <path d={trend.resolvedArea} fill="url(#dpTrendGradResolved)" />
                    <path
                      d={trend.resolvedLine}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.2"
                      filter="url(#dpGlowResolved)"
                    />
                  </>
                )}

                {/* Raised Curve */}
                {showRaisedLine && (
                  <>
                    <path d={trend.raisedArea} fill="url(#dpTrendGradRaised)" />
                    <path
                      d={trend.raisedLine}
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
                      {showResolvedLine && (
                        <g
                          className="dp-clickable-node"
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

                      {showRaisedLine && (
                        <g
                          className="dp-clickable-node"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                          }}
                        >
                          <circle cx={d.x} cy={d.yRaised} r="16" fill="transparent" />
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

                          <g transform={`translate(${d.x}, ${d.yRaised - 13})`}>
                            <rect
                              x="-11"
                              y="-9"
                              width="22"
                              height="13"
                              rx="3.5"
                              fill={isActive ? '#dc2626' : '#ffffff'}
                              stroke={isActive ? '#dc2626' : '#fca5a5'}
                              strokeWidth="1"
                            />
                            <text
                              x="0"
                              y="0.5"
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="8"
                              fontWeight="800"
                              fill={isActive ? '#ffffff' : '#dc2626'}
                            >
                              {d.raised}
                            </text>
                          </g>
                        </g>
                      )}

                      {/* X-axis Month Label */}
                      <text
                        x={d.x}
                        y="180"
                        fontSize="8"
                        fontWeight={isActive ? '800' : '600'}
                        fill={isActive ? '#1d4ed8' : '#64748b'}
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
            )}

            {/* Floating Tooltip */}
            {hover && activeHoverPoint !== null && (
              <div
                className="dp-chart-interactive-tooltip"
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${(hover.x / 800) * 100}%`,
                  top: `${Math.max(5, (hover.yRaised / 190) * 100 - 30)}%`,
                  transform: activeHoverPoint >= 4 ? 'translate(-102%, -8px)' : 'translate(12px, -8px)'
                }}
              >
                <div className="dp-tooltip-header">
                  <div className="dp-tooltip-title-wrap">
                    <span className="dp-tooltip-month">{hover.month}</span>
                    <span className="dp-tooltip-badge">{hover.rate} Resolved</span>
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
                    <span className="dp-tooltip-label">Raised Disputes:</span>
                    <span className="dp-tooltip-val red">{hover.raised}</span>
                  </div>
                  <div className="dp-tooltip-row">
                    <span className="dp-tooltip-dot green" />
                    <span className="dp-tooltip-label">Resolved:</span>
                    <span className="dp-tooltip-val green">{hover.resolved}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Insights Strip (real data only) */}
          {trend.peak && (
            <div className="dp-trend-insights-footer">
              <div className="dp-trend-insight-item">
                <div className="dp-insight-icon-box amber">
                  <AlertTriangle size={15} />
                </div>
                <div className="dp-insight-text">
                  <span className="dp-insight-title">Peak Month: {trend.peak.month}</span>
                  <p>{trend.peak.raised} disputes were raised in this month.</p>
                </div>
              </div>

              <div className="dp-trend-insight-item">
                <div className="dp-insight-icon-box green">
                  <RotateCw size={15} />
                </div>
                <div className="dp-insight-text">
                  <span className="dp-insight-title">{trend.rate} Resolution Rate</span>
                  <p>{trend.totalResolved} of {trend.totalRaised} disputes have been resolved.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Disputes;
