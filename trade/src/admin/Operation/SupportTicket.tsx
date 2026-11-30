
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

  // Bottom Trend State for Support Ticket Volume & SLA Performance
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showRaisedBars, setShowRaisedBars] = useState<boolean>(true);
  const [showResolvedBars, setShowResolvedBars] = useState<boolean>(true);
  const [showSlaLine, setShowSlaLine] = useState<boolean>(true);

  const leftContainerRef = useRef<HTMLDivElement>(null);
  const [detailsPanelHeight, setDetailsPanelHeight] = useState<number | undefined>(undefined);

  const mockTickets: TicketItem[] = [
    {
      id: 1,
      ticketId: 'TK-2026-001',
      subject: 'Delay in physical share certificate dematerialization',
      category: 'Transfer',
      company: 'Atirath Holdings',
      raisedBy: 'Vikram Mehta',
      priority: 'High',
      status: 'Open',
      raisedOn: '26 Nov 2026',
      raisedTime: '26 Nov 2026, 11:20 AM',
      expectedResolution: '2 days',
      assignedTo: 'Support Desk 1',
      description: 'Physical certificates submitted 10 days ago, pending RTA demat verification',
      slaTarget: '2 days',
      timeElapsed: '1 day',
      timeRemaining: '1 day',
      relatedTrade: '-',
      relatedSettlement: '-',
      relatedTransfer: 'TRF-9021',
      myTicket: false,
      remarks: 'Documents forwarded to RTA',
      attachments: 'certificate_scan.pdf',
      sourceChannel: 'Web Portal',
      escalationTier: 'Tier 1',
      lastUpdated: '26 Nov 2026, 01:00 PM'
    },
    {
      id: 2,
      ticketId: 'TK-2026-002',
      subject: 'Escrow payment confirmation not received for completed trade',
      category: 'Escrow',
      company: 'Sunrise Ventures',
      raisedBy: 'Ananya Roy',
      priority: 'High',
      status: 'In Progress',
      raisedOn: '25 Nov 2026',
      raisedTime: '25 Nov 2026, 02:40 PM',
      expectedResolution: '1 day',
      assignedTo: 'Support Desk 2',
      description: 'Funds debited via net banking but escrow balance shows pending',
      slaTarget: '1 day',
      timeElapsed: '18 hours',
      timeRemaining: '6 hours',
      relatedTrade: 'TRD-4819',
      relatedSettlement: '-',
      relatedTransfer: '-',
      myTicket: true,
      remarks: 'Checking with banking partner API',
      attachments: 'bank_receipt.pdf',
      sourceChannel: 'Email',
      escalationTier: 'Tier 2',
      lastUpdated: '26 Nov 2026, 10:30 AM'
    },
    {
      id: 3,
      ticketId: 'TK-2026-003',
      subject: 'Query regarding stamp duty calculation on inter-depository transfer',
      category: 'General',
      company: 'Farm Vantara',
      raisedBy: 'Rajesh Kumar',
      priority: 'Medium',
      status: 'Open',
      raisedOn: '25 Nov 2026',
      raisedTime: '25 Nov 2026, 09:15 AM',
      expectedResolution: '3 days',
      assignedTo: 'Tax & Compliance',
      description: 'Investor requesting breakup of stamp duty fees applicable on gift transfer',
      slaTarget: '3 days',
      timeElapsed: '1 day',
      timeRemaining: '2 days',
      relatedTrade: '-',
      relatedSettlement: '-',
      relatedTransfer: 'TRF-3110',
      myTicket: false,
      remarks: 'Awaiting advisory input',
      attachments: '-',
      sourceChannel: 'Web Portal',
      escalationTier: 'Tier 1',
      lastUpdated: '25 Nov 2026, 09:15 AM'
    },
    {
      id: 4,
      ticketId: 'TK-2026-004',
      subject: 'Settlement payout discrepancy in linked bank account',
      category: 'Settlement',
      company: 'Atirath Traders',
      raisedBy: 'Pooja Sharma',
      priority: 'High',
      status: 'Escalated',
      raisedOn: '24 Nov 2026',
      raisedTime: '24 Nov 2026, 04:30 PM',
      expectedResolution: '1 day',
      assignedTo: 'Operations Lead',
      description: 'Payout of ₹ 4,80,000 processed instead of expected ₹ 4,85,000',
      slaTarget: '1 day',
      timeElapsed: '2 days',
      timeRemaining: 'Overdue',
      relatedTrade: '-',
      relatedSettlement: 'STL-8842',
      relatedTransfer: '-',
      myTicket: true,
      remarks: 'Bank transaction fee deduction under investigation',
      attachments: 'statement.pdf',
      sourceChannel: 'Phone',
      escalationTier: 'Tier 3',
      lastUpdated: '26 Nov 2026, 11:00 AM'
    },
    {
      id: 5,
      ticketId: 'TK-2026-005',
      subject: 'Bank account change request for future payouts',
      category: 'Account',
      company: 'Green Future Fund',
      raisedBy: 'Amitabh Reddy',
      priority: 'Low',
      status: 'Resolved',
      raisedOn: '23 Nov 2026',
      raisedTime: '23 Nov 2026, 11:00 AM',
      expectedResolution: '2 days',
      assignedTo: 'KYC Operations',
      description: 'Penny drop verification completed successfully for new HDFC bank account',
      slaTarget: '2 days',
      timeElapsed: '1 day',
      timeRemaining: '0 days',
      relatedTrade: '-',
      relatedSettlement: '-',
      relatedTransfer: '-',
      myTicket: false,
      remarks: 'Bank details updated in primary records',
      attachments: 'cancelled_cheque.jpg',
      sourceChannel: 'Web Portal',
      escalationTier: 'Tier 1',
      lastUpdated: '24 Nov 2026, 03:00 PM'
    },
    {
      id: 6,
      ticketId: 'TK-2026-006',
      subject: 'Login two-factor authentication SMS failure',
      category: 'Technical',
      company: 'Global Agri Fund',
      raisedBy: 'Deepa Varma',
      priority: 'Medium',
      status: 'Closed',
      raisedOn: '22 Nov 2026',
      raisedTime: '22 Nov 2026, 08:30 AM',
      expectedResolution: '4 hours',
      assignedTo: 'IT Support',
      description: 'SMS gateway queue resolved and alternate TOTP authenticator enabled',
      slaTarget: '4 hours',
      timeElapsed: '2 hours',
      timeRemaining: '0 hours',
      relatedTrade: '-',
      relatedSettlement: '-',
      relatedTransfer: '-',
      myTicket: false,
      remarks: 'Issue resolved by user',
      attachments: '-',
      sourceChannel: 'Web Portal',
      escalationTier: 'Tier 1',
      lastUpdated: '22 Nov 2026, 10:30 AM'
    }
  ];

  const [ticketsList, setTicketsList] = useState<TicketItem[]>(mockTickets);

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
          setTicketsList(mockTickets);
        }
      }
    }).catch(() => {
      if (isMounted) setTicketsList(mockTickets);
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
  const monthlyTicketData = [
    {
      month: 'Apr 2026',
      raised: 16,
      resolved: 14,
      slaRate: '87.5%',
      avgTime: '2.4d',
      topCategory: 'Trade execution delay',
      x: 110,
      barH_raised: 56,
      barY_raised: 114,
      barH_resolved: 49,
      barY_resolved: 121,
      ySla: 88
    },
    {
      month: 'May 2026',
      raised: 20,
      resolved: 18,
      slaRate: '90.0%',
      avgTime: '2.2d',
      topCategory: 'Settlement release lag',
      x: 230,
      barH_raised: 70,
      barY_raised: 100,
      barH_resolved: 63,
      barY_resolved: 107,
      ySla: 77
    },
    {
      month: 'Jun 2026',
      raised: 25,
      resolved: 22,
      slaRate: '88.0%',
      avgTime: '2.1d',
      topCategory: 'Demat transfer pending',
      x: 350,
      barH_raised: 87.5,
      barY_raised: 82.5,
      barH_resolved: 77,
      barY_resolved: 93,
      ySla: 86
    },
    {
      month: 'Jul 2026',
      raised: 22,
      resolved: 20,
      slaRate: '90.9%',
      avgTime: '1.9d',
      topCategory: 'Trade execution delay',
      x: 470,
      barH_raised: 77,
      barY_raised: 93,
      barH_resolved: 70,
      barY_resolved: 100,
      ySla: 73
    },
    {
      month: 'Aug 2026',
      raised: 27,
      resolved: 24,
      slaRate: '88.9%',
      avgTime: '1.8d',
      topCategory: 'Gateway timeout / error',
      x: 590,
      barH_raised: 94.5,
      barY_raised: 75.5,
      barH_resolved: 84,
      barY_resolved: 86,
      ySla: 82
    },
    {
      month: 'Sep 2026',
      raised: 32,
      resolved: 29,
      slaRate: '90.6%',
      avgTime: '1.6d',
      topCategory: 'Trade execution delay',
      x: 710,
      barH_raised: 112,
      barY_raised: 58,
      barH_resolved: 101.5,
      barY_resolved: 68.5,
      ySla: 74
    },
  ];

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
            <div className="st-select-box">
              <span>Atirath Holdings</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <div className="st-select-box">
              <Calendar size={13} color="#64748b" />
              <span>01 Apr 2026 - 30 Sep 2026</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <button className="st-create-btn">
              <Plus size={14} strokeWidth={2.5} />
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
              <span>-30%</span>
              <span className="comp-txt">vs last quarter</span>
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
                    {filteredTickets.map((row) => {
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
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              <div className="st-pagination-bar">
                <span>Showing 1 to 10 of 142 tickets</span>

                <div className="st-page-controls">
                  <button className="st-page-btn" title="Previous page">
                    <ChevronLeft size={13} />
                  </button>
                  <button className={`st-page-btn ${currentPage === 1 ? 'active' : ''}`} onClick={() => setCurrentPage(1)}>1</button>
                  <button className={`st-page-btn ${currentPage === 2 ? 'active' : ''}`} onClick={() => setCurrentPage(2)}>2</button>
                  <button className={`st-page-btn ${currentPage === 3 ? 'active' : ''}`} onClick={() => setCurrentPage(3)}>3</button>
                  <button className={`st-page-btn ${currentPage === 4 ? 'active' : ''}`} onClick={() => setCurrentPage(4)}>4</button>
                  <button className={`st-page-btn ${currentPage === 5 ? 'active' : ''}`} onClick={() => setCurrentPage(5)}>5</button>
                  <span style={{ fontSize: '10px', color: '#94a3b8', padding: '0 2px' }}>...</span>
                  <button className={`st-page-btn ${currentPage === 15 ? 'active' : ''}`} onClick={() => setCurrentPage(15)}>15</button>
                  <button className="st-page-btn" title="Next page">
                    <ChevronRight size={13} />
                  </button>

                  <select className="st-page-size-select" defaultValue="10">
                    <option value="10">10 / page</option>
                    <option value="25">25 / page</option>
                    <option value="50">50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* UPPER 2-CARDS ROW (INSIDE LEFT CONTAINER, UNDER TABLE) */}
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
                  <span className="st-chart-count-badge">142 Total</span>
                </div>

                <div className="st-donut-layout">
                  {/* Left: Donut Visual with bold center metrics */}
                  <div className="st-donut-visual-box">
                    <svg viewBox="0 0 120 120">
                      <g transform="rotate(-90 60 60)">
                        <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {/* Trade: 26.8% (74.1) #ef4444 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="11"
                          strokeDasharray="74.1 276.5"
                          strokeDashoffset="0"
                          className="st-donut-slice"
                        />
                        {/* Settlement: 16.9% (46.7) #06b6d4 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#06b6d4"
                          strokeWidth="11"
                          strokeDasharray="46.7 276.5"
                          strokeDashoffset="-74.1"
                          className="st-donut-slice"
                        />
                        {/* Transfer: 14.8% (40.9) #a855f7 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="11"
                          strokeDasharray="40.9 276.5"
                          strokeDashoffset="-120.8"
                          className="st-donut-slice"
                        />
                        {/* Payment: 11.3% (31.2) #2563eb */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="11"
                          strokeDasharray="31.2 276.5"
                          strokeDashoffset="-161.7"
                          className="st-donut-slice"
                        />
                        {/* Compliance: 9.9% (27.4) #f59e0b */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="11"
                          strokeDasharray="27.4 276.5"
                          strokeDashoffset="-192.9"
                          className="st-donut-slice"
                        />
                        {/* Reporting: 7.0% (19.4) #10b981 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="11"
                          strokeDasharray="19.4 276.5"
                          strokeDashoffset="-220.3"
                          className="st-donut-slice"
                        />
                        {/* User Management: 6.3% (17.4) #6366f1 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth="11"
                          strokeDasharray="17.4 276.5"
                          strokeDashoffset="-239.7"
                          className="st-donut-slice"
                        />
                        {/* Others: 7.0% (19.4) #ec4899 */}
                        <circle
                          cx="60" cy="60" r="44"
                          fill="none"
                          stroke="#ec4899"
                          strokeWidth="11"
                          strokeDasharray="19.4 276.5"
                          strokeDashoffset="-257.1"
                          className="st-donut-slice"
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
                        142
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

                  {/* Right: Modern Structured Category Breakdown Rows */}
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
                        {/* Visual Progress Bar beneath row */}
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

                {/* Footer Insight Pill */}
                <div className="st-donut-footer-insight">
                  <span className="st-donut-insight-dot" />
                  <span><strong>Trade & Settlement</strong> account for <strong>43.7%</strong> of all support tickets.</span>
                </div>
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
                      <p className="st-chart-card-subtitle">Root cause breakdown across 142 tickets</p>
                    </div>
                  </div>
                  <span className="st-chart-count-badge">8 Causes</span>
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

                {/* Footer Insight Pill */}
                <div className="st-donut-footer-insight">
                  <span className="st-donut-insight-dot" style={{ backgroundColor: '#ef4444' }} />
                  <span><strong>Trade & Settlement</strong> issues account for <strong>43.7%</strong> of root causes.</span>
                </div>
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
                  <span>Raised Tickets (142)</span>
                </button>
                <button
                  type="button"
                  className={`st-trend-legend-pill ${showResolvedBars ? 'active' : 'inactive'}`}
                  onClick={() => setShowResolvedBars(!showResolvedBars)}
                  title="Toggle Resolved Tickets bars"
                >
                  <span className="st-legend-dot green" />
                  <span>Resolved Tickets (127)</span>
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
                <span className="st-trend-kpi-val blue">142</span>
                <span className="st-trend-kpi-chip positive">
                  <ArrowUpRight size={10} /> +18.4%
                </span>
              </div>
              <span className="st-trend-kpi-sub">Across 10 active subsidiaries</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Resolved Tickets</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val green">127</span>
                <span className="st-trend-kpi-chip positive">89.4% Rate</span>
              </div>
              <span className="st-trend-kpi-sub">21.2 avg. resolved / month</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">SLA Compliance Rate</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val purple">90.6%</span>
                <span className="st-trend-kpi-chip blue">Target &gt;85%</span>
              </div>
              <span className="st-trend-kpi-sub">Zero 24h escalation breaches</span>
            </div>

            <div className="st-trend-kpi-box">
              <div className="st-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="st-trend-kpi-val-row">
                <span className="st-trend-kpi-val">1.8 Days</span>
                <span className="st-trend-kpi-chip positive">25% Faster</span>
              </div>
              <span className="st-trend-kpi-sub">Down from 2.4d in April</span>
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
      </main>
    </div>
  );
};

export default SupportTicket;
