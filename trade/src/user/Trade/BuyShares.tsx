import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, FileText, Info, ShoppingCart } from 'lucide-react';
import Header from '../../components/Header';
import '../../style/tradestyle/BuyShares.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  fetchPriceHistoryCandles,
  formatExactInr,
  formatIndianNumber,
  formatWholeInr,
  LOT_SIZE,
  marketFetch,
  normalizeOrderType,
  normalizeValidity,
  type OhlcCandlePoint,
  type OrderPreviewResult,
  type TradeTerminalSnapshot,
  unwrapApiData,
} from './tradeApi';

type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y' | 'All';

interface BuySharesRouteState {
  symbol?: string;
  companyId?: number;
  orderSide?: 'Buy' | 'Sell';
  orderType?: string;
  quantity?: string;
  price?: string;
  validity?: string;
}

const BuyShares: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const routeState = (location.state as BuySharesRouteState | null) || null;

  const symbol = routeState?.symbol || searchParams.get('symbol') || 'ATG-H';

  const [snapshot, setSnapshot] = useState<TradeTerminalSnapshot | null>(null);
  const [candlesRaw, setCandlesRaw] = useState<OhlcCandlePoint[]>([]);

  const [orderSide, setOrderSide] = useState<'Buy' | 'Sell'>(routeState?.orderSide || 'Buy');
  const [orderType, setOrderType] = useState<string>(routeState?.orderType || 'Limit Order');
  const [quantityInput, setQuantityInput] = useState<string>(routeState?.quantity || '');
  const [priceInput, setPriceInput] = useState<string>(routeState?.price || '');
  const [validity, setValidity] = useState<string>(routeState?.validity || 'Day Order');
  const [customDate, setCustomDate] = useState<string>('');
  const [stopLossEnabled, setStopLossEnabled] = useState<boolean>(false);
  const [stopPriceInput, setStopPriceInput] = useState<string>('');
  const [triggerType, setTriggerType] = useState<string>('Last Traded Price');
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load Trade Terminal snapshot for live pricing, order book, wallet, and holdings
  useEffect(() => {
    let mounted = true;
    const loadSnapshot = async () => {
      try {
        const res = await marketFetch(`/trade/terminal/${encodeURIComponent(symbol)}`);
        if (!res.ok) return;
        const json = await res.json();
        const data = unwrapApiData<TradeTerminalSnapshot | null>(json, null);
        if (!mounted || !data) return;
        setSnapshot(data);
        setPriceInput((prev) => (prev ? prev : String(data.company.currentPrice)));
      } catch (err) {
        console.error('Error fetching BuyShares terminal snapshot:', err);
      }
    };
    loadSnapshot();
    const timer = window.setInterval(loadSnapshot, 6000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [symbol]);

  // Load real OHLC candles for middle Price Chart
  useEffect(() => {
    const compId = routeState?.companyId || snapshot?.company?.companyId;
    if (!compId) return;
    let cancelled = false;
    fetchPriceHistoryCandles(compId, timeframe)
      .then((list) => {
        if (!cancelled) setCandlesRaw(list);
      })
      .catch((err) => console.error('Failed to fetch price chart:', err));
    return () => {
      cancelled = true;
    };
  }, [routeState?.companyId, snapshot?.company?.companyId, timeframe]);

  const currentChart = useMemo(() => {
    const slice = candlesRaw.slice(-45);
    if (slice.length === 0) {
      return {
        yLabels: ['0', '0', '0', '0', '0', '0'],
        xLabels: [],
        currentPrice: String(snapshot?.company?.currentPrice ?? '—'),
        badgeTop: '45%',
        candles: [] as Array<{ isUp: boolean; height: number; top: number; volHeight: number; left: number }>,
      };
    }

    const minLow = Math.min(...slice.map((c) => Number(c.lowPrice || c.closePrice)));
    const maxHigh = Math.max(...slice.map((c) => Number(c.highPrice || c.closePrice)));
    const span = Math.max(maxHigh - minLow, 1);
    const maxVol = Math.max(...slice.map((c) => Number(c.volumeShares || 0)), 1);

    const yLabels = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => (maxHigh - span * f).toFixed(0));
    const tickCount = Math.min(5, slice.length);
    const xLabels: string[] = [];
    for (let t = 0; t < tickCount; t++) {
      const idx = tickCount === 1 ? 0 : Math.floor((t / (tickCount - 1)) * (slice.length - 1));
      const dt = new Date(slice[idx].priceTime);
      xLabels.push(
        timeframe === '1D'
          ? dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })
          : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
      );
    }

    const candles = slice.map((c, idx) => {
      const open = Number(c.openPrice ?? c.closePrice ?? 0);
      const close = Number(c.closePrice ?? 0);
      const high = Number(c.highPrice ?? Math.max(open, close));
      const low = Number(c.lowPrice ?? Math.min(open, close));
      const topPct = Math.max(4, Math.min(86, ((maxHigh - high) / span) * 85));
      const bodyHeight = Math.max(4, Math.abs(((high - low) / span) * 85));
      const volHeight = Math.max(3, Math.round((Number(c.volumeShares || 0) / maxVol) * 28));
      return {
        isUp: close >= open,
        height: bodyHeight,
        top: topPct,
        volHeight,
        left: (idx / Math.max(slice.length - 1, 1)) * 96,
      };
    });

    const lastClose = Number(slice[slice.length - 1].closePrice || snapshot?.company?.currentPrice || 0);
    const badgeTopNum = Math.max(6, Math.min(82, ((maxHigh - lastClose) / span) * 85));

    return {
      yLabels,
      xLabels,
      currentPrice: lastClose.toFixed(0),
      badgeTop: `${badgeTopNum.toFixed(0)}%`,
      candles,
    };
  }, [candlesRaw, snapshot?.company?.currentPrice, timeframe]);

  const currentPrice = snapshot?.company?.currentPrice ?? 0;
  const qtyNum = useMemo(() => {
    const clean = quantityInput.replace(/,/g, '').trim();
    const n = parseInt(clean, 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return orderType === 'Lot' ? n * LOT_SIZE : n;
  }, [quantityInput, orderType]);

  const unitPriceNum = useMemo(() => {
    if (orderType === 'Market Order') return currentPrice;
    const n = parseFloat(priceInput.replace(/,/g, '').trim());
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [orderType, priceInput, currentPrice]);

  const orderValueNum = useMemo(
    () => Number((qtyNum * unitPriceNum).toFixed(2)),
    [qtyNum, unitPriceNum]
  );

  const txnFeeNum = useMemo(() => Number((orderValueNum * 0.001).toFixed(2)), [orderValueNum]);
  const gstNum = useMemo(() => Number((txnFeeNum * 0.18).toFixed(2)), [txnFeeNum]);
  const totalChargesNum = useMemo(() => Number((txnFeeNum + gstNum).toFixed(2)), [txnFeeNum, gstNum]);
  const totalAmountNum = useMemo(() => {
    if (orderValueNum <= 0) return 0;
    return orderSide === 'Buy'
      ? Number((orderValueNum + totalChargesNum).toFixed(2))
      : Number(Math.max(0, orderValueNum - totalChargesNum).toFixed(2));
  }, [orderValueNum, totalChargesNum, orderSide]);

  const handleReviewOrder = async () => {
    setErrorMsg('');
    if (qtyNum <= 0) {
      setErrorMsg('Please enter a valid share quantity.');
      return;
    }
    if (unitPriceNum <= 0) {
      setErrorMsg('Please enter a valid price per share.');
      return;
    }

    const backendOrderSide = orderSide === 'Sell' ? 'SELL' : 'BUY';
    const backendOrderType = normalizeOrderType(orderType, stopLossEnabled);
    const backendValidity = normalizeValidity(validity, customDate);
    const stopPriceNum = stopLossEnabled ? parseFloat(stopPriceInput) : undefined;

    if (stopLossEnabled && (!stopPriceNum || stopPriceNum <= 0)) {
      setErrorMsg('Please enter a valid Stop Price.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        symbol: snapshot?.company?.symbol || symbol,
        companyId: snapshot?.company?.companyId,
        orderSide: backendOrderSide,
        orderType: backendOrderType,
        quantity: qtyNum,
        pricePerShare: unitPriceNum,
        validity: backendValidity,
        stopLossEnabled,
        stopPrice: stopLossEnabled ? stopPriceNum : null,
        triggerType: stopLossEnabled ? triggerType : null,
      };

      const res = await marketFetch('/trade/orders/preview', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || 'Failed to preview order.');
      }

      const preview = unwrapApiData<OrderPreviewResult | null>(json, null);
      navigate('/trade/review', {
        state: {
          symbol: snapshot?.company?.symbol || symbol,
          companyId: snapshot?.company?.companyId,
          orderSide,
          orderType,
          validity: validity === 'Custom' ? (customDate ? `Custom (${customDate})` : 'Custom') : validity,
          validityCode: backendValidity,
          stopLossEnabled,
          stopPrice: stopLossEnabled ? stopPriceNum : null,
          triggerType: stopLossEnabled ? triggerType : '-',
          preview,
          snapshot,
        },
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to preview order.');
    } finally {
      setSubmitting(false);
    }
  };

  const comp = snapshot?.company;
  const asks = snapshot?.orderBook?.asks || [];
  const bids = snapshot?.orderBook?.bids || [];
  const isPositive = (comp?.priceChange ?? 0) >= 0;

  return (
    <div className="buy-shares-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="buy-shares-content">
        {/* Header Section */}
        <div className="bs-header-section">
          <div className="bs-title-area">
            <h1 className="bs-title">{orderSide} Shares</h1>
            <p className="bs-subtitle">
              Place a {orderSide.toLowerCase()} order for Atirath Group companies in a secure and regulated environment.
            </p>
          </div>
          <button
            className="bs-back-btn"
            onClick={() => navigate('/trade', { state: { symbol: comp?.symbol || symbol } })}
          >
            <ArrowLeft size={16} /> Back to Trade Terminal
          </button>
        </div>

        {/* Company Overview Card */}
        <div className="bs-company-card">
          <div className="bs-company-id">
            <div className="bs-comp-logo">
              <div className="table-logo-container" style={{ display: 'flex', gap: '2px' }}>
                <div
                  className="logo-icon-triangle-red"
                  style={{
                    width: '16px',
                    height: '16px',
                    backgroundColor: '#e93d44',
                    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                  }}
                ></div>
                <div
                  className="logo-icon-triangle-blue"
                  style={{
                    width: '16px',
                    height: '16px',
                    backgroundColor: '#1e66f5',
                    clipPath: 'polygon(50% 100%, 0 0, 100% 0)',
                  }}
                ></div>
              </div>
            </div>
            <div className="bs-comp-info">
              <h2>{comp?.companyName || 'Atirath Holdings India Limited'}</h2>
              <div className="bs-comp-tags">
                <span className="bs-tag-symbol">{comp?.symbol || symbol}</span>
                <span className="bs-tag-active">{comp?.status || 'Active'}</span>
                <span className="bs-tag-div">{comp?.sector || 'Diversified'}</span>
              </div>
            </div>
          </div>

          <div className="bs-metrics">
            <div className="bs-metric-main">
              <div className="val">{formatWholeInr(comp?.currentPrice)}</div>
              <div className="change" style={{ color: isPositive ? '#16a34a' : '#dc2626' }}>
                <ArrowRight size={12} style={{ transform: isPositive ? 'rotate(-45deg)' : 'rotate(45deg)' }} />{' '}
                {isPositive ? '+' : ''}
                {(comp?.priceChange ?? 0).toFixed(2)} ({isPositive ? '+' : ''}
                {(comp?.priceChangePercentage ?? 0).toFixed(2)}%)
              </div>
            </div>
            <div className="bs-metric">
              <div className="lbl">Day High</div>
              <div className="val">{formatWholeInr(comp?.dayHigh)}</div>
            </div>
            <div className="bs-metric">
              <div className="lbl">Day Low</div>
              <div className="val">{formatWholeInr(comp?.dayLow)}</div>
            </div>
            <div className="bs-metric">
              <div className="lbl">52 Week High</div>
              <div className="val">{formatWholeInr(comp?.fiftyTwoWeekHigh)}</div>
            </div>
            <div className="bs-metric">
              <div className="lbl">52 Week Low</div>
              <div className="val">{formatWholeInr(comp?.fiftyTwoWeekLow)}</div>
            </div>
            <div className="bs-metric">
              <div className="lbl">Volume</div>
              <div className="val">{formatIndianNumber(comp?.volumeShares)}</div>
            </div>
            <div className="bs-metric">
              <div className="lbl">Market Cap</div>
              <div className="val">{comp?.marketCapDisplay || '—'}</div>
            </div>
          </div>
        </div>

        {/* 3-Column Layout */}
        <div className="bs-layout">
          {/* Left Column: Order Details */}
          <div className="bs-card">
            <div className="bs-card-header">
              <div className="bs-card-title-box">
                <div
                  className="bs-card-icon"
                  style={{
                    backgroundColor: orderSide === 'Sell' ? '#ef4444' : '#2563eb',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                  }}
                >
                  <ShoppingCart size={20} />
                </div>
                <div className="bs-card-title">
                  <h3>Order Details</h3>
                  <p>Enter your {orderSide.toLowerCase()} order details below.</p>
                </div>
              </div>
              <div className="bs-buy-sell-toggle">
                <button
                  type="button"
                  className={`bs-toggle-btn ${orderSide === 'Buy' ? 'buy' : ''}`}
                  onClick={() => setOrderSide('Buy')}
                >
                  Buy
                </button>
                <button
                  type="button"
                  className={`bs-toggle-btn ${orderSide === 'Sell' ? 'buy' : ''}`}
                  onClick={() => setOrderSide('Sell')}
                  style={{
                    backgroundColor: orderSide === 'Sell' ? '#ef4444' : 'transparent',
                    color: orderSide === 'Sell' ? 'white' : '#64748b',
                  }}
                >
                  Sell
                </button>
              </div>
            </div>

            <div className="bs-form-group">
              <div className="bs-form-label-row">
                <span>
                  Order Type <Info size={12} className="info-icon" />
                </span>
                <span className="small-text">
                  {orderSide === 'Buy'
                    ? 'Buy at your specified price or lower'
                    : 'Sell at your specified price or higher'}
                </span>
              </div>
              <select
                className="bs-form-control"
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
              >
                <option value="Limit Order">Limit Order</option>
                <option value="Market Order">Market Order</option>
                <option value="Lot">Lot</option>
              </select>
            </div>

            <div className="bs-form-group">
              <div className="bs-form-label-row">
                <span>{orderType === 'Lot' ? 'Quantity (Lots)' : 'Quantity (Shares)'}</span>
                <span className="small-text" style={{ color: '#64748b' }}>
                  {orderSide === 'Buy'
                    ? 'Payment: Paid in Escrow Phase'
                    : `Available Shares: ${formatIndianNumber(snapshot?.userAvailableShares)}`}
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  min="1"
                  className="bs-form-control"
                  placeholder={orderType === 'Lot' ? 'Enter lots (1 Lot = 500 shares)' : 'Enter quantity'}
                  value={quantityInput}
                  onChange={(e) => {
                    setQuantityInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              </div>
              <div className="bs-quick-btns">
                {[100, 500, 1000, 5000, 10000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className="bs-quick-btn"
                    onClick={() => {
                      setOrderType('Limit Order');
                      setQuantityInput(String(val));
                      if (errorMsg) setErrorMsg('');
                    }}
                  >
                    {val.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            <div className="bs-form-group">
              <div className="bs-form-label-row">
                <span>Price per Share (₹)</span>
                <span className="small-text" style={{ color: '#64748b' }}>
                  {orderSide === 'Buy'
                    ? `Best Ask: ${formatWholeInr(comp?.bestAsk)}`
                    : `Best Bid: ${formatWholeInr(comp?.bestBid)}`}
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="bs-form-control"
                  placeholder="Enter price"
                  value={orderType === 'Market Order' ? String(currentPrice || '') : priceInput}
                  disabled={orderType === 'Market Order'}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                />
                <ChevronRight
                  size={16}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
              </div>
            </div>

            <div className="bs-form-group">
              <div className="bs-form-label-row">
                <span>Order Value (₹)</span>
              </div>
              <input
                type="text"
                className="bs-form-control"
                value={
                  orderValueNum > 0
                    ? orderValueNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : '0.00'
                }
                disabled
              />
            </div>

            <div className="bs-form-group">
              <div className="bs-form-label-row">
                <span>
                  Validity <Info size={12} className="info-icon" />
                </span>
                <span className="small-text">
                  {validity === 'Day Order' && 'Valid till end of trading day'}
                  {validity === 'IOC (Immediate or Cancel)' && 'Immediate or cancel order'}
                  {validity === 'Custom' && 'Specify custom expiration date'}
                </span>
              </div>
              <select
                className="bs-form-control"
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
              >
                <option value="Day Order">Day Order</option>
                <option value="IOC (Immediate or Cancel)">IOC (Immediate or Cancel)</option>
                <option value="Custom">Custom</option>
              </select>
              {validity === 'Custom' && (
                <div style={{ marginTop: '8px' }}>
                  <input
                    type="date"
                    className="bs-form-control"
                    value={customDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCustomDate(e.target.value)}
                    style={{ fontSize: '13px' }}
                  />
                </div>
              )}
            </div>

            <label className="bs-checkbox-group">
              <input
                type="checkbox"
                checked={stopLossEnabled}
                onChange={(e) => setStopLossEnabled(e.target.checked)}
              />
              Set as Stop-Loss (Optional) <Info size={12} className="info-icon" />
            </label>

            <div className="bs-stop-loss-row">
              <div>
                <div className="bs-form-label-row">
                  <span style={{ color: stopLossEnabled ? '#334155' : '#94a3b8' }}>Stop Price (₹)</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  className="bs-form-control"
                  placeholder="Enter stop price"
                  value={stopPriceInput}
                  disabled={!stopLossEnabled}
                  onChange={(e) => setStopPriceInput(e.target.value)}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              </div>
              <div>
                <div className="bs-form-label-row">
                  <span style={{ color: stopLossEnabled ? '#334155' : '#94a3b8' }}>Trigger Type</span>
                </div>
                <select
                  className="bs-form-control"
                  disabled={!stopLossEnabled}
                  value={triggerType}
                  onChange={(e) => setTriggerType(e.target.value)}
                >
                  <option value="Last Traded Price">Last Traded Price</option>
                  <option value="Best Bid">Best Bid</option>
                  <option value="Best Ask">Best Ask</option>
                </select>
              </div>
            </div>
          </div>

          {/* Middle Column: Chart & Order Book */}
          <div className="bs-card bs-chart-section" style={{ padding: '20px', gap: '8px' }}>
            <div style={{ background: '#080E24', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px' }}>
              <div className="bs-chart-header">
                <h3 style={{ color: '#F8FAFC' }}>Price Chart</h3>
              </div>
              <div className="bs-time-tabs-container">
                <div className="bs-time-tabs" style={{ background: '#0F172A', border: '1px solid #1E293B' }}>
                  {(['1D', '1W', '1M', '3M', '1Y', 'All'] as const).map((tf) => (
                    <button
                      key={tf}
                      className={`bs-time-tab ${timeframe === tf ? 'active' : ''}`}
                      onClick={() => setTimeframe(tf)}
                      type="button"
                      style={{
                        color: timeframe === tf ? '#FFFFFF' : '#94A3B8',
                        background: timeframe === tf ? '#2563EB' : 'transparent',
                      }}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bs-chart-placeholder" style={{ background: '#080E24', borderColor: '#1E293B' }}>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ display: 'flex', gap: '8px', height: '220px' }}>
                    <div
                      style={{
                        width: '30px',
                        fontSize: '10px',
                        color: '#94A3B8',
                        fontWeight: '600',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '100%',
                        textAlign: 'right',
                      }}
                    >
                      {currentChart.yLabels.map((lbl, idx) => (
                        <span key={idx}>{lbl}</span>
                      ))}
                    </div>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <div className="bs-grid-line" style={{ top: '0%' }}></div>
                      <div className="bs-grid-line" style={{ top: '20%' }}></div>
                      <div className="bs-grid-line" style={{ top: '40%' }}></div>
                      <div className="bs-grid-line" style={{ top: '60%' }}></div>
                      <div className="bs-grid-line" style={{ top: '80%' }}></div>
                      <div className="bs-grid-line" style={{ top: '100%' }}></div>

                      <div className="bs-grid-line-v" style={{ left: '0%' }}></div>
                      <div className="bs-grid-line-v" style={{ left: '20%' }}></div>
                      <div className="bs-grid-line-v" style={{ left: '40%' }}></div>
                      <div className="bs-grid-line-v" style={{ left: '60%' }}></div>
                      <div className="bs-grid-line-v" style={{ left: '80%' }}></div>
                      <div className="bs-grid-line-v" style={{ left: '100%' }}></div>

                      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                        {currentChart.candles.map((c, i) => (
                          <div
                            key={i}
                            style={{
                              position: 'absolute',
                              left: `${c.left}%`,
                              top: `${c.top}%`,
                              width: '1.5%',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: '1px',
                                height: `${c.height + 6}px`,
                                backgroundColor: c.isUp ? '#16a34a' : '#ef4444',
                                position: 'absolute',
                                top: '-3px',
                              }}
                            ></div>
                            <div
                              style={{
                                width: '100%',
                                height: `${c.height}px`,
                                backgroundColor: c.isUp ? '#16a34a' : '#ef4444',
                                position: 'absolute',
                                top: 0,
                                borderRadius: '1px',
                              }}
                            ></div>
                          </div>
                        ))}
                      </div>

                      <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '30px' }}>
                        {currentChart.candles.map((c, i) => (
                          <div
                            key={i}
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: `${c.left}%`,
                              width: '1.5%',
                              height: `${c.volHeight}px`,
                              backgroundColor: c.isUp ? '#bbf7d0' : '#fecaca',
                              borderRadius: '1px',
                            }}
                          ></div>
                        ))}
                      </div>

                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: currentChart.badgeTop,
                          backgroundColor: '#16a34a',
                          color: 'white',
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        {currentChart.currentPrice}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      marginLeft: '36px',
                      justifyContent: 'space-between',
                      fontSize: '10px',
                      color: '#94A3B8',
                      fontWeight: '600',
                      marginTop: '8px',
                    }}
                  >
                    {currentChart.xLabels.map((lbl, idx) => (
                      <span key={idx}>{lbl}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <div className="bs-ob-header">
                <h3>Order Book (Live)</h3>
                <a
                  href="#order-book"
                  className="bs-ob-link"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/company-details', {
                      state: { companyId: comp?.companyId, symbol: comp?.symbol || symbol, activeTab: 'Order Book' },
                    });
                  }}
                  title="View full order book"
                >
                  View Full Book <ArrowRight size={14} />
                </a>
              </div>
              <div className="bs-ob-tables">
                {/* Sell Side */}
                <div className="bs-ob-side sell">
                  <div className="bs-ob-side-title sell">Sell Orders (Asks)</div>
                  <table className="bs-ob-table">
                    <thead>
                      <tr>
                        <th>Qty</th>
                        <th>Price (₹)</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {asks.map((a, idx) => (
                        <tr
                          key={idx}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (orderType !== 'Market Order') setPriceInput(String(a.price));
                          }}
                        >
                          <td>{formatIndianNumber(a.quantity)}</td>
                          <td className="ob-t-red">{a.price}</td>
                          <td>{formatIndianNumber(a.totalValue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Buy Side */}
                <div className="bs-ob-side buy">
                  <div className="bs-ob-side-title buy">Buy Orders (Bids)</div>
                  <table className="bs-ob-table">
                    <thead>
                      <tr>
                        <th>Qty</th>
                        <th>Price (₹)</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bids.map((b, idx) => (
                        <tr
                          key={idx}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (orderType !== 'Market Order') setPriceInput(String(b.price));
                          }}
                        >
                          <td>{formatIndianNumber(b.quantity)}</td>
                          <td className="ob-t-green">{b.price}</td>
                          <td>{formatIndianNumber(b.totalValue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="bs-card" style={{ height: 'fit-content' }}>
            <div className="bs-card-header">
              <div className="bs-card-title-box">
                <div className="bs-card-icon blue">
                  <FileText size={20} />
                </div>
                <div className="bs-card-title">
                  <h3>Order Summary</h3>
                  <p>Review your order details.</p>
                </div>
              </div>
            </div>

            <table className="bs-summary-table">
              <tbody>
                <tr className="bold-row">
                  <td>Company</td>
                  <td>{comp?.companyName || 'Atirath Holdings India Limited'}</td>
                </tr>
                <tr className="bold-row">
                  <td>Symbol</td>
                  <td>{comp?.symbol || symbol}</td>
                </tr>
                <tr>
                  <td>Order Type</td>
                  <td>{orderType}</td>
                </tr>
                <tr>
                  <td>Quantity</td>
                  <td>{qtyNum > 0 ? formatIndianNumber(qtyNum) : '-'}</td>
                </tr>
                <tr>
                  <td>Price per Share</td>
                  <td>{unitPriceNum > 0 ? formatExactInr(unitPriceNum) : '-'}</td>
                </tr>
                <tr>
                  <td>Order Value</td>
                  <td>{orderValueNum > 0 ? formatExactInr(orderValueNum) : '-'}</td>
                </tr>
                <tr>
                  <td>Validity</td>
                  <td>{validity === 'Custom' ? (customDate ? `Custom (${customDate})` : 'Custom') : validity}</td>
                </tr>
              </tbody>
            </table>

            <div className="bs-charges-section">
              <div className="bs-charges-title">
                Estimated Charges <Info size={12} className="info-icon" color="#94a3b8" />
              </div>
              <div className="bs-charge-row">
                <span>Transaction Fee (0.1%)</span>
                <span className="val">{formatExactInr(txnFeeNum)}</span>
              </div>
              <div className="bs-charge-row">
                <span>GST (18%)</span>
                <span className="val">{formatExactInr(gstNum)}</span>
              </div>
              <div className="bs-charge-row bold">
                <span>Total Charges</span>
                <span>{formatExactInr(totalChargesNum)}</span>
              </div>
            </div>

            <div className="bs-total-box">
              <span>{orderSide === 'Buy' ? 'Total Amount' : 'Net Receivable'}</span>
              <span>{formatExactInr(totalAmountNum)}</span>
            </div>

            {errorMsg && (
              <div style={{ color: '#dc2626', fontSize: '12px', marginBottom: '10px', fontWeight: 500 }}>
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              className="bs-btn-review"
              disabled={submitting}
              aria-busy={submitting}
              style={{ backgroundColor: orderSide === 'Sell' ? '#ef4444' : '#2563eb' }}
              onClick={handleReviewOrder}
            >
              {submitting ? 'Calculating...' : 'Review Order'}
            </button>
          </div>
        </div>

        {/* Steps */}
        <div className="bs-steps">
          <div className="bs-step active">
            <div className="bs-step-circle">1</div>
            <div className="bs-step-label">Enter Details</div>
          </div>
          <div className="bs-step-line"></div>
          <div className="bs-step">
            <div className="bs-step-circle">2</div>
            <div className="bs-step-label">Review Order</div>
          </div>
          <div className="bs-step-line"></div>
          <div className="bs-step">
            <div className="bs-step-circle">3</div>
            <div className="bs-step-label">Confirm Order</div>
          </div>
          <div className="bs-step-line"></div>
          <div className="bs-step">
            <div className="bs-step-circle">4</div>
            <div className="bs-step-label">Order Placed</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyShares;
