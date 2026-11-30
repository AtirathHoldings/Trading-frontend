import {
  formatIndianNumber,
  formatInrCurrency,
  marketFetch,
  resolveApiAssetUrl,
  unwrapApiData,
} from '../InternalMarket/marketApi';
import { downloadAuthenticatedTradeFile } from '../Trade/tradeApi';

export {
  downloadAuthenticatedTradeFile,
  formatIndianNumber,
  formatInrCurrency,
  resolveApiAssetUrl,
};

const ACTIVE_NEGOTIATION_KEY = 'activeNegotiationNo';
export const DEFAULT_NEGOTIATION_NO = '';

export function rememberNegotiationNo(negotiationNo?: string | null): string {
  const cleaned = negotiationNo?.trim() || '';
  if (cleaned) {
    try {
      sessionStorage.setItem(ACTIVE_NEGOTIATION_KEY, cleaned);
    } catch {
      // ignore storage errors
    }
  }
  return cleaned;
}

export function resolveNegotiationNo(
  state?: { negotiationNo?: string; negotiationId?: string } | null,
  searchParams?: URLSearchParams
): string {
  const fromQuery = searchParams?.get('negotiationNo')?.trim() || searchParams?.get('id')?.trim();
  if (fromQuery) {
    return rememberNegotiationNo(fromQuery);
  }
  const fromState = state?.negotiationNo?.trim() || state?.negotiationId?.trim();
  if (fromState) {
    return rememberNegotiationNo(fromState);
  }
  try {
    const stored = sessionStorage.getItem(ACTIVE_NEGOTIATION_KEY)?.trim();
    if (stored) return stored;
  } catch {
    // ignore storage errors
  }
  return '';
}

export interface NegotiationSummaryDto {
  allNegotiations: number;
  active: number;
  awaitingResponse: number;
  accepted: number;
  rejected: number;
  expired: number;
}

export interface NegotiationInsightDto {
  title: string;
  subtitle: string;
  months: string[];
  series: Array<{
    name: string;
    data: number[];
  }>;
}

export interface NegotiationStatusBreakdownDto {
  total: number;
  items: Array<{
    status: string;
    count: number;
    percentage: number;
    color: string;
  }>;
}

export interface NegotiationListItemDto {
  negotiationNo: string;
  companyName: string;
  companySymbol: string;
  companyLogoUrl?: string | null;
  type: string;
  counterpartyName: string;
  counterpartyMemberId: string;
  shares: number;
  currentPrice: number;
  proposedPrice: number;
  status: string;
  lastUpdated: string;
}

export interface NegotiationDashboardDto {
  summary: NegotiationSummaryDto;
  insights: NegotiationInsightDto;
  statusBreakdown: NegotiationStatusBreakdownDto;
  quickActions: Array<{
    id: string;
    title: string;
    description: string;
    actionType: string;
  }>;
  negotiations: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    content: NegotiationListItemDto[];
  };
}

export interface NegotiationPartyDto {
  isCurrentUser: boolean;
  companyName: string;
  companySymbol: string;
  verified: boolean;
  memberId: string;
  memberName: string;
  email: string;
  phone: string;
  currentHoldings: number;
  quantity: number;
  partyRole: string;
}

export interface NegotiationCompanyShareDetailsDto {
  companyName: string;
  symbol: string;
  companyType: string;
  sector: string;
  isin: string;
  faceValue: number;
  lastTradedPrice: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
}

export interface NegotiationTermRowDto {
  parameter: string;
  buyerOffer: string;
  sellerOffer: string;
  currentProposal: string;
  difference: string;
  highlighted: boolean;
}

export interface NegotiationTimelineEventDto {
  stepNumber: number;
  title: string;
  description: string;
  timestamp: string;
  senderCode: string;
  senderName: string;
  status: string;
  price?: string | null;
  shares?: string | null;
}

export interface NegotiationAvailableActionsDto {
  canAccept: boolean;
  canCounter: boolean;
  canReject: boolean;
  canRequestCall: boolean;
}

export interface NegotiationDetailDto {
  negotiationNo: string;
  status: string;
  initiatedOn: string;
  expiresAt: string;
  expiresIn: string;
  buyer: NegotiationPartyDto;
  seller: NegotiationPartyDto;
  companyShareDetails: NegotiationCompanyShareDetailsDto;
  negotiationTerms: NegotiationTermRowDto[];
  timeline: NegotiationTimelineEventDto[];
  availableActions: NegotiationAvailableActionsDto;
}

export interface NegotiationHistoryItemDto {
  id: number;
  senderCode: string;
  senderName: string;
  senderMemberId: string;
  title: string;
  message: string;
  price?: number | null;
  shares?: number | null;
  timestamp: string;
  isCurrentUser: boolean;
  badge?: string | null;
}

export interface NegotiationHistoryDto {
  negotiationNo: string;
  status: string;
  initiatedOn: string;
  lastActivity: string;
  expiresIn: string;
  dealType: string;
  quantity: number;
  buyer: NegotiationPartyDto;
  seller: NegotiationPartyDto;
  currentOffer: string;
  sellerLastOffer: string;
  timeline: NegotiationHistoryItemDto[];
  latestTermsComparison: {
    yourOfferPrice: number;
    sellerOfferPrice: number;
    yourQuantity: number;
    sellerQuantity: number;
    yourOrderValue: number;
    sellerOrderValue: number;
    priceDifference: string;
    percentageDifference: string;
  };
  actions: NegotiationAvailableActionsDto;
}

export interface TradeAgreementDto {
  agreementNo: string;
  negotiationNo: string;
  status: string;
  initiatedOn: string;
  finalAgreedTerms: {
    sharePrice: number;
    quantity: number;
    totalTradeValue: number;
    paymentMode: string;
    settlementTimeline: string;
    orderType: string;
    otherTerms: string;
    agreementDate: string;
    validTill: string;
  };
  document: {
    documentName: string;
    fileSize: string;
    generatedAt: string;
    downloadUrl: string;
    notice: string;
  };
  confirmations: Array<{
    key: string;
    text: string;
    confirmed: boolean;
  }>;
  nextSteps: Array<{
    stepNumber: number;
    title: string;
    statusText: string;
    completed: boolean;
  }>;
  parties: {
    buyer: NegotiationPartyDto;
    seller: NegotiationPartyDto;
  };
}

export interface NegotiationNotificationItemDto {
  id: number;
  type: string;
  icon: string;
  unread: boolean;
  title: string;
  timeAgo: string;
  timestamp: string;
  message: string;
  negotiationNo: string;
  companyName: string;
  companySymbol: string;
  counterpartyName: string;
  counterpartyMemberId: string;
  status: string;
  negotiationSummary?: {
    negotiationId: string;
    companyName: string;
    companySymbol: string;
    counterparty: string;
    yourLastOffer: string;
    counterpartyOffer: string;
    difference: string;
    status: string;
    viewDetailsUrl: string;
    canAccept: boolean;
    canCounter: boolean;
  } | null;
  additionalInformation?: string[];
}

export interface NegotiationNotificationsPageDto {
  summary: {
    allNotifications: number;
    newOffers: number;
    counterOffers: number;
    agreements: number;
    actionRequired: number;
    systemAlerts: number;
  };
  unreadCount: number;
  tabCounts: Record<string, number>;
  notifications: NegotiationNotificationItemDto[];
  selectedNotification: NegotiationNotificationItemDto | null;
}

async function parseJsonOrThrow<T>(res: Response, fallbackMsg: string): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || fallbackMsg);
  }
  return unwrapApiData<T>(json, json as T);
}

export async function fetchNegotiationDashboard(params: {
  tab?: string;
  search?: string;
  page?: number;
  size?: number;
}): Promise<NegotiationDashboardDto> {
  const sp = new URLSearchParams();
  if (params.tab) sp.set('tab', params.tab);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  sp.set('page', String(params.page ?? 1));
  sp.set('size', String(params.size ?? 6));
  const res = await marketFetch(`/negotiations/dashboard?${sp.toString()}`);
  return parseJsonOrThrow<NegotiationDashboardDto>(res, 'Failed to load negotiation dashboard.');
}

export async function initiateNegotiation(payload: {
  companySymbol: string;
  type: string;
  counterpartyMemberId?: string;
  shares: number;
  proposedPrice: number;
  settlementTimeline?: string;
  paymentMode?: string;
  message?: string;
}): Promise<NegotiationListItemDto> {
  const res = await marketFetch('/negotiations/initiate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<NegotiationListItemDto>(res, 'Failed to initiate negotiation.');
}

export async function fetchNegotiationDetail(
  negotiationNo: string
): Promise<NegotiationDetailDto> {
  if (!negotiationNo?.trim()) {
    throw new Error('Negotiation number is required.');
  }
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}`);
  return parseJsonOrThrow<NegotiationDetailDto>(res, 'Failed to load negotiation details.');
}

export async function submitCounterOffer(
  negotiationNo: string,
  payload: {
    pricePerShare: number;
    quantity: number;
    settlementTimeline: string;
    paymentMode: string;
    otherTerms?: string;
  }
): Promise<NegotiationDetailDto> {
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/counter-offer`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<NegotiationDetailDto>(res, 'Failed to submit counter offer.');
}

export async function acceptNegotiationOffer(
  negotiationNo: string
): Promise<NegotiationDetailDto> {
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/accept`, {
    method: 'POST',
  });
  return parseJsonOrThrow<NegotiationDetailDto>(res, 'Failed to accept offer.');
}

export async function rejectNegotiationOffer(
  negotiationNo: string,
  reason?: string
): Promise<NegotiationDetailDto> {
  const sp = new URLSearchParams();
  if (reason?.trim()) sp.set('reason', reason.trim());
  const qs = sp.toString();
  const res = await marketFetch(
    `/negotiations/${encodeURIComponent(negotiationNo)}/reject${qs ? `?${qs}` : ''}`,
    { method: 'POST' }
  );
  return parseJsonOrThrow<NegotiationDetailDto>(res, 'Failed to reject negotiation.');
}

export async function requestNegotiationCall(
  negotiationNo: string
): Promise<NegotiationDetailDto> {
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/request-call`, {
    method: 'POST',
  });
  return parseJsonOrThrow<NegotiationDetailDto>(res, 'Failed to send call request.');
}

export async function fetchNegotiationHistory(
  negotiationNo: string
): Promise<NegotiationHistoryDto> {
  if (!negotiationNo?.trim()) {
    throw new Error('Negotiation number is required.');
  }
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/history`);
  return parseJsonOrThrow<NegotiationHistoryDto>(res, 'Failed to load negotiation history.');
}

export async function postNegotiationMessage(
  negotiationNo: string,
  messageText: string
): Promise<NegotiationHistoryDto> {
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ messageText }),
  });
  return parseJsonOrThrow<NegotiationHistoryDto>(res, 'Failed to send message.');
}

export async function fetchTradeAgreement(
  negotiationNo: string
): Promise<TradeAgreementDto> {
  if (!negotiationNo?.trim()) {
    throw new Error('Negotiation number is required.');
  }
  const res = await marketFetch(`/negotiations/${encodeURIComponent(negotiationNo)}/trade-agreement`);
  return parseJsonOrThrow<TradeAgreementDto>(res, 'Failed to load trade agreement.');
}

export async function confirmTradeAgreement(
  negotiationNo: string,
  payload: {
    readAndUnderstood: boolean;
    informationAccurate: boolean;
    agreeToEscrowAndSettlement: boolean;
  }
): Promise<TradeAgreementDto> {
  const res = await marketFetch(
    `/negotiations/${encodeURIComponent(negotiationNo)}/trade-agreement/confirm`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return parseJsonOrThrow<TradeAgreementDto>(res, 'Failed to confirm trade agreement.');
}

export async function fetchNegotiationNotifications(params: {
  category?: string;
  search?: string;
  selectedId?: number;
}): Promise<NegotiationNotificationsPageDto> {
  const sp = new URLSearchParams();
  if (params.category) sp.set('category', params.category);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.selectedId !== undefined) sp.set('selectedId', String(params.selectedId));
  const res = await marketFetch(`/negotiations/notifications?${sp.toString()}`);
  return parseJsonOrThrow<NegotiationNotificationsPageDto>(
    res,
    'Failed to load negotiation notifications.'
  );
}

export async function markNegotiationNotificationRead(
  id: number
): Promise<NegotiationNotificationItemDto> {
  const res = await marketFetch(`/negotiations/notifications/${id}/mark-read`, {
    method: 'POST',
  });
  return parseJsonOrThrow<NegotiationNotificationItemDto>(res, 'Failed to mark as read.');
}

export async function markNegotiationNotificationUnread(
  id: number
): Promise<NegotiationNotificationItemDto> {
  const res = await marketFetch(`/negotiations/notifications/${id}/mark-unread`, {
    method: 'POST',
  });
  return parseJsonOrThrow<NegotiationNotificationItemDto>(res, 'Failed to mark as unread.');
}

export async function markAllNegotiationNotificationsRead(): Promise<void> {
  const res = await marketFetch('/negotiations/notifications/mark-all-read', {
    method: 'POST',
  });
  await parseJsonOrThrow(res, 'Failed to mark all notifications as read.');
}

export interface NegotiationCompanyOption {
  symbol: string;
  companyName: string;
}

export async function fetchNegotiationCompanies(): Promise<NegotiationCompanyOption[]> {
  const res = await marketFetch('/market/companies');
  if (!res.ok) return [];
  const raw = unwrapApiData<Array<{ symbol?: string; companyName?: string; name?: string }>>(
    await res.json().catch(() => null),
    []
  );
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c) => Boolean(c.symbol))
    .map((c) => ({
      symbol: c.symbol!,
      companyName: c.companyName || c.name || c.symbol!,
    }));
}

export function getInitials(name?: string | null): string {
  if (!name?.trim()) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
