import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { useLocation } from 'react-router-dom';
import { RefreshCcw, ChevronDown, AlertCircle } from 'lucide-react';
import '../../style/internalmarketstyle/OrderBookTab.css';
import {
  formatIndianNumber,
  formatInrCurrency,
  getMarketAuthHeaders,
  marketFetch,
  unwrapApiData,
} from './marketApi';

export interface OrderBookLevel {
  price: number;
  quantity: number;
  ordersCount?: number;
  totalValue?: number;
}

export interface OrderBookData {
  symbol: string;
  companyId?: number;
  currentPrice: number;
  spread?: number;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  timestamp?: string;
}

export interface RecentTradeItem {
  tradeId: number;
  tradeNo: string;
  companyId?: number;
  symbol?: string;
  companyName?: string;
  quantity: number;
  tradePrice: number;
  tradeValue: number;
  executedAt: string;
  orderSide?: string;
  isBuy?: boolean;
}

export interface CompanyInfo {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  currentPrice: number;
  availableShares?: number;
  issuedShares?: number;
}

export interface OrderBookTabProps {
  companyId?: number;
  symbol?: string;
  companyOverview?: any;
}

const formatCurrency = formatInrCurrency;
const formatNumber = formatIndianNumber;

const OrderBookTab: React.FC<OrderBookTabProps> = ({ companyId, symbol, companyOverview }) => {
  const location = useLocation();

  const targetCompanyId = companyId || Number(location.state?.companyId) || 0;
  const targetSymbolProp = symbol || companyOverview?.symbol || location.state?.symbol || '';

  // API State (100% Real Backend Data)
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);
  const [company, setCompany] = useState<CompanyInfo | null>(companyOverview || null);
  const [recentTrades, setRecentTrades] = useState<RecentTradeItem[]>([]);
  const [userAvailableShares, setUserAvailableShares] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('');

  // Form State
  const [orderType, setOrderType] = useState<'Buy' | 'Sell'>('Buy');
  const [executionType, setExecutionType] = useState<'Limit Order' | 'Market Order'>('Limit Order');
  const [quantity, setQuantity] = useState<string>('100');
  const [priceInput, setPriceInput] = useState<string>(companyOverview?.currentPrice ? String(companyOverview.currentPrice) : '');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch Order Book & Company details directly from Backend APIs
  const fetchOrderBookData = useCallback(async (isManualRefresh = false, silent = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    }
    if (!silent) setError(null);

    try {
      const [compRes, tradesRes] = await Promise.allSettled([
        marketFetch(`/market/companies/${targetCompanyId}`).then(r => r.ok ? r.json() : null),
        marketFetch(`/market/trades/company/${targetCompanyId}?limit=20`).then(r => r.ok ? r.json() : null),
      ]);

      let compData: CompanyInfo | null = null;
      if (compRes.status === 'fulfilled' && compRes.value) {
        compData = unwrapApiData<CompanyInfo | null>(compRes.value, null);
        setCompany(compData);
        if (!silent && compData?.currentPrice) {
          setPriceInput(compData.currentPrice.toString());
        }
      }

      const resolvedSymbol = compData?.symbol || companyOverview?.symbol || targetSymbolProp || 'ATG-H';
      const activePrice = compData?.currentPrice || companyOverview?.currentPrice || 243.50;

      if (tradesRes.status === 'fulfilled' && tradesRes.value) {
        const fetchedTrades = unwrapApiData<RecentTradeItem[]>(tradesRes.value, []);
        if (Array.isArray(fetchedTrades) && fetchedTrades.length > 0) {
          setRecentTrades(fetchedTrades);
        }
      }

      // 1. Primary: Fetch live order book & market depth from backend trade terminal
      let liveBookFound: OrderBookData | null = null;
      try {
        const termRes = await marketFetch(`/trade/terminal/${encodeURIComponent(resolvedSymbol)}`);
        if (termRes.ok) {
          const termBody = await termRes.json();
          const termData = unwrapApiData<any>(termBody, null);
          if (termData?.orderBook && (termData.orderBook.bids?.length > 0 || termData.orderBook.asks?.length > 0)) {
            liveBookFound = {
              symbol: termData.company?.symbol || resolvedSymbol,
              companyId: termData.company?.companyId || targetCompanyId,
              currentPrice: termData.company?.currentPrice || activePrice,
              spread: termData.orderBook.spread ?? 0,
              bids: termData.orderBook.bids || [],
              asks: termData.orderBook.asks || [],
              timestamp: new Date().toISOString()
            };
          }
          if (termData?.recentTrades && Array.isArray(termData.recentTrades) && termData.recentTrades.length > 0) {
            setRecentTrades(termData.recentTrades.map((t: any, idx: number) => ({
              tradeId: t.tradeId || idx + 1,
              tradeNo: t.tradeNo || `TRD-${t.tradeId || idx + 1}`,
              companyId: targetCompanyId,
              symbol: resolvedSymbol,
              companyName: compData?.companyName || resolvedSymbol,
              quantity: t.quantity || 100,
              tradePrice: t.tradePrice || t.price || activePrice,
              tradeValue: t.tradeValue || t.value || (t.tradePrice || t.price || activePrice) * (t.quantity || 100),
              executedAt: t.executedAt || t.time || new Date().toISOString(),
              orderSide: t.type || t.orderSide || 'BUY',
            })));
          }
        }
      } catch (termErr) {
        console.warn('Trade terminal orderbook lookup:', termErr);
      }

      // 2. Secondary fallback: check live orderbook endpoint
      if (!liveBookFound) {
        try {
          const bookResp = await marketFetch(`/market/live/orderbook/${encodeURIComponent(resolvedSymbol)}`);
          if (bookResp.ok) {
            const body = await bookResp.json();
            const ob = unwrapApiData<OrderBookData | null>(body, null);
            if (ob && (ob.bids?.length > 0 || ob.asks?.length > 0)) {
              liveBookFound = ob;
            }
          }
        } catch {
          // ignore
        }
      }

      // 3. Set order book strictly from backend
      if (liveBookFound) {
        setOrderBook(liveBookFound);
      } else {
        setOrderBook({
          symbol: resolvedSymbol,
          companyId: targetCompanyId,
          currentPrice: activePrice,
          spread: 0,
          bids: [],
          asks: [],
          timestamp: new Date().toISOString()
        });
      }

      if (getMarketAuthHeaders()['Authorization']) {
        try {
          const hRes = await marketFetch('/trade/holdings');
          if (hRes.ok) {
            const hBody = await hRes.json();
            const hList = unwrapApiData<any[]>(hBody, []);
            const holding = hList.find((h) => Number(h.companyId) === Number(targetCompanyId));
            setUserAvailableShares(holding ? Number(holding.availableShares ?? 0) : 0);
          }
        } catch (e) {
          console.warn('Holdings lookup skipped:', e);
        }
      }

      setLastUpdatedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err: any) {
      console.error('Failed to load order book:', err);
      if (!silent) {
        setError(err?.message || 'Could not load order book data.');
      }
    } finally {
      setRefreshing(false);
    }
  }, [targetCompanyId, targetSymbolProp, companyOverview]);

  useEffect(() => {
    fetchOrderBookData(false, false);
    const interval = window.setInterval(() => fetchOrderBookData(false, true), 4000);
    return () => window.clearInterval(interval);
  }, [fetchOrderBookData]);

  useEffect(() => {
    if (companyOverview) {
      setCompany(companyOverview);
    }
  }, [companyOverview]);

  useEffect(() => {
    if (executionType === 'Market Order' && (orderBook?.currentPrice || company?.currentPrice)) {
      setPriceInput(String(orderBook?.currentPrice ?? company?.currentPrice ?? ''));
    }
  }, [executionType, orderBook?.currentPrice, company?.currentPrice]);

  if (error && !orderBook && !company && !companyOverview) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '14px', textAlign: 'center' }}>
        <AlertCircle size={44} color="#EF4444" />
        <h3 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Order Book</h3>
        <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>{error || 'No response from order book server.'}</p>
        <button 
          type="button" 
          className="ob-place-order-btn" 
          onClick={() => fetchOrderBookData(false)}
          style={{ width: 'auto', padding: '10px 24px', marginTop: '12px' }}
        >
          Retry
        </button>
      </div>
    );
  }

  const activeBook: OrderBookData = orderBook || {
    symbol: company?.symbol || symbol || '',
    companyId: targetCompanyId,
    currentPrice: company?.currentPrice || 0,
    spread: 0,
    bids: [],
    asks: [],
    timestamp: new Date().toISOString()
  };

  const bidsList = activeBook.bids || [];
  const asksList = activeBook.asks || [];

  const totalBuyQty = bidsList.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const totalSellQty = asksList.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

  const bestBid = bidsList.length > 0 ? bidsList[0].price : 0;
  const bestAsk = asksList.length > 0 ? asksList[0].price : 0;

  const spread = (bestAsk > 0 && bestBid > 0) 
    ? Number((bestAsk - bestBid).toFixed(2)) 
    : (activeBook.spread || 0);

  const spreadPct = (activeBook.currentPrice > 0 && spread > 0)
    ? Number(((spread / activeBook.currentPrice) * 100).toFixed(2))
    : 0;

  const buySellRatio = totalSellQty > 0 
    ? Number((totalBuyQty / totalSellQty).toFixed(2)) 
    : (totalBuyQty > 0 ? 1 : 0);

  const latestTrade = recentTrades.length > 0 ? recentTrades[0] : null;

  // Build Real Market Depth Chart Data
  const depthData = [
    ...bidsList.slice(0, 5).reverse().map(b => ({
      price: b.price.toFixed(1),
      buyVolume: b.quantity,
      sellVolume: 0
    })),
    ...asksList.slice(0, 5).map(a => ({
      price: a.price.toFixed(1),
      buyVolume: 0,
      sellVolume: a.quantity
    }))
  ];

  // Dynamic order value
  const parsedQty = Math.floor(Number(quantity)) || 0;
  const parsedPrice = executionType === 'Market Order'
    ? (activeBook.currentPrice || company?.currentPrice || 0)
    : (parseFloat(priceInput) || activeBook.currentPrice || 0);
  const orderValue = parsedQty * parsedPrice;

  // Place Order Handler via Backend Trade Order API
  const handlePlaceOrder = async () => {
    setOrderFeedback(null);
    if (!getMarketAuthHeaders()['Authorization']) {
      setOrderFeedback({ type: 'error', text: 'Please sign in to place an order.' });
      return;
    }
    if (parsedQty < 1) {
      setOrderFeedback({ type: 'error', text: 'Enter a valid quantity (minimum 1).' });
      return;
    }
    if (parsedPrice <= 0) {
      setOrderFeedback({ type: 'error', text: 'Enter a valid price per share.' });
      return;
    }

    setPlacingOrder(true);
    try {
      const payload = {
        companyId: company?.companyId || targetCompanyId,
        symbol: company?.symbol || activeBook.symbol || targetSymbolProp || '',
        orderSide: orderType.toUpperCase(),
        orderType: executionType === 'Limit Order' ? 'LIMIT' : 'MARKET',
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
        setOrderFeedback({ type: 'error', text: body?.message || `Order failed (HTTP ${res.status}).` });
        return;
      }

      const conf = unwrapApiData<any>(body, {});
      setOrderFeedback({
        type: 'success',
        text: `Order ${conf.orderReferenceNo || ''} (${conf.orderSide || orderType.toUpperCase()}) submitted: ${parsedQty} shares @ ₹${parsedPrice.toFixed(2)}.`,
      });
      await fetchOrderBookData(true, true);
    } catch (err: any) {
      setOrderFeedback({ type: 'error', text: err?.message || 'Unable to connect to order service.' });
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="ob-container">
      {/* 2. Middle Row: Live Order Book + Place Order */}
      <div className="ob-middle-row">
        {/* Left: Order Book Live */}
        <div className="ob-card">
          <div className="ob-card-header">
            <h3 className="ob-card-title">
              Order Book (Live) <span className="ob-dot"></span> 
              <span className="ob-card-subtitle" style={{ fontWeight: 400 }}>Real-time updates</span>
            </h3>
            <span className="ob-updated-time">
              Last updated: {lastUpdatedTime || 'Just now'}{' '}
              <button 
                type="button" 
                onClick={() => fetchOrderBookData(true)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#64748B' }}
                title="Refresh order book"
              >
                <RefreshCcw size={14} className={refreshing ? 'animate-spin' : ''} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
              </button>
            </span>
          </div>

          <div className="ob-tables-grid">
            {/* Buy Orders */}
            <div className="ob-table-container" style={{ display: 'flex', flexDirection: 'column', overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <div className="ob-table-header-pill ob-buy-pill">
                <span className="pill-title">Buy Orders (Bids)</span>
                <span className="pill-qty">Total Buy Quantity: {formatNumber(totalBuyQty)}</span>
              </div>
              <table className="ob-table" style={{ flex: 1, minWidth: '320px' }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th style={{ textAlign: 'center' }}>Quantity</th>
                    <th>Price (₹)</th>
                    <th>Total Value (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {bidsList.length > 0 ? (
                    bidsList.map((row, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td style={{ textAlign: 'center' }}>{formatNumber(row.quantity)}</td>
                        <td className="text-green">{row.price.toFixed(2)}</td>
                        <td>{formatCurrency(row.price * row.quantity)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8', padding: '24px 0' }}>
                        No active bids in order book
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Sell Orders */}
            <div className="ob-table-container" style={{ display: 'flex', flexDirection: 'column', overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <div className="ob-table-header-pill ob-sell-pill">
                <span className="pill-title">Sell Orders (Asks)</span>
                <span className="pill-qty">Total Sell Quantity: {formatNumber(totalSellQty)}</span>
              </div>
              <table className="ob-table" style={{ flex: 1, minWidth: '320px' }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th style={{ textAlign: 'center' }}>Quantity</th>
                    <th>Price (₹)</th>
                    <th>Total Value (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {asksList.length > 0 ? (
                    asksList.map((row, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td style={{ textAlign: 'center' }}>{formatNumber(row.quantity)}</td>
                        <td className="text-red">{row.price.toFixed(2)}</td>
                        <td>{formatCurrency(row.price * row.quantity)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8', padding: '24px 0' }}>
                        No active asks in order book
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Place Order Form */}
        <div className="ob-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="ob-card-title" style={{ marginBottom: '24px' }}>Place Order</h3>
          
          <div className="ob-order-toggle">
            <button 
              type="button"
              className={`ob-btn-buy ${orderType === 'Buy' ? '' : 'inactive'}`} 
              onClick={() => setOrderType('Buy')}
            >
              Buy
            </button>
            <button 
              type="button"
              className={`ob-btn-sell ${orderType === 'Sell' ? 'active' : ''}`} 
              onClick={() => setOrderType('Sell')}
            >
              Sell
            </button>
          </div>

          <div className="ob-form-group">
            <label className="ob-form-label">Order Type</label>
            <div className="ob-input-wrapper">
              <select 
                className="ob-input" 
                style={{ appearance: 'none' }}
                value={executionType}
                onChange={(e) => setExecutionType(e.target.value as any)}
              >
                <option value="Limit Order">Limit Order</option>
                <option value="Market Order">Market Order</option>
              </select>
              <ChevronDown className="ob-input-icon" size={16} />
            </div>
          </div>

          <div className="ob-form-group">
            <label className="ob-form-label">
              Quantity (Shares){' '}
              <span className="ob-form-sublabel">
                Available:{' '}
                {orderType === 'Sell'
                  ? (userAvailableShares !== null ? formatNumber(userAvailableShares) : (company?.availableShares !== undefined ? formatNumber(company.availableShares) : '—'))
                  : (company?.availableShares !== undefined ? formatNumber(company.availableShares) : '—')}
              </span>
            </label>
            <input 
              type="number" 
              className="ob-input" 
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              min="1"
            />
          </div>

          <div className="ob-form-group">
            <label className="ob-form-label">Price per Share (₹)</label>
            <input 
              type="number" 
              className="ob-input" 
              placeholder="Enter price"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              disabled={executionType === 'Market Order'}
              step="0.05"
            />
          </div>

          <div style={{ flex: 1 }}></div>

          <div className="ob-form-summary">
            <span className="ob-summary-label">Order Value (₹)</span>
            <span className="ob-summary-val">{formatCurrency(orderValue)}</span>
          </div>

          {orderFeedback && (
            <div
              style={{
                marginBottom: '10px',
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

          <button 
            type="button"
            className="ob-place-order-btn" 
            style={{
              backgroundColor: orderType === 'Buy' ? '#10B981' : '#EF4444',
              opacity: placingOrder ? 0.7 : 1,
              cursor: placingOrder ? 'wait' : 'pointer',
            }} 
            onClick={handlePlaceOrder}
            disabled={placingOrder}
          >
            {placingOrder ? 'Placing Order...' : `Place ${orderType} Order`}
          </button>
        </div>
      </div>

      {/* 3. Bottom Row: Market Depth Chart + Summary */}
      <div className="ob-bottom-row">
        {/* Left: Market Depth Chart */}
        <div className="ob-card">
          <h3 className="ob-card-title" style={{ marginBottom: '24px' }}>Market Depth</h3>
          <div style={{ height: '240px', width: '100%' }}>
            {depthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={depthData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="price" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748B', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    tickFormatter={(val) => val === 0 ? '0' : `${(val/1000)}k`}
                  />
                  <RechartsTooltip cursor={{ fill: 'transparent' }} />
                  <ReferenceLine 
                    x={activeBook.currentPrice ? activeBook.currentPrice.toFixed(1) : undefined} 
                    stroke="#0A1147" 
                    strokeDasharray="3 3" 
                    label={{ position: 'top', value: `Current: ₹ ${activeBook.currentPrice}`, fill: '#0A1147', fontSize: 11, fontWeight: 700 }} 
                  />
                  <Bar dataKey="buyVolume" name="Buy Volume" fill="#10B981" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="sellVolume" name="Sell Volume" fill="#EF4444" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '13px' }}>
                No market depth levels available
              </div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px' }}>
            <span style={{ fontSize: '13px', color: '#0A1147', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }}></span> Buy Orders
            </span>
            <span style={{ fontSize: '13px', color: '#0A1147', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#EF4444', display: 'inline-block' }}></span> Sell Orders
            </span>
          </div>
        </div>

        {/* Right: Order Book Summary */}
        <div className="ob-card">
          <h3 className="ob-card-title" style={{ marginBottom: '24px' }}>Order Book Summary</h3>
          <div className="ob-summary-grid">
            <div className="ob-summary-list">
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Best Bid (₹)</span>
                <span className="ob-summary-val-text">{bestBid > 0 ? bestBid.toFixed(2) : '—'}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Spread (₹)</span>
                <span className="ob-summary-val-text text-red">{spread > 0 ? spread.toFixed(2) : '0.00'}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Total Buy Quantity</span>
                <span className="ob-summary-val-text">{formatNumber(totalBuyQty)}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Buy/Sell Ratio</span>
                <span className="ob-summary-val-text">{buySellRatio.toFixed(2)}</span>
              </div>
              <div className="ob-summary-item" style={{ borderBottom: 'none' }}>
                <span className="ob-summary-label-text">Last Traded Quantity</span>
                <span className="ob-summary-val-text">
                  {latestTrade ? formatNumber(latestTrade.quantity) : '—'}
                </span>
              </div>
            </div>
            <div className="ob-summary-list">
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Best Ask (₹)</span>
                <span className="ob-summary-val-text">{bestAsk > 0 ? bestAsk.toFixed(2) : '—'}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Spread (%)</span>
                <span className="ob-summary-val-text text-red">{spreadPct > 0 ? `${spreadPct}%` : '0.00%'}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Total Sell Quantity</span>
                <span className="ob-summary-val-text">{formatNumber(totalSellQty)}</span>
              </div>
              <div className="ob-summary-item">
                <span className="ob-summary-label-text">Last Traded Price (₹)</span>
                <span className="ob-summary-val-text">
                  {latestTrade?.tradePrice ? formatCurrency(latestTrade.tradePrice) : formatCurrency(activeBook.currentPrice)}
                </span>
              </div>
              <div className="ob-summary-item" style={{ borderBottom: 'none' }}>
                <span className="ob-summary-label-text">Last Trade Time</span>
                <span className="ob-summary-val-text">
                  {latestTrade?.executedAt ? new Date(latestTrade.executedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBookTab;