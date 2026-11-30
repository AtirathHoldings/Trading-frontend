import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  MoreHorizontal,
  Search,
  Filter,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  X,
} from 'lucide-react';
import {
  FaWallet,
  FaHourglassHalf,
  FaLock,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import '../../style/escrowsettlementstyle/escrow.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  createEscrowTransaction,
  type EscrowDashboardDto,
  fetchEscrowDashboard,
  formatIndianNumber,
  formatInrCurrency,
  rememberEscrowId,
} from './escrowApi';
import { fetchNegotiationCompanies, type NegotiationCompanyOption } from '../Negotiation/negotiationApi';

const tabs = [
  'All',
  'Pending Funding',
  'Funds in Escrow',
  'Shares Locked',
  'Transfer in Progress',
  'Completed',
  'Cancelled',
];

const statusToClass = (status: string): string => {
  switch ((status || '').toLowerCase()) {
    case 'pending funding':
      return 'pending-funding';
    case 'funds in escrow':
      return 'funds-in';
    case 'shares locked':
      return 'shares-locked';
    case 'transfer in progress':
      return 'transfer-prog';
    case 'completed':
      return 'completed';
    default:
      return 'cancelled';
  }
};

const parseTrendBadge = (raw?: string | null): { text: string; isPositive: boolean } => {
  if (!raw) return { text: '0%', isPositive: true };
  const isPositive = !raw.includes('↓') && !raw.trim().startsWith('-');
  const match = raw.match(/(\d+%)/);
  return {
    text: `${isPositive ? '+' : '-'}${match ? match[1] : raw}`,
    isPositive,
  };
};

const EscrowDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [valueTimeframe, setValueTimeframe] = useState('This Month');

  const [dashboard, setDashboard] = useState<EscrowDashboardDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [companies, setCompanies] = useState<NegotiationCompanyOption[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    tradeId: '',
    negotiationId: '',
    companySymbol: '',
    companyName: '',
    buyerMemberId: 'ATG10027',
    sellerMemberId: 'ATG10056',
    quantity: '',
    pricePerShare: '',
    paymentMode: 'Bank Transfer (Escrow)',
    expectedSettlement: 'T+3 Days',
  });

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchQuery), 250);
    return () => window.clearTimeout(t);
  }, [searchQuery]);

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowDashboard({
        tab: activeTab,
        search: debouncedSearch,
        page: currentPage,
        size: pageSize,
      });
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load escrow dashboard.');
    }
  }, [activeTab, debouncedSearch, currentPage, pageSize]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    fetchNegotiationCompanies()
      .then((list) => {
        setCompanies(list);
        if (list.length > 0) {
          setCreateForm((prev) => ({
            ...prev,
            companySymbol: prev.companySymbol || list[0].symbol,
            companyName: prev.companyName || list[0].companyName,
          }));
        }
      })
      .catch(() => {
        // leave empty
      });
  }, []);

  useEffect(() => {
    const handleOutsideClick = () => {
      setOpenDropdownId(null);
      setShowHeaderMenu(false);
      setShowFilters(false);
    };
    if (openDropdownId !== null || showHeaderMenu || showFilters) {
      document.addEventListener('click', handleOutsideClick);
    }
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [openDropdownId, showHeaderMenu, showFilters]);

  const summary = dashboard?.summary;
  const kpiCards = useMemo(() => {
    const tTotal = parseTrendBadge(summary?.totalTransactionsChange);
    const tPending = parseTrendBadge(summary?.pendingFundingChange);
    const tFunds = parseTrendBadge(summary?.fundsInEscrowChange);
    const tLocked = parseTrendBadge(summary?.sharesLockedChange);
    const tCompleted = parseTrendBadge(summary?.completedSettlementsChange);
    const tFailed = parseTrendBadge(summary?.failedCancelledChange);

    return [
      {
        id: 1,
        label: 'Total Escrow Transactions',
        tab: 'All',
        value: String(summary?.totalTransactions ?? 0),
        trend: tTotal.text,
        isPositive: tTotal.isPositive,
        colorClass: 'blue',
        icon: <FaWallet size={16} />,
      },
      {
        id: 2,
        label: 'Pending Funding',
        tab: 'Pending Funding',
        value: String(summary?.pendingFunding ?? 0),
        trend: tPending.text,
        isPositive: tPending.isPositive,
        colorClass: 'orange',
        icon: <FaHourglassHalf size={16} />,
      },
      {
        id: 3,
        label: 'Funds in Escrow',
        tab: 'Funds in Escrow',
        value: summary?.fundsInEscrowFormatted || '₹ 0',
        trend: tFunds.text,
        isPositive: tFunds.isPositive,
        colorClass: 'green',
        icon: <FaLock size={16} />,
      },
      {
        id: 4,
        label: 'Shares Locked',
        tab: 'Shares Locked',
        value: summary?.sharesLockedFormatted || '0',
        trend: tLocked.text,
        isPositive: tLocked.isPositive,
        colorClass: 'blue',
        icon: <FaShieldAlt size={16} />,
      },
      {
        id: 5,
        label: 'Completed Settlements',
        tab: 'Completed',
        value: String(summary?.completedSettlements ?? 0),
        trend: tCompleted.text,
        isPositive: tCompleted.isPositive,
        colorClass: 'lightgreen',
        icon: <FaCheckCircle size={16} />,
      },
      {
        id: 6,
        label: 'Failed / Cancelled',
        tab: 'Cancelled',
        value: String(summary?.failedCancelled ?? 0),
        trend: tFailed.text,
        isPositive: tFailed.isPositive,
        colorClass: 'red',
        icon: <FaTimesCircle size={16} />,
      },
    ];
  }, [summary]);

  const donutData = useMemo(
    () =>
      (dashboard?.statusBreakdown?.items || []).map((it) => ({
        name: it.status,
        value: it.count,
        percentage: it.percentage,
        color: it.color,
      })),
    [dashboard]
  );

  const barData = useMemo(() => {
    const months = dashboard?.settlementTrend?.months || [];
    const comp = dashboard?.settlementTrend?.completed || [];
    const pend = dashboard?.settlementTrend?.pending || [];
    return months.map((m, idx) => ({
      name: m,
      completed: comp[idx] ?? 0,
      pending: pend[idx] ?? 0,
    }));
  }, [dashboard]);

  const areaData = useMemo(() => {
    const pts = dashboard?.escrowValueTrend?.dataPoints || [];
    if (valueTimeframe === 'Last Month') {
      return pts.map((p) => ({
        name: p.date.replace('Sep', 'Aug'),
        value: Math.round(Number(p.value) * 0.89),
      }));
    }
    return pts.map((p) => ({ name: p.date, value: Number(p.value) }));
  }, [dashboard, valueTimeframe]);

  const renderCustomDot = (props: any) => {
    const { cx, cy, index } = props;
    if (index === areaData.length - 1) {
      return <circle cx={cx} cy={cy} r={4} fill="#10b981" stroke="white" strokeWidth={2} />;
    }
    return <circle cx={cx} cy={cy} r={2} fill="#10b981" />;
  };

  const rows = dashboard?.transactions?.content || [];
  const totalElements = dashboard?.transactions?.totalElements ?? 0;
  const totalPages = Math.max(1, dashboard?.transactions?.totalPages ?? 1);
  const startIdx = (currentPage - 1) * pageSize;

  const handleOpenEscrow = (escrowId: string, path: '/escrow/details' | '/escrow/status') => {
    const remembered = rememberEscrowId(escrowId);
    navigate(path, { state: { escrowId: remembered } });
  };

  const handleCreateEscrow = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(createForm.quantity);
    const price = Number(createForm.pricePerShare);
    if (!createForm.tradeId.trim() || !createForm.companySymbol.trim()) {
      setCreateError('Trade ID and Company are required.');
      return;
    }
    if (!Number.isFinite(qty) || qty < 1 || !Number.isFinite(price) || price <= 0) {
      setCreateError('Please enter valid positive quantity and price per share.');
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const created = await createEscrowTransaction({
        tradeId: createForm.tradeId.trim(),
        negotiationId: createForm.negotiationId.trim() || undefined,
        companySymbol: createForm.companySymbol.trim(),
        companyName: createForm.companyName.trim() || createForm.companySymbol.trim(),
        buyerMemberId: createForm.buyerMemberId.trim(),
        sellerMemberId: createForm.sellerMemberId.trim(),
        quantity: Math.round(qty),
        pricePerShare: price,
        paymentMode: createForm.paymentMode,
        expectedSettlement: createForm.expectedSettlement,
      });
      setShowCreateModal(false);
      setCreateForm((p) => ({ ...p, tradeId: '', negotiationId: '', quantity: '', pricePerShare: '' }));
      setCurrentPage(1);
      setActiveTab('All');
      await loadDashboard();
      if (created?.escrowId) {
        handleOpenEscrow(created.escrowId, '/escrow/details');
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create escrow transaction.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="escrow-dashboard">
      <Header />
      <div className="escrow-content">
        {/* Header Section */}
        <div className="e-header-section">
          <div className="e-title-area">
            <h1 className="e-title">Escrow Dashboard</h1>
            <p className="e-subtitle">
              Track and manage all escrow transactions, share transfers and settlements.
            </p>
          </div>
          <div className="e-header-actions" style={{ position: 'relative' }}>
            <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
              + Create Escrow
            </button>
            <button
              className="btn-icon"
              onClick={(e) => {
                e.stopPropagation();
                setShowHeaderMenu((p) => !p);
              }}
            >
              <MoreHorizontal size={18} />
            </button>
            {showHeaderMenu && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '44px',
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                  zIndex: 25,
                  minWidth: '185px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{ padding: '10px 14px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                  onClick={() => navigate('/escrow/status')}
                >
                  Escrow Status
                </div>
                <div
                  style={{ padding: '10px 14px', fontSize: '13px', cursor: 'pointer', color: '#334155', borderTop: '1px solid #f1f5f9' }}
                  onClick={() => navigate('/sharelock-status')}
                >
                  Share Lock Status
                </div>
                <div
                  style={{ padding: '10px 14px', fontSize: '13px', cursor: 'pointer', color: '#334155', borderTop: '1px solid #f1f5f9' }}
                  onClick={() => navigate('/sharetransfer-status')}
                >
                  Share Transfer Status
                </div>
                <div
                  style={{ padding: '10px 14px', fontSize: '13px', cursor: 'pointer', color: '#334155', borderTop: '1px solid #f1f5f9' }}
                  onClick={() => navigate('/settlement-confirmation')}
                >
                  Settlement Confirmation
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '16px',
              fontSize: '13px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{error}</span>
            <button className="btn-icon" style={{ padding: '4px 10px', fontSize: '12px' }} onClick={loadDashboard}>
              Retry
            </button>
          </div>
        )}

        {/* KPIs */}
        <div className="e-kpi-grid">
          {kpiCards.map((kpi) => (
            <div
              className="e-kpi-card"
              key={kpi.id}
              onClick={() => {
                setActiveTab(kpi.tab);
                setCurrentPage(1);
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className={`e-kpi-icon ${kpi.colorClass}`}>{kpi.icon}</div>
              <div className="e-kpi-info">
                <span className="e-kpi-label">{kpi.label}</span>
                <span className="e-kpi-value">{kpi.value}</span>
                <span className={`e-kpi-trend ${kpi.isPositive ? 'positive' : 'negative'}`}>
                  {kpi.isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {kpi.trend}{' '}
                  <span>vs last month</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="e-charts-grid">
          {/* Status Donut */}
          <div className="e-chart-card">
            <div className="e-chart-header">
              <h3 className="e-chart-title">Escrow Transaction Status</h3>
            </div>
            <div className="e-donut-container">
              <div className="e-donut-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="e-donut-center">
                  <strong>{dashboard?.statusBreakdown?.total ?? 0}</strong>
                  <span>Transactions</span>
                </div>
              </div>
              <div className="e-donut-stats">
                {donutData.map((item, index) => (
                  <div className="e-stat-row" key={index}>
                    <div className="e-stat-label">
                      <span className="e-legend-dot" style={{ backgroundColor: item.color }}></span>
                      {item.name}
                    </div>
                    <div className="e-stat-val">
                      {item.value} <span>({Math.round(item.percentage)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Settlement Trend */}
          <div className="e-chart-card">
            <div className="e-chart-header">
              <h3 className="e-chart-title">Settlement Trend</h3>
              <div className="e-chart-legend">
                <div className="e-legend-item">
                  <span className="e-legend-dot" style={{ backgroundColor: '#10b981' }}></span> Completed
                </div>
                <div className="e-legend-item">
                  <span className="e-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span> Pending
                </div>
              </div>
            </div>
            <div className="e-chart-body">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={24} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="completed" stackId="a" fill="#10b981" />
                  <Bar dataKey="pending" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Escrow Value */}
          <div className="e-chart-card">
            <div className="e-chart-header">
              <h3 className="e-chart-title">Escrow Value</h3>
              <div className="e-area-filter">
                <select value={valueTimeframe} onChange={(e) => setValueTimeframe(e.target.value)}>
                  <option value="This Month">This Month</option>
                  <option value="Last Month">Last Month</option>
                </select>
              </div>
            </div>
            <div className="e-area-header">
              <div className="e-area-value">
                {dashboard?.escrowValueTrend?.currentValueFormatted || '₹ 0'}
                <span className="e-kpi-trend positive" style={{ fontSize: '13px' }}>
                  <ArrowUp size={14} /> {parseTrendBadge(dashboard?.escrowValueTrend?.growth).text}{' '}
                  <span style={{ fontWeight: 400 }}>vs last month</span>
                </span>
              </div>
            </div>
            <div className="e-chart-body" style={{ minHeight: '130px', marginTop: '20px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    dy={10}
                  />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorVal)"
                    dot={renderCustomDot}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="e-table-section">
          <div className="e-tabs-header">
            <div className="e-tabs">
              {tabs.map((tab) => (
                <div
                  key={tab}
                  className={`e-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                >
                  {tab}
                </div>
              ))}
            </div>
            <div className="e-table-controls" style={{ position: 'relative' }}>
              <div className="e-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search by Escrow ID, Trade ID, Company..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                <div className="e-search-divider"></div>
                <button
                  className="e-filter-inline-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFilters((p) => !p);
                  }}
                >
                  <Filter size={14} /> Filters
                </button>
              </div>
              {showFilters && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '44px',
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                    padding: '6px',
                    zIndex: 25,
                    minWidth: '170px',
                  }}
                >
                  {tabs.map((t) => (
                    <div
                      key={t}
                      style={{
                        padding: '8px 10px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        borderRadius: '6px',
                        backgroundColor: activeTab === t ? '#eff6ff' : 'transparent',
                        color: activeTab === t ? '#1d4ed8' : '#334155',
                      }}
                      onClick={() => {
                        setActiveTab(t);
                        setCurrentPage(1);
                        setShowFilters(false);
                      }}
                    >
                      {t}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="e-table-wrapper" style={{ overflowX: 'auto', width: '100%' }}>
            <table className="e-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Escrow ID</th>
                  <th>Trade ID</th>
                  <th>Company</th>
                  <th>Buyer</th>
                  <th>Seller</th>
                  <th>Quantity</th>
                  <th>Price / Share</th>
                  <th>Trade Value</th>
                  <th>Current Status</th>
                  <th>Created On</th>
                  <th>Expected Settlement</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={13} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No transactions found for "{activeTab}".
                    </td>
                  </tr>
                ) : (
                  rows.map((row, index) => (
                    <tr
                      key={row.escrowId}
                      onClick={() => handleOpenEscrow(row.escrowId, '/escrow/details')}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="grey">{startIdx + index + 1}</td>
                      <td className="grey">{row.escrowId}</td>
                      <td className="grey">{row.tradeId}</td>
                      <td style={{ fontWeight: 500 }}>{row.companyName}</td>
                      <td>{row.buyerName}</td>
                      <td>{row.sellerName}</td>
                      <td>{formatIndianNumber(row.quantity)}</td>
                      <td>₹ {formatInrCurrency(row.pricePerShare)}</td>
                      <td style={{ fontWeight: 600 }}>₹ {formatIndianNumber(Math.round(row.tradeValue))}</td>
                      <td>
                        <span className={`e-status ${statusToClass(row.currentStatus)}`}>
                          <span className="e-status-dot"></span>
                          {row.currentStatus}
                        </span>
                      </td>
                      <td className="grey">{row.createdOn}</td>
                      <td className="grey">{row.expectedSettlement}</td>
                      <td style={{ position: 'relative' }}>
                        <button
                          className="e-action-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDropdownId(openDropdownId === row.escrowId ? null : row.escrowId);
                          }}
                        >
                          <MoreHorizontal size={14} />
                        </button>
                        {openDropdownId === row.escrowId && (
                          <div
                            style={{
                              position: 'absolute',
                              right: '20px',
                              top: '30px',
                              background: 'white',
                              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              zIndex: 10,
                              display: 'flex',
                              flexDirection: 'column',
                              minWidth: '120px',
                            }}
                          >
                            <div
                              style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '13px', color: '#334155' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEscrow(row.escrowId, '/escrow/details');
                              }}
                            >
                              Details
                            </div>
                            <div
                              style={{
                                padding: '10px 16px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                color: '#334155',
                                borderTop: '1px solid #f1f5f9',
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEscrow(row.escrowId, '/escrow/status');
                              }}
                            >
                              Status
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="e-table-footer">
            <span>
              {totalElements > 0
                ? `Showing ${startIdx + 1} to ${Math.min(startIdx + rows.length, totalElements)} of ${totalElements} transactions`
                : 'Showing 0 transactions'}
            </span>
            <div className="e-pagination">
              <button
                className="e-page-btn"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`e-page-btn ${currentPage === p ? 'active' : ''}`}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="e-page-btn"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={16} />
              </button>
              <select
                className="e-page-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={8}>8 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Create Escrow Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '520px',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(15,23,42,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                Create Escrow Transaction
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            {createError && (
              <div style={{ marginBottom: '12px', padding: '8px 12px', borderRadius: '8px', backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '12px' }}>
                {createError}
              </div>
            )}
            <form onSubmit={handleCreateEscrow} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Trade ID
                  <input
                    type="text"
                    required
                    placeholder="e.g. TRD250919001"
                    value={createForm.tradeId}
                    onChange={(e) => setCreateForm((p) => ({ ...p, tradeId: e.target.value }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Company
                  <select
                    value={createForm.companySymbol}
                    onChange={(e) => {
                      const sym = e.target.value;
                      const match = companies.find((c) => c.symbol === sym);
                      setCreateForm((p) => ({
                        ...p,
                        companySymbol: sym,
                        companyName: match?.companyName || sym,
                      }));
                    }}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    {companies.length === 0 ? (
                      <option value="">Select company...</option>
                    ) : (
                      companies.map((c) => (
                        <option key={c.symbol} value={c.symbol}>
                          {c.companyName} ({c.symbol})
                        </option>
                      ))
                    )}
                  </select>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Buyer Member ID
                  <input
                    type="text"
                    required
                    value={createForm.buyerMemberId}
                    onChange={(e) => setCreateForm((p) => ({ ...p, buyerMemberId: e.target.value }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Seller Member ID
                  <input
                    type="text"
                    required
                    value={createForm.sellerMemberId}
                    onChange={(e) => setCreateForm((p) => ({ ...p, sellerMemberId: e.target.value }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Quantity (Shares)
                  <input
                    type="number"
                    min={1}
                    required
                    value={createForm.quantity}
                    onChange={(e) => setCreateForm((p) => ({ ...p, quantity: e.target.value }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                  Price / Share (₹)
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={createForm.pricePerShare}
                    onChange={(e) => setCreateForm((p) => ({ ...p, pricePerShare: e.target.value }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  className="btn-icon"
                  style={{ width: 'auto', padding: '8px 16px' }}
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Escrow'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EscrowDashboard;
