import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  FileText, TrendingDown, BarChart2, Zap, Search, MoreVertical,
  Activity, Target, HelpCircle, ArrowUp, ArrowDown, PieChart as PieChartIcon, Percent, Download, Star
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Area, AreaChart } from 'recharts';
import '../../style/portfoliestyle/Positions.css';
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

interface PositionItemDto {
  positionId: number;
  companyId: number;
  companyName: string;
  companyCode?: string;
  symbol?: string;
  logoUrl?: string;
  positionType: string;
  quantity: number;
  formattedQuantity: string;
  averagePrice: number;
  formattedAveragePrice: string;
  currentPrice: number;
  formattedCurrentPrice: string;
  investedValue: number;
  formattedInvestedValue: string;
  currentValue: number;
  formattedCurrentValue: string;
  unrealizedPnl: number;
  formattedUnrealizedPnl: string;
  unrealizedPnlPercentage: number;
  formattedUnrealizedPnlPercentage: string;
  isProfit: boolean;
}

interface AllocationSliceDto {
  companyName: string;
  percentage: number;
  formattedPercentage?: string;
  color?: string;
}

interface QuickInsightDto {
  title: string;
  value: string;
  icon?: string;
  isPositive?: boolean;
}

interface TrendPointDto {
  period: string;
  date: string;
  value: number;
  formattedValue: string;
  isCurrent?: boolean;
}

interface DayMovementDto {
  companyName: string;
  changeAmount: number;
  formattedChangeAmount: string;
  changePercentage: number;
  formattedChangePercentage: string;
  isPositive: boolean;
}

interface PositionsResponseDto {
  summaryKpis: SummaryKpiDto[];
  activeTab: string;
  positions: PositionItemDto[];
  valueDistribution: AllocationSliceDto[];
  positionInsights: QuickInsightDto[];
  valueTrend: TrendPointDto[];
  daysMovement: DayMovementDto[];
  totalPositionsCount: number;
}

const COLORS = ['#1e3a8a', '#16a34a', '#ea580c', '#1e293b', '#dc2626', '#7c3aed'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const point = payload[0]?.payload;
    const formattedVal = point?.formattedValue || formatPortfolioAxisInr(Number(payload[0].value || 0));
    return (
      <div style={{ background: 'white', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
        <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: '#1E3A8A' }}>{label}</p>
        <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{formattedVal}</p>
      </div>
    );
  }
  return null;
};

const Positions = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ALL' | 'PROFITABLE' | 'LOSS_MAKING'>('ALL');
  const [timeline, setTimeline] = useState('6M');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const [data, setData] = useState<PositionsResponseDto | null>(null);
  const [companyOptions, setCompanyOptions] = useState<string[]>([]);
  const [tabCounts, setTabCounts] = useState<{ all: number; profit: number; loss: number }>({ all: 0, profit: 0, loss: 0 });
  const [error, setError] = useState('');

  const loadPositions = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('tab', activeTab);
      params.set('period', timeline);
      if (selectedCompany !== 'ALL') params.set('company', selectedCompany);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());

      const res = await fetchPortfolioJson<PositionsResponseDto>(
        `/portfolio/positions?${params.toString()}`,
        'Failed to load open positions'
      );
      setData(res);

      if (activeTab === 'ALL' && selectedCompany === 'ALL' && !searchTerm.trim()) {
        const profit = res.positions.filter((p) => p.isProfit).length;
        const loss = res.positions.filter((p) => !p.isProfit).length;
        setTabCounts({ all: res.positions.length, profit, loss });
        const names = Array.from(new Set(res.positions.map((p) => p.companyName).filter(Boolean)));
        if (names.length) setCompanyOptions(names);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load positions');
    }
  }, [activeTab, timeline, selectedCompany, searchTerm]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPositions();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadPositions]);

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);
  const openPosKpi = kpiById('total_open_positions');
  const investedKpi = kpiById('total_invested_value');
  const marketValKpi = kpiById('current_market_value');
  const unrealizedKpi = kpiById('unrealized_pnl');
  const daysPnlKpi = kpiById('days_pnl');

  const positionsList = data?.positions || [];
  const pieData = (data?.valueDistribution || []).map((item, idx) => ({
    name: item.companyName,
    value: Number(item.percentage || 0),
    color: item.color || COLORS[idx % COLORS.length],
  }));
  const trendChartData = (data?.valueTrend || []).map((t) => ({
    name: t.period,
    value: Number(t.value || 0),
    formattedValue: t.formattedValue,
  }));

  return (
    <div className="positions-page-container">
      <Header />

      <main className="positions-page-main">
        {/* Header */}
        <div className="pos-header">
          <div className="pos-title">
            <h1>Positions</h1>
            <p>View your current open positions and unrealized gains or losses.</p>
          </div>
          <div className="pos-actions">
            <button
              type="button"
              className="btn-portfolio-analytics"
              onClick={() => navigate('/portfolio/analytics')}
            >
              <BarChart2 size={16} /> Portfolio Analytics
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* KPI Grid */}
        <div className="pos-kpi-grid">
          <div className="pos-kpi-card">
            <div className="pos-kpi-icon blue"><FileText size={20} /></div>
            <div className="pos-kpi-info">
              <span className="pos-kpi-label">{openPosKpi?.title || 'Total Open Positions'}</span>
              <span className="pos-kpi-value">{openPosKpi?.formattedCount || '0'}</span>
              <span className="pos-kpi-subtext">{openPosKpi?.comparisonLabel || 'Across 0 companies'}</span>
            </div>
          </div>
          <div className="pos-kpi-card">
            <div className="pos-kpi-icon orange"><span>₹</span></div>
            <div className="pos-kpi-info">
              <span className="pos-kpi-label">{investedKpi?.title || 'Total Invested Value'}</span>
              <span className="pos-kpi-value">{investedKpi?.formattedAmount || '₹ 0'}</span>
            </div>
          </div>
          <div className="pos-kpi-card">
            <div className="pos-kpi-icon green"><Activity size={20} /></div>
            <div className="pos-kpi-info">
              <span className="pos-kpi-label">{marketValKpi?.title || 'Current Market Value'}</span>
              <span className="pos-kpi-value">{marketValKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pos-kpi-subtext ${marketValKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {marketValKpi?.isPositive !== false ? <ArrowUp size={10} /> : <ArrowDown size={10} />}{' '}
                {marketValKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="pos-kpi-card">
            <div className="pos-kpi-icon green"><BarChart2 size={20} /></div>
            <div className="pos-kpi-info">
              <span className="pos-kpi-label">{unrealizedKpi?.title || 'Unrealized P&L'}</span>
              <span className="pos-kpi-value">{unrealizedKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pos-kpi-subtext ${unrealizedKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {unrealizedKpi?.isPositive !== false ? <ArrowUp size={10} /> : <ArrowDown size={10} />}{' '}
                {unrealizedKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="pos-kpi-card">
            <div className="pos-kpi-icon red"><Percent size={20} /></div>
            <div className="pos-kpi-info">
              <span className="pos-kpi-label">{daysPnlKpi?.title || "Day's P&L"}</span>
              <span className="pos-kpi-value">{daysPnlKpi?.formattedAmount || '₹ 0'}</span>
              <span className={`pos-kpi-subtext ${daysPnlKpi?.isPositive !== false ? 'positive' : 'negative'}`}>
                {daysPnlKpi?.isPositive !== false ? <ArrowUp size={10} /> : <ArrowDown size={10} />}{' '}
                {daysPnlKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs & Filters */}
        <div className="pos-tabs-filters">
          <div className="pos-tabs">
            <div className={`pos-tab ${activeTab === 'ALL' ? 'active' : ''}`} onClick={() => setActiveTab('ALL')}>
              All Positions ({tabCounts.all})
            </div>
            <div className={`pos-tab ${activeTab === 'PROFITABLE' ? 'active' : ''}`} onClick={() => setActiveTab('PROFITABLE')}>
              Profitable ({tabCounts.profit})
            </div>
            <div className={`pos-tab ${activeTab === 'LOSS_MAKING' ? 'active' : ''}`} onClick={() => setActiveTab('LOSS_MAKING')}>
              Loss Making ({tabCounts.loss})
            </div>
          </div>
          <div className="pos-filters">
            <select
              className="pos-select"
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
            >
              <option value="ALL">All Companies</option>
              {companyOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <div className="pos-search">
              <Search size={14} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search positions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="pos-top-grid">
          {/* Left Column - Table */}
          <div className="pos-table-card">
            <table className="pos-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Position<br />Type</th>
                  <th>Quantity</th>
                  <th>Avg. Price<br />(₹)</th>
                  <th>Current Price<br />(₹)</th>
                  <th>Invested Value<br />(₹)</th>
                  <th>Current Value<br />(₹)</th>
                  <th>Unrealized P&amp;L<br />P&amp;L %</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {positionsList.map((row, idx) => {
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
                          <span style={{ fontWeight: 600, color: '#1E3A8A' }}>
                            {row.companyName}
                            <br />
                            <span style={{ color: '#64748B', fontWeight: 500 }}>({row.companyCode || row.symbol})</span>
                          </span>
                        </div>
                      </td>
                      <td><span className="pos-type-badge">{row.positionType}</span></td>
                      <td style={{ fontWeight: 600 }}>{row.formattedQuantity}</td>
                      <td>{row.formattedAveragePrice}</td>
                      <td>{row.formattedCurrentPrice}</td>
                      <td>{row.formattedInvestedValue}</td>
                      <td style={{ fontWeight: 600 }}>{row.formattedCurrentValue}</td>
                      <td>
                        <div style={{ color: row.isProfit ? '#10B981' : '#EF4444', fontWeight: 600 }}>{row.formattedUnrealizedPnl}</div>
                        <div style={{ color: row.isProfit ? '#10B981' : '#EF4444', fontSize: '10px' }}>{row.formattedUnrealizedPnlPercentage}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            className="pos-btn-trade"
                            onClick={() => navigate(`/trade?symbol=${encodeURIComponent(row.symbol || '')}`)}
                          >
                            Trade
                          </button>
                          <MoreVertical size={14} color="#64748B" style={{ cursor: 'pointer' }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {positionsList.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                      No open positions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Right Column - Position Value Trend */}
          <div className="pos-chart-card" style={{ display: 'flex', flexDirection: 'column', background: '#080E24', borderColor: '#1E293B' }}>
            <div className="pos-card-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F8FAFC', fontWeight: 700, fontSize: '18px' }}>
                <BarChart2 size={20} color="#3B82F6" /> Position Value Trend
              </div>
              <div style={{ display: 'flex', gap: '4px', background: '#0F172A', padding: '3px', borderRadius: '8px', border: '1px solid #1E293B' }}>
                {['1M', '3M', '6M', '1Y', 'All'].map((opt) => (
                  <button
                    key={opt}
                    className={`pos-timeline-btn ${timeline === opt ? 'active' : ''}`}
                    onClick={() => setTimeline(opt)}
                    style={{
                      color: timeline === opt ? '#FFFFFF' : '#94A3B8',
                      background: timeline === opt ? '#2563EB' : 'transparent',
                      borderColor: 'transparent',
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ height: '300px', width: '100%', marginTop: '24px', background: '#080E24', borderRadius: '10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChartData} margin={{ top: 20, right: 0, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={formatPortfolioAxisInr} />
                  <CartesianGrid vertical={false} stroke="#1E293B" />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Section (3 Cards) */}
        <div className="pos-bottom-grid">
          {/* Card 1: Position Value Distribution */}
          <div className="pos-chart-card">
            <div className="pos-card-title" style={{ color: '#1E3A8A', fontSize: '16px' }}>
              <PieChartIcon size={20} color="#1E3A8A" /> Position Value Distribution
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '24px' }}>
              <div style={{ width: '160px', height: '160px', position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData.length ? pieData : [{ name: 'No Positions', value: 100, color: '#E2E8F0' }]}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {(pieData.length ? pieData : [{ name: 'No Positions', value: 100, color: '#E2E8F0' }]).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{marketValKpi?.formattedAmount || '₹ 0'}</div>
                </div>
              </div>
              <div style={{ flex: 1, paddingLeft: '24px' }}>
                {pieData.length === 0 ? (
                  <div style={{ fontSize: '13px', color: '#64748B' }}>No open positions</div>
                ) : (
                  pieData.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color }}></div>
                        {item.name}
                      </div>
                      <div style={{ fontWeight: 700, color: '#1E3A8A' }}>{item.value}%</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Day's Movement */}
          <div className="pos-chart-card">
            <div className="pos-card-title" style={{ color: '#1E3A8A', fontSize: '16px' }}>Day's Movement</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B', marginBottom: '16px', marginTop: '24px' }}>
              <span>Company</span>
              <div style={{ display: 'flex', gap: '24px' }}>
                <span>Change (₹)</span>
                <span>Change (%)</span>
              </div>
            </div>
            {(data?.daysMovement || []).length === 0 ? (
              <div style={{ fontSize: '13px', color: '#64748B', padding: '16px 0' }}>No day movement data</div>
            ) : (
              (data?.daysMovement || []).map((mv, idx) => (
                <div key={idx} className="pos-movement-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: COLORS[idx % COLORS.length], color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                      {(mv.companyName || 'A').charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 500, color: '#334155', fontSize: '13px' }}>{mv.companyName}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '24px', color: mv.isPositive ? '#10B981' : '#EF4444', fontWeight: 600, fontSize: '13px' }}>
                    <span style={{ width: '55px', textAlign: 'right' }}>{mv.formattedChangeAmount}</span>
                    <span style={{ width: '55px', textAlign: 'right' }}>{mv.formattedChangePercentage}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Card 3: Position Insights */}
          <div className="pos-insights-card">
            <div className="pos-card-title" style={{ color: '#1E3A8A', fontSize: '16px' }}>
              <FileText size={20} color="#1E3A8A" /> Position Insights
            </div>
            <div style={{ marginTop: '24px' }}>
              {(data?.positionInsights || []).map((insight, idx) => {
                const styleMap: Record<string, { bg: string; color: string; icon: React.ReactNode }> = {
                  'pie-chart': { bg: '#DCFCE7', color: '#10B981', icon: <Target size={18} /> },
                  'trending-up': { bg: '#FEF3C7', color: '#F59E0B', icon: <ArrowUp size={18} /> },
                  'trending-down': { bg: '#F3E8FF', color: '#8B5CF6', icon: <ArrowDown size={18} /> },
                  'clock': { bg: '#FEE2E2', color: '#EF4444', icon: <HelpCircle size={18} /> },
                };
                const st = styleMap[insight.icon || 'pie-chart'] || styleMap['pie-chart'];
                return (
                  <div key={idx} className="pos-insight-item" style={{ marginBottom: idx < 3 ? '20px' : 0 }}>
                    <div className="pos-insight-icon" style={{ background: st.bg, color: st.color, width: '36px', height: '36px' }}>
                      {st.icon}
                    </div>
                    <div className="pos-insight-info">
                      <h5 style={{ fontSize: '13px', color: '#64748B', fontWeight: 500, margin: '0 0 4px 0' }}>{insight.title}</h5>
                      <p style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>{insight.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions (Single Line) */}
        <div className="pos-chart-card" style={{ marginTop: '24px' }}>
          <div className="pos-card-title" style={{ color: '#1E3A8A', fontSize: '18px', marginBottom: '20px' }}>
            <div style={{ background: '#1A56DB', color: 'white', borderRadius: '6px', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Star size={16} fill="white" />
            </div>
            Quick Actions
          </div>
          <div className="pos-qa-grid">
            <button className="pos-btn-qa" style={{ justifyContent: 'center', padding: '16px' }} onClick={() => navigate('/trade?side=BUY')}>
              <Zap size={18} color="#1A56DB" fill="#1A56DB" /> <span style={{ color: '#1A56DB', fontSize: '14px', fontWeight: 600 }}>Place Buy Order</span>
            </button>
            <button className="pos-btn-qa" style={{ justifyContent: 'center', padding: '16px' }} onClick={() => navigate('/trade?side=SELL')}>
              <TrendingDown size={18} color="#1A56DB" /> <span style={{ color: '#1A56DB', fontSize: '14px', fontWeight: 600 }}>Place Sell Order</span>
            </button>
            <button className="pos-btn-qa" style={{ justifyContent: 'center', padding: '16px' }} onClick={() => navigate('/portfolio/trade-history')}>
              <FileText size={18} color="#1A56DB" /> <span style={{ color: '#1A56DB', fontSize: '14px', fontWeight: 600 }}>View Trade History</span>
            </button>
            <button
              className="pos-btn-qa"
              style={{ justifyContent: 'center', padding: '16px' }}
              onClick={() => downloadPortfolioCsv('/portfolio/download/report', 'position_report.csv')}
            >
              <Download size={18} color="#1A56DB" /> <span style={{ color: '#1A56DB', fontSize: '14px', fontWeight: 600 }}>Download Position Report</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Positions;
