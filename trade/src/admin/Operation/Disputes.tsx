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
  const [typeFilter, setTypeFilter] = useState<string>('All Dispute Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [priorityFilter, setPriorityFilter] = useState<string>('Priority');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Bottom Trend State matching Failed Transactions
  const [trendTimeframe, setTrendTimeframe] = useState<'6m' | 'ytd' | '1y'>('6m');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);
  const [showRaisedLine, setShowRaisedLine] = useState<boolean>(true);
  const [showResolvedLine, setShowResolvedLine] = useState<boolean>(true);

  const mockDisputes: DisputeItem[] = [
    {
      id: 1,
      disputeId: 'DP-2026-001',
      type: 'Trade Dispute',
      relatedId: 'TR-2026-104',
      investor: 'Rajesh Kumar',
      counterparty: 'Atirath Traders',
      amount: '2,50,000',
      priority: 'High',
      status: 'Open',
      raisedOn: '26 Nov 2026',
      raisedTime: '26 Nov 2026, 11:30 AM',
      targetResolution: '2 days',
      assignedTo: 'Vikram Sethi',
      description: 'Disputed execution price variance above pre-agreed threshold limit',
      stage: 'Investigation',
      daysElapsed: '1 day',
      daysRemaining: '1 day',
      relatedTransactions: '1 View',
      relatedSettlements: '-',
      relatedPayments: '-',
      myDispute: false
    },
    {
      id: 2,
      disputeId: 'DP-2026-002',
      type: 'Payment Dispute',
      relatedId: 'PAY-2026-092',
      investor: 'Sunrise Ventures',
      counterparty: 'Atirath Holdings',
      amount: '4,10,000',
      priority: 'High',
      status: 'In Progress',
      raisedOn: '25 Nov 2026',
      raisedTime: '25 Nov 2026, 03:15 PM',
      targetResolution: '3 days',
      assignedTo: 'Ananya Roy',
      description: 'Bank debit recorded but escrow account balance not updated',
      stage: 'Bank Reconciliation',
      daysElapsed: '2 days',
      daysRemaining: '1 day',
      relatedTransactions: '-',
      relatedSettlements: '-',
      relatedPayments: '1 View',
      myDispute: true
    },
    {
      id: 3,
      disputeId: 'DP-2026-003',
      type: 'Settlement Dispute',
      relatedId: 'STL-2026-044',
      investor: 'Priya Mehta',
      counterparty: 'Green Future Fund',
      amount: '1,80,000',
      priority: 'Medium',
      status: 'Open',
      raisedOn: '25 Nov 2026',
      raisedTime: '25 Nov 2026, 09:40 AM',
      targetResolution: '4 days',
      assignedTo: 'Suresh Raina',
      description: 'Delay in demat transfer confirmation from counterparty DP',
      stage: 'DP Verification',
      daysElapsed: '2 days',
      daysRemaining: '2 days',
      relatedTransactions: '1 View',
      relatedSettlements: '1 View',
      relatedPayments: '-',
      myDispute: false
    },
    {
      id: 4,
      disputeId: 'DP-2026-004',
      type: 'Transfer Dispute',
      relatedId: 'TRF-2026-302',
      investor: 'Amitabh Reddy',
      counterparty: 'Farm Vantara',
      amount: '95,000',
      priority: 'Low',
      status: 'Resolved',
      raisedOn: '24 Nov 2026',
      raisedTime: '24 Nov 2026, 02:00 PM',
      targetResolution: '1 day',
      assignedTo: 'Pooja Sharma',
      description: 'Incorrect folio number mapped during physical-to-demat conversion',
      stage: 'Closed',
      daysElapsed: '1 day',
      daysRemaining: '0 days',
      relatedTransactions: '-',
      relatedSettlements: '-',
      relatedPayments: '-',
      myDispute: false
    },
    {
      id: 5,
      disputeId: 'DP-2026-005',
      type: 'Trade Dispute',
      relatedId: 'TR-2026-118',
      investor: 'Karan Patel',
      counterparty: 'Global Agri Fund',
      amount: '6,20,000',
      priority: 'High',
      status: 'Escalated',
      raisedOn: '23 Nov 2026',
      raisedTime: '23 Nov 2026, 04:45 PM',
      targetResolution: '1 day',
      assignedTo: 'Compliance Officer',
      description: 'Unusual trade cancellation request past market operating hours',
      stage: 'Legal Escalation',
      daysElapsed: '3 days',
      daysRemaining: 'Overdue',
      relatedTransactions: '1 View',
      relatedSettlements: '-',
      relatedPayments: '-',
      myDispute: true
    },
    {
      id: 6,
      disputeId: 'DP-2026-006',
      type: 'Payment Dispute',
      relatedId: 'PAY-2026-105',
      investor: 'Deepa Varma',
      counterparty: 'Atirath Technologies',
      amount: '3,00,000',
      priority: 'Medium',
      status: 'Resolved',
      raisedOn: '22 Nov 2026',
      raisedTime: '22 Nov 2026, 10:15 AM',
      targetResolution: '2 days',
      assignedTo: 'Ananya Roy',
      description: 'Duplicate convenience fee charged on net banking gateway',
      stage: 'Refund Processed',
      daysElapsed: '2 days',
      daysRemaining: '0 days',
      relatedTransactions: '-',
      relatedSettlements: '-',
      relatedPayments: '1 View',
      myDispute: false
    }
  ];

  const [disputesList, setDisputesList] = useState<DisputeItem[]>(mockDisputes);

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
            relatedId: d.relatedId || `TR-2026-${String(idx + 1).padStart(3, '0')}`,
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
          setDisputesList(mockDisputes);
        }
      }
    }).catch(() => {
      if (isMounted) setDisputesList(mockDisputes);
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
  }, [disputesList]);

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
  }, [disputesList]);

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
  }, [disputesList]);

  // 6-Month Trend Data matching Failed Transactions design system
  const monthlyTrendData = [
    { month: 'Apr 2026', raised: 4, resolved: 3, value: '₹ 18.5 L', rate: '75.0%', topReason: 'KYC Mismatch', x: 75, yRaised: 137, yResolved: 144 },
    { month: 'May 2026', raised: 7, resolved: 5, value: '₹ 29.0 L', rate: '71.4%', topReason: 'Bank Rejection', x: 210, yRaised: 116, yResolved: 130 },
    { month: 'Jun 2026', raised: 11, resolved: 9, value: '₹ 42.3 L', rate: '81.8%', topReason: 'Insufficient Balance', x: 345, yRaised: 88, yResolved: 102 },
    { month: 'Jul 2026', raised: 9, resolved: 8, value: '₹ 36.8 L', rate: '88.9%', topReason: 'Price Limit Breach', x: 480, yRaised: 102, yResolved: 109 },
    { month: 'Aug 2026', raised: 12, resolved: 10, value: '₹ 49.1 L', rate: '83.3%', topReason: 'Insufficient Balance', x: 615, yRaised: 81, yResolved: 95 },
    { month: 'Sep 2026', raised: 14, resolved: 11, value: '₹ 58.4 L', rate: '78.6%', topReason: 'Price Limit Breach', x: 745, yRaised: 67, yResolved: 88 },
  ];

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
            <div className="dp-select-box">
              <span>Atirath Holdings</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <div className="dp-select-box">
              <Calendar size={13} color="#64748b" />
              <span>01 Apr 2026 - 30 Sep 2026</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <button className="dp-raise-btn">
              <Plus size={14} strokeWidth={2.5} />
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
                    {filteredDisputes.map((row) => {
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
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              <div className="dp-pagination-bar">
                <span>Showing 1 to 10 of 36 disputes</span>

                <div className="dp-page-controls">
                  <button className="dp-page-btn" title="Previous page">
                    <ChevronLeft size={13} />
                  </button>
                  <button className={`dp-page-btn ${currentPage === 1 ? 'active' : ''}`} onClick={() => setCurrentPage(1)}>1</button>
                  <button className={`dp-page-btn ${currentPage === 2 ? 'active' : ''}`} onClick={() => setCurrentPage(2)}>2</button>
                  <button className={`dp-page-btn ${currentPage === 3 ? 'active' : ''}`} onClick={() => setCurrentPage(3)}>3</button>
                  <button className={`dp-page-btn ${currentPage === 4 ? 'active' : ''}`} onClick={() => setCurrentPage(4)}>4</button>
                  <button className="dp-page-btn" title="Next page">
                    <ChevronRight size={13} />
                  </button>

                  <select className="dp-page-size-select" defaultValue="10">
                    <option value="10">10 / page</option>
                    <option value="25">25 / page</option>
                    <option value="50">50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* UPPER 2-CARDS ROW (INSIDE LEFT CONTAINER, UNDER TABLE) */}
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

        {/* ENHANCED BOTTOM FULL TREND CARD (100% FULL WIDTH SPANNING) */}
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
              <div className="dp-trend-kpi-lbl">Total Period Failures</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val red">57</span>
                <span className="dp-trend-kpi-chip negative">
                  <ArrowUpRight size={10} /> +18.4%
                </span>
              </div>
              <span className="dp-trend-kpi-sub">Across 10 subsidiaries</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Auto-Recovered</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val green">46</span>
                <span className="dp-trend-kpi-chip positive">80.7% Rate</span>
              </div>
              <span className="dp-trend-kpi-sub">Resolved via escrow retries</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Value at Risk</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val">₹ 2.34 Cr</span>
                <span className="dp-trend-kpi-chip blue">₹ 1.88 Cr saved</span>
              </div>
              <span className="dp-trend-kpi-sub">6 active failure reasons</span>
            </div>

            <div className="dp-trend-kpi-box">
              <div className="dp-trend-kpi-lbl">Avg. Resolution Speed</div>
              <div className="dp-trend-kpi-val-row">
                <span className="dp-trend-kpi-val purple">4.2 hrs</span>
                <span className="dp-trend-kpi-chip positive">35% Faster</span>
              </div>
              <span className="dp-trend-kpi-sub">Improved from 6.5h in April</span>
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
                <span className="dp-insight-title">September Failure Surge</span>
                <p>14 failed transactions recorded due to quarter-end portfolio rebalancing & price limit breaches.</p>
              </div>
            </div>

            <div className="dp-trend-insight-item">
              <div className="dp-insight-icon-box green">
                <RotateCw size={15} />
              </div>
              <div className="dp-insight-text">
                <span className="dp-insight-title">80.7% Automated Recovery</span>
                <p>46 of 57 failed transactions resolved automatically through background escrow retry cycles.</p>
              </div>
            </div>

            <div className="dp-trend-insight-item">
              <div className="dp-insight-icon-box red">
                <AlertCircle size={15} />
              </div>
              <div className="dp-insight-text">
                <span className="dp-insight-title">Primary Rejection Drivers</span>
                <p>Insufficient Balance (35.7%) & KYC Mismatches (25.0%) represent 60%+ of total rejections.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Disputes;
