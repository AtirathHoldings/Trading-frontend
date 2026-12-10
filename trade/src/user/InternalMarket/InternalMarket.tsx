import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  ChevronDown,
  ArrowRight,
  Maximize,
  X,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import ReactApexChart from 'react-apexcharts';
import '../../style/internalmarketstyle/InternalMarket.css';
import logoFull from '../../assets/images/logo-full.png';
import Header from '../../components/Header';
import {
  buildOhlcChartSeries,
  formatInrCurrency,
  mapPeriodToIntervalType,
  marketFetch,
  type OhlcCandlePoint,
  unwrapApiData,
} from './marketApi';

// Interface Definitions for Internal Market Overview
interface MarketActivitySummary {
  totalTrades?: number;
  totalTradesCount?: number;
  totalTradedValue: number;
  formattedTotalTradedValue?: string;
  activeCompaniesCount: number;
  todayTradesCount?: number;
  todayTradedValue?: number;
  tradedValueChangePercentage?: number;
  tradesChangePercentage?: number;
  activeInvestors?: number;
  activeInvestorsCount?: number;
  activeInvestorsChangePercentage?: number;
  marketStatus?: string;
  marketHours?: string;
}

interface MarketCompany {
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

interface RecentTrade {
  tradeId: number;
  tradeNo: string;
  companyId?: number;
  symbol: string;
  companyName: string;
  price?: number;
  tradePrice?: number;
  quantity: number;
  tradeValue: number;
  tradeSide?: string;
  orderSide?: string;
  isBuy?: boolean;
  executedAt: string;
  status: string;
}

const formatCurrency = formatInrCurrency;

const InternalMarket: React.FC = () => {
  const navigate = useNavigate();
  const [isChartExpanded, setIsChartExpanded] = useState(false);
  const [timeFilter, setTimeFilter] = useState('1D');
  const [chartType, setChartType] = useState('All');

  // Live API States
  const [companies, setCompanies] = useState<MarketCompany[]>([]);
  const [activitySummary, setActivitySummary] = useState<MarketActivitySummary | null>(null);
  const [sectors, setSectors] = useState<string[]>([]);
  const [recentTrades, setRecentTrades] = useState<RecentTrade[]>([]);
  const [indexHistory, setIndexHistory] = useState<OhlcCandlePoint[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');

  // 1. Direct Page API Calls: Load Market Activity, Sectors, Companies & Recent Trades (+ live refresh)
  useEffect(() => {
    let isMounted = true;
    const loadMarketOverview = async (silent = false) => {
      try {
        const [summaryRes, sectorsRes, companiesRes, tradesRes] = await Promise.all([
          marketFetch('/market/trades/activity-summary'),
          marketFetch('/market/companies/sectors'),
          marketFetch('/market/companies'),
          marketFetch('/market/trades/recent?limit=20'),
        ]);

        if (!isMounted) return;

        if (summaryRes.ok) {
          const summaryJson = await summaryRes.json();
          setActivitySummary(unwrapApiData(summaryJson, null));
        }

        if (sectorsRes.ok) {
          const sectorsJson = await sectorsRes.json();
          setSectors(unwrapApiData<string[]>(sectorsJson, []));
        }

        if (companiesRes.ok) {
          const compJson = await companiesRes.json();
          setCompanies(unwrapApiData<MarketCompany[]>(compJson, []));
        }

        if (tradesRes.ok) {
          const tradesJson = await tradesRes.json();
          setRecentTrades(unwrapApiData<RecentTrade[]>(tradesJson, []));
        }
      } catch (err) {
        console.error('Error fetching internal market overview directly:', err);
      }
    };

    loadMarketOverview(false);
    const interval = window.setInterval(() => loadMarketOverview(true), 6000);
    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // Fetch real OHLC price-history candles across companies for Market Performance chart
  useEffect(() => {
    if (!companies || companies.length === 0) return;
    let isMounted = true;

    const loadIndexCandles = async () => {
      try {
        const intervalType = mapPeriodToIntervalType(timeFilter);
        const targets = companies.slice(0, 7);
        const responses = await Promise.allSettled(
          targets.map((c) =>
            marketFetch(`/market/companies/${c.companyId}/price-history?intervalType=${encodeURIComponent(intervalType)}`)
              .then((r) => (r.ok ? r.json() : null))
          )
        );

        const seriesList: OhlcCandlePoint[][] = [];
        for (const res of responses) {
          if (res.status === 'fulfilled' && res.value) {
            const arr = unwrapApiData<OhlcCandlePoint[]>(res.value, []);
            if (Array.isArray(arr) && arr.length > 0) {
              let sorted = [...arr].sort(
                (a, b) => new Date(a.priceTime).getTime() - new Date(b.priceTime).getTime()
              );
              const latestTs = new Date(sorted[sorted.length - 1].priceTime).getTime();
              const windowMsMap: Record<string, number> = {
                '1D': 36 * 60 * 60 * 1000,
                '1W': 7 * 24 * 60 * 60 * 1000,
                '1M': 30 * 24 * 60 * 60 * 1000,
                '3M': 90 * 24 * 60 * 60 * 1000,
                '6M': 180 * 24 * 60 * 60 * 1000,
                '1Y': 365 * 24 * 60 * 60 * 1000,
              };
              const windowMs = windowMsMap[timeFilter];
              if (windowMs) {
                const cutoffTs = latestTs - windowMs;
                const recent = sorted.filter((pt) => new Date(pt.priceTime).getTime() >= cutoffTs);
                if (recent.length > 0) {
                  sorted = recent;
                }
              }
              seriesList.push(sorted);
            }
          }
        }

        if (!isMounted) return;

        if (seriesList.length === 0) {
          setIndexHistory([]);
          return;
        }

        // Aggregate real backend candles across active companies into market index OHLCV
        const minLen = Math.min(...seriesList.map((s) => s.length));
        const longestFirst = seriesList[0];
        const aggregated: OhlcCandlePoint[] = [];

        for (let i = 0; i < minLen; i++) {
          const ref = longestFirst[longestFirst.length - minLen + i];
          let sumO = 0;
          let sumH = 0;
          let sumL = 0;
          let sumC = 0;
          let sumV = 0;
          for (const s of seriesList) {
            const pt = s[s.length - minLen + i];
            sumO += pt.openPrice ?? pt.closePrice ?? 0;
            sumH += pt.highPrice ?? pt.closePrice ?? 0;
            sumL += pt.lowPrice ?? pt.closePrice ?? 0;
            sumC += pt.closePrice ?? 0;
            sumV += pt.volumeShares ?? 0;
          }
          const k = seriesList.length;
          aggregated.push({
            intervalType,
            priceTime: ref.priceTime,
            openPrice: Number((sumO / k).toFixed(2)),
            highPrice: Number((sumH / k).toFixed(2)),
            lowPrice: Number((sumL / k).toFixed(2)),
            closePrice: Number((sumC / k).toFixed(2)),
            volumeShares: sumV,
          });
        }
        setIndexHistory(aggregated);
      } catch (err) {
        console.error('Failed to retrieve market performance chart history:', err);
      }
    };

    loadIndexCandles();
    return () => {
      isMounted = false;
    };
  }, [companies.length, timeFilter]);

  // Aggregate Market Stats across all companies (100% Real API, zero dummy data)
  const marketStats = useMemo(() => {
    if (!companies || companies.length === 0) {
      return null;
    }

    const n = companies.length;
    const avgPrice = companies.reduce((s, c) => s + (c.currentPrice ?? 0), 0) / n;
    const avgOpen = companies.reduce((s, c) => s + (c.previousClose ?? c.openPrice ?? c.currentPrice ?? 0), 0) / n;
    const avgHigh = companies.reduce((s, c) => s + (c.highPrice ?? c.dayHigh ?? c.currentPrice ?? 0), 0) / n;
    const avgLow = companies.reduce((s, c) => s + (c.lowPrice ?? c.dayLow ?? c.currentPrice ?? 0), 0) / n;
    const change = avgPrice - avgOpen;
    const changePct = avgOpen > 0 ? (change / avgOpen) * 100 : 0;
    const isPositive = change >= 0;
    const totalVolume = companies.reduce((s, c) => s + (c.volume24h ?? c.volumeShares ?? 0), 0) || 0;
    const totalTurnover = activitySummary?.totalTradedValue || companies.reduce((s, c) => s + (c.turnoverValue ?? ((c.currentPrice ?? 0) * (c.volume24h ?? c.volumeShares ?? 0))), 0);

    return {
      avgPrice,
      avgOpen,
      avgHigh,
      avgLow,
      change,
      changePct,
      isPositive,
      totalVolume,
      totalTurnover
    };
  }, [companies, activitySummary]);

  // Build authentic chart series strictly from backend price-history candles
  const marketChartData = useMemo(() => {
    if (indexHistory.length > 0) {
      return buildOhlcChartSeries(indexHistory, '#00E59966', '#FF3B3066', 1000);
    }
    if (!marketStats) {
      return { candles: [], volume: [], closeSeries: [], ma20: [], ma50: [], ma200: [] };
    }
    // Single-point live anchor if backend price history table has no rows for this interval
    const nowIso = new Date().toISOString();
    return buildOhlcChartSeries(
      [
        {
          priceTime: nowIso,
          openPrice: marketStats.avgOpen,
          highPrice: Math.max(marketStats.avgHigh, marketStats.avgPrice),
          lowPrice: Math.min(marketStats.avgLow, marketStats.avgPrice),
          closePrice: marketStats.avgPrice,
          volumeShares: marketStats.totalVolume,
        },
      ],
      '#00E59966',
      '#FF3B3066',
      marketStats.totalVolume
    );
  }, [indexHistory, marketStats]);

  // Price range bounds for Y-Axis
  const allYValues = marketChartData.candles.flatMap(c => c.y);
  const minPrice = allYValues.length > 0 ? Math.floor(Math.min(...allYValues) * 0.985) : 100;
  const maxPrice = allYValues.length > 0 ? Math.ceil(Math.max(...allYValues) * 1.015) : 300;
  const maxVolume = marketChartData.volume.length > 0 
    ? Math.max(...marketChartData.volume.map(v => v.y || 0)) 
    : 1000;

  const getMarketChartConfig = () => {
    const lineData = marketChartData.closeSeries;

    if (chartType === 'Candlestick') {
      return {
        chartType: 'candlestick' as const,
        series: [
          { name: 'Candles', type: 'candlestick', data: marketChartData.candles },
          { name: 'Volume', type: 'bar', data: marketChartData.volume }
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
          { name: 'Index Price', type: 'line', data: lineData },
          { name: 'Volume', type: 'bar', data: marketChartData.volume }
        ],
        stroke: {
          width: [2.5, 0],
          curve: 'smooth' as const,
          colors: ['#00E599', 'transparent']
        },
        colors: ['#00E599', '#00E59980'],
        yaxis: [
          {
            seriesName: 'Index Price',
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
          { label: 'Index (Line)', color: '#00E599' },
          { label: 'Volume', color: '#64748B' }
        ]
      };
    }

    if (chartType === 'Bar') {
      return {
        chartType: 'bar' as const,
        series: [
          { name: 'Index Price', type: 'bar', data: lineData }
        ],
        stroke: {
          width: [0],
          colors: ['transparent']
        },
        colors: ['#00E599'],
        yaxis: [
          {
            seriesName: 'Index Price',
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
          { label: 'Index (Bar)', color: '#00E599' }
        ]
      };
    }

    // Default 'All' (Matches user reference image: Candlesticks + MA 20 + MA 50 + MA 200 + Volume Sub-chart)
    return {
      chartType: 'line' as const,
      series: [
        { name: 'Candles', type: 'candlestick', data: marketChartData.candles },
        { name: 'MA 20', type: 'line', data: marketChartData.ma20 },
        { name: 'MA 50', type: 'line', data: marketChartData.ma50 },
        { name: 'MA 200', type: 'line', data: marketChartData.ma200 },
        { name: 'Volume', type: 'bar', data: marketChartData.volume }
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

  const currentConfig = getMarketChartConfig();

  // Filter Companies by Sector & Search query
  const filteredCompanies = companies.filter(c => {
    const matchesSector = 
      selectedSector === 'All' || 
      selectedSector === 'All Sectors' || 
      c.sector?.toLowerCase() === selectedSector.toLowerCase();
      
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = 
      !query || 
      c.companyName?.toLowerCase().includes(query) || 
      c.symbol?.toLowerCase().includes(query) ||
      c.companyCode?.toLowerCase().includes(query) ||
      c.sector?.toLowerCase().includes(query);

    return matchesSector && matchesSearch;
  });

  // Calculate dynamic price change percentage
  const getCompanyChangePercentage = (comp: MarketCompany) => {
    if (comp.priceChangePercentage !== undefined && comp.priceChangePercentage !== 0) {
      return comp.priceChangePercentage;
    }
    if (comp.openPrice && comp.openPrice > 0 && comp.currentPrice) {
      return ((comp.currentPrice - comp.openPrice) / comp.openPrice) * 100;
    }
    return 0;
  };

  // Calculate Top Gainers & Losers from live companies (strictly positive for gainers, strictly negative for losers)
  const topGainers = [...companies]
    .map(c => ({ ...c, calcChange: getCompanyChangePercentage(c) }))
    .filter(c => c.calcChange > 0)
    .sort((a, b) => b.calcChange - a.calcChange)
    .slice(0, 3);

  const topLosers = [...companies]
    .map(c => ({ ...c, calcChange: getCompanyChangePercentage(c) }))
    .filter(c => c.calcChange < 0)
    .sort((a, b) => a.calcChange - b.calcChange)
    .slice(0, 3);

  // Helper for relative time ago
  const getTimeAgo = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} mins ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${Math.floor(diffHours / 24)}d ago`;
    } catch {
      return dateStr;
    }
  };

  const getLogoColorClass = (idx: number) => {
    const classes = ['bg-dark-blue', 'bg-blue', 'bg-light-blue', 'bg-green', 'bg-purple', 'bg-orange'];
    return classes[idx % classes.length];
  };

  // Calculations derived directly from backend values
  const totalTradesCount = activitySummary?.totalTrades ?? activitySummary?.totalTradesCount ?? 0;
  const todayTradesCount = activitySummary?.todayTradesCount ?? 0;
  const totalTradedValue = activitySummary?.totalTradedValue ?? 0;
  const todayTradedValue = activitySummary?.todayTradedValue ?? 0;
  const activeCompaniesCount = activitySummary?.activeCompaniesCount ?? companies.length;
  const totalCompaniesCount = companies.length || activeCompaniesCount;
  const inFocusCompaniesCount = companies.filter((c) => Math.abs(c.priceChangePercentage ?? 0) > 0).length;
  const activeInvestorsCount = activitySummary?.activeInvestorsCount ?? activitySummary?.activeInvestors ?? 0;
  const marketStatus = activitySummary?.marketStatus || 'OPEN';

  const totalVolumeShares = companies.reduce((sum, c) => sum + (c.volumeShares || c.volume24h || 0), 0);

  return (
    <div className="im-container">
      {/* Top Header */}
      <Header />

      <main className="im-main">
        {/* Title Area */}
        <div className="im-title-area">
          <div className="title-left">
            <h1>Internal Market Overview</h1>
            <p>Trade shares of Atirath Group companies within a trusted and transparent internal market.</p>
          </div>
          <div className="title-right">
            <div className="market-status">
              <div 
                className="status-indicator" 
                style={{ 
                  backgroundColor: marketStatus.toUpperCase() === 'CLOSED' ? '#ef4444' : '#10b981' 
                }}
              ></div>
              <span className="market-hours-label">Market Status</span>
              <span 
                className={`status-text ${marketStatus.toUpperCase() === 'CLOSED' ? 'closed' : 'open'}`}
                style={{ textTransform: 'capitalize' }}
              >
                {marketStatus.toLowerCase()}
              </span>
              <span className="time-range">{activitySummary?.marketHours || '—'}</span>
            </div>
            <button className="btn-primary" onClick={() => navigate('/group-companies')}>
              <Plus size={16} />
              Place Order
            </button>
          </div>
        </div>

        {/* KPI Cards — 100% Backend API Values */}
        <div className="kpi-grid">
          {/* 1. Total Companies */}
          <div className="kpi-card">
            <div className="kpi-icon blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#1A56DB">
                <rect x="5" y="13" width="4" height="7" rx="1" />
                <rect x="10" y="6" width="4" height="14" rx="1" />
                <rect x="15" y="10" width="4" height="10" rx="1" />
              </svg>
            </div>
            <div className="kpi-content">
              <span className="kpi-label">Total Companies</span>
              <span className="kpi-value">
                {totalCompaniesCount}
              </span>
              <span className="kpi-subtext">{inFocusCompaniesCount} in focus today</span>
            </div>
          </div>

          {/* 2. Total Traded Value */}
          <div className="kpi-card">
            <div className="kpi-icon green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </div>
            <div className="kpi-content">
              <span className="kpi-label">Total Traded Value</span>
              <span className="kpi-value">
                {formatCurrency(totalTradedValue)}
              </span>
              <span className={`kpi-subtext ${(activitySummary?.tradedValueChangePercentage ?? 0) >= 0 ? 'positive' : 'negative'}`}>
                {`${(activitySummary?.tradedValueChangePercentage ?? 0) >= 0 ? '↑ +' : '↓ '}${Number(activitySummary?.tradedValueChangePercentage ?? 0).toFixed(2)}% vs. yesterday`}
              </span>
            </div>
          </div>

          {/* 3. Total Trades */}
          <div className="kpi-card">
            <div className="kpi-icon teal">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9h14M14 5l4 4-4 4" />
                <path d="M20 15H6M10 19l-4-4 4-4" />
              </svg>
            </div>
            <div className="kpi-content">
              <span className="kpi-label">Total Trades</span>
              <span className="kpi-value">
                {totalTradesCount.toLocaleString('en-IN')}
              </span>
              <span className={`kpi-subtext ${(activitySummary?.tradesChangePercentage ?? 0) >= 0 ? 'positive' : 'negative'}`}>
                {`${(activitySummary?.tradesChangePercentage ?? 0) >= 0 ? '↑ +' : '↓ '}${Number(activitySummary?.tradesChangePercentage ?? 0).toFixed(2)}% vs. yesterday`}
              </span>
            </div>
          </div>

          {/* 4. Active Investors */}
          <div className="kpi-card">
            <div className="kpi-icon purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#7C3AED">
                <circle cx="12" cy="7" r="3.5" />
                <path d="M12 11.5c-2.7 0-5.5 1.5-5.5 4.5v2h11v-2c0-3-2.8-4.5-5.5-4.5z" />
                <circle cx="5" cy="9.5" r="2.5" />
                <path d="M5 13.5c-2 0-4 1-4 3v1.5h4v-1.5c0-.6.3-1.3.8-1.8-.3-.4-.8-.7-1.3-.7z" />
                <circle cx="19" cy="9.5" r="2.5" />
                <path d="M19 13.5c-.5 0-1 .3-1.3.7.5.5.8 1.2.8 1.8v1.5h4V16.5c0-2-2-3-4-3z" />
              </svg>
            </div>
            <div className="kpi-content">
              <span className="kpi-label">Active Investors</span>
              <span className="kpi-value">
                {activeInvestorsCount.toLocaleString('en-IN')}
              </span>
              <span className={`kpi-subtext ${(activitySummary?.activeInvestorsChangePercentage ?? 0) >= 0 ? 'positive' : 'negative'}`}>
                {`${(activitySummary?.activeInvestorsChangePercentage ?? 0) >= 0 ? '↑ +' : '↓ '}${Number(activitySummary?.activeInvestorsChangePercentage ?? 0).toFixed(2)}% vs. last week`}
              </span>
            </div>
          </div>
        </div>

        {/* 1. Market Performance (Full Width Dark Navy Authentic Trading Chart matching user's image) */}
        <div style={{
          backgroundColor: '#0B132B',
          borderRadius: '16px',
          border: '1px solid #1E293B',
          padding: '1.25rem 1.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 10px 25px -5px rgba(11, 19, 43, 0.5)',
          color: '#F8FAFC'
        }}>
          {/* Card Header Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, color: '#F8FAFC', fontSize: '1.25rem', fontWeight: 700 }}>Market Performance</h3>
              </div>

              {/* Live Market Price & Change */}
              {marketStats ? (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', background: '#0F172A', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
                  <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#F8FAFC' }}>
                    ₹ {marketStats.avgPrice.toFixed(2)}
                  </span>
                  <span style={{ 
                    fontSize: '0.85rem', 
                    fontWeight: 600, 
                    color: marketStats.isPositive ? '#00E599' : '#FF3B30',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}>
                    {marketStats.isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {marketStats.isPositive ? '+' : ''}{marketStats.changePct.toFixed(2)}%
                  </span>
                </div>
              ) : null}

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
                {['1D', '1W', '1M', '3M', '1Y', 'All'].map(pill => (
                  <button
                    key={pill}
                    onClick={() => setTimeFilter(pill)}
                    style={{
                      padding: '4px 11px',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      background: timeFilter === pill ? '#2563EB' : 'transparent',
                      color: timeFilter === pill ? '#FFFFFF' : '#94A3B8'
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
                title="Expand Market Chart"
              >
                <Maximize size={16} />
              </button>
            </div>
          </div>

          {/* Indicator Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', padding: '0.4rem 0', borderTop: '1px solid #1E293B', borderBottom: '1px solid #1E293B', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {currentConfig.legendItems.map((item, idx) => (
                <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#94A3B8', fontWeight: 500 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}></span>
                  <span style={{ color: item.color, fontWeight: 600 }}>{item.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Chart Rendering Container */}
          <div style={{ height: '340px', width: '100%', position: 'relative' }}>
            {(!marketStats || companies.length === 0) ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                <span style={{ color: '#94A3B8', fontSize: '0.85rem' }}>No market performance data available.</span>
              </div>
            ) : (
              <ReactApexChart 
                key={`inline-${chartType}-${timeFilter}`}
              options={{
                chart: {
                  type: currentConfig.chartType,
                  toolbar: { show: false },
                  animations: { enabled: false },
                  fontFamily: 'inherit',
                  parentHeightOffset: 0,
                  background: 'transparent'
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
                    format: timeFilter === '1D' ? 'HH:mm' : 'dd MMM'
                  },
                  axisBorder: { show: false },
                  axisTicks: { show: false },
                  tooltip: { enabled: false }
                },
                yaxis: currentConfig.yaxis as any,
                grid: {
                  borderColor: '#1E293B80',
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
                legend: { show: false }
              }} 
              series={currentConfig.series as any} 
              type={currentConfig.chartType} 
              height="100%" 
              width="100%" 
            />
          )}
        </div>
      </div>

        {/* 2. All Group Companies Table (100% API Powered) */}
        <div className="card table-card mb-4">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <h3>All Group Companies</h3>
              <Link to="/group-companies" className="view-all">View All →</Link>
            </div>
            <div className="table-actions">
              {/* Search Bar */}
              <div className="search-small">
                <Search size={14} color="#94A3B8" />
                <input 
                  type="text" 
                  placeholder="Search companies..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Sector Dropdown (From GET /market/companies/sectors) */}
              <div className="dropdown" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <select 
                  value={selectedSector} 
                  onChange={(e) => setSelectedSector(e.target.value)}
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
                  <option value="All">All Sectors</option>
                  {sectors.map(sec => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
                <ChevronDown size={14} style={{ position: 'absolute', right: 0, pointerEvents: 'none', color: '#64748B' }} />
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Sector</th>
                  <th>Last Price (₹)</th>
                  <th>Change</th>
                  <th>Day High</th>
                  <th>Day Low</th>
                  <th>Volume (Shares)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.length > 0 ? (
                  filteredCompanies.slice(0, 6).map((comp, idx) => {
                    const changePct = getCompanyChangePercentage(comp);
                    const isPositive = changePct >= 0;
                    const high = comp.highPrice ?? comp.dayHigh ?? comp.high52Week ?? comp.currentPrice;
                    const low = comp.lowPrice ?? comp.dayLow ?? comp.low52Week ?? comp.currentPrice;
                    const volume = comp.volumeShares ?? comp.volume24h ?? 0;

                    return (
                      <tr key={comp.companyId || comp.symbol || idx}>
                        <td>
                          <div 
                            className="company-cell" 
                            style={{ cursor: 'pointer' }}
                            onClick={() => navigate('/company-details', { 
                              state: { 
                                companyId: comp.companyId, 
                                symbol: comp.symbol,
                                companyName: comp.companyName,
                                activeTab: 'Overview'
                              } 
                            })}
                          >
                            <div className={`c-logo ${getLogoColorClass(idx)} small round`} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '12px', borderRadius: '50%' }}>
                              {comp.companyName ? comp.companyName.charAt(0) : 'C'}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600, color: '#0F172A' }}>{comp.companyName}</span>
                              <span style={{ fontSize: '11px', color: '#64748B' }}>{comp.symbol}</span>
                            </div>
                          </div>
                        </td>
                        <td>{comp.sector || 'General'}</td>
                        <td className="price-blue">{comp.currentPrice ? comp.currentPrice.toFixed(2) : '0.00'}</td>
                        <td className={isPositive ? 'positive' : 'negative'}>
                          {isPositive ? '+' : ''}{changePct.toFixed(2)}%
                        </td>
                        <td className="fw-600">{high ? high.toFixed(2) : '-'}</td>
                        <td className="fw-600">{low ? low.toFixed(2) : '-'}</td>
                        <td className="fw-600">{volume.toLocaleString('en-IN')}</td>
                        <td><span className="status-badge active">{comp.status || 'Active'}</span></td>
                        <td>
                          <div className="action-cell">
                            <button 
                              className="btn-view" 
                              onClick={() => navigate('/company-details', { 
                                state: { 
                                  companyId: comp.companyId, 
                                  symbol: comp.symbol,
                                  companyName: comp.companyName,
                                  activeTab: 'Overview'
                                } 
                              })}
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
                    <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: '#64748B' }}>
                      No companies found matching your search or sector filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {filteredCompanies.length > 6 && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 20px',
              borderTop: '1px solid #F1F5F9',
              backgroundColor: '#FAFAFC',
              fontSize: '13px',
              color: '#64748B'
            }}>
              <span>Showing 6 of {filteredCompanies.length} companies</span>
              <Link 
                to="/group-companies" 
                style={{
                  color: '#1A56DB',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                View all {filteredCompanies.length} companies →
              </Link>
            </div>
          )}
        </div>

        {/* 3. Bottom Grid: Market Activity | Recent Activity | Top Gainers & Top Losers */}
        <div className="overview-bottom-grid im-bottom-grid mb-4">
          {/* Column 1: Market Activity (100% API Values) */}
          <div className="card chart-card">
            <div className="card-header border-none pb-0">
              <h3>Market Activity</h3>
            </div>
            <div className="activity-list">
              <div className="activity-item">
                <div className="a-icon bg-green-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#10B981">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                  </svg>
                </div>
                <div className="a-content">
                  <div className="a-label-val">
                    <span className="a-label">Buy Orders</span>
                    <span className="a-val">
                      {Number((activitySummary as { buyOrdersCount?: number; buyOrders?: number } | null)?.buyOrdersCount ?? (activitySummary as { buyOrders?: number } | null)?.buyOrders ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                {(() => {
                  const pct = Number((activitySummary as { buyOrdersChangePercentage?: number } | null)?.buyOrdersChangePercentage ?? 0);
                  return (
                    <span className={`a-change ${pct >= 0 ? 'positive' : 'negative'}`}>
                      {pct >= 0 ? `↑ +${pct}%` : `↓ ${pct}%`}
                    </span>
                  );
                })()}
              </div>

              <div className="activity-item">
                <div className="a-icon" style={{ backgroundColor: '#FEE2E2' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#EF4444">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                  </svg>
                </div>
                <div className="a-content">
                  <div className="a-label-val">
                    <span className="a-label">Sell Orders</span>
                    <span className="a-val">
                      {Number((activitySummary as { sellOrdersCount?: number; sellOrders?: number } | null)?.sellOrdersCount ?? (activitySummary as { sellOrders?: number } | null)?.sellOrders ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                {(() => {
                  const pct = Number((activitySummary as { sellOrdersChangePercentage?: number } | null)?.sellOrdersChangePercentage ?? 0);
                  return (
                    <span className={`a-change ${pct >= 0 ? 'positive' : 'negative'}`}>
                      {pct >= 0 ? `↑ +${pct}%` : `↓ ${pct}%`}
                    </span>
                  );
                })()}
              </div>

              <div className="activity-item">
                <div className="a-icon bg-purple-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 9h14M14 5l4 4-4 4" />
                    <path d="M20 15H6M10 19l-4-4 4-4" />
                  </svg>
                </div>
                <div className="a-content">
                  <div className="a-label-val">
                    <span className="a-label">Trades Executed</span>
                    <span className="a-val">{totalTradesCount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                {(() => {
                  const pct = Number(activitySummary?.tradesChangePercentage ?? 0);
                  return (
                    <span className={`a-change ${pct >= 0 ? 'positive' : 'negative'}`}>
                      {pct >= 0 ? `↑ +${pct}%` : `↓ ${pct}%`}
                    </span>
                  );
                })()}
              </div>

              <div className="activity-item">
                <div className="a-icon bg-blue-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                    <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
                  </svg>
                </div>
                <div className="a-content">
                  <div className="a-label-val">
                    <span className="a-label">Total Volume (Shares)</span>
                    <span className="a-val">{totalVolumeShares.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                {(() => {
                  const pct = Number((activitySummary as { volumeChangePercentage?: number } | null)?.volumeChangePercentage ?? 0);
                  return (
                    <span className={`a-change ${pct >= 0 ? 'positive' : 'negative'}`}>
                      {pct >= 0 ? `↑ +${pct}%` : `↓ ${pct}%`}
                    </span>
                  );
                })()}
              </div>

              <div className="activity-item">
                <div className="a-icon bg-orange-light">
                  <span style={{ fontSize: '18px', fontWeight: '700', color: '#F97316' }}>₹</span>
                </div>
                <div className="a-content">
                  <div className="a-label-val">
                    <span className="a-label">Total Turnover (₹)</span>
                    <span className="a-val">
                      {Number(totalTradedValue || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                {(() => {
                  const pct = Number(activitySummary?.tradedValueChangePercentage ?? 0);
                  return (
                    <span className={`a-change ${pct >= 0 ? 'positive' : 'negative'}`}>
                      {pct >= 0 ? `↑ +${pct}%` : `↓ ${pct}%`}
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Column 2: Recent Activity (Top 6 real executed trades) */}
          <div className="card list-card recent-activity">
            <div className="card-header">
              <h3>Recent Activity</h3>
              <a 
                href="#recent-trades" 
                className="view-all"
                onClick={(e) => {
                  e.preventDefault();
                  const firstTarget = recentTrades[0] || companies[0];
                  navigate('/company-details', {
                    state: {
                      companyId: firstTarget?.companyId,
                      symbol: firstTarget?.symbol,
                      activeTab: 'Recent Trades'
                    }
                  });
                }}
                style={{ cursor: 'pointer' }}
              >
                View All →
              </a>
            </div>
            <div className="activity-timeline">
              {recentTrades.slice(0, 6).map((trade, idx) => {
                const price = trade.tradePrice ?? trade.price ?? 0;
                return (
                  <div
                    key={trade.tradeId || idx}
                    className="timeline-item"
                    style={{ cursor: trade.companyId ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (trade.companyId) {
                        navigate('/company-details', {
                          state: { companyId: trade.companyId, symbol: trade.symbol, activeTab: 'Recent Trades' }
                        });
                      }
                    }}
                  >
                    <div className={`c-logo ${getLogoColorClass(idx)} small round`} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '11px', borderRadius: '50%' }}>
                      {trade.companyName ? trade.companyName.charAt(0) : 'T'}
                    </div>
                    <div className="tl-content">
                      <h4>{trade.companyName}</h4>
                      <p>{trade.quantity} shares traded at ₹{price.toFixed(2)}</p>
                    </div>
                    <span className="tl-time">{getTimeAgo(trade.executedAt)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: Top Gainers & Top Losers (Live Computed from Companies API) */}
          <div className="gainers-losers-col im-gainers-losers-row">
            <div className="card list-card">
              <div className="card-header">
                <h3>Top Gainers</h3>
                <a 
                  href="#top-gainers" 
                  className="view-all"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/top-gainers');
                  }}
                >
                  View All →
                </a>
              </div>
              <div className="list-header">
                <span className="l-company">Company</span>
                <span className="l-price">Price (₹)</span>
                <span className="l-change">Change</span>
              </div>
              <div className="list-items">
                {topGainers.length > 0 ? (
                  topGainers.map((comp, idx) => {
                    const changePct = comp.calcChange;
                    return (
                      <div 
                        key={comp.companyId || comp.symbol || idx} 
                        className="list-item" 
                        style={{ cursor: 'pointer', gap: '10px', alignItems: 'center' }}
                        onClick={() => navigate('/company-details', { state: { companyId: comp.companyId, symbol: comp.symbol } })}
                      >
                        <div className="company-cell l-company" style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                          <div className={`c-logo ${getLogoColorClass(idx)} small`} style={{ width: '24px', height: '24px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '11px', borderRadius: '4px' }}>
                            {comp.companyName ? comp.companyName.charAt(0) : 'G'}
                          </div>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={comp.companyName}>{comp.companyName}</span>
                        </div>
                        <span className="fw-600 l-price" style={{ flexShrink: 0 }}>{comp.currentPrice.toFixed(2)}</span>
                        <span className="positive l-change" style={{ flexShrink: 0 }}>
                          +{changePct.toFixed(2)}%
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '0.75rem', fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
                    No gainers today
                  </div>
                )}
              </div>
            </div>

            <div className="card list-card">
              <div className="card-header">
                <h3>Top Losers</h3>
                <a 
                  href="#top-losers" 
                  className="view-all"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/toplosers');
                  }}
                >
                  View All →
                </a>
              </div>
              <div className="list-header">
                <span className="l-company">Company</span>
                <span className="l-price">Price (₹)</span>
                <span className="l-change">Change</span>
              </div>
              <div className="list-items">
                {topLosers.length > 0 ? (
                  topLosers.map((comp, idx) => {
                    const changePct = comp.calcChange;
                    return (
                      <div 
                        key={comp.companyId || comp.symbol || idx} 
                        className="list-item" 
                        style={{ cursor: 'pointer', gap: '10px', alignItems: 'center' }}
                        onClick={() => navigate('/company-details', { state: { companyId: comp.companyId, symbol: comp.symbol } })}
                      >
                        <div className="company-cell l-company" style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                          <div className="c-logo bg-dark-blue small" style={{ width: '24px', height: '24px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '11px', borderRadius: '4px' }}>
                            {comp.companyName ? comp.companyName.charAt(0) : 'L'}
                          </div>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={comp.companyName}>{comp.companyName}</span>
                        </div>
                        <span className="fw-600 l-price" style={{ flexShrink: 0 }}>{comp.currentPrice.toFixed(2)}</span>
                        <span className="negative l-change">
                          {changePct.toFixed(2)}%
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '0.75rem', fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
                    No decliners today
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Chart Expanded Modal (Dark Navy Theme Matching User Image) */}
      {isChartExpanded && (
        <div className="im-modal-overlay">
          <div className="im-modal-card">
            <div className="im-modal-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0, color: '#F8FAFC', fontSize: '1.5rem', fontWeight: 700 }}>Market Performance</h2>
                </div>

                {marketStats ? (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', background: '#0F172A', padding: '0.4rem 0.85rem', borderRadius: '8px', border: '1px solid #1E293B' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#F8FAFC' }}>
                      ₹ {marketStats.avgPrice.toFixed(2)}
                    </span>
                    <span style={{ 
                      fontSize: '0.9rem', 
                      fontWeight: 600, 
                      color: marketStats.isPositive ? '#00E599' : '#FF3B30'
                    }}>
                      {marketStats.isPositive ? '+' : ''}{marketStats.changePct.toFixed(2)}%
                    </span>
                  </div>
                ) : null}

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
                  {['1D', '1W', '1M', '3M', '1Y', 'All'].map(pill => (
                    <button 
                      key={pill}
                      onClick={() => setTimeFilter(pill)} 
                      style={{ 
                        border: 'none', 
                        padding: '0.5rem 1.1rem', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        background: timeFilter === pill ? '#2563EB' : 'transparent', 
                        fontWeight: 600, 
                        color: timeFilter === pill ? '#FFFFFF' : '#94A3B8', 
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
            
            <div style={{ flex: 1, width: '100%', height: '100%', position: 'relative' }}>
              {(!marketStats || companies.length === 0) ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                  <span style={{ color: '#94A3B8', fontSize: '0.9rem' }}>No market performance data available.</span>
                </div>
              ) : (
                <ReactApexChart 
                  key={`modal-${chartType}-${timeFilter}`}
                options={{
                  chart: {
                    type: currentConfig.chartType,
                    toolbar: { show: false },
                    animations: { enabled: false },
                    fontFamily: 'inherit',
                    parentHeightOffset: 0,
                    background: 'transparent'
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
                      format: timeFilter === '1D' ? 'HH:mm' : 'dd MMM'
                    },
                    axisBorder: { show: false },
                    axisTicks: { show: false },
                    tooltip: { enabled: false }
                  },
                  yaxis: currentConfig.yaxis as any,
                  grid: {
                    borderColor: '#1E293B80',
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
                  legend: { show: false }
                }} 
                series={currentConfig.series as any} 
                type={currentConfig.chartType} 
                height="100%" 
                width="100%" 
              />
            )}
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalMarket;