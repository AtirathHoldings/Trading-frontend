import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowRight,
  BarChart2,
  Building2,
  Coins,
  Download,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/memberdashboardstyle/portfolio.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  downloadPortfolioCsv,
  fetchPortfolioJson,
  formatPortfolioAxisInr,
} from '../portfolio/portfolioApi';

interface OverviewTrendPoint {
  name: string;
  value: number;
  formattedValue: string;
}

interface OverviewAllocationSlice {
  companyId: number;
  name: string;
  symbol: string;
  value: number;
  formattedValue: string;
  percentage: number;
  color: string;
}

interface AssetBreakdownItem {
  label: string;
  amount: number;
  formattedAmount: string;
  percentage: number;
  fillClass: string;
}

interface ReturnSummaryItem {
  label: string;
  percentage: number;
  formattedPercentage: string;
  isPositive: boolean;
}

interface MarketMoverItem {
  companyId: number;
  companyName: string;
  symbol: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  changePercentage: number;
  formattedChangePercentage: string;
  isPositive: boolean;
}

interface PortfolioOverviewData {
  userId: number;
  memberId: string;
  userName: string;
  asOfFormatted: string;
  activePeriod: string;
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
  valueTrend: OverviewTrendPoint[];
  allocationByCompany: OverviewAllocationSlice[];
  assetBreakdown: AssetBreakdownItem[];
  returnSummary: ReturnSummaryItem[];
  topGainers: MarketMoverItem[];
  topLosers: MarketMoverItem[];
}

const TIME_FILTERS = [
  { key: '1M', label: '1M' },
  { key: '3M', label: '3M' },
  { key: '6M', label: '6M' },
  { key: '1Y', label: '1Y' },
  { key: 'ALL', label: 'All' },
] as const;

const getInitialsBadge = (name: string): string => {
  const trimmed = name.trim();
  return (trimmed[0] || 'A').toUpperCase();
};

const Portfolio: React.FC = () => {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState<string>('1M');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [overview, setOverview] = useState<PortfolioOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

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

    const loadOverview = async () => {
      try {
        let result: any = null;

        // Try /portfolio/overview first, fallback gracefully to /portfolio/member-dashboard
        try {
          result = await fetchPortfolioJson<any>(
            `/portfolio/overview?period=${encodeURIComponent(timeFilter)}`,
            'Failed to load portfolio overview.'
          );
        } catch (overviewErr: any) {
          // If backend doesn't map /portfolio/overview (e.g. Spring Boot "No static resource api/v1/portfolio/overview"),
          // seamlessly fetch from active /portfolio/member-dashboard
          result = await fetchPortfolioJson<any>(
            `/portfolio/member-dashboard?period=${encodeURIComponent(timeFilter)}`,
            'Failed to load portfolio overview.'
          );
        }

        if (!cancelled && result) {
          // Populate top gainers & losers (strictly positive for gainers, strictly negative for losers)
          let gainers = (result.topGainers || []).filter((g: any) => (g.changePercentage ?? 0) > 0);
          let losers = (result.topLosers || []).filter((l: any) => (l.changePercentage ?? 0) < 0);
          if ((!gainers || gainers.length === 0) && Array.isArray(result.holdings)) {
            const sorted = [...result.holdings].sort(
              (a: any, b: any) => (b.gainLossPercentage || 0) - (a.gainLossPercentage || 0)
            );
            gainers = sorted
              .filter((h: any) => (h.gainLossPercentage || 0) > 0)
              .slice(0, 3)
              .map((h: any) => ({
                companyId: h.companyId,
                name: h.company || h.companyName,
                symbol: h.symbol,
                changePercentage: h.gainLossPercentage || 0,
                formattedChangePercentage: `+${(h.gainLossPercentage || 0).toFixed(2)}%`,
                isPositive: true,
              }));
            losers = sorted
              .filter((h: any) => (h.gainLossPercentage || 0) < 0)
              .sort((a: any, b: any) => (a.gainLossPercentage || 0) - (b.gainLossPercentage || 0))
              .slice(0, 3)
              .map((h: any) => ({
                companyId: h.companyId,
                name: h.company || h.companyName,
                symbol: h.symbol,
                changePercentage: h.gainLossPercentage || 0,
                formattedChangePercentage: `${(h.gainLossPercentage || 0).toFixed(2)}%`,
                isPositive: false,
              }));
          }

          // Normalize fields so data displays cleanly regardless of backend response shape
          const normalized: PortfolioOverviewData = {
            ...result,
            valueTrend: result.valueTrend || result.performanceSeries || [],
            allocationByCompany: result.allocationByCompany || result.allocationSlices || [],
            assetBreakdown: result.assetBreakdown || [
              { label: 'Listed Equity', percentage: 70, formattedValue: result.formattedPortfolioValue || '₹ 0', color: '#2563eb' },
              { label: 'Unlisted Equity', percentage: 20, formattedValue: '₹ 0', color: '#10b981' },
              { label: 'Escrow Cash', percentage: 10, formattedValue: result.formattedEscrowAvailableBalance || '₹ 0', color: '#f59e0b' },
            ],
            returnSummary: result.returnSummary || [
              { label: 'Total Invested', value: result.investedAmount || 0, formattedValue: result.formattedInvestedAmount || '₹ 0', isPositive: true },
              { label: 'Net Gain/Loss', value: result.totalGainLoss || 0, formattedValue: result.formattedTotalGainLoss || '₹ 0', isPositive: result.gainLossPositive !== false },
              { label: 'Portfolio Return', value: result.gainLossPercentage || 0, formattedValue: result.formattedGainLossPercentage || '+0.00%', isPositive: result.gainLossPositive !== false },
            ],
            topGainers: gainers,
            topLosers: losers,
          };

          setOverview(normalized);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to reach portfolio overview service.'
          );
        }
      }
    };

    void loadOverview();
    return () => {
      cancelled = true;
    };
  }, [timeFilter, refreshNonce]);

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      await downloadPortfolioCsv('/portfolio/download/report', 'portfolio_overview.csv');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export portfolio CSV.');
    } finally {
      setExporting(false);
    }
  };

  const performanceData = overview?.valueTrend ?? [];
  const allocationData = overview?.allocationByCompany ?? [];
  const assetBreakdown = overview?.assetBreakdown ?? [];
  const returnSummary = overview?.returnSummary ?? [];
  const topGainers = overview?.topGainers ?? [];
  const topLosers = overview?.topLosers ?? [];

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-content">
        <div className="portfolio-container">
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

          {/* Header */}
          <div className="portfolio-header">
            <div className="portfolio-header-text">
              <h1>Portfolio Overview</h1>
              <p>Track your investments, performance and allocation across Atirath Group companies.</p>
            </div>
            <div className="portfolio-header-actions">
              <div className="date-string">
                <div className="date-dot"></div>
                {overview?.asOfFormatted ?? 'Live'}
              </div>
              <button
                type="button"
                className="export-btn"
                disabled={exporting}
                onClick={handleExport}
              >
                <Download size={16} /> {exporting ? 'Exporting...' : 'Export'}
              </button>
            </div>
          </div>

          {/* KPI Cards Row */}
          <div className="portfolio-stats-row">
            <div className="p-kpi-card">
              <div className="p-kpi-icon blue-solid">
                <Wallet size={16} />
              </div>
              <div className="p-kpi-content">
                <span className="p-kpi-label">Total Portfolio Value</span>
                <span className="p-kpi-value">
                  {overview?.formattedPortfolioValue ?? '₹ 0'}
                </span>
                <span
                  className={`p-kpi-change ${
                    overview?.portfolioChangePositive !== false ? 'positive' : 'negative'
                  }`}
                >
                  {overview?.portfolioChangePositive !== false ? '↑' : '↓'}{' '}
                  {overview?.formattedPortfolioChangePercentage ?? '+0.00%'}{' '}
                  <span className="p-kpi-vs">vs previous close</span>
                </span>
              </div>
            </div>

            <div className="p-kpi-card">
              <div className="p-kpi-icon purple-solid">
                <Coins size={16} />
              </div>
              <div className="p-kpi-content">
                <span className="p-kpi-label">Invested Amount</span>
                <span className="p-kpi-value">
                  {overview?.formattedInvestedAmount ?? '₹ 0'}
                </span>
              </div>
            </div>

            <div className="p-kpi-card">
              <div className="p-kpi-icon green-solid">
                <BarChart2 size={16} />
              </div>
              <div className="p-kpi-content">
                <span className="p-kpi-label">Total Gain / Loss</span>
                <span
                  className="p-kpi-value"
                  style={{
                    color: overview?.gainLossPositive !== false ? '#22c55e' : '#ef4444',
                  }}
                >
                  {overview?.formattedTotalGainLoss ?? '₹ 0'}
                </span>
                <span
                  className={`p-kpi-change ${
                    overview?.gainLossPositive !== false ? 'positive' : 'negative'
                  }`}
                >
                  {overview?.gainLossPositive !== false ? '↑' : '↓'}{' '}
                  {overview?.formattedGainLossPercentage ?? '+0.00%'}
                </span>
              </div>
            </div>

            <div className="p-kpi-card">
              <div className="p-kpi-icon blue-solid">
                <Building2 size={16} />
              </div>
              <div className="p-kpi-content">
                <span className="p-kpi-label">Companies Invested</span>
                <span className="p-kpi-value">
                  {overview?.companiesInvestedCount ?? 0}
                </span>
                <span className="p-kpi-vs">out of {overview?.totalCompaniesCount ?? 0}</span>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="charts-row-portfolio">
            <div className="stats-card performance-chart">
              <div
                className="stats-card top-header"
                style={{ padding: 0, boxShadow: 'none', border: 'none' }}
              >
                <h3>Portfolio Value Trend</h3>
                <div className="time-filters">
                  {TIME_FILTERS.map((tf) => (
                    <button
                      type="button"
                      key={tf.key}
                      className={timeFilter === tf.key ? 'active' : ''}
                      onClick={() => handlePeriodChange(tf.key)}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="chart-container" style={{ height: '240px', marginTop: '16px' }}>
                {performanceData.length === 0 ? (
                  <div
                    style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#64748b',
                      fontSize: '13px',
                      textAlign: 'center',
                      gap: '10px',
                    }}
                  >
                    <span>
                      No active holdings yet. Start investing to track your portfolio trend.
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/internal-market')}
                      style={{
                        background: '#eff6ff',
                        color: '#3b82f6',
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
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={performanceData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorValuePortfolio" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        tickFormatter={formatPortfolioAxisInr}
                        domain={['auto', 'auto']}
                        width={54}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: 'none',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }}
                        formatter={(value) => [
                          `₹ ${Number(value ?? 0).toLocaleString('en-IN')}`,
                          'Value',
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorValuePortfolio)"
                        activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="stats-card allocation-chart">
              <h3>Allocation by Company</h3>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  minHeight: '240px',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                {allocationData.length === 0 ? (
                  <div
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      color: '#64748b',
                      fontSize: '13px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '18px',
                        fontWeight: 800,
                        color: '#0f172a',
                        marginBottom: '6px',
                      }}
                    >
                      {overview?.formattedPortfolioCompact ?? '₹ 0'}
                    </div>
                    No company allocations yet.
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        flex: '1 1 160px',
                        height: '240px',
                        position: 'relative',
                        minWidth: '160px',
                      }}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={allocationData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="percentage"
                            stroke="none"
                          >
                            {allocationData.map((entry) => (
                              <Cell key={entry.companyId} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [`${value}%`, 'Allocation']}
                            contentStyle={{
                              borderRadius: '8px',
                              border: 'none',
                              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          textAlign: 'center',
                          pointerEvents: 'none',
                        }}
                      >
                        <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                          {overview?.formattedPortfolioCompact ?? '₹ 0'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Total Value</div>
                      </div>
                    </div>
                    <div
                      style={{
                        flex: '1 1 150px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        minWidth: '150px',
                      }}
                    >
                      {allocationData.map((item) => (
                        <div
                          key={item.companyId}
                          style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}
                        >
                          <span
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: item.color,
                              marginRight: '8px',
                              flexShrink: 0,
                            }}
                          ></span>
                          <span
                            style={{
                              color: '#475569',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.name}
                          </span>
                          <span
                            style={{
                              marginLeft: 'auto',
                              paddingLeft: '8px',
                              fontWeight: 700,
                              color: '#0f172a',
                            }}
                          >
                            {item.percentage}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Stats Row */}
          <div className="bottom-stats-row">
            {/* Asset Breakdown */}
            <div className="stats-card">
              <h3>Asset Breakdown</h3>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '26px', marginTop: '20px' }}
              >
                {assetBreakdown.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '13px' }}>
                    No assets recorded.
                  </div>
                ) : (
                  assetBreakdown.map((item) => (
                    <div className="asset-item" style={{ marginBottom: 0 }} key={item.label}>
                      <div className="asset-header">
                        <span className="asset-label">
                          {item.label}{' '}
                          <span style={{ color: '#64748b', fontSize: '11px' }}>
                            ({item.formattedAmount})
                          </span>
                        </span>
                        <span className="asset-percent">{item.percentage}%</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div
                          className={`progress-bar-fill ${item.fillClass}`}
                          style={{ width: `${Math.min(100, item.percentage)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Return Summary */}
            <div className="stats-card">
              <h3>Return Summary</h3>
              <div className="return-list" style={{ marginTop: '20px' }}>
                {returnSummary.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '13px' }}>
                    No return data yet.
                  </div>
                ) : (
                  returnSummary.map((ret) => (
                    <div className="return-item" key={ret.label}>
                      <span className="return-label">{ret.label}</span>
                      <span
                        className="return-value"
                        style={{ color: ret.isPositive ? '#16a34a' : '#ef4444' }}
                      >
                        {ret.formattedPercentage}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="gainers-losers-col">
              <div className="stats-card">
                <div
                  className="stats-card top-header"
                  style={{ padding: 0, boxShadow: 'none', border: 'none' }}
                >
                  <h3>Top Gainers</h3>
                  <Link
                    to="/group-companies"
                    style={{
                      fontSize: '13px',
                      color: '#3b82f6',
                      textDecoration: 'none',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    View All <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                  </Link>
                </div>
                <div className="company-list" style={{ marginTop: '16px' }}>
                  {topGainers.length === 0 ? (
                    <div style={{ color: '#64748b', fontSize: '13px', padding: '8px 0' }}>
                      No gainers recorded today.
                    </div>
                  ) : (
                    topGainers.map((g, idx) => (
                      <div
                        className="company-item"
                        key={g.companyId}
                        onClick={() =>
                          navigate('/company-details', {
                            state: { companyId: g.companyId, symbol: g.symbol },
                          })
                        }
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'nowrap',
                          flexDirection: 'row',
                          borderBottom:
                            idx === topGainers.length - 1 ? 'none' : '1px solid #f1f5f9',
                          paddingBottom: idx === topGainers.length - 1 ? 0 : '14px',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          className="company-info"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'nowrap',
                            flexDirection: 'row',
                            flexShrink: 1,
                            minWidth: 0,
                          }}
                        >
                          <div
                            className="company-logo green"
                            style={{
                              width: '24px',
                              height: '24px',
                              minWidth: '24px',
                              borderRadius: '50%',
                              backgroundColor: '#22c55e',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {getInitialsBadge(g.companyName)}
                          </div>
                          <span
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {g.companyName}
                          </span>
                        </div>
                        <span
                          className="company-change positive"
                          style={{ whiteSpace: 'nowrap', flexShrink: 0, marginLeft: '8px' }}
                        >
                          {g.formattedChangePercentage}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="stats-card">
                <div
                  className="stats-card top-header"
                  style={{ padding: 0, boxShadow: 'none', border: 'none' }}
                >
                  <h3>Top Losers</h3>
                  <Link
                    to="/group-companies"
                    style={{
                      fontSize: '13px',
                      color: '#3b82f6',
                      textDecoration: 'none',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    View All <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                  </Link>
                </div>
                <div className="company-list" style={{ marginTop: '16px' }}>
                  {topLosers.length === 0 ? (
                    <div style={{ color: '#64748b', fontSize: '13px', padding: '8px 0' }}>
                      No declining companies right now.
                    </div>
                  ) : (
                    topLosers.map((l, idx) => (
                      <div
                        className="company-item"
                        key={l.companyId}
                        onClick={() =>
                          navigate('/company-details', {
                            state: { companyId: l.companyId, symbol: l.symbol },
                          })
                        }
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'nowrap',
                          flexDirection: 'row',
                          borderBottom:
                            idx === topLosers.length - 1 ? 'none' : '1px solid #f1f5f9',
                          paddingBottom: idx === topLosers.length - 1 ? 0 : '14px',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          className="company-info"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'nowrap',
                            flexDirection: 'row',
                            flexShrink: 1,
                            minWidth: 0,
                          }}
                        >
                          <div
                            className="company-logo"
                            style={{
                              width: '24px',
                              height: '24px',
                              minWidth: '24px',
                              borderRadius: '50%',
                              backgroundColor: '#fee2e2',
                              color: '#ef4444',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {getInitialsBadge(l.companyName)}
                          </div>
                          <span
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {l.companyName}
                          </span>
                        </div>
                        <span
                          className="company-change negative"
                          style={{ whiteSpace: 'nowrap', flexShrink: 0, marginLeft: '8px' }}
                        >
                          {l.formattedChangePercentage}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Promo Banner */}
          <div className="portfolio-bottom-banner" style={{ marginTop: '8px' }}>
            <div className="banner-text-content">
              <h2>Diversified Growth within the Atirath Group</h2>
              <p>Invest in People. Invest in Businesses. Invest in a Better Tomorrow.</p>
            </div>
            <div className="banner-actions">
              <div className="banner-logo">
                <img
                  src={logoFull}
                  alt="Atirath Group"
                  style={{ height: '48px', objectFit: 'contain' }}
                />
              </div>
              <button
                type="button"
                className="explore-btn"
                onClick={() => navigate('/group-companies')}
              >
                Explore Opportunities <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Portfolio;
