import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  ChevronDown, 
  Search, 
  Download, 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight,
  BarChart2,
  Trophy,
  BarChart3,
  ArrowUp,
  AlertCircle
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/internalmarketstyle/topgainer.css';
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

export interface GainerRow {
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

const TopGainers: React.FC = () => {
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
  const fetchTopGainersData = useCallback(async (silent = false) => {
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
      console.error('Failed to load Top Gainers data:', err);
      if (!silent) {
        setError(err?.message || 'Could not load gainers data from server.');
      }
    }
  }, []);

  useEffect(() => {
    fetchTopGainersData(false);
    const interval = window.setInterval(() => fetchTopGainersData(true), 6000);
    return () => window.clearInterval(interval);
  }, [fetchTopGainersData]);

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
      .catch((err) => console.error('Failed to load period metrics for gainers:', err));
    return () => {
      cancelled = true;
    };
  }, [companyIdsKey, timeFilter]);

  // Transform and rank Top Gainers strictly using real price and change percentages
  const gainersList = useMemo(() => {
    const list: GainerRow[] = companies.map(c => {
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

    // Filter strictly positive gainers (> 0)
    const positiveList = list.filter(item => item.changePercent > 0);

    // Sort descending by change percentage
    positiveList.sort((a, b) => b.changePercent - a.changePercent);

    // Assign rank 1, 2, 3...
    return positiveList.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }, [companies, timeFilter, periodMetrics]);

  // Filtered by sector and search query
  const filteredGainers = useMemo(() => {
    return gainersList.filter(company => {
      const matchesSector = selectedSector === 'All Sectors' || company.sector.toLowerCase() === selectedSector.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        company.name.toLowerCase().includes(q) || 
        company.symbol.toLowerCase().includes(q) ||
        company.sector.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [gainersList, selectedSector, searchQuery]);

  // Derived KPI calculations (strictly positive gainers from backend data)
  const totalGainersCount = gainersList.length;
  const topGainerItem = gainersList.length > 0 ? gainersList[0] : null;

  const avgGainPct = gainersList.length > 0 
    ? Number((gainersList.reduce((sum, c) => sum + c.changePercent, 0) / gainersList.length).toFixed(2))
    : 0;

  const totalTradedVal = companies.reduce((sum, c) => sum + (c.turnoverValue || (c.currentPrice * (c.volume24h || 0))), 0);

  // Pagination Slice
  const totalPages = Math.ceil(filteredGainers.length / itemsPerPage) || 1;
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredGainers.slice(start, start + itemsPerPage);
  }, [filteredGainers, currentPage]);

  const handleExport = () => {
    if (filteredGainers.length === 0) return;
    const headers = ['#', 'Company', 'Symbol', 'Sector', 'Last Price (INR)', 'Change (INR)', 'Change %', 'Day High (INR)', 'Day Low (INR)', 'Volume (Shares)', 'Market Cap (INR)'];
    const rows = filteredGainers.map(c => [
      c.rank,
      `"${c.name}"`,
      `"${c.symbol}"`,
      `"${c.sector}"`,
      c.lastPrice.toFixed(2),
      (c.changeAmount >= 0 ? `+${c.changeAmount.toFixed(2)}` : c.changeAmount.toFixed(2)),
      `${c.changePercent >= 0 ? '+' : ''}${c.changePercent.toFixed(2)}%`,
      c.dayHigh.toFixed(2),
      c.dayLow.toFixed(2),
      c.volume,
      c.marketCap.toFixed(2)
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `top_gainers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error || companies.length === 0) {
    return (
      <div className="top-gainers-container">
        <Header placeholder="Search companies, shares, or anything..." />
        <main className="top-gainers-main" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '14px', textAlign: 'center' }}>
          <AlertCircle size={44} color="#EF4444" />
          <h2 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Top Gainers</h2>
          <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>{error || 'No market companies found.'}</p>
          <button 
            type="button" 
            className="tg-export-btn" 
            onClick={() => fetchTopGainersData(false)}
            style={{ marginTop: '12px', background: '#16A34A', color: '#FFF' }}
          >
            Retry
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="top-gainers-container">
      {/* Top Universal Header */}
      <Header placeholder="Search companies, shares, or anything..." />

      <main className="top-gainers-main">
        {/* Title & Filters Row */}
        <div className="tg-header-row">
          <div className="tg-title-left">
            <div className="tg-title-icon">
              <TrendingUp size={30} strokeWidth={2.6} color="#16A34A" />
            </div>
            <div className="tg-title-text">
              <h1>Top Gainers</h1>
              <p>Group companies with the highest price gains in the current market session.</p>
            </div>
          </div>

          <div className="tg-header-right">
            {/* Time Filter Tabs */}
            <div className="tg-time-pills">
              {['1D', '1W', '1M', '3M', '1Y', 'All'].map(pill => (
                <button
                  key={pill}
                  className={`tg-time-pill ${timeFilter === pill ? 'active' : ''}`}
                  onClick={() => setTimeFilter(pill)}
                  type="button"
                >
                  {pill}
                </button>
              ))}
            </div>

            {/* Sector Dropdown */}
            <div className="tg-sector-dropdown-wrap" ref={sectorDropdownRef}>
              <button 
                className="tg-sector-btn" 
                onClick={() => setIsSectorOpen(!isSectorOpen)}
                type="button"
              >
                <span>{selectedSector}</span>
                <ChevronDown size={16} color="#475569" />
              </button>

              {isSectorOpen && (
                <div className="tg-sector-menu">
                  {sectors.map(sector => (
                    <button
                      key={sector}
                      className={`tg-sector-item ${selectedSector === sector ? 'active' : ''}`}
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

        {/* 3. Metric KPI Cards */}
        <div className="tg-metrics-grid">
          {/* Card 1: Total Gainers */}
          <div className="tg-metric-card">
            <div className="tg-metric-icon-box green">
              <BarChart2 size={24} strokeWidth={2.4} />
            </div>
            <div className="tg-metric-content">
              <span className="tg-metric-title">Total Gainers</span>
              <span className="tg-metric-value">{totalGainersCount}</span>
              <div className="tg-metric-sub">
                <span className="tg-trend-green">
                  <ArrowUp size={13} strokeWidth={3} />
                  Active session
                </span>
                <span className="tg-sub-label">of {companies.length} companies</span>
              </div>
            </div>
          </div>

          {/* Card 2: Top Gainer */}
          <div className="tg-metric-card">
            <div className="tg-metric-icon-box gold">
              <Trophy size={24} strokeWidth={2.2} />
            </div>
            <div className="tg-metric-content">
              <span className="tg-metric-title">Top Gainer</span>
              <span className="tg-metric-value company-name" title={topGainerItem ? topGainerItem.name : '—'}>
                {topGainerItem ? topGainerItem.name : '—'}
              </span>
              <div className="tg-metric-sub">
                <span className="tg-trend-green">
                  <ArrowUp size={13} strokeWidth={3} />
                  {topGainerItem ? `+${topGainerItem.changePercent.toFixed(2)}%` : '0.00%'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Avg. Gain */}
          <div className="tg-metric-card">
            <div className="tg-metric-icon-box teal">
              <TrendingUp size={24} strokeWidth={2.4} />
            </div>
            <div className="tg-metric-content">
              <span className="tg-metric-title">Avg. Gain</span>
              <span className="tg-metric-value highlight-green">{avgGainPct > 0 ? `+${avgGainPct.toFixed(2)}%` : '0.00%'}</span>
            </div>
          </div>

          {/* Card 4: Total Traded Value */}
          <div className="tg-metric-card">
            <div className="tg-metric-icon-box purple">
              <BarChart3 size={24} strokeWidth={2.4} />
            </div>
            <div className="tg-metric-content">
              <span className="tg-metric-title">Total Traded Value</span>
              <span className="tg-metric-value">{formatCurrency(totalTradedVal)}</span>
              <div className="tg-metric-sub">
                <span className="tg-trend-green">
                  Live Market Volume
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Main Table Card */}
        <div className="tg-table-card">
          <div className="tg-table-header">
            <h2 className="tg-table-title">Top Gainers – All Companies</h2>
            
            <div className="tg-table-actions">
              <div className="tg-search-wrapper">
                <Search size={16} className="tg-search-icon" />
                <input 
                  type="text" 
                  placeholder="Search company..." 
                  className="tg-search-input"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <button className="tg-export-btn" onClick={handleExport} type="button">
                <Download size={15} />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="tg-table-responsive" ref={tableRef} onWheel={handleTableWheel}>
            <table className="tg-companies-table">
              <thead>
                <tr>
                  <th className="tg-th-num">#</th>
                  <th>Company</th>
                  <th>Sector</th>
                  <th>Last Price (₹)</th>
                  <th>Change (₹)</th>
                  <th>Change %</th>
                  <th>Day High (₹)</th>
                  <th>Day Low (₹)</th>
                  <th>Volume (Shares)</th>
                  <th>Market Cap (₹)</th>
                  <th className="tg-th-action">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCompanies.length > 0 ? (
                  paginatedCompanies.map((company) => {
                    const isPositive = company.changeAmount >= 0;
                    return (
                      <tr key={company.companyId} className="tg-table-row">
                        <td className="tg-cell-num">{company.rank}</td>
                        <td>
                          <div className="tg-company-cell">
                            <div className="tg-company-logo">
                              {company.logoUrl ? (
                                <img 
                                  src={company.logoUrl} 
                                  alt={company.name} 
                                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} 
                                />
                              ) : (
                                <div style={{ 
                                  width: '28px', 
                                  height: '28px', 
                                  borderRadius: '50%', 
                                  background: '#1E3A8A', 
                                  color: '#FFF', 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'center', 
                                  fontWeight: 700, 
                                  fontSize: '11px' 
                                }}>
                                  {company.symbol ? company.symbol.substring(0, 2) : 'CO'}
                                </div>
                              )}
                            </div>
                            <span 
                              className="tg-company-name"
                              onClick={() => navigate('/company-details', { state: { companyId: company.companyId, symbol: company.symbol } })}
                              style={{ cursor: 'pointer' }}
                            >
                              {company.name}
                            </span>
                          </div>
                        </td>
                        <td className="tg-cell-sector">{company.sector}</td>
                        <td className="tg-cell-price">{company.lastPrice.toFixed(2)}</td>
                        <td className="tg-cell-change-val" style={{ color: isPositive ? '#16A34A' : '#DC2626' }}>
                          {isPositive ? `+${company.changeAmount.toFixed(2)}` : company.changeAmount.toFixed(2)}
                        </td>
                        <td>
                          <span className="tg-change-pill" style={{ background: isPositive ? '#DCFCE7' : '#FEE2E2', color: isPositive ? '#16A34A' : '#DC2626' }}>
                            <ArrowUp size={12} strokeWidth={2.8} style={{ transform: isPositive ? 'none' : 'rotate(180deg)' }} />
                            {isPositive ? `+${company.changePercent.toFixed(2)}%` : `${company.changePercent.toFixed(2)}%`}
                          </span>
                        </td>
                        <td>{company.dayHigh.toFixed(2)}</td>
                        <td>{company.dayLow.toFixed(2)}</td>
                        <td>{formatNumber(company.volume)}</td>
                        <td>{formatCurrency(company.marketCap)}</td>
                        <td className="tg-cell-action">
                          <button 
                            className="tg-trade-btn"
                            onClick={() => navigate('/trade', { state: { companyId: company.companyId, symbol: company.symbol, price: company.lastPrice } })}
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
                    <td colSpan={11} className="tg-no-results">
                      {searchQuery
                        ? `No gainers found matching "${searchQuery}".`
                        : 'No gainers available for this time period.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 5. Pagination Footer */}
          <div className="tg-table-footer">
            <span className="tg-showing-text">
              Showing {filteredGainers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, filteredGainers.length)} of {filteredGainers.length} companies
            </span>
            <div className="tg-pagination">
              <button 
                className="tg-page-btn" 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1} 
                type="button"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button 
                  key={i + 1}
                  className={`tg-page-btn ${currentPage === i + 1 ? 'active' : ''}`} 
                  onClick={() => setCurrentPage(i + 1)}
                  type="button"
                >
                  {i + 1}
                </button>
              ))}
              <button 
                className="tg-page-btn" 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages} 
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

export default TopGainers;