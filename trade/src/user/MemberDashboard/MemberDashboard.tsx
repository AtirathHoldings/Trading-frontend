import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Bell,
  Building2,
  CheckSquare,
  Clock,
  CreditCard,
  FileText,
  Layers,
  Maximize2,
  RefreshCw,
  Repeat,
  Shield,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { FaWallet, FaBuilding } from 'react-icons/fa';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import '../../style/memberdashboardstyle/memberdashboard.css';
import Header from '../../components/Header';
import logoFull from '../../assets/images/logo-full.png';
import { API_BASE_URL } from '../../config/api';
import {
  getStoredAccessToken,
  getStoredUser,
  refreshAccessToken,
} from '../Authentication/authUtils';

interface PerformancePoint {
  name: string;
  value: number;
  formattedValue: string;
}

interface AllocationSlice {
  companyId: number;
  name: string;
  companyCode?: string;
  symbol: string;
  value: number;
  formattedValue: string;
  percentage: number;
  color: string;
}

interface HoldingRow {
  companyId: number;
  name: string;
  companyCode?: string;
  symbol: string;
  shares: number;
  availableShares: number;
  lockedShares: number;
  avgPrice: number;
  formattedAvgPrice: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  currentValue: number;
  formattedCurrentValue: string;
  pnl: number;
  pnlPercentage: number;
  formattedPnlPercentage: string;
  isPositive: boolean;
}

interface TransactionRow {
  id: number;
  referenceNo?: string;
  date: string;
  company: string;
  symbol?: string;
  type: string;
  shares: number;
  amount: number;
  formattedAmount: string;
  status: string;
  isBuy: boolean;
}

interface PendingActionItem {
  id: string;
  title: string;
  description: string;
  route: string;
  iconType: string;
  badgeColor: string;
}

interface MemberDashboardData {
  userId: number;
  memberId: string;
  userName: string;
  displayName: string;
  accountType: string;
  accountStatus: string;
  kycCompleted: boolean;
  bankAdded: boolean;
  documentsCount: number;
  age?: number | null;
  tradingEligible: boolean;
  kycStatusTitle: string;
  kycStatusDescription: string;
  kycActionLabel: string;
  kycActionRoute: string;
  kycCardTone: 'warning' | 'success' | 'danger' | string;
  asOfFormatted: string;
  asOfIso: string;
  totalPortfolioValue: number;
  formattedPortfolioValue: string;
  formattedPortfolioCompact: string;
  portfolioChangePercentage: number;
  formattedPortfolioChangePercentage: string;
  portfolioChangePositive: boolean;
  investedAmount: number;
  formattedInvestedAmount: string;
  totalGainLoss: number;
  formattedTotalGainLoss: string;
  gainLossPercentage: number;
  formattedGainLossPercentage: string;
  gainLossPositive: boolean;
  companiesInvestedCount: number;
  totalCompaniesCount: number;
  escrowAvailableBalance: number;
  formattedEscrowAvailableBalance: string;
  escrowBlockedBalance: number;
  activePeriod: string;
  performanceSeries: PerformancePoint[];
  allocationSlices: AllocationSlice[];
  holdings: HoldingRow[];
  recentTransactions: TransactionRow[];
  pendingActions: PendingActionItem[];
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: PerformancePoint;
}

const TIME_FILTERS = ['1M', '3M', '6M', '1Y', 'ALL'] as const;

const ALLOC_COLORS = [
  '#2563eb',
  '#16a34a',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#6366f1',
];

const getGreetingLabel = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const formatLiveTimestamp = (date: Date): string => {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  const day = date.toLocaleDateString('en-GB', { day: '2-digit' });
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const year = date.getFullYear();
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${weekday}, ${day} ${month} ${year} | ${time}`;
};

const formatAxisInr = (val: number): string => {
  if (val >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`;
  if (val >= 100000) return `${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `${(val / 1000).toFixed(0)}K`;
  return `${Math.round(val)}`;
};

const extractFallbackFirstName = (): string => {
  const stored = getStoredUser();
  const rawName = stored?.fullName || stored?.email?.split('@')[0] || 'Member';
  return rawName.trim().split(/\s+/)[0] || 'Member';
};

const renderPendingIcon = (iconType: string): React.ReactNode => {
  switch (iconType) {
    case 'card':
      return <CreditCard size={14} />;
    case 'doc':
      return <FileText size={14} />;
    case 'check':
      return <CheckSquare size={14} />;
    case 'bell':
      return <Bell size={14} />;
    case 'market':
      return <TrendingUp size={14} />;
    default:
      return <Shield size={14} />;
  }
};

const getPendingBadgeClass = (badgeColor: string): string => {
  switch (badgeColor) {
    case 'blue':
      return 'blue-solid';
    case 'purple':
      return 'purple-solid';
    case 'green':
      return 'green-solid';
    default:
      return 'orange-solid';
  }
};

const getBadgeInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return (name.slice(0, 2) || 'AG').toUpperCase();
};

const MemberDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState<string>('1M');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [isChartExpanded, setIsChartExpanded] = useState<boolean>(false);
  const [dashboard, setDashboard] = useState<MemberDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [liveTimeLabel, setLiveTimeLabel] = useState<string>(() =>
    formatLiveTimestamp(new Date())
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveTimeLabel(formatLiveTimestamp(new Date()));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handlePeriodChange = useCallback((nextPeriod: string) => {
    setError(null);
    setTimeFilter(nextPeriod);
  }, []);

  const handleRetry = useCallback(() => {
    setError(null);
    setRefreshNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const requestDashboard = async (token: string | null) =>
          fetch(
            `${API_BASE_URL}/portfolio/member-dashboard?period=${encodeURIComponent(timeFilter)}`,
            {
              method: 'GET',
              headers: {
                'X-Client-App': 'ATIRATH_WEB',
                'X-Client-Key': 'atirath-sec-app-key-2026',
                ...(token ? { Authorization: `Bearer ${token}` } : {})
              },
            }
          );

        let token = getStoredAccessToken();
        let res: Response | null = null;

        // Auto-retry up to 3 attempts with 1.5s delay for backend cold starts
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            res = await requestDashboard(token);

            if (res.status === 401 && attempt === 0) {
              const refreshed = await refreshAccessToken();
              if (refreshed) {
                token = refreshed;
                res = await requestDashboard(token);
              }
            }

            if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < 2) {
              await new Promise((r) => setTimeout(r, 1500));
              continue;
            }

            break;
          } catch (netErr) {
            if (attempt < 2) {
              await new Promise((r) => setTimeout(r, 1500));
              continue;
            }
            throw netErr;
          }
        }

        if (!res || !res.ok) {
          if (res?.status === 401) {
            throw new Error('Your session has expired. Please sign in again.');
          }
          let message = 'Failed to load member dashboard data.';
          try {
            const errJson = await res?.json();
            if (errJson?.message) message = errJson.message;
          } catch {
            // keep default message
          }
          throw new Error(message);
        }

        const body = await res.json();
        if (!cancelled) {
          setDashboard(body.data as MemberDashboardData);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to reach dashboard service.'
          );
        }
      }
    };

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [timeFilter, refreshNonce]);

  const performanceData = dashboard?.performanceSeries ?? [];
  const rawAllocationData =
    dashboard?.allocationSlices ??
    (dashboard as any)?.allocationByCompany ??
    [];

  const finalAllocationData = (() => {
    if (Array.isArray(rawAllocationData) && rawAllocationData.length > 0) {
      return rawAllocationData.map((s: any, idx: number) => ({
        companyId: s.companyId || idx + 1,
        name: s.name || s.companyName || 'Company',
        symbol: s.symbol || '',
        value: Number(s.value ?? s.currentValue ?? 0),
        percentage: Number(s.percentage ?? 0),
        color: s.color || ALLOC_COLORS[idx % ALLOC_COLORS.length],
      }));
    }
    const holdings = dashboard?.holdings ?? [];
    if (holdings.length > 0) {
      const total =
        holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0) ||
        dashboard?.totalPortfolioValue ||
        1;
      return holdings.map((h, idx) => ({
        companyId: h.companyId || idx + 1,
        name: h.name || 'Company',
        symbol: h.symbol || '',
        value: h.currentValue || 0,
        percentage:
          Math.round(((h.currentValue || 0) / total) * 100) ||
          (holdings.length === 1 ? 100 : 0),
        color: ALLOC_COLORS[idx % ALLOC_COLORS.length],
      }));
    }
    if (dashboard?.totalPortfolioValue && dashboard.totalPortfolioValue > 0) {
      return [
        {
          companyId: 1,
          name: 'Portfolio Holdings',
          symbol: 'HOLDINGS',
          value: dashboard.totalPortfolioValue,
          percentage: 100,
          color: ALLOC_COLORS[0],
        },
      ];
    }
    return [];
  })();
  const topHoldings = (dashboard?.holdings ?? []).slice(0, 4);
  const recentTransactions = dashboard?.recentTransactions ?? [];
  const pendingActions = dashboard?.pendingActions ?? [];

  const displayName = dashboard?.displayName || extractFallbackFirstName();

  const renderCustomDot = (props: CustomDotProps) => {
    const { cx, cy, index, payload } = props;
    if (
      cx === undefined ||
      cy === undefined ||
      index === undefined ||
      index !== performanceData.length - 1
    ) {
      return null;
    }

    const label = payload?.formattedValue || dashboard?.formattedPortfolioValue || '₹ 0';
    const boxWidth = Math.max(92, label.length * 7.5 + 18);
    const boxX = Math.max(4, cx - boxWidth - 4);
    const boxY = Math.max(4, cy - 34);

    return (
      <g key="custom-dot">
        <rect
          x={boxX}
          y={boxY}
          width={boxWidth}
          height={26}
          rx={6}
          fill="#1e66f5"
        />
        <text
          x={boxX + boxWidth / 2}
          y={boxY + 17}
          fill="#ffffff"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
        >
          {label}
        </text>
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill="#ffffff"
          stroke="#1e66f5"
          strokeWidth={3}
        />
      </g>
    );
  };

  const renderChartContent = (height: number) => {
    if (performanceData.length === 0) {
      return (
        <div
          style={{
            height: `${height}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            color: '#64748b',
            padding: '16px',
            gap: '10px',
          }}
        >
          <p style={{ margin: 0, fontSize: '13px' }}>
            No active shareholdings yet. Buy shares on the Internal Market to track performance.
          </p>
          <button
            type="button"
            onClick={() => navigate('/internal-market')}
            style={{
              backgroundColor: '#eff6ff',
              color: '#1e66f5',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Browse Internal Market →
          </button>
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={performanceData} margin={{ top: 40, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1e66f5" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#1e66f5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E293B" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#94A3B8' }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#94A3B8' }}
            tickFormatter={formatAxisInr}
            domain={['auto', 'auto']}
            width={45}
          />
          <Tooltip
            formatter={(value) => {
              const num = Number(value ?? 0);
              return [
                `₹ ${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
                'Portfolio Value',
              ];
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#1e66f5"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorValue)"
            dot={renderCustomDot}
            activeDot={{ r: 6, fill: '#1e66f5', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  const kycToneStyles = (() => {
    if (dashboard?.kycCardTone === 'success') {
      return {
        backgroundColor: '#f0fdf4',
        borderColor: '#bbf7d0',
      };
    }
    if (dashboard?.kycCardTone === 'danger') {
      return {
        backgroundColor: '#fef2f2',
        borderColor: '#fecaca',
      };
    }
    return undefined;
  })();

  const kycIconStyles = (() => {
    if (dashboard?.kycCardTone === 'success') {
      return { backgroundColor: '#dcfce7', color: '#16a34a' };
    }
    if (dashboard?.kycCardTone === 'danger') {
      return { backgroundColor: '#fee2e2', color: '#dc2626' };
    }
    return undefined;
  })();

  const kycLinkStyles = (() => {
    if (dashboard?.kycCardTone === 'success') {
      return { color: '#15803d' };
    }
    if (dashboard?.kycCardTone === 'danger') {
      return { color: '#b91c1c' };
    }
    return undefined;
  })();

  return (
    <div className="dashboard-container">
      <div className="main-wrapper">
        <Header />

        <div className="dashboard-content">
          {error && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: '10px',
                marginBottom: '12px',
                fontSize: '13px',
              }}
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={handleRetry}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#ffffff',
                  color: '#991b1b',
                  border: '1px solid #fca5a5',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={12} />
                Retry
              </button>
            </div>
          )}

          {/* Top Greeting Section across full width */}
          <div className="greeting-section">
            <div className="greeting-text">
              <h1>
                {getGreetingLabel()}, {displayName}!
              </h1>
              <p>Here&apos;s a snapshot of your investments across Atirath Group companies.</p>
            </div>
          </div>

          <div className="dashboard-main-layout" style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}>
            <div className="md-top-row">
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-icon-container blue">
                  <FaWallet size={18} color="#1e66f5" />
                </div>
                <div className="kpi-details">
                  <span className="kpi-title">Total Portfolio Value</span>
                  <div className="kpi-value">
                    {dashboard?.formattedPortfolioValue ?? '₹ 0'}
                  </div>
                  <div
                    className={`kpi-trend ${
                      dashboard?.portfolioChangePositive !== false ? 'positive' : 'negative'
                    }`}
                    style={{ flexWrap: 'wrap', gap: '2px 4px' }}
                  >
                    <span className="trend-pct">
                      {dashboard?.portfolioChangePositive !== false ? (
                        <ArrowUp size={11} strokeWidth={2.5} />
                      ) : (
                        <ArrowDown size={11} strokeWidth={2.5} />
                      )}
                      {dashboard?.formattedPortfolioChangePercentage ?? '+0.00%'}
                    </span>
                    <span className="trend-sub" style={{ fontSize: '0.68rem', whiteSpace: 'nowrap' }}>vs last month</span>
                  </div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-container green">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="19" width="20" height="2.5" rx="1.25" fill="#16a34a" />
                    <rect x="4.5" y="13.5" width="2.75" height="4.5" rx="1" fill="#16a34a" />
                    <rect x="10.5" y="10.5" width="2.75" height="7.5" rx="1" fill="#16a34a" />
                    <rect x="16.5" y="7.5" width="2.75" height="10.5" rx="1" fill="#16a34a" />
                    <path
                      d="M3.5 13.5L8.5 8.5L13.5 11.5L19.5 4M19.5 4H15M19.5 4V8.5"
                      stroke="#16a34a"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="kpi-details">
                  <span className="kpi-title">Invested Amount</span>
                  <div className="kpi-value">
                    {dashboard?.formattedInvestedAmount ?? '₹ 0'}
                  </div>
                  <div
                    className={`kpi-trend ${
                      dashboard?.gainLossPositive !== false ? 'positive' : 'negative'
                    }`}
                  >
                    <span className="trend-pct">
                      {dashboard?.gainLossPositive !== false ? (
                        <ArrowUp size={11} strokeWidth={2.5} />
                      ) : (
                        <ArrowDown size={11} strokeWidth={2.5} />
                      )}
                      {dashboard?.formattedGainLossPercentage ?? '+0.00%'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-container red">
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="8" width="4" height="10" rx="1.5" fill="#ef4444" />
                    <rect x="8" y="3" width="4" height="15" rx="1.5" fill="#ef4444" />
                    <rect x="14" y="6" width="4" height="12" rx="1.5" fill="#ef4444" />
                  </svg>
                </div>
                <div className="kpi-details">
                  <span className="kpi-title">Total Gain / Loss</span>
                  <div
                    className="kpi-value"
                    style={{
                      color:
                        dashboard?.gainLossPositive !== false ? '#16a34a' : '#dc2626',
                    }}
                  >
                    {dashboard?.formattedTotalGainLoss ?? '₹ 0'}
                  </div>
                  <div
                    className={`kpi-trend ${
                      dashboard?.gainLossPositive !== false ? 'positive' : 'negative'
                    }`}
                  >
                    <span className="trend-pct">
                      {dashboard?.gainLossPositive !== false ? (
                        <ArrowUp size={11} strokeWidth={2.5} />
                      ) : (
                        <ArrowDown size={11} strokeWidth={2.5} />
                      )}
                      {dashboard?.formattedGainLossPercentage ?? '+0.00%'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-container purple">
                  <FaBuilding size={18} color="#7f39f5" />
                </div>
                <div className="kpi-details">
                  <span className="kpi-title">Companies Invested</span>
                  <div className="kpi-value">
                    {dashboard?.companiesInvestedCount ?? 0}
                  </div>
                  <div className="kpi-trend neutral">
                    <span className="trend-sub">out of {dashboard?.totalCompaniesCount ?? 0}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="kpi-card warning-card" style={kycToneStyles}>
              <div className="warning-icon-box" style={kycIconStyles}>
                <Clock size={18} color="currentColor" />
              </div>
              <div className="kpi-details">
                <div className="kpi-value-small">
                  {dashboard?.kycStatusTitle ?? 'KYC Status'}
                </div>
                <p className="kpi-subtext">
                  {dashboard?.kycStatusDescription ??
                    'View your identity verification and trading eligibility details.'}
                </p>
                <Link
                  to={dashboard?.kycActionRoute || '/kyc'}
                  className="kpi-link"
                  style={kycLinkStyles}
                >
                  {dashboard?.kycActionLabel || 'View KYC Status'} →
                </Link>
              </div>
            </div>
            </div>
            {/* Portfolio Performance (Full Width) */}
              <div className="chart-card perf-chart" style={{ background: '#080E24', borderColor: '#1E293B', width: '100%', maxWidth: 'none' }}>
                <div className="card-header">
                  <h2 style={{ color: '#F8FAFC' }}>Portfolio Performance</h2>
                  <div className="time-filters" style={{ background: '#0F172A', border: '1px solid #1E293B' }}>
                    {TIME_FILTERS.map((tf) => (
                      <button
                        type="button"
                        key={tf}
                        className={timeFilter === tf ? 'active' : ''}
                        onClick={() => handlePeriodChange(tf)}
                        style={{
                          color: timeFilter === tf ? '#FFFFFF' : '#94A3B8',
                          background: timeFilter === tf ? '#2563EB' : '#0F172A',
                          borderColor: '#1E293B',
                        }}
                      >
                        {tf}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="expand-btn"
                      aria-label="Expand portfolio performance chart"
                      onClick={() => setIsChartExpanded(true)}
                      style={{
                        color: '#94A3B8',
                        background: '#0F172A',
                        borderColor: '#1E293B',
                      }}
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="chart-container" style={{ background: '#080E24', borderRadius: '10px' }}>{renderChartContent(220)}</div>
              </div>
            {/* My Holdings (Full Width) */}
              <div className="table-card" style={{ width: '100%', maxWidth: 'none' }}>
                <div className="card-header">
                  <h2>My Holdings</h2>
                  <Link to="/holdings" className="view-all">
                    View All →
                  </Link>
                </div>
                <div className="table-responsive">
                  <table className="data-table holdings-table">
                    <thead>
                      <tr>
                        <th className="th-company">Company</th>
                        <th className="th-num">Shares</th>
                        <th className="th-num">Avg Price</th>
                        <th className="th-num">Current Price</th>
                        <th className="th-num">Current Value</th>
                        <th className="th-num">P&amp;L %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topHoldings.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            style={{
                              textAlign: 'center',
                              color: '#64748b',
                              padding: '24px 12px',
                            }}
                          >
                            No holdings found in your portfolio.
                          </td>
                        </tr>
                      ) : (
                        topHoldings.map((h) => (
                          <tr
                            key={h.companyId}
                            style={{ cursor: 'pointer' }}
                            onClick={() =>
                              navigate('/company-details', {
                                state: { companyId: h.companyId, symbol: h.symbol },
                              })
                            }
                          >
                            <td className="company-cell">
                              <div className="company-cell-inner">
                                {h.symbol?.toUpperCase() === 'ATG-H' ? (
                                  <div className="company-logo-badge">
                                    <img
                                      src={logoFull}
                                      alt={h.name}
                                      style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                                    />
                                  </div>
                                ) : (
                                  <div className="company-logo-badge">
                                    <div className="logo-placeholder blue">
                                      {getBadgeInitials(h.name)}
                                    </div>
                                  </div>
                                )}
                                <span className="company-cell-name" title={h.name}>
                                  {h.name}
                                </span>
                              </div>
                            </td>
                            <td className="td-num">{h.shares.toLocaleString('en-IN')}</td>
                            <td className="td-num">{h.formattedAvgPrice}</td>
                            <td className="td-num">{h.formattedCurrentPrice}</td>
                            <td className="td-num bold">{h.formattedCurrentValue}</td>
                            <td className={`td-num ${h.isPositive ? 'positive' : 'negative'}`}>
                              {h.formattedPnlPercentage}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            {/* Recent Transactions (Full Width) */}
              <div className="table-card" style={{ width: '100%', maxWidth: 'none' }}>
                <div className="card-header">
                  <h2>Recent Transactions</h2>
                  <Link to="/transactions" className="view-all">
                    View All →
                  </Link>
                </div>
                <div className="table-responsive">
                  <table className="data-table transactions-table">
                    <thead>
                      <tr>
                        <th className="th-date">Date</th>
                        <th className="th-company">Company</th>
                        <th className="th-center">Type</th>
                        <th className="th-num">Shares</th>
                        <th className="th-num">Amount</th>
                        <th className="th-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTransactions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            style={{
                              textAlign: 'center',
                              color: '#64748b',
                              padding: '24px 12px',
                            }}
                          >
                            No recent orders or trades recorded yet.
                          </td>
                        </tr>
                      ) : (
                        recentTransactions.map((t) => (
                          <tr key={`${t.type}-${t.id}`}>
                            <td className="td-date">{t.date}</td>
                            <td className="td-tx-company" title={t.company}>{t.company}</td>
                            <td className="td-center">
                              <span className={`tx-type-pill ${t.isBuy ? 'buy' : 'sell'}`}>
                                {t.type}
                              </span>
                            </td>
                            <td className="td-num">{t.shares.toLocaleString('en-IN')}</td>
                            <td className="td-num bold">{t.formattedAmount}</td>
                            <td className="td-center">
                              <span className="tx-status-pill">{t.status}</span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            {/* Portfolio Overview & Pending Actions (Side by Side) */}
            <div className="md-split-row">
              <div className="chart-card alloc-chart" style={{ width: '100%', maxWidth: 'none' }}>
                <div className="card-header">
                  <h2>Portfolio Overview</h2>
                  <Link to="/portfolio-overview" className="view-all">
                    View All →
                  </Link>
                </div>
                <div className="allocation-content">
                  {finalAllocationData.length === 0 ? (
                    <div className="allocation-empty">
                      <div className="allocation-empty-val">
                        {dashboard?.formattedPortfolioCompact ?? '₹ 0'}
                      </div>
                      <p>No company allocations yet.</p>
                    </div>
                  ) : (
                    <>
                      <div className="pie-chart-wrapper">
                        <ResponsiveContainer width={170} height={170}>
                          <PieChart>
                            <Pie
                              data={finalAllocationData}
                              cx="50%"
                              cy="50%"
                              innerRadius={0}
                              outerRadius={75}
                              paddingAngle={finalAllocationData.length > 1 ? 2 : 0}
                              dataKey="value"
                              stroke="#ffffff"
                              strokeWidth={2}
                            >
                              {finalAllocationData.map((entry, idx) => (
                                <Cell
                                  key={entry.companyId || idx}
                                  fill={
                                    entry.color ||
                                    ALLOC_COLORS[idx % ALLOC_COLORS.length]
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value: any, name: any, item: any) => {
                                const num = Number(value ?? 0);
                                const companyName =
                                  item?.payload?.name || name || 'Holding';
                                return [
                                  `₹ ${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
                                  companyName,
                                ];
                              }}
                              contentStyle={{
                                backgroundColor: '#ffffff',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                fontSize: '12px',
                                padding: '8px 12px',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="allocation-legend">
                        {finalAllocationData.slice(0, 5).map((item, idx) => (
                          <div key={item.companyId || idx} className="legend-item">
                            <span
                              className="legend-dot"
                              style={{
                                backgroundColor:
                                  item.color ||
                                  ALLOC_COLORS[idx % ALLOC_COLORS.length],
                              }}
                            />
                            <span className="legend-name" title={item.name}>
                              {item.name}
                            </span>
                            <span className="legend-value">{item.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            {/* Pending Actions */}
            <div className="card pending-actions-section" style={{ width: '100%', maxWidth: 'none' }}>
              <div className="card-header">
                <h2>Pending Actions</h2>
                <Link to="/pending-actions" className="view-all">
                  View All →
                </Link>
              </div>
              <div className="pending-list">
                {pendingActions.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '13px', padding: '12px 0' }}>
                    All caught up — no pending actions right now.
                  </div>
                ) : (
                  pendingActions.map((item) => (
                    <div
                      key={item.id}
                      className="pending-item"
                      role="button"
                      tabIndex={0}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(item.route)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(item.route);
                        }
                      }}
                    >
                      <div className={`icon-badge ${getPendingBadgeClass(item.badgeColor)}`}>
                        {renderPendingIcon(item.iconType)}
                      </div>
                      <div className="pending-text">
                        <h4>{item.title}</h4>
                        <p>{item.description}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            </div>
            {/* Quick Actions (Horizontal Full Width) */}
            {/* Quick Actions */}
            <div className="card quick-actions" style={{ width: '100%', maxWidth: 'none', padding: '14px 20px' }}>
              <h2 style={{ marginBottom: '10px' }}>Quick Actions</h2>
              <div className="actions-grid md-quick-actions-grid">
                <button
                  type="button"
                  className="action-btn buy-btn"
                  style={{ padding: '10px 12px', minHeight: 'auto', flexDirection: 'row', gap: '10px' }}
                  onClick={() => navigate('/trade/buy')}
                >
                  <div className="action-icon green-solid">
                    <ArrowUp size={16} />
                  </div>
                  <span className="action-text">
                    Buy
                    <br />
                    Shares
                  </span>
                </button>
                <button
                  type="button"
                  className="action-btn sell-btn"
                  style={{ padding: '10px 12px', minHeight: 'auto', flexDirection: 'row', gap: '10px' }}
                  onClick={() => navigate('/internal-market')}
                >
                  <div className="action-icon red-solid">
                    <TrendingUp size={16} style={{ transform: 'rotate(180deg)' }} />
                  </div>
                  <span className="action-text">
                    Sell
                    <br />
                    Shares
                  </span>
                </button>
                <button
                  type="button"
                  className="action-btn holdings-btn"
                  style={{ padding: '10px 12px', minHeight: 'auto', flexDirection: 'row', gap: '10px' }}
                  onClick={() => navigate('/holdings')}
                >
                  <div className="action-icon blue-solid">
                    <Layers size={16} />
                  </div>
                  <span className="action-text">
                    View
                    <br />
                    Holdings
                  </span>
                </button>
                <button
                  type="button"
                  className="action-btn transfer-btn"
                  style={{ padding: '10px 12px', minHeight: 'auto', flexDirection: 'row', gap: '10px' }}
                  onClick={() => navigate('/escrow/share-transfer')}
                >
                  <div className="action-icon blue-solid">
                    <Repeat size={16} />
                  </div>
                  <span className="action-text">
                    Transfer
                    <br />
                    Shares
                  </span>
                </button>
              </div>
            </div>
          </div>
      </div>
    </div>

      {/* Expanded Chart Modal */}
      {isChartExpanded && (
        <div className="modal-overlay" onClick={() => setIsChartExpanded(false)}>
          <div className="expanded-chart-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Portfolio Performance - Detailed View</h2>
                <p>
                  {dashboard?.userName ?? displayName} ({dashboard?.memberId ?? 'Member'}) •
                  Real-time valuation across Atirath Group companies
                </p>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div className="time-filters">
                  {TIME_FILTERS.map((tf) => (
                    <button
                      type="button"
                      key={tf}
                      className={timeFilter === tf ? 'active' : ''}
                      onClick={() => handlePeriodChange(tf)}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="close-modal-btn"
                  aria-label="Close chart modal"
                  onClick={() => setIsChartExpanded(false)}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="modal-chart-body">{renderChartContent(450)}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberDashboard;