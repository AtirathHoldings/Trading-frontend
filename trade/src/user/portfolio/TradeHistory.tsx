import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Briefcase, Download, Search, Repeat, ArrowUpRight,
  TrendingUp, FileText, CheckCircle2, Check, PieChart as PieChartIcon, ArrowDown, MoreVertical, X
} from 'lucide-react';
import '../../style/portfoliestyle/TradeHistory.css';
import logoIcon from '../../assets/images/logo-icon.png';
import { downloadPortfolioCsv, fetchPortfolioJson } from './portfolioApi';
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

interface TradeItemDto {
  tradeId: number;
  tradeNo: string;
  tradeDateTime: string;
  companyId?: number;
  companyName: string;
  companyCode?: string;
  symbol?: string;
  logoUrl?: string;
  tradeType: string;
  quantity: number;
  formattedQuantity: string;
  price: number;
  formattedPrice: string;
  tradeValue: number;
  formattedTradeValue: string;
  status: string;
  counterparty: string;
}

interface TimelineStepDto {
  stepNumber: number;
  stepName: string;
  timestamp: string;
  status: string;
  isCurrent: boolean;
}

interface TradeDetailDto {
  tradeId: number;
  tradeNo: string;
  companyName: string;
  symbol?: string;
  tradeType: string;
  quantity: number;
  formattedQuantity: string;
  pricePerShare: number;
  formattedPricePerShare: string;
  totalValue: number;
  formattedTotalValue: string;
  orderDateTime: string;
  tradeDateTime: string;
  settlementDate: string;
  status: string;
  counterparty: string;
  settlementRef: string;
  timeline: TimelineStepDto[];
}

interface TradesResponseDto {
  summaryKpis: SummaryKpiDto[];
  trades: TradeItemDto[];
  selectedTradeDetail: TradeDetailDto | null;
  totalTradesCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

const COLORS = ['#1e3a8a', '#1e293b', '#16a34a', '#ea580c', '#dc2626', '#7c3aed'];

const TradeHistory = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [selectedTradeType, setSelectedTradeType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<TradesResponseDto | null>(null);
  const [companyOptions, setCompanyOptions] = useState<string[]>([]);
  const [selectedDetail, setSelectedDetail] = useState<TradeDetailDto | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [error, setError] = useState('');

  const buildFilterQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCompany !== 'ALL') params.set('company', selectedCompany);
    if (selectedTradeType !== 'ALL') params.set('tradeType', selectedTradeType);
    if (selectedStatus !== 'ALL') params.set('status', selectedStatus);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return params;
  }, [searchQuery, selectedCompany, selectedTradeType, selectedStatus, startDate, endDate]);

  const loadTrades = useCallback(async () => {
    setError('');
    try {
      const params = buildFilterQuery();
      params.set('page', String(page));
      params.set('size', '10');
      const res = await fetchPortfolioJson<TradesResponseDto>(
        `/portfolio/trade-history?${params.toString()}`,
        'Failed to load trade history'
      );
      setData(res);
      if (res.selectedTradeDetail) {
        setSelectedDetail((prev) => prev || res.selectedTradeDetail);
      }
      if (selectedCompany === 'ALL' && !searchQuery.trim() && res.trades?.length) {
        const names = Array.from(new Set(res.trades.map((t) => t.companyName).filter(Boolean)));
        if (names.length) setCompanyOptions((prev) => Array.from(new Set([...prev, ...names])));
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load trade history');
    }
  }, [buildFilterQuery, page, selectedCompany, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadTrades();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadTrades]);

  const openTradeDetail = async (row: TradeItemDto) => {
    setIsPanelOpen(true);
    try {
      const detail = await fetchPortfolioJson<TradeDetailDto>(
        `/portfolio/trades/${row.tradeId}`,
        'Failed to load trade details'
      );
      setSelectedDetail(detail);
    } catch {
      // keep existing panel visible if detail fetch fails transiently
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCompany('ALL');
    setSelectedTradeType('ALL');
    setSelectedStatus('ALL');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleDownloadCsv = () => {
    const params = buildFilterQuery();
    downloadPortfolioCsv(`/portfolio/download/trade-history?${params.toString()}`, 'trade_history.csv');
  };

  const kpiById = (id: string) => data?.summaryKpis?.find((k) => k.id === id);
  const totalTradesKpi = kpiById('total_trades');
  const buyValKpi = kpiById('total_buy_value');
  const sellValKpi = kpiById('total_sell_value');
  const realizedKpi = kpiById('realized_pnl');
  const profitableKpi = kpiById('profitable_trades');

  const trades = data?.trades || [];
  const totalTradesCount = data?.totalTradesCount ?? trades.length;
  const currentPage = data?.currentPage ?? page;
  const totalPages = Math.max(data?.totalPages ?? 1, 1);
  const pageSize = data?.pageSize ?? 10;

  return (
    <div className="th-page-container">
      <Header />

      <main className="th-page-main">
        {/* Header & Actions */}
        <div className="th-header-wrapper">
          <div>
            <div className="th-title">
              <h1>Trade History</h1>
              <p>View all your completed trades across group companies.</p>
            </div>
          </div>
          <button className="th-btn-download" onClick={handleDownloadCsv}>
            <Download size={16} /> Download Trade History
          </button>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* KPIs */}
        <div className="th-kpi-grid">
          <div className="th-kpi-card">
            <div className="th-kpi-icon" style={{ background: '#E0F2FE', color: '#0EA5E9' }}><Repeat size={20} /></div>
            <div className="th-kpi-info">
              <span className="th-kpi-label">{totalTradesKpi?.title || 'Total Trades'}</span>
              <span className="th-kpi-value" style={{ color: '#1E3A8A' }}>{totalTradesKpi?.formattedCount || '0'}</span>
              <span className="th-kpi-sub">{totalTradesKpi?.comparisonLabel || 'All time'}</span>
            </div>
          </div>
          <div className="th-kpi-card">
            <div className="th-kpi-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>₹</div>
            <div className="th-kpi-info">
              <span className="th-kpi-label">{buyValKpi?.title || 'Total Buy Value'}</span>
              <span className="th-kpi-value" style={{ color: '#1E3A8A' }}>{buyValKpi?.formattedAmount || '₹ 0'}</span>
            </div>
          </div>
          <div className="th-kpi-card">
            <div className="th-kpi-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>₹</div>
            <div className="th-kpi-info">
              <span className="th-kpi-label">{sellValKpi?.title || 'Total Sell Value'}</span>
              <span className="th-kpi-value" style={{ color: '#1E3A8A' }}>{sellValKpi?.formattedAmount || '₹ 0'}</span>
            </div>
          </div>
          <div className="th-kpi-card">
            <div className="th-kpi-icon" style={{ background: '#DCFCE7', color: '#10B981' }}><TrendingUp size={20} /></div>
            <div className="th-kpi-info">
              <span className="th-kpi-label">{realizedKpi?.title || 'Realized P&L'}</span>
              <span className="th-kpi-value" style={{ color: realizedKpi?.isPositive === false ? '#EF4444' : '#10B981' }}>
                {realizedKpi?.formattedAmount || '₹ 0'}
              </span>
              <span className="th-kpi-sub" style={{ color: realizedKpi?.isPositive === false ? '#EF4444' : '#10B981', fontWeight: 600 }}>
                {realizedKpi?.formattedChangePercentage || '0.00%'}
              </span>
            </div>
          </div>
          <div className="th-kpi-card">
            <div className="th-kpi-icon" style={{ background: '#FFEDD5', color: '#F97316' }}><PieChartIcon size={20} /></div>
            <div className="th-kpi-info">
              <span className="th-kpi-label">{profitableKpi?.title || 'Profitable Trades'}</span>
              <span className="th-kpi-value" style={{ color: '#1E3A8A' }}>{profitableKpi?.formattedCount || '0%'}</span>
              <span className="th-kpi-sub">{profitableKpi?.comparisonLabel || '0 out of 0'}</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="th-filters-bar">
          <div className="th-search-box">
            <Search size={16} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by company, trade ID, counterparty..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="th-select-box"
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
            className="th-select-box"
            value={selectedTradeType}
            onChange={(e) => {
              setSelectedTradeType(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All Trade Types</option>
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
          </select>
          <select
            className="th-select-box"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All Status</option>
            <option value="Settled">Settled</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="date"
              className="th-select-box"
              style={{ width: '130px', paddingRight: '8px', backgroundImage: 'none' }}
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              title="Start Date"
            />
            <input
              type="date"
              className="th-select-box"
              style={{ width: '130px', paddingRight: '8px', backgroundImage: 'none' }}
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              title="End Date"
            />
          </div>
          <button className="th-btn-reset" onClick={resetFilters}>Reset <Repeat size={14} /></button>
        </div>

        {/* Main Content Split */}
        <div className="th-content-split">
          {/* Left Table */}
          <div className="th-table-container">
            <table className="th-table">
              <thead>
                <tr>
                  <th>Trade ID</th>
                  <th>Date &amp; Time <ArrowDown size={12} style={{ display: 'inline' }} /></th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Price (₹)</th>
                  <th>Trade Value (₹)</th>
                  <th>Status</th>
                  <th>Counterparty</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((row, idx) => {
                  const [datePart, timePart] = (row.tradeDateTime || '').split('\n');
                  const logoSrc = row.logoUrl ? resolveApiAssetUrl(row.logoUrl) : '';
                  const color = COLORS[idx % COLORS.length];
                  return (
                    <tr
                      key={row.tradeId || idx}
                      className={selectedDetail?.tradeId === row.tradeId && isPanelOpen ? 'active-row' : ''}
                      onClick={() => openTradeDetail(row)}
                    >
                      <td style={{ color: '#64748B' }}>{row.tradeNo}</td>
                      <td>
                        <div style={{ color: '#334155', fontWeight: 500 }}>{datePart || row.tradeDateTime}</div>
                        {timePart && <div style={{ color: '#64748B', fontSize: '11px' }}>{timePart}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {logoSrc ? (
                            <img src={logoSrc} alt={row.companyName} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                              {(row.companyName || 'A').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div style={{ fontSize: '11px', fontWeight: 500, color: '#334155', maxWidth: '100px', whiteSpace: 'normal', lineHeight: '1.2' }}>
                            {row.companyName}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`th-type-badge ${(row.tradeType || '').toLowerCase()}`}>{row.tradeType}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{row.formattedQuantity}</td>
                      <td>{row.formattedPrice}</td>
                      <td>{row.formattedTradeValue}</td>
                      <td>
                        <span className={`th-status-badge ${(row.status || '').toLowerCase()}`}>{row.status}</span>
                      </td>
                      <td style={{ color: '#334155' }}>{row.counterparty}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            className="th-btn-view"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTradeDetail(row);
                            }}
                          >
                            View
                          </button>
                          <MoreVertical size={14} color="#64748B" style={{ cursor: 'pointer' }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {trades.length === 0 && (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                      No trades found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="th-pagination">
              <span>
                Showing {trades.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} - {(currentPage - 1) * pageSize + trades.length} of {totalTradesCount} trades
              </span>
              <div className="th-page-numbers">
                <button
                  className="th-page-btn arrow"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  &lt;
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    className={`th-page-btn ${p === currentPage ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="th-page-btn arrow"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  &gt;
                </button>
              </div>
            </div>
          </div>

          {/* Right Side Panel */}
          {isPanelOpen && selectedDetail && (
            <div className="th-side-panel">
              {/* Trade Details */}
              <div className="th-panel-card">
                <div className="th-panel-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1E3A8A', fontWeight: 800, fontSize: '15px' }}>
                    <div style={{ background: '#1A56DB', borderRadius: '4px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={14} color="white" />
                    </div>
                    Trade Details
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{ color: '#1A56DB', fontSize: '12px', cursor: 'pointer', fontWeight: 500 }}
                      onClick={() => navigate('/escrow')}
                    >
                      View Settlement
                    </span>
                    <X size={16} color="#64748B" style={{ cursor: 'pointer' }} onClick={() => setIsPanelOpen(false)} />
                  </div>
                </div>
                <div className="th-detail-list">
                  <div className="th-detail-row">
                    <span className="th-detail-label">Trade ID</span>
                    <span className="th-detail-value">{selectedDetail.tradeNo}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Company</span>
                    <span className="th-detail-value">
                      <img src={logoIcon} alt="Logo" style={{ width: '16px', height: '16px' }} />
                      {selectedDetail.companyName}
                    </span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Trade Type</span>
                    <span className="th-detail-value">
                      <span className={`th-status-badge ${(selectedDetail.tradeType || '').toLowerCase()}`}>
                        {selectedDetail.tradeType}
                      </span>
                    </span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Quantity</span>
                    <span className="th-detail-value">{selectedDetail.formattedQuantity}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Price per Share</span>
                    <span className="th-detail-value">{selectedDetail.formattedPricePerShare}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Total Value</span>
                    <span className="th-detail-value">{selectedDetail.formattedTotalValue}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Order Date &amp; Time</span>
                    <span className="th-detail-value">{selectedDetail.orderDateTime}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Trade Date &amp; Time</span>
                    <span className="th-detail-value">{selectedDetail.tradeDateTime}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Settlement Date</span>
                    <span className="th-detail-value">{selectedDetail.settlementDate}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Status</span>
                    <span className="th-detail-value">
                      <span className={`th-status-badge ${(selectedDetail.status || '').toLowerCase()}`}>
                        {selectedDetail.status}
                      </span>
                    </span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Counterparty</span>
                    <span className="th-detail-value">{selectedDetail.counterparty}</span>
                  </div>

                  <div className="th-detail-row">
                    <span className="th-detail-label">Settlement Ref.</span>
                    <span className="th-detail-value">{selectedDetail.settlementRef}</span>
                  </div>
                </div>
              </div>

              {/* Trade Timeline */}
              <div className="th-panel-card">
                <div className="th-panel-header" style={{ color: '#1E3A8A', fontWeight: 800, fontSize: '15px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ background: '#1A56DB', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                      <CheckCircle2 size={14} color="white" />
                    </div>
                    Trade Timeline
                  </div>
                </div>
                <div className="th-timeline">
                  {(selectedDetail.timeline || []).map((step, idx, arr) => (
                    <div key={step.stepNumber || idx} className="th-timeline-item">
                      <div className="th-timeline-icon">
                        <Check size={12} color="white" />
                      </div>
                      {idx < arr.length - 1 && <div className="th-timeline-line"></div>}
                      <div className="th-timeline-content">
                        <span className="th-timeline-text">{step.stepName}</span>
                        <span className="th-timeline-time">{step.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="th-panel-card">
                <div className="th-panel-header" style={{ color: '#1E3A8A', fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ background: '#1A56DB', borderRadius: '4px', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Briefcase size={14} color="white" />
                    </div>
                    Quick Actions
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="th-qa-btn"
                    onClick={() => downloadPortfolioCsv(`/portfolio/download/trade-receipt/${selectedDetail.tradeId}`, `contract_${selectedDetail.tradeNo}.csv`)}
                  >
                    <FileText size={12} /> Download Contract
                  </button>
                  <button
                    className="th-qa-btn"
                    onClick={() => downloadPortfolioCsv(`/portfolio/download/trade-receipt/${selectedDetail.tradeId}`, `trade_receipt_${selectedDetail.tradeNo}.csv`)}
                  >
                    <Download size={12} /> Download Trade Receipt
                  </button>
                  <button className="th-qa-btn" onClick={() => navigate('/portfolio/analytics')}>
                    <ArrowUpRight size={12} /> View Company
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TradeHistory;
