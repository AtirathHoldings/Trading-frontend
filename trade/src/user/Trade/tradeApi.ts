import {
  buildOhlcChartSeries,
  formatIndianNumber,
  formatInrCurrency,
  mapPeriodToIntervalType,
  marketFetch,
  type OhlcCandlePoint,
  resolveApiAssetUrl,
  unwrapApiData,
} from '../InternalMarket/marketApi';

export {
  buildOhlcChartSeries,
  formatIndianNumber,
  formatInrCurrency,
  mapPeriodToIntervalType,
  marketFetch,
  type OhlcCandlePoint,
  resolveApiAssetUrl,
  unwrapApiData,
};

export interface TradeCompanyHeader {
  companyId: number;
  companyCode: string;
  companyName: string;
  symbol: string;
  sector: string;
  status: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercentage: number;
  openPrice: number;
  previousClose?: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  volumeShares: number;
  marketCapDisplay: string;
  marketCapValue: number;
  bestAsk: number;
  bestBid: number;
  logoUrl?: string | null;
}

export interface OrderBookLevelDetail {
  price: number;
  quantity: number;
  totalValue: number;
  ordersCount: number;
}

export interface TerminalRecentTrade {
  time: string;
  price: number;
  quantity: number;
  value: number;
  type: string;
  executedAt?: string;
  tradePrice?: number;
}

export interface DepthBin {
  price: number;
  cumulativeQuantity: number;
}

export interface TradeTerminalSnapshot {
  company: TradeCompanyHeader;
  orderBook: {
    asks: OrderBookLevelDetail[];
    bids: OrderBookLevelDetail[];
    spread: number;
    totalBidQuantity: number;
    totalAskQuantity: number;
  };
  recentTrades: TerminalRecentTrade[];
  marketDepth: {
    buyOrders: DepthBin[];
    sellOrders: DepthBin[];
  };
  keyStatistics: {
    currentPrice: number;
    changeToday: number;
    changePercentage: number;
    openPrice: number;
    dayHigh: number;
    dayLow: number;
    fiftyTwoWeekHigh: number;
    fiftyTwoWeekLow: number;
    volumeShares: number;
    turnoverDisplay: string;
    turnoverValue: number;
    peRatio: number;
    dividendYield: number;
  };
  marketInsight: string;
  userAvailableBalance: number;
  userAvailableShares: number;
  isMarketOpen: boolean;
}

export interface OrderPreviewPayload {
  symbol: string;
  companyId?: number;
  orderSide: 'BUY' | 'SELL';
  orderType: string;
  quantity: number;
  pricePerShare: number;
  validity: string;
  stopLossEnabled?: boolean;
  stopPrice?: number | null;
  triggerType?: string | null;
}

export interface OrderPreviewResult {
  companyId: number;
  companyName: string;
  symbol: string;
  sector: string;
  currentPrice: number;
  bestAsk: number;
  bestBid: number;
  orderSide: string;
  orderType: string;
  quantity: number;
  pricePerShare: number;
  orderValue: number;
  validity: string;
  stopLossEnabled: boolean;
  stopPrice?: number | null;
  triggerType?: string | null;
  transactionFeeRate: number;
  transactionFee: number;
  gstRate: number;
  gstAmount: number;
  totalCharges: number;
  totalAmount: number;
  availableBalance: number;
  postOrderBalance: number;
  isBalanceSufficient: boolean;
  availableShares: number;
  isSharesSufficient: boolean;
  validationMessage: string;
  canProceed: boolean;
}

export interface OrderConfirmationResult {
  orderId: number;
  orderReferenceNo: string;
  placedAt: string;
  placedAtFormatted: string;
  status: string;
  companyName: string;
  symbol: string;
  sector: string;
  companyStatus: string;
  orderSide: string;
  orderTypeDescription: string;
  quantity: number;
  pricePerShare: number;
  orderValue: number;
  validity: string;
  stopLoss: string;
  triggerType: string;
  transactionFee: number;
  gstAmount: number;
  totalCharges: number;
  totalAmount: number;
  remainingAvailableBalance: number;
  blockedEscrowAmount: number;
  timeline: Array<{
    stepNumber: number;
    title: string;
    description: string;
    status: string;
    timestamp?: string | null;
  }>;
}

export interface MyOrderRow {
  orderId: number;
  orderNo: string;
  companyName: string;
  symbol: string;
  type: string;
  typeBadge: string;
  quantity: number;
  pricePerShare: number;
  orderValue: number;
  status: string;
  statusBadge: string;
  statusColor: string;
  orderDate: string;
}

export interface MyOrdersResponse {
  summaryCounts: {
    allCount: number;
    openCount: number;
    inProgressCount: number;
    completedCount: number;
    cancelledCount: number;
    rejectedCount: number;
  };
  orders: MyOrderRow[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    showingText: string;
  };
}

export interface OrderStatusDetail {
  orderId: number;
  orderNo: string;
  orderDate: string;
  placedAt: string;
  company: {
    companyId: number;
    companyName: string;
    symbol: string;
    sector: string;
    status: string;
    logoUrl?: string | null;
  };
  orderSide: string;
  orderSideBadge: string;
  orderType: string;
  orderTypeDisplay: string;
  quantity: number;
  pricePerShare: number;
  orderValue: number;
  validity: string;
  stopLoss: string;
  triggerType: string;
  orderSource: string;
  currentStatus: {
    code: string;
    title: string;
    description: string;
    estimatedCompletion: string;
  };
  progressSteps: Array<{
    stepNumber: number;
    title: string;
    timestamp: string;
    status: string;
    icon: string;
  }>;
  recentActivity: Array<{
    title: string;
    description: string;
    timestamp: string;
    state: string;
  }>;
  counterpartyDetails: {
    memberName: string;
    memberId: string;
    memberType: string;
    portfolioHoldings: string;
    previousTrades: string;
  };
  escrowDetails: {
    escrowReferenceNo: string;
    amountBlocked: number;
    amountBlockedFormatted: string;
    blockedOn: string;
    bankOrPartner: string;
    statusBadge: string;
  };
  marketInformation: {
    currentMarketPrice: number;
    priceChangeFormatted: string;
    dayHigh: number;
    dayLow: number;
    fiftyTwoWeekHigh: number;
    fiftyTwoWeekLow: number;
  };
  documents: Array<{
    documentName: string;
    downloadUrl: string;
  }>;
}

export const LOT_SIZE = 500;

export function normalizeOrderType(uiOrderType: string, stopLossEnabled = false): string {
  const clean = (uiOrderType || '').toUpperCase();
  if (clean.includes('MARKET')) return 'MARKET';
  if (stopLossEnabled || clean.includes('STOP')) return 'STOP_LOSS';
  return 'LIMIT';
}

export function normalizeValidity(uiValidity: string, customDate?: string): string {
  const clean = (uiValidity || '').toUpperCase();
  if (clean.includes('IOC')) return 'IOC';
  if (clean.includes('CUSTOM') && customDate) return `CUSTOM:${customDate}`;
  return 'DAY_ORDER';
}

export function formatExactInr(val?: number | null): string {
  if (val === undefined || val === null || Number.isNaN(val)) return '₹ 0.00';
  return `₹ ${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatWholeInr(val?: number | null): string {
  if (val === undefined || val === null || Number.isNaN(val)) return '₹ 0';
  return `₹ ${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export async function fetchPriceHistoryCandles(companyId: number, period: string): Promise<OhlcCandlePoint[]> {
  const intervalType = mapPeriodToIntervalType(period);
  const res = await marketFetch(`/market/companies/${companyId}/price-history?intervalType=${intervalType}`);
  if (!res.ok) return [];
  const raw = unwrapApiData<OhlcCandlePoint[]>(await res.json().catch(() => null), []);
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const sorted = [...raw].sort(
    (a, b) => new Date(a.priceTime).getTime() - new Date(b.priceTime).getTime()
  );
  if ((period || '').toUpperCase() === '1D') {
    const latestTs = new Date(sorted[sorted.length - 1].priceTime).getTime();
    const recent = sorted.filter((pt) => new Date(pt.priceTime).getTime() >= latestTs - 36 * 60 * 60 * 1000);
    return recent.length > 0 ? recent : sorted;
  }
  return sorted;
}

export async function downloadAuthenticatedTradeFile(urlPath: string, suggestedName: string): Promise<void> {
  const normalized = urlPath.replace(/^\/api\/v1/, '');
  const res = await marketFetch(normalized);
  if (!res.ok) {
    throw new Error('Failed to download document from server.');
  }
  const blob = await res.blob();
  const blobUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export async function fetchOrderStatusDetail(params?: {
  orderId?: number | null;
  orderNo?: string | null;
}): Promise<OrderStatusDetail | null> {
  let endpoint = '';
  if (params?.orderNo) {
    endpoint = `/trade/orders/status-by-no/${encodeURIComponent(params.orderNo)}`;
  } else if (params?.orderId) {
    endpoint = `/trade/orders/${params.orderId}`;
  } else {
    const listRes = await marketFetch('/trade/orders');
    if (listRes.ok) {
      const list = unwrapApiData<Array<{ orderId: number; orderNo: string }>>(
        await listRes.json().catch(() => null),
        []
      );
      if (Array.isArray(list) && list.length > 0) {
        endpoint = `/trade/orders/${list[0].orderId}`;
      }
    }
    if (!endpoint) {
      const myRes = await marketFetch('/trade/orders/my-orders?page=1&size=1');
      if (myRes.ok) {
        const myData = unwrapApiData<MyOrdersResponse | null>(
          await myRes.json().catch(() => null),
          null
        );
        const firstNo = myData?.orders?.[0]?.orderNo;
        if (firstNo) {
          endpoint = `/trade/orders/status-by-no/${encodeURIComponent(firstNo)}`;
        }
      }
    }
  }

  if (!endpoint) return null;
  const res = await marketFetch(endpoint);
  if (!res.ok) return null;
  const json = await res.json().catch(() => null);
  return unwrapApiData<OrderStatusDetail | null>(json, null);
}

export async function modifyTradeOrder(
  orderId: number,
  detail: OrderStatusDetail,
  quantity: number,
  pricePerShare: number
): Promise<OrderStatusDetail> {
  const payload = {
    symbol: detail.company?.symbol || 'ATG-H',
    companyId: detail.company?.companyId,
    orderSide: detail.orderSide || 'BUY',
    orderType: detail.orderType || 'LIMIT',
    quantity,
    pricePerShare,
    validity: normalizeValidity(detail.validity),
    acceptTerms: true,
    orderSource: 'WEB',
  };
  const res = await marketFetch(`/trade/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || 'Unable to modify order.');
  }
  const updated = unwrapApiData<OrderStatusDetail | null>(json, null);
  if (!updated) throw new Error('Modified order details could not be loaded.');
  return updated;
}

export async function cancelTradeOrder(orderId: number): Promise<void> {
  const res = await marketFetch(`/trade/orders/${orderId}/cancel`, {
    method: 'POST',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || 'Unable to cancel order.');
  }
}
