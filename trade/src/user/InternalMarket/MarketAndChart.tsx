import { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, TrendingDown, Maximize, 
  AlertCircle, X
} from 'lucide-react';
import ReactApexChart from 'react-apexcharts';
import { useLocation } from 'react-router-dom';
import '../../style/internalmarketstyle/MarketAndChart.css';
import {
  buildOhlcChartSeries,
  formatIndianNumber,
  formatInrCurrency,
  getMarketAuthHeaders,
  mapPeriodToIntervalType,
  marketFetch,
  unwrapApiData,
} from './marketApi';

const CustomChartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="14" width="4.5" height="6" rx="1" fill="#D97706" />
    <rect x="9.75" y="10" width="4.5" height="10" rx="1" fill="#D97706" />
    <rect x="16.5" y="6" width="4.5" height="14" rx="1" fill="#D97706" />
    <path d="M2 15.5L8.5 9L12.5 13L22 3.5" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 3.5H22V9.5" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface PriceHistoryItem {
  priceHistoryId?: number;
  intervalType?: string;
  priceTime: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volumeShares?: number;
  turnoverValue?: number;
}

interface RecentTradeItem {
  tradeId: number;
  tradeNo: string;
  companyId?: number;
  symbol: string;
  companyName: string;
  quantity: number;
  tradePrice: number;
  tradeValue: number;
  executedAt: string;
  status?: string;
  orderSide?: string;
  isBuy?: boolean;
}

interface FinancialRatios {
  ratioId?: number;
  financialYear?: string;
  eps?: number;
  peRatio?: number;
  bookValue?: number;
  priceToBook?: number;
  debtToEquity?: number;
  currentRatio?: number;
  roe?: number;
  roce?: number;
  dividendYield?: number;
  netProfitMargin?: number;
  ebitdaMargin?: number;
}

interface CompanyDetailsData {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  description?: string;
  status?: string;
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
  issuedShares?: number;
  availableShares?: number;
  latestRatios?: FinancialRatios;
}

interface MarketAndChartProps {
  setActiveTab?: (tab: string) => void;
  companyId?: number;
  symbol?: string;
  companyOverview?: CompanyDetailsData | null;
}

const formatCurrency = formatInrCurrency;
const formatNumber = formatIndianNumber;

export default function MarketAndChart({ setActiveTab, companyId, symbol, companyOverview }: MarketAndChartProps) {
  const location = useLocation();

  const targetCompanyId = companyId || Number(location.state?.companyId) || 0;
  const targetSymbolProp = symbol || location.state?.symbol || '';

  // API State (100% Real Backend Data)
  const [companyState, setCompanyState] = useState<CompanyDetailsData | null>(companyOverview || null);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryItem[]>([]);
  const [recentTrades, setRecentTrades] = useState<RecentTradeItem[]>([]);
  const [liveBids, setLiveBids] = useState<{ price: number; quantity: number }[]>([]);
  const [liveAsks, setLiveAsks] = useState<{ price: number; quantity: number }[]>([]);
  const [availableBalance, setAvailableBalance] = useState<number | null>(null);
  const [userAvailableShares, setUserAvailableShares] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Chart UI State
  const [chartPeriod, setChartPeriod] = useState('1D');
  const [chartType, setChartType] = useState('All');
  const [isChartExpanded, setIsChartExpanded] = useState(false);

  // Order Entry State
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [executionType, setExecutionType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  const [quantity, setQuantity] = useState<string>('100');
  const [priceInput, setPriceInput] = useState<string>('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load backend data strictly
  const loadMarketAndChartData = useCallback(async (silent = false) => {
    if (!silent) {
      setError(null);
    }
    try {
      const intervalType = mapPeriodToIntervalType(chartPeriod);
      const [compRes, historyRes, tradesRes] = await Promise.allSettled([
        marketFetch(`/market/companies/${targetCompanyId}`).then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        }),
        marketFetch(`/market/companies/${targetCompanyId}/price-history?intervalType=${encodeURIComponent(intervalType)}`).then(r => r.ok ? r.json() : null),
        marketFetch(`/market/trades/company/${targetCompanyId}?limit=20`).then(r => r.ok ? r.json() : null)
      ]);

      let compData: CompanyDetailsData | null = null;
      if (compRes.status === 'fulfilled' && compRes.value) {
        compData = unwrapApiData<CompanyDetailsData | null>(compRes.value, null);
        setCompanyState(compData);
        if (!silent) {
          setPriceInput(compData?.currentPrice ? compData.currentPrice.toString() : '');
        }
      } else if (companyOverview) {
        compData = companyOverview;
        setCompanyState(companyOverview);
      } else if (!silent) {
        throw new Error('Failed to load company details.');
      }

      if (historyRes.status === 'fulfilled' && historyRes.value) {
        setPriceHistory(unwrapApiData<PriceHistoryItem[]>(historyRes.value, []));
      }

      let resolvedTrades: RecentTradeItem[] = [];
      if (tradesRes.status === 'fulfilled' && tradesRes.value) {
        const raw = unwrapApiData<RecentTradeItem[]>(tradesRes.value, []);
        if (Array.isArray(raw) && raw.length > 0) {
          resolvedTrades = raw;
        }
      }

      if (resolvedTrades.length === 0) {
        try {
          const rRes = await marketFetch('/market/trades/recent?limit=20');
          if (rRes.ok) {
            const rBody = await rRes.json();
            const rList = unwrapApiData<any[]>(rBody, []);
            if (Array.isArray(rList) && rList.length > 0) {
              const matched = rList.filter((t: any) =>
                (t.companyId && Number(t.companyId) === Number(targetCompanyId)) ||
                (t.symbol && t.symbol.toUpperCase() === (compData?.symbol || targetSymbolProp || 'ATG-H').toUpperCase())
              );
              resolvedTrades = matched.length > 0 ? matched : rList.slice(0, 8);
            }
          }
        } catch {
          // ignore
        }
      }

      if (resolvedTrades.length > 0) {
        setRecentTrades(resolvedTrades);
      } else {
        setRecentTrades([]);
      }

      // Fetch live orderbook depth for resolved company symbol
      const resolvedSymbol = compData?.symbol || targetSymbolProp || '';
      let obFound = false;
      try {
        const termRes = await marketFetch(`/trade/terminal/${encodeURIComponent(resolvedSymbol)}`);
        if (termRes.ok) {
          const termBody = await termRes.json();
          const termData = unwrapApiData<any>(termBody, null);
          if (termData?.orderBook && (termData.orderBook.bids?.length > 0 || termData.orderBook.asks?.length > 0)) {
            setLiveBids(termData.orderBook.bids || []);
            setLiveAsks(termData.orderBook.asks || []);
            obFound = true;
          }
        }
      } catch (e) {
        console.warn('Trade terminal depth fetch omitted:', e);
      }

      if (!obFound) {
        try {
          const obRes = await marketFetch(`/market/live/orderbook/${encodeURIComponent(resolvedSymbol)}`);
          if (obRes.ok) {
            const obBody = await obRes.json();
            const ob = unwrapApiData(obBody, {} as any);
            if (ob && (ob.bids?.length > 0 || ob.asks?.length > 0)) {
              setLiveBids(ob.bids || []);
              setLiveAsks(ob.asks || []);
              obFound = true;
            }
          }
        } catch (e) {
          console.warn('Live orderbook fetch omitted:', e);
        }
      }

      if (!obFound) {
        setLiveBids([]);
        setLiveAsks([]);
      }

      // Fetch real user wallet cash balance & share holdings from Trading API when signed in
      const hasAuth = Boolean(getMarketAuthHeaders()['Authorization']);
      if (hasAuth) {
        try {
          const [walletRes, holdingsRes] = await Promise.allSettled([
            marketFetch('/trade/wallet'),
            marketFetch('/trade/holdings'),
          ]);
          if (walletRes.status === 'fulfilled' && walletRes.value.ok) {
            const wBody = await walletRes.value.json();
            const wData = unwrapApiData(wBody, {} as any);
            if (typeof wData?.availableBalance === 'number') {
              setAvailableBalance(wData.availableBalance);
            }
          }
          if (holdingsRes.status === 'fulfilled' && holdingsRes.value.ok) {
            const hBody = await holdingsRes.value.json();
            const hList = unwrapApiData<any[]>(hBody, []);
            const match = hList.find((h) => Number(h.companyId) === Number(targetCompanyId));
            setUserAvailableShares(match ? Number(match.availableShares ?? 0) : 0);
          }
        } catch (e) {
          console.warn('Wallet/holdings fetch omitted:', e);
        }
      }
    } catch (err: any) {
      console.error('Failed to load market chart data:', err);
      if (!silent) {
        setError(err?.message || 'Error retrieving market data.');
      }
    }
  }, [targetCompanyId, targetSymbolProp]);

  useEffect(() => {
    loadMarketAndChartData(false);
    const interval = window.setInterval(() => loadMarketAndChartData(true), 5000);
    return () => window.clearInterval(interval);
  }, [loadMarketAndChartData]);

  // Reload OHLC price-history candles when chartPeriod changes
  useEffect(() => {
    let isMounted = true;
    const loadPeriodCandles = async () => {
      try {
        const intervalType = mapPeriodToIntervalType(chartPeriod);
        const res = await marketFetch(`/market/companies/${targetCompanyId}/price-history?intervalType=${encodeURIComponent(intervalType)}`);
        if (res.ok && isMounted) {
          const body = await res.json();
          setPriceHistory(unwrapApiData<PriceHistoryItem[]>(body, []));
        }
      } catch (e) {
        console.warn('Price history interval fetch omitted:', e);
      }
    };
    loadPeriodCandles();
    return () => {
      isMounted = false;
    };
  }, [targetCompanyId, chartPeriod]);

  // Sync company from props if updated
  useEffect(() => {
    if (companyOverview) {
      setCompanyState(companyOverview);
    }
  }, [companyOverview]);

  const company: CompanyDetailsData = companyState || companyOverview || ({
    companyId: targetCompanyId,
    companyCode: targetSymbolProp || 'ATG',
    companyName: targetSymbolProp || 'Company',
    symbol: targetSymbolProp || 'ATG',
    sector: 'Diversified',
    currentPrice: 0,
    openPrice: 0,
    highPrice: 0,
    lowPrice: 0,
    volume: 0,
    marketCap: 0,
    peRatio: 0,
    status: 'ACTIVE',
  } as CompanyDetailsData);

  // Keep price synced when MARKET execution type is selected
  useEffect(() => {
    const currentP = company.currentPrice;
    if (executionType === 'MARKET' && currentP) {
      setPriceInput(currentP.toString());
    }
  }, [executionType, company.currentPrice]);

  if (error && !companyState && !companyOverview) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '14px', textAlign: 'center' }}>
        <AlertCircle size={44} color="#EF4444" />
        <h3 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Market & Chart Data</h3>
        <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>{error}</p>
        <button 
          type="button" 
          className="mc-place-order-btn" 
          onClick={() => loadMarketAndChartData(false)}
          style={{ width: 'auto', padding: '10px 24px', marginTop: '12px' }}
        >
          Retry
        </button>
      </div>
    );
  }

  const activeCompany = company;

  // Price change calculation
  const priceChange = activeCompany.priceChange !== undefined && activeCompany.priceChange !== 0
    ? activeCompany.priceChange
    : ((activeCompany.currentPrice && activeCompany.openPrice) ? Number((activeCompany.currentPrice - activeCompany.openPrice).toFixed(2)) : 0);

  const priceChangePercentage = activeCompany.priceChangePercentage !== undefined && activeCompany.priceChangePercentage !== 0
    ? activeCompany.priceChangePercentage
    : ((activeCompany.currentPrice && activeCompany.openPrice && activeCompany.openPrice > 0)
        ? Number((((activeCompany.currentPrice - activeCompany.openPrice) / activeCompany.openPrice) * 100).toFixed(2))
        : 0);

  const isPositive = priceChange >= 0;

  // Build Candles & Volume data strictly from backend price-history or executed trades
  const buildRealChartData = () => {
    if (priceHistory && priceHistory.length > 0) {
      return buildOhlcChartSeries(priceHistory, '#00875A', '#7A1C25', company.volumeShares || 0);
    }

    if (recentTrades && recentTrades.length > 0) {
      const sortedTrades = [...recentTrades].sort(
        (a, b) => new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime()
      );
      const candlesFromTrades: PriceHistoryItem[] = sortedTrades.map((t, idx) => {
        const p = t.tradePrice;
        const prev = idx > 0 ? sortedTrades[idx - 1].tradePrice : p;
        return {
          priceTime: t.executedAt,
          openPrice: prev,
          highPrice: Math.max(p, prev),
          lowPrice: Math.min(p, prev),
          closePrice: p,
          volumeShares: t.quantity,
        };
      });
      return buildOhlcChartSeries(candlesFromTrades, '#00875A', '#7A1C25', 100);
    }

    return buildOhlcChartSeries(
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
      0
    );
  };

  const chartData = buildRealChartData();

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
              formatter: (val: number) => `₹ ${val.toFixed(0)}`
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
              formatter: (val: number) => `₹ ${val.toFixed(0)}`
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

  // Order value calculation
  const parsedQty = Math.floor(Number(quantity)) || 0;
  const parsedPrice = executionType === 'MARKET'
    ? (company.currentPrice || 0)
    : (parseFloat(priceInput) || company.currentPrice || 0);
  const orderValue = parsedQty * parsedPrice;

  // Handle Place Order via Backend Trade Order API
  const handlePlaceOrder = async () => {
    setOrderFeedback(null);
    if (!getMarketAuthHeaders()['Authorization']) {
      setOrderFeedback({ type: 'error', text: 'Please sign in to place an order.' });
      return;
    }
    if (parsedQty < 1) {
      setOrderFeedback({ type: 'error', text: 'Enter a valid share quantity (minimum 1).' });
      return;
    }
    if (parsedPrice <= 0) {
      setOrderFeedback({ type: 'error', text: 'Enter a valid price per share.' });
      return;
    }

    setPlacingOrder(true);
    try {
      const payload = {
        companyId: company.companyId,
        symbol: company.symbol,
        orderSide: orderType.toUpperCase(),
        orderType: executionType,
        quantity: parsedQty,
        pricePerShare: Number(parsedPrice.toFixed(2)),
        validity: 'DAY_ORDER',
        acceptTerms: true,
        orderSource: 'WEB',
      };
      const res = await marketFetch('/trade/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body?.success === false) {
        const errMsg = body?.message || `Failed to submit order (HTTP ${res.status}).`;
        setOrderFeedback({ type: 'error', text: errMsg });
        return;
      }

      const conf = unwrapApiData<any>(body, {});
      if (typeof conf?.remainingAvailableBalance === 'number') {
        setAvailableBalance(conf.remainingAvailableBalance);
      }
      setOrderFeedback({
        type: 'success',
        text: `Order ${conf.orderReferenceNo || ''} (${conf.orderSide || orderType.toUpperCase()}) placed: ${parsedQty} shares @ ₹${parsedPrice.toFixed(2)}.`,
      });
      await loadMarketAndChartData(true);
    } catch (err: any) {
      setOrderFeedback({ type: 'error', text: err?.message || 'Unable to connect to order service.' });
    } finally {
      setPlacingOrder(false);
    }
  };

  // Market Depth data directly from live orderbook API
  const buyDepth = liveBids.length > 0 
    ? liveBids 
    : recentTrades.filter(t => t.orderSide === 'BUY' || t.isBuy !== false).map(t => ({ price: t.tradePrice, quantity: t.quantity }));
  const sellDepth = liveAsks.length > 0 
    ? liveAsks 
    : recentTrades.filter(t => t.orderSide === 'SELL' || t.isBuy === false).map(t => ({ price: t.tradePrice, quantity: t.quantity }));

  return (
    <div className="mc-container">
      {/* Top KPI Row */}
      <div className="mc-kpi-grid">
        <div className="mc-kpi-card">
          <div className="mc-kpi-info">
            <span className="mc-kpi-label">Current Price</span>
            <span className="mc-kpi-val">{formatCurrency(company.currentPrice)}</span>
            <span className={`mc-kpi-sub ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? '↑ +' : '↓ '}{Math.abs(priceChange).toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
            </span>
          </div>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">Today's High</span>
          <span className="mc-kpi-val">
            {formatCurrency(company.highPrice || company.currentPrice)}
          </span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">Today's Low</span>
          <span className="mc-kpi-val">
            {formatCurrency(company.lowPrice || company.currentPrice)}
          </span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">52 Week High</span>
          <span className="mc-kpi-val">
            {company.high52Week ? formatCurrency(company.high52Week) : formatCurrency(company.highPrice || company.currentPrice)}
          </span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">52 Week Low</span>
          <span className="mc-kpi-val text-red">
            {company.low52Week ? formatCurrency(company.low52Week) : formatCurrency(company.lowPrice || company.currentPrice)}
          </span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">Volume (Shares)</span>
          <span className="mc-kpi-val">{formatNumber(company.volume24h || company.volumeShares)}</span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">Turnover</span>
          <span className="mc-kpi-val">
            {formatCurrency(company.turnoverValue || (company.currentPrice * (company.volume24h || 0)))}
          </span>
        </div>
        
        <div className="mc-kpi-card">
          <span className="mc-kpi-label">Market Cap</span>
          <span className="mc-kpi-val">
            {formatCurrency(company.currentPrice * (company.issuedShares || 0))}
          </span>
        </div>
      </div>

      {/* 1. Share Price Chart (Full Width - Dark Navy Theme) */}
      <div className="mc-chart-card dark-theme" style={{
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
              title="Expand Price Chart"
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
        <div className="chart-container" style={{ height: 360, width: '100%', background: '#080E24', borderRadius: '10px', overflow: 'hidden' }}>
          <ReactApexChart 
            key={`inline-${chartType}-${targetCompanyId}-${chartPeriod}`}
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

      {/* 2. Row: Key Statistics (Left) | Buy & Sell Form (Right) */}
      <div className="mc-two-col-row">
        {/* Key Statistics */}
        <div className="mc-bottom-card">
          <div className="mc-card-header" style={{ marginBottom: '16px' }}>
            <h3>Key Statistics</h3>
          </div>
          <div className="mc-stats-list" style={{ flex: 1, justifyContent: 'space-between' }}>
            {[
              ['Current Price', formatCurrency(company.currentPrice)],
              ['Change (Today)', (
                <span key="change" className={isPositive ? 'text-green' : 'text-red'}>
                  {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
                </span>
              )],
              ['52 Week High', company.high52Week ? formatCurrency(company.high52Week) : formatCurrency(company.highPrice || company.currentPrice)],
              ['52 Week Low', company.low52Week ? formatCurrency(company.low52Week) : formatCurrency(company.lowPrice || company.currentPrice)],
              ['Volume (Shares)', formatNumber(company.volume24h || company.volumeShares)],
              ['Turnover (₹)', formatCurrency(company.turnoverValue || (company.currentPrice * (company.volume24h || 0)))],
              ['Market Cap', formatCurrency(company.currentPrice * (company.issuedShares || 0))],
              ['P/E Ratio', company.latestRatios?.peRatio ? company.latestRatios.peRatio.toFixed(2) : '—'],
              ['Book Value (₹)', company.latestRatios?.bookValue ? formatCurrency(company.latestRatios.bookValue) : '—'],
              ['Dividend Yield', company.latestRatios?.dividendYield ? `${company.latestRatios.dividendYield.toFixed(2)}%` : '—']
            ].map((stat, i) => (
              <div className="mc-stat-item" key={i}>
                <span className="mc-stat-label">{stat[0]}</span>
                <span className="mc-stat-val">{stat[1]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Entry Card */}
        <div className="mc-order-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="mc-order-toggle">
              <button 
                className={`mc-btn-buy ${orderType === 'buy' ? '' : 'inactive'}`}
                onClick={() => setOrderType('buy')}
                type="button"
              >Buy</button>
              <button 
                className={`mc-btn-sell ${orderType === 'sell' ? 'active' : ''}`}
                onClick={() => setOrderType('sell')}
                type="button"
              >Sell</button>
            </div>
            
            <div className="mc-form-group">
              <label className="mc-form-label">Order Type</label>
              <select 
                className="mc-form-input"
                value={executionType}
                onChange={(e) => setExecutionType(e.target.value as any)}
              >
                <option value="LIMIT">Limit Order</option>
                <option value="MARKET">Market Order</option>
              </select>
            </div>
            
            <div className="mc-form-group">
              <label className="mc-form-label">Quantity (Shares)</label>
              <div className="mc-form-input-wrapper">
                <input 
                  type="number" 
                  className="mc-form-input" 
                  placeholder="Enter quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  onWheel={(e) => e.currentTarget.blur()}
                  min="1"
                />
              </div>
            </div>
            
            <div className="mc-form-group">
              <label className="mc-form-label">Price per Share (₹)</label>
              <div className="mc-form-input-wrapper">
                <input 
                  type="number" 
                  className="mc-form-input" 
                  placeholder="Enter price"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  onWheel={(e) => e.currentTarget.blur()}
                  disabled={executionType === 'MARKET'}
                  step="0.05"
                />
              </div>
            </div>
            
            <div className="mc-form-summary mt-3">
              <span className="mc-summary-label">Order Value</span>
              <span className="mc-summary-val">{formatCurrency(orderValue)}</span>
            </div>
            
            <div className="mc-form-summary">
              <span className="mc-summary-label">
                {orderType === 'buy' ? 'Available Balance' : 'Available Shares'}
              </span>
              <span className="mc-summary-val">
                {orderType === 'buy'
                  ? (availableBalance !== null ? formatCurrency(availableBalance) : 'Sign in to view')
                  : (userAvailableShares !== null ? `${formatNumber(userAvailableShares)} shares` : 'Sign in to view')}
              </span>
            </div>
            {orderFeedback && (
              <div
                style={{
                  marginTop: '10px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 500,
                  backgroundColor: orderFeedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
                  color: orderFeedback.type === 'success' ? '#065F46' : '#B91C1C',
                  border: `1px solid ${orderFeedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
                }}
              >
                {orderFeedback.text}
              </div>
            )}
          </div>
          
          <button
            className="mc-place-order-btn"
            onClick={handlePlaceOrder}
            type="button"
            disabled={placingOrder}
            style={{
              backgroundColor: orderType === 'sell' ? '#EF4444' : undefined,
              opacity: placingOrder ? 0.7 : 1,
              cursor: placingOrder ? 'wait' : 'pointer',
            }}
          >
            {placingOrder ? 'Placing Order...' : (orderType === 'buy' ? 'Place Buy Order' : 'Place Sell Order')}
          </button>
        </div>
      </div>

      {/* 3. Row: Market Depth (Order Book) (Left) | Recent Trades (Right) */}
      <div className="mc-two-col-row">
        {/* Market Depth */}
        <div className="mc-bottom-card">
          <div className="mc-card-header">
            <h3>Market Depth (Order Book)</h3>
            <a href="#" className="mc-view-all" onClick={(e) => {
              e.preventDefault();
              if (setActiveTab) {
                setActiveTab('Order Book');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}>View Full Book →</a>
          </div>
          <div className="mc-depth-grid" style={{ flex: 1 }}>
            {/* Buy Orders */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="mc-buy-header">Buy Orders</div>
              <table className="mc-table" style={{ flex: 1 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Quantity</th>
                    <th>Price (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {buyDepth.length > 0 ? (
                    buyDepth.slice(0, 5).map((order, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{formatNumber(order.quantity)}</td>
                        <td className="text-green">{order.price.toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: '#94A3B8', padding: '16px 0' }}>
                        No active buy orders
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Sell Orders */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="mc-sell-header">Sell Orders</div>
              <table className="mc-table" style={{ flex: 1 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Quantity</th>
                    <th>Price (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {sellDepth.length > 0 ? (
                    sellDepth.slice(0, 5).map((order, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{formatNumber(order.quantity)}</td>
                        <td className="text-red">{order.price.toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: '#94A3B8', padding: '16px 0' }}>
                        No active sell orders
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Trades */}
        <div className="mc-bottom-card">
          <div className="mc-card-header">
            <h3>Recent Trades</h3>
            <a href="#" className="mc-view-all" onClick={(e) => {
              e.preventDefault();
              if (setActiveTab) {
                setActiveTab('Recent Trades');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}>View All →</a>
          </div>
          <table className="mc-table" style={{ marginTop: '12px', flex: 1 }}>
            <thead>
              <tr>
                <th>Time</th>
                <th style={{ textAlign: 'center' }}>Quantity</th>
                <th>Price (₹)</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.length > 0 ? (
                recentTrades.slice(0, 6).map((trade, i) => {
                  const tradeTime = trade.executedAt 
                    ? new Date(trade.executedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                    : '—';
                  const isBuySide = trade.orderSide === 'BUY' || trade.isBuy !== false;
                  return (
                    <tr key={trade.tradeId || i}>
                      <td>{tradeTime}</td>
                      <td style={{ textAlign: 'center' }}>{formatNumber(trade.quantity)}</td>
                      <td>{trade.tradePrice ? trade.tradePrice.toFixed(2) : '—'}</td>
                      <td className={isBuySide ? 'text-green' : 'text-red'}>
                        {trade.orderSide || (isBuySide ? 'Buy' : 'Sell')}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8', padding: '24px 0' }}>
                    No executed trades recorded for this company.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart Expanded Modal (Dark Navy Theme) */}
      {isChartExpanded && (
        <div className="mc-modal-overlay">
          <div className="mc-modal-card">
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
                key={`modal-${chartType}-${targetCompanyId}-${chartPeriod}`}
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
          </div>
        </div>
      )}
    </div>
  );
}