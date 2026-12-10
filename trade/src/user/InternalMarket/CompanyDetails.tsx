import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, ArrowLeftRight,
  Database, FileText,
  PieChart, MapPin, Globe, Calendar, CheckCircle2, BarChart2, Star, Maximize, X,
  ChevronDown, AlertCircle, Search, Check
} from 'lucide-react';

import '../../style/internalmarketstyle/CompanyDetails.css';
import logoIcon from '../../assets/images/logo-icon.png';
import logoFull from '../../assets/images/logo-full.png';
import Header from '../../components/Header';
import MarketAndChart from './MarketAndChart';
import OrderBookTab from './OrderBookTab';
import RecentTradesTab from './RecentTradesTab';
import FundamentalsTab from './FundamentalsTab';
import CompanyDocumentsTab from './CompanyDocumentsTab';

import { 
  PieChart as RePieChart, Pie, Cell,
  BarChart, Bar, Legend, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';

import ReactApexChart from 'react-apexcharts';
import {
  buildOhlcChartSeries,
  formatIndianNumber,
  formatInrCurrency,
  getMarketAuthHeaders,
  mapPeriodToIntervalType,
  marketFetch,
  unwrapApiData,
} from './marketApi';

// Interface Definitions mapped to backend CompanyOverviewDto & DB Tables
export interface LeadershipMember {
  leadershipId: number;
  personName: string;
  designation: string;
  displayOrder?: number;
}

export interface KeyHighlight {
  highlightId: number;
  highlightText: string;
  displayOrder?: number;
}

export interface ShareholdingItem {
  shareholdingId: number;
  holderCategory: string;
  sharesHeld: number;
  percentage: number;
  asOfDate?: string;
}

export interface QuarterlyFinancial {
  financialId: number;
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
  netProfit: number;
}

export interface AnnouncementItem {
  announcementId?: number;
  title: string;
  announcementDate: string;
  category?: string;
}

export interface PriceHistoryItem {
  priceHistoryId?: number;
  priceTime: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volumeShares?: number;
  turnoverValue?: number;
}

export interface CompanyOverviewDto {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  description?: string;
  status?: string;
  foundedDate?: string;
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
  high52Week?: number | null;
  low52Week?: number | null;
  volume24h?: number;
  volumeShares?: number;
  turnoverValue?: number;
  isWatchlisted?: boolean;
  leadership?: LeadershipMember[];
  highlights?: KeyHighlight[];
  shareholding?: ShareholdingItem[];
  quarterlyFinancials?: QuarterlyFinancial[];
  annualFinancials?: AnnualFinancial[];
  recentAnnouncements?: AnnouncementItem[];
  documents?: any[];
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
const formatNumber = formatIndianNumber;

const getInitials = (name?: string): string => {
  if (!name) return 'CO';
  const clean = name.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s+/i, '').trim();
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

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

const AVATAR_BG_CLASSES = ['bg-dark-blue', 'bg-light-blue', 'bg-light-purple'];

const CompanyDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation params
  const initialTab = location.state?.activeTab || 'Overview';
  const initialCompanyId = Number(location.state?.companyId) || 0;

  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number>(initialCompanyId);
  const [company, setCompany] = useState<CompanyOverviewDto | null>(null);
  const [allCompanies, setAllCompanies] = useState<any[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Chart state
  const [chartPeriod, setChartPeriod] = useState('1D');
  const [chartType, setChartType] = useState<string>('All');
  const [isChartExpanded, setIsChartExpanded] = useState(false);

  // Financial toggle: Annual vs Quarterly
  const [financialMode, setFinancialMode] = useState<'Annual' | 'Quarterly'>('Annual');

  // Sync tab if passed via location.state
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (location.state?.companyId && Number(location.state.companyId) !== selectedCompanyId) {
      setSelectedCompanyId(Number(location.state.companyId));
    }
  }, [location.state]);

  // Load Company Overview directly from Backend API
  const fetchCompanyData = useCallback(async () => {
    setError(null);
    try {
      const hasAuth = Boolean(getMarketAuthHeaders()['Authorization']);
      const intervalType = mapPeriodToIntervalType(chartPeriod);

      const [overviewRes, companiesRes, historyRes, watchlistRes] = await Promise.allSettled([
        selectedCompanyId > 0
          ? marketFetch(`/market/companies/${selectedCompanyId}`).then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
          : Promise.resolve(null),
        marketFetch('/market/companies').then(r => r.ok ? r.json() : null),
        selectedCompanyId > 0
          ? marketFetch(`/market/companies/${selectedCompanyId}/price-history?intervalType=${encodeURIComponent(intervalType)}`).then(r => r.ok ? r.json() : null)
          : Promise.resolve(null),
        hasAuth
          ? marketFetch('/market/watchlist').then(r => r.ok ? r.json() : null)
          : Promise.resolve(null)
      ]);

      // Resolve live watchlist IDs from backend (source of truth when authenticated)
      const watchlistedCompanyIds = new Set<number>(hasAuth ? [] : getStoredWatchlist());

      if (hasAuth && watchlistRes.status === 'fulfilled' && watchlistRes.value) {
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

      let companiesList: any[] = [];
      if (companiesRes.status === 'fulfilled' && companiesRes.value) {
        companiesList = unwrapApiData<any[]>(companiesRes.value, []);
        setAllCompanies(companiesList);
      }

      if (overviewRes.status === 'fulfilled' && overviewRes.value) {
        const data: CompanyOverviewDto = unwrapApiData<CompanyOverviewDto>(overviewRes.value, {} as CompanyOverviewDto);
        const isWatchlisted = hasAuth
          ? (Boolean(data.isWatchlisted) || watchlistedCompanyIds.has(data.companyId))
          : watchlistedCompanyIds.has(data.companyId);
        setCompany({ ...data, isWatchlisted });
      } else if (companiesList.length > 0) {
        const stateSymbol = (location.state?.symbol || '').toString().toUpperCase();
        const match = stateSymbol
          ? companiesList.find((c: any) => (c.symbol || '').toUpperCase() === stateSymbol)
          : null;
        const fallbackId = Number(match?.companyId || companiesList[0]?.companyId);
        if (fallbackId && fallbackId !== selectedCompanyId) {
          setSelectedCompanyId(fallbackId);
          return;
        }
        throw new Error('Could not retrieve company overview from API.');
      } else {
        throw new Error('Could not retrieve company overview from API.');
      }

      if (historyRes.status === 'fulfilled' && historyRes.value) {
        setPriceHistory(unwrapApiData<PriceHistoryItem[]>(historyRes.value, []));
      }
    } catch (err: any) {
      console.error('Failed to fetch company details from backend:', err);
      setError(err?.message || 'Failed to load company details.');
    }
  }, [selectedCompanyId]);

  useEffect(() => {
    fetchCompanyData();
  }, [fetchCompanyData]);

  // Reload OHLC candles directly from backend when timeframe pill changes
  useEffect(() => {
    let isMounted = true;
    const loadTimeframeHistory = async () => {
      try {
        const intervalType = mapPeriodToIntervalType(chartPeriod);
        const res = await marketFetch(`/market/companies/${selectedCompanyId}/price-history?intervalType=${encodeURIComponent(intervalType)}`);
        if (res.ok && isMounted) {
          const body = await res.json();
          setPriceHistory(unwrapApiData<PriceHistoryItem[]>(body, []));
        }
      } catch (err) {
        console.warn('Price history interval fetch error:', err);
      }
    };
    loadTimeframeHistory();
    return () => {
      isMounted = false;
    };
  }, [selectedCompanyId, chartPeriod]);

  // Close company switcher dropdown on outside click or Escape key
  useEffect(() => {
    if (!isCompanyDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        companyDropdownRef.current &&
        !companyDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCompanyDropdownOpen(false);
        setCompanySearch('');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCompanyDropdownOpen(false);
        setCompanySearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCompanyDropdownOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isCompanyDropdownOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isCompanyDropdownOpen]);

  const filteredCompanies = allCompanies.filter((c: any) => {
    if (!companySearch.trim()) return true;
    const q = companySearch.toLowerCase().trim();
    const nameMatch = c.companyName?.toLowerCase().includes(q);
    const symbolMatch = c.symbol?.toLowerCase().includes(q);
    const sectorMatch = c.sector?.toLowerCase().includes(q);
    return Boolean(nameMatch || symbolMatch || sectorMatch);
  });

  // Watchlist Toggle with live API and persistent local synchronization
  const handleToggleWatchlist = async () => {
    if (!company) return;
    const newStatus = !company.isWatchlisted;
    const rollback = () => {
      setCompany(prev => prev ? { ...prev, isWatchlisted: !newStatus } : null);
      const revertSet = new Set<number>(getStoredWatchlist());
      if (!newStatus) revertSet.add(company.companyId);
      else revertSet.delete(company.companyId);
      saveStoredWatchlist(Array.from(revertSet));
    };

    // 1. Optimistic UI update
    setCompany(prev => prev ? { ...prev, isWatchlisted: newStatus } : null);

    const currentList = new Set<number>(getStoredWatchlist());
    if (newStatus) currentList.add(company.companyId);
    else currentList.delete(company.companyId);
    saveStoredWatchlist(Array.from(currentList));

    // 2. Call backend API with auth headers & token refresh handling
    if (!getMarketAuthHeaders()['Authorization']) {
      return;
    }
    try {
      const method = newStatus ? 'POST' : 'DELETE';
      const res = await marketFetch(`/market/watchlist/${company.companyId}`, { method });
      if (!res.ok) {
        console.warn(`Watchlist toggle returned status ${res.status}`);
        rollback();
      }
    } catch (err) {
      console.warn('Watchlist toggle failed, reverting:', err);
      rollback();
    }
  };

  const tabs = [
    'Overview', 
    'Market & Chart', 
    'Order Book', 
    'Recent Trades', 
    'Fundamentals', 
    'Company Documents'
  ];

  if (!company) {
    if (error) {
      return (
        <div className="cd-container">
          <Header />
          <main className="cd-main" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '16px', textAlign: 'center' }}>
            <AlertCircle size={48} color="#EF4444" />
            <h2 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Company Details</h2>
            <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>
              {error || 'The requested company could not be found or the server did not respond.'}
            </p>
            <button 
              type="button" 
              className="cd-btn-trade" 
              onClick={fetchCompanyData}
              style={{ marginTop: '12px' }}
            >
              Retry
            </button>
          </main>
        </div>
      );
    }
    return (
      <div className="cd-container">
        <Header />
        <main className="cd-main" style={{ minHeight: '60vh' }}>
          <div style={{ padding: '24px 32px', opacity: 0.7 }}>
            <div style={{ height: '36px', width: '260px', backgroundColor: '#E2E8F0', borderRadius: '6px', marginBottom: '14px' }} />
            <div style={{ height: '22px', width: '420px', backgroundColor: '#F1F5F9', borderRadius: '4px' }} />
          </div>
        </main>
      </div>
    );
  }

  // Calculate price change
  const priceChange = company.priceChange !== undefined && company.priceChange !== 0 
    ? company.priceChange 
    : ((company.currentPrice && company.openPrice) ? Number((company.currentPrice - company.openPrice).toFixed(2)) : 0);

  const priceChangePercentage = company.priceChangePercentage !== undefined && company.priceChangePercentage !== 0
    ? company.priceChangePercentage
    : ((company.currentPrice && company.openPrice && company.openPrice > 0) 
        ? Number((((company.currentPrice - company.openPrice) / company.openPrice) * 100).toFixed(2)) 
        : 0);

  const isPositive = priceChange >= 0;

  // Build Candle Chart data directly from backend priceHistory (or live single-point snapshot)
  const chartData = priceHistory && priceHistory.length > 0
    ? buildOhlcChartSeries(priceHistory, '#00875A', '#7A1C25', company.volumeShares || 0)
    : buildOhlcChartSeries(
        [
          {
            priceTime: new Date().toISOString(),
            openPrice: company.openPrice ?? company.previousClose ?? company.currentPrice,
            highPrice: company.highPrice ?? company.currentPrice,
            lowPrice: company.lowPrice ?? company.currentPrice,
            closePrice: company.currentPrice,
            volumeShares: company.volume24h ?? company.volumeShares ?? 0,
          },
        ],
        '#00875A',
        '#7A1C25',
        company.volumeShares || 0
      );

  // Price & Volume Bounds for clean scaling
  const allYValues = chartData.candles.flatMap(c => c.y);
  const minCandle = allYValues.length > 0 ? Math.min(...allYValues) : (company.lowPrice || company.currentPrice * 0.95);
  const maxCandle = allYValues.length > 0 ? Math.max(...allYValues) : (company.highPrice || company.currentPrice * 1.05);
  const priceMargin = (maxCandle - minCandle) * 0.08 || 2;
  const minPrice = Math.floor(minCandle - priceMargin);
  const maxPrice = Math.ceil(maxCandle + priceMargin);

  const maxVolume = chartData.volume.length > 0
    ? Math.max(...chartData.volume.map(v => v.y || 0))
    : 1000;

  const getChartConfig = () => {
    const lineData = chartData.closeSeries;

    if (chartType === 'Candlestick') {
      return {
        chartType: 'candlestick' as const,
        series: [
          { name: 'Candles', type: 'candlestick', data: chartData.candles },
          { name: 'Volume', type: 'bar', data: chartData.volume }
        ],
        stroke: {
          width: [1, 0],
          colors: ['transparent', 'transparent']
        },
        colors: ['#00E599', '#00E59980'],
        yaxis: [
          {
            seriesName: 'Candles',
            min: minPrice,
            max: maxPrice,
            tickAmount: 6,
            labels: {
              style: { colors: '#94A3B8', fontSize: '11px' },
              formatter: (val: number) => `₹ ${val.toFixed(0)}`
            }
          },
          { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 }
        ],
        legendItems: [
          { label: 'Candlestick', color: '#00E599' },
          { label: 'Volume', color: '#64748B' }
        ]
      };
    }

    if (chartType === 'Line') {
      return {
        chartType: 'line' as const,
        series: [
          { name: 'Price', type: 'line', data: lineData },
          { name: 'Volume', type: 'bar', data: chartData.volume }
        ],
        stroke: {
          width: [2.5, 0],
          curve: 'smooth' as const,
          colors: ['#00E599', 'transparent']
        },
        colors: ['#00E599', '#00E59980'],
        yaxis: [
          {
            seriesName: 'Price',
            min: minPrice,
            max: maxPrice,
            tickAmount: 6,
            labels: { 
              style: { colors: '#94A3B8', fontSize: '11px' },
              formatter: (val: number) => (val !== undefined && val !== null && !Number.isNaN(val) ? `₹ ${val.toFixed(0)}` : '')
            }
          },
          { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 }
        ],
        legendItems: [
          { label: 'Price (Line)', color: '#00E599' },
          { label: 'Volume', color: '#64748B' }
        ]
      };
    }

    if (chartType === 'Bar') {
      return {
        chartType: 'bar' as const,
        series: [
          { name: 'Price', type: 'bar', data: lineData }
        ],
        stroke: {
          width: [0],
          colors: ['transparent']
        },
        colors: ['#00E599'],
        yaxis: [
          {
            seriesName: 'Price',
            min: minPrice,
            max: maxPrice,
            tickAmount: 6,
            labels: { 
              style: { colors: '#94A3B8', fontSize: '11px' },
              formatter: (val: number) => (val !== undefined && val !== null && !Number.isNaN(val) ? `₹ ${val.toFixed(0)}` : '')
            }
          }
        ],
        legendItems: [
          { label: 'Price (Bar)', color: '#00E599' }
        ]
      };
    }

    // Default 'All' (Matches user reference image: Candlesticks + MA 20 + MA 50 + MA 200 + Volume Sub-chart)
    return {
      chartType: 'line' as const,
      series: [
        { name: 'Candles', type: 'candlestick', data: chartData.candles },
        { name: 'MA 20', type: 'line', data: chartData.ma20 },
        { name: 'MA 50', type: 'line', data: chartData.ma50 },
        { name: 'MA 200', type: 'line', data: chartData.ma200 },
        { name: 'Volume', type: 'bar', data: chartData.volume }
      ],
      stroke: {
        width: [1, 2, 2, 2, 0],
        curve: 'smooth' as const,
        colors: ['transparent', '#3B82F6', '#F59E0B', '#8B5CF6', 'transparent']
      },
      colors: ['#00E599', '#3B82F6', '#F59E0B', '#8B5CF6', '#00E59980'],
      yaxis: [
        {
          seriesName: 'Candles',
          min: minPrice,
          max: maxPrice,
          tickAmount: 6,
          labels: { 
            style: { colors: '#94A3B8', fontSize: '11px' },
            formatter: (val: number) => `₹ ${val.toFixed(0)}`
          }
        },
        { seriesName: 'MA 20', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'MA 50', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'MA 200', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 }
      ],
      legendItems: [
        { label: 'Candlestick', color: '#00E599' },
        { label: 'MA 20 (Fast)', color: '#3B82F6' },
        { label: 'MA 50 (Trend)', color: '#F59E0B' },
        { label: 'MA 200 (Base)', color: '#8B5CF6' },
        { label: 'Volume', color: '#64748B' }
      ]
    };
  };

  const currentConfig = getChartConfig();

  // Pure API: Shareholding Pattern data & total counting strictly from backend
  const shareholdingRaw = company.shareholding || [];
  const totalSharesCount = shareholdingRaw.reduce((sum, item) => sum + (Number(item.sharesHeld) || 0), 0) || company.issuedShares || 0;

  const shareholdingData = shareholdingRaw.map(item => ({
    name: HOLDER_CATEGORY_LABELS[item.holderCategory] || item.holderCategory,
    value: Number(item.percentage) || 0,
    sharesHeld: Number(item.sharesHeld) || 0,
    color: HOLDER_CATEGORY_COLORS[item.holderCategory] || '#3B82F6'
  }));

  // Pure API: Financial Snapshot data strictly from backend (sorted chronologically)
  const quarterlyList = [...(company.quarterlyFinancials || [])]
    .sort((a, b) => (a.periodLabel || '').localeCompare(b.periodLabel || ''))
    .map(q => ({
      label: q.periodLabel || q.financialYear || 'Quarter',
      revenue: Number(q.revenue) || 0,
      profit: Number(q.netProfit) || 0
    }));

  const annualList = [...(company.annualFinancials || [])]
    .sort((a, b) => (a.financialYear || '').localeCompare(b.financialYear || ''))
    .map(a => ({
      label: a.financialYear || 'Year',
      revenue: Number(a.revenue) || 0,
      profit: Number(a.netProfit) || 0
    }));

  // If annual list is empty in DB but quarterly has records, aggregate available quarters as FY (YTD)
  const computedAnnual = annualList.length > 0 
    ? annualList 
    : (quarterlyList.length > 0 
        ? [{
            label: 'FY25 (YTD)',
            revenue: Number(quarterlyList.reduce((acc, curr) => acc + curr.revenue, 0).toFixed(2)),
            profit: Number(quarterlyList.reduce((acc, curr) => acc + curr.profit, 0).toFixed(2))
          }] 
        : []);

  const barData = financialMode === 'Annual' ? computedAnnual : quarterlyList;

  // Pure API: Leadership from backend
  const leadershipList = company.leadership || [];

  // Pure API: Highlights from backend
  const highlightsList = company.highlights || [];

  // Pure API: Announcements from backend
  const announcementsList = company.recentAnnouncements || [];

  const renderSwitchCompanyDropdown = () => {
    if (!allCompanies || allCompanies.length <= 1) return null;

    return (
      <div ref={companyDropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
        <button
          type="button"
          onClick={() => {
            setIsCompanyDropdownOpen(prev => !prev);
            if (isCompanyDropdownOpen) {
              setCompanySearch('');
            }
          }}
          aria-expanded={isCompanyDropdownOpen}
          aria-haspopup="listbox"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: isCompanyDropdownOpen ? '#E2E8F0' : '#F1F5F9',
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            padding: '5px 10px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#1E293B',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxShadow: isCompanyDropdownOpen ? '0 0 0 2px rgba(37,99,235,0.2)' : 'none'
          }}
          title="Switch Company"
        >
          <span>Switch Company</span>
          <ChevronDown
            size={14}
            style={{
              transform: isCompanyDropdownOpen ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease'
            }}
          />
        </button>

        {isCompanyDropdownOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              boxShadow: '0 12px 32px rgba(10, 17, 71, 0.18), 0 4px 12px rgba(0, 0, 0, 0.08)',
              border: '1px solid #CBD5E1',
              zIndex: 1050,
              width: '360px',
              maxWidth: '90vw',
              overflow: 'hidden'
            }}
          >
            {/* Search Input Bar */}
            <div
              style={{
                padding: '10px 12px',
                borderBottom: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  padding: '6px 10px'
                }}
              >
                <Search size={15} color="#94A3B8" style={{ flexShrink: 0 }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search company by name, symbol..."
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '12px',
                    color: '#0F172A',
                    backgroundColor: 'transparent'
                  }}
                />
                {companySearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompanySearch('');
                      searchInputRef.current?.focus();
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#94A3B8'
                    }}
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* List header info */}
            <div
              style={{
                padding: '8px 14px 4px',
                fontSize: '11px',
                fontWeight: 600,
                color: '#64748B',
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span>Companies</span>
              <span style={{ fontSize: '10px', color: '#94A3B8' }}>{filteredCompanies.length} found</span>
            </div>

            {/* Scrollable List */}
            <div
              style={{
                maxHeight: '260px',
                overflowY: 'auto',
                padding: '4px 0'
              }}
            >
              {filteredCompanies.length > 0 ? (
                filteredCompanies.map((c: any) => {
                  const isSelected = c.companyId === selectedCompanyId;
                  return (
                    <div
                      key={c.companyId}
                      onClick={() => {
                        setSelectedCompanyId(c.companyId);
                        setIsCompanyDropdownOpen(false);
                        setCompanySearch('');
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = '#F8FAFC';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = '#FFFFFF';
                      }}
                      style={{
                        padding: '10px 14px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                        transition: 'background-color 0.12s ease'
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontWeight: isSelected ? 700 : 600,
                            color: isSelected ? '#1D4ED8' : '#0F172A',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={c.companyName}
                        >
                          {c.companyName}
                        </div>
                        {c.sector && (
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#64748B',
                              marginTop: '2px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {c.sector}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: isSelected ? '#1D4ED8' : '#475569',
                            backgroundColor: isSelected ? '#DBEAFE' : '#F1F5F9',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            border: isSelected ? '1px solid #BFDBFE' : '1px solid #CBD5E1',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {c.symbol}
                        </span>
                        {isSelected && (
                          <Check size={16} color="#1D4ED8" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div
                  style={{
                    padding: '24px 16px',
                    textAlign: 'center',
                    color: '#64748B',
                    fontSize: '13px'
                  }}
                >
                  No companies found for "{companySearch}"
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="cd-container">
      {/* Top Header */}
      <Header />

      <main className="cd-main">
        {/* Banner Section */}
        {activeTab === 'Fundamentals' || activeTab === 'Company Documents' ? (
          <>
            {activeTab === 'Company Documents' && (
              <div style={{ marginBottom: '16px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0A1147', margin: '0 0 6px 0' }}>Company Documents</h1>
                <p style={{ fontSize: '15px', color: '#64748B', margin: '0' }}>
                  Access official documents and disclosures for {company.companyName}.
                </p>
              </div>
            )}
            {activeTab === 'Fundamentals' && (
              <div style={{ marginBottom: '16px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0A1147', margin: '0 0 6px 0' }}>Fundamentals</h1>
                <p style={{ fontSize: '15px', color: '#64748B', margin: '0' }}>
                  Analyse the financial performance and key business metrics for {company.companyName}.
                </p>
              </div>
            )}
            <div className="ft-header-card" style={{ marginBottom: '24px' }}>
              <div className="ft-header-content">
                <div className="ft-company-info">
                  <img src={company.logoUrl || logoFull} alt={company.companyName} className="ft-company-logo" />
                  <div className="ft-company-details">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                      <h2 className="ft-company-name" style={{ margin: 0 }}>{company.companyName}</h2>
                      {renderSwitchCompanyDropdown()}
                    </div>
                    <div className="ft-company-tags">
                      <span className="ft-tag">{company.symbol}</span>
                      <span className="ft-tag active">{company.status || 'ACTIVE'}</span>
                      <span className="ft-tag diversified">{company.sector}</span>
                    </div>
                    {company.description && (
                      <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#0A1147', fontWeight: 500 }}>
                        {company.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="ft-kpi-group">
                  <div className="ft-kpi-item">
                    <span className="ft-kpi-label">Current Price</span>
                    <span className="ft-kpi-val">{formatCurrency(company.currentPrice)}</span>
                    <span className={`ft-kpi-sub ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '↑ +' : '↓ '}{Math.abs(priceChange).toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="ft-kpi-item">
                    <span className="ft-kpi-label">52 Week High</span>
                    <span className="ft-kpi-val">
                      {company.high52Week ? formatCurrency(company.high52Week) : formatCurrency(company.highPrice || company.currentPrice)}
                    </span>
                  </div>
                  <div className="ft-kpi-item">
                    <span className="ft-kpi-label">52 Week Low</span>
                    <span className="ft-kpi-val">
                      {company.low52Week ? formatCurrency(company.low52Week) : formatCurrency(company.lowPrice || company.currentPrice)}
                    </span>
                  </div>
                  <div className="ft-kpi-item">
                    <span className="ft-kpi-label">Market Cap</span>
                    <span className="ft-kpi-val">
                      {formatCurrency(company.currentPrice * (company.issuedShares || 0))}
                    </span>
                  </div>
                  <div className="ft-kpi-item">
                    <span className="ft-kpi-label">Issued Shares</span>
                    <span className="ft-kpi-val">{formatNumber(company.issuedShares)}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'Order Book' || activeTab === 'Recent Trades' ? (
          <>
            {activeTab === 'Order Book' && (
              <div style={{ marginBottom: '16px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0A1147', margin: '0 0 6px 0' }}>Order Book</h1>
                <p style={{ fontSize: '15px', color: '#64748B', margin: '0' }}>
                  View live buy and sell orders for {company.companyName} shares.
                </p>
              </div>
            )}
            {activeTab === 'Recent Trades' && (
              <div style={{ marginBottom: '16px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#0A1147', margin: '0 0 6px 0' }}>Recent Trades</h1>
                <p style={{ fontSize: '15px', color: '#64748B', margin: '0' }}>
                  View all executed trades for {company.companyName} shares.
                </p>
              </div>
            )}
            <div className="ob-header-card" style={{ marginBottom: '24px' }}>
              <div className="ob-company-info">
                <img src={company.logoUrl || logoFull} alt={company.companyName} className="ob-company-logo" />
                <div className="ob-company-details">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <h2 className="ob-company-name" style={{ margin: 0 }}>{company.companyName}</h2>
                    {renderSwitchCompanyDropdown()}
                  </div>
                  <div className="ob-company-tags">
                    <span className="ob-tag">{company.symbol}</span>
                    <span className="ob-tag active">{company.status || 'ACTIVE'}</span>
                    <span className="ob-tag diversified">{company.sector}</span>
                  </div>
                </div>
              </div>

              <div className="ob-kpi-group">
                <div className="ob-kpi-item">
                  <span className="ob-kpi-label">Current Price</span>
                  <span className="ob-kpi-val">{formatCurrency(company.currentPrice)}</span>
                  <span className={`ob-kpi-sub ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
                  </span>
                </div>
                <div className="ob-kpi-item">
                  <span className="ob-kpi-label">Day High</span>
                  <span className="ob-kpi-val">
                    {formatCurrency(company.highPrice || company.currentPrice)}
                  </span>
                </div>
                <div className="ob-kpi-item">
                  <span className="ob-kpi-label">Day Low</span>
                  <span className="ob-kpi-val">
                    {formatCurrency(company.lowPrice || company.currentPrice)}
                  </span>
                </div>
                <div className="ob-kpi-item">
                  <span className="ob-kpi-label">Volume</span>
                  <span className="ob-kpi-val">{formatNumber(company.volume24h || company.volumeShares)}</span>
                </div>
                <div className="ob-kpi-item">
                  <span className="ob-kpi-label">Market Cap</span>
                  <span className="ob-kpi-val">
                    {formatCurrency(company.currentPrice * (company.issuedShares || 0))}
                  </span>
                </div>
                <button 
                  className="ob-chart-btn"
                  onClick={() => {
                    setActiveTab('Market & Chart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  type="button"
                  style={{ cursor: 'pointer' }}
                >
                  <BarChart2 size={16} /> View Chart
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="cd-banner">
            <div className="cd-banner-content">
              <div className="cd-banner-left">
                <div className="cd-company-logo">
                  <img src={company.logoUrl || logoIcon} alt={company.companyName} />
                </div>
                <div className="cd-company-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h1 style={{ margin: 0 }}>{company.companyName}</h1>
                    {renderSwitchCompanyDropdown()}
                  </div>
                  <div className="cd-badges">
                    <span className="cd-code">{company.symbol}</span>
                    <span className="status-badge active small-badge">{company.status || 'ACTIVE'}</span>
                    <span className="sector-badge">{company.sector}</span>
                  </div>
                  <p className="cd-tagline">{company.description || 'No description provided.'}</p>
                </div>
              </div>
              
              <div className="cd-banner-right">
                <button 
                  className={`cd-btn-watchlist ${company.isWatchlisted ? 'active' : ''}`}
                  onClick={handleToggleWatchlist}
                  style={{
                    backgroundColor: company.isWatchlisted ? '#EEF2FF' : '#FFFFFF',
                    color: company.isWatchlisted ? '#1A56DB' : '#64748B',
                    borderColor: company.isWatchlisted ? '#1A56DB' : '#E2E8F0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Star 
                    size={16} 
                    fill={company.isWatchlisted ? '#1A56DB' : 'none'} 
                    color={company.isWatchlisted ? '#1A56DB' : '#64748B'} 
                  /> 
                  {company.isWatchlisted ? 'Watchlisted' : 'Watchlist'}
                </button>
                <button 
                  className="cd-btn-trade" 
                  onClick={() => navigate('/trade', { state: { companyId: company.companyId, symbol: company.symbol } })}
                >
                  <ArrowLeftRight size={16} /> Trade
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="cd-tabs-wrapper">
          <div className="cd-tabs">
            {tabs.map(tab => (
              <button 
                key={tab}
                className={`cd-tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="cd-content-area">
          {activeTab === 'Overview' && (
            <div className="cd-overview-content">
              {/* KPI Grid */}
              <div className="cd-kpi-grid">
                <div className="cd-kpi-card">
                  <div className={`kpi-icon-wrapper ${isPositive ? 'green-bg' : 'red-bg'}`}>
                    {isPositive ? <TrendingUp size={20} color="#10B981" /> : <TrendingDown size={20} color="#EF4444" />}
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">Current Price</span>
                    <span className="kpi-val">{formatCurrency(company.currentPrice)}</span>
                    <span className={`kpi-sub ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '↑ +' : '↓ '}{Math.abs(priceChange).toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
                    </span>
                  </div>
                </div>
                
                <div className="cd-kpi-card">
                  <div className="kpi-icon-wrapper teal-bg">
                    <ArrowLeftRight size={20} color="#14B8A6" />
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">52 Week High</span>
                    <span className="kpi-val">
                      {company.high52Week ? formatCurrency(company.high52Week) : formatCurrency(company.highPrice || company.currentPrice)}
                    </span>
                  </div>
                </div>

                <div className="cd-kpi-card">
                  <div className="kpi-icon-wrapper red-bg">
                    <TrendingDown size={20} color="#EF4444" />
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">52 Week Low</span>
                    <span className="kpi-val">
                      {company.low52Week ? formatCurrency(company.low52Week) : formatCurrency(company.lowPrice || company.currentPrice)}
                    </span>
                  </div>
                </div>

                <div className="cd-kpi-card">
                  <div className="kpi-icon-wrapper yellow-bg">
                    <Database size={20} color="#F59E0B" />
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">Market Capitalization</span>
                    <span className="kpi-val">
                      {formatCurrency(company.currentPrice * (company.issuedShares || 0))}
                    </span>
                  </div>
                </div>

                <div className="cd-kpi-card">
                  <div className="kpi-icon-wrapper blue-bg">
                    <FileText size={20} color="#3B82F6" />
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">Issued Shares</span>
                    <span className="kpi-val">{formatNumber(company.issuedShares)}</span>
                  </div>
                </div>

                <div className="cd-kpi-card">
                  <div className="kpi-icon-wrapper blue-bg">
                    <PieChart size={20} color="#3B82F6" />
                  </div>
                  <div className="kpi-info">
                    <span className="kpi-label">Available Shares</span>
                    <span className="kpi-val">{formatNumber(company.availableShares)}</span>
                  </div>
                </div>
              </div>

              {/* 1. Share Price Chart (Full Width - Dark Navy Theme) */}
              <div className="cd-chart-card dark-theme" style={{
                background: '#080E24',
                border: '1px solid #1E293B',
                borderRadius: '16px',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem',
                boxShadow: '0 10px 25px -5px rgba(8, 14, 36, 0.6)',
                color: '#F8FAFC'
              }}>
                {/* Card Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#F8FAFC', fontSize: '1.25rem', fontWeight: 700 }}>Share Price Chart</h3>
                      <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                        {company.companyName} ({company.symbol})
                      </span>
                    </div>

                    {/* Live Market Price & Change */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', background: '#0F172A', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
                      <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#F8FAFC' }}>
                        ₹ {company.currentPrice?.toFixed(2) || '0.00'}
                      </span>
                      <span style={{ 
                        fontSize: '0.85rem', 
                        fontWeight: 600, 
                        color: isPositive ? '#00E599' : '#FF3B30',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}>
                        {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                        {isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%
                      </span>
                    </div>

                    {/* Chart Type Dropdown: All, Candlestick, Line, Bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 500 }}>Type:</label>
                      <select 
                        value={chartType} 
                        onChange={(e) => setChartType(e.target.value)}
                        style={{
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid #334155',
                          background: '#0F172A',
                          color: '#F8FAFC',
                          fontWeight: 600,
                          outline: 'none',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        <option value="All">All</option>
                        <option value="Candlestick">Candlestick</option>
                        <option value="Line">Line</option>
                        <option value="Bar">Bar</option>
                      </select>
                    </div>
                  </div>

                  {/* Timeframe Tabs & Expand Button */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: '#0F172A', padding: '3px', borderRadius: '8px', border: '1px solid #1E293B', display: 'flex', gap: '3px' }}>
                      {['1D', '1W', '1M', '3M', '6M', '1Y', 'All'].map(pill => (
                        <button
                          key={pill}
                          onClick={() => setChartPeriod(pill)}
                          style={{
                            padding: '4px 11px',
                            borderRadius: '6px',
                            border: 'none',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            background: chartPeriod === pill ? '#2563EB' : 'transparent',
                            color: chartPeriod === pill ? '#FFFFFF' : '#94A3B8'
                          }}
                        >
                          {pill}
                        </button>
                      ))}
                    </div>
                    <button 
                      className="expand-btn" 
                      onClick={() => setIsChartExpanded(true)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        background: '#0F172A', 
                        border: '1px solid #1E293B', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        padding: '0.45rem', 
                        color: '#94A3B8', 
                        transition: 'all 0.2s', 
                        flexShrink: 0 
                      }} 
                      title="Expand Share Price Chart"
                    >
                      <Maximize size={16} />
                    </button>
                  </div>
                </div>

                {/* Indicator Pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', padding: '0.4rem 0', borderTop: '1px solid #1E293B', borderBottom: '1px solid #1E293B', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {currentConfig.legendItems.map((item, idx) => (
                      <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#94A3B8', fontWeight: 500 }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}></span>
                        <span style={{ color: item.color, fontWeight: 600 }}>{item.label}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* ApexChart */}
                <div className="chart-container" style={{ height: 320, width: '100%', background: '#080E24', borderRadius: '10px', overflow: 'hidden' }}>
                  <ReactApexChart 
                    key={`inline-${chartType}-${chartPeriod}`}
                    options={{
                      chart: {
                        type: currentConfig.chartType,
                        toolbar: { show: false },
                        fontFamily: 'inherit',
                        parentHeightOffset: 0,
                        background: '#080E24'
                      },
                      theme: { mode: 'dark' },
                      dataLabels: { enabled: false },
                      stroke: currentConfig.stroke as any,
                      plotOptions: {
                        candlestick: {
                          colors: { upward: '#00E599', downward: '#FF3B30' },
                          wick: { useFillColor: true }
                        },
                        bar: {
                          columnWidth: '55%'
                        }
                      },
                      xaxis: {
                        type: 'datetime',
                        labels: {
                          style: { colors: '#94A3B8', fontSize: '11px' },
                          datetimeUTC: false,
                          format: chartPeriod === '1D' ? 'HH:mm' : 'dd MMM'
                        },
                        axisBorder: { show: false },
                        axisTicks: { show: false },
                        tooltip: { enabled: false }
                      },
                      yaxis: currentConfig.yaxis as any,
                      grid: {
                        borderColor: '#121E3E',
                        strokeDashArray: 2,
                        xaxis: { lines: { show: true } },
                        yaxis: { lines: { show: true } },
                        padding: { bottom: 0, left: 10, right: 10, top: 10 }
                      },
                      colors: currentConfig.colors,
                      tooltip: {
                        theme: 'dark',
                        shared: currentConfig.chartType !== 'bar',
                        intersect: false,
                        x: { format: 'dd MMM yyyy, HH:mm' },
                        y: {
                          formatter: (val: number) => (val !== undefined && val !== null ? `₹ ${val.toFixed(2)}` : '')
                        }
                      },
                      annotations: {
                        yaxis: [
                          {
                            y: company.currentPrice,
                            borderColor: '#00E599',
                            strokeDashArray: 3,
                            borderWidth: 1.5,
                            label: {
                              borderColor: '#00E599',
                              style: {
                                color: '#FFFFFF',
                                background: '#00E599',
                                fontWeight: 600,
                                fontSize: '10px'
                              },
                              text: `₹ ${company.currentPrice?.toFixed(2) || '0.00'}`
                            }
                          }
                        ]
                      },
                      legend: { show: false }
                    }}
                    series={currentConfig.series as any}
                    type={currentConfig.chartType}
                    height="100%"
                    width="100%"
                  />
                </div>

                {/* Stats row underneath */}
                <div className="chart-stats mt-3" style={{ borderTop: '1px solid #1E293B', paddingTop: '12px' }}>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>Open</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatCurrency(company.openPrice || company.currentPrice)}</span>
                  </div>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>High</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatCurrency(company.highPrice || company.currentPrice)}</span>
                  </div>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>Low</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatCurrency(company.lowPrice || company.currentPrice)}</span>
                  </div>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>Prev. Close</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatCurrency(company.previousClose || company.openPrice || company.currentPrice)}</span>
                  </div>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>Volume</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatNumber(company.volume24h || company.volumeShares)}</span>
                  </div>
                  <div className="cs-item">
                    <span className="cs-label" style={{ color: '#94A3B8' }}>Turnover</span>
                    <span className="cs-val" style={{ color: '#F8FAFC' }}>{formatCurrency(company.turnoverValue || (company.currentPrice * (company.volume24h || 0)))}</span>
                  </div>
                </div>
              </div>

              {/* 2. Row Under Chart: About the Company (Left) | Leadership & Key Highlights (Right) */}
              <div className="cd-info-row">
                <div className="cd-about-card">
                  <h3>About the Company</h3>
                  <p className="mt-2">{company.description || 'No corporate description registered in database.'}</p>
                  
                  <div className="about-divider"></div>

                  <div className="about-details">
                    <div className="ad-item">
                      <div className="ad-icon"><PieChart size={16} color="#1A56DB"/></div>
                      <div>
                        <span className="ad-label">Sector</span>
                        <span className="ad-val">{company.sector || '—'}</span>
                      </div>
                    </div>
                    <div className="ad-item">
                      <div className="ad-icon"><Calendar size={16} color="#1A56DB"/></div>
                      <div>
                        <span className="ad-label">Founded</span>
                        <span className="ad-val">
                          {company.foundedDate ? new Date(company.foundedDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="ad-item">
                      <div className="ad-icon"><MapPin size={16} color="#1A56DB"/></div>
                      <div>
                        <span className="ad-label">Headquarters</span>
                        <span className="ad-val">{company.headquarters || '—'}</span>
                      </div>
                    </div>
                    <div className="ad-item">
                      <div className="ad-icon"><Globe size={16} color="#1A56DB"/></div>
                      <div>
                        <span className="ad-label">Website</span>
                        {company.websiteUrl ? (
                          <a 
                            href={company.websiteUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="ad-link"
                          >
                            {company.websiteUrl.replace(/^https?:\/\//, '')}
                          </a>
                        ) : (
                          <span className="ad-val">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Combined Box: Company Leadership + Key Highlights */}
                <div className="cd-leadership-card">
                  <div className="card-header-flex">
                    <h3>Company Leadership</h3>
                  </div>
                  {leadershipList.length > 0 ? (
                    <div className="leadership-list mt-3">
                      {leadershipList.map((leader, idx) => (
                        <div key={leader.leadershipId || idx} className="leader-item">
                          <div className={`leader-avatar ${AVATAR_BG_CLASSES[idx % AVATAR_BG_CLASSES.length]}`}>
                            {getInitials(leader.personName)}
                          </div>
                          <div className="leader-info">
                            <span className="leader-name">{leader.personName}</span>
                            <span className="leader-role">{leader.designation}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ color: '#94A3B8', fontSize: '13px', padding: '16px 0' }}>
                      No leadership members registered for this company in database.
                    </div>
                  )}

                  <div className="about-divider" style={{ margin: '20px 0' }}></div>

                  <div className="cd-highlights-section">
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0A1147', marginBottom: '14px' }}>Key Highlights</h3>
                    {highlightsList.length > 0 ? (
                      <div className="highlights-list">
                        {highlightsList.map((hl, idx) => (
                          <div key={hl.highlightId || idx} className="hl-item">
                            <CheckCircle2 size={16} className="hl-icon" />
                            <span>{hl.highlightText}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: '#94A3B8', fontSize: '13px', padding: '8px 0' }}>
                        No highlights published for this company in database.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Shareholding | Financial Snapshot | Announcements */}
              <div className="cd-bottom-row">
                {/* 1. Shareholding Pattern */}
                <div className="cd-bottom-card">
                  <h3>Shareholding Pattern</h3>
                  {shareholdingData.length > 0 ? (
                    <div className="pie-chart-container">
                      <div className="pie-wrapper" style={{ height: 180, width: 180 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <RePieChart>
                            <Pie
                              data={shareholdingData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={75}
                              paddingAngle={3}
                              dataKey="value"
                              stroke="none"
                            >
                              {shareholdingData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </RePieChart>
                        </ResponsiveContainer>
                        <div className="pie-center-text">
                          <span className="pct-val">{formatNumber(totalSharesCount)}</span>
                          <span className="pct-label">Total Shares</span>
                        </div>
                      </div>
                      <div className="pie-legend">
                        {shareholdingData.map(item => (
                          <div key={item.name} className="pl-item">
                            <div className="pl-left">
                              <span className="pl-dot" style={{ backgroundColor: item.color }}></span>
                              <span className="pl-name">{item.name}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <span className="pl-val" style={{ display: 'block' }}>{item.value.toFixed(1)}%</span>
                              <span style={{ fontSize: '11px', color: '#64748B' }}>{formatNumber(item.sharesHeld)} shares</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px' }}>
                      No shareholding data registered in database.
                    </div>
                  )}
                </div>
                
                {/* 2. Financial Snapshot */}
                <div className="cd-bottom-card">
                  <div className="card-header-flex">
                    <h3>Financial Snapshot (₹ Cr)</h3>
                    <div className="toggle-pill">
                      <button 
                        type="button" 
                        className={financialMode === 'Annual' ? 'active' : ''} 
                        onClick={() => setFinancialMode('Annual')}
                      >
                        Annual
                      </button>
                      <button 
                        type="button" 
                        className={financialMode === 'Quarterly' ? 'active' : ''} 
                        onClick={() => setFinancialMode('Quarterly')}
                      >
                        Quarterly
                      </button>
                    </div>
                  </div>
                  {barData.length > 0 ? (
                    <div className="bar-chart-container" style={{ height: 200, width: '100%', marginTop: '20px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 11}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 11}} />
                          <Tooltip />
                          <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                          <Bar dataKey="revenue" name="Revenue (₹ Cr)" fill="#1A56DB" radius={[4, 4, 0, 0]} barSize={20} />
                          <Bar dataKey="profit" name="Net Profit (₹ Cr)" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px', marginTop: '20px' }}>
                      No {financialMode.toLowerCase()} filings recorded in database.
                    </div>
                  )}
                </div>

                {/* 3. Recent Announcements */}
                <div className="cd-bottom-card">
                  <div className="card-header-flex mb-3">
                    <h3>Recent Announcements</h3>
                  </div>
                  {announcementsList.length > 0 ? (
                    <div className="announcements-list">
                      {announcementsList.map((ann, idx) => (
                        <div key={ann.announcementId || idx} className={`ann-item ${idx === announcementsList.length - 1 ? 'border-none' : ''}`}>
                          <span className="ann-date">{ann.announcementDate}</span>
                          <span className="ann-text">{ann.title}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px' }}>
                      No corporate announcements published for this company.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'Market & Chart' && (
            <MarketAndChart setActiveTab={setActiveTab} companyId={company.companyId} symbol={company.symbol} companyOverview={company} />
          )}

          {activeTab === 'Order Book' && (
            <OrderBookTab companyId={company.companyId} symbol={company.symbol} companyOverview={company} />
          )}
          
          {activeTab === 'Recent Trades' && (
            <RecentTradesTab companyId={company.companyId} symbol={company.symbol} companyOverview={company} />
          )}

          {activeTab === 'Fundamentals' && (
            <FundamentalsTab companyId={company.companyId} symbol={company.symbol} companyOverview={company} />
          )}

          {activeTab === 'Company Documents' && (
            <CompanyDocumentsTab companyId={company.companyId} symbol={company.symbol} companyOverview={company} />
          )}
        </div>
      </main>

      {/* Chart Expanded Modal (Dark Navy Theme) */}
      {isChartExpanded && (
        <div className="cd-modal-overlay">
          <div className="cd-modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0, color: '#F8FAFC', fontSize: '1.5rem', fontWeight: 700 }}>Share Price Chart</h2>
                  <p style={{ margin: '4px 0 0 0', color: '#94A3B8', fontSize: '0.85rem' }}>
                    {company.companyName} ({company.symbol}) - Price & Volume Analysis
                  </p>
                </div>

                {/* Live Market Price & Change */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', background: '#0F172A', padding: '0.4rem 0.85rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#F8FAFC' }}>
                    ₹ {company.currentPrice?.toFixed(2) || '0.00'}
                  </span>
                  <span style={{ 
                    fontSize: '0.9rem', 
                    fontWeight: 600, 
                    color: isPositive ? '#00E599' : '#FF3B30'
                  }}>
                    {isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%
                  </span>
                </div>

                {/* Dropdown: All, Candlestick, Line, Bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 500 }}>Type:</label>
                  <select 
                    value={chartType} 
                    onChange={(e) => setChartType(e.target.value)}
                    style={{ padding: '0.45rem 0.9rem', borderRadius: '8px', border: '1px solid #334155', background: '#0F172A', color: '#F8FAFC', fontWeight: 600, outline: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
                  >
                    <option value="All">All</option>
                    <option value="Candlestick">Candlestick</option>
                    <option value="Line">Line</option>
                    <option value="Bar">Bar</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.25rem', background: '#0F172A', padding: '0.35rem', borderRadius: '10px', border: '1px solid #1E293B' }}>
                  {['1D', '1W', '1M', '3M', '6M', '1Y', 'All'].map(pill => (
                    <button 
                      key={pill} 
                      onClick={() => setChartPeriod(pill)} 
                      style={{ 
                        border: 'none', 
                        padding: '0.5rem 1.1rem', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        background: chartPeriod === pill ? '#2563EB' : 'transparent', 
                        fontWeight: 600, 
                        color: chartPeriod === pill ? '#FFFFFF' : '#94A3B8', 
                        fontSize: '0.85rem' 
                      }}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setIsChartExpanded(false)} 
                  style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#94A3B8', transition: 'all 0.2s' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            
            <div style={{ flex: 1, width: '100%', height: '100%', position: 'relative', background: '#080E24', borderRadius: '12px', overflow: 'hidden' }}>
              <ReactApexChart 
                key={`modal-${chartType}-${chartPeriod}`}
                options={{
                  chart: {
                    type: currentConfig.chartType,
                    toolbar: { show: false },
                    fontFamily: 'inherit',
                    parentHeightOffset: 0,
                    background: '#080E24'
                  },
                  theme: { mode: 'dark' },
                  dataLabels: { enabled: false },
                  stroke: currentConfig.stroke as any,
                  plotOptions: {
                    candlestick: {
                      colors: { upward: '#00E599', downward: '#FF3B30' },
                      wick: { useFillColor: true }
                    },
                    bar: {
                      columnWidth: '55%'
                    }
                  },
                  xaxis: {
                    type: 'datetime',
                    labels: {
                      style: { colors: '#94A3B8', fontSize: '12px' },
                      datetimeUTC: false,
                      format: chartPeriod === '1D' ? 'HH:mm' : 'dd MMM'
                    },
                    axisBorder: { show: false },
                    axisTicks: { show: false },
                    tooltip: { enabled: false }
                  },
                  yaxis: currentConfig.yaxis as any,
                  grid: {
                    borderColor: '#121E3E',
                    strokeDashArray: 2,
                    xaxis: { lines: { show: true } },
                    yaxis: { lines: { show: true } },
                    padding: { bottom: 0, left: 10, right: 10, top: 10 }
                  },
                  colors: currentConfig.colors,
                  tooltip: {
                    theme: 'dark',
                    shared: currentConfig.chartType !== 'bar',
                    intersect: false,
                    x: { format: 'dd MMM yyyy, HH:mm' },
                    y: {
                      formatter: (val: number) => (val !== undefined && val !== null ? `₹ ${val.toFixed(2)}` : '')
                    }
                  },
                  annotations: {
                    yaxis: [
                      {
                        y: company.currentPrice,
                        borderColor: '#00E599',
                        strokeDashArray: 3,
                        borderWidth: 1.5,
                        label: {
                          borderColor: '#00E599',
                          style: {
                            color: '#FFFFFF',
                            background: '#00E599',
                            fontWeight: 600,
                            fontSize: '11px'
                          },
                          text: `₹ ${company.currentPrice?.toFixed(2) || '0.00'}`
                        }
                      }
                    ]
                  },
                  legend: { show: false }
                }} 
                series={currentConfig.series as any} 
                type={currentConfig.chartType} 
                height="100%" 
                width="100%" 
              />
            </div>
            
            <div className="chart-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid #1E293B' }}>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Open</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatCurrency(company.openPrice || company.currentPrice)}
                </span>
              </div>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>High</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatCurrency(company.highPrice || company.currentPrice)}
                </span>
              </div>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Low</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatCurrency(company.lowPrice || company.currentPrice)}
                </span>
              </div>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Prev. Close</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatCurrency(company.previousClose || company.openPrice || company.currentPrice)}
                </span>
              </div>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Volume</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatNumber(company.volume24h || company.volumeShares)}
                </span>
              </div>
              <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="cs-label" style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Turnover</span>
                <span className="cs-val" style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1rem' }}>
                  {formatCurrency(company.turnoverValue || (company.currentPrice * (company.volume24h || 0)))}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDetails;
