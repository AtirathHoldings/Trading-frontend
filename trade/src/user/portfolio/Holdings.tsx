import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  FileText, Plus, FileSpreadsheet, Lock, Briefcase, BarChart2,
  PieChart as PieChartIcon, Search, RefreshCw, ChevronLeft, ChevronRight,
  TrendingUp, TrendingDown, Star, Lightbulb, ArrowLeft, ClipboardList, Receipt
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import '../../style/portfoliestyle/Holdings.css';
import logoFull from '../../assets/images/logo-full.png';
import { fetchPortfolioJson } from './portfolioApi';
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

interface HoldingItemDto {
  companyId: number;
  companyName: string;
  symbol?: string;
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
  formattedLockedShares: string;
  availableShares: number;
  formattedAvailableShares: string;
  allocationPercentage: number;
  formattedAllocationPercentage: string;
  progressBarColor?: string;
}

interface AllocationSliceDto {
  companyId?: number;
  companyName: string;
  symbol?: string;
  percentage: number;
  formattedPercentage?: string;
  value?: number;
  formattedValue?: string;
  color?: string;
}

interface QuickInsightDto {
  title: string;
  value: string;
  change?: string | null;
  isPositive?: boolean;
  icon?: string;
}

interface HoldingsResponseDto {
  asOfDate?: string;
  summaryKpis: SummaryKpiDto[];
  holdings: HoldingItemDto[];
  allocation: AllocationSliceDto[];
  quickInsights: QuickInsightDto[];
  insightSummary?: string;
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

const CHART_PALETTE = ['#1A56DB', '#3B82F6', '#F59E0B', '#8B5CF6', '#EF4444', '#10B981'];

const splitCompanyName = (name: string): [string, string] => {
  const words = (name || '').trim().split(/\s+/);
  if (words.length <= 2) return [name, ''];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
};

const Holdings = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [holdingType, setHoldingType] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<HoldingsResponseDto | null>(null);
  const [companyOptions, setCompanyOptions] = useState<string[]>([]);
  const [error, setError] = useState('');

  const loadHoldings = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (selectedCompany !== 'ALL') params.set('company', selectedCompany);
      if (holdingType !== 'ALL') params.set('holdingType', holdingType);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('size', '10');

      const res = await fetchPortfolioJson<HoldingsResponseDto>(
        `/portfolio/holdings?${params.toString()}`,
        'Failed to load holdings'
      );
      setData(res);
      if (selectedCompany === 'ALL' && !searchTerm.trim() && res.allocation?.length) {
        const names = Array.from(new Set(res.holdings.map((h) => h.companyName).filter(Boolean)));
        if (names.length) setCompanyOptions(names);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load holdings');
    }
  }, [searchTerm, selectedCompany, holdingType, statusFilter, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadHoldings();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadHoldings]);

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);

  const totalValueKpi = kpiById('total_holdings_value');
  const totalSharesKpi = kpiById('total_shares_held');
  const investedKpi = kpiById('invested_amount');
  const unrealizedKpi = kpiById('unrealized_pnl');
  const lockedKpi = kpiById('locked_shares');
  const availableKpi = kpiById('available_shares');

  const allocationChartData = (data?.allocation || []).map((item, idx) => ({
    name: item.companyName,
    value: Number(item.percentage || 0),
    formattedValue: item.formattedValue,
    color: item.color || CHART_PALETTE[idx % CHART_PALETTE.length],
  }));

  const holdingsList = data?.holdings || [];
  const totalCount = data?.totalCount ?? holdingsList.length;
  const currentPage = data?.currentPage ?? page;
  const totalPages = Math.max(data?.totalPages ?? 1, 1);

  return (
    <div className="holdings-page-container">
      <Header />

      <main className="holdings-page-main">
        {/* Header Section */}
        <div className="hp-top-bar">
          <button
            onClick={() => navigate('/portfolio')}
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#1A56DB',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              padding: '8px 12px',
              width: 'fit-content'
            }}
          >
            <ArrowLeft size={16} /> Back to Portfolio
          </button>

          <div className="hp-actions">
            <button
              className="hp-btn-secondary"
              onClick={() => navigate('/portfolio/ownership-statement')}
            >
              <FileText size={14} /> Ownership Statement
            </button>
            <button
              className="hp-btn-secondary"
              onClick={() => navigate('/portfolio/transaction-statement')}
            >
              <Receipt size={14} /> Transaction Statement
            </button>
            <button
              className="hp-btn-secondary"
              onClick={() => navigate('/orders')}
            >
              <ClipboardList size={14} /> My Orders
            </button>
            <button
              className="hp-btn-primary"
              onClick={() => navigate('/trade')}
            >
              <Plus size={14} /> Buy/Sell Shares
            </button>
          </div>
        </div>

        <div className="hp-title-section">
          <h1>Holdings</h1>
          <p>View and manage your current share holdings across group companies.</p>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* 6 KPI Cards */}
        <div className="hp-kpi-grid">
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon green">
              <FileSpreadsheet size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{totalValueKpi?.title || 'Total Holdings Value'}</span>
              <span className="hp-kpi-value">{totalValueKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`hp-kpi-subtext ${totalValueKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {totalValueKpi?.formattedChangePercentage || '0.00%'} {totalValueKpi?.comparisonLabel || ''}
              </span>
            </div>
          </div>
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon blue">
              <PieChartIcon size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{totalSharesKpi?.title || 'Total Shares Held'}</span>
              <span className="hp-kpi-value">{totalSharesKpi?.formattedCount || '0'}</span>
              <span className="hp-kpi-subtext">{totalSharesKpi?.comparisonLabel || 'Across 0 companies'}</span>
            </div>
          </div>
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon orange">
              <BarChart2 size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{investedKpi?.title || 'Invested Amount'}</span>
              <span className="hp-kpi-value">{investedKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`hp-kpi-subtext ${investedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {investedKpi?.formattedChangePercentage || '0.00%'} {investedKpi?.comparisonLabel || ''}
              </span>
            </div>
          </div>
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon green">
              <TrendingUp size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{unrealizedKpi?.title || 'Unrealized P&L'}</span>
              <span className="hp-kpi-value" style={{ color: unrealizedKpi?.isPositive === false ? '#EF4444' : '#10B981' }}>
                {unrealizedKpi?.formattedAmount || '₹ 0'}
              </span>
              <span className={`hp-kpi-subtext ${unrealizedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {unrealizedKpi?.formattedChangePercentage || '0.00%'} {unrealizedKpi?.comparisonLabel || ''}
              </span>
            </div>
          </div>
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon red">
              <Lock size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{lockedKpi?.title || 'Locked Shares'}</span>
              <span className="hp-kpi-value">{lockedKpi?.formattedCount || '0'}</span>
              <span className="hp-kpi-subtext">{lockedKpi?.comparisonLabel || '0.0% of total shares'}</span>
            </div>
          </div>
          <div className="hp-kpi-card">
            <div className="hp-kpi-icon blue">
              <Briefcase size={16} />
            </div>
            <div className="hp-kpi-content">
              <span className="hp-kpi-label">{availableKpi?.title || 'Available Shares'}</span>
              <span className="hp-kpi-value">{availableKpi?.formattedCount || '0'}</span>
              <span className="hp-kpi-subtext">{availableKpi?.comparisonLabel || '0.0% of total shares'}</span>
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="hp-table-filters">
          <div className="hp-search">
            <Search size={14} color="#1A56DB" />
            <input
              type="text"
              placeholder="Search by company name, ISIN..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="hp-filter-group">
            <select
              className="hp-select"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Companies</option>
              {companyOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <select
              className="hp-select"
              value={holdingType}
              onChange={(e) => {
                setHoldingType(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Holdings</option>
              <option value="AVAILABLE">Available Shares</option>
              <option value="LOCKED">Locked in Escrow</option>
            </select>
            <select
              className="hp-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Status</option>
              <option value="PROFIT">In Profit</option>
              <option value="LOSS">In Loss</option>
            </select>
          </div>
          <div className="hp-refresh" onClick={loadHoldings} style={{ cursor: 'pointer' }}>
            {data?.asOfDate ? `As on ${data.asOfDate}` : 'Live'}{' '}
            <RefreshCw size={14} color="#1A56DB" style={{ cursor: 'pointer' }} />
          </div>
        </div>

        <div className="hp-content-grid">
          {/* Table Section */}
          <div className="hp-table-card">
            <div className="hp-table-wrapper">
              <table className="hp-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Shares Held</th>
                    <th>Avg. Acquisition<br />Price (₹)</th>
                    <th>Current Price<br />(₹)</th>
                    <th>Current Value<br />(₹)</th>
                    <th>Unrealized P&amp;L<br />(₹)</th>
                    <th>Unrealized P&amp;L<br />(%)</th>
                    <th>Locked<br />Shares</th>
                    <th>Available<br />Shares</th>
                    <th>Allocation (%)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {holdingsList.map((row) => {
                    const [line1, line2] = splitCompanyName(row.companyName);
                    const color = row.progressBarColor || '#1A56DB';
                    const pnlColor = row.isProfit ? '#10B981' : '#EF4444';
                    const logoSrc = row.logoUrl ? resolveApiAssetUrl(row.logoUrl) : '';
                    return (
                      <tr key={row.companyId || row.companyName}>
                        <td>
                          <div className="hp-company">
                            {logoSrc ? (
                              <img
                                src={logoSrc}
                                alt={row.companyName}
                                className="hp-company-logo"
                                style={{ objectFit: 'cover' }}
                              />
                            ) : (
                              <div className="hp-company-logo" style={{ color }}>
                                {(row.companyName || 'A').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="hp-company-info">
                              <h5>{line1}{line2 ? <><br />{line2}</> : null}</h5>
                              <p>({row.companyCode || row.symbol})</p>
                            </div>
                          </div>
                        </td>
                        <td>{row.formattedSharesHeld}</td>
                        <td>{row.formattedAverageAcquisitionPrice}</td>
                        <td>{row.formattedCurrentPrice}</td>
                        <td>{row.formattedCurrentValue}</td>
                        <td style={{ color: pnlColor }}>{row.formattedUnrealizedPnl}</td>
                        <td style={{ color: pnlColor }}>{row.formattedUnrealizedPnlPercentage}</td>
                        <td>{row.formattedLockedShares}</td>
                        <td>{row.formattedAvailableShares}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>{row.formattedAllocationPercentage}</span>
                            <div style={{ width: '40px', height: '6px', background: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                              <div style={{ width: `${Math.min(100, Number(row.allocationPercentage || 0))}%`, height: '100%', background: color }}></div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              className="hp-btn-trade"
                              onClick={() => navigate(`/trade?symbol=${encodeURIComponent(row.symbol || '')}`)}
                            >
                              Trade
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {holdingsList.length === 0 && (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: '32px' }}>
                        {searchTerm
                          ? `No results found for "${searchTerm}"`
                          : 'No active holdings found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="hp-table-footer">
              <span>
                Showing {holdingsList.length > 0 ? (currentPage - 1) * 10 + 1 : 0} - {(currentPage - 1) * 10 + holdingsList.length} of {totalCount} holdings
              </span>
              <div className="hp-pagination">
                <div
                  className="hp-page-btn"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={{ cursor: currentPage > 1 ? 'pointer' : 'not-allowed', opacity: currentPage > 1 ? 1 : 0.5 }}
                >
                  <ChevronLeft size={14} />
                </div>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <div
                    key={p}
                    className={`hp-page-btn ${p === currentPage ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </div>
                ))}
                <div
                  className="hp-page-btn"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  style={{ cursor: currentPage < totalPages ? 'pointer' : 'not-allowed', opacity: currentPage < totalPages ? 1 : 0.5 }}
                >
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>
          </div>

          {/* Cards Row (Below Table) */}
          <div className="hp-cards-row">
            <div className="hp-card">
              <div className="hp-card-title" style={{ color: '#1E3A8A', fontSize: '15px' }}>
                <div style={{ background: '#1A56DB', color: 'white', borderRadius: '4px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PieChartIcon size={14} />
                </div>{' '}
                Portfolio Allocation
              </div>
              <div className="hp-allocation-body">
                <div className="hp-allocation-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocationChartData.length ? allocationChartData : [{ name: 'No Holdings', value: 100, color: '#E2E8F0' }]}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={1}
                        dataKey="value"
                        stroke="none"
                      >
                        {(allocationChartData.length ? allocationChartData : [{ name: 'No Holdings', value: 100, color: '#E2E8F0' }]).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length && allocationChartData.length) {
                            return (
                              <div style={{ background: 'white', padding: '8px', border: '1px solid #E2E8F0', borderRadius: '4px', fontSize: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                <div style={{ fontWeight: 600, color: payload[0].payload.color }}>{payload[0].payload.name}</div>
                                <div>{payload[0].value}%</div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A8A' }}>{totalValueKpi?.formattedAmount || '₹ 0'}</span>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>Total Value</span>
                  </div>
                </div>
                <div className="hp-allocation-legend">
                  {allocationChartData.length === 0 ? (
                    <span style={{ fontSize: '12px', color: '#64748B' }}>No allocation data yet</span>
                  ) : (
                    allocationChartData.map((item, index) => (
                      <div key={index} className="hp-allocation-legend-item">
                        <div className="hp-allocation-legend-left">
                          <div className="hp-allocation-legend-dot" style={{ background: item.color }}></div>
                          <span className="hp-allocation-legend-text">{item.name}</span>
                        </div>
                        <span className="hp-allocation-legend-val">{item.value}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="hp-card">
              <div className="hp-card-title" style={{ color: '#1E3A8A', fontSize: '15px' }}>
                <div style={{ background: '#1A56DB', color: 'white', borderRadius: '4px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star size={14} />
                </div>{' '}
                Quick Insights
              </div>

              {(data?.quickInsights || []).map((insight, idx) => {
                const iconMap: Record<string, { bg: string; color: string; el: React.ReactNode }> = {
                  'trending-up': { bg: '#D1FAE5', color: '#10B981', el: <TrendingUp size={16} strokeWidth={3} /> },
                  'trending-down': { bg: '#FEE2E2', color: '#EF4444', el: <TrendingDown size={16} strokeWidth={3} /> },
                  'pie-chart': { bg: '#F3E8FF', color: '#8B5CF6', el: <PieChartIcon size={16} strokeWidth={2.5} /> },
                  'lock': { bg: '#DBEAFE', color: '#1A56DB', el: <Lock size={16} strokeWidth={2.5} /> },
                  'dollar-sign': { bg: '#DBEAFE', color: '#1A56DB', el: <FileText size={16} strokeWidth={2.5} /> }
                };
                const styleInfo = iconMap[insight.icon || 'trending-up'] || iconMap['trending-up'];
                return (
                  <div key={idx} className="hp-insight-item" style={{ marginTop: idx === 0 ? '16px' : undefined }}>
                    <div className="hp-insight-icon" style={{ background: styleInfo.bg, color: styleInfo.color, width: '32px', height: '32px' }}>
                      {styleInfo.el}
                    </div>
                    <div className="hp-insight-info">
                      <span className="hp-insight-name">{insight.title}</span>
                      <span className="hp-insight-label">{insight.value}</span>
                    </div>
                    {insight.change && (
                      <div
                        className={`hp-insight-value ${insight.icon === 'trending-up' ? 'green' : insight.icon === 'trending-down' && insight.isPositive === false ? 'red' : ''}`}
                        style={insight.icon !== 'trending-up' && insight.icon !== 'trending-down' ? { color: '#1E3A8A', fontWeight: insight.icon === 'lock' ? 500 : undefined } : undefined}
                      >
                        {insight.change}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hp-bulb-card" style={{ background: '#EFF6FF', border: 'none', display: 'flex', gap: '12px', alignItems: 'flex-start', borderRadius: '8px', padding: '16px' }}>
            <Lightbulb size={20} color="#1A56DB" style={{ flexShrink: 0 }} />
            <div>
              <div className="hp-card-title" style={{ color: '#1E3A8A', marginBottom: '4px', fontSize: '12px' }}>Insights</div>
              <p style={{ color: '#1E3A8A', opacity: 0.8, margin: 0, fontSize: '11px', lineHeight: 1.5 }}>
                {data?.insightSummary || 'Portfolio holdings summary and analysis.'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Holdings;
