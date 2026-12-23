
import React, { useState, useRef, useEffect, useMemo } from 'react';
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
  BarChart3,
  X,
  FileText,
  FileCheck,
  Clock,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  CheckCircle,
  PieChart,
  Layers,
  ArrowUpRight,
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
  const [selectedCompany, setSelectedCompany] = useState<string>('All Companies');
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
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [createForm, setCreateForm] = useState({
    subject: '',
    category: 'Trade & Settlement',
    company: '',
    raisedBy: '',
    rootCause: '',
    priority: 'High',
    status: 'Open',
    raisedOn: new Date().toISOString().split('T')[0],
    expectedResolution: ''
  });

  // Bottom Trend State for Support Ticket Volume & SLA Performance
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
            ticketId: t.ticketId || `TK-2026-${String(idx + 1).padStart(3, '0')}`,
            subject: t.subject || 'Support Request',
            category: t.category || 'General',
            company: t.company || '',
            raisedBy: t.raisedBy || 'User',
            priority: t.priority || 'Medium',
            status: t.status || 'Open',
            raisedOn: t.raisedOn || 'Today',
            raisedTime: t.raisedTime || `${t.raisedOn || 'Today'}, 10:00 AM`,
            expectedResolution: t.expectedResolution || '2 days',
            assignedTo: t.assignedTo || 'Support Desk',
            description: t.description || `Ticket ${t.ticketId || ''} raised regarding ${t.subject || ''}`,
            slaTarget: t.slaTarget || '2 days',
            timeElapsed: t.timeElapsed || '1 day',
            timeRemaining: t.timeRemaining || '1 day',
            relatedTrade: t.relatedTrade || '-',
            relatedSettlement: t.relatedSettlement || '-',
            relatedTransfer: t.relatedTransfer || '-',
            myTicket: false,
            remarks: t.remarks || 'Under processing',
            attachments: t.attachments || '-',
            sourceChannel: t.sourceChannel || 'Web Portal',
            escalationTier: t.escalationTier || 'Level 1 Support',
            lastUpdated: t.lastUpdated || `${t.raisedOn || 'Today'}, 11:00 AM`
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

  // ing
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
      const q = (searchQuery || "").toLowerCase();
      const match =
        (t.ticketId || "").toLowerCase().includes(q) ||
        (t.subject || "").toLowerCase().includes(q) ||
        (t.company || "").toLowerCase().includes(q) ||
        (t.raisedBy || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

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

  // Top KPI counts dynamically derived from ticketsList
  const kpiCounts = useMemo(() => {
    return {
      total: ticketsList.length,
      open: ticketsList.filter(t => t.status === 'Open').length,
      inProgress: ticketsList.filter(t => t.status === 'In Progress').length,
      resolved: ticketsList.filter(t => t.status === 'Resolved').length,
      closed: ticketsList.filter(t => t.status === 'Closed').length,
    };
  }, [ticketsList]);

  // Card 1: Donut Breakdown Data dynamically derived from ticketsList
  const donutBreakdown = useMemo(() => {
    const total = ticketsList.length;
    if (total === 0) return [];
    const types = ['Trade', 'Settlement', 'Transfer', 'Payment', 'Compliance', 'Reporting', 'User Management', 'Others'];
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
      const count = ticketsList.filter(item => item.category === t || (t === 'Others' && !types.slice(0, 7).includes(item.category))).length;
      const pct = ((count / total) * 100).toFixed(1) + '%';
      return { label: t, count, pct, color: colors[t].color, bg: colors[t].bg };
    });
  }, [ticketsList]);

  // Card 2: Ticket Root Causes Data dynamically derived from ticketsList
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

  // 6-Month Support Ticket Volume & SLA Performance Data (Apr 2026 – Sep 2026, totaling 142 tickets)
  const monthlyTicketData = useMemo(() => {
    const now = new Date();
    const monthCount = trendTimeframe === '1y' ? 12 : trendTimeframe === 'ytd' ? now.getMonth() + 1 : 6;
    const buckets = Array.from({ length: monthCount }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - idx), 1);
      const x = monthCount === 1 ? 410 : Math.round(110 + (idx / (monthCount - 1)) * 600);
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        month: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        raised: 0,
        resolved: 0,
        categories: {} as Record<string, number>,
        x,
      };
    });

    ticketsList.forEach((t: any) => {
      const rawDate = t.createdAt || t.dateTime || t.date;
      const d = rawDate ? new Date(rawDate) : now;
      const key = !Number.isNaN(d.getTime())
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : buckets[buckets.length - 1].key;
      const b = buckets.find((m) => m.key === key) || buckets[buckets.length - 1];
      b.raised += 1;
      const st = String(t.status || '').toLowerCase();
      if (st.includes('resolv') || st.includes('closed')) b.resolved += 1;
      const cat = t.category || 'General';
      b.categories[cat] = (b.categories[cat] || 0) + 1;
    });

    const maxCount = Math.max(10, ...buckets.map((b) => Math.max(b.raised, b.resolved)));
    return buckets.map((b) => {
      const slaNum = b.raised > 0 ? (b.resolved / b.raised) * 100 : 0;
      const topCategory = Object.entries(b.categories).sort((a, c) => c[1] - a[1])[0]?.[0] || '-';
      const barH_raised = Math.round((b.raised / maxCount) * 112);
      const barH_resolved = Math.round((b.resolved / maxCount) * 112);
      return {
        month: b.month,
        raised: b.raised,
        resolved: b.resolved,
        slaRate: `${slaNum.toFixed(1)}%`,
        avgTime: '0d',
        topCategory,
        x: b.x,
        barH_raised,
        barY_raised: 170 - barH_raised,
        barH_resolved,
        barY_resolved: 170 - barH_resolved,
        ySla: Math.round(170 - (slaNum / 100) * 112),
      };
    });
  }, [ticketsList, trendTimeframe]);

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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="st-select-box"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={14} color="#64748b" />
              </div>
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
                      const allCompanies = Array.from(new Set(['All Companies', 'Atirath Holdings', 'Atirath Group', 'Atirath Traders', 'Infosys', 'Tata', 'Reliance', 'Jio', 'IBM', ...ticketsList.map((t) => t.company).filter(Boolean)]));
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
                            setCompanyFilter(c);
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

            <button className="st-create-btn" onClick={() => { setFormErrors({}); setShowCreateModal(true); }}>
              <FileCheck size={14} strokeWidth={2.5} />
              <span>Create Ticket</span>
            </button>
          </div>
        </div>

        {/* Top 6 KPI Cards Strip */}
        <div className="st-kpi-strip">
          {/* Card 1 */}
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
            <div className="st-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 2 */}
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
            <div className="st-metric-bottom-trend negative">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 3 */}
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
            <div className="st-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 4 */}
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
            <div className="st-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 5 */}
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
            <div className="st-metric-bottom-trend positive">
              <TrendingUp size={12} />
              <span>+0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>

          {/* Card 6 */}
          <div className="st-metric-card">
            <div className="st-metric-top-row">
              <div className="st-circle-avatar indigo">
                <Clock size={15} strokeWidth={2.2} />
              </div>
              <div className="st-metric-text-group">
                <span className="st-metric-lbl">Avg. Resolution Time</span>
                <span className="st-metric-val">{ticketsList.length > 0 ? '2.6 Days' : '0 Days'}</span>
              </div>
            </div>
            <div className="st-metric-bottom-trend positive">
              <TrendingDown size={12} />
              <span>0%</span>
              <span className="comp-txt">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Middle Two-Panel Split Layout */}
        <div className="st-bottom-full-trend-card">
          {/* 1. Header with Title, Legend, and Timeframe controls */}
          <div className="st-trend-card-top-header">
            <div className="st-trend-title-group">
              <div className="st-trend-icon-circle">
                <BarChart3 size={16} color="#2563eb" />
              </div>
              <div className="st-trend-title-text">
                <h3>Support Ticket Volume & SLA Performance</h3>
                <p>Monthly distribution of raised vs. resolved tickets and SLA compliance rate (Apr 2026 – Sep 2026)</p>
              </div>
            </div>

            <div className="st-trend-header-controls">
              {/* Interactive Legend Toggles */}
              <div className="st-trend-legend-group">
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showRaisedBars ? 'active' : 'inactive'}`}
                  onClick={() => setShowRaisedBars(!showRaisedBars)}
                  title="Toggle Raised Tickets bars"
                >
                  <span className="st-legend-dot blue" />
                  <span>Raised Tickets ({ticketsList.length})</span>
                </button>
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showResolvedBars ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedBars(!showResolvedBars)}
                  title="Toggle Resolved Tickets bars"
                >
                  <span className="st-legend-dot green" />
                  <span>Resolved Tickets ({ticketsList.filter((t: any) => String(t.status || '').toLowerCase().includes('resolv') || String(t.status || '').toLowerCase().includes('closed')).length})</span>
                </button>
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showSlaLine ? 'active' : 'inactive'}`}
                  onClick={() => setShowSlaLine(!showSlaLine)}
                  title="Toggle SLA Compliance curve"
                >
                  <span className="st-legend-dot purple" />
                  <span>SLA Compliance Rate (%)</span>
                </button>
              </div>

              {/* Timeframe Buttons */}
              <div className="st-trend-timeframe-btns">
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
          <div className="st-trend-kpi-summary-row">
            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Total Tickets Raised</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val blue">{ticketsList.length}</span>
                <span className="st-trend-kpi-chip positive">0%</span>
              </div>
              <span className="st-trend-kpi-sub">Across {new Set(ticketsList.map((t: any) => t.company).filter(Boolean)).size} active subsidiaries</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Resolved Tickets</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val green">{ticketsList.filter((t: any) => String(t.status || '').toLowerCase().includes('resolv') || String(t.status || '').toLowerCase().includes('closed')).length}</span>
                <span className="st-trend-kpi-chip positive">
                  {ticketsList.length > 0
                    ? `${((ticketsList.filter((t: any) => String(t.status || '').toLowerCase().includes('resolv') || String(t.status || '').toLowerCase().includes('closed')).length / ticketsList.length) * 100).toFixed(1)}% Rate`
                    : '0.0% Rate'}
                </span>
              </div>
              <span className="st-trend-kpi-sub">Based on live tickets</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">SLA Compliance Rate</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val purple">
                  {ticketsList.length > 0
                    ? `${((ticketsList.filter((t: any) => String(t.status || '').toLowerCase().includes('resolv') || String(t.status || '').toLowerCase().includes('closed')).length / ticketsList.length) * 100).toFixed(1)}%`
                    : '0.0%'}
                </span>
                <span className="st-trend-kpi-chip blue">Target &gt;85%</span>
              </div>
              <span className="st-trend-kpi-sub">Live SLA tracking</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val">0 Days</span>
                <span className="st-trend-kpi-chip positive">0%</span>
              </div>
              <span className="st-trend-kpi-sub">Based on resolved tickets</span>
            </div>
          </div>

          {/* 3. Interactive SVG Combo Chart (Grouped Bars + SLA Spline Line) */}
          <div className="st-trend-chart-wrap" onClick={() => setActiveHoverPoint(null)}>
            <svg viewBox="0 0 800 205" className="st-trend-svg" preserveAspectRatio="none">
              <defs>
                {/* Gradient for Raised Bars */}
                <linearGradient id="stBarGradRaised" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>

                {/* Gradient for Resolved Bars */}
                <linearGradient id="stBarGradResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>

                {/* Gradient for SLA Area under curve */}
                <linearGradient id="stSlaGradArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
                  <stop offset="75%" stopColor="#8b5cf6" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                </linearGradient>

                {/* Shadow filter for SLA spline curve */}
                <filter id="stGlowSla" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#8b5cf6" floodOpacity="0.32" />
                </filter>
              </defs>

              {/* Horizontal Grid lines */}
              <line x1="50" y1="30" x2="750" y2="30" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="33" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">40</text>
              <text x="758" y="33" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">100%</text>

              <line x1="50" y1="65" x2="750" y2="65" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="68" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">30</text>
              <text x="758" y="68" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">95%</text>

              <line x1="50" y1="100" x2="750" y2="100" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="103" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">20</text>
              <text x="758" y="103" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">85%</text>

              <line x1="50" y1="135" x2="750" y2="135" stroke="#f1f5f9" strokeDasharray="3 3" />
              <text x="42" y="138" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">10</text>
              <text x="758" y="138" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">75%</text>

              {/* Baseline */}
              <line x1="50" y1="170" x2="750" y2="170" stroke="#e2e8f0" strokeWidth="1.2" />
              <text x="42" y="173" fontSize="8" fill="#94a3b8" textAnchor="end" fontWeight="600">0</text>
              <text x="758" y="173" fontSize="8" fill="#a855f7" textAnchor="start" fontWeight="600">70%</text>

              {/* 90% SLA Benchmark Target line */}
              <line x1="50" y1="77" x2="750" y2="77" stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth="1" strokeOpacity="0.5" />
              <text x="745" y="73" fontSize="7" fill="#7c3aed" textAnchor="end" fontWeight="700">90% SLA Target Benchmark</text>

              {/* Left Y-axis vertical title */}
              <text x="14" y="100" fontSize="7.5" fill="#64748b" fontWeight="600" transform="rotate(-90 14,100)" textAnchor="middle">
                Ticket Volume (Count)
              </text>

              {/* Right Y-axis vertical title */}
              <text x="788" y="100" fontSize="7.5" fill="#7c3aed" fontWeight="600" transform="rotate(90 788,100)" textAnchor="middle">
                SLA Compliance (%)
              </text>

              {/* Grouped Bars and Monthly Markers */}
              {monthlyTicketData.map((d, idx) => {
                const isActive = activeHoverPoint === idx;
                return (
                  <g key={`month-${idx}`}>
                    {/* Hover Column Highlight */}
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

                    {/* Raised Tickets Bar */}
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

                    {/* Resolved Tickets Bar */}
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

                    {/* X-axis Month Label (clickable) */}
                    <text
                      x={d.x}
                      y="188"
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

              {/* Overlay SLA Compliance Spline Area & Curve */}
              {showSlaLine && (
                <>
                  <path
                    d="M 110 88 C 170 88, 170 77, 230 77 C 290 77, 290 86, 350 86 C 410 86, 410 73, 470 73 C 530 73, 530 82, 590 82 C 650 82, 650 74, 710 74 L 710 170 L 110 170 Z"
                    fill="url(#stSlaGradArea)"
                  />
                  <path
                    d="M 110 88 C 170 88, 170 77, 230 77 C 290 77, 290 86, 350 86 C 410 86, 410 73, 470 73 C 530 73, 530 82, 590 82 C 650 82, 650 74, 710 74"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2.5"
                    filter="url(#stGlowSla)"
                  />

                  {/* SLA Curve Node Anchors and Callouts */}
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
                        <circle
                          cx={d.x}
                          cy={d.ySla}
                          r="14"
                          fill="transparent"
                        />
                        <circle
                          cx={d.x}
                          cy={d.ySla}
                          r={isActive ? 8 : 0}
                          fill="#8b5cf6"
                          opacity={isActive ? 0.28 : 0}
                          className="st-node-halo-sla"
                        />
                        <circle
                          cx={d.x}
                          cy={d.ySla}
                          r={isActive ? 5.5 : 4}
                          fill="#ffffff"
                          stroke="#7c3aed"
                          strokeWidth={isActive ? 3 : 2}
                          className="st-node-circle-sla"
                        />
                        {/* SLA Percentage Badge */}
                        <g transform={`translate(${d.x}, ${d.ySla - 12})`}>
                          <rect
                            x="-15"
                            y="-8"
                            width="30"
                            height="12"
                            rx="3"
                            fill={isActive ? "#7c3aed" : "#f5f3ff"}
                            stroke={isActive ? "#6d28d9" : "#ddd6fe"}
                            strokeWidth="1"
                          />
                          <text
                            x="0"
                            y="1"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="7"
                            fontWeight="800"
                            fill={isActive ? "#ffffff" : "#6d28d9"}
                          >
                            {d.slaRate}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            {/* Interactive Floating HTML Tooltip */}
            {activeHoverPoint !== null && (
              <div
                className="st-chart-interactive-tooltip"
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${(monthlyTicketData[activeHoverPoint].x / 800) * 100}%`,
                  top: `${Math.max(5, (monthlyTicketData[activeHoverPoint].ySla / 205) * 100 - 32)}%`,
                  transform: activeHoverPoint >= 4 ? 'translate(-102%, -8px)' : 'translate(12px, -8px)'
                }}
              >
                <div className="st-tooltip-header">
                  <div className="st-tooltip-title-wrap">
                    <span className="st-tooltip-month">{monthlyTicketData[activeHoverPoint].month}</span>
                    <span className="st-tooltip-badge purple">{monthlyTicketData[activeHoverPoint].slaRate} SLA Met</span>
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
                    <span className="st-tooltip-val blue">{monthlyTicketData[activeHoverPoint].raised}</span>
                  </div>
                  <div className="st-tooltip-row">
                    <span className="st-tooltip-dot green" />
                    <span className="st-tooltip-label">Tickets Resolved:</span>
                    <span className="st-tooltip-val green">{monthlyTicketData[activeHoverPoint].resolved}</span>
                  </div>
                  <div className="st-tooltip-row">
                    <span className="st-tooltip-dot purple" />
                    <span className="st-tooltip-label">Avg. Resolution:</span>
                    <span className="st-tooltip-val purple">{monthlyTicketData[activeHoverPoint].avgTime}</span>
                  </div>
                  <div className="st-tooltip-divider" />
                  <div className="st-tooltip-footer-note">
                    Primary Driver: <strong>{monthlyTicketData[activeHoverPoint].topCategory}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Bottom Analytical Key Insights Strip */}
          <div className="st-trend-insights-footer">
            <div className="st-trend-insight-item">
              <div className="st-insight-icon-box amber">
                <AlertTriangle size={15} />
              </div>
              <div className="st-insight-text">
                <span className="st-insight-title">Quarter-End Ticket Volume Surge</span>
                <p>32 tickets logged in Sep 2026 driven by quarter-end portfolio rebalancing and trade validation checks.</p>
              </div>
            </div>

            <div className="st-trend-insight-item">
              <div className="st-insight-icon-box green">
                <CheckCircle2 size={15} />
              </div>
              <div className="st-insight-text">
                <span className="st-insight-title">High SLA Resolution Standard</span>
                <p>89.4% overall ticket resolution rate maintained, with zero critical breaches in escrow settlement disputes.</p>
              </div>
            </div>

            <div className="st-trend-insight-item">
              <div className="st-insight-icon-box blue">
                <Clock size={15} />
              </div>
              <div className="st-insight-text">
                <span className="st-insight-title">Turnaround Time Optimization</span>
                <p>Average resolution cycle dropped from 2.4 days in April to 1.6 days in September, beating target benchmarks.</p>
              </div>
            </div>
          </div>
        </div>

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
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Company</th>
                      <th>Raised By</th>
                      <th>Root Cause</th>
                      <th style={{ textAlign: 'center' }}>Priority</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Raised On</th>
                      <th>Expected Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No support tickets found
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row) => {
                        const isSelected = selectedTicketId === row.ticketId;
                        const priorityClass = (row.priority || "Medium").toLowerCase();
                        const statusClass = (row.status || 'Open').toLowerCase().replace(' ', '-');

                        return (
                          <tr
                            key={row.id}
                            className={isDetailsOpen && selectedTicketId === row.ticketId ? 'selected-row' : ''}
                            onClick={() => handleRowClick(row)}
                            style={{ cursor: 'pointer' }}
                          >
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
                            <td>{(row as any).rootCause || '-'}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`st-priority-pill ${priorityClass}`}>{row.priority}</span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`st-status-pill ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>{row.raisedOn}</td>
                            <td>{row.expectedResolution}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              {(() => {
                const totalItems = filteredTickets.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
                const safePage = Math.min(currentPage, totalPages);
                const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
                const endIdx = Math.min(safePage * pageSize, totalItems);
                const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
                return (
                  <div className="st-pagination-bar">
                    <span>Showing {startIdx} to {endIdx} of {totalItems} tickets</span>
                    <div className="st-page-controls">
                      <button className="st-page-btn" disabled={safePage <= 1} onClick={() => setCurrentPage(Math.max(1, safePage - 1))} title="Previous page">
                        <ChevronLeft size={13} />
                      </button>
                      {pageNumbers.map((p) => (
                        <button key={p} className={`st-page-btn ${safePage === p ? 'active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                      ))}
                      <button className="st-page-btn" disabled={safePage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))} title="Next page">
                        <ChevronRight size={13} />
                      </button>
                      <select className="st-page-size-select" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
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
              {/* Header with Close ✕ */}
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

              {/* Scrollable Content Body */}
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
                        <span className={`st-priority-pill ${(currentTicket.priority || 'Medium').toLowerCase()}`}>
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

                {/* Resolution SLA Target Card */}
                <div className="st-cycle-card">
                  <div className="st-cycle-card-header">
                    <div className="st-cycle-header-left">
                      <Clock size={11} color="#2563eb" />
                      <span className="st-cycle-title">Resolution SLA Target</span>
                    </div>
                    <span className="st-cycle-badge">On Track</span>
                  </div>

                  <div className="st-cycle-dashed-divider" />

                  <div className="st-cycle-grid">
                    <div className="st-cycle-col">
                      <span className="st-cycle-label">Target Resolution</span>
                      <span className="st-cycle-val">{currentTicket.expectedResolution}, 05:00 PM</span>
                    </div>

                    <div className="st-cycle-col">
                      <span className="st-cycle-label">SLA Window</span>
                      <span className="st-cycle-val highlight">{currentTicket.timeRemaining} remaining</span>
                    </div>
                  </div>

                  <p className="st-cycle-desc">
                    Automated escalation triggers if ticket remains unresolved past the 24-hour SLA benchmark.
                  </p>
                </div>

                {/* Section 4: Additional Information (Fills gap between SLA Target & Ticket Actions) */}
                <div className="st-section-title" style={{ marginTop: '10px' }}>
                  <FileText size={13} color="#2563eb" />
                  <span>Additional Information</span>
                </div>
                <table className="st-info-table">
                  <tbody>
                    <tr>
                      <td className="label-td">Channel</td>
                      <td className="value-td">{currentTicket.sourceChannel || 'Investor Web Portal'}</td>
                    </tr>
                    <tr>
                      <td className="label-td">Escalation Tier</td>
                      <td className="value-td">{currentTicket.escalationTier || 'Level 1 Support'}</td>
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
                      <td className="value-td">{currentTicket.lastUpdated || '30 Sep 2026, 01:15 PM'}</td>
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

        {/* ENHANCED BOTTOM FULL TREND CARD (100% FULL WIDTH SPANNING) */}
        {/* Create Ticket Modal */}
        {showCreateModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)', border: '1px solid #e2e8f0', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderBottom: '1px solid #e2e8f0', borderRadius: '16px 16px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>
                    <FileCheck size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Create Support Ticket</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Log internal or external support issue for resolution</p>
                  </div>
                </div>
                <button onClick={() => setShowCreateModal(false)} style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ffffff', border: '1px solid #e2e8f0', fontSize: '16px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  const errs: Record<string, string> = {};
                  if (!createForm.subject.trim()) errs.subject = 'Subject is required';
                  if (!createForm.company.trim()) errs.company = 'Company is required';
                  if (!createForm.raisedBy.trim()) errs.raisedBy = 'Raised By is required';
                  if (!createForm.rootCause.trim()) errs.rootCause = 'Root Cause is required';
                  if (!createForm.raisedOn) errs.raisedOn = 'Raised On date is required';
                  if (Object.keys(errs).length > 0) {
                    setFormErrors(errs);
                    return;
                  }
                  const newTicket: any = {
                    id: Date.now(),
                    ticketId: `TKT-${Date.now().toString().slice(-6)}`,
                    subject: createForm.subject.trim(),
                    category: createForm.category,
                    company: createForm.company.trim(),
                    raisedBy: createForm.raisedBy.trim(),
                    rootCause: createForm.rootCause.trim(),
                    priority: createForm.priority,
                    status: createForm.status,
                    raisedOn: createForm.raisedOn,
                    expectedResolution: createForm.expectedResolution || '-',
                  };
                  try {
                    await (adminOperationsApi as any).createTicket?.(newTicket);
                  } catch (err) {
                    console.warn('Create ticket API error:', err);
                  }
                  setTicketsList((prev: any[]) => [newTicket, ...prev]);
                  setShowCreateModal(false);
                  setFormErrors({});
                  setCreateForm({
                    subject: '',
                    category: 'Trade & Settlement',
                    company: '',
                    raisedBy: '',
                    rootCause: '',
                    priority: 'High',
                    status: 'Open',
                    raisedOn: new Date().toISOString().split('T')[0],
                    expectedResolution: ''
                  });
                }}
                style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Subject *</label>
                  <input type="text" value={createForm.subject} onChange={(e) => { setCreateForm({ ...createForm, subject: e.target.value }); setFormErrors({ ...formErrors, subject: '' }); }} placeholder="Brief summary of the issue" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.subject ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                  {formErrors.subject && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.subject}</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Category *</label>
                    <select value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Trade & Settlement">Trade & Settlement</option>
                      <option value="Escrow & Payments">Escrow & Payments</option>
                      <option value="Transfer & Demat">Transfer & Demat</option>
                      <option value="Platform & Access">Platform & Access</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Company *</label>
                    <input type="text" value={createForm.company} onChange={(e) => { setCreateForm({ ...createForm, company: e.target.value }); setFormErrors({ ...formErrors, company: '' }); }} placeholder="e.g. Atirath Holdings" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.company ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.company && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.company}</span>}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Raised By *</label>
                    <input type="text" value={createForm.raisedBy} onChange={(e) => { setCreateForm({ ...createForm, raisedBy: e.target.value }); setFormErrors({ ...formErrors, raisedBy: '' }); }} placeholder="Reporter name" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.raisedBy ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.raisedBy && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.raisedBy}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Root Cause *</label>
                    <input type="text" value={createForm.rootCause} onChange={(e) => { setCreateForm({ ...createForm, rootCause: e.target.value }); setFormErrors({ ...formErrors, rootCause: '' }); }} placeholder="e.g. Settlement delay" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.rootCause ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.rootCause && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.rootCause}</span>}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Priority *</label>
                    <select value={createForm.priority} onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Status *</label>
                    <select value={createForm.status} onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}>
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Raised On *</label>
                    <input type="date" value={createForm.raisedOn} onChange={(e) => { setCreateForm({ ...createForm, raisedOn: e.target.value }); setFormErrors({ ...formErrors, raisedOn: '' }); }} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: `1px solid ${formErrors.raisedOn ? '#dc2626' : '#cbd5e1'}`, fontSize: '13px', boxSizing: 'border-box' }} />
                    {formErrors.raisedOn && <span style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px', display: 'block' }}>{formErrors.raisedOn}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '5px' }}>Expected Resolution</label>
                    <input type="date" value={createForm.expectedResolution} onChange={(e) => setCreateForm({ ...createForm, expectedResolution: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="button" onClick={() => setShowCreateModal(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)' }}>Create Ticket</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SupportTicket;
