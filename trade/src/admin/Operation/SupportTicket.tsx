import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MoreVertical,
  AlertTriangle,
  BarChart3,
  X,
  FileText,
  Clock,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  CheckCircle,
  PieChart,
  Layers,
  User,
  Plus,
  MessageSquare
} from 'lucide-react';
import Header from '../../components/Header';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/SupportTicket.css';

interface TicketItem {
  id: number;
  ticketId: string;
  subject: string;
  category: string;
  company: string;
  raisedBy: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Escalated' | 'Closed';
  raisedOn: string;
  raisedTime: string;
  expectedResolution: string;
  assignedTo: string;
  description: string;
  slaTarget: string;
  timeElapsed: string;
  timeRemaining: string;
  relatedTrade?: string;
  relatedSettlement?: string;
  relatedTransfer?: string;
  myTicket?: boolean;
  remarks?: string;
  attachments?: string;
  sourceChannel?: string;
  escalationTier?: string;
  lastUpdated?: string;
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

export const SupportTicket: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All Tickets' | 'Open' | 'In Progress' | 'Resolved' | 'Closed' | 'My Tickets'>('All Tickets');
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [activeDetailTab, setActiveDetailTab] = useState<'details' | 'comments' | 'attachments' | 'activity'>('details');
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
  const [categoryFilter, setCategoryFilter] = useState<string>('All Categories');
  const [priorityFilter, setPriorityFilter] = useState<string>('All Priorities');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Bottom Trend State
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showRaisedBars, setShowRaisedBars] = useState<boolean>(true);
  const [showResolvedBars, setShowResolvedBars] = useState<boolean>(true);
  const [showSlaLine, setShowSlaLine] = useState<boolean>(true);

  const leftContainerRef = useRef<HTMLDivElement>(null);
  const [detailsPanelHeight, setDetailsPanelHeight] = useState<number | undefined>(undefined);

  const [ticketsList, setTicketsList] = useState<TicketItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminOperationsApi.getSupportTickets(statusFilter, priorityFilter).then((data: any) => {
      const items = Array.isArray(data?.tickets) ? data.tickets : (Array.isArray(data) ? data : []);
      if (isMounted) {
        if (items.length > 0) {
          const mapped = items.map((t: any, idx: number) => ({
            id: t.id || t.number || idx + 1,
            ticketId: t.ticketId || '-',
            subject: t.subject || '-',
            category: t.category || 'Others',
            company: t.company || '-',
            raisedBy: t.raisedBy || '-',
            priority: t.priority || 'Low',
            status: t.status || 'Open',
            raisedOn: t.raisedOn || '-',
            raisedTime: t.raisedTime || t.raisedOn || '-',
            expectedResolution: t.expectedResolution || '-',
            assignedTo: t.assignedTo || '-',
            description: t.description || '-',
            slaTarget: t.slaTarget || '-',
            timeElapsed: t.timeElapsed || '-',
            timeRemaining: t.timeRemaining || '-',
            relatedTrade: t.relatedTrade || '-',
            relatedSettlement: t.relatedSettlement || '-',
            relatedTransfer: t.relatedTransfer || '-',
            myTicket: !!t.myTicket,
            remarks: t.remarks || '-',
            attachments: t.attachments || '-',
            sourceChannel: t.sourceChannel || '-',
            escalationTier: t.escalationTier || '-',
            lastUpdated: t.lastUpdated || '-'
          }));
          setTicketsList(mapped);
        } else {
          setTicketsList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setTicketsList([]);
    });
    return () => { isMounted = false; };
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    if (!leftContainerRef.current) return;
    const updateHeight = () => {
      if (leftContainerRef.current) {
        setDetailsPanelHeight(leftContainerRef.current.offsetHeight);
      }
    };
    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(leftContainerRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Selected item object
  const currentTicket = selectedTicketId
    ? (ticketsList.find(t => t.ticketId === selectedTicketId) || null)
    : null;

  // Filtering
  const filteredTickets = ticketsList.filter(t => {
    if (activeTab === 'Open' && t.status !== 'Open') return false;
    if (activeTab === 'In Progress' && t.status !== 'In Progress') return false;
    if (activeTab === 'Resolved' && t.status !== 'Resolved') return false;
    if (activeTab === 'Closed' && t.status !== 'Closed') return false;
    if (activeTab === 'My Tickets' && !t.myTicket) return false;

    if (companyFilter !== 'All Companies' && t.company !== companyFilter) return false;
    if (categoryFilter !== 'All Categories' && t.category !== categoryFilter) return false;
    if (priorityFilter !== 'All Priorities' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'All Status' && t.status !== statusFilter) return false;

    if (searchQuery.trim() !== '') {
      const q = (searchQuery || '').toLowerCase();
      const match =
        (t.ticketId || '').toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.company || '').toLowerCase().includes(q) ||
        (t.raisedBy || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const pagedTickets = filteredTickets.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const startIdx = filteredTickets.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, filteredTickets.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, companyFilter, categoryFilter, priorityFilter, statusFilter, pageSize]);

  const handleRowClick = (item: TicketItem) => {
    setSelectedTicketId(item.ticketId);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsDetailsOpen(false);
    setSelectedTicketId('');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCompanyFilter('All Companies');
    setCategoryFilter('All Categories');
    setPriorityFilter('All Priorities');
    setStatusFilter('All Status');
    setActiveTab('All Tickets');
  };

  // Top KPI counts
  const kpiCounts = useMemo(() => {
    return {
      total: ticketsList.length,
      open: ticketsList.filter(t => t.status === 'Open').length,
      inProgress: ticketsList.filter(t => t.status === 'In Progress').length,
      resolved: ticketsList.filter(t => t.status === 'Resolved').length,
      closed: ticketsList.filter(t => t.status === 'Closed').length,
    };
  }, [ticketsList]);

  // Card 1: Donut breakdown
  const donutBreakdown = useMemo(() => {
    const total = ticketsList.length;
    if (total === 0) return [];
    const types = ['Trade', 'Settlement', 'Transfer', 'Payment', 'Compliance', 'Reporting', 'User Management', 'Others'];
    const known = types.slice(0, 7);
    const colors: Record<string, { color: string; bg: string }> = {
      'Trade': { color: '#ef4444', bg: '#fee2e2' },
      'Settlement': { color: '#06b6d4', bg: '#cffafe' },
      'Transfer': { color: '#a855f7', bg: '#f3e8ff' },
      'Payment': { color: '#2563eb', bg: '#dbeafe' },
      'Compliance': { color: '#f59e0b', bg: '#fef3c7' },
      'Reporting': { color: '#10b981', bg: '#dcfce7' },
      'User Management': { color: '#6366f1', bg: '#e0e7ff' },
      'Others': { color: '#ec4899', bg: '#fce7f3' }
    };
    return types.map(t => {
      const count = ticketsList.filter(item => item.category === t || (t === 'Others' && !known.includes(item.category))).length;
      const pct = ((count / total) * 100).toFixed(1) + '%';
      return { label: t, count, pct, color: colors[t].color, bg: colors[t].bg };
    });
  }, [ticketsList]);

  const donutSlices = useMemo(() => {
    const total = ticketsList.length;
    let offset = 0;
    return donutBreakdown.map(item => {
      const len = total ? (item.count / total) * CIRC : 0;
      const slice = { ...item, len, offset };
      offset += len;
      return slice;
    });
  }, [donutBreakdown, ticketsList.length]);

  const typeInsight = useMemo(() => {
    if (donutBreakdown.length === 0) return null;
    const top2 = [...donutBreakdown].sort((a, b) => b.count - a.count).slice(0, 2).filter(i => i.count > 0);
    if (top2.length === 0) return null;
    const sum = top2.reduce((s, i) => s + i.count, 0);
    return {
      names: top2.map(i => i.label).join(' & '),
      pct: ((sum / ticketsList.length) * 100).toFixed(1) + '%'
    };
  }, [donutBreakdown, ticketsList.length]);

  // Card 2: Ticket root causes
  const ticketRootCauses = useMemo(() => {
    const total = ticketsList.length;
    if (total === 0) return [];
    const counts: Record<string, number> = {};
    ticketsList.forEach(item => {
      const cat = item.subject || item.category || 'Others';
      counts[cat] = (counts[cat] || 0) + 1;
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
  }, [ticketsList]);

  // Trend data derived from real tickets (uses raisedOn date)
  const trend = useMemo(() => {
    const map = new Map<string, { date: Date; raised: number; resolved: number; cats: Record<string, number> }>();
    ticketsList.forEach(t => {
      const dt = new Date(t.raisedOn);
      if (isNaN(dt.getTime())) return;
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const e = map.get(key) || { date: new Date(dt.getFullYear(), dt.getMonth(), 1), raised: 0, resolved: 0, cats: {} };
      e.raised++;
      if (t.status === 'Resolved' || t.status === 'Closed') e.resolved++;
      e.cats[t.category] = (e.cats[t.category] || 0) + 1;
      map.set(key, e);
    });

    let rows = Array.from(map.values()).sort((a, b) => a.date.getTime() - b.date.getTime());
    if (trendTimeframe === 'ytd') rows = rows.filter(r => r.date.getFullYear() === new Date().getFullYear());
    else rows = rows.slice(trendTimeframe === '6m' ? -6 : -12);

    const maxVal = Math.max(...rows.map(r => r.raised), 0);
    const maxY = Math.max(4, Math.ceil(maxVal / 4) * 4);
    const step = rows.length > 1 ? 600 / (rows.length - 1) : 0;

    const data = rows.map((r, i) => {
      const x = rows.length > 1 ? 110 + i * step : 410;
      const hR = (r.raised / maxY) * 140;
      const hS = (r.resolved / maxY) * 140;
      const ratePct = r.raised ? (r.resolved / r.raised) * 100 : 0;
      const top = Object.entries(r.cats).sort((a, b) => b[1] - a[1])[0];
      return {
        month: r.date.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
        raised: r.raised,
        resolved: r.resolved,
        rate: ratePct.toFixed(1) + '%',
        topCategory: top ? top[0] : '-',
        x,
        barH_raised: hR,
        barY_raised: 170 - hR,
        barH_resolved: hS,
        barY_resolved: 170 - hS,
        // right axis is 0–100%
        yRate: 170 - (ratePct / 100) * 140
      };
    });

    const line = smoothPath(data.map(d => ({ x: d.x, y: d.yRate })));
    const totalRaised = data.reduce((s, d) => s + d.raised, 0);
    const totalResolved = data.reduce((s, d) => s + d.resolved, 0);
    const peak = data.reduce(
      (m, d) => (d.raised > (m?.raised ?? -1) ? d : m),
      null as null | (typeof data)[0]
    );

    return {
      data,
      maxY,
      line,
      area: data.length ? `${line} L ${data[data.length - 1].x} 170 L ${data[0].x} 170 Z` : '',
      totalRaised,
      totalResolved,
      rate: totalRaised ? ((totalResolved / totalRaised) * 100).toFixed(1) + '%' : '0%',
      avgResolved: data.length ? (totalResolved / data.length).toFixed(1) : '0',
      peak
    };
  }, [ticketsList, trendTimeframe]);

  const monthlyTicketData = trend.data;
  const hover = activeHoverPoint !== null ? monthlyTicketData[activeHoverPoint] : null;

  return (
    <div className="support-ticket-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* Main Container */}
      <main className="st-inner-dashboard">
        {/* Header Title & Controls */}
        <div className="st-main-header-row">
          <div className="st-main-title">
            <h1>Support Tickets</h1>
            <p>Manage internal and external support tickets related to trades, transfers, settlements and platform issues.</p>
          </div>

          <div className="st-header-controls">
            <button className="st-create-btn">
              <Plus size={14} strokeWidth={2.5} />
              <span>Create Ticket</span>
            </button>
          </div>
        </div>

        {/* Top 6 KPI Cards Strip */}
        <div className="st-kpi-strip">
          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar emerald">
                <FileText size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Total Tickets</span>
                <span className="st-metric-val">{kpiCounts.total}</span>
              </div>
            </div>
          </div>

          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar rose">
                <AlertCircle size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Open</span>
                <span className="st-metric-val">{kpiCounts.open}</span>
              </div>
            </div>
          </div>

          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar blue">
                <RefreshCw size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">In Progress</span>
                <span className="st-metric-val">{kpiCounts.inProgress}</span>
              </div>
            </div>
          </div>

          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar green">
                <CheckCircle2 size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Resolved</span>
                <span className="st-metric-val">{kpiCounts.resolved}</span>
              </div>
            </div>
          </div>

          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar gray">
                <CheckCircle size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Closed</span>
                <span className="st-metric-val">{kpiCounts.closed}</span>
              </div>
            </div>
          </div>

          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar indigo">
                <Clock size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Avg. Resolution Time</span>
                <span className="st-metric-val">-</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Two-Panel Split Layout */}
        <div className="st-split-layout">
          {/* Left Container */}
          <div className="st-left-container" ref={leftContainerRef}>
            {/* Horizontal Tabs */}
            <div className="st-tabs-bar">
              <button
                className={`st-tab-btn ${activeTab === 'All Tickets' ? 'active' : ''}`}
                onClick={() => setActiveTab('All Tickets')}
              >
                <FileText size={13} />
                <span>All Tickets</span>
              </button>

              <button
                className={`st-tab-btn ${activeTab === 'Open' ? 'active' : ''}`}
                onClick={() => setActiveTab('Open')}
              >
                <AlertCircle size={13} />
                <span>Open</span>
              </button>

              <button
                className={`st-tab-btn ${activeTab === 'In Progress' ? 'active' : ''}`}
                onClick={() => setActiveTab('In Progress')}
              >
                <RefreshCw size={13} />
                <span>In Progress</span>
              </button>

              <button
                className={`st-tab-btn ${activeTab === 'Resolved' ? 'active' : ''}`}
                onClick={() => setActiveTab('Resolved')}
              >
                <CheckCircle2 size={13} />
                <span>Resolved</span>
              </button>

              <button
                className={`st-tab-btn ${activeTab === 'Closed' ? 'active' : ''}`}
                onClick={() => setActiveTab('Closed')}
              >
                <CheckCircle size={13} />
                <span>Closed</span>
              </button>

              <button
                className={`st-tab-btn ${activeTab === 'My Tickets' ? 'active' : ''}`}
                onClick={() => setActiveTab('My Tickets')}
              >
                <User size={13} />
                <span>My Tickets</span>
              </button>
            </div>

            {/* Toolbar */}
            <div className="st-filter-toolbar">
              <div className="st-search-input-box">
                <Search size={13} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search by ticket ID, subject, company, raised by..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="st-filter-dropdown-btn">
                <span>{companyFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="st-filter-dropdown-btn">
                <span>{categoryFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="st-filter-dropdown-btn">
                <span>{priorityFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="st-filter-dropdown-btn">
                <span>{statusFilter}</span>
                <ChevronDown size={13} color="#94a3b8" />
              </div>

              <div className="st-filter-dropdown-btn">
                <Calendar size={12} color="#64748b" />
                <span>From Date - To Date</span>
              </div>
            </div>

            {/* Main Table Card */}
            <div className="st-table-card">
              <div className="st-table-responsive-wrapper">
                <table className="st-exact-table">
                  <thead>
                    <tr>
                      <th style={{ width: '26px' }}>#</th>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Company</th>
                      <th>Raised By</th>
                      <th style={{ textAlign: 'center' }}>Priority</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Raised On</th>
                      <th>Expected Resolution</th>
                      <th style={{ width: '30px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTickets.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No support tickets found
                        </td>
                      </tr>
                    ) : (
                      pagedTickets.map((row) => {
                        const priorityClass = (row.priority || 'Low').toLowerCase();
                        const statusClass = (row.status || 'Open').toLowerCase().replace(' ', '-');

                        return (
                          <tr
                            key={row.id}
                            className={isDetailsOpen && selectedTicketId === row.ticketId ? 'selected-row' : ''}
                            onClick={() => handleRowClick(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td>{row.id}</td>
                            <td
                              className="st-code-col"
                              style={{ cursor: 'pointer', fontWeight: 700, color: '#2563eb' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(row);
                              }}
                            >
                              {row.ticketId}
                            </td>
                            <td className="st-subject-col" title={row.subject}>{row.subject}</td>
                            <td>{row.category}</td>
                            <td>{row.company}</td>
                            <td>{row.raisedBy}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`st-priority-pill ${priorityClass}`}>{row.priority}</span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`st-status-pill ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>{row.raisedOn}</td>
                            <td>{row.expectedResolution}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="st-action-dots-btn" title="Actions" onClick={(e) => e.stopPropagation()}>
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
              <div className="st-pagination-bar">
                <span>Showing {startIdx} to {endIdx} of {filteredTickets.length} tickets</span>

                <div className="st-page-controls">
                  <button
                    className="st-page-btn"
                    title="Previous page"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    <ChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`st-page-btn ${currentPage === p ? 'active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className="st-page-btn"
                    title="Next page"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    <ChevronRight size={13} />
                  </button>

                  <select
                    className="st-page-size-select"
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
            <div className="st-bottom-charts-row">
              {/* Card 1: Tickets by Category */}
              <div className="st-bottom-chart-card">
                <div className="st-chart-card-header">
                  <div className="st-chart-card-title-wrap">
                    <div className="st-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <PieChart size={14} />
                    </div>
                    <div>
                      <h4 className="st-chart-card-title">Tickets by Category</h4>
                      <p className="st-chart-card-subtitle">Distribution across transaction categories</p>
                    </div>
                  </div>
                  <span className="st-chart-count-badge">{kpiCounts.total} Total</span>
                </div>

                <div className="st-donut-layout">
                  {/* Left: Donut Visual */}
                  <div className="st-donut-visual-box">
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
                            className="st-donut-slice"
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
                        TICKETS
                      </text>
                    </svg>
                  </div>

                  {/* Right: Category Breakdown Rows */}
                  <div className="st-donut-legend-breakdown">
                    {donutBreakdown.map((item, idx) => (
                      <div key={idx} className="st-breakdown-card-row">
                        <div className="st-breakdown-row-top">
                          <div className="st-breakdown-lbl">
                            <span className="st-breakdown-dot" style={{ backgroundColor: item.color }} />
                            <span className="st-breakdown-name">{item.label}</span>
                          </div>
                          <div className="st-breakdown-stat-group">
                            <span className="st-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                              {item.count}
                            </span>
                            <span className="st-breakdown-pct">{item.pct}</span>
                          </div>
                        </div>
                        <div className="st-breakdown-track">
                          <div
                            className="st-breakdown-fill"
                            style={{ width: item.pct, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {typeInsight && (
                  <div className="st-donut-footer-insight">
                    <span className="st-donut-insight-dot" />
                    <span>
                      <strong>{typeInsight.names}</strong> account for <strong>{typeInsight.pct}</strong> of all support tickets.
                    </span>
                  </div>
                )}
              </div>

              {/* Card 2: Ticket Root Causes */}
              <div className="st-bottom-chart-card">
                <div className="st-chart-card-header">
                  <div className="st-chart-card-title-wrap">
                    <div className="st-chart-card-icon-badge" style={{ background: '#fef2f2', color: '#ef4444' }}>
                      <AlertCircle size={14} />
                    </div>
                    <div>
                      <h4 className="st-chart-card-title">Ticket Root Causes</h4>
                      <p className="st-chart-card-subtitle">{`Root cause breakdown across ${kpiCounts.total} tickets`}</p>
                    </div>
                  </div>
                  <span className="st-chart-count-badge">{ticketRootCauses.length} Causes</span>
                </div>

                <div className="st-reasons-list">
                  {ticketRootCauses.map((item, idx) => (
                    <div key={idx} className="st-reason-bar-item">
                      <span className="st-reason-name" title={item.reason}>{item.reason}</span>
                      <div className="st-bar-track-wrap">
                        <div
                          className="st-bar-fill"
                          style={{ width: `${item.widthPct}%` }}
                        />
                      </div>
                      <span className="st-reason-stat">
                        {item.count} ({item.pct})
                      </span>
                    </div>
                  ))}
                </div>

                {ticketRootCauses[0] && (
                  <div className="st-donut-footer-insight">
                    <span className="st-donut-insight-dot" style={{ backgroundColor: '#ef4444' }} />
                    <span>
                      Top cause: <strong>{ticketRootCauses[0].reason}</strong> — <strong>{ticketRootCauses[0].pct}</strong> of all tickets.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Container: Collapsible Ticket Details */}
          {isDetailsOpen && currentTicket && currentTicket.ticketId && (
            <aside
              className="st-details-panel"
              style={{
                height: detailsPanelHeight ? `${detailsPanelHeight}px` : undefined,
                maxHeight: detailsPanelHeight ? `${detailsPanelHeight}px` : undefined
              }}
            >
              <div className="st-details-header">
                <h3>Ticket Details</h3>
                <button
                  className="st-close-details-btn"
                  onClick={handleCloseDetails}
                  title="Close Details Panel"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="st-details-content-body">
                {/* Profile Card */}
                <div className="st-details-summary-card">
                  <div className="st-avatar-badge">
                    <div className="st-avatar-large">TK</div>
                    <div>
                      <div className="st-tx-id-title">{currentTicket.ticketId}</div>
                      <div className="st-tx-type-subtitle">{currentTicket.subject}</div>
                      <div className="st-created-time-text">Raised on {currentTicket.raisedTime}</div>
                    </div>
                  </div>
                  <div>
                    <span className={`st-status-pill ${(currentTicket.status || 'Open').toLowerCase().replace(' ', '-')}`}>
                      {currentTicket.status}
                    </span>
                  </div>
                </div>

                {/* Drawer Tabs */}
                <div className="st-details-tabs-bar">
                  <button
                    className={`st-detail-tab ${activeDetailTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('details')}
                  >
                    Details
                  </button>
                  <button
                    className={`st-detail-tab ${activeDetailTab === 'comments' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('comments')}
                  >
                    Comments
                  </button>
                  <button
                    className={`st-detail-tab ${activeDetailTab === 'attachments' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('attachments')}
                  >
                    Attachments
                  </button>
                  <button
                    className={`st-detail-tab ${activeDetailTab === 'activity' ? 'active' : ''}`}
                    onClick={() => setActiveDetailTab('activity')}
                  >
                    Activity
                  </button>
                </div>

                {/* Section 1: Ticket Information */}
                <div className="st-section-title">
                  <FileText size={13} color="#2563eb" />
                  <span>Ticket Information</span>
                </div>
                <table className="st-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Ticket ID</td>
                      <td className="value-td">{currentTicket.ticketId}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Subject</td>
                      <td className="value-td">{currentTicket.subject}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Category</td>
                      <td className="value-td">{currentTicket.category}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Company</td>
                      <td className="value-td">{currentTicket.company}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Raised By</td>
                      <td className="value-td">{currentTicket.raisedBy}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Priority</td>
                      <td className="value-td">
                        <span className={`st-priority-pill ${(currentTicket.priority || 'Low').toLowerCase()}`}>
                          {currentTicket.priority}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Status</td>
                      <td className="value-td">
                        <span className={`st-status-pill ${(currentTicket.status || 'Open').toLowerCase().replace(' ', '-')}`}>
                          {currentTicket.status}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Raised On</td>
                      <td className="value-td">{currentTicket.raisedTime}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Expected Resolution</td>
                      <td className="value-td">{currentTicket.expectedResolution}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Assigned To</td>
                      <td className="value-td">{currentTicket.assignedTo}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Description</td>
                      <td className="value-td" style={{ fontSize: '10px', lineHeight: 1.35 }}>{currentTicket.description}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 2: SLA Information */}
                <div className="st-section-title" style={{ marginTop: '10px' }}>
                  <Clock size={13} color="#2563eb" />
                  <span>SLA Information</span>
                </div>
                <table className="st-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">SLA Target</td>
                      <td className="value-td">{currentTicket.slaTarget}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Time Elapsed</td>
                      <td className="value-td">{currentTicket.timeElapsed}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Time Remaining</td>
                      <td className="value-td">
                        <span className="st-sla-remaining-pill">{currentTicket.timeRemaining}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Section 3: Related Information */}
                <div className="st-section-title" style={{ marginTop: '10px' }}>
                  <Layers size={13} color="#2563eb" />
                  <span>Related Information</span>
                </div>
                <table className="st-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Related Trade</td>
                      <td className="value-td">{currentTicket.relatedTrade && currentTicket.relatedTrade !== '-' ? (<span>{currentTicket.relatedTrade}<span className="st-view-link">View</span></span>) : '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Related Settlement</td>
                      <td className="value-td">{currentTicket.relatedSettlement && currentTicket.relatedSettlement !== '-' ? (<span>{currentTicket.relatedSettlement}<span className="st-view-link">View</span></span>) : '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Related Transfer</td>
                      <td className="value-td">{currentTicket.relatedTransfer && currentTicket.relatedTransfer !== '-' ? (<span>{currentTicket.relatedTransfer}<span className="st-view-link">View</span></span>) : '-'}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Resolution SLA Target Card (real values only) */}
                <div className="st-cycle-card">
                  <div className="st-cycle-card-header">
                    <div className="st-cycle-header-left">
                      <Clock size={11} color="#2563eb" />
                      <span className="st-cycle-title">Resolution SLA Target</span>
                    </div>
                  </div>

                  <div className="st-cycle-dashed-divider" />

                  <div className="st-cycle-grid">
                    <div className="st-cycle-col">
                      <span className="st-cycle-label">Target Resolution</span>
                      <span className="st-cycle-val">{currentTicket.expectedResolution}</span>
                    </div>

                    <div className="st-cycle-col">
                      <span className="st-cycle-label">SLA Window</span>
                      <span className="st-cycle-val highlight">{currentTicket.timeRemaining}</span>
                    </div>
                  </div>
                </div>

                {/* Section 4: Additional Information */}
                <div className="st-section-title" style={{ marginTop: '10px' }}>
                  <FileText size={13} color="#2563eb" />
                  <span>Additional Information</span>
                </div>
                <table className="st-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Channel</td>
                      <td className="value-td">{currentTicket.sourceChannel || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Escalation Tier</td>
                      <td className="value-td">{currentTicket.escalationTier || '-'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Remarks</td>
                      <td className="value-td" style={{ fontSize: '10.5px', color: '#64748b' }}>
                        {currentTicket.remarks || '-'}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Attachments</td>
                      <td className="value-td">
                        {currentTicket.attachments && currentTicket.attachments !== '-' ? (
                          <span>
                            {currentTicket.attachments}
                            <span className="st-view-link">View</span>
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="label-td">Last Updated</td>
                      <td className="value-td">{currentTicket.lastUpdated || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Section 5: Ticket Actions */}
              <div className="st-section-title" style={{ marginTop: '10px' }}>
                <FileText size={13} color="#2563eb" />
                <span>Ticket Actions</span>
              </div>
              <div className="st-action-buttons-footer">
                <div className="st-btn-row-dual">
                  <button className="st-btn-assign">Assign</button>
                  <button className="st-btn-status">
                    <span>Update Status</span>
                    <ChevronDown size={12} />
                  </button>
                </div>
                <div className="st-btn-row-secondary">
                  <button className="st-btn-comment">
                    <MessageSquare size={12} />
                    <span>Add Comment</span>
                  </button>
                  <button className="st-btn-more">
                    <span>More</span>
                    <ChevronDown size={11} />
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* BOTTOM FULL TREND CARD (100% FULL WIDTH) */}
        <div className="st-bottom-full-trend-card">
          {/* 1. Header */}
          <div className="st-trend-card-top-header">
            <div className="st-trend-title-group">
              <div className="st-trend-icon-circle">
                <BarChart3 size={16} color="#2563eb" />
              </div>
              <div className="st-trend-title-text">
                <h3>Support Ticket Volume & Resolution</h3>
                <p>Monthly distribution of raised vs. resolved tickets and resolution rate</p>
              </div>
            </div>

            <div className="st-trend-header-controls">
              <div className="st-trend-legend-group">
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showRaisedBars ? 'active' : 'inactive'}`}
                  onClick={() => setShowRaisedBars(!showRaisedBars)}
                  title="Toggle Raised Tickets bars"
                >
                  <span className="st-legend-dot blue" />
                  <span>Raised Tickets ({trend.totalRaised})</span>
                </button>
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showResolvedBars ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedBars(!showResolvedBars)}
                  title="Toggle Resolved Tickets bars"
                >
                  <span className="st-legend-dot green" />
                  <span>Resolved Tickets ({trend.totalResolved})</span>
                </button>
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showSlaLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowSlaLine(!showSlaLine)}
                  title="Toggle Resolution Rate curve"
                >
                  <span className="st-legend-dot purple" />
                  <span>Resolution Rate (%)</span>
                </button>
              </div>

              <div className="st-trend-timeframe-btns">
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
          <div className="st-trend-kpi-summary-row">
            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Total Tickets Raised</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val blue">{trend.totalRaised}</span>
              </div>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Resolved Tickets</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val green">{trend.totalResolved}</span>
                <span className="st-trend-kpi-chip positive">{trend.rate} Rate</span>
              </div>
              <span className="st-trend-kpi-sub">{trend.avgResolved} avg. resolved / month</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Resolution Rate</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val purple">{trend.rate}</span>
              </div>
            </div>
          </div>

          {/* 3. Interactive SVG Combo Chart */}
          <div className="st-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            {monthlyTicketData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b', fontSize: '12px' }}>
                No trend data available
              </div>
            ) : (
              <svg viewBox="0 0 800 205" className="st-trend-svg" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="stBarGradRaised" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>

                  <linearGradient id="stBarGradResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>

                  <linearGradient id="stSlaGradArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
                    <stop offset="75%" stopColor="#8b5cf6" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                  </linearGradient>

                  <filter id="stGlowSla" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#8b5cf6" floodOpacity="0.32" />
                  </filter>
                </defs>

                {/* Horizontal Grid lines (left: count, right: 0-100%) */}
                <line x1="50" y1="30" x2="750" y2="30" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="33" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY}</text>
                <text x="758" y="33" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">100%</text>

                <line x1="50" y1="65" x2="750" y2="65" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="68" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.75}</text>
                <text x="758" y="68" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">75%</text>

                <line x1="50" y1="100" x2="750" y2="100" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="103" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.5}</text>
                <text x="758" y="103" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">50%</text>

                <line x1="50" y1="135" x2="750" y2="135" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="42" y="138" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">{trend.maxY * 0.25}</text>
                <text x="758" y="138" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">25%</text>

                {/* Baseline */}
                <line x1="50" y1="170" x2="750" y2="170" stroke="#e2e8f0" strokeWidth="1.2" />
                <text x="42" y="173" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">0</text>
                <text x="758" y="173" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">0%</text>

                {/* Left Y-axis title */}
                <text x="14" y="100" fontSize="7.5" fill="#64748b" fontWeight="600" transform="rotate(-90 14,100)" textAnchor="middle">
                  Ticket Volume (Count)
                </text>

                {/* Right Y-axis title */}
                <text x="788" y="100" fontSize="7.5" fill="#7c3aed" fontWeight="600" transform="rotate(90 788,100)" textAnchor="middle">
                  Resolution Rate (%)
                </text>

                {/* Grouped Bars and Month Labels */}
                {monthlyTicketData.map((d, idx) => {
                  const isActive = activeHoverPoint === idx;
                  return (
                    <g key={`month-${idx}`}>
                      {isActive && (
                        <rect
                          x={d.x - 36}
                          y="26"
                          width="72"
                          height="144"
                          rx="6"
                          fill="#3b82f6"
                          fillOpacity="0.06"
                        />
                      )}

                      {showRaisedBars && (
                        <g
                          className="st-chart-bar-group"
                          style={{ cursor: 'pointer' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                          }}
                        >
                          <rect
                            x={d.x - 22}
                            y={d.barY_raised}
                            width="19"
                            height={d.barH_raised}
                            rx="3"
                            fill="url(#stBarGradRaised)"
                            className={`st-chart-bar st-chart-bar-raised ${isActive ? 'highlighted' : ''}`}
                          />
                          <text
                            x={d.x - 12.5}
                            y={d.barY_raised - 4}
                            fontSize="8"
                            fontWeight="700"
                            fill="#1d4ed8"
                            textAnchor="middle"
                          >
                            {d.raised}
                          </text>
                        </g>
                      )}

                      {showResolvedBars && (
                        <g
                          className="st-chart-bar-group"
                          style={{ cursor: 'pointer' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                          }}
                        >
                          <rect
                            x={d.x + 3}
                            y={d.barY_resolved}
                            width="19"
                            height={d.barH_resolved}
                            rx="3"
                            fill="url(#stBarGradResolved)"
                            className={`st-chart-bar st-chart-bar-resolved ${isActive ? 'highlighted' : ''}`}
                          />
                          <text
                            x={d.x + 12.5}
                            y={d.barY_resolved - 4}
                            fontSize="8"
                            fontWeight="700"
                            fill="#059669"
                            textAnchor="middle"
                          >
                            {d.resolved}
                          </text>
                        </g>
                      )}

                      <text
                        x={d.x}
                        y="188"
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

                {/* Resolution Rate Spline Area & Curve */}
                {showSlaLine && (
                  <>
                    <path d={trend.area} fill="url(#stSlaGradArea)" />
                    <path
                      d={trend.line}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="2.5"
                      filter="url(#stGlowSla)"
                    />

                    {monthlyTicketData.map((d, idx) => {
                      const isActive = activeHoverPoint === idx;
                      return (
                        <g
                          key={`sla-node-${idx}`}
                          className="st-clickable-node"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHoverPoint(activeHoverPoint === idx ? null : idx);
                          }}
                        >
                          <circle cx={d.x} cy={d.yRate} r="14" fill="transparent" />
                          <circle
                            cx={d.x}
                            cy={d.yRate}
                            r={isActive ? 8 : 0}
                            fill="#8b5cf6"
                            opacity={isActive ? 0.28 : 0}
                            className="st-node-halo-sla"
                          />
                          <circle
                            cx={d.x}
                            cy={d.yRate}
                            r={isActive ? 5.5 : 4}
                            fill="#ffffff"
                            stroke="#7c3aed"
                            strokeWidth={isActive ? 3 : 2}
                            className="st-node-circle-sla"
                          />
                          <g transform={`translate(${d.x}, ${d.yRate - 12})`}>
                            <rect
                              x="-15"
                              y="-8"
                              width="30"
                              height="12"
                              rx="3"
                              fill={isActive ? '#7c3aed' : '#f5f3ff'}
                              stroke={isActive ? '#6d28d9' : '#ddd6fe'}
                              strokeWidth="1"
                            />
                            <text
                              x="0"
                              y="1"
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="7"
                              fontWeight="800"
                              fill={isActive ? '#ffffff' : '#6d28d9'}
                            >
                              {d.rate}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>
            )}

            {/* Floating Tooltip */}
            {hover && activeHoverPoint !== null && (
              <div
                className="st-chart-interactive-tooltip"
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${(hover.x / 800) * 100}%`,
                  top: `${Math.max(5, (hover.yRate / 205) * 100 - 32)}%`,
                  transform: activeHoverPoint >= 4 ? 'translate(-102%, -8px)' : 'translate(12px, -8px)'
                }}
              >
                <div className="st-tooltip-header">
                  <div className="st-tooltip-title-wrap">
                    <span className="st-tooltip-month">{hover.month}</span>
                    <span className="st-tooltip-badge purple">{hover.rate} Resolved</span>
                  </div>
                  <button
                    type="button"
                    className="st-tooltip-close-btn"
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
                <div className="st-tooltip-body">
                  <div className="st-tooltip-row">
                    <span className="st-tooltip-dot blue" />
                    <span className="st-tooltip-label">Tickets Raised:</span>
                    <span className="st-tooltip-val blue">{hover.raised}</span>
                  </div>
                  <div className="st-tooltip-row">
                    <span className="st-tooltip-dot green" />
                    <span className="st-tooltip-label">Tickets Resolved:</span>
                    <span className="st-tooltip-val green">{hover.resolved}</span>
                  </div>
                  <div className="st-tooltip-divider" />
                  <div className="st-tooltip-footer-note">
                    Primary Driver: <strong>{hover.topCategory}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Insights Strip (real data only) */}
          {trend.peak && (
            <div className="st-trend-insights-footer">
              <div className="st-trend-insight-item">
                <div className="st-insight-icon-box amber">
                  <AlertTriangle size={15} />
                </div>
                <div className="st-insight-text">
                  <span className="st-insight-title">Peak Month: {trend.peak.month}</span>
                  <p>{trend.peak.raised} tickets were raised in this month.</p>
                </div>
              </div>

              <div className="st-trend-insight-item">
                <div className="st-insight-icon-box green">
                  <CheckCircle2 size={15} />
                </div>
                <div className="st-insight-text">
                  <span className="st-insight-title">{trend.rate} Resolution Rate</span>
                  <p>{trend.totalResolved} of {trend.totalRaised} tickets have been resolved or closed.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SupportTicket;
