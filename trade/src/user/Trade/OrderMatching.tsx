import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Handshake,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  AlertCircle,
} from 'lucide-react';
import Header from '../../components/Header';
import { getStoredUser } from '../Authentication/authUtils';
import { initiateNegotiation } from '../Negotiation/negotiationApi';
import { createEscrowTransaction } from '../EscrowSettlements/escrowApi';
import {
  formatExactInr,
  formatIndianNumber,
  marketFetch,
  type OrderConfirmationResult,
  type OrderStatusDetail,
  unwrapApiData,
} from './tradeApi';

interface OrderMatchingState {
  orderSide?: 'Buy' | 'Sell';
  pendingOrderBypass?: boolean;
  backendNotice?: string;
  confirmation?: OrderConfirmationResult | null;
  orderId?: number;
  orderNo?: string;
  companyId?: number;
  symbol?: string;
  companyName?: string;
  quantity?: number;
  pricePerShare?: number;
}

interface MatchedSellOrder {
  id: string;
  orderNo?: string;
  sellerName: string;
  sellerMemberId?: string;
  price: number;
  quantity: number;
  ordersCount: number;
  totalValue: number;
  matchType: 'EXACT' | 'BELOW_LIMIT' | 'NEAR_LIMIT';
  source: 'MATCH_API' | 'ORDER_BOOK';
}

const OrderMatching: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as OrderMatchingState | null) || null;
  const conf = routeState?.confirmation;

  const [orderInfo, setOrderInfo] = useState<{
    orderId?: number;
    orderNo: string;
    companyId?: number;
    companyCode?: string;
    symbol: string;
    companyName: string;
    quantity: number;
    pricePerShare: number;
    orderValue: number;
  } | null>(() => {
    const sym = conf?.symbol || routeState?.symbol;
    const qty = Number(conf?.quantity || routeState?.quantity || 0);
    const px = Number(conf?.pricePerShare || routeState?.pricePerShare || 0);
    if (!sym || qty <= 0) return null;
    return {
      orderId: conf?.orderId || routeState?.orderId,
      orderNo: conf?.orderReferenceNo || routeState?.orderNo || `ORD-BUY-${Date.now()}`,
      companyId: routeState?.companyId,
      symbol: sym,
      companyName: conf?.companyName || routeState?.companyName || sym,
      quantity: qty,
      pricePerShare: px,
      orderValue: Number(conf?.orderValue || qty * px),
    };
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [matches, setMatches] = useState<MatchedSellOrder[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const storedUser = useMemo(() => getStoredUser(), []);
  const buyerMemberId = useMemo(() => {
    if (storedUser?.memberId) return String(storedUser.memberId);
    if (storedUser?.userId) return `ATG${String(storedUser.userId).padStart(5, '0')}`;
    const raw = localStorage.getItem('userId') || '';
    const m = raw.match(/ATG\d+/i);
    return m ? m[0].toUpperCase() : 'BUYER';
  }, [storedUser]);

  // Fallback: load latest BUY order if navigated directly to /trade/matching without state
  useEffect(() => {
    if (orderInfo) return;
    let active = true;
    (async () => {
      try {
        const res = await marketFetch('/trade/orders/my-orders?tab=ALL&orderType=BUY&page=1&size=1');
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        const data = unwrapApiData<{ orders?: Array<{ orderId: number; orderNo: string }> } | null>(json, null);
        const first = data?.orders?.[0];
        if (!first || !active) return;

        const detailRes = await marketFetch(`/trade/orders/${first.orderId}`);
        if (!detailRes.ok) return;
        const detail = unwrapApiData<OrderStatusDetail | null>(await detailRes.json().catch(() => null), null);
        if (!detail || !active) return;

        setOrderInfo({
          orderId: detail.orderId,
          orderNo: detail.orderNo,
          companyId: detail.company?.companyId,
          symbol: detail.company?.symbol || 'ATG-H',
          companyName: detail.company?.companyName || 'Company',
          quantity: detail.quantity,
          pricePerShare: detail.pricePerShare,
          orderValue: detail.orderValue,
        });
      } catch {
        // leave null
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [orderInfo]);

  const loadMatchingSellOrders = useCallback(async (isRefresh = false) => {
    if (!orderInfo?.symbol) {
      setLoading(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const symbol = orderInfo.symbol;
      const buyPrice = orderInfo.pricePerShare || 0;
      const found: MatchedSellOrder[] = [];

      // 1. Query dedicated order matching endpoint if supported by backend
      try {
        const q = new URLSearchParams({
          symbol,
          quantity: String(orderInfo.quantity),
          price: String(buyPrice),
        });
        if (orderInfo.orderId) q.set('orderId', String(orderInfo.orderId));
        const matchRes = await marketFetch(`/trade/orders/matching?${q.toString()}`);
        if (matchRes.ok) {
          const raw = unwrapApiData<any[]>(await matchRes.json().catch(() => null), []);
          if (Array.isArray(raw)) {
            raw.forEach((m, idx) => {
              const px = Number(m.pricePerShare ?? m.price ?? 0);
              const qty = Number(m.quantity ?? m.availableShares ?? 0);
              if (qty > 0 && px > 0) {
                found.push({
                  id: `match-${m.orderId || m.orderNo || idx}`,
                  orderNo: m.orderNo,
                  sellerName: m.sellerName || m.counterpartyName || `Seller (${m.sellerMemberId || 'Member'})`,
                  sellerMemberId: m.sellerMemberId || m.counterpartyMemberId,
                  price: px,
                  quantity: qty,
                  ordersCount: 1,
                  totalValue: px * qty,
                  matchType: px < buyPrice ? 'BELOW_LIMIT' : px === buyPrice ? 'EXACT' : 'NEAR_LIMIT',
                  source: 'MATCH_API',
                });
              }
            });
          }
        }
      } catch {
        // Dedicated matching endpoint optional; continue to live order book check
      }

      // 2. Check live sell asks in Trade Terminal & Order Book
      const [termRes, bookRes] = await Promise.allSettled([
        marketFetch(`/trade/terminal/${encodeURIComponent(symbol)}`).then((r) => (r.ok ? r.json() : null)),
        marketFetch(`/market/live/orderbook/${encodeURIComponent(symbol)}`).then((r) => (r.ok ? r.json() : null)),
      ]);

      let resolvedCompanyCode = orderInfo.companyCode;
      let resolvedCompanyId = orderInfo.companyId;
      let asks: any[] = [];

      if (termRes.status === 'fulfilled' && termRes.value) {
        const term = unwrapApiData<any>(termRes.value, null);
        if (term?.company) {
          resolvedCompanyCode = term.company.companyCode || resolvedCompanyCode;
          resolvedCompanyId = term.company.companyId || resolvedCompanyId;
        }
        if (Array.isArray(term?.orderBook?.asks)) {
          asks = term.orderBook.asks;
        }
      }

      if (asks.length === 0 && bookRes.status === 'fulfilled' && bookRes.value) {
        const book = unwrapApiData<any>(bookRes.value, null);
        if (Array.isArray(book?.asks)) {
          asks = book.asks;
        }
      }

      if (resolvedCompanyCode !== orderInfo.companyCode || resolvedCompanyId !== orderInfo.companyId) {
        setOrderInfo((prev) =>
          prev
            ? {
                ...prev,
                companyCode: resolvedCompanyCode,
                companyId: resolvedCompanyId,
              }
            : prev
        );
      }

      if (found.length === 0 && asks.length > 0) {
        const maxAcceptablePrice = buyPrice > 0 ? buyPrice * 1.15 : Infinity;
        asks
          .filter((a) => Number(a.quantity) > 0 && Number(a.price) > 0 && Number(a.price) <= maxAcceptablePrice)
          .sort((a, b) => Number(a.price) - Number(b.price))
          .forEach((ask, idx) => {
            const px = Number(ask.price);
            const qty = Number(ask.quantity);
            const count = Number(ask.ordersCount ?? 1);
            found.push({
              id: `ask-${idx}-${px}`,
              orderNo: ask.orderNo,
              sellerName:
                ask.sellerName ||
                (count > 1 ? `${count} Open Sell Orders @ ₹${px.toFixed(2)}` : `Open Sell Order #${idx + 1}`),
              sellerMemberId: ask.sellerMemberId,
              price: px,
              quantity: qty,
              ordersCount: count,
              totalValue: Number(ask.totalValue ?? px * qty),
              matchType: px < buyPrice ? 'BELOW_LIMIT' : px === buyPrice ? 'EXACT' : 'NEAR_LIMIT',
              source: 'ORDER_BOOK',
            });
          });
      }

      setMatches(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check matching sell orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderInfo?.symbol, orderInfo?.quantity, orderInfo?.pricePerShare, orderInfo?.orderId, orderInfo?.companyCode, orderInfo?.companyId]);

  useEffect(() => {
    if (orderInfo?.symbol) {
      loadMatchingSellOrders(false);
    }
  }, [orderInfo?.symbol, loadMatchingSellOrders]);

  // Case 1: Buyer accepts a matched Sell order -> Initiate Negotiation (Offer / Counter Offer / Accept / Reject -> Trade Agreement -> Escrow)
  const handleAcceptSellOrder = async (match: MatchedSellOrder) => {
    if (!orderInfo || busyId) return;
    setBusyId(match.id);
    setError(null);
    try {
      const agreedShares = Math.min(orderInfo.quantity, match.quantity) || orderInfo.quantity;
      const created = await initiateNegotiation({
        companySymbol: orderInfo.symbol,
        type: 'BUY',
        counterpartyMemberId: match.sellerMemberId || undefined,
        shares: agreedShares,
        proposedPrice: match.price,
        settlementTimeline: 'T+3 Days',
        paymentMode: 'Bank Transfer (Escrow)',
        message: `Buy Order ${orderInfo.orderNo} matched with Sell Ask (${agreedShares} shares @ ₹${match.price.toFixed(2)}).`,
      });

      if (created?.negotiationNo) {
        navigate('/dashboard/negotiations/details', {
          state: {
            negotiationNo: created.negotiationNo,
            buyOrderNo: orderInfo.orderNo,
          },
        });
      } else {
        navigate('/negotiations', {
          state: {
            symbol: orderInfo.symbol,
            buyOrderNo: orderInfo.orderNo,
          },
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate negotiation for this sell order.');
    } finally {
      setBusyId(null);
    }
  };

  // Case 2: No Sell orders match -> Bypass Negotiation, create direct Buyer <-> Company trade & push to Escrow
  const handleDirectCompanyEscrow = async () => {
    if (!orderInfo || busyId) return;
    setBusyId('direct-escrow');
    setError(null);
    try {
      const created = await createEscrowTransaction({
        tradeId: orderInfo.orderNo,
        companySymbol: orderInfo.symbol,
        companyName: orderInfo.companyName,
        buyerMemberId,
        sellerMemberId: orderInfo.companyCode || `${orderInfo.symbol}-COMPANY`,
        quantity: orderInfo.quantity,
        pricePerShare: orderInfo.pricePerShare,
        paymentMode: 'UPI',
        expectedSettlement: 'T+3 Days',
      });

      if (created?.escrowId) {
        navigate('/escrow/funds', {
          state: {
            escrowId: created.escrowId,
            directCompanyTrade: true,
            orderNo: orderInfo.orderNo,
          },
        });
      } else {
        navigate('/escrow');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to push direct company trade to Escrow.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', paddingBottom: '3rem' }}>
      <Header placeholder="Search companies, orders, or negotiations..." />

      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
              Order Matching & Routing
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#64748b' }}>
              Matching your buy order against available sell orders before Negotiation or direct Escrow settlement.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={15} /> My Orders
            </button>
            <button
              type="button"
              disabled={loading || refreshing || Boolean(busyId)}
              onClick={() => loadMatchingSellOrders(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                border: '1px solid #bfdbfe',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: refreshing ? 'wait' : 'pointer',
              }}
            >
              <RefreshCw size={15} className={refreshing ? 'cta-spin' : ''} />
              {refreshing ? 'Checking...' : 'Refresh Matches'}
            </button>
          </div>
        </div>

        {/* Workflow Stepper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '1rem 1.25rem',
          }}
        >
          {[
            { label: '1. Buy Order Placed', status: 'done' },
            { label: '2. Order Matching', status: 'active' },
            { label: matches.length > 0 ? '3. Negotiation & Agreement' : '3. Bypass Negotiation', status: 'next' },
            { label: '4. Escrow (Lock & Pay)', status: 'next' },
          ].map((step) => (
            <div key={step.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor:
                    step.status === 'done'
                      ? '#dcfce7'
                      : step.status === 'active'
                      ? '#dbeafe'
                      : '#f1f5f9',
                  color:
                    step.status === 'done'
                      ? '#16a34a'
                      : step.status === 'active'
                      ? '#2563eb'
                      : '#64748b',
                }}
              >
                {step.status === 'done' ? '✓' : '•'}
              </span>
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: step.status === 'active' ? 700 : 600,
                  color: step.status === 'active' ? '#1d4ed8' : '#334155',
                }}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Buy Order Summary Banner */}
        {orderInfo && (
          <div
            style={{
              backgroundColor: '#0B132B',
              color: '#F8FAFC',
              borderRadius: '14px',
              padding: '1.25rem 1.5rem',
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              border: '1px solid #1E293B',
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginBottom: '4px' }}>
                BUY ORDER REFERENCE: <strong style={{ color: '#60A5FA' }}>{orderInfo.orderNo}</strong>
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {orderInfo.companyName} ({orderInfo.symbol})
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1.75rem', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Buy Quantity</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>{formatIndianNumber(orderInfo.quantity)} shares</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Limit / Target Price</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>{formatExactInr(orderInfo.pricePerShare)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Order Value</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#00E599' }}>
                  {formatExactInr(orderInfo.orderValue)}
                </div>
              </div>
            </div>
          </div>
        )}

        {routeState?.pendingOrderBypass && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              color: '#1e3a8a',
              borderRadius: '10px',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.85rem',
              lineHeight: 1.5,
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
            <div>
              <strong>Payment happens via the Escrow Payment Gateway:</strong> Match a Seller Order into Negotiation or create a Direct Company Trade in Escrow below. <em>(Backend note: <code>POST /trade/orders</code> returned &ldquo;{routeState.backendNotice || 'Insufficient escrow balance'}&rdquo;, so the backend order service still needs that check removed to save the raw order row in My Orders.)</em>
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.88rem',
              fontWeight: 500,
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '3rem',
              textAlign: 'center',
              color: '#475569',
            }}
          >
            <Loader2 size={28} className="cta-spin" style={{ margin: '0 auto 12px', color: '#2563eb' }} />
            <div style={{ fontWeight: 600, fontSize: '1rem' }}>Scanning open sell orders for {orderInfo?.symbol || 'your order'}...</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
              Checking member asks and company inventory.
            </div>
          </div>
        ) : !orderInfo ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '2.5rem',
              textAlign: 'center',
            }}
          >
            <h3 style={{ margin: '0 0 0.5rem', color: '#0f172a' }}>No Active Buy Order Selected</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Place a buy order from the Trade Terminal or Internal Market to match with sellers or route to Escrow.
            </p>
            <button
              type="button"
              onClick={() => navigate('/trade')}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to Trade Terminal
            </button>
          </div>
        ) : matches.length > 0 ? (
          /* CASE 1: Matching Sell Orders Found -> Buyer accepts & enters Negotiation */
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                    {matches.length} Matching Sell {matches.length === 1 ? 'Order' : 'Orders'} Found
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                    Accept a sell order to enter Negotiation (Make Offer / Counter Offer / Accept or Reject → Trade Agreement → Escrow).
                  </p>
                </div>
              </div>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: '#dcfce7',
                  color: '#15803d',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                P2P Negotiation Path
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {matches.map((match) => {
                const isBusy = busyId === match.id;
                const badgeText =
                  match.matchType === 'BELOW_LIMIT'
                    ? 'Better Than Your Price'
                    : match.matchType === 'EXACT'
                    ? 'Exact Price Match'
                    : 'Within 15% Range';
                const badgeColor =
                  match.matchType === 'NEAR_LIMIT'
                    ? { bg: '#fef3c7', fg: '#b45309' }
                    : { bg: '#dcfce7', fg: '#15803d' };

                return (
                  <div
                    key={match.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#f8fafc',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>
                          {match.sellerName}
                        </span>
                        {match.orderNo && (
                          <span style={{ fontSize: '0.78rem', color: '#475569', backgroundColor: '#e2e8f0', padding: '2px 8px', borderRadius: '6px' }}>
                            {match.orderNo}
                          </span>
                        )}
                        <span
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            backgroundColor: badgeColor.bg,
                            color: badgeColor.fg,
                            padding: '2px 8px',
                            borderRadius: '999px',
                          }}
                        >
                          {badgeText}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.85rem', color: '#475569' }}>
                        <span>
                          Available: <strong>{formatIndianNumber(match.quantity)} shares</strong>
                        </span>
                        <span>
                          Ask Price: <strong>{formatExactInr(match.price)}</strong>
                        </span>
                        <span>
                          Est. Value: <strong>{formatExactInr(match.price * Math.min(orderInfo.quantity, match.quantity))}</strong>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => handleAcceptSellOrder(match)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0.65rem 1.2rem',
                        borderRadius: '9px',
                        border: 'none',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        cursor: isBusy ? 'wait' : 'pointer',
                        opacity: busyId && !isBusy ? 0.6 : 1,
                      }}
                    >
                      {isBusy ? (
                        <>
                          <Loader2 size={15} className="cta-spin" /> Entering Negotiation...
                        </>
                      ) : (
                        <>
                          <Handshake size={16} /> Accept & Enter Negotiation <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Secondary option: direct company escrow if buyer prefers direct issuance/escrow */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.83rem', color: '#64748b' }}>
                Prefer to trade directly with {orderInfo.companyName} without member negotiation?
              </span>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={handleDirectCompanyEscrow}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: busyId === 'direct-escrow' ? 'wait' : 'pointer',
                }}
              >
                {busyId === 'direct-escrow' ? (
                  <>
                    <Loader2 size={14} className="cta-spin" /> Pushing to Escrow...
                  </>
                ) : (
                  <>Direct Company Trade → Escrow</>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* CASE 2: No Sell Orders Match -> Bypass Negotiation & Push Direct Company Trade to Escrow */
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #bfdbfe',
              borderRadius: '14px',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '0.85rem',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Building2 size={28} />
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700 }}>
              <Sparkles size={13} /> Negotiation Bypassed — Direct Company Trade
            </div>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
              No Matching Sell Orders Found
            </h2>
            <p style={{ margin: 0, maxWidth: '620px', color: '#475569', fontSize: '0.92rem', lineHeight: 1.55 }}>
              There are no matching open sell orders from members for{' '}
              <strong>{orderInfo.companyName} ({orderInfo.symbol})</strong>. Your buy order will bypass Negotiation and
              create a direct trade between you and <strong>{orderInfo.companyName}</strong>, pushing straight to{' '}
              <strong>Escrow</strong> for payment and share lock settlement.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={handleDirectCompanyEscrow}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '0.8rem 1.6rem',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: busyId === 'direct-escrow' ? 'wait' : 'pointer',
                  boxShadow: '0 6px 18px rgba(37, 99, 235, 0.25)',
                }}
              >
                {busyId === 'direct-escrow' ? (
                  <>
                    <Loader2 size={16} className="cta-spin" /> Creating Direct Trade & Entering Escrow...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} /> Create Direct Trade & Proceed to Escrow <ArrowRight size={16} />
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => {
                  const updatedTimeline = (conf?.timeline || [
                    { stepNumber: 1, title: 'Order Placed', description: 'Your buy order has been submitted.', status: 'COMPLETED', timestamp: conf?.placedAtFormatted || null },
                    { stepNumber: 2, title: 'Counterparty Matching', description: 'We will match your order with available sell orders.', status: 'PENDING', timestamp: null },
                    { stepNumber: 3, title: 'Negotiation (If Required)', description: 'You will be notified if negotiation is required.', status: 'PENDING', timestamp: null },
                    { stepNumber: 4, title: 'Escrow', description: 'Funds will be blocked in escrow once matched.', status: 'PENDING', timestamp: null },
                    { stepNumber: 5, title: 'Approval', description: 'Order will be sent for necessary approvals.', status: 'PENDING', timestamp: null },
                    { stepNumber: 6, title: 'Share Transfer & Settlement', description: 'Shares will be transferred upon approval.', status: 'PENDING', timestamp: null },
                  ]).map((step) => {
                    if (step.stepNumber === 1) {
                      return { ...step, status: 'COMPLETED' };
                    }
                    if (step.stepNumber === 2) {
                      return {
                        ...step,
                        status: 'COMPLETED',
                        description: matches.length > 0
                          ? `${matches.length} matching sell ${matches.length === 1 ? 'order' : 'orders'} found.`
                          : 'No open sell orders — routed to direct trade.',
                      };
                    }
                    if (step.stepNumber === 3) {
                      return matches.length > 0
                        ? { ...step, status: 'IN_PROGRESS', description: 'Negotiation with counterparty in progress.' }
                        : { ...step, status: 'COMPLETED', description: 'Bypassed — proceeding directly to escrow.' };
                    }
                    if (step.stepNumber === 4) {
                      return matches.length === 0
                        ? { ...step, status: 'IN_PROGRESS', description: 'Ready for escrow funding.' }
                        : step;
                    }
                    return step;
                  });

                  navigate('/trade/confirmation', {
                    state: {
                      orderSide: 'Buy',
                      confirmation: conf ? { ...conf, timeline: updatedTimeline } : conf,
                    },
                  });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0.8rem 1.25rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                <CheckCircle2 size={16} color="#16a34a" /> View Order Confirmation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderMatching;
