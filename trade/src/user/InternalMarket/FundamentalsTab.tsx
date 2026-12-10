import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Building2, TrendingUp, Coins, Users, PieChart as PieChartIcon, Target,
  Star, ShieldCheck, TrendingUp as TrendingUpIcon, Building, Leaf,
  AlertCircle
} from 'lucide-react';
import '../../style/internalmarketstyle/FundamentalsTab.css';
import {
  formatIndianNumber,
  formatInrCurrency,
  marketFetch,
  unwrapApiData,
} from './marketApi';

export interface QuarterlyFinancial {
  financialId?: number;
  financialYear?: string;
  periodLabel: string;
  periodEndDate?: string | null;
  revenue: number;
  ebitda?: number;
  ebitdaMargin?: number;
  netProfit: number;
  netProfitMargin?: number | null;
}

export interface AnnualFinancial {
  financialId?: number;
  financialYear: string;
  revenue: number;
  ebitda?: number;
  ebitdaMargin?: number;
  netProfit: number;
  netProfitMargin?: number;
  totalAssets?: number;
  totalEquity?: number;
  debtToEquity?: number;
  currentRatio?: number;
  roe?: number;
  roce?: number;
  eps?: number;
  peRatio?: number;
  bookValue?: number;
  priceToBook?: number;
  dividendYield?: number;
}

export interface FinancialRatios {
  ratioId?: number;
  eps?: number;
  peRatio?: number;
  bookValue?: number;
  priceToBook?: number;
  pbRatio?: number;
  debtToEquity?: number;
  currentRatio?: number;
  roe?: number;
  roce?: number;
  dividendYield?: number;
  netProfitMargin?: number;
  ebitdaMargin?: number;
  totalAssets?: number;
  totalEquity?: number;
}

export interface ShareholdingItem {
  shareholdingId?: number;
  holderCategory: string;
  sharesHeld: number;
  percentage: number;
  asOfDate?: string;
}

export interface KeyHighlight {
  highlightId?: number;
  highlightText: string;
  displayOrder?: number;
}

export interface FundamentalsCompanyData {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  description?: string;
  currentPrice: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  issuedShares?: number;
  availableShares?: number;
  turnoverValue?: number;
  volume24h?: number;
  latestRatios?: FinancialRatios;
  annualFinancials?: AnnualFinancial[];
  quarterlyFinancials?: QuarterlyFinancial[];
  shareholding?: ShareholdingItem[];
  highlights?: KeyHighlight[];
}

export interface FundamentalsTabProps {
  companyId?: number;
  symbol?: string;
  companyOverview?: FundamentalsCompanyData;
}

const HOLDER_CATEGORY_LABELS: Record<string, string> = {
  PROMOTERS: 'Promoters',
  GROUP_COMPANIES: 'Group Companies',
  EMPLOYEES: 'Employees (ESOP)',
  PUBLIC: 'Public / Retail',
  INSTITUTIONAL: 'Institutional',
  OTHERS: 'Others'
};

const HOLDER_CATEGORY_COLORS: Record<string, string> = {
  PROMOTERS: '#1A56DB',
  GROUP_COMPANIES: '#3B82F6',
  EMPLOYEES: '#10B981',
  PUBLIC: '#94A3B8',
  INSTITUTIONAL: '#F59E0B',
  OTHERS: '#64748B'
};

const formatCurrency = formatInrCurrency;
const formatNumber = formatIndianNumber;

const HIGHLIGHT_ICONS = [Leaf, TrendingUpIcon, Coins, Building, ShieldCheck, Star];

const FundamentalsTab: React.FC<FundamentalsTabProps> = ({ companyId, companyOverview }) => {
  const location = useLocation();

  const targetCompanyId = companyId || Number(location.state?.companyId) || 0;

  // API State
  const [company, setCompany] = useState<FundamentalsCompanyData | null>(companyOverview || null);
  const [ratios, setRatios] = useState<FinancialRatios | null>(companyOverview?.latestRatios || null);
  const [annualFinancials, setAnnualFinancials] = useState<AnnualFinancial[]>(companyOverview?.annualFinancials || []);
  const [quarterlyFinancials, setQuarterlyFinancials] = useState<QuarterlyFinancial[]>(companyOverview?.quarterlyFinancials || []);
  const [error, setError] = useState<string | null>(null);

  // Financials View Toggle: Annual vs Quarterly
  const [finView, setFinView] = useState<'Annual' | 'Quarterly'>('Annual');

  // Direct Page API Fetch
  const fetchFundamentalsData = useCallback(async () => {
    setError(null);

    try {
      const [overviewRes, ratiosRes, annualRes, quarterlyRes] = await Promise.allSettled([
        marketFetch(`/market/companies/${targetCompanyId}`).then(r => r.ok ? r.json() : null),
        marketFetch(`/market/companies/${targetCompanyId}/ratios`).then(r => r.ok ? r.json() : null),
        marketFetch(`/market/companies/${targetCompanyId}/financials/annual`).then(r => r.ok ? r.json() : null),
        marketFetch(`/market/companies/${targetCompanyId}/financials/quarterly`).then(r => r.ok ? r.json() : null)
      ]);

      let compData: FundamentalsCompanyData | null = null;
      if (overviewRes.status === 'fulfilled' && overviewRes.value) {
        compData = unwrapApiData<FundamentalsCompanyData | null>(overviewRes.value, null);
        setCompany(compData);
      }

      // Ratios endpoint returns List<FinancialRatio> — pick latest item cleanly
      if (ratiosRes.status === 'fulfilled' && ratiosRes.value) {
        const rawRatio = unwrapApiData<any>(ratiosRes.value, null);
        const latestRatioObj = Array.isArray(rawRatio) ? rawRatio[0] : rawRatio;
        if (latestRatioObj) {
          setRatios(latestRatioObj);
        } else if (compData?.latestRatios) {
          setRatios(compData.latestRatios);
        }
      } else if (compData?.latestRatios) {
        setRatios(compData.latestRatios);
      }

      // Annual Financials (chronological ascending)
      const sortAnnualAsc = (arr: AnnualFinancial[]) =>
        [...arr].sort((a, b) => (a.financialYear || '').localeCompare(b.financialYear || ''));

      if (annualRes.status === 'fulfilled' && annualRes.value) {
        const list = unwrapApiData<AnnualFinancial[]>(annualRes.value, []);
        if (list.length > 0) setAnnualFinancials(sortAnnualAsc(list));
        else if (compData?.annualFinancials && compData.annualFinancials.length > 0) {
          setAnnualFinancials(sortAnnualAsc(compData.annualFinancials));
        }
      } else if (compData?.annualFinancials && compData.annualFinancials.length > 0) {
        setAnnualFinancials(sortAnnualAsc(compData.annualFinancials));
      }

      // Quarterly Financials (chronological ascending)
      const sortQuarterlyAsc = (arr: QuarterlyFinancial[]) =>
        [...arr].sort((a, b) => (a.periodLabel || '').localeCompare(b.periodLabel || ''));

      if (quarterlyRes.status === 'fulfilled' && quarterlyRes.value) {
        const list = unwrapApiData<QuarterlyFinancial[]>(quarterlyRes.value, []);
        if (list.length > 0) setQuarterlyFinancials(sortQuarterlyAsc(list));
        else if (compData?.quarterlyFinancials && compData.quarterlyFinancials.length > 0) {
          setQuarterlyFinancials(sortQuarterlyAsc(compData.quarterlyFinancials));
        }
      } else if (compData?.quarterlyFinancials && compData.quarterlyFinancials.length > 0) {
        setQuarterlyFinancials(sortQuarterlyAsc(compData.quarterlyFinancials));
      }

    } catch (err: any) {
      console.error('Failed to load fundamentals:', err);
      if (!companyOverview) {
        setError(err?.message || 'Failed to retrieve fundamentals data from server.');
      }
    }
  }, [targetCompanyId, companyOverview]);

  useEffect(() => {
    fetchFundamentalsData();
  }, [fetchFundamentalsData]);

  // Sync if companyOverview changes
  useEffect(() => {
    if (companyOverview) {
      setCompany(companyOverview);
      if (companyOverview.latestRatios) setRatios(companyOverview.latestRatios);
      if (companyOverview.annualFinancials && companyOverview.annualFinancials.length > 0) {
        setAnnualFinancials([...companyOverview.annualFinancials].sort((a, b) => (a.financialYear || '').localeCompare(b.financialYear || '')));
      }
      if (companyOverview.quarterlyFinancials && companyOverview.quarterlyFinancials.length > 0) {
        setQuarterlyFinancials([...companyOverview.quarterlyFinancials].sort((a, b) => (a.periodLabel || '').localeCompare(b.periodLabel || '')));
      }
    }
  }, [companyOverview]);

  // Shareholding Data
  const shareholdingRaw = company?.shareholding || [];
  const totalSharesCount = shareholdingRaw.reduce((acc, curr) => acc + (Number(curr.sharesHeld) || 0), 0) || company?.issuedShares || 0;

  const shareholdingData = useMemo(() => {
    if (shareholdingRaw.length === 0) {
      return [];
    }
    return shareholdingRaw.map(item => ({
      name: HOLDER_CATEGORY_LABELS[item.holderCategory] || item.holderCategory,
      value: Number(item.percentage) || 0,
      sharesHeld: Number(item.sharesHeld) || 0,
      color: HOLDER_CATEGORY_COLORS[item.holderCategory] || '#3B82F6'
    }));
  }, [shareholdingRaw]);

  // Highlights Data
  const highlightsList = company?.highlights || [];

  // Financial Performance Chart Data (Pure Backend Data)
  const chartData = useMemo(() => {
    if (annualFinancials.length > 0) {
      return annualFinancials.map(a => ({
        name: a.financialYear || 'FY',
        revenue: Number(a.revenue) || 0,
        ebitda: Number(a.ebitda) || 0,
        netProfit: Number(a.netProfit) || 0
      }));
    }

    if (quarterlyFinancials.length > 0) {
      return quarterlyFinancials.map(q => ({
        name: q.periodLabel || q.financialYear || 'Q',
        revenue: Number(q.revenue) || 0,
        ebitda: Number(q.ebitda) || 0,
        netProfit: Number(q.netProfit) || 0
      }));
    }

    return [];
  }, [annualFinancials, quarterlyFinancials]);

  // Financial Table Data (Annual or Quarterly)
  const activeFinancialsList = finView === 'Annual' ? annualFinancials : quarterlyFinancials;

  // Key Ratios calculations
  const curPrice = company?.currentPrice || 0;
  const issuedShares = company?.issuedShares ?? 0;

  // Latest year or quarter metrics
  const latestAnnual = annualFinancials.length > 0 ? annualFinancials[annualFinancials.length - 1] : null;
  const prevAnnual = annualFinancials.length > 1 ? annualFinancials[annualFinancials.length - 2] : null;

  const latestRevenue = latestAnnual ? latestAnnual.revenue : (quarterlyFinancials.reduce((acc, q) => acc + (q.revenue || 0), 0) || 0);
  const latestProfit = latestAnnual ? latestAnnual.netProfit : (quarterlyFinancials.reduce((acc, q) => acc + (q.netProfit || 0), 0) || 0);

  const revYoY = (latestAnnual && prevAnnual && prevAnnual.revenue > 0)
    ? Number((((latestAnnual.revenue - prevAnnual.revenue) / prevAnnual.revenue) * 100).toFixed(1))
    : null;

  const profitYoY = (latestAnnual && prevAnnual && prevAnnual.netProfit > 0)
    ? Number((((latestAnnual.netProfit - prevAnnual.netProfit) / prevAnnual.netProfit) * 100).toFixed(1))
    : null;

  // EPS & PE & Ratios strictly from backend Ratios + Latest Annual Financials
  const epsVal = ratios?.eps ?? latestAnnual?.eps ?? null;
  const peVal = ratios?.peRatio ?? latestAnnual?.peRatio ?? null;
  const bookVal = ratios?.bookValue ?? latestAnnual?.bookValue ?? null;
  const pbVal = ratios?.priceToBook ?? ratios?.pbRatio ?? latestAnnual?.priceToBook ?? null;

  const debtEquityVal = ratios?.debtToEquity ?? latestAnnual?.debtToEquity ?? null;
  const currentRatioVal = ratios?.currentRatio ?? latestAnnual?.currentRatio ?? null;
  const roeVal = ratios?.roe ?? latestAnnual?.roe ?? null;
  const roceVal = ratios?.roce ?? latestAnnual?.roce ?? null;
  const dividendYieldVal = ratios?.dividendYield ?? latestAnnual?.dividendYield ?? null;
  const netMarginVal = ratios?.netProfitMargin ?? latestAnnual?.netProfitMargin
    ?? (latestRevenue > 0 ? Number(((latestProfit / latestRevenue) * 100).toFixed(1)) : null);
  const ebitdaMarginVal = ratios?.ebitdaMargin ?? latestAnnual?.ebitdaMargin ?? null;

  // Total Equity & Assets
  const totalEquityVal = ratios?.totalEquity ?? latestAnnual?.totalEquity ?? null;
  const totalAssetsVal = ratios?.totalAssets ?? latestAnnual?.totalAssets ?? null;

  // Keep curPrice / issuedShares reference cleanly scoped if ratios missing
  void curPrice;
  void issuedShares;

  if (error && !company) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '14px', textAlign: 'center' }}>
        <AlertCircle size={44} color="#EF4444" />
        <h3 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Fundamentals</h3>
        <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>{error}</p>
        <button 
          type="button" 
          className="ft-toggle-btn active" 
          onClick={fetchFundamentalsData}
          style={{ width: 'auto', padding: '10px 24px', marginTop: '12px' }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="ft-container">
      {/* Top Metrics Grid (6 Columns) */}
      <div className="ft-metrics-grid">
        {/* Metric 1: Revenue */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-blue"><Building2 size={20} /></div>
            <span className="ft-metric-title">Revenue {latestAnnual ? `(${latestAnnual.financialYear})` : ''}</span>
          </div>
          <div>
            <span className="ft-metric-val">{latestRevenue > 0 ? `₹ ${latestRevenue} Cr` : '—'}</span>
            {revYoY !== null && (
              <div className={`ft-metric-sub ${revYoY >= 0 ? '' : 'text-red'}`}>
                {revYoY >= 0 ? '↑ +' : '↓ '}{Math.abs(revYoY)}% YoY
              </div>
            )}
          </div>
        </div>
        
        {/* Metric 2: Net Profit */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-lightgreen"><TrendingUp size={20} /></div>
            <span className="ft-metric-title">Net Profit {latestAnnual ? `(${latestAnnual.financialYear})` : ''}</span>
          </div>
          <div>
            <span className="ft-metric-val">{latestProfit > 0 ? `₹ ${latestProfit} Cr` : '—'}</span>
            {profitYoY !== null && (
              <div className={`ft-metric-sub ${profitYoY >= 0 ? '' : 'text-red'}`}>
                {profitYoY >= 0 ? '↑ +' : '↓ '}{Math.abs(profitYoY)}% YoY
              </div>
            )}
          </div>
        </div>

        {/* Metric 3: Total Assets */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-yellow"><Coins size={20} /></div>
            <span className="ft-metric-title">Total Assets</span>
          </div>
          <div>
            <span className="ft-metric-val">{totalAssetsVal !== null ? formatCurrency(totalAssetsVal) : '—'}</span>
          </div>
        </div>

        {/* Metric 4: Total Equity */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-teal"><Users size={20} /></div>
            <span className="ft-metric-title">Total Equity</span>
          </div>
          <div>
            <span className="ft-metric-val">{totalEquityVal !== null ? formatCurrency(totalEquityVal) : '—'}</span>
          </div>
        </div>

        {/* Metric 5: Debt to Equity */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-blue"><PieChartIcon size={20} /></div>
            <span className="ft-metric-title">Debt to Equity</span>
          </div>
          <div>
            <span className="ft-metric-val">{debtEquityVal !== null ? debtEquityVal.toFixed(2) : '—'}</span>
          </div>
        </div>

        {/* Metric 6: ROE */}
        <div className="ft-metric-card">
          <div className="ft-metric-header">
            <div className="ft-metric-icon ft-icon-lightgreen"><Target size={20} /></div>
            <span className="ft-metric-title">ROE</span>
          </div>
          <div>
            <span className="ft-metric-val">{roeVal !== null ? `${roeVal.toFixed(1)}%` : '—'}</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid (3 Columns) */}
      <div className="ft-masonry-grid">
        {/* Column 1: Financial Performance Chart & Financials Table */}
        <div className="ft-col">
          {/* Chart */}
          <div className="ft-card">
            <div className="ft-card-header">
              <h3 className="ft-card-title">Financial Performance&nbsp;(₹&nbsp;Cr)</h3>
              <div className="ft-chart-legend">
                <div className="ft-cl-item"><div className="ft-cl-dot" style={{ background: '#1A56DB' }}></div>Revenue</div>
                <div className="ft-cl-item"><div className="ft-cl-dot" style={{ background: '#10B981' }}></div>EBITDA</div>
                <div className="ft-cl-item"><div className="ft-cl-dot" style={{ background: '#F97316' }}></div>Net Profit</div>
              </div>
            </div>
            <div style={{ height: '250px', width: '100%', marginTop: '10px' }}>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                    <RechartsTooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="revenue" fill="#1A56DB" radius={[2, 2, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="ebitda" fill="#10B981" radius={[2, 2, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="netProfit" fill="#F97316" radius={[2, 2, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px' }}>
                  No financial performance records found in database.
                </div>
              )}
            </div>
          </div>

          {/* Financials Table */}
          <div className="ft-card" style={{ flex: 1, marginTop: '24px' }}>
            <div className="ft-card-header">
              <h3 className="ft-card-title">Financials&nbsp;(₹&nbsp;Cr)</h3>
              <div className="ft-toggle-group">
                <button 
                  type="button"
                  className={`ft-toggle-btn ${finView === 'Annual' ? 'active' : ''}`}
                  onClick={() => setFinView('Annual')}
                >
                  Annual
                </button>
                <button 
                  type="button"
                  className={`ft-toggle-btn ${finView === 'Quarterly' ? 'active' : ''}`}
                  onClick={() => setFinView('Quarterly')}
                >
                  Quarterly
                </button>
              </div>
            </div>
            
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              {activeFinancialsList.length > 0 ? (
                <table className="ft-fin-table">
                  <thead>
                    <tr>
                      <th>Particulars</th>
                      {activeFinancialsList.map((item, idx) => (
                        <th key={idx}>
                          {'periodLabel' in item ? (item as QuarterlyFinancial).periodLabel : (item as AnnualFinancial).financialYear}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Revenue */}
                    <tr>
                      <td>Revenue</td>
                      {activeFinancialsList.map((item, idx) => (
                        <td key={idx}>{item.revenue ? item.revenue.toFixed(2) : '0.00'}</td>
                      ))}
                    </tr>
                    {/* EBITDA */}
                    <tr>
                      <td>EBITDA</td>
                      {activeFinancialsList.map((item, idx) => (
                        <td key={idx}>{item.ebitda != null ? Number(item.ebitda).toFixed(2) : '—'}</td>
                      ))}
                    </tr>
                    {/* EBITDA Margin */}
                    <tr>
                      <td>EBITDA Margin</td>
                      {activeFinancialsList.map((item, idx) => {
                        const margin = item.ebitdaMargin ?? (
                          item.ebitda != null && item.revenue > 0
                            ? Number(((item.ebitda / item.revenue) * 100).toFixed(1))
                            : null
                        );
                        return <td key={idx}>{margin != null ? `${Number(margin).toFixed(1)}%` : '—'}</td>;
                      })}
                    </tr>
                    {/* Net Profit */}
                    <tr>
                      <td>Net Profit</td>
                      {activeFinancialsList.map((item, idx) => (
                        <td key={idx}>{item.netProfit ? item.netProfit.toFixed(2) : '0.00'}</td>
                      ))}
                    </tr>
                    {/* Net Profit Margin */}
                    <tr>
                      <td>Net Profit Margin</td>
                      {activeFinancialsList.map((item, idx) => {
                        const margin = item.netProfitMargin ?? (item.revenue > 0 ? Number(((item.netProfit / item.revenue) * 100).toFixed(1)) : 0);
                        return <td key={idx}>{margin ? `${margin.toFixed(1)}%` : '—'}</td>;
                      })}
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', color: '#94A3B8', padding: '36px 0', fontSize: '13px' }}>
                  No {finView.toLowerCase()} financial filings registered for this company.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Column 2: Key Financial Ratios */}
        <div className="ft-col">
          <div className="ft-card">
            <h3 className="ft-card-title" style={{ marginBottom: '20px' }}>
              Key Financial Ratios {latestAnnual ? `(${latestAnnual.financialYear})` : ''}
            </h3>
            <div className="ft-ratio-list">
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">EPS (₹)</span>
                <span className="ft-ratio-val">{epsVal !== null ? epsVal.toFixed(2) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">PE Ratio</span>
                <span className="ft-ratio-val">{peVal !== null ? peVal.toFixed(1) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Book Value (₹)</span>
                <span className="ft-ratio-val">{bookVal !== null ? bookVal.toFixed(2) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Price to Book (P/B)</span>
                <span className="ft-ratio-val">{pbVal !== null ? pbVal.toFixed(2) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Debt to Equity</span>
                <span className="ft-ratio-val">{debtEquityVal !== null ? debtEquityVal.toFixed(2) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Current Ratio</span>
                <span className="ft-ratio-val">{currentRatioVal !== null ? currentRatioVal.toFixed(2) : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">ROE</span>
                <span className="ft-ratio-val">{roeVal !== null ? `${roeVal.toFixed(1)}%` : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">ROCE</span>
                <span className="ft-ratio-val">{roceVal !== null ? `${roceVal.toFixed(1)}%` : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Dividend Yield</span>
                <span className="ft-ratio-val">{dividendYieldVal !== null ? `${dividendYieldVal.toFixed(2)}%` : '—'}</span>
              </div>
              <div className="ft-ratio-item">
                <span className="ft-ratio-label">Net Profit Margin</span>
                <span className="ft-ratio-val">{netMarginVal !== null ? `${netMarginVal.toFixed(1)}%` : '—'}</span>
              </div>
              <div className="ft-ratio-item" style={{ borderBottom: 'none' }}>
                <span className="ft-ratio-label">EBITDA Margin</span>
                <span className="ft-ratio-val">{ebitdaMarginVal !== null ? `${ebitdaMarginVal.toFixed(1)}%` : '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Shareholding Pattern & Highlights */}
        <div className="ft-col">
          {/* Shareholding Pattern Donut Chart */}
          <div className="ft-card">
            <h3 className="ft-card-title" style={{ marginBottom: '20px' }}>Shareholding Pattern</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '16px', height: '100%', paddingBottom: '20px' }}>
              <div style={{ width: '130px', height: '130px', position: 'relative', flexShrink: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={shareholdingData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={60}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      stroke="none"
                    >
                      {shareholdingData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#0A1147' }}>{formatNumber(totalSharesCount)}</span>
                  <span style={{ fontSize: '10px', color: '#64748B' }}>Total Shares</span>
                </div>
              </div>
              
              <div className="ft-donut-legend" style={{ flex: 1, minWidth: '130px' }}>
                {shareholdingData.map((item, i) => (
                  <div className="ft-dl-item" key={i} style={{ width: '100%' }}>
                    <div className="ft-dl-dot" style={{ backgroundColor: item.color, flexShrink: 0 }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flex: 1, gap: '4px', minWidth: 0 }}>
                      <span className="ft-dl-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
                      <span className="ft-dl-val" style={{ flexShrink: 0 }}>{item.value.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Business Highlights */}
          <div className="ft-card" style={{ marginTop: '24px' }}>
            <h3 className="ft-card-title" style={{ marginBottom: '24px' }}>Business Highlights</h3>
            <div className="ft-highlight-list">
              {highlightsList.length > 0 ? (
                highlightsList.map((hl, idx) => {
                  const IconComp = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
                  return (
                    <div key={hl.highlightId || idx} className="ft-highlight-item">
                      <IconComp size={16} className="ft-highlight-icon" style={{ flexShrink: 0, marginTop: '2px', color: '#1A56DB' }} />
                      <span className="ft-highlight-text" style={{ fontSize: '13px', color: '#334155', lineHeight: '1.5' }}>
                        {hl.highlightText}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '13px', padding: '16px 0' }}>
                  No business highlights registered in database for this company.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundamentalsTab;