import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  BarChart2,
  ChevronDown,
  Coins,
  DollarSign,
  FileText,
  Hourglass,
  IndianRupee,
  PieChart as PieChartIcon,
  Plus,
  RefreshCw,
  Wallet,
  Zap,
} from 'lucide-react';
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
import logoIcon from '../../assets/images/logo-icon.png';
import '../../style/portfoliestyle/PortfolioDashboard.css';
import {
  downloadPortfolioCsv,
  fetchPortfolioJson,
  formatPortfolioAxisInr,
} from './portfolioApi';

interface PortfolioSummaryKpi {
  id: string;
  title: string;
  amount?: number;
  formattedAmount?: string;
  count?: number;
  formattedCount?: string;
  changePercentage?: number;
  formattedChangePercentage?: string;
  isPositive?: boolean;
  comparisonLabel?: string;
  icon?: string;
}

interface PortfolioTrendPoint {
  period: string;
  date: string;
  value: number;
  formattedValue: string;
  isCurrent?: boolean;
}

interface PortfolioAllocationSlice {
  companyId: number;
  companyName: string;
  symbol: string;
  percentage: number;
  formattedPercentage: string;
  value: number;
  formattedValue: string;
  color: string;
}

interface PortfolioPerformance {
  totalReturn: number;
  formattedTotalReturn: string;
  annualizedReturn: number;
  formattedAnnualizedReturn: string;
  bestPerformingHolding: string;
  bestPerformingHoldingChange: string;
  worstPerformingHolding: string;
  worstPerformingHoldingChange: string;
  dividendReceivedYtd: number;
  formattedDividendReceivedYtd: string;
  activeOrders: number;
  lockedSharesInEscrow: number;
  pendingTransfers: number;
}

interface PortfolioHoldingItem {
  companyId: number;
  companyName: string;
  symbol: string;
  companyCode?: string;
  logoUrl?: string;
  sharesHeld: number;
  formattedSharesHeld: string;
  averageAcquisitionPrice: number;
  formattedAverageAcquisitionPrice: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  currentValue: number;
  formattedCurrentValue: string;
  investedValue: number;
  formattedInvestedValue: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  unrealizedPnlPercentage: number;
  formattedUnrealizedPnlPercentage: string;
  isProfit: boolean;
  lockedShares: number;
  availableShares: number;
  allocationPercentage: number;
  formattedAllocationPercentage: string;
  progressBarColor: string;
}

interface PortfolioActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  activityType: string;
  icon?: string;
}

interface PortfolioDashboardData {
  userName: string;
  memberId: string;
  avatarInitials: string;
  asOfDate: string;
  summaryKpis: PortfolioSummaryKpi[];
  activeTrendPeriod: string;
  valueTrend: PortfolioTrendPoint[];
  allocation: PortfolioAllocationSlice[];
  performance: PortfolioPerformance;
  topHoldings: PortfolioHoldingItem[];
  recentActivity: PortfolioActivityItem[];
}

interface TrendTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: PortfolioTrendPoint;
  }>;
}

const TIMEFRAMES = ['1M', '3M', '6M', '1Y', 'ALL'] as const;

const CustomTooltip: React.FC<TrendTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length > 0 && payload[0]?.payload) {
    const point = payload[0].payload;
    return (
      <div
        style={{
          background: 'white',
          padding: '6px 12px',
          border: '1px solid #E2E8F0',
          borderRadius: '4px',
          fontSize: '11px',
          textAlign: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ color: '#64748B', marginBottom: '2px' }}>{point.period}</div>
        <div style={{ fontWeight: 700, color: '#0F172A' }}>
          ₹ {Number(payload[0].value ?? 0).toLocaleString('en-IN')}
        </div>
      </div>
    );
  }
  return null;
};

const formatCompactRupee = (val: number): string => {
  if (val >= 10000000) return `₹ ${(val / 10000000).toFixed(2)}Cr`;
  if (val >= 100000) return `₹ ${(val / 100000).toFixed(2)}L`;
  return `₹ ${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

const getCompanyInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return (name.slice(0, 2) || 'AG').toUpperCase();
};

const renderActivityIcon = (activityType: string): { bg: string; color: string; icon: React.ReactNode } => {
  switch (activityType?.toUpperCase()) {
    case 'LOCK':
      return { bg: '#FFEDD5', color: '#F59E0B', icon: <Hourglass size={16} /> };
    case 'TRANSFER':
      return { bg: '#DCFCE7', color: '#10B981', icon: <ArrowLeftRight size={16} /> };
    case 'SETTLEMENT':
      return { bg: '#EFF6FF', color: '#1A56DB', icon: <FileText size={16} /> };
    case 'PAYMENT':
      return { bg: '#F3E8FF', color: '#8B5CF6', icon: <IndianRupee size={16} /> };
    default:
      return { bg: '#DCFCE7', color: '#10B981', icon: <Plus size={16} /> };
  }
};

const splitActivityTimestamp = (raw: string): { datePart: string; timePart: string } => {
  const parts = raw.split(',');
  if (parts.length >= 2) {
    return { datePart: parts[0].trim(), timePart: parts[1].trim() };
  }
  return { datePart: raw, timePart: '' };
};

const PortfolioDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<string>('6M');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [data, setData] = useState<PortfolioDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);

  const handleTimeframeChange = useCallback((nextPeriod: string) => {
    setError(null);
    setTimeframe(nextPeriod);
  }, []);

  const handleRefresh = useCallback(() => {
    setError(null);
    setRefreshNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadPortfolioDashboard = async () => {
      try {
        const result = await fetchPortfolioJson<PortfolioDashboardData>(
          `/portfolio/dashboard?period=${encodeURIComponent(timeframe)}`,
          'Failed to load portfolio dashboard.'
        );
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to reach portfolio service.');
        }
      }
    };

    void loadPortfolioDashboard();
    return () => {
      cancelled = true;
    };
  }, [timeframe, refreshNonce]);

  const handleDownload = async (path: string, fallbackName: string) => {
    setDownloading(true);
    setError(null);
    try {
      await downloadPortfolioCsv(path, fallbackName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV.');
    } finally {
      setDownloading(false);
    }
  };

  const kpiMap = new Map((data?.summaryKpis ?? []).map((k) => [k.id, k]));
  const totalPortfolioKpi = kpiMap.get('total_portfolio_value');
  const investedKpi = kpiMap.get('total_invested_amount');
  const unrealizedKpi = kpiMap.get('unrealized_pnl');
  const realizedKpi = kpiMap.get('realized_pnl');
  const holdingsCountKpi = kpiMap.get('total_holdings');
  const sharesCountKpi = kpiMap.get('total_shares');

  const trendData = data?.valueTrend ?? [];
  const allocationData = data?.allocation ?? [];
  const topHoldings = data?.topHoldings ?? [];
  const recentActivity = data?.recentActivity ?? [];
  const performance = data?.performance;
  const totalPortfolioAmount = Number(totalPortfolioKpi?.amount ?? 0);

  return (
    <div className="portfolio-container">
      <Header />
      <main className="portfolio-main">
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#991B1B',
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '13px',
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              style={{
                background: '#FFFFFF',
                border: '1px solid #FCA5A5',
                color: '#991B1B',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Top Bar */}
        <div
          className="portfolio-header"
          style={{
            alignItems: 'flex-start',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <div className="portfolio-title-section">
            <h1 style={{ margin: 0 }}>Portfolio Dashboard</h1>
            <p style={{ margin: '4px 0 0 0' }}>
              Track your investments, holdings, performance and overall portfolio value.
            </p>
          </div>
          <div className="ph-actions" style={{ marginTop: '4px' }}>
            <span>
              {data?.asOfDate ? `As on ${data.asOfDate}` : 'Live'}
            </span>
            <button
              type="button"
              aria-label="Refresh portfolio"
              onClick={handleRefresh}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                color: 'inherit',
              }}
            >
              <RefreshCw size={14} />
            </button>
            <button
              type="button"
              className="btn-positions"
              onClick={() => navigate('/portfolio/positions')}
            >
              <ArrowLeftRight size={14} /> Positions
            </button>
            <button
              type="button"
              className="btn-pnl-report"
              onClick={() => navigate('/portfolio/pnl-report')}
            >
              <FileText size={14} /> P&L Reports
            </button>
          </div>
        </div>

        {/* Summary Cards Row */}
        <div className="summary-cards-row">
          <div className="summary-card">
            <div className="sc-icon" style={{ background: '#DCFCE7', color: '#10B981' }}>
              <Wallet size={20} />
            </div>
            <div className="sc-info">
              <p className="sc-label">Total Portfolio Value</p>
              <h3 className="sc-value">
                {totalPortfolioKpi?.formattedAmount ?? '₹ 0'}
              </h3>
              <div className="sc-change">
                <div
                  className="sc-change-top"
                  style={{
                    color: totalPortfolioKpi?.isPositive === false ? '#EF4444' : undefined,
                  }}
                >
                  {totalPortfolioKpi?.isPositive === false ? (
                    <ArrowDown size={12} />
                  ) : (
                    <ArrowUp size={12} />
                  )}{' '}
                  {totalPortfolioKpi?.formattedChangePercentage ?? '+0.00%'}
                </div>
                <div className="sc-change-bottom">
                  {totalPortfolioKpi?.comparisonLabel ?? 'vs. previous close'}
                </div>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="sc-icon" style={{ background: '#FFEDD5', color: '#F59E0B' }}>
              <Coins size={20} />
            </div>
            <div className="sc-info">
              <p className="sc-label">Total Invested Amount</p>
              <h3 className="sc-value">
                {investedKpi?.formattedAmount ?? '₹ 0'}
              </h3>
              <div className="sc-change">
                <div
                  className="sc-change-top"
                  style={{ color: investedKpi?.isPositive === false ? '#EF4444' : undefined }}
                >
                  {investedKpi?.isPositive === false ? (
                    <ArrowDown size={12} />
                  ) : (
                    <ArrowUp size={12} />
                  )}{' '}
                  {investedKpi?.formattedChangePercentage ?? '+0.00%'}
                </div>
                <div className="sc-change-bottom">
                  {investedKpi?.comparisonLabel ?? 'cost basis'}
                </div>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="sc-icon" style={{ background: '#DCFCE7', color: '#10B981' }}>
              <BarChart2 size={20} />
            </div>
            <div className="sc-info">
              <p className="sc-label">Unrealized P&amp;L</p>
              <h3 className="sc-value">
                {unrealizedKpi?.formattedAmount ?? '₹ 0'}
              </h3>
              <div className="sc-change">
                <div
                  className="sc-change-top"
                  style={{ color: unrealizedKpi?.isPositive === false ? '#EF4444' : undefined }}
                >
                  {unrealizedKpi?.isPositive === false ? (
                    <ArrowDown size={12} />
                  ) : (
                    <ArrowUp size={12} />
                  )}{' '}
                  {unrealizedKpi?.formattedChangePercentage ?? '+0.00%'}
                </div>
                <div className="sc-change-bottom">
                  {unrealizedKpi?.comparisonLabel ?? 'overall return'}
                </div>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="sc-icon" style={{ background: '#F3E8FF', color: '#8B5CF6' }}>
              <DollarSign size={20} />
            </div>
            <div className="sc-info">
              <p className="sc-label">Realized P&amp;L</p>
              <h3 className="sc-value">
                {realizedKpi?.formattedAmount ?? '₹ 0'}
              </h3>
              <div className="sc-change">
                <div
                  className="sc-change-top"
                  style={{ color: realizedKpi?.isPositive === false ? '#EF4444' : undefined }}
                >
                  {realizedKpi?.isPositive === false ? (
                    <ArrowDown size={12} />
                  ) : (
                    <ArrowUp size={12} />
                  )}{' '}
                  {realizedKpi?.formattedChangePercentage ?? '+0.00%'}
                </div>
                <div className="sc-change-bottom">
                  {realizedKpi?.comparisonLabel ?? 'from executed sells'}
                </div>
              </div>
            </div>
          </div>

          <div className="side-metric-card">
            <div
              className="sc-icon"
              style={{
                background: '#EFF6FF',
                color: '#1A56DB',
                width: '48px',
                height: '48px',
              }}
            >
              <PieChartIcon size={24} />
            </div>
            <div className="sm-info">
              <p className="sc-label">Total Holdings</p>
              <h3 className="sc-value">
                {holdingsCountKpi?.formattedCount ?? '0'}
              </h3>
              <p className="sc-desc">{holdingsCountKpi?.comparisonLabel ?? 'Group Companies'}</p>
            </div>
          </div>

          <div className="side-metric-card">
            <div
              className="sc-icon"
              style={{
                background: '#DCFCE7',
                color: '#10B981',
                width: '48px',
                height: '48px',
              }}
            >
              <FileText size={24} />
            </div>
            <div className="sm-info">
              <p className="sc-label">Total Shares</p>
              <h3 className="sc-value">
                {sharesCountKpi?.formattedCount ?? '0'}
              </h3>
              <p className="sc-desc">{sharesCountKpi?.comparisonLabel ?? 'Shares'}</p>
            </div>
          </div>
        </div>

        {/* Middle Section Grid */}
        <div className="middle-section-grid">
          {/* Trend Chart */}
          <div className="portfolio-card">
            <div className="pc-header">
              <div className="pc-title">
                <BarChart2 size={16} color="#1A56DB" /> Portfolio Value Trend
              </div>
              <div className="time-filters">
                {TIMEFRAMES.map((tf) => (
                  <button
                    type="button"
                    key={tf}
                    className={`time-btn ${timeframe === tf ? 'active' : ''}`}
                    onClick={() => handleTimeframeChange(tf)}
                  >
                    {tf === 'ALL' ? 'All' : tf}
                  </button>
                ))}
              </div>
            </div>
            <div className="chart-placeholder">
              {trendData.length === 0 ? (
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#64748B',
                    fontSize: '13px',
                    textAlign: 'center',
                    padding: '16px',
                    gap: '10px',
                  }}
                >
                  <span>
                    No holdings yet — place an order on the Internal Market to track portfolio growth.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/internal-market')}
                      style={{
                        background: '#EFF6FF',
                        color: '#1A56DB',
                        border: '1px solid #BFDBFE',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Explore Internal Market
                    </button>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis
                      dataKey="period"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      tickFormatter={formatPortfolioAxisInr}
                      domain={['auto', 'auto']}
                      width={52}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#10B981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorValue)"
                      activeDot={{ r: 6, fill: '#fff', stroke: '#10B981', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Allocation */}
          <div className="portfolio-card">
            <div className="pc-header">
              <div className="pc-title">
                <PieChartIcon size={16} color="#1A56DB" /> Portfolio Allocation
              </div>
            </div>
            <div className="allocation-container">
              {allocationData.length === 0 ? (
                <div
                  style={{
                    width: '100%',
                    textAlign: 'center',
                    color: '#64748B',
                    fontSize: '13px',
                    padding: '28px 12px',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '16px', color: '#0F172A', marginBottom: '4px' }}>
                    {formatCompactRupee(totalPortfolioAmount)}
                  </div>
                  No company allocations yet.
                </div>
              ) : (
                <>
                  <div style={{ width: '140px', height: '140px', position: 'relative' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={allocationData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={0}
                          dataKey="percentage"
                          stroke="none"
                        >
                          {allocationData.map((entry) => (
                            <Cell key={entry.companyId} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                      }}
                    >
                      <h4 style={{ margin: 0, fontSize: '12px', fontWeight: 700 }}>
                        {formatCompactRupee(totalPortfolioAmount)}
                      </h4>
                      <p style={{ margin: 0, fontSize: '9px', color: '#64748B' }}>Total Value</p>
                    </div>
                  </div>
                  <div className="allocation-legend">
                    {allocationData.map((item) => (
                      <div className="legend-item" key={item.companyId}>
                        <div className="legend-color" style={{ background: item.color }}></div>
                        <span className="legend-name">{item.companyName}</span>
                        <span className="legend-value">{item.formattedPercentage}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Performance List */}
          <div className="portfolio-card">
            <div className="pc-header">
              <div className="pc-title">
                <BarChart2 size={16} color="#1A56DB" /> Portfolio Performance
              </div>
            </div>
            <div className="perf-list">
              <div className="perf-item">
                <span className="perf-label">Total Return</span>
                <span
                  className={`perf-val ${(performance?.totalReturn ?? 0) >= 0 ? 'green' : 'red'}`}
                >
                  {performance?.formattedTotalReturn ?? '0.00%'}
                </span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Annualized Return</span>
                <span
                  className={`perf-val ${(performance?.annualizedReturn ?? 0) >= 0 ? 'green' : 'red'}`}
                >
                  {performance?.formattedAnnualizedReturn ?? '0.00%'}
                </span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Best Performing Holding</span>
                <span className="perf-val" style={{ color: '#1A56DB', display: 'flex', gap: '8px' }}>
                  {performance?.bestPerformingHolding ?? '-'}
                  {performance?.bestPerformingHolding &&
                    performance.bestPerformingHolding !== '-' && (
                      <span
                        className={
                          performance.bestPerformingHoldingChange.startsWith('-') ? 'red' : 'green'
                        }
                      >
                        {performance.bestPerformingHoldingChange}
                      </span>
                    )}
                </span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Worst Performing Holding</span>
                <span className="perf-val" style={{ color: '#1A56DB', display: 'flex', gap: '8px' }}>
                  {performance?.worstPerformingHolding ?? '-'}
                  {performance?.worstPerformingHolding &&
                    performance.worstPerformingHolding !== '-' && (
                      <span
                        className={
                          performance.worstPerformingHoldingChange.startsWith('-') ? 'red' : 'green'
                        }
                      >
                        {performance.worstPerformingHoldingChange}
                      </span>
                    )}
                </span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Dividend Received (YTD)</span>
                <span className="perf-val">{performance?.formattedDividendReceivedYtd ?? '₹ 0'}</span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Active Orders</span>
                <span className="perf-val">{performance?.activeOrders ?? 0}</span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Locked Shares (In Escrow)</span>
                <span className="perf-val">
                  {(performance?.lockedSharesInEscrow ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="perf-item">
                <span className="perf-label">Pending Transfers</span>
                <span className="perf-val">
                  {(performance?.pendingTransfers ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="bottom-section-grid">
          {/* Top Holdings */}
          <div className="portfolio-card" style={{ padding: 0 }}>
            <div
              className="pc-header"
              style={{ padding: '20px 20px 16px 20px', marginBottom: 0 }}
            >
              <div className="pc-title">
                <FileText size={16} color="#1A56DB" /> Top Holdings
              </div>
              <span
                className="view-all-link"
                onClick={() => navigate('/holdings')}
                style={{ cursor: 'pointer', color: '#1A56DB', fontWeight: 600, fontSize: '13px' }}
              >
                View All
              </span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="holdings-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Shares Held</th>
                    <th>Avg. Acquisition Price</th>
                    <th>Current Price</th>
                    <th>Current Value</th>
                    <th>Unrealized P&amp;L</th>
                    <th>Allocation</th>
                  </tr>
                </thead>
                <tbody>
                  {topHoldings.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        style={{ textAlign: 'center', color: '#64748B', padding: '28px 16px' }}
                      >
                        No active shareholdings found.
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
                        <td>
                          <div className="company-cell">
                            {h.symbol?.toUpperCase() === 'ATG-H' ? (
                              <div
                                className="company-logo"
                                style={{ background: '#0F172A', padding: '4px' }}
                              >
                                <img
                                  src={logoIcon}
                                  alt={h.companyName}
                                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                              </div>
                            ) : (
                              <div
                                className="company-logo"
                                style={{ background: '#EFF6FF' }}
                              >
                                <span
                                  style={{
                                    color: h.progressBarColor || '#1A56DB',
                                    fontWeight: 700,
                                    fontSize: '11px',
                                  }}
                                >
                                  {getCompanyInitials(h.companyName)}
                                </span>
                              </div>
                            )}
                            <div className="company-info">
                              <h5>{h.companyName}</h5>
                              <p>{h.symbol}</p>
                            </div>
                          </div>
                        </td>
                        <td>{h.formattedSharesHeld}</td>
                        <td>{h.formattedAverageAcquisitionPrice}</td>
                        <td>{h.formattedCurrentPrice}</td>
                        <td style={{ fontWeight: 600 }}>{h.formattedCurrentValue}</td>
                        <td>
                          <div className={`pnl-cell ${h.isProfit ? 'green' : 'red'}`}>
                            <span className="pnl-val">{h.formattedUnrealizedPnl}</span>
                            <span className="pnl-pct">
                              ({h.formattedUnrealizedPnlPercentage})
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="alloc-bar-container">
                            <span style={{ fontSize: '11px', width: '36px' }}>
                              {h.formattedAllocationPercentage}
                            </span>
                            <div className="alloc-bar-bg">
                              <div
                                className="alloc-bar-fill"
                                style={{
                                  width: `${Math.min(100, h.allocationPercentage)}%`,
                                  background: h.progressBarColor || '#1A56DB',
                                }}
                              ></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column (Activity & Actions) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="portfolio-card">
              <div className="pc-header">
                <div className="pc-title">
                  <PieChartIcon
                    size={16}
                    color="#1A56DB"
                    style={{ transform: 'rotate(180deg)' }}
                  />{' '}
                  Recent Portfolio Activity
                </div>
                <Link to="/transactions" className="view-all-link">
                  View All
                </Link>
              </div>
              <div className="activity-list">
                {recentActivity.length === 0 ? (
                  <div style={{ color: '#64748B', fontSize: '13px', padding: '16px 0' }}>
                    No recent portfolio activity recorded.
                  </div>
                ) : (
                  recentActivity.map((act) => {
                    const style = renderActivityIcon(act.activityType);
                    const { datePart, timePart } = splitActivityTimestamp(act.timestamp);
                    return (
                      <div className="activity-item" key={act.id}>
                        <div
                          className="act-icon"
                          style={{ background: style.bg, color: style.color }}
                        >
                          {style.icon}
                        </div>
                        <div className="act-info">
                          <h5 className="act-title">{act.title}</h5>
                          <p className="act-desc">{act.description}</p>
                        </div>
                        <div className="act-meta">
                          <p className="act-time">{datePart}</p>
                          {timePart && <p className="act-date">{timePart}</p>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="portfolio-card">
              <div className="pc-header">
                <div className="pc-title">
                  <Zap size={16} color="#1A56DB" /> Quick Actions
                </div>
              </div>
              <div className="qa-buttons">
                <button
                  type="button"
                  className="btn-qa"
                  onClick={() => navigate('/group-companies')}
                >
                  <Zap size={14} /> Place New Order
                </button>
                <button type="button" className="btn-qa" onClick={() => navigate('/orders')}>
                  <FileText size={14} /> View My Order
                </button>
                <button
                  type="button"
                  className="btn-qa"
                  disabled={downloading}
                  onClick={() =>
                    handleDownload('/portfolio/download/statement', 'ownership_statement.csv')
                  }
                >
                  <FileText size={14} /> Download Statement
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PortfolioDashboard;
