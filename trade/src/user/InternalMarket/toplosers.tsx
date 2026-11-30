import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingDown, 
  ChevronDown, 
  Search, 
  Download, 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight,
  BarChart2,
  Trophy,
  Coins,
  ArrowDown,
  ArrowUp,
  AlertCircle
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/internalmarketstyle/toplosers.css';
import {
  fetchPeriodCompanyMetrics,
  formatIndianNumber,
  formatInrCurrency,
  marketFetch,
  type PeriodCompanyMetric,
  unwrapApiData,
} from './marketApi';

export interface MarketCompany {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  logoUrl?: string | null;
  currentPrice: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  high52Week?: number | null;
  low52Week?: number | null;
  volume24h?: number;
  volumeShares?: number;
  turnoverValue?: number;
  issuedShares?: number;
  priceChange?: number;
  priceChangePercentage?: number;
  isPositiveChange?: boolean;
}

export interface LoserRow {
  companyId: number;
  rank: number;
  name: string;
  symbol: string;
  sector: string;
  lastPrice: number;
  changeAmount: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  marketCap: number;
  logoUrl?: string | null;
}

const formatCurrency = formatInrCurrency;
const formatNumber = formatIndianNumber;

const TopLosers: React.FC = () => {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState('1D');
  const [selectedSector, setSelectedSector] = useState('All Sectors');
  const [isSectorOpen, setIsSectorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const sectorDropdownRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // API State
  const [companies, setCompanies] = useState<MarketCompany[]>([]);
  const [periodMetrics, setPeriodMetrics] = useState<Record<number, PeriodCompanyMetric>>({});
  const companiesRef = useRef<MarketCompany[]>([]);
  companiesRef.current = companies;
  const [sectors, setSectors] = useState<string[]>(['All Sectors']);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const handleTableWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (tableRef.current && tableRef.current.scrollWidth > tableRef.current.clientWidth) {
      if (e.deltaY !== 0) {
        tableRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sectorDropdownRef.current && !sectorDropdownRef.current.contains(event.target as Node)) {
        setIsSectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Companies & Sectors directly from Backend APIs (+ live refresh)
  const fetchTopLosersData = useCallback(async (silent = false) => {
    if (!silent) {
      setError(null);
    }
    try {
      const [compRes, secRes] = await Promise.allSettled([
        marketFetch('/market/companies').then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        }),
        marketFetch('/market/companies/sectors').then(r => r.ok ? r.json() : null)
      ]);

      let compList: MarketCompany[] = [];
      if (compRes.status === 'fulfilled' && compRes.value) {
        compList = unwrapApiData<MarketCompany[]>(compRes.value, []);
        setCompanies(compList);
      } else if (!silent) {
        throw new Error('Failed to load companies from market server.');
      }

      if (secRes.status === 'fulfilled' && secRes.value) {
        const secArr = unwrapApiData<string[]>(secRes.value, []);
        if (secArr.length > 0) {
          setSectors(['All Sectors', ...secArr]);
        } else if (compList.length > 0) {
          const uniqueSecs = Array.from(new Set(compList.map(c => c.sector).filter(Boolean)));
          setSectors(['All Sectors', ...uniqueSecs]);
        }
      } else if (compList.length > 0) {
        const uniqueSecs = Array.from(new Set(compList.map(c => c.sector).filter(Boolean)));
        setSectors(['All Sectors', ...uniqueSecs]);
      }
    } catch (err: any) {
      console.error('Failed to load Top Losers data:', err);
      if (!silent) {
        setError(err?.message || 'Could not load losers data from server.');
      }
    }
  }, []);

  useEffect(() => {
    fetchTopLosersData(false);
    const interval = window.setInterval(() => fetchTopLosersData(true), 6000);
    return () => window.clearInterval(interval);
  }, [fetchTopLosersData]);

  const companyIdsKey = companies.map((c) => c.companyId).join(',');

  useEffect(() => {
    if (timeFilter === '1D' || !companyIdsKey) {
      setPeriodMetrics({});
      return;
    }
    let cancelled = false;
    fetchPeriodCompanyMetrics(companiesRef.current, timeFilter)
      .then((next) => {
        if (!cancelled) setPeriodMetrics(next);
      })
      .catch((err) => console.error('Failed to load period metrics for losers:', err));
    return () => {
      cancelled = true;
    };
  }, [companyIdsKey, timeFilter]);

  // Transform and rank Top Losers strictly using real price and change percentages
  // Ascending sort: greatest negative change appears first (#1)
  const losersList = useMemo(() => {
    const list: LoserRow[] = companies.map(c => {
      const curPrice = c.currentPrice || 0;
      const opPrice = c.openPrice || curPrice;
      const liveChangeAmt = c.priceChange !== undefined && c.priceChange !== 0
        ? c.priceChange
        : Number((curPrice - opPrice).toFixed(2));
      const liveChangePct = c.priceChangePercentage !== undefined && c.priceChangePercentage !== 0
        ? c.priceChangePercentage
        : (opPrice > 0 ? Number(((liveChangeAmt / opPrice) * 100).toFixed(2)) : 0);
      const pm = timeFilter !== '1D' ? periodMetrics[c.companyId] : undefined;
      const changeAmt = pm ? pm.changeAmount : liveChangeAmt;
      const changePct = pm ? pm.changePercent : liveChangePct;
      const mCap = c.issuedShares && c.issuedShares > 0 ? curPrice * c.issuedShares : 0;

      return {
        companyId: c.companyId,
        rank: 0,
        name: c.companyName,
        symbol: c.symbol,
        sector: c.sector || 'General',
        lastPrice: curPrice,
        changeAmount: changeAmt,
        changePercent: changePct,
        dayHigh: pm ? pm.high : (c.highPrice ?? curPrice),
        dayLow: pm ? pm.low : (c.lowPrice ?? curPrice),
        volume: pm ? pm.volume : (c.volume24h || c.volumeShares || 0),
        marketCap: mCap,
        logoUrl: c.logoUrl
      };
    });

    // Filter strictly negative losers (< 0)
    const negativeList = list.filter(item => item.changePercent < 0);

    // Sort ascending by change percentage (most negative first)
    negativeList.sort((a, b) => a.changePercent - b.changePercent);

    // Assign rank 1, 2, 3...
    return negativeList.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }, [companies, timeFilter, periodMetrics]);

  // Filtered by sector and search query
  const filteredLosers = useMemo(() => {
    return losersList.filter(company => {
      const matchesSector = selectedSector === 'All Sectors' || company.sector.toLowerCase() === selectedSector.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        company.name.toLowerCase().includes(q) || 
        company.symbol.toLowerCase().includes(q) ||
        company.sector.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [losersList, selectedSector, searchQuery]);

  // Derived KPI calculations (strictly negative losers from backend data)
  const totalLosersCount = losersList.length;
  const topLoserItem = losersList.length > 0 ? losersList[0] : null;

  const avgLossPct = losersList.length > 0 
    ? Number((losersList.reduce((sum, c) => sum + c.changePercent, 0) / losersList.length).toFixed(2))
    : 0;

  const totalTradedVal = companies.reduce((sum, c) => sum + (c.turnoverValue || (c.currentPrice * (c.volume24h || 0))), 0);

  // Pagination Slice
  const totalPages = Math.ceil(filteredLosers.length / itemsPerPage) || 1;
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLosers.slice(start, start + itemsPerPage);
  }, [filteredLosers, currentPage]);

  const handleExport = () => {
    if (filteredLosers.length === 0) return;
    const headers = ['#', 'Company', 'Symbol', 'Sector', 'Last Price (INR)', 'Change (INR)', 'Change %', 'Day High (INR)', 'Day Low (INR)', 'Volume (Shares)', 'Market Cap (INR)'];
    const rows = filteredLosers.map(c => [
      c.rank,
      `"${c.name}"`,
      `"${c.symbol}"`,
      `"${c.sector}"`,
      c.lastPrice.toFixed(2),
      (c.changeAmount > 0 ? `+${c.changeAmount.toFixed(2)}` : c.changeAmount.toFixed(2)),
      `${c.changePercent > 0 ? '+' : ''}${c.changePercent.toFixed(2)}%`,
      c.dayHigh.toFixed(2),
      c.dayLow.toFixed(2),
      c.volume,
      c.marketCap.toFixed(2)
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `top_losers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error && companies.length === 0) {
    return (
      <div className="top-losers-container">
        <Header placeholder="Search companies, shares, or anything..." />
        <main className="top-losers-main" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 14 }}>
          <AlertCircle size={40} color="#DC2626" />
          <h3 style={{ fontSize: 18, color: '#0F172A', fontWeight: 600 }}>Failed to Load Top Losers</h3>
          <p style={{ color: '#64748B', maxWidth: 420, textAlign: 'center', fontSize: 13 }}>{error}</p>
          <button 
            onClick={() => fetchTopLosersData(false)}
            style={{ padding: '8px 18px', backgroundColor: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
          >
            Retry Connection
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="top-losers-container">
      {/* Top Universal Header */}
      <Header placeholder="Search companies, shares, or anything..." />

      <main className="top-losers-main">
        {/* Title & Filters Row */}
        <div className="tl-header-row">
          <div className="tl-title-left">
            <div className="tl-title-icon">
              <TrendingDown size={30} strokeWidth={2.6} color="#DC2626" />
            </div>
            <div className="tl-title-text">
              <h1>Top Losers</h1>
              <p>Group companies with the highest price decline in the current market session.</p>
            </div>
          </div>

          <div className="tl-header-right">
            {/* Time Filter Tabs */}
            <div className="tl-time-pills">
              {['1D', '1W', '1M', '3M', '1Y', 'All'].map(pill => (
                <button
                  key={pill}
                  className={`tl-time-pill ${timeFilter === pill ? 'active' : ''}`}
                  onClick={() => setTimeFilter(pill)}
                  type="button"
                >
                  {pill}
                </button>
              ))}
            </div>

            {/* Sector Dropdown */}
            <div className="tl-sector-dropdown-wrap" ref={sectorDropdownRef}>
              <button 
                className="tl-sector-btn" 
                onClick={() => setIsSectorOpen(!isSectorOpen)}
                type="button"
              >
                <span>{selectedSector}</span>
                <ChevronDown size={16} color="#475569" />
              </button>

              {isSectorOpen && (
                <div className="tl-sector-menu">
                  {sectors.map(sector => (
                    <button
                      key={sector}
                      className={`tl-sector-item ${selectedSector === sector ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedSector(sector);
                        setCurrentPage(1);
                        setIsSectorOpen(false);
                      }}
                      type="button"
                    >
                      {sector}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Metric KPI Cards (100% Live Backend Data) */}
        <div className="tl-metrics-grid">
          {/* Card 1: Total Losers */}
          <div className="tl-metric-card">
            <div className="tl-metric-icon-box red">
              <BarChart2 size={24} strokeWidth={2.4} />
            </div>
            <div className="tl-metric-content">
              <span className="tl-metric-title">Total Losers</span>
              <span className="tl-metric-value">{totalLosersCount}</span>
              <div className="tl-metric-sub">
                <span className="tl-trend-red">
                  <ArrowDown size={13} strokeWidth={3} />
                  {totalLosersCount} declined
                </span>
                <span className="tl-sub-label">of {companies.length} listed</span>
              </div>
            </div>
          </div>

          {/* Card 2: Top Loser */}
          <div className="tl-metric-card">
            <div className="tl-metric-icon-box red">
              <Trophy size={24} strokeWidth={2.2} />
            </div>
            <div className="tl-metric-content">
              <span className="tl-metric-title">Top Loser</span>
              <span className="tl-metric-value company-name" title={topLoserItem?.name || 'N/A'}>
                {topLoserItem ? topLoserItem.name : 'N/A'}
              </span>
              <div className="tl-metric-sub">
                <span className="tl-trend-red">
                  <ArrowDown size={13} strokeWidth={3} />
                  {topLoserItem ? `${topLoserItem.changePercent.toFixed(2)}%` : '0.00%'}
                </span>
                {topLoserItem && (
                  <span className="tl-sub-label">₹ {topLoserItem.lastPrice.toFixed(2)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Avg. Loss */}
          <div className="tl-metric-card">
            <div className="tl-metric-icon-box red">
              <TrendingDown size={24} strokeWidth={2.4} />
            </div>
            <div className="tl-metric-content">
              <span className="tl-metric-title">Avg. Loss</span>
              <span className="tl-metric-value highlight-red">
                {avgLossPct !== 0 ? `${avgLossPct.toFixed(2)}%` : '0.00%'}
              </span>
              <div className="tl-metric-sub">
                <span className="tl-sub-label">across declining companies</span>
              </div>
            </div>
          </div>

          {/* Card 4: Total Traded Value */}
          <div className="tl-metric-card">
            <div className="tl-metric-icon-box purple">
              <Coins size={24} strokeWidth={2.2} />
            </div>
            <div className="tl-metric-content">
              <span className="tl-metric-title">Total Traded Value</span>
              <span className="tl-metric-value">{formatCurrency(totalTradedVal)}</span>
              <div className="tl-metric-sub">
                <span className="tl-trend-red">
                  <ArrowDown size={13} strokeWidth={3} />
                  Live turnover
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <div className="tl-table-card">
          <div className="tl-table-header">
            <h2 className="tl-table-title">Top Losers – All Companies ({filteredLosers.length})</h2>
            
            <div className="tl-table-actions">
              <div className="tl-search-wrapper">
                <Search size={16} className="tl-search-icon" />
                <input 
                  type="text" 
                  placeholder="Search company or symbol..." 
                  className="tl-search-input"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <button className="tl-export-btn" onClick={handleExport} type="button" title="Export CSV">
                <Download size={15} />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="tl-table-responsive" ref={tableRef} onWheel={handleTableWheel}>
            <table className="tl-companies-table">
              <thead>
                <tr>
                  <th className="tl-th-num">#</th>
                  <th>Company</th>
                  <th>Sector</th>
                  <th>Last Price (₹)</th>
                  <th>Change (₹)</th>
                  <th>Change %</th>
                  <th>Day High (₹)</th>
                  <th>Day Low (₹)</th>
                  <th>Volume (Shares)</th>
                  <th>Market Cap</th>
                  <th className="tl-th-action">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCompanies.length > 0 ? (
                  paginatedCompanies.map((company) => {
                    const isNeg = company.changePercent < 0;
                    return (
                      <tr key={company.companyId} className="tl-table-row">
                        <td className="tl-cell-num">{company.rank}</td>
                        <td>
                          <div className="tl-company-cell">
                            <div className="tl-company-logo">
                              {company.logoUrl ? (
                                <img 
                                  src={company.logoUrl} 
                                  alt={company.name} 
                                  style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%' }}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLElement).style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div style={{
                                  width: '100%',
                                  height: '100%',
                                  borderRadius: '50%',
                                  backgroundColor: isNeg ? '#DC2626' : '#2563EB',
                                  color: '#FFFFFF',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                  fontSize: 12
                                }}>
                                  {company.symbol ? company.symbol.substring(0, 2).toUpperCase() : company.name.substring(0, 1)}
                                </div>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span 
                                className="tl-company-name"
                                onClick={() => navigate('/company-details', { 
                                  state: { 
                                    companyId: company.companyId, 
                                    symbol: company.symbol, 
                                    companyName: company.name 
                                  } 
                                })}
                                title="View Company Details"
                              >
                                {company.name}
                              </span>
                              <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>
                                {company.symbol}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="tl-cell-sector">{company.sector}</td>
                        <td className="tl-cell-price">₹ {company.lastPrice.toFixed(2)}</td>
                        <td className="tl-cell-change-val" style={{ color: '#DC2626' }}>
                          -₹ {Math.abs(company.changeAmount).toFixed(2)}
                        </td>
                        <td>
                          <span 
                            className="tl-change-pill"
                            style={{
                              backgroundColor: '#FEE2E2',
                              color: '#DC2626'
                            }}
                          >
                            <ArrowDown size={12} strokeWidth={2.8} />
                            {company.changePercent.toFixed(2)}%
                          </span>
                        </td>
                        <td>₹ {company.dayHigh.toFixed(2)}</td>
                        <td>₹ {company.dayLow.toFixed(2)}</td>
                        <td>{formatNumber(company.volume)}</td>
                        <td>{formatCurrency(company.marketCap)}</td>
                        <td className="tl-cell-action">
                          <button 
                            className="tl-trade-btn"
                            onClick={() => navigate('/trade', { 
                              state: { 
                                companyId: company.companyId, 
                                symbol: company.symbol, 
                                company: company.name, 
                                price: company.lastPrice 
                              } 
                            })}
                            type="button"
                          >
                            <span>Trade</span>
                            <ArrowUpRight size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={11} className="tl-no-results">
                      {searchQuery
                        ? `No losers found matching "${searchQuery}".`
                        : 'No losers available for this time period.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Dynamic Pagination Footer */}
          <div className="tl-table-footer">
            <span className="tl-showing-text">
              Showing {filteredLosers.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} – {Math.min(currentPage * itemsPerPage, filteredLosers.length)} of {filteredLosers.length} companies
            </span>
            <div className="tl-pagination">
              <button 
                className="tl-page-btn" 
                disabled={currentPage <= 1} 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                type="button"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(page => (
                <button 
                  key={page}
                  className={`tl-page-btn ${currentPage === page ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                  type="button"
                >
                  {page}
                </button>
              ))}
              <button 
                className="tl-page-btn" 
                disabled={currentPage >= totalPages} 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                type="button"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TopLosers;
