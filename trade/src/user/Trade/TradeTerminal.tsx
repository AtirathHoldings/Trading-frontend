import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  Globe,
  Lightbulb,
  Maximize,
  TrendingDown,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import ReactApexChart from 'react-apexcharts';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../components/Header';
import logoIcon from '../../assets/images/logo-icon.png';
import '../../style/tradestyle/TradeTerminal.css';
import '../../style/internalmarketstyle/MarketAndChart.css';
import {
  buildOhlcChartSeries,
  calculateSmoothMA,
  type OhlcCandlePoint,
} from '../InternalMarket/marketApi';
import {
  fetchPriceHistoryCandles,
  formatExactInr,
  formatIndianNumber,
  formatWholeInr,
  LOT_SIZE,
  marketFetch,
  normalizeOrderType,
  resolveApiAssetUrl,
  type TradeTerminalSnapshot,
  unwrapApiData,
} from './tradeApi';

interface CompanyOption {
  companyId: number;
  companyName: string;
  symbol: string;
  sector: string;
}

const TradeTerminal: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialSymbol =
    (location.state as { symbol?: string } | null)?.symbol ||
    searchParams.get('symbol') ||
    'ATG-H';

  const [selectedSymbol, setSelectedSymbol] = useState<string>(initialSymbol);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);

  const [snapshot, setSnapshot] = useState<TradeTerminalSnapshot | null>(null);
  const [priceHistory, setPriceHistory] = useState<OhlcCandlePoint[]>([]);

  const [orderSide, setOrderSide] = useState<'Buy' | 'Sell'>(
    (location.state as { orderSide?: 'Buy' | 'Sell' } | null)?.orderSide || 'Buy'
  );
  const [orderType, setOrderType] = useState('Limit Order');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [activeChartTab, setActiveChartTab] = useState<'Price Chart' | 'Depth Chart'>('Price Chart');
  const [chartType, setChartType] = useState<'All' | 'Candlestick' | 'Line' | 'Bar'>('All');
  const [timeframe, setTimeframe] = useState('1D');
  const [isChartExpanded, setIsChartExpanded] = useState(false);
  const [formError, setFormError] = useState('');

  // Load company options once
  useEffect(() => {
    let mounted = true;
    marketFetch('/market/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!mounted || !json) return;
        const list = unwrapApiData<CompanyOption[]>(json, []);
        if (Array.isArray(list)) setCompanies(list);
      })
      .catch((err) => console.error('Failed to load companies list:', err));
    return () => {
      mounted = false;
    };
  }, []);

  // Load Trade Terminal snapshot (+ 6s live refresh)
  useEffect(() => {
    let mounted = true;
    const loadSnapshot = async () => {
      try {
        const res = await marketFetch(`/trade/terminal/${encodeURIComponent(selectedSymbol)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const data = unwrapApiData<TradeTerminalSnapshot | null>(json, null);
        if (!mounted || !data) return;
        setSnapshot(data);
        setPrice((prev) => (prev ? prev : String(data.company.currentPrice)));
      } catch (err) {
        console.error('Error fetching Trade Terminal snapshot:', err);
      }
    };
    loadSnapshot();
    const id = window.setInterval(() => loadSnapshot(), 6000);
    return () => {
      mounted = false;
      window.clearInterval(id);
    };
  }, [selectedSymbol]);

  // Reset limit price input when switching company
  const handleSelectCompany = (sym: string) => {
    setShowCompanyMenu(false);
    setSelectedSymbol(sym);
    setPrice('');
    setFormError('');
  };

  // Load real OHLC price history for chart whenever company or timeframe changes
  useEffect(() => {
    const compId = snapshot?.company?.companyId;
    if (!compId) return;
    let cancelled = false;
    fetchPriceHistoryCandles(compId, timeframe)
      .then((candles) => {
        if (!cancelled) setPriceHistory(candles);
      })
      .catch((err) => console.error('Error fetching price history:', err));
    return () => {
      cancelled = true;
    };
  }, [snapshot?.company?.companyId, timeframe]);

  const currentMarketPrice = snapshot?.company?.currentPrice ?? 0;

  const effectiveSharesQty = useMemo(() => {
    const q = parseFloat(quantity) || 0;
    const multiplier = orderType === 'Lot' ? LOT_SIZE : 1;
    return Math.max(0, Math.floor(q * multiplier));
  }, [quantity, orderType]);

  const effectiveUnitPrice = useMemo(() => {
    if (orderType === 'Market Order') return currentMarketPrice;
    return parseFloat(price) || 0;
  }, [orderType, price, currentMarketPrice]);

  const rawOrderValue = useMemo(
    () => Number((effectiveSharesQty * effectiveUnitPrice).toFixed(2)),
    [effectiveSharesQty, effectiveUnitPrice]
  );

  const estimatedChargesNum = useMemo(() => {
    const fee = Number((rawOrderValue * 0.001).toFixed(2));
    const gst = Number((fee * 0.18).toFixed(2));
    return Number((fee + gst).toFixed(2));
  }, [rawOrderValue]);

  const totalAmountNum = useMemo(() => {
    if (rawOrderValue <= 0) return 0;
    return orderSide === 'Buy'
      ? Number((rawOrderValue + estimatedChargesNum).toFixed(2))
      : Number(Math.max(0, rawOrderValue - estimatedChargesNum).toFixed(2));
  }, [rawOrderValue, estimatedChargesNum, orderSide]);

  const company = snapshot?.company;

  const priceChange = company?.priceChange !== undefined && company?.priceChange !== 0
    ? company.priceChange
    : ((company?.currentPrice && company?.openPrice) ? Number((company.currentPrice - company.openPrice).toFixed(2)) : 0);

  const priceChangePercentage = company?.priceChangePercentage !== undefined && company?.priceChangePercentage !== 0
    ? company.priceChangePercentage
    : ((company?.currentPrice && company?.openPrice && company.openPrice > 0)
        ? Number((((company.currentPrice - company.openPrice) / company.openPrice) * 100).toFixed(2))
        : 0);

  const isPositive = priceChange >= 0;

  const chartData = useMemo(() => {
    if (priceHistory && priceHistory.length > 0) {
      return buildOhlcChartSeries(priceHistory, '#00875A', '#7A1C25', company?.volumeShares || 0);
    }
    if (snapshot?.recentTrades && snapshot.recentTrades.length > 0) {
      const sortedTrades = [...snapshot.recentTrades].sort(
        (a, b) => new Date(a.executedAt || a.time).getTime() - new Date(b.executedAt || b.time).getTime()
      );
      const candlesFromTrades = sortedTrades.map((t, idx) => {
        const p = t.tradePrice ?? t.price;
        const prev = idx > 0 ? (sortedTrades[idx - 1].tradePrice ?? sortedTrades[idx - 1].price) : p;
        return {
          priceTime: t.executedAt || t.time,
          openPrice: prev,
          highPrice: Math.max(p, prev),
          lowPrice: Math.min(p, prev),
          closePrice: p,
          volumeShares: t.quantity,
        };
      });
      return buildOhlcChartSeries(candlesFromTrades, '#00875A', '#7A1C25', 100);
    }
    if (company) {
      return buildOhlcChartSeries(
        [
          {
            priceTime: new Date().toISOString(),
            openPrice: company.openPrice ?? company.previousClose ?? company.currentPrice,
            highPrice: company.dayHigh ?? company.currentPrice,
            lowPrice: company.dayLow ?? company.currentPrice,
            closePrice: company.currentPrice,
            volumeShares: company.volumeShares ?? 0,
          },
        ],
        '#00875A',
        '#7A1C25',
        0
      );
    }
    return { candles: [], volume: [], closeSeries: [], ma20: [], ma50: [], ma200: [] };
  }, [priceHistory, snapshot?.recentTrades, company]);

  const allYValues = chartData.candles.flatMap((c) => c.y);
  const minCandle = allYValues.length > 0 ? Math.min(...allYValues) : (company?.dayLow || (company?.currentPrice ?? 100) * 0.95);
  const maxCandle = allYValues.length > 0 ? Math.max(...allYValues) : (company?.dayHigh || (company?.currentPrice ?? 100) * 1.05);
  const priceMargin = (maxCandle - minCandle) * 0.08 || 2;
  const minPrice = Math.floor(minCandle - priceMargin);
  const maxPrice = Math.ceil(maxCandle + priceMargin);

  const maxVolume = chartData.volume.length > 0
    ? Math.max(...chartData.volume.map((v) => v.y || 0))
    : 1000;

  const currentConfig = useMemo(() => {
    const lineData = chartData.closeSeries;

    if (chartType === 'Candlestick') {
      return {
        chartType: 'candlestick' as const,
        series: [
          { name: 'Candles', type: 'candlestick', data: chartData.candles },
          { name: 'Volume', type: 'bar', data: chartData.volume },
        ],
        stroke: {
          width: [1, 0],
          colors: ['transparent', 'transparent'],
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
              formatter: (val: number) => `₹ ${val.toFixed(0)}`,
            },
          },
          { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
        ],
        legendItems: [
          { label: 'Candlestick', color: '#00E599' },
          { label: 'Volume', color: '#64748B' },
        ],
      };
    }

    if (chartType === 'Line') {
      return {
        chartType: 'line' as const,
        series: [
          { name: 'Price', type: 'line', data: lineData },
          { name: 'Volume', type: 'bar', data: chartData.volume },
        ],
        stroke: {
          width: [2.5, 0],
          curve: 'smooth' as const,
          colors: ['#00E599', 'transparent'],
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
              formatter: (val: number) => `₹ ${val.toFixed(0)}`,
            },
          },
          { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
        ],
        legendItems: [
          { label: 'Price (Line)', color: '#00E599' },
          { label: 'Volume', color: '#64748B' },
        ],
      };
    }

    if (chartType === 'Bar') {
      return {
        chartType: 'bar' as const,
        series: [
          { name: 'Price', type: 'bar', data: lineData },
        ],
        stroke: {
          width: [0],
          colors: ['transparent'],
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
              formatter: (val: number) => `₹ ${val.toFixed(0)}`,
            },
          },
        ],
        legendItems: [
          { label: 'Price (Bar)', color: '#00E599' },
        ],
      };
    }

    // Default 'All'
    return {
      chartType: 'line' as const,
      series: [
        { name: 'Candles', type: 'candlestick', data: chartData.candles },
        { name: 'MA 20', type: 'line', data: chartData.ma20 },
        { name: 'MA 50', type: 'line', data: chartData.ma50 },
        { name: 'MA 200', type: 'line', data: chartData.ma200 },
        { name: 'Volume', type: 'bar', data: chartData.volume },
      ],
      stroke: {
        width: [1, 2, 2, 2, 0],
        curve: 'smooth' as const,
        colors: ['transparent', '#3B82F6', '#F59E0B', '#8B5CF6', 'transparent'],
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
            formatter: (val: number) => `₹ ${val.toFixed(0)}`,
          },
        },
        { seriesName: 'MA 20', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'MA 50', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'MA 200', show: false, min: minPrice, max: maxPrice },
        { seriesName: 'Volume', show: false, min: 0, max: maxVolume * 4.5 },
      ],
      legendItems: [
        { label: 'Candlestick', color: '#00E599' },
        { label: 'MA 20 (Fast)', color: '#3B82F6' },
        { label: 'MA 50 (Trend)', color: '#F59E0B' },
        { label: 'MA 200 (Base)', color: '#8B5CF6' },
        { label: 'Volume', color: '#64748B' },
      ],
    };
  }, [chartData, chartType, minPrice, maxPrice, maxVolume]);

  const apexOptions = useMemo(() => ({
    chart: {
      type: currentConfig.chartType,
      toolbar: { show: false },
      fontFamily: 'inherit',
      parentHeightOffset: 0,
      background: '#080E24',
    },
    theme: { mode: 'dark' as const },
    stroke: currentConfig.stroke as any,
    plotOptions: {
      candlestick: {
        colors: { upward: '#00E599', downward: '#FF3B30' },
        wick: { useFillColor: true },
      },
      bar: {
        columnWidth: '55%',
      },
    },
    xaxis: {
      type: 'datetime' as const,
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        datetimeUTC: false,
        format: timeframe === '1D' ? 'HH:mm' : 'dd MMM',
        hideOverlappingLabels: true,
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: currentConfig.yaxis as any,
    grid: {
      borderColor: '#121E3E',
      strokeDashArray: 2,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
      padding: { bottom: 0, left: 10, right: 10, top: 10 },
    },
    colors: currentConfig.colors,
    tooltip: {
      theme: 'dark' as const,
      shared: true,
      x: { format: 'dd MMM yyyy, HH:mm' },
      y: {
        formatter: (val: number) =>
          val !== undefined && val !== null ? `₹ ${val.toFixed(2)}` : '',
      },
    },
    annotations: {
      yaxis: [
        {
          y: company?.currentPrice ?? 0,
          borderColor: '#00E599',
          strokeDashArray: 3,
          borderWidth: 1.5,
          label: {
            borderColor: '#00E599',
            style: {
              color: '#FFFFFF',
              background: '#00E599',
              fontWeight: 600,
              fontSize: '10px',
            },
            text: `₹ ${company?.currentPrice?.toFixed(2) || '0.00'}`,
          },
        },
      ],
    },
    legend: { show: false },
  }), [currentConfig, timeframe, company?.currentPrice]);

  const handlePreviewOrder = () => {
    setFormError('');
    if (effectiveSharesQty <= 0) {
      setFormError('Please enter a valid quantity.');
      return;
    }
    if (effectiveUnitPrice <= 0) {
      setFormError('Please enter a valid price per share.');
      return;
    }

    navigate('/trade/buy', {
      state: {
        symbol: snapshot?.company?.symbol || selectedSymbol,
        companyId: snapshot?.company?.companyId,
        orderSide,
        orderType: orderType === 'Lot' ? 'Limit Order' : orderType,
        quantity: String(effectiveSharesQty),
        price: String(effectiveUnitPrice),
      },
    });
  };

  const comp = snapshot?.company;
  const asks = snapshot?.orderBook?.asks || [];
  const bids = snapshot?.orderBook?.bids || [];
  const sortedAsks = useMemo(
    () => [...asks].sort((a, b) => a.price - b.price).slice(0, 4),
    [asks]
  );
  const sortedBids = useMemo(
    () => [...bids].sort((a, b) => b.price - a.price).slice(0, 4),
    [bids]
  );
  const recentTrades = snapshot?.recentTrades || [];
  const buyDepth = snapshot?.marketDepth?.buyOrders || [];
  const sellDepth = snapshot?.marketDepth?.sellOrders || [];
  const maxDepthQty = Math.max(
    ...buyDepth.map((b) => b.cumulativeQuantity),
    ...sellDepth.map((s) => s.cumulativeQuantity),
    1
  );
  const logoSrc = resolveApiAssetUrl(comp?.logoUrl) || logoIcon;
  const nowDisplay = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="trade-terminal-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="trade-terminal-content">
        {/* Header */}
        <div className="terminal-header-section">
          <div className="terminal-title-area">
            <h1 className="terminal-title">Trade Terminal</h1>
            <p className="terminal-subtitle">
              Buy and sell shares of Atirath Group companies in a secure and transparent environment.
            </p>
          </div>
          <div className="market-status-area">
            <div className="market-status">
              <span className="status-dot"></span>
              <span className="status-text">
                {snapshot?.isMarketOpen !== false ? 'Market Open' : 'Market Closed'}
              </span>
            </div>
            <div className="market-time">{nowDisplay}</div>
          </div>
        </div>

        {/* Company Overview Card */}
        <div className="company-overview-card" style={{ position: 'relative' }}>
          <div
            className="company-identity"
            style={{ cursor: 'pointer', position: 'relative' }}
            onClick={() => setShowCompanyMenu((v) => !v)}
          >
            <div className="company-logo">
              <img src={logoSrc} alt={comp?.symbol || 'Logo'} className="company-logo-img" />
            </div>
            <div className="company-info">
              <h2 className="company-name">
                {comp?.companyName || 'Atirath Holdings India Limited'}
              </h2>
              <div className="company-tags">
                <span className="company-symbol">{comp?.symbol || selectedSymbol}</span>
                <span className="tag tag-active">{comp?.status || 'Active'}</span>
                <span className="tag tag-diversified">{comp?.sector || 'Diversified'}</span>
              </div>
            </div>
            <ChevronDown className="company-selector-icon" size={20} />

            {showCompanyMenu && companies.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '8px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                  zIndex: 50,
                  minWidth: '280px',
                  maxHeight: '280px',
                  overflowY: 'auto',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {companies.map((c) => (
                  <button
                    key={c.companyId}
                    type="button"
                    onClick={() => handleSelectCompany(c.symbol)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '10px 14px',
                      border: 'none',
                      background: c.symbol === selectedSymbol ? '#eff6ff' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#0f172a',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{c.companyName}</span>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>{c.symbol}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="company-metrics">
            <div className="metric-primary">
              <div className="metric-value">{formatWholeInr(comp?.currentPrice)}</div>
              <div className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? '+' : ''}
                {(comp?.priceChange ?? 0).toFixed(2)} ({isPositive ? '+' : ''}
                {(comp?.priceChangePercentage ?? 0).toFixed(2)}%)
              </div>
            </div>
            <div className="metric-item">
              <div className="metric-label">Open</div>
              <div className="metric-val">{formatWholeInr(comp?.openPrice)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">Day High</div>
              <div className="metric-val">{formatWholeInr(comp?.dayHigh)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">Day Low</div>
              <div className="metric-val">{formatWholeInr(comp?.dayLow)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">52 Week High</div>
              <div className="metric-val">{formatWholeInr(comp?.fiftyTwoWeekHigh)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">52 Week Low</div>
              <div className="metric-val">{formatWholeInr(comp?.fiftyTwoWeekLow)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">Volume</div>
              <div className="metric-val">{formatIndianNumber(comp?.volumeShares)}</div>
            </div>
            <div className="metric-item">
              <div className="metric-label">Market Cap</div>
              <div className="metric-val">{comp?.marketCapDisplay || '—'}</div>
            </div>
          </div>
        </div>

        {/* Main Trading Area */}
        <div className="trading-layout">
          {/* 1. Chart Container (Full Width) */}
          <div className="chart-container">
            <div className="chart-tabs">
              <button
                className={`chart-tab ${activeChartTab === 'Price Chart' ? 'active' : ''}`}
                onClick={() => setActiveChartTab('Price Chart')}
              >
                Price Chart
              </button>
              <button
                className={`chart-tab ${activeChartTab === 'Depth Chart' ? 'active' : ''}`}
                onClick={() => setActiveChartTab('Depth Chart')}
              >
                Depth Chart
              </button>
              <button
                className="chart-tab"
                onClick={() =>
                  navigate('/company-details', {
                    state: {
                      companyId: comp?.companyId,
                      symbol: comp?.symbol || selectedSymbol,
                      activeTab: 'Overview',
                    },
                  })
                }
              >
                Company Info
              </button>
            </div>

            {activeChartTab === 'Price Chart' ? (
              <div
                className="mc-chart-card dark-theme terminal-price-chart-card"
                style={{
                  background: '#080E24',
                  border: '1px solid #1E293B',
                  borderRadius: '16px',
                  padding: '1.25rem 1.5rem',
                  marginTop: '12px',
                  marginBottom: '8px',
                  boxShadow: '0 10px 25px -5px rgba(8, 14, 36, 0.6)',
                  color: '#F8FAFC',
                }}
              >
                {/* Header Row */}
                <div
                  className="terminal-chart-header"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div
                    className="terminal-chart-header-left"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.25rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <h3
                        className="terminal-chart-title"
                        style={{
                          margin: 0,
                          color: '#F8FAFC',
                          fontSize: '1.25rem',
                          fontWeight: 700,
                        }}
                      >
                        Share Price Chart
                      </h3>
                      <span className="terminal-chart-subtitle" style={{ fontSize: '12px', color: '#94A3B8' }}>
                        {company?.companyName} ({company?.symbol || selectedSymbol})
                      </span>
                    </div>

                    {/* Live Market Price & Change */}
                    <div
                      className="terminal-chart-price-badge"
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '0.5rem',
                        background: '#0F172A',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '8px',
                        border: '1px solid #1E293B',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 700,
                          color: '#F8FAFC',
                        }}
                      >
                        ₹ {company?.currentPrice?.toFixed(2) || '0.00'}
                      </span>
                      <span
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          color: isPositive ? '#00E599' : '#FF3B30',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                        {isPositive ? '+' : ''}
                        {priceChangePercentage.toFixed(2)}%
                      </span>
                    </div>

                    {/* Chart Type Dropdown: All, Candlestick, Line, Bar */}
                    <div className="terminal-chart-type-picker" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 500 }}>
                        Type:
                      </label>
                      <select
                        value={chartType}
                        onChange={(e) =>
                          setChartType(e.target.value as 'All' | 'Candlestick' | 'Line' | 'Bar')
                        }
                        style={{
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid #334155',
                          background: '#0F172A',
                          color: '#F8FAFC',
                          fontWeight: 600,
                          outline: 'none',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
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
                  <div className="terminal-chart-timeframe-wrap" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      className="terminal-chart-timeframe-pills"
                      style={{
                        background: '#0F172A',
                        padding: '3px',
                        borderRadius: '8px',
                        border: '1px solid #1E293B',
                        display: 'flex',
                        gap: '3px',
                      }}
                    >
                      {['1D', '1W', '1M', '3M', '6M', '1Y', 'All'].map((pill) => (
                        <button
                          key={pill}
                          onClick={() => setTimeframe(pill)}
                          style={{
                            padding: '4px 11px',
                            borderRadius: '6px',
                            border: 'none',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            background: timeframe === pill ? '#2563EB' : 'transparent',
                            color: timeframe === pill ? '#FFFFFF' : '#94A3B8',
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
                        flexShrink: 0,
                      }}
                      title="Expand Price Chart"
                    >
                      <Maximize size={16} />
                    </button>
                  </div>
                </div>

                {/* Indicator Pills */}
                <div
                  className="terminal-chart-indicators-row"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.25rem',
                    flexWrap: 'wrap',
                    padding: '0.4rem 0',
                    borderTop: '1px solid #1E293B',
                    borderBottom: '1px solid #1E293B',
                    marginBottom: '0.75rem',
                    fontSize: '0.8rem',
                  }}
                >
                  <div className="terminal-chart-indicators-list" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', width: '100%' }}>
                    {currentConfig.legendItems.map((item, idx) => (
                      <span
                        key={idx}
                        className="terminal-indicator-item"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          color: '#94A3B8',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        <span
                          className="terminal-indicator-dot"
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: item.color,
                            flexShrink: 0,
                            display: 'inline-block',
                          }}
                        ></span>
                        <span style={{ color: item.color, fontWeight: 600 }}>{item.label}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* ApexChart Component */}
                <div
                  className="chart-container terminal-chart-plot-area"
                  style={{
                    height: 380,
                    width: '100%',
                    background: '#080E24',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    padding: 0,
                  }}
                >
                  <ReactApexChart
                    key={`terminal-${chartType}-${company?.companyId}-${timeframe}`}
                    options={apexOptions}
                    series={currentConfig.series as any}
                    type={currentConfig.chartType}
                    height="100%"
                    width="100%"
                  />
                </div>

                {/* Stats Row Underneath */}
                <div
                  className="chart-stats mt-3 terminal-chart-stats-grid"
                  style={{
                    borderTop: '1px solid #1E293B',
                    paddingTop: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>Open</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatWholeInr(company?.openPrice || company?.currentPrice || 0)}
                    </span>
                  </div>
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>High</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatWholeInr(company?.dayHigh || company?.currentPrice || 0)}
                    </span>
                  </div>
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>Low</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatWholeInr(company?.dayLow || company?.currentPrice || 0)}
                    </span>
                  </div>
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>Prev. Close</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatWholeInr(company?.previousClose || company?.openPrice || company?.currentPrice || 0)}
                    </span>
                  </div>
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>Volume</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatIndianNumber(company?.volumeShares || 0)}
                    </span>
                  </div>
                  <div className="cs-item" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span className="cs-label" style={{ color: '#94A3B8', fontSize: '11px' }}>Turnover</span>
                    <span className="cs-val" style={{ color: '#F8FAFC', fontSize: '13px', fontWeight: 600 }}>
                      {formatWholeInr((company?.currentPrice || 0) * (company?.volumeShares || 0))}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '20px 0' }}>
                <div className="depth-legend" style={{ marginBottom: '12px' }}>
                  <span className="legend-item"><span className="dot green"></span> Buy Depth (Bids)</span>
                  <span className="legend-item"><span className="dot red"></span> Sell Depth (Asks)</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '220px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                  {[...buyDepth].reverse().map((b, i) => (
                    <div key={`b-${i}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <div
                        title={`Bid ₹${b.price}: ${formatIndianNumber(b.cumulativeQuantity)} shares`}
                        style={{
                          width: '100%',
                          height: `${Math.max(8, (b.cumulativeQuantity / maxDepthQty) * 100)}%`,
                          backgroundColor: '#10B981',
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                      <span style={{ fontSize: '11px', color: '#475569', marginTop: '4px' }}>₹{b.price}</span>
                    </div>
                  ))}
                  {sellDepth.map((s, i) => (
                    <div key={`s-${i}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <div
                        title={`Ask ₹${s.price}: ${formatIndianNumber(s.cumulativeQuantity)} shares`}
                        style={{
                          width: '100%',
                          height: `${Math.max(8, (s.cumulativeQuantity / maxDepthQty) * 100)}%`,
                          backgroundColor: '#EF4444',
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                      <span style={{ fontSize: '11px', color: '#475569', marginTop: '4px' }}>₹{s.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. Middle Row: Order Book & Market Depth (Left) & Buy/Sell (Right) */}
          <div className="trading-middle-row">
            {/* Left Column: Order Book + Market Depth */}
            <div className="trading-middle-left-col">
              {/* Order Book */}
              <div className="order-book-widget">
                <div
                  className="widget-header"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <h3>Order Book (Live)</h3>
                  <a
                    href="#order-book"
                    className="tt-ob-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/company-details', {
                        state: {
                          companyId: comp?.companyId,
                          symbol: comp?.symbol || selectedSymbol,
                          activeTab: 'Order Book',
                        },
                      });
                    }}
                    title="View full order book"
                  >
                    View Full Book <ArrowRight size={14} />
                  </a>
                </div>

                <div className="order-book-grid">
                  {/* Left: Sell Orders (Asks) */}
                  <div className="ob-panel asks-panel">
                    <div className="ob-panel-title">Sell Orders (Asks)</div>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th className="ob-col-qty">Qty</th>
                          <th className="ob-col-price">Price (₹)</th>
                          <th className="ob-col-total">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedAsks.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="ob-empty-row">
                              No sell orders
                            </td>
                          </tr>
                        ) : (
                          sortedAsks.map((a, idx) => {
                            const total = a.totalValue || a.quantity * a.price;
                            return (
                              <tr
                                key={idx}
                                className="ob-tr"
                                onClick={() => {
                                  if (orderType !== 'Market Order') setPrice(String(a.price));
                                }}
                              >
                                <td className="ob-col-qty">{formatIndianNumber(a.quantity)}</td>
                                <td className="ob-col-price">{Number(a.price).toFixed(2)}</td>
                                <td className="ob-col-total">
                                  {Number(total).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Right: Buy Orders (Bids) */}
                  <div className="ob-panel bids-panel">
                    <div className="ob-panel-title">Buy Orders (Bids)</div>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th className="ob-col-qty">Qty</th>
                          <th className="ob-col-price">Price (₹)</th>
                          <th className="ob-col-total">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedBids.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="ob-empty-row">
                              No buy orders
                            </td>
                          </tr>
                        ) : (
                          sortedBids.map((b, idx) => {
                            const total = b.totalValue || b.quantity * b.price;
                            return (
                              <tr
                                key={idx}
                                className="ob-tr"
                                onClick={() => {
                                  if (orderType !== 'Market Order') setPrice(String(b.price));
                                }}
                              >
                                <td className="ob-col-qty">{formatIndianNumber(b.quantity)}</td>
                                <td className="ob-col-price">{Number(b.price).toFixed(2)}</td>
                                <td className="ob-col-total">
                                  {Number(total).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Market Depth moved here below Order Book */}
              <div className="market-depth-widget">
                <div className="widget-header">
                  <h3>Market Depth</h3>
                </div>
                <div className="depth-legend">
                  <span className="legend-item">
                    <span className="dot green"></span> Buy Orders
                  </span>
                  <span className="legend-item">
                    <span className="dot red"></span> Sell Orders
                  </span>
                </div>

                <div className="depth-chart-container">
                  <div className="depth-y-axis">
                    <span>{formatIndianNumber(maxDepthQty)}</span>
                    <span>{formatIndianNumber(Math.round(maxDepthQty * 0.66))}</span>
                    <span>{formatIndianNumber(Math.round(maxDepthQty * 0.33))}</span>
                    <span>0</span>
                  </div>

                  <div className="depth-chart-content">
                    <div className="depth-grid-lines">
                      <div className="d-grid-h" style={{ top: '25%' }}></div>
                      <div className="d-grid-h" style={{ top: '50%' }}></div>
                      <div className="d-grid-h" style={{ top: '75%' }}></div>
                      <div className="d-grid-v" style={{ left: '20%' }}></div>
                      <div className="d-grid-v" style={{ left: '40%' }}></div>
                      <div className="d-grid-v" style={{ left: '60%' }}></div>
                      <div className="d-grid-v" style={{ left: '80%' }}></div>
                    </div>

                    <div className="depth-chart-mock">
                      <div className="depth-buy">
                        {[...buyDepth].reverse().slice(0, 5).map((b, idx) => (
                          <div
                            key={idx}
                            className="depth-bar"
                            title={`Bid ₹${b.price}: ${formatIndianNumber(b.cumulativeQuantity)}`}
                            style={{
                              height: `${Math.max(10, (b.cumulativeQuantity / maxDepthQty) * 100)}%`,
                              backgroundColor: '#10b981',
                              opacity: 0.75,
                            }}
                          />
                        ))}
                      </div>
                      <div className="depth-sell">
                        {sellDepth.slice(0, 5).map((s, idx) => (
                          <div
                            key={idx}
                            className="depth-bar"
                            title={`Ask ₹${s.price}: ${formatIndianNumber(s.cumulativeQuantity)}`}
                            style={{
                              height: `${Math.max(10, (s.cumulativeQuantity / maxDepthQty) * 100)}%`,
                              backgroundColor: '#ef4444',
                              opacity: 0.75,
                            }}
                          />
                        ))}
                      </div>
                      <div className="depth-center-line-new"></div>
                    </div>

                    <div className="depth-x-axis">
                      <span>{bids[bids.length - 1]?.price ?? comp?.dayLow ?? '—'}</span>
                      <span>{bids[1]?.price ?? '—'}</span>
                      <span>{comp?.currentPrice ?? '—'}</span>
                      <span>{asks[1]?.price ?? '—'}</span>
                      <span>{asks[0]?.price ?? comp?.dayHigh ?? '—'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Entry */}
            <div className="order-entry-widget">
              <div className="order-side-toggle">
                <button
                  className={`side-btn ${orderSide === 'Buy' ? 'buy-active' : ''}`}
                  onClick={() => setOrderSide('Buy')}
                >
                  Buy
                </button>
                <button
                  className={`side-btn ${orderSide === 'Sell' ? 'sell-active' : ''}`}
                  onClick={() => setOrderSide('Sell')}
                >
                  Sell
                </button>
              </div>

              <div className="form-group">
                <label>Order Type</label>
                <select
                  className="form-control"
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value)}
                >
                  <option value="Limit Order">Limit Order</option>
                  <option value="Market Order">Market Order</option>
                  <option value="Lot">Lot</option>
                </select>
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>{orderType === 'Lot' ? 'Quantity (Lots)' : 'Quantity (Shares)'}</label>
                  <span className="available-text">
                    {orderType === 'Lot'
                      ? `1 Lot = ${LOT_SIZE} Shares`
                      : orderSide === 'Buy'
                      ? `Available Balance: ${formatWholeInr(snapshot?.userAvailableBalance)}`
                      : `Available Shares: ${formatIndianNumber(snapshot?.userAvailableShares)}`}
                  </span>
                </div>
                <div className="input-with-icon">
                  <input
                    type="number"
                    className="form-control"
                    placeholder={orderType === 'Lot' ? 'Enter number of lots' : 'Enter quantity'}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                      if (formError) setFormError('');
                    }}
                    min="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Price per Share (₹)</label>
                <div className="input-with-icon">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter price"
                    value={
                      orderType === 'Market Order'
                        ? `Market Price (₹ ${currentMarketPrice})`
                        : price
                    }
                    onChange={(e) => {
                      setPrice(e.target.value);
                      if (formError) setFormError('');
                    }}
                    disabled={orderType === 'Market Order'}
                  />
                </div>
              </div>

              {formError && (
                <div style={{ color: '#dc2626', fontSize: '12px', marginBottom: '8px', fontWeight: 500 }}>
                  {formError}
                </div>
              )}

              <div className="order-value-row">
                <span>Order Value (₹)</span>
                <span className="value-amount">
                  {rawOrderValue > 0
                    ? rawOrderValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : '0.00'}
                </span>
              </div>

              <button
                className={`preview-order-btn ${orderSide === 'Buy' ? 'btn-buy' : 'btn-sell'}`}
                onClick={handlePreviewOrder}
              >
                Preview {orderSide} Order
              </button>

              <div className="order-summary-box">
                <div className="summary-row">
                  <span>Available Balance</span>
                  <span className="text-right font-medium">
                    {formatWholeInr(snapshot?.userAvailableBalance)}
                  </span>
                </div>
                <div className="summary-row">
                  <span>Estimated Charges (₹)</span>
                  <span className="text-right">{estimatedChargesNum.toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total Amount (₹)</span>
                  <span className="text-right font-medium">
                    {totalAmountNum > 0
                      ? totalAmountNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                      : '0.00'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row Grid */}
          <div className="trading-bottom-row">
            {/* Recent Trades */}
            <div className="recent-trades-widget">
              <div className="widget-header">
                <h3>Recent Trades</h3>
                <a
                  href="#"
                  className="view-all-link"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/company-details', {
                      state: {
                        companyId: comp?.companyId,
                        symbol: comp?.symbol || selectedSymbol,
                        activeTab: 'Recent Trades',
                      },
                    });
                  }}
                >
                  View All <ArrowRight size={14} />
                </a>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Price (₹)</th>
                    <th>Quantity</th>
                    <th>Value (₹)</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTrades.slice(0, 6).map((t, idx) => {
                    const isBuy = (t.type || '').toUpperCase() === 'BUY';
                    return (
                      <tr key={idx}>
                        <td>{t.time}</td>
                        <td className={isBuy ? 'positive' : 'negative'}>{t.price}</td>
                        <td>{formatIndianNumber(t.quantity)}</td>
                        <td>{formatIndianNumber(t.value)}</td>
                        <td className={isBuy ? 'positive' : 'negative'}>{isBuy ? 'Buy' : 'Sell'}</td>
                      </tr>
                    );
                  })}
                  {recentTrades.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8' }}>
                        No recent trades found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Key Statistics */}
            <div className="key-stats-widget">
              <div className="widget-header">
                <h3>Key Statistics</h3>
              </div>
              <div className="stats-list">
                <div className="stat-row">
                  <span>Current Price</span>
                  <span className="font-medium">{formatWholeInr(snapshot?.keyStatistics?.currentPrice)}</span>
                </div>
                <div className="stat-row">
                  <span>Change (Today)</span>
                  <span className={isPositive ? 'positive' : 'negative'}>
                    {isPositive ? '+' : ''}
                    {(snapshot?.keyStatistics?.changeToday ?? 0).toFixed(2)} ({isPositive ? '+' : ''}
                    {(snapshot?.keyStatistics?.changePercentage ?? 0).toFixed(2)}%)
                  </span>
                </div>
                <div className="stat-row">
                  <span>Open Price</span>
                  <span>{formatWholeInr(snapshot?.keyStatistics?.openPrice)}</span>
                </div>
                <div className="stat-row">
                  <span>Day High</span>
                  <span>{formatWholeInr(snapshot?.keyStatistics?.dayHigh)}</span>
                </div>
                <div className="stat-row">
                  <span>Day Low</span>
                  <span>{formatWholeInr(snapshot?.keyStatistics?.dayLow)}</span>
                </div>
                <div className="stat-row">
                  <span>52 Week High</span>
                  <span>{formatWholeInr(snapshot?.keyStatistics?.fiftyTwoWeekHigh)}</span>
                </div>
                <div className="stat-row">
                  <span>52 Week Low</span>
                  <span>{formatWholeInr(snapshot?.keyStatistics?.fiftyTwoWeekLow)}</span>
                </div>
                <div className="stat-row">
                  <span>Volume (Shares)</span>
                  <span>{formatIndianNumber(snapshot?.keyStatistics?.volumeShares)}</span>
                </div>
                <div className="stat-row">
                  <span>Turnover (₹)</span>
                  <span>{snapshot?.keyStatistics?.turnoverDisplay || '—'}</span>
                </div>
                <div className="stat-row">
                  <span>P/E Ratio</span>
                  <span>{snapshot?.keyStatistics?.peRatio ?? '—'}</span>
                </div>
                <div className="stat-row">
                  <span>Dividend Yield</span>
                  <span>{snapshot?.keyStatistics?.dividendYield ?? '—'}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Insight */}
        <div className="market-insight-banner">
          <div className="insight-content">
            <Lightbulb size={20} className="insight-icon" />
            <span className="insight-label">Market Insight</span>
            <span className="insight-text">
              {snapshot?.marketInsight ||
                `${normalizeOrderType(orderType)} pricing & order book monitoring enabled for ${selectedSymbol}.`}
            </span>
          </div>
          <a
            href="#"
            className="view-analysis-link"
            onClick={(e) => {
              e.preventDefault();
              navigate('/company-details', {
                state: {
                  companyId: comp?.companyId,
                  symbol: comp?.symbol || selectedSymbol,
                  activeTab: 'Fundamentals',
                },
              });
            }}
          >
            View Analysis <ArrowRight size={14} />
          </a>
        </div>
      </div>

      {/* Chart Expanded Modal (Dark Navy Theme matching Market & Chart) */}
      {isChartExpanded && company && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(8, 14, 36, 0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
          <div style={{ backgroundColor: '#080E24', border: '1px solid #1E293B', borderRadius: '16px', width: '92%', maxWidth: '1300px', height: '85vh', padding: '1.75rem', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', color: '#F8FAFC' }}>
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
                    onChange={(e) => setChartType(e.target.value as any)}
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
                      onClick={() => setTimeframe(pill)} 
                      style={{ 
                        border: 'none', 
                        padding: '0.5rem 1.1rem', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        background: timeframe === pill ? '#2563EB' : 'transparent', 
                        fontWeight: 600, 
                        color: timeframe === pill ? '#FFFFFF' : '#94A3B8', 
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
                key={`modal-${chartType}-${company.companyId}-${timeframe}`}
                options={apexOptions}
                series={currentConfig.series as any}
                type={currentConfig.chartType}
                height="100%"
                width="100%"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradeTerminal;
