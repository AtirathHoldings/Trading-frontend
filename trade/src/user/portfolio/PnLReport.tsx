import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Briefcase, Download, ArrowUpRight, TrendingUp, TrendingDown, Clock,
  BarChart2, Activity, Star, Filter, FileText, FileSpreadsheet,
  PieChart as PieChartIcon, MoreVertical, ChevronRight, ChevronLeft, Lightbulb
} from 'lucide-react';
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import '../../style/portfoliestyle/PnLReport.css';
import logoFull from '../../assets/images/logo-full.png';
import { downloadPortfolioCsv, fetchPortfolioJson, formatPortfolioAxisInr } from './portfolioApi';
import { formatInrCurrency, resolveApiAssetUrl } from '../InternalMarket/marketApi';

interface SummaryKpiDto {
  id: string;
  title: string;
  amount?: number;
  formattedAmount?: string;
  changePercentage?: number;
  formattedChangePercentage?: string;
  isPositive?: boolean;
}

interface PnlTrendPointDto {
  month: string;
  realizedPnl: number;
  formattedRealizedPnl: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  totalPnl: number;
  formattedTotalPnl: string;
}

interface PnlSummaryDto {
  totalInvestment: number;
  formattedTotalInvestment: string;
  currentValue: number;
  formattedCurrentValue: string;
  totalPnl: number;
  formattedTotalPnl: string;
  totalReturn: number;
  formattedTotalReturn: string;
  realizedPnl: number;
  formattedRealizedPnl: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  realizedReturn: number;
  formattedRealizedReturn: string;
  unrealizedReturn: number;
  formattedUnrealizedReturn: string;
}

interface CompanyPnlRowDto {
  companyId?: number;
  companyName: string;
  symbol?: string;
  companyCode?: string;
  logoUrl?: string;
  investedAmount: number;
  formattedInvestedAmount: string;
  currentValue: number;
  formattedCurrentValue: string;
  realizedPnl: number;
  formattedRealizedPnl: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  totalPnl: number;
  formattedTotalPnl: string;
  returnPercentage: number;
  formattedReturnPercentage: string;
  isProfit: boolean;
}

interface PnlResponseDto {
  dateRange: string;
  summaryKpis: SummaryKpiDto[];
  pnlTrend: PnlTrendPointDto[];
  pnlSummary: PnlSummaryDto;
  activeTab: string;
  companyPnl: CompanyPnlRowDto[];
  keyInsights: string[];
  totalCompaniesCount: number;
}

const COLORS = ['#1e3a8a', '#f59e0b', '#ea580c', '#ef4444', '#1e293b', '#10b981'];

const TAB_PARAM_MAP: Record<string, string> = {
  company: 'Company-wise P&L',
  realized: 'Realized P&L',
  unrealized: 'Unrealized P&L',
  sector: 'Sector-wise',
  monthly: 'Monthly Summary',
};

const PnLReport = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'company' | 'realized' | 'unrealized' | 'sector' | 'monthly'>('company');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [appliedCompany, setAppliedCompany] = useState('ALL');
  const [appliedSector, setAppliedSector] = useState('ALL');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PnlResponseDto | null>(null);
  const [companyOptions, setCompanyOptions] = useState<string[]>([]);
  const [sectorOptions, setSectorOptions] = useState<string[]>([]);
  const [error, setError] = useState('');

  const loadPnl = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('tab', TAB_PARAM_MAP[activeTab] || 'Company-wise P&L');
      if (appliedCompany !== 'ALL') params.set('company', appliedCompany);
      if (appliedSector !== 'ALL') params.set('sector', appliedSector);

      const res = await fetchPortfolioJson<PnlResponseDto>(
        `/portfolio/pnl-report?${params.toString()}`,
        'Failed to load P&L report'
      );
      setData(res);

      if (activeTab === 'company' && appliedCompany === 'ALL' && appliedSector === 'ALL') {
        const names = Array.from(new Set(res.companyPnl.map((r) => r.companyName).filter(Boolean)));
        if (names.length) setCompanyOptions(names);
      }
      if (activeTab === 'sector' && appliedCompany === 'ALL' && appliedSector === 'ALL') {
        const sectors = Array.from(new Set(res.companyPnl.map((r) => r.companyName).filter(Boolean)));
        if (sectors.length) setSectorOptions(sectors);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load P&L report');
    }
  }, [activeTab, appliedCompany, appliedSector]);

  useEffect(() => {
    loadPnl();
  }, [loadPnl]);

  useEffect(() => {
    fetchPortfolioJson<PnlResponseDto>(
      '/portfolio/pnl-report?tab=Sector-wise',
      'Failed to load sector options'
    )
      .then((res) => {
        const sectors = Array.from(new Set((res.companyPnl || []).map((r) => r.companyName).filter(Boolean)));
        if (sectors.length) setSectorOptions(sectors);
      })
      .catch(() => {});
  }, []);

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);
  const invKpi = kpiById('total_investment');
  const curKpi = kpiById('current_value');
  const totalPnlKpi = kpiById('total_pnl');
  const realKpi = kpiById('realized_pnl');
  const unrealKpi = kpiById('unrealized_pnl');

  const trendData = (data?.pnlTrend || []).map((pt) => ({
    month: pt.month,
    realized: Number(pt.realizedPnl || 0),
    unrealized: Number(pt.unrealizedPnl || 0),
    total: Number(pt.totalPnl || 0),
  }));

  const summary = data?.pnlSummary;
  const pageSize = 10;
  const tableRows = activeTab === 'monthly' ? (data?.pnlTrend || []) : (data?.companyPnl || []);
  const totalRows = tableRows.length;
  const totalPages = Math.max(Math.ceil(totalRows / pageSize), 1);
  const safePage = Math.min(page, totalPages);
  const pagedRows = tableRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const exportCsv = () => {
    const params = new URLSearchParams();
    params.set('tab', TAB_PARAM_MAP[activeTab] || 'Company-wise P&L');
    if (appliedCompany !== 'ALL') params.set('company', appliedCompany);
    if (appliedSector !== 'ALL') params.set('sector', appliedSector);
    downloadPortfolioCsv(`/portfolio/download/pnl-report?${params.toString()}`, 'pnl_report.csv');
  };

  return (
    <div className="pnl-page-container">
      <Header />

      <main className="pnl-page-main">
        {/* Header Section */}
        <div className="pnl-header-wrapper">
          <div className="pnl-header-left">
            <div className="pnl-title">
              <h1>P&amp;L Report</h1>
              <p>Track your realized and unrealized gains and losses across all group companies.</p>
            </div>
          </div>
          <div className="pnl-header-right">
            <div className="pnl-date-picker">
              <Clock size={14} color="#64748B" />
              <span>{data?.dateRange || 'Last 6 Months'}</span>
            </div>
            <button className="pnl-btn-secondary" onClick={() => window.print()}>
              <Download size={14} /> Export PDF
            </button>
            <button className="pnl-btn-secondary" onClick={exportCsv}>
              <FileSpreadsheet size={14} /> Export Excel
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* KPIs */}
        <div className="pnl-kpi-grid">
          <div className="pnl-kpi-card">
            <div className="pnl-kpi-icon" style={{ background: '#FFEDD5', color: '#F97316' }}>₹</div>
            <div className="pnl-kpi-info">
              <span className="pnl-kpi-label">{invKpi?.title || 'Total Investment'}</span>
              <span className="pnl-kpi-value">{invKpi?.formattedAmount || '₹ 0'}</span>
            </div>
          </div>
          <div className="pnl-kpi-card">
            <div className="pnl-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><BarChart2 size={18} /></div>
            <div className="pnl-kpi-info">
              <span className="pnl-kpi-label">{curKpi?.title || 'Current Value'}</span>
              <span className="pnl-kpi-value">{curKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pnl-kpi-sub ${curKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={10} /> {curKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="pnl-kpi-card">
            <div className="pnl-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><TrendingUp size={18} /></div>
            <div className="pnl-kpi-info">
              <span className="pnl-kpi-label">{totalPnlKpi?.title || 'Total P&L'}</span>
              <span className="pnl-kpi-value">{totalPnlKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pnl-kpi-sub ${totalPnlKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={10} /> {totalPnlKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="pnl-kpi-card">
            <div className="pnl-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><Briefcase size={18} /></div>
            <div className="pnl-kpi-info">
              <span className="pnl-kpi-label">{realKpi?.title || 'Realized P&L'}</span>
              <span className="pnl-kpi-value">{realKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pnl-kpi-sub ${realKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={10} /> {realKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="pnl-kpi-card">
            <div className="pnl-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><Clock size={18} /></div>
            <div className="pnl-kpi-info">
              <span className="pnl-kpi-label">{unrealKpi?.title || 'Unrealized P&L'}</span>
              <span className="pnl-kpi-value">{unrealKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pnl-kpi-sub ${unrealKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                <TrendingUp size={10} /> {unrealKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
        </div>

        {/* Middle Row */}
        <div className="pnl-middle-row">
          {/* Chart */}
          <div className="pnl-card">
            <div className="pnl-card-title"><BarChart2 size={16} /> P&amp;L Trend</div>
            <div style={{ height: '240px', marginTop: '10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trendData} margin={{ top: 20, right: 20, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={formatPortfolioAxisInr} />
                  <Tooltip formatter={(value: any) => [formatPortfolioAxisInr(Number(value || 0)), '']} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#64748B' }} />
                  <Bar dataKey="realized" name="Realized P&L" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} barSize={30} />
                  <Bar dataKey="unrealized" name="Unrealized P&L" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} barSize={30} opacity={0.6} />
                  <Line type="monotone" dataKey="total" name="Total P&L" stroke="#1E3A8A" strokeWidth={3} dot={{ r: 4, fill: '#1E3A8A' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary */}
          <div className="pnl-card">
            <div className="pnl-card-title"><FileText size={16} /> P&amp;L Summary</div>
            <div className="pnl-summary-list">
              <div className="pnl-summary-item"><span className="pnl-summary-label">Total Investment</span><span className="pnl-summary-val">{summary?.formattedTotalInvestment || '₹ 0'}</span></div>
              <div className="pnl-summary-item"><span className="pnl-summary-label">Current Value</span><span className="pnl-summary-val">{summary?.formattedCurrentValue || '₹ 0'}</span></div>
              <div className="pnl-summary-item" style={{ color: Number(summary?.totalPnl || 0) >= 0 ? '#10B981' : '#EF4444' }}>
                <span className="pnl-summary-label">Total P&amp;L</span>
                <span className="pnl-summary-val" style={{ color: Number(summary?.totalPnl || 0) >= 0 ? '#10B981' : '#EF4444' }}>
                  {summary?.formattedTotalPnl || '₹ 0'}
                </span>
              </div>
              <div className="pnl-summary-item" style={{ color: Number(summary?.totalReturn || 0) >= 0 ? '#10B981' : '#EF4444' }}>
                <span className="pnl-summary-label">Total Return</span>
                <span className="pnl-summary-val" style={{ color: Number(summary?.totalReturn || 0) >= 0 ? '#10B981' : '#EF4444' }}>
                  {summary?.formattedTotalReturn || '0.00%'}
                </span>
              </div>
              <div className="pnl-summary-divider"></div>
              <div className="pnl-summary-item"><span className="pnl-summary-label">Realized P&amp;L</span><span className="pnl-summary-val" style={{ color: Number(summary?.realizedPnl || 0) >= 0 ? '#10B981' : '#EF4444' }}>{summary?.formattedRealizedPnl || '₹ 0'}</span></div>
              <div className="pnl-summary-item"><span className="pnl-summary-label">Unrealized P&amp;L</span><span className="pnl-summary-val" style={{ color: Number(summary?.unrealizedPnl || 0) >= 0 ? '#10B981' : '#EF4444' }}>{summary?.formattedUnrealizedPnl || '₹ 0'}</span></div>
              <div className="pnl-summary-item"><span className="pnl-summary-label">Realized Return</span><span className="pnl-summary-val" style={{ color: Number(summary?.realizedReturn || 0) >= 0 ? '#10B981' : '#EF4444' }}>{summary?.formattedRealizedReturn || '0.00%'}</span></div>
              <div className="pnl-summary-item"><span className="pnl-summary-label">Unrealized Return</span><span className="pnl-summary-val" style={{ color: Number(summary?.unrealizedReturn || 0) >= 0 ? '#10B981' : '#EF4444' }}>{summary?.formattedUnrealizedReturn || '0.00%'}</span></div>
            </div>
          </div>

          {/* Filters */}
          <div className="pnl-card">
            <div className="pnl-card-title"><Filter size={16} /> Quick Filters</div>
            <select
              className="pnl-filter-select"
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
            >
              <option value="ALL">All Companies</option>
              {companyOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              className="pnl-filter-select"
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
            >
              <option value="ALL">All Sectors</option>
              {sectorOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="pnl-filter-select" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={14} color="#1E3A8A" /> {data?.dateRange || 'Last 6 Months'}
            </div>
            <button
              className="pnl-filter-btn"
              onClick={() => {
                setAppliedCompany(selectedCompany);
                setAppliedSector(selectedSector);
                setPage(1);
              }}
            >
              <Filter size={14} /> Apply Filters
            </button>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="pnl-bottom-row">
          {/* Table */}
          <div className="pnl-card" style={{ padding: '24px' }}>
            <div className="pnl-tabs">
              <div className={`pnl-tab ${activeTab === 'company' ? 'active' : ''}`} onClick={() => { setActiveTab('company'); setPage(1); }}>Company-wise P&amp;L</div>
              <div className={`pnl-tab ${activeTab === 'realized' ? 'active' : ''}`} onClick={() => { setActiveTab('realized'); setPage(1); }}>Realized P&amp;L</div>
              <div className={`pnl-tab ${activeTab === 'unrealized' ? 'active' : ''}`} onClick={() => { setActiveTab('unrealized'); setPage(1); }}>Unrealized P&amp;L</div>
              <div className={`pnl-tab ${activeTab === 'sector' ? 'active' : ''}`} onClick={() => { setActiveTab('sector'); setPage(1); }}>Sector-wise</div>
              <div className={`pnl-tab ${activeTab === 'monthly' ? 'active' : ''}`} onClick={() => { setActiveTab('monthly'); setPage(1); }}>Monthly Summary</div>
            </div>

            {/* Table Content based on active tab */}
            <div className="pnl-table-wrapper">
              <table className="pnl-table">
                <thead>
                  {activeTab === 'sector' ? (
                    <tr>
                      <th>Sector</th>
                      <th>Invested Amount (₹)</th>
                      <th>Current Value (₹)</th>
                      <th>Realized P&amp;L (₹)</th>
                      <th>Unrealized P&amp;L (₹)</th>
                      <th>Total P&amp;L (₹)</th>
                      <th>Return (%)</th>
                    </tr>
                  ) : activeTab === 'monthly' ? (
                    <tr>
                      <th>Month</th>
                      <th>Invested Amount (₹)</th>
                      <th>Current Value (₹)</th>
                      <th>Realized P&amp;L (₹)</th>
                      <th>Unrealized P&amp;L (₹)</th>
                      <th>Total P&amp;L (₹)</th>
                      <th>Return (%)</th>
                    </tr>
                  ) : (
                    <tr>
                      <th>Company</th>
                      <th>Invested Amount (₹)</th>
                      <th>Current Value (₹)</th>
                      <th>Realized P&amp;L (₹)</th>
                      <th>Unrealized P&amp;L (₹)</th>
                      <th>Total P&amp;L (₹)</th>
                      <th>Return (%)</th>
                      <th>Action</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {activeTab === 'monthly' ? (
                    (pagedRows as PnlTrendPointDto[]).map((pt, idx) => {
                      const inv = Number(summary?.totalInvestment || 0);
                      const cur = inv + Number(pt.totalPnl || 0);
                      const ret = inv > 0 ? ((Number(pt.totalPnl || 0) / inv) * 100).toFixed(2) : '0.00';
                      const isPos = Number(pt.totalPnl || 0) >= 0;
                      return (
                        <tr key={pt.month || idx}>
                          <td style={{ fontWeight: 600 }}>{pt.month}</td>
                          <td>{formatInrCurrency(inv)}</td>
                          <td>{formatInrCurrency(cur)}</td>
                          <td className={Number(pt.realizedPnl || 0) >= 0 ? 'positive' : 'negative'}>{pt.formattedRealizedPnl}</td>
                          <td className={Number(pt.unrealizedPnl || 0) >= 0 ? 'positive' : 'negative'}>{pt.formattedUnrealizedPnl}</td>
                          <td className={isPos ? 'positive' : 'negative'}>{pt.formattedTotalPnl}</td>
                          <td className={isPos ? 'positive' : 'negative'}>{isPos ? '+' : ''}{ret}%</td>
                        </tr>
                      );
                    })
                  ) : activeTab === 'sector' ? (
                    (pagedRows as CompanyPnlRowDto[]).map((row, idx) => (
                      <tr key={row.companyName || idx}>
                        <td style={{ fontWeight: 600 }}>{row.companyName}</td>
                        <td>{row.formattedInvestedAmount}</td>
                        <td>{row.formattedCurrentValue}</td>
                        <td className={Number(row.realizedPnl || 0) >= 0 ? 'positive' : 'negative'}>{row.formattedRealizedPnl}</td>
                        <td className={Number(row.unrealizedPnl || 0) >= 0 ? 'positive' : 'negative'}>{row.formattedUnrealizedPnl}</td>
                        <td className={row.isProfit ? 'positive' : 'negative'}>{row.formattedTotalPnl}</td>
                        <td className={row.isProfit ? 'positive' : 'negative'}>{row.formattedReturnPercentage}</td>
                      </tr>
                    ))
                  ) : (
                    (pagedRows as CompanyPnlRowDto[]).map((row, idx) => {
                      const color = COLORS[idx % COLORS.length];
                      const logoSrc = row.logoUrl ? resolveApiAssetUrl(row.logoUrl) : '';
                      return (
                        <tr key={row.companyId || idx}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {logoSrc ? (
                                <img src={logoSrc} alt={row.companyName} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                                  {(row.companyName || 'A').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: 600, color: '#1E3A8A' }}>{row.companyName}</div>
                                <div style={{ fontSize: '10px', color: '#64748B' }}>({row.companyCode || row.symbol})</div>
                              </div>
                            </div>
                          </td>
                          <td>{row.formattedInvestedAmount}</td>
                          <td>{row.formattedCurrentValue}</td>
                          <td className={Number(row.realizedPnl || 0) < 0 ? 'negative' : 'positive'}>{row.formattedRealizedPnl}</td>
                          <td className={Number(row.unrealizedPnl || 0) < 0 ? 'negative' : 'positive'}>{row.formattedUnrealizedPnl}</td>
                          <td className={row.isProfit ? 'positive' : 'negative'}>{row.formattedTotalPnl}</td>
                          <td className={row.isProfit ? 'positive' : 'negative'}>{row.formattedReturnPercentage}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button className="pnl-action-btn" onClick={() => navigate('/portfolio/analytics')}>View</button>
                              <MoreVertical size={14} color="#64748B" style={{ cursor: 'pointer' }} />
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                  {pagedRows.length === 0 && (
                    <tr>
                      <td colSpan={activeTab === 'sector' || activeTab === 'monthly' ? 7 : 8} style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>
                        No P&amp;L records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '12px', color: '#64748B' }}>
              <span>
                Showing {pagedRows.length > 0 ? (safePage - 1) * pageSize + 1 : 0} - {(safePage - 1) * pageSize + pagedRows.length} of {totalRows} entries
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  style={{ padding: '6px 10px', border: '1px solid #E2E8F0', background: 'white', borderRadius: '4px', cursor: 'pointer' }}
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} />
                </button>
                <button style={{ padding: '6px 12px', border: 'none', background: '#1D4ED8', color: 'white', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {safePage}
                </button>
                <button
                  style={{ padding: '6px 10px', border: '1px solid #E2E8F0', background: 'white', borderRadius: '4px', cursor: 'pointer' }}
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="pnl-card" style={{ padding: '24px' }}>
            <div className="pnl-card-title"><Lightbulb size={16} /> Key Insights</div>
            {(data?.keyInsights || []).map((text, idx) => {
              const styles = [
                { bg: '#D1FAE5', color: '#10B981', icon: <ArrowUpRight size={14} /> },
                { bg: '#DBEAFE', color: '#1D4ED8', icon: <Activity size={14} /> },
                { bg: '#FEE2E2', color: '#EF4444', icon: <TrendingDown size={14} /> },
                { bg: '#FFEDD5', color: '#F97316', icon: <PieChartIcon size={14} /> },
                { bg: '#F3E8FF', color: '#8B5CF6', icon: <Star size={14} /> },
              ];
              const st = styles[idx % styles.length];
              return (
                <div key={idx} className="pnl-insight-item">
                  <div className="pnl-insight-icon" style={{ background: st.bg, color: st.color }}>{st.icon}</div>
                  <div>{text}</div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PnLReport;
