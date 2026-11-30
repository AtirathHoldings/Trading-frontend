import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Briefcase, ArrowUpRight, TrendingUp, Clock, PieChart as PieChartIcon,
  BarChart2, Activity, ArrowDownRight, RefreshCw, Star, FileText,
  Zap, Scale, Target
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import '../../style/portfoliestyle/PortfolioAnalytics.css';
import logoIcon from '../../assets/images/logo-icon.png';
import { downloadPortfolioCsv, fetchPortfolioJson, formatPortfolioAxisInr } from './portfolioApi';
import { resolveApiAssetUrl } from '../InternalMarket/marketApi';

interface SummaryKpiDto {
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
}

interface AllocationSliceDto {
  companyName: string;
  percentage: number;
  formattedPercentage?: string;
  value?: number;
  formattedValue?: string;
  color?: string;
}

interface TrendPointDto {
  period: string;
  date: string;
  value: number;
  formattedValue: string;
  isCurrent?: boolean;
}

interface ReturnAnalysisDto {
  totalReturn: number;
  formattedTotalReturn: string;
  annualizedReturn: number;
  formattedAnnualizedReturn: string;
  priceAppreciation: number;
  formattedPriceAppreciation: string;
  dividendReturn: number;
  formattedDividendReturn: string;
}

interface PerformanceRowDto {
  companyId: number;
  companyName: string;
  symbol?: string;
  logoUrl?: string;
  investedAmount: number;
  formattedInvestedAmount: string;
  currentValue: number;
  formattedCurrentValue: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  returnPercentage: number;
  formattedReturnPercentage: string;
  isPositive: boolean;
}

interface PriceMoverDto {
  companyName: string;
  symbol?: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  changeAmount: number;
  formattedChangeAmount: string;
  changePercentage: number;
  formattedChangePercentage: string;
  isGainer: boolean;
}

interface AnalyticsResponseDto {
  asOfDate: string;
  dateRange: string;
  summaryKpis: SummaryKpiDto[];
  activeAllocationTab: string;
  allocationByCompany: AllocationSliceDto[];
  allocationBySector: AllocationSliceDto[];
  allocationByInvestmentType: AllocationSliceDto[];
  activeTrendPeriod: string;
  portfolioValueTrend: TrendPointDto[];
  investedAmountTrend: TrendPointDto[];
  returnAnalysis: ReturnAnalysisDto;
  companyPerformance: PerformanceRowDto[];
  assetTypeAllocation: AllocationSliceDto[];
  keyInsights: string[];
  topGainers: PriceMoverDto[];
  topLosers: PriceMoverDto[];
}

const PALETTE = ['#3B82F6', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6'];

const PortfolioAnalytics = () => {
  const navigate = useNavigate();
  const [activeTimeFilter, setActiveTimeFilter] = useState('6M');
  const [activeAllocationTab, setActiveAllocationTab] = useState<'company' | 'sector' | 'type'>('company');
  const [data, setData] = useState<AnalyticsResponseDto | null>(null);
  const [error, setError] = useState('');

  const allocTabParam =
    activeAllocationTab === 'sector'
      ? 'By Sector'
      : activeAllocationTab === 'type'
        ? 'By Investment Type'
        : 'By Company';

  const loadAnalytics = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('allocationTab', allocTabParam);
      params.set('period', activeTimeFilter);
      const res = await fetchPortfolioJson<AnalyticsResponseDto>(
        `/portfolio/analytics?${params.toString()}`,
        'Failed to load portfolio analytics'
      );
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load analytics');
    }
  }, [allocTabParam, activeTimeFilter]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);
  const totalValueKpi = kpiById('total_portfolio_value');
  const investedKpi = kpiById('total_invested_amount');
  const unrealizedKpi = kpiById('unrealized_pnl');
  const realizedKpi = kpiById('realized_pnl');
  const totalReturnKpi = kpiById('total_return');

  const rawAlloc =
    activeAllocationTab === 'sector'
      ? data?.allocationBySector || []
      : activeAllocationTab === 'type'
        ? data?.allocationByInvestmentType || []
        : data?.allocationByCompany || [];

  const currentAllocationData = rawAlloc.map((s, idx) => ({
    name: s.companyName,
    value: Number(s.percentage || 0),
    color: s.color || PALETTE[idx % PALETTE.length],
  }));

  const assetTypeData = (data?.assetTypeAllocation || []).map((s, idx) => ({
    name: s.companyName,
    value: Number(s.percentage || 0),
    color: s.color || PALETTE[idx % PALETTE.length],
  }));

  const returnData = data?.returnAnalysis
    ? [
        { name: 'Total Return', value: Number(data.returnAnalysis.totalReturn || 0), color: '#10B981' },
        { name: 'Annualized Return', value: Number(data.returnAnalysis.annualizedReturn || 0), color: '#3B82F6' },
        { name: 'Price Appreciation', value: Number(data.returnAnalysis.priceAppreciation || 0), color: '#8B5CF6' },
        { name: 'Dividend Return', value: Number(data.returnAnalysis.dividendReturn || 0), color: '#F59E0B' },
      ]
    : [];

  const validGainers = (data?.topGainers || []).filter((g) => (g.changePercentage ?? 0) > 0);
  const validLosers = (data?.topLosers || []).filter((l) => (l.changePercentage ?? 0) < 0);

  const currentTrendData = (data?.portfolioValueTrend || []).map((pt, idx) => ({
    month: pt.period,
    portfolio: Number(pt.value || 0),
    invested: Number(data?.investedAmountTrend?.[idx]?.value || 0),
  }));

  return (
    <div className="pa-page-container">
      <Header />

      <main className="pa-page-main">
        {/* Header Section */}
        <div className="pa-header-wrapper">
          <div className="pa-header-left">
            <div className="pa-title">
              <h1>Portfolio Analytics</h1>
              <p>In-depth analysis of your investments, performance and allocation across group companies.</p>
            </div>
          </div>
          <div className="pa-header-right">
            <span style={{ fontSize: '11px', color: '#64748B', cursor: 'pointer' }} onClick={loadAnalytics}>
              {data?.asOfDate ? `As on ${data.asOfDate}` : 'Live'}{' '}
              <RefreshCw size={12} style={{ marginLeft: '4px', cursor: 'pointer' }} />
            </span>
            <div className="pa-date-picker">
              <Clock size={14} color="#64748B" />
              <span>{data?.dateRange || 'Last 6 Months'}</span>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* KPIs */}
        <div className="pa-kpi-grid">
          <div className="pa-kpi-card">
            <div className="pa-kpi-icon" style={{ background: '#E0F2FE', color: '#0EA5E9' }}><Briefcase size={20} /></div>
            <div className="pa-kpi-info">
              <span className="pa-kpi-label">{totalValueKpi?.title || 'Total Portfolio Value'}</span>
              <span className="pa-kpi-value">{totalValueKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pa-kpi-sub ${totalValueKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {totalValueKpi?.formattedChangePercentage || '0.00%'}
                <br />
                {totalValueKpi?.comparisonLabel || 'vs. previous period'}
              </span>
            </div>
          </div>
          <div className="pa-kpi-card">
            <div className="pa-kpi-icon" style={{ background: '#FFEDD5', color: '#F97316' }}>₹</div>
            <div className="pa-kpi-info">
              <span className="pa-kpi-label">{investedKpi?.title || 'Total Invested Amount'}</span>
              <span className="pa-kpi-value">{investedKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pa-kpi-sub ${investedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {investedKpi?.formattedChangePercentage || '0.00%'}
                <br />
                {investedKpi?.comparisonLabel || 'cost basis'}
              </span>
            </div>
          </div>
          <div className="pa-kpi-card">
            <div className="pa-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><BarChart2 size={20} /></div>
            <div className="pa-kpi-info">
              <span className="pa-kpi-label">{unrealizedKpi?.title || 'Unrealized P&L'}</span>
              <span className={`pa-kpi-value ${unrealizedKpi?.isPositive === false ? 'negative' : 'positive'}`}>
                {unrealizedKpi?.formattedAmount || '₹ 0'}
              </span>
              <span className={`pa-kpi-sub ${unrealizedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {unrealizedKpi?.formattedChangePercentage || '0.00%'}
                <br />
                {unrealizedKpi?.comparisonLabel || 'open holdings'}
              </span>
            </div>
          </div>
          <div className="pa-kpi-card">
            <div className="pa-kpi-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>₹</div>
            <div className="pa-kpi-info">
              <span className="pa-kpi-label">{realizedKpi?.title || 'Realized P&L'}</span>
              <span className="pa-kpi-value">{realizedKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pa-kpi-sub ${realizedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {realizedKpi?.formattedChangePercentage || '0.00%'}
                <br />
                {realizedKpi?.comparisonLabel || 'executed sells'}
              </span>
            </div>
          </div>
          <div className="pa-kpi-card">
            <div className="pa-kpi-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>%</div>
            <div className="pa-kpi-info">
              <span className="pa-kpi-label">{totalReturnKpi?.title || 'Total Return'}</span>
              <span className="pa-kpi-value">{totalReturnKpi?.formattedCount || '0.00%'}</span>
              <span className="pa-kpi-sub" style={{ color: '#64748B' }}>
                <br />
                {totalReturnKpi?.comparisonLabel || '(Realized + Unrealized)'}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Cards Row */}
        <div className="pa-three-col-grid">
          {/* Portfolio Allocation */}
          <div className="pa-card">
            <div className="pa-card-header">
              <div className="pa-card-title"><PieChartIcon size={16} /> Portfolio Allocation</div>
            </div>
            <div className="pa-tabs">
              <div className={`pa-tab ${activeAllocationTab === 'company' ? 'active' : ''}`} onClick={() => setActiveAllocationTab('company')}>By Company</div>
              <div className={`pa-tab ${activeAllocationTab === 'sector' ? 'active' : ''}`} onClick={() => setActiveAllocationTab('sector')}>By Sector</div>
              <div className={`pa-tab ${activeAllocationTab === 'type' ? 'active' : ''}`} onClick={() => setActiveAllocationTab('type')}>By Investment Type</div>
            </div>
            <div className="pa-allocation-content">
              <div className="pa-donut-container">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={currentAllocationData.length ? currentAllocationData : [{ name: 'No Data', value: 100, color: '#E2E8F0' }]}
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {(currentAllocationData.length ? currentAllocationData : [{ name: 'No Data', value: 100, color: '#E2E8F0' }]).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pa-donut-center">
                  <span className="pa-donut-value">{totalValueKpi?.formattedAmount || '₹ 0'}</span>
                  <span className="pa-donut-label">Total Value</span>
                </div>
              </div>
              <div className="pa-legend">
                {currentAllocationData.length === 0 ? (
                  <span style={{ fontSize: '12px', color: '#64748B' }}>No allocation data</span>
                ) : (
                  currentAllocationData.map((item, idx) => (
                    <div key={idx} className="pa-legend-item">
                      <div className="pa-legend-dot" style={{ backgroundColor: item.color }}></div>
                      <span className="pa-legend-name">{item.name}</span>
                      <span className="pa-legend-val">{item.value}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Asset Type Allocation */}
          <div className="pa-card">
            <div className="pa-card-header">
              <div className="pa-card-title"><PieChartIcon size={16} /> Asset Type Allocation</div>
            </div>
            <div className="pa-allocation-content pa-asset-type-content">
              <div className="pa-donut-container" style={{ width: '150px' }}>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={assetTypeData.length ? assetTypeData : [{ name: 'No Data', value: 100, color: '#E2E8F0' }]}
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {(assetTypeData.length ? assetTypeData : [{ name: 'No Data', value: 100, color: '#E2E8F0' }]).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pa-donut-center">
                  <span className="pa-donut-value" style={{ fontSize: '14px' }}>{totalValueKpi?.formattedAmount || '₹ 0'}</span>
                  <span className="pa-donut-label" style={{ fontSize: '10px' }}>Total Value</span>
                </div>
              </div>
              <div className="pa-legend">
                {assetTypeData.length === 0 ? (
                  <span style={{ fontSize: '12px', color: '#64748B' }}>No asset allocation data</span>
                ) : (
                  assetTypeData.map((item, idx) => (
                    <div key={idx} className="pa-legend-item">
                      <div className="pa-legend-dot" style={{ backgroundColor: item.color }}></div>
                      <span className="pa-legend-name">{item.name}</span>
                      <span className="pa-legend-val" style={{ marginLeft: 'auto' }}>{item.value}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Return Analysis */}
          <div className="pa-card">
            <div className="pa-card-header">
              <div className="pa-card-title"><BarChart2 size={16} /> Return Analysis</div>
            </div>
            <div style={{ height: '220px', marginTop: '10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={returnData} margin={{ top: 20, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748B' }} interval={0} tickFormatter={(value) => value.split(' ')[0]} />
                  <RechartsTooltip formatter={(value: any) => [`${value}%`, 'Return']} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {returnData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Full Row: Trend */}
        <div className="pa-full-row-grid">
          <div className="pa-card pa-trend-card">
            <div className="pa-card-header">
              <div className="pa-card-title"><Activity size={16} /> Portfolio Value Trend</div>
              <div className="pa-time-filters">
                {['1M', '3M', '6M', '1Y', 'All'].map((p) => (
                  <span
                    key={p}
                    className={`pa-time-filter ${activeTimeFilter === p ? 'active' : ''}`}
                    onClick={() => setActiveTimeFilter(p)}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="pa-chart-legend">
              <div className="pa-legend-item"><div className="pa-legend-dot" style={{ background: '#3B82F6' }}></div> Portfolio Value</div>
              <div className="pa-legend-item"><div className="pa-legend-dot" style={{ background: '#10B981' }}></div> Invested Amount</div>
            </div>
            <div style={{ height: '260px', marginTop: '10px', position: 'relative' }}>
              <div style={{ position: 'absolute', right: '10px', top: '10px', background: 'white', padding: '4px 8px', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', zIndex: 10, fontSize: '12px', fontWeight: 'bold', color: '#1E3A8A' }}>
                {totalValueKpi?.formattedAmount || '₹ 0'}
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentTrendData} margin={{ top: 20, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748B' }} interval="preserveStartEnd" />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748B' }} tickFormatter={formatPortfolioAxisInr} />
                  <RechartsTooltip formatter={(value: any) => [formatPortfolioAxisInr(Number(value || 0)), '']} />
                  <Area type="monotone" dataKey="portfolio" name="Portfolio Value" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorPortfolio)" activeDot={{ r: 6, fill: 'white', stroke: '#3B82F6', strokeWidth: 3 }} />
                  <Area type="monotone" dataKey="invested" name="Invested Amount" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorInvested)" activeDot={{ r: 6, fill: 'white', stroke: '#10B981', strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Full Row: Company Performance Table */}
        <div className="pa-full-row-grid">
          <div className="pa-card pa-company-perf-card">
            <div className="pa-card-header">
              <div className="pa-card-title"><FileText size={16} /> Company Performance</div>
              <span className="pa-table-scroll-hint">Swipe &rarr;</span>
            </div>
            <div className="pa-table-wrapper">
              <table className="pa-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Invested Amount (₹)</th>
                    <th>Current Value (₹)</th>
                    <th>Unrealized P&amp;L (₹)</th>
                    <th>Return (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.companyPerformance || []).map((row, idx) => {
                    const color = PALETTE[idx % PALETTE.length];
                    const logoSrc = row.logoUrl ? resolveApiAssetUrl(row.logoUrl) : '';
                    return (
                      <tr key={row.companyId || idx}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {logoSrc ? (
                              <img src={logoSrc} alt={row.companyName} style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                              <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                                {(row.companyName || 'A').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span style={{ fontSize: '12px', fontWeight: 500 }}>{row.companyName}</span>
                          </div>
                        </td>
                        <td>{row.formattedInvestedAmount}</td>
                        <td>{row.formattedCurrentValue}</td>
                        <td className={row.isPositive ? 'positive' : 'negative'}>{row.formattedUnrealizedPnl}</td>
                        <td className={row.isPositive ? 'positive' : 'negative'}>{row.formattedReturnPercentage}</td>
                      </tr>
                    );
                  })}
                  {(data?.companyPerformance || []).length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>
                        No holdings performance data yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 3 Columns Row: Key Insights, Top Gainers, Top Losers */}
        <div className="pa-bottom-three-grid">
          {/* Key Insights */}
          <div className="pa-card">
            <div className="pa-card-header" style={{ marginBottom: '16px' }}>
              <div className="pa-card-title"><Star size={16} color="#8B5CF6" /> Key Insights</div>
            </div>
            <div className="pa-insights">
              {(data?.keyInsights || []).map((text, idx) => {
                const icons = [
                  <ArrowUpRight key="i0" size={14} color="#10B981" className="pa-insight-icon" />,
                  <TrendingUp key="i1" size={14} color="#3B82F6" className="pa-insight-icon" />,
                  <PieChartIcon key="i2" size={14} color="#F59E0B" className="pa-insight-icon" />,
                  <ArrowDownRight key="i3" size={14} color="#EF4444" className="pa-insight-icon" />,
                  <Star key="i4" size={14} color="#8B5CF6" className="pa-insight-icon" />
                ];
                return (
                  <div key={idx} className="pa-insight-item">
                    {icons[idx % icons.length]}
                    <span>{text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Gainers */}
          <div className="pa-card">
            <div className="pa-card-header" style={{ marginBottom: '16px' }}>
              <div className="pa-card-title" style={{ fontSize: '15px', color: '#10B981' }}><TrendingUp size={18} /> Top Gainers</div>
              <span style={{ fontSize: '13px', color: '#3B82F6', cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/top-gainers')}>
                View All
              </span>
            </div>
            <div className="pa-mini-table-container">
              <table className="pa-table pa-mini-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th style={{ textAlign: 'right' }}>Current Price</th>
                    <th style={{ textAlign: 'right' }}>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {validGainers.map((g, idx) => (
                    <tr key={g.symbol || idx}>
                      <td>
                        <div className="pa-company-cell">
                          <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#16a34a', flexShrink: 0 }}></div>
                          <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.companyName}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500, textAlign: 'right', whiteSpace: 'nowrap' }}>₹ {g.formattedCurrentPrice}</td>
                      <td style={{ fontWeight: 600, textAlign: 'right', whiteSpace: 'nowrap' }} className="positive">{g.formattedChangePercentage}</td>
                    </tr>
                  ))}
                  {validGainers.length === 0 && (
                    <tr>
                      <td colSpan={3} style={{ padding: '16px 4px', color: '#64748B', textAlign: 'center' }}>No gainers today</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Losers */}
          <div className="pa-card">
            <div className="pa-card-header" style={{ marginBottom: '16px' }}>
              <div className="pa-card-title" style={{ fontSize: '15px', color: '#EF4444' }}>
                <TrendingUp size={18} style={{ transform: 'rotate(180deg)' }} /> Top Losers
              </div>
              <span style={{ fontSize: '13px', color: '#3B82F6', cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/top-losers')}>
                View All
              </span>
            </div>
            <div className="pa-mini-table-container">
              <table className="pa-table pa-mini-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th style={{ textAlign: 'right' }}>Current Price</th>
                    <th style={{ textAlign: 'right' }}>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {validLosers.map((l, idx) => (
                    <tr key={l.symbol || idx}>
                      <td>
                        <div className="pa-company-cell">
                          <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#1e293b', flexShrink: 0 }}></div>
                          <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.companyName}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500, textAlign: 'right', whiteSpace: 'nowrap' }}>₹ {l.formattedCurrentPrice}</td>
                      <td style={{ fontWeight: 600, textAlign: 'right', whiteSpace: 'nowrap' }} className="negative">{l.formattedChangePercentage}</td>
                    </tr>
                  ))}
                  {validLosers.length === 0 && (
                    <tr>
                      <td colSpan={3} style={{ padding: '16px 4px', color: '#64748B', textAlign: 'center' }}>No losers today</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Actions Full Width Horizontal */}
        <div className="pa-full-row-grid">
          <div className="pa-card pa-qa-card">
            <div className="pa-card-header" style={{ marginBottom: '16px' }}>
              <div className="pa-card-title" style={{ fontSize: '16px', color: '#1D4ED8', fontWeight: 800 }}>
                <Zap size={18} fill="#1D4ED8" /> Quick Actions
              </div>
            </div>
            <div className="pa-qa-grid">
              <button
                className="pa-qa-btn"
                onClick={() => downloadPortfolioCsv(`/portfolio/download/analytics?period=${activeTimeFilter}`, 'portfolio_analytics.csv')}
              >
                <FileText size={16} /> <span>Download Analytics Report</span>
              </button>
              <button
                className="pa-qa-btn"
                onClick={() => navigate('/portfolio/pnl-report')}
              >
                <BarChart2 size={16} /> <span>View Detailed P&amp;L</span>
              </button>
              <button
                className="pa-qa-btn"
                onClick={() => navigate('/group-companies')}
              >
                <Scale size={16} /> <span>Compare Companies</span>
              </button>
              <button
                className="pa-qa-btn"
                onClick={() => navigate('/holdings')}
              >
                <Target size={16} /> <span>View Holdings</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PortfolioAnalytics;
