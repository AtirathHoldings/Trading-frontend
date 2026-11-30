import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeftRight,
  ArrowRightLeft,
  Landmark,
  FileCheck,
  AlertTriangle,
  Headphones,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  BarChart3,
  RefreshCw,
  } from 'lucide-react';
import Header from '../../components/Header';
import { Link } from 'react-router-dom';
import { adminOperationsApi } from '../adminApi';
import '../../adminstyle/operationstyle/OperationsDashboard.css';

interface TradeItem {
  id: number;
  tradeId: string;
  company: string;
  shareClass: string;
  investor: string;
  value: string;
  status: 'Completed' | 'Pending' | 'Failed';
  date: string;
}

interface TransferItem {
  id: number;
  transferId: string;
  from: string;
  to: string;
  shares: string;
  status: 'Completed' | 'Pending' | 'Under Review' | 'Failed';
  date: string;
}

interface EscrowItem {
  id: number;
  escrowId: string;
  company: string;
  balance: string;
  status: 'Active' | 'On Hold';
}

interface SettlementItem {
  id: number;
  settlementId: string;
  tradeId: string;
  amount: string;
  status: 'Pending' | 'Completed';
}

interface FailedTxnItem {
  id: number;
  txnId: string;
  type: 'Trade' | 'Transfer' | 'Settlement';
  amount: string;
  reason: string;
}

interface DisputeItem {
  id: number;
  disputeId: string;
  relatedTxn: string;
  type: string;
  raisedBy: string;
  status: 'Open' | 'Under Review';
  date: string;
}

interface TicketItem {
  id: number;
  ticketId: string;
  category: string;
  raisedBy: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress';
  date: string;
}

const defaultOpsData = {
  totalTrades: '1,420',
  totalTransfers: '856',
  escrowValue: '₹ 42.8 Cr',
  settlementsCount: '1,280',
  failedCount: '18',
  openDisputes: '6',
  openTickets: '14',
  kpis: [
    { label: 'Total Trades', value: '1,420', change: '+14.2%', isPositive: true },
    { label: 'Total Transfers', value: '856', change: '+18.5%', isPositive: true },
    { label: 'Escrow Value', value: '₹ 42.8 Cr', change: '+24.0%', isPositive: true },
    { label: 'Settlements', value: '1,280', change: '+12.3%', isPositive: true },
    { label: 'Failed Transactions', value: '18', change: '-8.4%', isPositive: false },
    { label: 'Open Disputes', value: '6', change: '-25.0%', isPositive: false }
  ],
  operationalAlerts: [
    { id: 1, type: 'critical', title: 'High Value Escrow Pending', time: '10 mins ago', desc: 'Escrow release of ₹ 1.2 Cr awaiting dual authorization.' },
    { id: 2, type: 'warning', title: 'Settlement TAT Exceeded', time: '25 mins ago', desc: 'Trade #TRD-2026-904 crossed T+1 settlement window.' },
    { id: 3, type: 'info', title: 'Daily Reconcilation Complete', time: '1 hour ago', desc: 'All 856 depository ledger entries matched.' }
  ],
  recentTrades: [
    { id: 1, tradeId: 'TRD-2026-901', company: 'Atirath Holdings', shareClass: 'Equity - A', investor: 'Rajesh Kumar', value: '₹ 15,40,000', status: 'Completed', date: '24 Sep 2026' },
    { id: 2, tradeId: 'TRD-2026-902', company: 'Farm Vantara', shareClass: 'Equity - B', investor: 'Sunrise Ventures', value: '₹ 42,00,000', status: 'Pending', date: '24 Sep 2026' },
    { id: 3, tradeId: 'TRD-2026-903', company: 'Atirath Technologies', shareClass: 'Preference', investor: 'Priya Mehta', value: '₹ 8,90,000', status: 'Completed', date: '23 Sep 2026' }
  ],
  recentTransfers: [
    { id: 1, transferId: 'TRF-1021', from: 'Ramesh Gupta', to: 'Anita Sharma', shares: '25,000', status: 'Completed', date: '24 Sep 2026' },
    { id: 2, transferId: 'TRF-1022', from: 'Sanjay Varma', to: 'Vikram Malhotra', shares: '50,000', status: 'Pending', date: '23 Sep 2026' }
  ],
  escrowAccounts: [
    { id: 1, escrowId: 'ESC-401', company: 'Atirath Holdings', balance: '₹ 18,50,00,000', status: 'Active' },
    { id: 2, escrowId: 'ESC-402', company: 'Farm Vantara', balance: '₹ 12,20,00,000', status: 'Active' }
  ],
  settlements: [
    { id: 1, settlementId: 'SET-801', tradeId: 'TRD-2026-880', amount: '₹ 28,00,000', status: 'Completed' },
    { id: 2, settlementId: 'SET-802', tradeId: 'TRD-2026-885', amount: '₹ 14,50,000', status: 'Pending' }
  ],
  failedTransactions: [
    { id: 1, txnId: 'TXN-909', type: 'Settlement', amount: '₹ 6,50,000', reason: 'Bank IFSC validation error' },
    { id: 2, txnId: 'TXN-912', type: 'Transfer', amount: '10,000 Shares', reason: 'Signature mismatch on transfer deed' }
  ],
  disputes: [
    { id: 1, disputeId: 'DSP-301', relatedTxn: 'TRD-2026-820', type: 'Price Dispute', raisedBy: 'Pooja Patel', status: 'Under Review', date: '22 Sep 2026' },
    { id: 2, disputeId: 'DSP-302', relatedTxn: 'TRF-1014', type: 'Delayed Transfer', raisedBy: 'Arvind Mehta', status: 'Open', date: '20 Sep 2026' }
  ],
  tickets: [
    { id: 1, ticketId: 'TCK-501', category: 'Settlement Delay', raisedBy: 'Rahul Singhania', priority: 'High', status: 'In Progress', date: '24 Sep 2026' },
    { id: 2, ticketId: 'TCK-502', category: 'Escrow Query', raisedBy: 'Deepak Joshi', priority: 'Medium', status: 'Open', date: '23 Sep 2026' }
  ]
};

const OperationsDashboard: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('Atirath Holdings');
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');

  const companies = [
    'All Companies',
    'Atirath Holdings',
    'Atirath Traders',
    'Farm Vantara',
    'Sunrise Ventures',
    'Green Future Fund'
  ];

  const [opsData, setOpsData] = useState<any>(defaultOpsData);

  useEffect(() => {
    adminOperationsApi.getDashboard(dateRange)
      .then((data: any) => {
        if (data && Object.keys(data).length > 0) {
          setOpsData(data);
        } else {
          setOpsData(defaultOpsData);
        }
      })
      .catch((err) => {
        console.warn('Operations dashboard error, fallback to mock data:', err);
        setOpsData(defaultOpsData);
      });
  }, [dateRange]);

  const defaultDonutBreakdown = [
    { label: 'Completed', count: '1,598', pct: '74.1%', color: '#10b981', bg: '#dcfce7' },
    { label: 'Pending', count: '258', pct: '12.0%', color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Failed', count: '136', pct: '6.3%', color: '#ef4444', bg: '#fee2e2' },
    { label: 'Under Review', count: '88', pct: '4.1%', color: '#a855f7', bg: '#f3e8ff' },
    { label: 'Disputed', count: '76', pct: '3.6%', color: '#2563eb', bg: '#dbeafe' }
  ];

  const donutBreakdown = useMemo(() => {
    if (opsData?.donutBreakdown && Array.isArray(opsData.donutBreakdown) && opsData.donutBreakdown.length > 0) {
      return opsData.donutBreakdown;
    }
    if (opsData?.breakdown && Array.isArray(opsData.breakdown) && opsData.breakdown.length > 0) {
      return opsData.breakdown;
    }
    return defaultDonutBreakdown;
  }, [opsData]);

  // Top 5 KPIs strictly from API
  const kpiData = useMemo(() => [
    {
      label: 'Total Trades',
      value: opsData?.kpis?.[0]?.value || opsData?.totalTrades || '0',
      change: opsData?.kpis?.[0]?.change || '+0%',
      isPositive: true,
      compareText: 'vs last quarter',
      icon: <ArrowLeftRight size={15} strokeWidth={2.4} />,
      colorClass: 'blue'
    },
    {
      label: 'Total Transfers',
      value: opsData?.kpis?.[1]?.value || opsData?.totalTransfers || '0',
      change: opsData?.kpis?.[1]?.change || '+0%',
      isPositive: true,
      compareText: 'vs last quarter',
      icon: <ArrowRightLeft size={15} strokeWidth={2.4} />,
      colorClass: 'green'
    },
    {
      label: 'Escrow Value',
      value: opsData?.kpis?.[2]?.value || opsData?.escrowValue || '₹ 0',
      change: opsData?.kpis?.[2]?.change || '+0%',
      isPositive: true,
      compareText: 'vs last quarter',
      icon: <Landmark size={15} strokeWidth={2.4} />,
      colorClass: 'orange'
    },
    {
      label: 'Settlements',
      value: opsData?.kpis?.[3]?.value || opsData?.settlementsCount || '0',
      change: opsData?.kpis?.[3]?.change || '+0%',
      isPositive: true,
      compareText: 'vs last quarter',
      icon: <FileCheck size={15} strokeWidth={2.4} />,
      colorClass: 'pink'
    },
    {
      label: 'Failed Transactions',
      value: opsData?.kpis?.[4]?.value || opsData?.failedCount || '0',
      change: opsData?.kpis?.[4]?.change || '+0%',
      isPositive: false,
      compareText: 'vs last quarter',
      icon: <AlertTriangle size={15} strokeWidth={2.4} />,
      colorClass: 'red'
    },
    {
      label: 'Open Disputes',
      value: opsData?.kpis?.[5]?.value || opsData?.openDisputes || '0',
      change: opsData?.kpis?.[5]?.change || '+0%',
      isPositive: false,
      compareText: 'vs last quarter',
      icon: <Headphones size={15} strokeWidth={2.4} />,
      colorClass: 'cyan'
    }
  ], [opsData]);

  // Operational Alerts
  const operationalAlerts = Array.isArray(opsData?.alerts)
    ? opsData.alerts
    : (Array.isArray(opsData?.operationalAlerts) ? opsData.operationalAlerts : defaultOpsData.operationalAlerts);

  // Recent Trades
  const recentTrades: TradeItem[] = Array.isArray(opsData?.recentTrades)
    ? opsData.recentTrades
    : (Array.isArray(opsData?.trades) ? opsData.trades : defaultOpsData.recentTrades);

  // Recent Transfers
  const recentTransfers: TransferItem[] = Array.isArray(opsData?.recentTransfers)
    ? opsData.recentTransfers
    : (Array.isArray(opsData?.transfers) ? opsData.transfers : defaultOpsData.recentTransfers);

  // Escrow Monitoring
  const escrowList: EscrowItem[] = Array.isArray(opsData?.escrowList)
    ? opsData.escrowList
    : (Array.isArray(opsData?.escrowAccounts) ? opsData.escrowAccounts : defaultOpsData.escrowAccounts);

  // Settlement Monitoring
  const settlementList: SettlementItem[] = Array.isArray(opsData?.settlementList)
    ? opsData.settlementList
    : (Array.isArray(opsData?.settlements) ? opsData.settlements : defaultOpsData.settlements);

  // Failed Transactions
  const failedList: FailedTxnItem[] = Array.isArray(opsData?.failedList)
    ? opsData.failedList
    : (Array.isArray(opsData?.failedTransactions) ? opsData.failedTransactions : defaultOpsData.failedTransactions);

  // Disputes Overview
  const disputeList: DisputeItem[] = Array.isArray(opsData?.disputeList)
    ? opsData.disputeList
    : (Array.isArray(opsData?.disputes) ? opsData.disputes : defaultOpsData.disputes);

  // Support Tickets
  const ticketList: TicketItem[] = Array.isArray(opsData?.ticketList)
    ? opsData.ticketList
    : (Array.isArray(opsData?.tickets) ? opsData.tickets : defaultOpsData.tickets);

  // Status Badge Helper
  const renderBadge = (status: string) => {
    const cls = (status || "").toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge-pill ${cls}`}>{status}</span>;
  };

  return (
    <div className="operations-screen-wrapper">
      <Header userSubtitle="Operations" />

      {/* 2. DASHBOARD BODY */}
      <main className="ops-inner-dashboard">
        {/* Dashboard Title & Top Right Controls */}
        <div className="ops-title-row">
          <div className="ops-title-text">
            <h1>Operations Dashboard</h1>
            <p>Monitor and manage trading, transfers, escrow, settlement and overall operational ativities.</p>
          </div>

          <div className="ops-controls-cluster">
            {/* Company Select */}
            <div style={{ position: 'relative' }}>
              <div
                className="ops-select-box"
                onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              >
                <span>{selectedCompany}</span>
                <ChevronDown size={13} color="#2563eb" />
              </div>
              {showCompanyMenu && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '3px',
                  background: '#ffffff',
                  border: '1px solid #dbeafe',
                  borderRadius: '5px',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.1)',
                  zIndex: 60,
                  minWidth: '160px',
                  overflow: 'hidden'
                }}>
                  {companies.map(c => (
                    <div
                      key={c}
                      onClick={() => { setSelectedCompany(c); setShowCompanyMenu(false); }}
                      style={{
                        padding: '6px 10px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent',
                        color: selectedCompany === c ? '#1d4ed8' : '#334155',
                        fontWeight: selectedCompany === c ? 700 : 400
                      }}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date Range Button */}
            <div className="ops-select-box">
              <Calendar size={13} color="#2563eb" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#2563eb" />
            </div>
          </div>
        </div>

        {/* 3. TOP OVERVIEW: 6 KPIS FULL WIDTH */}
        <div className="ops-kpi-strip-full">
          {kpiData.map((kpi, idx) => (
            <div key={idx} className="ops-metric-card">
              <div className="ops-metric-header-row">
                <div className={`ops-circle-avatar ${kpi.colorClass}`}>
                  {kpi.icon}
                </div>
                <div className="ops-metric-text-group">
                  <span className="ops-metric-lbl">{kpi.label}</span>
                  <span className="ops-metric-val">{kpi.value}</span>
                </div>
              </div>
              <div className={`ops-metric-bottom-trend ${kpi.isPositive ? 'positive' : 'negative'}`}>
                <ArrowUpRight size={12} strokeWidth={2.8} />
                <span>{kpi.change}</span>
                <span className="comp-txt">{kpi.compareText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4. CHARTS SECTION (2 Columns: Volume Trend + Transaction Status) */}
        <div className="ops-charts-row-2">
          {/* Trend Chart */}
          <div className="ops-chart-card">
            <div className="ops-chart-card-header">
              <div className="ops-chart-card-title-wrap">
                <div className="ops-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <BarChart3 size={14} />
                </div>
                <div>
                  <h4 className="ops-chart-card-title">Transaction Volume Trend</h4>
                  <p className="ops-chart-card-subtitle">Quarterly progression of trades, transfers and settlements</p>
                </div>
              </div>
              <div className="ops-chart-legend-row">
                <span className="ops-legend-item">
                  <span className="ops-legend-dot" style={{ backgroundColor: '#2563eb' }} />
                  Trades
                </span>
                <span className="ops-legend-item">
                  <span className="ops-legend-dot" style={{ backgroundColor: '#10b981' }} />
                  Transfers
                </span>
                <span className="ops-legend-item">
                  <span className="ops-legend-dot" style={{ backgroundColor: '#f97316' }} />
                  Settlements
                </span>
              </div>
            </div>

            <div className="ops-chart-svg-wrap">
              <svg viewBox="0 0 540 140" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="transfersAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal guide lines */}
                <line x1="28" y1="15" x2="520" y2="15" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="20" y="18" fontSize="8.5" fill="#94a3b8" textAnchor="end">200</text>

                <line x1="28" y1="45" x2="520" y2="45" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="20" y="48" fontSize="8.5" fill="#94a3b8" textAnchor="end">150</text>

                <line x1="28" y1="75" x2="520" y2="75" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="20" y="78" fontSize="8.5" fill="#94a3b8" textAnchor="end">100</text>

                <line x1="28" y1="105" x2="520" y2="105" stroke="#f1f5f9" strokeDasharray="3 3" />
                <text x="20" y="108" fontSize="8.5" fill="#94a3b8" textAnchor="end">50</text>

                <line x1="28" y1="125" x2="520" y2="125" stroke="#e2e8f0" />
                <text x="20" y="128" fontSize="8.5" fill="#94a3b8" textAnchor="end">0</text>

                {/* X labels */}
                <text x="50" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">Apr 2026</text>
                <text x="140" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">May 2026</text>
                <text x="235" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">Jun 2026</text>
                <text x="330" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">Jul 2026</text>
                <text x="425" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">Aug 2026</text>
                <text x="500" y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">Sep 2026</text>

                {/* Shaded Area for transfers */}
                <path
                  d="M 50 114 C 95 110, 120 108, 140 108 C 190 108, 215 112, 235 112 C 285 112, 310 92, 330 92 C 380 92, 405 82, 425 82 C 465 82, 485 74, 500 74 L 500 125 L 50 125 Z"
                  fill="url(#transfersAreaGrad)"
                />

                {/* 1. Transfers line (Green) */}
                <path
                  d="M 50 114 C 95 110, 120 108, 140 108 C 190 108, 215 112, 235 112 C 285 112, 310 92, 330 92 C 380 92, 405 82, 425 82 C 465 82, 485 74, 500 74"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.2"
                />
                {[[50, 114], [140, 108], [235, 112], [330, 92], [425, 82], [500, 74]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="3" fill="#10b981" stroke="#ffffff" strokeWidth="1.4" />
                ))}

                {/* 2. Settlements line (Orange) */}
                <path
                  d="M 50 96 C 95 82, 120 76, 140 76 C 190 76, 215 88, 235 88 C 285 88, 310 64, 330 64 C 380 64, 405 48, 425 48 C 465 48, 485 52, 500 52"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="2.2"
                />
                {[[50, 96], [140, 76], [235, 88], [330, 64], [425, 48], [500, 52]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="3" fill="#f97316" stroke="#ffffff" strokeWidth="1.4" />
                ))}

                {/* 3. Trades line (Blue) */}
                <path
                  d="M 50 76 C 95 54, 120 48, 140 48 C 190 48, 215 70, 235 70 C 285 70, 310 38, 330 38 C 380 38, 405 24, 425 24 C 465 24, 485 20, 500 20"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.2"
                />
                {[[50, 76], [140, 48], [235, 70], [330, 38], [425, 24], [500, 20]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="3" fill="#2563eb" stroke="#ffffff" strokeWidth="1.4" />
                ))}
              </svg>
            </div>
          </div>

          {/* Status Donut */}
          <div className="ops-chart-card">
            <div className="ops-chart-card-header">
              <div className="ops-chart-card-title-wrap">
                <div className="ops-chart-card-icon-badge" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <FileCheck size={14} />
                </div>
                <div>
                  <h4 className="ops-chart-card-title">Transaction Status (This Quarter)</h4>
                  <p className="ops-chart-card-subtitle">Consolidated transaction execution rate</p>
                </div>
              </div>
              <span className="ops-chart-count-badge">2,156 Total</span>
            </div>

            <div className="ops-donut-layout">
              {/* Left: Donut Visual with bold center metrics */}
              <div className="ops-donut-visual-box">
                <svg viewBox="0 0 120 120">
                  <g transform="rotate(-90 60 60)">
                    <circle cx="60" cy="60" r="44" fill="none" stroke="#f1f5f9" strokeWidth="11" />
                    {/* Completed: 74.1% (204.9) */}
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="11"
                      strokeDasharray="204.9 276.5"
                      strokeDashoffset="0"
                      className="ops-donut-slice"
                    />
                    {/* Pending: 12.0% (33.1) */}
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="11"
                      strokeDasharray="33.1 276.5"
                      strokeDashoffset="-204.9"
                      className="ops-donut-slice"
                    />
                    {/* Failed: 6.3% (17.4) */}
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="11"
                      strokeDasharray="17.4 276.5"
                      strokeDashoffset="-238.0"
                      className="ops-donut-slice"
                    />
                    {/* Under Review: 4.1% (11.3) */}
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="11"
                      strokeDasharray="11.3 276.5"
                      strokeDashoffset="-255.4"
                      className="ops-donut-slice"
                    />
                    {/* Disputed: 3.6% (9.7) */}
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="11"
                      strokeDasharray="9.7 276.5"
                      strokeDashoffset="-266.7"
                      className="ops-donut-slice"
                    />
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
                    2,156
                  </text>
                  <text
                    x="60"
                    y="71"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="7.5"
                    fontWeight="700"
                    fill="#64748b"
                    letterSpacing="0.06em"
                  >
                    TRANSACTIONS
                  </text>
                </svg>
              </div>

              {/* Right: Modern Structured Category Breakdown Rows */}
              <div className="ops-donut-legend-breakdown">
                {donutBreakdown.map((item: any, idx: number) => (
                  <div key={idx} className="ops-breakdown-card-row">
                    <div className="ops-breakdown-row-top">
                      <div className="ops-breakdown-lbl">
                        <span className="ops-breakdown-dot" style={{ backgroundColor: item.color }} />
                        <span className="ops-breakdown-name">{item.label}</span>
                      </div>
                      <div className="ops-breakdown-stat-group">
                        <span className="ops-breakdown-count-pill" style={{ color: item.color, backgroundColor: item.bg }}>
                          {item.count}
                        </span>
                        <span className="ops-breakdown-pct">{item.pct}</span>
                      </div>
                    </div>
                    {/* Progress Bar beneath row */}
                    <div className="ops-breakdown-track">
                      <div
                        className="ops-breakdown-fill"
                        style={{ width: item.pct, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Insight Pill */}
            <div className="ops-donut-footer-insight">
              <span className="ops-donut-insight-dot" />
              <span><strong>Completed transactions</strong> reach an overall success rate of <strong>74.1%</strong> this quarter.</span>
            </div>
          </div>
        </div>

        {/* 5. ROW 3: Operational Alerts (Left) + Recent Trades (Right) */}
        <div className="ops-grid-alerts-trades">
          {/* Operational Alerts Box */}
          <div className="ops-white-card ops-alerts-left-card">
            <div className="ops-alerts-top">
              <h3>Operational Alerts</h3>
              <a href="#alerts" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </a>
            </div>
            <div className="ops-alerts-body">
              {Array.isArray(operationalAlerts) && operationalAlerts.map((alert, idx) => {
                const title = typeof alert === 'string' ? alert : (alert.title || alert.message || alert.name || '');
                const time = typeof alert === 'object' ? (alert.time || alert.timestamp || '') : '';
                const desc = typeof alert === 'object' ? alert.desc : '';
                const color = typeof alert === 'object' && alert.color
                  ? alert.color
                  : (idx === 0 ? 'red' : idx === 1 ? 'orange' : 'blue');

                return (
                  <div key={alert?.id || idx} className="ops-alert-entry">
                    <div className={`alert-bullet-ring ${color}`}>
                      <div className="alert-bullet-core" />
                    </div>
                    <div className="alert-msg-wrap">
                      <div className="alert-msg-title-line">
                        <span className="alert-msg-bold">{title}</span>
                        {time && <span className="alert-msg-time">{time}</span>}
                      </div>
                      {desc && <p className="alert-msg-hint">{desc}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Trades Table */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-trades">
                <FileText size={15} color="#2563eb" />
                <span>Recent Trades</span>
              </h3>
              <Link to="/operations/pending-trades" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Trade ID</th>
                    <th>Company</th>
                    <th>Share Class</th>
                    <th>Investor</th>
                    <th>Value (₹)</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(recentTrades) && recentTrades.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.tradeId}</td>
                      <td>{item.company}</td>
                      <td>{item.shareClass}</td>
                      <td>{item.investor}</td>
                      <td className="strong-col">{item.value}</td>
                      <td>{renderBadge(item.status)}</td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 6. ROW 4: Failed Transactions + Recent Transfers (Side by Side) */}
        <div className="ops-grid-2-cols">
          {/* Failed Transactions */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-failed">
                <AlertTriangle size={15} color="#172554" />
                <span>Failed Transactions</span>
              </h3>
              <Link to="/operations/failed-transactions" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-substat-box">
              <div className="ops-substat-unit">
                <div className="ops-substat-icon-wrap" style={{ background: '#fee2e2', color: '#ef4444' }}>
                  <RefreshCw size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Total Failed</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">28</span>
                    <span className="ops-substat-trend negative">
                      <ArrowUpRight size={10} /> +133%
                    </span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Resolution Rate</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">78%</span>
                    <span className="ops-substat-trend positive">
                      <ArrowUpRight size={10} /> +12%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Txn ID</th>
                    <th>Type</th>
                    <th>Amount (₹)</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(failedList) && failedList.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.txnId}</td>
                      <td>{item.type}</td>
                      <td className="strong-col">{item.amount}</td>
                      <td style={{ color: '#dc2626', fontWeight: 600 }}>{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Transfers Table */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-transfers">
                <ArrowRightLeft size={15} color="#1d4ed8" />
                <span>Recent Transfers</span>
              </h3>
              <Link to="/operations/pending-transfers" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Transfer ID</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Shares</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(recentTransfers) && recentTransfers.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.transferId}</td>
                      <td>{item.from}</td>
                      <td>{item.to}</td>
                      <td className="strong-col">{item.shares}</td>
                      <td>{renderBadge(item.status)}</td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 7. ROW 5: Escrow Monitoring + Settlement Monitoring (Below Failed Transactions) */}
        <div className="ops-grid-2-cols">
          {/* Escrow Monitoring */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-escrow">
                <Landmark size={15} color="#1e3a8a" />
                <span>Escrow Monitoring</span>
              </h3>
              <Link to="/operations/escrow-monitoring" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-substat-box">
              <div className="ops-substat-unit">
                <div className="ops-substat-icon-wrap" style={{ background: '#dcfce7', color: '#16a34a' }}>
                  <FileText size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Total Escrow Balance</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">₹ 12.8 Cr</span>
                    <span className="ops-substat-trend positive">
                      <ArrowUpRight size={10} /> +25%
                    </span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">On Hold</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">₹ 2.4 Cr</span>
                    <span className="ops-substat-trend negative">
                      <ArrowUpRight size={10} /> +12%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Escrow ID</th>
                    <th>Company</th>
                    <th>Balance (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(escrowList) && escrowList.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.escrowId}</td>
                      <td>{item.company}</td>
                      <td className="strong-col">{item.balance}</td>
                      <td>{renderBadge(item.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Settlement Monitoring */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-settlement">
                <FileCheck size={15} color="#1e40af" />
                <span>Settlement Monitoring</span>
              </h3>
              <Link to="/operations/settlement-monitoring" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-substat-box">
              <div className="ops-substat-unit">
                <div className="ops-substat-icon-wrap" style={{ background: '#f3e8ff', color: '#9333ea' }}>
                  <Landmark size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Pending Settlements</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">45</span>
                    <span className="ops-substat-trend negative">
                      <ArrowUpRight size={10} /> +80%
                    </span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Avg. Settlement Time</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">1.6 Days</span>
                    <span className="ops-substat-trend positive">
                      <ArrowDownRight size={10} /> -20%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Settlement ID</th>
                    <th>Trade ID</th>
                    <th>Amount (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(settlementList) && settlementList.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.settlementId}</td>
                      <td className="code-col">{item.tradeId}</td>
                      <td className="strong-col">{item.amount}</td>
                      <td>{renderBadge(item.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 7. TWO COLUMN TABLES: Disputes Overview + Support Tickets */}
        <div className="ops-grid-2-cols">
          {/* Disputes Overview */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-disputes">
                <Headphones size={15} color="#3b82f6" />
                <span>Disputes Overview</span>
              </h3>
              <Link to="/operations/disputes" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-substat-box">
              <div className="ops-substat-unit">
                <div className="ops-substat-icon-wrap" style={{ background: '#ffedd5', color: '#f97316' }}>
                  <Headphones size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Open Disputes</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">6</span>
                    <span className="ops-substat-trend negative">
                      <ArrowUpRight size={10} /> +50%
                    </span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-icon-wrap" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                  <RefreshCw size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Resolved This Quarter</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">12</span>
                    <span className="ops-substat-trend positive">
                      <ArrowUpRight size={10} /> +33%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Dispute ID</th>
                    <th>Related Txn</th>
                    <th>Type</th>
                    <th>Raised By</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(disputeList) && disputeList.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.disputeId}</td>
                      <td className="code-col">{item.relatedTxn}</td>
                      <td>{item.type}</td>
                      <td>{item.raisedBy}</td>
                      <td>{renderBadge(item.status)}</td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Support Tickets */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-tickets">
                <FileCheck size={15} color="#0284c7" />
                <span>Support Tickets</span>
              </h3>
              <Link to="/operations/support-tickets" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="ops-substat-box">
              <div className="ops-substat-unit">
                <div className="ops-substat-icon-wrap" style={{ background: '#dcfce7', color: '#16a34a' }}>
                  <FileText size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Open Tickets</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">14</span>
                    <span className="ops-substat-trend negative">
                      <ArrowUpRight size={10} /> +27%
                    </span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-icon-wrap" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                  <Clock size={14} />
                </div>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Avg. Resolution Time</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">1.8 Days</span>
                    <span className="ops-substat-trend positive">
                      <ArrowDownRight size={10} /> -30%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Ticket ID</th>
                    <th>Category</th>
                    <th>Raised By</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(ticketList) && ticketList.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="code-col">{item.ticketId}</td>
                      <td>{item.category}</td>
                      <td>{item.raisedBy}</td>
                      <td>
                        <span className={`prio-pill ${(item.priority || "medium").toLowerCase()}`}>
                          {item.priority}
                        </span>
                      </td>
                      <td>{renderBadge(item.status)}</td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OperationsDashboard;
