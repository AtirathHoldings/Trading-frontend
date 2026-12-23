import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Search,
  X,
} from 'lucide-react';
import Header from '../../components/Header';
import { Link, useNavigate } from 'react-router-dom';
import { adminOperationsApi, adminParentApi } from '../adminApi';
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
  totalTrades: '0',
  totalTransfers: '0',
  escrowValue: '₹ 0',
  settlementsCount: '0',
  failedCount: '0',
  openDisputes: '0',
  openTickets: '0',
  kpis: [
    { label: 'Total Trades', value: '0', change: '+0%', isPositive: true },
    { label: 'Total Transfers', value: '0', change: '+0%', isPositive: true },
    { label: 'Escrow Value', value: '₹ 0', change: '+0%', isPositive: true },
    { label: 'Settlements', value: '0', change: '+0%', isPositive: true },
    { label: 'Failed Transactions', value: '0', change: '+0%', isPositive: false },
    { label: 'Open Disputes', value: '0', change: '+0%', isPositive: false }
  ],
  operationalAlerts: [],
  recentTrades: [],
  recentTransfers: [],
  escrowAccounts: [],
  settlements: [],
  failedTransactions: [],
  disputes: [],
  tickets: []
};

const OperationsDashboard: React.FC = () => {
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

  const navigate = useNavigate();
  const [opsData, setOpsData] = useState<any>(null);
  const [hoveredPieIdx, setHoveredPieIdx] = useState<number | null>(null);

  const [apiCompanies, setApiCompanies] = useState<string[]>([]);

  const companies: string[] = useMemo(() => {
    const fromOps = Array.isArray(opsData?.companies) ? opsData.companies : [];
    const merged = fromOps.length > 0 ? fromOps : apiCompanies;
    return ['All Companies', ...Array.from(new Set<string>(merged))];
  }, [opsData?.companies, apiCompanies]);

  useEffect(() => {
    adminParentApi.getSubsidiaries()
      .then((res: any) => {
        const list = Array.isArray(res) ? res : (res?.companies || res?.data || []);
        const names = list
          .map((c: any) => c.companyName || c.company_name || c.name)
          .filter(Boolean);
        if (names.length > 0) setApiCompanies(names);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    adminOperationsApi.getDashboard()
      .then((data: any) => {
        if (data && Object.keys(data).length > 0) {
          setOpsData(data);
        } else {
          setOpsData(null);
        }
      })
      .catch((err) => {
        console.warn('Operations dashboard error:', err);
        setOpsData(null);
      });
  }, []);

  const defaultDonutBreakdown: any[] = [];

  const donutBreakdown = useMemo(() => {
    if (opsData?.donutBreakdown && Array.isArray(opsData.donutBreakdown) && opsData.donutBreakdown.length > 0) {
      return opsData.donutBreakdown;
    }
    if (opsData?.breakdown && Array.isArray(opsData.breakdown) && opsData.breakdown.length > 0) {
      return opsData.breakdown;
    }
    return defaultDonutBreakdown;
  }, [opsData]);

  const donutTotal = useMemo(() => {
    return donutBreakdown.reduce((acc: number, item: any) => {
      const val = parseInt(String(item.count || item.value || 0).replace(/,/g, ''), 10) || 0;
      return acc + val;
    }, 0);
  }, [donutBreakdown]);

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
    : (Array.isArray(opsData?.operationalAlerts) ? opsData.operationalAlerts : []);

  // Recent Trades
  const recentTrades: TradeItem[] = Array.isArray(opsData?.recentTrades)
    ? opsData.recentTrades
    : (Array.isArray(opsData?.trades) ? opsData.trades : []);

  // Recent Transfers
  const recentTransfers: TransferItem[] = Array.isArray(opsData?.recentTransfers)
    ? opsData.recentTransfers
    : (Array.isArray(opsData?.transfers) ? opsData.transfers : []);

  // Escrow Monitoring
  const escrowList: EscrowItem[] = Array.isArray(opsData?.escrowList)
    ? opsData.escrowList
    : (Array.isArray(opsData?.escrowAccounts) ? opsData.escrowAccounts : []);

  // Settlement Monitoring
  const settlementList: SettlementItem[] = Array.isArray(opsData?.settlementList)
    ? opsData.settlementList
    : (Array.isArray(opsData?.settlements) ? opsData.settlements : []);

  // Failed Transactions
  const failedList: FailedTxnItem[] = Array.isArray(opsData?.failedList)
    ? opsData.failedList
    : (Array.isArray(opsData?.failedTransactions) ? opsData.failedTransactions : []);

  // Disputes Overview
  const disputeList: DisputeItem[] = Array.isArray(opsData?.disputeList)
    ? opsData.disputeList
    : (Array.isArray(opsData?.disputes) ? opsData.disputes : []);

  // Support Tickets
  const ticketList: TicketItem[] = Array.isArray(opsData?.ticketList)
    ? opsData.ticketList
    : (Array.isArray(opsData?.tickets) ? opsData.tickets : []);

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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <div
                className="ops-select-box"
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
              {(!opsData?.volumeTrend || opsData.volumeTrend.length === 0) ? (
                <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '13px' }}>
                  No transaction volume data available
                </div>
              ) : (() => {
                const trend = opsData.volumeTrend;
                const maxVal = Math.max(1, ...trend.flatMap((d: any) => [Number(d.trades) || 0, Number(d.transfers) || 0, Number(d.settlements) || 0]));
                const yMax = Math.ceil(maxVal * 1.15);
                const stepX = trend.length > 1 ? 450 / (trend.length - 1) : 0;
                const getX = (i: number) => (trend.length === 1 ? 275 : 50 + i * stepX);
                const getY = (val: number) => 125 - ((Number(val) || 0) / yMax) * 110;
                const buildPath = (key: string) =>
                  trend.map((d: any, i: number) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d[key])}`).join(' ');

                return (
                  <svg viewBox="0 0 540 140" preserveAspectRatio="none">
                    {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
                      const val = Math.round(yMax * f);
                      const y = 125 - f * 110;
                      return (
                        <g key={idx}>
                          <line x1="28" y1={y} x2="520" y2={y} stroke={idx === 0 ? '#e2e8f0' : '#f1f5f9'} strokeDasharray={idx === 0 ? undefined : '3 3'} />
                          <text x="20" y={y + 3} fontSize="8.5" fill="#94a3b8" textAnchor="end">{val}</text>
                        </g>
                      );
                    })}
                    {trend.map((d: any, i: number) => (
                      <text key={i} x={getX(i)} y="137" fontSize="8.5" fill="#64748b" textAnchor="middle">{d.month || d.label || ''}</text>
                    ))}
                    <path d={buildPath('transfers')} fill="none" stroke="#10b981" strokeWidth="2.2" />
                    <path d={buildPath('settlements')} fill="none" stroke="#f97316" strokeWidth="2.2" />
                    <path d={buildPath('trades')} fill="none" stroke="#2563eb" strokeWidth="2.2" />
                    {trend.map((d: any, i: number) => (
                      <g key={i}>
                        <circle cx={getX(i)} cy={getY(d.transfers)} r="3" fill="#10b981" stroke="#ffffff" strokeWidth="1.4" />
                        <circle cx={getX(i)} cy={getY(d.settlements)} r="3" fill="#f97316" stroke="#ffffff" strokeWidth="1.4" />
                        <circle cx={getX(i)} cy={getY(d.trades)} r="3" fill="#2563eb" stroke="#ffffff" strokeWidth="1.4" />
                      </g>
                    ))}
                  </svg>
                );
              })()}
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
              <span className="ops-chart-count-badge">{donutTotal.toLocaleString()} Total</span>
            </div>

            <div className="ops-donut-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
              {/* Solid Pie Chart */}
              <div className="ops-donut-visual-box" style={{ position: 'relative', width: '175px', height: '175px', flexShrink: 0 }}>
                {hoveredPieIdx !== null && donutBreakdown[hoveredPieIdx] && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-10px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#0f172a',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.25)',
                      zIndex: 10,
                      pointerEvents: 'none',
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: donutBreakdown[hoveredPieIdx].color || '#2563eb' }} />
                    <span>{donutBreakdown[hoveredPieIdx].label}</span>
                    <span style={{ color: '#93c5fd' }}>({donutBreakdown[hoveredPieIdx].pct || `${donutBreakdown[hoveredPieIdx].count}`})</span>
                  </div>
                )}
                <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                  {donutTotal <= 0 ? (
                    <circle cx="60" cy="60" r="52" fill="#f1f5f9" />
                  ) : (
                    (() => {
                      let currentAngle = -90;
                      const cx = 60;
                      const cy = 60;
                      const r = 52;
                      return donutBreakdown.map((item: any, idx: number) => {
                        const count = parseInt(String(item.count || item.value || 0).replace(/,/g, ''), 10) || 0;
                        if (count <= 0) return null;
                        const sliceAngle = (count / donutTotal) * 360;
                        const pctVal = (count / donutTotal) * 100;
                        const startRad = (currentAngle * Math.PI) / 180;
                        const endRad = ((currentAngle + sliceAngle) * Math.PI) / 180;
                        const midRad = ((currentAngle + sliceAngle / 2) * Math.PI) / 180;
                        const isHovered = hoveredPieIdx === idx;
                        const offsetR = isHovered ? 3 : 0;
                        const dx = Math.cos(midRad) * offsetR;
                        const dy = Math.sin(midRad) * offsetR;

                        let d = '';
                        if (sliceAngle >= 359.99) {
                          d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
                        } else {
                          const x1 = cx + r * Math.cos(startRad);
                          const y1 = cy + r * Math.sin(startRad);
                          const x2 = cx + r * Math.cos(endRad);
                          const y2 = cy + r * Math.sin(endRad);
                          const largeArc = sliceAngle > 180 ? 1 : 0;
                          d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                        }

                        const labelX = cx + r * 0.62 * Math.cos(midRad);
                        const labelY = cy + r * 0.62 * Math.sin(midRad);
                        currentAngle += sliceAngle;

                        return (
                          <g
                            key={idx}
                            transform={`translate(${dx}, ${dy})`}
                            style={{ cursor: 'pointer', transition: 'transform 0.15s ease' }}
                            onMouseEnter={() => setHoveredPieIdx(idx)}
                            onMouseLeave={() => setHoveredPieIdx(null)}
                          >
                            <path
                              d={d}
                              fill={item.color || '#2563eb'}
                              stroke="#ffffff"
                              strokeWidth="1.5"
                            />
                            {pctVal >= 8 && (
                              <text
                                x={labelX}
                                y={labelY}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill="#ffffff"
                                fontSize="7.5"
                                fontWeight="700"
                                pointerEvents="none"
                              >
                                {`${pctVal.toFixed(1)}%`}
                              </text>
                            )}
                          </g>
                        );
                      });
                    })()
                  )}
                </svg>
              </div>
            </div>

            {/* Footer Insight Pill */}
            <div className="ops-donut-footer-insight">
              <span className="ops-donut-insight-dot" />
              <span><strong>Transaction completion rate:</strong> <strong>{donutTotal > 0 ? (donutBreakdown.find((d: any) => d.label === 'Completed')?.pct || '0%') : '0%'}</strong> this quarter.</span>
            </div>
          </div>
        </div>

        {/* 5. ROW 3: Operational Alerts (Left) + Recent Trades (Right) */}
        <div className="ops-grid-alerts-trades">
          {/* Operational Alerts Box */}
          <div className="ops-white-card ops-alerts-left-card">
            <div className="ops-alerts-top">
              <h3 className="ops-card-title-text">
                <AlertTriangle size={15} />
                <span>Operational Alerts</span>
              </h3>
              <a href="#alerts" className="ops-view-link">
                <span>View All</span>
                <ChevronRight size={11} strokeWidth={2.4} />
              </a>
            </div>
            <div className="ops-alerts-body">
              {operationalAlerts.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                  No operational alerts found
                </div>
              ) : (
                operationalAlerts.map((alert: any, idx: number) => {
                  const title = typeof alert === 'string' ? alert : (alert.title || alert.message || alert.name || '');
                  const time = typeof alert === 'object' ? (alert.time || alert.timestamp || '') : '';
                  const desc = typeof alert === 'object' ? alert.desc : '';
                  const color = typeof alert === 'object' && alert.color
                    ? alert.color
                    : (idx === 0 ? 'red' : idx === 1 ? 'orange' : 'blue');

                  const lowerTitle = title.toLowerCase();
                  const targetRoute = (typeof alert === 'object' && (alert.route || alert.path || alert.link))
                    || (lowerTitle.includes('escrow') ? '/operations/escrow-monitoring'
                      : lowerTitle.includes('settlement') ? '/operations/settlement-monitoring'
                        : lowerTitle.includes('transfer') ? '/operations/pending-transfers'
                          : lowerTitle.includes('failed') ? '/operations/failed-transactions'
                            : lowerTitle.includes('dispute') ? '/operations/dispute-resolution'
                              : lowerTitle.includes('ticket') || lowerTitle.includes('support') ? '/operations/support-tickets'
                                : lowerTitle.includes('reconcil') ? '/operations/reconciliation'
                                  : '/operations/pending-trades');

                  return (
                    <div
                      key={alert?.id || idx}
                      className="ops-alert-entry"
                      onClick={() => navigate(targetRoute)}
                      style={{ cursor: 'pointer' }}
                    >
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
                })
              )}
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
                  {recentTrades.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent trades found
                      </td>
                    </tr>
                  ) : (
                    recentTrades.map(item => (
                      <tr key={item.id}>
                        <td className="code-col">{item.tradeId}</td>
                        <td>{item.company}</td>
                        <td>{item.shareClass}</td>
                        <td>{item.investor}</td>
                        <td className="strong-col">{item.value}</td>
                        <td>{renderBadge(item.status)}</td>
                        <td>{item.date}</td>
                      </tr>
                    ))
                  )}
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
              <h3 className="ops-card-title-text h-color-escrow">
                <AlertTriangle size={15} color="#1e3a8a" />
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
                    <span className="ops-substat-num">{failedList.length}</span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Resolution Rate</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">{opsData?.resolutionRate || '0%'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>Txn ID</th>
                    <th>Type</th>
                    <th>Amount (₹)</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {failedList.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No failed transactions found
                      </td>
                    </tr>
                  ) : (
                    failedList.map(item => (
                      <tr key={item.id}>
                        <td className="code-col">{item.txnId}</td>
                        <td>{item.type}</td>
                        <td className="strong-col">{item.amount}</td>
                        <td style={{ color: '#dc2626', fontWeight: 600 }}>{item.reason}</td>
                      </tr>
                    ))
                  )}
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
                    <th>Transfer ID</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Shares</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent transfers found
                      </td>
                    </tr>
                  ) : (
                    recentTransfers.map(item => (
                      <tr key={item.id}>
                        <td className="code-col">{item.transferId}</td>
                        <td>{item.from}</td>
                        <td>{item.to}</td>
                        <td className="strong-col">{item.shares}</td>
                        <td>{renderBadge(item.status)}</td>
                        <td>{item.date}</td>
                      </tr>
                    ))
                  )}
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
                    <span className="ops-substat-num">{opsData?.escrowValue || opsData?.totalEscrowBalance || '₹ 0'}</span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">On Hold</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">{opsData?.onHoldBalance || '₹ 0'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-table-responsive-wrapper">
              <table className="ops-exact-table">
                <thead>
                  <tr>
                    <th>Escrow ID</th>
                    <th>Company</th>
                    <th>Balance (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {escrowList.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No escrow accounts found
                      </td>
                    </tr>
                  ) : (
                    escrowList.map(item => (
                      <tr key={item.id}>
                        <td className="code-col">{item.escrowId}</td>
                        <td>{item.company}</td>
                        <td className="strong-col">{item.balance}</td>
                        <td>{renderBadge(item.status)}</td>
                      </tr>
                    ))
                  )}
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
                    <span className="ops-substat-num">{settlementList.filter(s => s.status === 'Pending').length || opsData?.pendingSettlements || 0}</span>
                  </div>
                </div>
              </div>

              <div className="ops-substat-unit" style={{ marginLeft: 'auto' }}>
                <div className="ops-substat-details">
                  <span className="ops-substat-title">Avg. Settlement Time</span>
                  <div className="ops-substat-value-line">
                    <span className="ops-substat-num">{opsData?.avgSettlementTime || '0 Days'}</span>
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
                  {settlementList.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No settlements found
                      </td>
                    </tr>
                  ) : (
                    settlementList.map(item => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td className="code-col">{item.settlementId}</td>
                        <td className="code-col">{item.tradeId}</td>
                        <td className="strong-col">{item.amount}</td>
                        <td>{renderBadge(item.status)}</td>
                      </tr>
                    ))
                  )}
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
                    <span className="ops-substat-num">{disputeList.filter(d => d.status === 'Open' || d.status === 'Under Review').length || opsData?.openDisputes || 0}</span>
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
                    <span className="ops-substat-num">{disputeList.filter(d => (d.status as string) === 'Resolved').length || opsData?.resolvedDisputes || 0}</span>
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
                  {disputeList.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No disputes found
                      </td>
                    </tr>
                  ) : (
                    disputeList.map(item => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td className="code-col">{item.disputeId}</td>
                        <td className="code-col">{item.relatedTxn}</td>
                        <td>{item.type}</td>
                        <td>{item.raisedBy}</td>
                        <td>{renderBadge(item.status)}</td>
                        <td>{item.date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Support Tickets */}
          <div className="ops-white-card">
            <div className="ops-card-heading-bar">
              <h3 className="ops-card-title-text h-color-escrow">
                <FileCheck size={15} color="#1e3a8a" />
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
                    <span className="ops-substat-num">{ticketList.filter(t => t.status === 'Open' || t.status === 'In Progress').length || opsData?.openTickets || 0}</span>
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
                    <span className="ops-substat-num">{opsData?.avgResolutionTime || '0 Days'}</span>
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
                  {ticketList.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No support tickets found
                      </td>
                    </tr>
                  ) : (
                    ticketList.map(item => (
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

export default OperationsDashboard;
