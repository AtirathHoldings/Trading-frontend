import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  ChevronDown,
  Building2,
  PieChart,
  Coins,
  History,
  BookOpen,
  BarChart2,
  FileText,
  Files,
  Users
} from 'lucide-react';
import '../../style/internalmarketstyle/GroupCompanies.css';
import logoFull from '../../assets/images/logo-full.png';
import Header from '../../components/Header';
import {
  formatInrCurrency,
  getMarketAuthHeaders,
  marketFetch,
  type OhlcCandlePoint,
  unwrapApiData,
} from './marketApi';

// Interface Definitions for Group Companies
export interface MarketCompany {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  description?: string;
  status?: string;
  headquarters?: string;
  websiteUrl?: string;
  logoUrl?: string | null;
  issuedShares?: number;
  availableShares?: number;
  currentPrice: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  closePrice?: number;
  previousClose?: number;
  priceChange?: number;
  priceChangePercentage?: number;
  isPositiveChange?: boolean;
  high52Week?: number;
  low52Week?: number;
  dayHigh?: number;
  dayLow?: number;
  volumeShares?: number;
  volume24h?: number;
  turnoverValue?: number;
  marketCap?: string | number;
  isWatchlisted?: boolean;
}

export interface MarketActivitySummary {
  totalTrades?: number;
  totalTradesCount?: number;
  totalTradedValue: number;
  formattedTotalTradedValue?: string;
  activeCompaniesCount: number;
  todayTradesCount?: number;
  todayTradedValue?: number;
  marketStatus?: string;
}

const getStoredWatchlist = (): number[] => {
  try {
    const raw = localStorage.getItem('user_watchlist_ids');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStoredWatchlist = (ids: number[]) => {
  try {
    localStorage.setItem('user_watchlist_ids', JSON.stringify(Array.from(new Set(ids))));
    window.dispatchEvent(new Event('watchlistUpdated'));
  } catch (e) {
    console.warn('Failed to save watchlist to localStorage:', e);
  }
};

const formatCurrency = formatInrCurrency;

const buildSparklinePoints = (closes: number[]): string => {
  if (closes.length < 2) return '0,10 40,10';
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min;
  return closes
    .map((price, idx) => {
      const x = (idx / (closes.length - 1)) * 40;
      const y = span > 0 ? 18 - ((price - min) / span) * 16 : 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
};

const GroupCompanies: React.FC = () => {
  const navigate = useNavigate();

  // API State
  const [companies, setCompanies] = useState<MarketCompany[]>([]);
  const [sectors, setSectors] = useState<string[]>(['All']);
  const [activitySummary, setActivitySummary] = useState<MarketActivitySummary | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'marketCap' | 'priceAsc' | 'priceDesc' | 'name' | 'change'>('marketCap');
  const [sparklines, setSparklines] = useState<Record<number, string>>({});

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close sector dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const companyIdsKey = companies.map((c) => c.companyId).join(',');

  // Fetch real intraday price points for company row sparklines
  useEffect(() => {
    if (!companyIdsKey) return;
    let cancelled = false;
    const ids = companyIdsKey
      .split(',')
      .map((v) => Number(v))
      .filter((n) => n > 0);

    const loadSparklines = async () => {
      try {
        const results = await Promise.allSettled(
          ids.map((id) =>
            marketFetch(`/market/companies/${id}/price-history?intervalType=INTRADAY`).then((r) =>
              r.ok ? r.json() : null
            )
          )
        );
        if (cancelled) return;
        const next: Record<number, string> = {};
        results.forEach((res, idx) => {
          const cid = ids[idx];
          if (res.status === 'fulfilled' && res.value) {
            const raw = unwrapApiData<OhlcCandlePoint[]>(res.value, []);
            if (Array.isArray(raw) && raw.length > 0) {
              const sorted = [...raw].sort(
                (a, b) => new Date(a.priceTime).getTime() - new Date(b.priceTime).getTime()
              );
              const latestTs = new Date(sorted[sorted.length - 1].priceTime).getTime();
              const sessionCutoff = latestTs - 36 * 60 * 60 * 1000;
              const sessionCandles = sorted.filter(
                (pt) => new Date(pt.priceTime).getTime() >= sessionCutoff
              );
              const usable = sessionCandles.length > 0 ? sessionCandles : sorted;
              const closes = usable
                .map((pt) => Number(pt.closePrice))
                .filter((p) => Number.isFinite(p) && p > 0);
              next[cid] = buildSparklinePoints(closes);
            }
          }
        });
        setSparklines(next);
      } catch (err) {
        console.error('Failed to retrieve sparkline series:', err);
      }
    };

    loadSparklines();
    return () => {
      cancelled = true;
    };
  }, [companyIdsKey]);

  // Fetch Companies, Sectors & Activity Summary on mount + periodic live refresh
  useEffect(() => {
    let isMounted = true;
    const loadGroupCompanies = async (silent = false) => {
      try {
        const hasAuth = Boolean(getMarketAuthHeaders()['Authorization']);

        const [compRes, secRes, summaryRes, watchlistRes] = await Promise.allSettled([
          marketFetch('/market/companies').then((r) => (r.ok ? r.json() : null)),
          marketFetch('/market/companies/sectors').then((r) => (r.ok ? r.json() : null)),
          marketFetch('/market/trades/activity-summary').then((r) => (r.ok ? r.json() : null)),
          hasAuth
            ? marketFetch('/market/watchlist').then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
        ]);

        if (!isMounted) return;

        const watchlistedCompanyIds = new Set<number>(getStoredWatchlist());
        if (hasAuth && watchlistRes.status === 'fulfilled' && watchlistRes.value) {
          watchlistedCompanyIds.clear();
          const list = unwrapApiData<any[]>(watchlistRes.value, []);
          if (Array.isArray(list)) {
            list.forEach((item: any) => {
              const id = typeof item === 'number'
                ? item
                : (item.companyId || item.company?.companyId || item.id);
              if (id) watchlistedCompanyIds.add(Number(id));
            });
            saveStoredWatchlist(Array.from(watchlistedCompanyIds));
          }
        }

        let compList: MarketCompany[] = [];
        if (compRes.status === 'fulfilled' && compRes.value) {
          const raw = unwrapApiData<any[]>(compRes.value, []);
          compList = raw.map((c: any) => ({
            ...c,
            isWatchlisted: Boolean(c.isWatchlisted) || watchlistedCompanyIds.has(c.companyId),
            priceChange: c.priceChange ?? ((c.currentPrice && (c.previousClose ?? c.openPrice)) ? Number((c.currentPrice - (c.previousClose ?? c.openPrice)).toFixed(2)) : 0),
            priceChangePercentage: c.priceChangePercentage ?? ((c.currentPrice && (c.previousClose ?? c.openPrice) && (c.previousClose ?? c.openPrice) > 0) ? Number((((c.currentPrice - (c.previousClose ?? c.openPrice)) / (c.previousClose ?? c.openPrice)) * 100).toFixed(2)) : 0),
            isPositiveChange: c.isPositiveChange ?? ((c.currentPrice ?? 0) >= (c.previousClose ?? c.openPrice ?? 0)),
          }));
        }

        if (compList.length > 0 || !silent) {
          setCompanies(compList);
        }
        if (!silent && compList.length > 0) {
          const preferred = compList[0];
          setSelectedCompanyId(preferred.companyId);
        }

        let secList: string[] = [];
        if (secRes.status === 'fulfilled' && secRes.value) {
          secList = unwrapApiData<string[]>(secRes.value, []);
        }

        if (secList && secList.length > 0) {
          setSectors(['All', ...secList]);
        } else if (compList.length > 0) {
          const extracted = Array.from(new Set(compList.map((c) => c.sector).filter(Boolean)));
          setSectors(['All', ...extracted]);
        }

        if (summaryRes.status === 'fulfilled' && summaryRes.value) {
          setActivitySummary(unwrapApiData(summaryRes.value, null));
        }
      } catch (err) {
        console.error('Failed to load group companies:', err);
      }
    };

    loadGroupCompanies(false);
    const interval = window.setInterval(() => loadGroupCompanies(true), 6000);
    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const getCompanyChangePercentage = (comp: MarketCompany) => {
    if (comp.priceChangePercentage !== undefined && comp.priceChangePercentage !== 0) {
      return comp.priceChangePercentage;
    }
    const base = comp.previousClose ?? comp.openPrice;
    if (base && base > 0 && comp.currentPrice !== undefined) {
      return ((comp.currentPrice - base) / base) * 100;
    }
    return 0;
  };

  const getMarketCapValue = (comp: MarketCompany): number => {
    if (typeof comp.marketCap === 'number') return comp.marketCap;
    if (typeof comp.marketCap === 'string') {
      const parsed = parseFloat(comp.marketCap);
      if (!isNaN(parsed)) return parsed;
    }
    const issued = comp.issuedShares ?? 0;
    return Number(((comp.currentPrice * issued) / 10000000).toFixed(1));
  };

  const getSectorCount = (sector: string) => {
    if (sector === 'All') return companies.length;
    return companies.filter(c => c.sector?.toLowerCase() === sector.toLowerCase()).length;
  };

  // Filtered and Sorted Companies
  const filteredCompanies = companies
    .filter(company => {
      const matchesFilter = activeFilter === 'All' || company.sector?.toLowerCase() === activeFilter.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || 
        company.companyName?.toLowerCase().includes(q) || 
        company.symbol?.toLowerCase().includes(q) ||
        company.companyCode?.toLowerCase().includes(q) ||
        company.sector?.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'marketCap') return getMarketCapValue(b) - getMarketCapValue(a);
      if (sortBy === 'priceDesc') return b.currentPrice - a.currentPrice;
      if (sortBy === 'priceAsc') return a.currentPrice - b.currentPrice;
      if (sortBy === 'change') return getCompanyChangePercentage(b) - getCompanyChangePercentage(a);
      if (sortBy === 'name') return a.companyName.localeCompare(b.companyName);
      return 0;
    });

  // Ensure selectedCompanyId is valid
  useEffect(() => {
    if (filteredCompanies.length > 0 && !filteredCompanies.find(c => c.companyId === selectedCompanyId)) {
      setSelectedCompanyId(filteredCompanies[0].companyId);
    }
  }, [activeFilter, searchQuery, filteredCompanies, selectedCompanyId]);

  const selectedCompany = filteredCompanies.find(c => c.companyId === selectedCompanyId) || 
    companies.find(c => c.companyId === selectedCompanyId) || 
    filteredCompanies[0] || 
    companies[0] || 
    null;

  const getLogoColor = (idx: number) => {
    const colors = ['bg-dark-blue', 'bg-blue', 'bg-light-blue', 'bg-green', 'bg-purple', 'bg-orange'];
    return colors[idx % colors.length];
  };

  return (
    <div className="gc-container">
      {/* Top Header */}
      <Header placeholder="Search companies, sectors, or keywords..." />

      <main className="gc-main">
        {/* Title Area */}
        <div className="gc-title-area">
          <h1>Group Companies</h1>
          <p>Explore and trade shares of Atirath Group companies.</p>
        </div>

        {/* KPI Cards — 100% Live Backend Driven */}
        <div className="gc-kpi-grid">
          <div className="gc-kpi-card">
            <div className="gc-kpi-icon blue">
              <Building2 size={20} color="#1A56DB" />
            </div>
            <div className="gc-kpi-content">
              <span className="gc-kpi-label">Total Companies</span>
              <span className="gc-kpi-value">
                {companies.length}
              </span>
              <span className="gc-kpi-subtext">
                {sectors.length > 1 ? `Across ${sectors.length - 1} sectors` : 'Live market catalog'}
              </span>
            </div>
          </div>

          <div className="gc-kpi-card">
            <div className="gc-kpi-icon blue">
              <PieChart size={20} color="#1A56DB" />
            </div>
            <div className="gc-kpi-content">
              <span className="gc-kpi-label">Active Companies</span>
              <span className="gc-kpi-value">
                {activitySummary?.activeCompaniesCount ?? companies.filter(c => (c.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length}
              </span>
              <span className="gc-kpi-subtext">
                {companies.length > 0
                  ? `${Math.round(((activitySummary?.activeCompaniesCount ?? companies.filter(c => (c.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length) / companies.length) * 100)}% active`
                  : '0% active'}
              </span>
            </div>
          </div>

          <div className="gc-kpi-card">
            <div className="gc-kpi-icon green">
              <Users size={20} color="#10B981" />
            </div>
            <div className="gc-kpi-content">
              <span className="gc-kpi-label">Total Investors</span>
              <span className="gc-kpi-value">
                {Number((activitySummary as { activeInvestorsCount?: number; activeInvestors?: number } | null)?.activeInvestorsCount ?? (activitySummary as { activeInvestors?: number } | null)?.activeInvestors ?? 0).toLocaleString('en-IN')}
              </span>
              <span className={`gc-kpi-subtext ${Number((activitySummary as { activeInvestorsChangePercentage?: number } | null)?.activeInvestorsChangePercentage ?? 0) >= 0 ? 'positive' : 'negative'}`}>
                {`${Number((activitySummary as { activeInvestorsChangePercentage?: number } | null)?.activeInvestorsChangePercentage ?? 0) >= 0 ? '↑ +' : '↓ '}${Number((activitySummary as { activeInvestorsChangePercentage?: number } | null)?.activeInvestorsChangePercentage ?? 0).toFixed(2)}% vs last month`}
              </span>
            </div>
          </div>

          <div className="gc-kpi-card">
            <div className="gc-kpi-icon green">
              <Coins size={20} color="#10B981" />
            </div>
            <div className="gc-kpi-content">
              <span className="gc-kpi-label">Total Market Value</span>
              <span className="gc-kpi-value">
                {formatCurrency(
                  companies.reduce((sum, c) => sum + Number((c as { marketCap?: number }).marketCap ?? 0), 0) ||
                    activitySummary?.totalTradedValue ||
                    0
                )}
              </span>
              <span className={`gc-kpi-subtext ${Number((activitySummary as { marketValueChangePercentage?: number; tradedValueChangePercentage?: number } | null)?.marketValueChangePercentage ?? (activitySummary as { tradedValueChangePercentage?: number } | null)?.tradedValueChangePercentage ?? 0) >= 0 ? 'positive' : 'negative'}`}>
                {`${Number((activitySummary as { marketValueChangePercentage?: number; tradedValueChangePercentage?: number } | null)?.marketValueChangePercentage ?? (activitySummary as { tradedValueChangePercentage?: number } | null)?.tradedValueChangePercentage ?? 0) >= 0 ? '↑ +' : '↓ '}${Number((activitySummary as { marketValueChangePercentage?: number; tradedValueChangePercentage?: number } | null)?.marketValueChangePercentage ?? (activitySummary as { tradedValueChangePercentage?: number } | null)?.tradedValueChangePercentage ?? 0).toFixed(2)}% vs last month`}
              </span>
            </div>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="gc-filters-row">
          <div className="gc-filters-left">
            <div className="custom-dropdown-container" ref={dropdownRef}>
              <button 
                className="custom-dropdown-btn"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
              >
                {activeFilter === 'All' ? 'All Companies' : activeFilter} ({getSectorCount(activeFilter)})
                <ChevronDown size={14} className={`dropdown-icon ${isFilterOpen ? 'open' : ''}`} />
              </button>
              {isFilterOpen && (
                <div className="custom-dropdown-menu">
                  {sectors.map(sector => (
                    <div 
                      key={sector} 
                      className={`dropdown-item ${activeFilter === sector ? 'active' : ''}`}
                      onClick={() => {
                        setActiveFilter(sector);
                        setIsFilterOpen(false);
                      }}
                    >
                      {sector === 'All' ? 'All Companies' : sector} ({getSectorCount(sector)})
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="gc-filters-right">
            <div className="search-small">
              <Search size={14} color="#94A3B8" />
              <input 
                type="text" 
                placeholder="Search companies by name, symbol, sector..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="dropdown" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{ 
                  border: 'none', 
                  background: 'transparent', 
                  color: '#334155', 
                  fontSize: '0.85rem', 
                  fontWeight: 600, 
                  outline: 'none', 
                  cursor: 'pointer',
                  paddingRight: '18px',
                  appearance: 'none',
                  WebkitAppearance: 'none'
                }}
              >
                <option value="marketCap">Sort by: Market Cap</option>
                <option value="priceDesc">Sort by: Price (High to Low)</option>
                <option value="priceAsc">Sort by: Price (Low to High)</option>
                <option value="change">Sort by: Change %</option>
                <option value="name">Sort by: Name (A-Z)</option>
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: 0, pointerEvents: 'none', color: '#64748B' }} />
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="gc-content-grid">
          {/* Left Table Section */}
          <div className="gc-table-section card">
            <div className="table-responsive">
              <table className="gc-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Current<br/>Price<br/>(₹)</th>
                    <th>Change</th>
                    <th>52W<br/>High</th>
                    <th>52W<br/>Low</th>
                    <th>Issued<br/>Shares</th>
                    <th>Available<br/>Shares</th>
                    <th>Market<br/>Cap<br/>(₹ Cr)</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanies.length > 0 ? (
                    filteredCompanies.map((company, index) => {
                      const changePct = getCompanyChangePercentage(company);
                      const isUp = changePct >= 0;
                      const high = company.high52Week ?? company.highPrice ?? company.currentPrice;
                      const low = company.low52Week ?? company.lowPrice ?? company.currentPrice;
                      const issued = company.issuedShares ?? 0;
                      const available = company.availableShares ?? 0;
                      const mCap = getMarketCapValue(company);

                      return (
                        <tr 
                          key={company.companyId || company.symbol || index} 
                          onClick={() => setSelectedCompanyId(company.companyId)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="text-gray">{index + 1}</td>
                          <td>
                            <div className="company-cell" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div className={`c-logo ${getLogoColor(index)}`} style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '12px' }}>
                                {company.companyName ? company.companyName.charAt(0) : 'C'}
                              </div>

                              <div className="company-name-code">
                                <span className="c-name">{company.companyName}</span>
                                <span className="c-code">{company.symbol || company.companyCode}</span>
                              </div>
                            </div>
                          </td>
                          <td className="text-gray">{company.sector}</td>
                          <td className="fw-600">
                            <span className="price-black">{company.currentPrice.toFixed(2)}</span>
                          </td>
                          <td>
                            <div className="change-cell">
                              <span className={isUp ? 'positive' : 'negative'}>
                                {isUp ? '+' : ''}{changePct.toFixed(2)}%
                              </span>
                              {/* Sparkline */}
                              <svg width="40" height="20" viewBox="0 0 40 20" className="sparkline">
                                <polyline
                                  points={sparklines[company.companyId] || '0,10 40,10'}
                                  fill="none"
                                  stroke={isUp ? '#10B981' : '#EF4444'}
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          </td>
                          <td className="fw-500">{high.toFixed(2)}</td>
                          <td className="fw-500">{low.toFixed(2)}</td>
                          <td className="fw-500">{issued.toLocaleString('en-IN')}</td>
                          <td className="fw-500">{available.toLocaleString('en-IN')}</td>
                          <td className="fw-500">{mCap.toFixed(1)}</td>
                          <td><span className="status-badge active">{company.status || 'Active'}</span></td>
                          <td>
                            <div className="action-cell">
                              <button 
                                className="btn-view-outline" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/company-details', { 
                                    state: { 
                                      companyId: company.companyId, 
                                      symbol: company.symbol, 
                                      companyName: company.companyName, 
                                      activeTab: 'Overview' 
                                    } 
                                  });
                                }}
                              >
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={12} className="text-center py-8" style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>
                        No companies found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Horizontal Quick Links Section */}
          <div className="gc-horizontal-quick-links card">
            <div className="ql-header-row">
              <h3 className="ql-title">Quick Links</h3>
            </div>

            <div className="ql-horizontal-grid">
              {/* 1. Market Chart */}
              <button 
                type="button"
                className="ql-h-card"
                onClick={() => {
                  const target = selectedCompany || companies[0];
                  if (target) {
                    navigate('/company-details', { 
                      state: { 
                        companyId: target.companyId, 
                        symbol: target.symbol, 
                        companyName: target.companyName, 
                        activeTab: 'Market & Chart' 
                      } 
                    });
                  }
                }}
              >
                <div className="ql-h-icon blue">
                  <BarChart2 size={16} />
                </div>
                <span className="ql-h-label">Market Chart</span>
              </button>

              {/* 2. Order Book */}
              <button 
                type="button"
                className="ql-h-card"
                onClick={() => {
                  const target = selectedCompany || companies[0];
                  if (target) {
                    navigate('/company-details', { 
                      state: { 
                        companyId: target.companyId, 
                        symbol: target.symbol, 
                        companyName: target.companyName, 
                        activeTab: 'Order Book' 
                      } 
                    });
                  }
                }}
              >
                <div className="ql-h-icon green">
                  <BookOpen size={16} />
                </div>
                <span className="ql-h-label">Order Book</span>
              </button>

              {/* 3. Recent Trades */}
              <button 
                type="button"
                className="ql-h-card"
                onClick={() => {
                  const target = selectedCompany || companies[0];
                  if (target) {
                    navigate('/company-details', { 
                      state: { 
                        companyId: target.companyId, 
                        symbol: target.symbol, 
                        companyName: target.companyName, 
                        activeTab: 'Recent Trades' 
                      } 
                    });
                  }
                }}
              >
                <div className="ql-h-icon purple">
                  <History size={16} />
                </div>
                <span className="ql-h-label">Recent Trades</span>
              </button>

              {/* 4. Fundamentals */}
              <button 
                type="button"
                className="ql-h-card"
                onClick={() => {
                  const target = selectedCompany || companies[0];
                  if (target) {
                    navigate('/company-details', { 
                      state: { 
                        companyId: target.companyId, 
                        symbol: target.symbol, 
                        companyName: target.companyName, 
                        activeTab: 'Fundamentals' 
                      } 
                    });
                  }
                }}
              >
                <div className="ql-h-icon amber">
                  <FileText size={16} />
                </div>
                <span className="ql-h-label">Fundamentals</span>
              </button>

              {/* 5. Company Documents */}
              <button 
                type="button"
                className="ql-h-card ql-card-wide"
                onClick={() => {
                  const target = selectedCompany || companies[0];
                  if (target) {
                    navigate('/company-details', { 
                      state: { 
                        companyId: target.companyId, 
                        symbol: target.symbol, 
                        companyName: target.companyName, 
                        activeTab: 'Company Documents' 
                      } 
                    });
                  }
                }}
              >
                <div className="ql-h-icon teal">
                  <Files size={16} />
                </div>
                <span className="ql-h-label">Company Documents</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GroupCompanies;