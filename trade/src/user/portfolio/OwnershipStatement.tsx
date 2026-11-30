import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Download, Clock, BarChart2, Layers, Mail,
  FileText, Activity, History, ChevronDown, PieChart as PieChartIcon, ArrowUpRight, ArrowRight
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line
} from 'recharts';
import '../../style/portfoliestyle/OwnershipStatement.css';
import logoFull from '../../assets/images/logo-full.png';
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

interface CompanyOwnershipRowDto {
  companyId?: number;
  companyName: string;
  companyCode?: string;
  symbol?: string;
  logoUrl?: string;
  totalSharesOwned: number;
  formattedTotalSharesOwned: string;
  ownershipPercentage: number;
  formattedOwnershipPercentage: string;
  averagePrice: number;
  formattedAveragePrice: string;
  totalInvestment: number;
  formattedTotalInvestment: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  currentValue: number;
  formattedCurrentValue: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  unrealizedPnlPercentage: number;
  formattedUnrealizedPnlPercentage: string;
  isProfit: boolean;
}

interface StatementSummaryDto {
  memberName: string;
  memberId: string;
  statementDate: string;
  totalCompanies: number;
  totalSharesOwned: number;
  formattedTotalSharesOwned: string;
  totalInvestment: number;
  formattedTotalInvestment: string;
  currentMarketValue: number;
  formattedCurrentMarketValue: string;
  totalOwnership: number;
  formattedTotalOwnership: string;
  averagePrice: number;
  formattedAveragePrice: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  unrealizedPnlPercentage: number;
  formattedUnrealizedPnlPercentage: string;
}

interface AllocationSliceDto {
  companyName: string;
  percentage: number;
  color?: string;
}

interface TrendPointDto {
  period: string;
  value: number;
  formattedValue: string;
}

interface AnalyticsPerformanceRowDto {
  companyName: string;
  investedAmount: number;
  currentValue: number;
}

interface OwnershipResponseDto {
  asOfDate: string;
  summaryKpis: SummaryKpiDto[];
  activeTab: string;
  companies: CompanyOwnershipRowDto[];
  statementSummary: StatementSummaryDto;
  ownershipDistribution: AllocationSliceDto[];
  ownershipTrend: TrendPointDto[];
  investmentVsCurrentValue: AnalyticsPerformanceRowDto[];
}

const COLORS = ['#3B82F6', '#F472B6', '#FBBF24', '#F97316', '#EF4444', '#0EA5E9'];

const TAB_PARAM: Record<string, string> = {
  company: 'Company-wise',
  sector: 'Sector-wise',
  class: 'Share Class-wise',
};

const OwnershipStatement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'company' | 'sector' | 'class'>('company');
  const [data, setData] = useState<OwnershipResponseDto | null>(null);
  const [error, setError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    if (showExportMenu) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showExportMenu]);

  const loadStatement = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('tab', TAB_PARAM[activeTab] || 'Company-wise');
      const res = await fetchPortfolioJson<OwnershipResponseDto>(
        `/portfolio/ownership-statement?${params.toString()}`,
        'Failed to load ownership statement'
      );
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load ownership statement');
    }
  }, [activeTab]);

  useEffect(() => {
    loadStatement();
  }, [loadStatement]);

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);
  const totalCompKpi = kpiById('total_companies');
  const totalSharesKpi = kpiById('total_shares_owned');
  const totalInvKpi = kpiById('total_investment');
  const curValKpi = kpiById('current_market_value');
  const totalOwnKpi = kpiById('total_ownership');

  const summary = data?.statementSummary;
  const rows = data?.companies || [];
  const distributionData = (data?.ownershipDistribution || []).map((s, idx) => ({
    name: s.companyName,
    value: Number(s.percentage || 0),
    color: s.color || COLORS[idx % COLORS.length],
  }));
  const compareData = (data?.investmentVsCurrentValue || []).map((row) => ({
    name: row.companyName,
    invested: Number(row.investedAmount || 0),
    current: Number(row.currentValue || 0),
  }));
  const trendData = (data?.ownershipTrend || []).map((pt) => ({
    month: pt.period,
    value: Number(pt.value || 0),
  }));

  return (
    <div className="os-page-container">
      <Header />

      <main className="os-page-main">
        {/* Header Section */}
        <div className="os-header-wrapper">
          <div className="os-header-left">
            <div className="os-title">
              <h1>Ownership Statement</h1>
              <p>Your official shareholding statement across group companies.</p>
            </div>
          </div>
          <div className="os-header-right">
            <div className="os-date">
              <Clock size={14} color="#64748B" />
              <span>As on {data?.asOfDate || '...'}</span>
            </div>
            <button
              className="os-btn-primary"
              onClick={() => downloadPortfolioCsv('/portfolio/download/ownership-statement', 'ownership_statement.csv')}
            >
              Download Statement <ChevronDown size={14} />
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {actionNotice && (
          <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E3A8A', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {actionNotice}
          </div>
        )}

        {/* KPIs */}
        <div className="os-kpi-grid">
          <div className="os-kpi-card">
            <div className="os-kpi-icon" style={{ background: '#E0F2FE', color: '#0EA5E9' }}><Layers size={18} /></div>
            <div className="os-kpi-info">
              <span className="os-kpi-label">{totalCompKpi?.title || 'Total Companies'}</span>
              <span className="os-kpi-value">{totalCompKpi?.formattedCount || '0'}</span>
              <span className="os-kpi-sub">{totalCompKpi?.comparisonLabel || 'Group Companies'}</span>
            </div>
          </div>
          <div className="os-kpi-card">
            <div className="os-kpi-icon" style={{ background: '#F3E8FF', color: '#A855F7' }}><PieChartIcon size={18} /></div>
            <div className="os-kpi-info">
              <span className="os-kpi-label">{totalSharesKpi?.title || 'Total Shares Owned'}</span>
              <span className="os-kpi-value">{totalSharesKpi?.formattedCount || '0'}</span>
              <span className="os-kpi-sub">{totalSharesKpi?.comparisonLabel || 'Shares'}</span>
            </div>
          </div>
          <div className="os-kpi-card">
            <div className="os-kpi-icon" style={{ background: '#FFEDD5', color: '#F97316' }}>₹</div>
            <div className="os-kpi-info">
              <span className="os-kpi-label">{totalInvKpi?.title || 'Total Investment'}</span>
              <span className="os-kpi-value">{totalInvKpi?.formattedAmount || '₹ 0'}</span>
            </div>
          </div>
          <div className="os-kpi-card">
            <div className="os-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><BarChart2 size={18} /></div>
            <div className="os-kpi-info">
              <span className="os-kpi-label">{curValKpi?.title || 'Current Market Value'}</span>
              <span className="os-kpi-value">{curValKpi?.formattedAmount || '₹ 0'}</span>
              <span className="os-kpi-sub" style={{ color: curValKpi?.isPositive === false ? '#EF4444' : '#10B981' }}>
                <ArrowUpRight size={10} /> {curValKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="os-kpi-card">
            <div className="os-kpi-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>%</div>
            <div className="os-kpi-info">
              <span className="os-kpi-label">{totalOwnKpi?.title || 'Total Ownership'}</span>
              <span className="os-kpi-value">{totalOwnKpi?.formattedCount || '0.00%'}</span>
              <span className="os-kpi-sub">{totalOwnKpi?.comparisonLabel || 'Across Group'}</span>
            </div>
          </div>
        </div>

        {/* Middle Row - Full Width Table */}
        <div className="os-middle-row">
          {/* Table Area */}
          <div className="os-card" style={{ padding: '0 20px 20px 20px' }}>
            <div className="os-tabs-header">
              <div className="os-tabs">
                <div className={`os-tab ${activeTab === 'company' ? 'active' : ''}`} onClick={() => setActiveTab('company')}>Company-wise</div>
                <div className={`os-tab ${activeTab === 'sector' ? 'active' : ''}`} onClick={() => setActiveTab('sector')}>Sector-wise</div>
                <div className={`os-tab ${activeTab === 'class' ? 'active' : ''}`} onClick={() => setActiveTab('class')}>Share Class-wise</div>
              </div>

              {/* Export Dropdown (PDF, CSV) */}
              <div className="os-export-container" ref={exportRef}>
                <button
                  type="button"
                  className="os-btn-export"
                  onClick={() => setShowExportMenu((prev) => !prev)}
                >
                  <Download size={13} /> Export <ChevronDown size={13} />
                </button>

                {showExportMenu && (
                  <div className="os-export-menu">
                    <button
                      type="button"
                      className="os-export-item"
                      onClick={() => {
                        setShowExportMenu(false);
                        window.print();
                      }}
                    >
                      <FileText size={14} color="#EF4444" /> Download PDF
                    </button>
                    <button
                      type="button"
                      className="os-export-item"
                      onClick={() => {
                        setShowExportMenu(false);
                        downloadPortfolioCsv('/portfolio/download/ownership-statement', 'ownership_statement.csv');
                      }}
                    >
                      <Download size={14} color="#10B981" /> Download CSV
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="os-table-wrapper">
              <table className="os-table">
                <thead>
                  <tr>
                    <th>{activeTab === 'sector' ? 'Sector' : activeTab === 'class' ? 'Share Class' : 'Company'}</th>
                    <th>Logo</th>
                    <th>Total Shares<br />Owned</th>
                    <th>Ownership<br />%</th>
                    <th>Average Price<br />(₹)</th>
                    <th>Total Investment<br />(₹)</th>
                    <th>Current Price<br />(₹)</th>
                    <th>Current Value<br />(₹)</th>
                    <th>Unrealized P&amp;L</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => {
                    const color = COLORS[idx % COLORS.length];
                    const logoSrc = row.logoUrl ? resolveApiAssetUrl(row.logoUrl) : '';
                    return (
                      <tr key={row.companyName || idx}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#1E3A8A' }}>{row.companyName}</div>
                          <div style={{ fontSize: '10px', color: '#64748B' }}>({row.companyCode || row.symbol})</div>
                        </td>
                        <td>
                          {logoSrc ? (
                            <img src={logoSrc} alt={row.companyName} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                              {(row.companyName || 'A').charAt(0).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td>{row.formattedTotalSharesOwned}</td>
                        <td>{row.formattedOwnershipPercentage}</td>
                        <td>{row.formattedAveragePrice}</td>
                        <td>{row.formattedTotalInvestment}</td>
                        <td>{row.formattedCurrentPrice}</td>
                        <td>{row.formattedCurrentValue}</td>
                        <td className={row.isProfit ? 'positive' : 'negative'}>
                          {row.formattedUnrealizedPnl}
                          <br />
                          <span style={{ fontSize: '10px' }}>({row.formattedUnrealizedPnlPercentage})</span>
                        </td>
                        <td><button className="os-action-btn" onClick={() => navigate('/portfolio/analytics')}>View Analytics</button></td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>
                        No ownership holdings found.
                      </td>
                    </tr>
                  )}
                  {/* Total Row */}
                  {summary && rows.length > 0 && (
                    <tr style={{ background: '#F8FAFC' }}>
                      <td colSpan={2} style={{ fontWeight: 800, color: '#1E3A8A' }}>Total</td>
                      <td style={{ fontWeight: 800, color: '#1E3A8A' }}>{summary.formattedTotalSharesOwned}</td>
                      <td style={{ fontWeight: 800, color: '#1E3A8A' }}>{summary.formattedTotalOwnership}</td>
                      <td style={{ fontWeight: 800, color: '#1E3A8A' }}>{summary.formattedAveragePrice}</td>
                      <td style={{ fontWeight: 800, color: '#1E3A8A' }}>{summary.formattedTotalInvestment}</td>
                      <td></td>
                      <td style={{ fontWeight: 800, color: '#1E3A8A' }}>{summary.formattedCurrentMarketValue}</td>
                      <td className={Number(summary.unrealizedPnl || 0) >= 0 ? 'positive' : 'negative'} style={{ fontWeight: 800 }}>
                        {summary.formattedUnrealizedPnl}
                        <br />
                        <span style={{ fontSize: '10px' }}>({summary.formattedUnrealizedPnlPercentage})</span>
                      </td>
                      <td></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="os-bottom-row">
          <div className="os-card">
            <div className="os-card-title"><FileText size={16} /> Ownership Distribution (By Company)</div>
            <div style={{ display: 'flex', height: '180px', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '150px', height: '150px', flexShrink: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData.length ? distributionData : [{ name: 'No Holdings', value: 100, color: '#E2E8F0' }]}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {(distributionData.length ? distributionData : [{ name: 'No Holdings', value: 100, color: '#E2E8F0' }]).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#1E3A8A' }}>{summary?.formattedTotalSharesOwned || '0'}</span>
                  <span style={{ fontSize: '10px', color: '#64748B' }}>Total Shares</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginLeft: 'auto', fontSize: '10px' }}>
                {distributionData.length === 0 ? (
                  <span style={{ color: '#64748B' }}>No holdings</span>
                ) : (
                  distributionData.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }}></div>
                      <span style={{ color: '#64748B' }}>{item.name}</span>
                      <span style={{ marginLeft: 'auto', fontWeight: 600, color: '#1E3A8A' }}>{item.value}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="os-card">
            <div className="os-card-title"><BarChart2 size={16} /> Investment vs Current Value</div>
            <div style={{ height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareData} margin={{ top: 20, right: 0, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={formatPortfolioAxisInr} />
                  <Tooltip formatter={(value: any) => [formatPortfolioAxisInr(Number(value || 0)), '']} />
                  <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: '10px', color: '#64748B' }} />
                  <Bar dataKey="invested" name="Investment" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="current" name="Current Value" fill="#10B981" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="os-card">
            <div className="os-card-title"><FileText size={16} /> Ownership Trend</div>
            <div style={{ height: '180px', position: 'relative' }}>
              <div style={{ position: 'absolute', right: '10px', top: '10px', fontSize: '12px', fontWeight: 800, color: '#1E3A8A', zIndex: 10 }}>
                {summary?.formattedTotalOwnership || '0.00%'}
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 30, right: 20, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Ownership']} />
                  <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions (Horizontal underneath Ownership, Investment & Ownership boxes) */}
        <div className="os-card" style={{ marginBottom: '24px' }}>
          <div className="os-card-title" style={{ marginBottom: '14px' }}>
            <Activity size={16} /> Quick Actions
          </div>
          <div className="os-quick-actions-horizontal">
            <div
              className="os-quick-action-card"
              onClick={() => {
                setActionNotice('Downloading official shareholding statement CSV for your records.');
                downloadPortfolioCsv('/portfolio/download/ownership-statement', 'ownership_certificate.csv');
              }}
            >
              <div className="os-qa-icon" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>
                <FileText size={18} />
              </div>
              <div className="os-qa-content">
                <span className="os-qa-title">Request Physical Certificate</span>
              </div>
              <ArrowRight size={14} className="os-qa-arrow" />
            </div>

            <div
              className="os-quick-action-card"
              onClick={() => navigate('/documents')}
            >
              <div className="os-qa-icon" style={{ background: '#F0FDF4', color: '#16A34A' }}>
                <Mail size={18} />
              </div>
              <div className="os-qa-content">
                <span className="os-qa-title">View Documents &amp; Statements</span>
              </div>
              <ArrowRight size={14} className="os-qa-arrow" />
            </div>

            <div
              className="os-quick-action-card"
              onClick={() => navigate('/transactions')}
            >
              <div className="os-qa-icon" style={{ background: '#FAF5FF', color: '#9333EA' }}>
                <History size={18} />
              </div>
              <div className="os-qa-content">
                <span className="os-qa-title">View Transaction History</span>
              </div>
              <ArrowRight size={14} className="os-qa-arrow" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OwnershipStatement;
