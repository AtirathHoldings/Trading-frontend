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

const ACTIVE_ESCROW_KEY = 'activeEscrowId';
const ACTIVE_SETTLEMENT_KEY = 'activeSettlementId';

export function rememberEscrowId(escrowId?: string | null): string | undefined {
  const cleaned = escrowId?.trim();
  try {
    if (cleaned) {
      sessionStorage.setItem(ACTIVE_ESCROW_KEY, cleaned);
    } else {
      sessionStorage.removeItem(ACTIVE_ESCROW_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return cleaned || undefined;
}

export function resolveEscrowId(
  state?: { escrowId?: string; id?: string } | null,
  searchParams?: URLSearchParams
): string | undefined {
  const fromQuery = searchParams?.get('escrowId')?.trim() || searchParams?.get('id')?.trim();
  if (fromQuery) return rememberEscrowId(fromQuery);
  const fromState = state?.escrowId?.trim() || state?.id?.trim();
  if (fromState) return rememberEscrowId(fromState);
  try {
    const stored = sessionStorage.getItem(ACTIVE_ESCROW_KEY)?.trim();
    if (stored) return stored;
  } catch {
    // ignore storage errors
  }
  return undefined;
}

export function rememberSettlementId(settlementId?: string | null): string | undefined {
  const cleaned = settlementId?.trim();
  try {
    if (cleaned) {
      sessionStorage.setItem(ACTIVE_SETTLEMENT_KEY, cleaned);
    } else {
      sessionStorage.removeItem(ACTIVE_SETTLEMENT_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return cleaned || undefined;
}

export function resolveSettlementId(
  state?: { settlementId?: string } | null,
  searchParams?: URLSearchParams
): string | undefined {
  const fromQuery = searchParams?.get('settlementId')?.trim();
  if (fromQuery) return rememberSettlementId(fromQuery);
  const fromState = state?.settlementId?.trim();
  if (fromState) return rememberSettlementId(fromState);
  try {
    const stored = sessionStorage.getItem(ACTIVE_SETTLEMENT_KEY)?.trim();
    if (stored) return stored;
  } catch {
    // ignore storage errors
  }
  return undefined;
}

export interface EscrowListItemDto {
  rowNo: number;
  escrowId: string;
  tradeId: string;
  companyName: string;
  buyerName: string;
  sellerName: string;
  quantity: number;
  pricePerShare: number;
  tradeValue: number;
  currentStatus: string;
  createdOn: string;
  expectedSettlement: string;
}

export interface EscrowDashboardDto {
  summary: {
    totalTransactions: number;
    totalTransactionsChange: string;
    pendingFunding: number;
    pendingFundingChange: string;
    fundsInEscrow: number;
    fundsInEscrowFormatted: string;
    fundsInEscrowChange: string;
    sharesLocked: number;
    sharesLockedFormatted: string;
    sharesLockedChange: string;
    completedSettlements: number;
    completedSettlementsChange: string;
    failedCancelled: number;
    failedCancelledChange: string;
  };
  statusBreakdown: {
    total: number;
    items: Array<{
      status: string;
      count: number;
      percentage: number;
      color: string;
    }>;
  };
  settlementTrend: {
    months: string[];
    completed: number[];
    pending: number[];
  };
  escrowValueTrend: {
    timeframe: string;
    currentValue: number;
    currentValueFormatted: string;
    growth: string;
    dataPoints: Array<{
      date: string;
      value: number;
      formattedValue: string;
    }>;
  };
  tabCounts: Record<string, number>;
  transactions: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    content: EscrowListItemDto[];
  };
}

export interface EscrowDetailDto {
  escrowId: string;
  status: string;
  statusDescription: string;
  createdOn: string;
  tradeId: string;
  negotiationId: string;
  agreementId: string;
  company: {
    companyName: string;
    symbol: string;
    logoUrl?: string | null;
  };
  buyer: {
    memberName: string;
    initials: string;
    isCurrentUser: boolean;
    verified: boolean;
    memberId: string;
    email: string;
    phone: string;
  };
  seller: {
    memberName: string;
    initials: string;
    isCurrentUser: boolean;
    verified: boolean;
    memberId: string;
    email: string;
    phone: string;
  };
  tradeAndEscrowInfo: {
    company: string;
    securityType: string;
    quantity: number;
    agreedPricePerShare: number;
    totalTradeValue: number;
    escrowAmount: string;
    paymentMode: string;
    expectedSettlement: string;
    escrowCreatedOn: string;
    validTill: string;
    remarks: string;
  };
  escrowAccountDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    accountType: string;
    branch: string;
    referenceNo: string;
    amountToTransfer: number;
    instructions: string;
  };
  escrowProgress: Array<{
    stepNumber: number;
    title: string;
    subtext: string;
    status: string;
    completed: boolean;
    active: boolean;
  }>;
  documents: Array<{
    title: string;
    fileSize: string;
    date: string;
    format: string;
    downloadUrl: string;
  }>;
  recentActivity: Array<{
    title: string;
    timestamp: string;
    description: string;
    dotColor: string;
  }>;
  actions: {
    canTransferFunds: boolean;
    canViewAgreement: boolean;
    canContactSupport: boolean;
  };
}

export interface EscrowPipelineDto {
  escrowId: string;
  currentStage: string;
  topStepper: Array<{
    stepNumber: number;
    title: string;
    subtext: string;
    status: string;
  }>;
  summary: {
    escrowId: string;
    statusBadge: string;
    statusBadgeColor: string;
    tradeId: string;
    negotiationId: string;
    companyName: string;
    companySymbol: string;
    buyerName: string;
    buyerMemberId: string;
    sellerName: string;
    sellerMemberId: string;
    quantity: number;
    pricePerShare: number;
    totalEscrowAmount: number;
    totalEscrowAmountFormatted: string;
  };
  fundEscrow: {
    selectedMethod: string;
    amount: number;
    paymentMethods: Array<{
      id: string;
      title: string;
      description: string;
      extraNote: string;
      recommended: boolean;
    }>;
    whyEscrowPoints: string[];
    importantInformation: string[];
  };
  paymentVerification: {
    paymentId: string;
    paymentMethod: string;
    amount: number;
    initiatedOn: string;
    gatewayReference: string;
    status: string;
    microProgress: Array<{ title: string; timestamp: string; status: string }>;
    notes: string[];
  };
  shareLock: {
    paymentId: string;
    paymentConfirmedAmount: number;
    sellerShareholding: {
      dematAccount: string;
      availableShares: number;
      sharesToLock: number;
      postLockBalance: number;
      lockType: string;
      expectedLockTime: string;
    };
    microProgress: Array<{ title: string; timestamp: string; status: string }>;
    whatHappensNext: string[];
  };
  shareTransfer: {
    lockReference: string;
    lockedShares: number;
    companyName: string;
    fromSeller: {
      memberName: string;
      memberId: string;
      dematNumber: string;
      depository: string;
    };
    toBuyer: {
      memberName: string;
      memberId: string;
      dematNumber: string;
      depository: string;
    };
    transferDetails: {
      transferId: string;
      initiatedOn: string;
      fromDemat: string;
      toDemat: string;
      quantity: number;
      transferType: string;
      status: string;
    };
    microProgress: Array<{ title: string; timestamp: string; status: string }>;
    whatHappensNext: string[];
  };
  settlementInProgress: {
    estimatedSettlementTime: string;
    overallProgress: Array<{ title: string; timestamp: string; status: string }>;
    processingChecklist: Array<{ title: string; timestamp: string; status: string }>;
    pleaseNote: string[];
    settlementDetails: {
      settlementId: string;
      expectedPayoutAmount: number;
      payoutBankAccount: string;
      initiatedOn: string;
      status: string;
      estimatedCompletion: string;
    };
  };
  settlementCompleted: {
    settlementId: string;
    settlementDateTime: string;
    payoutAmount: number;
    payoutBankAccount: string;
    status: string;
    referenceNo: string;
    sharesTraded: number;
    totalTradeValue: number;
    completedOn: string;
    whatsNext: string[];
  };
}

export interface EscrowStatusItemDto {
  escrowId: string;
  tradeId: string;
  companyName: string;
  type: string;
  quantity: number;
  amount: number;
  status: string;
  updatedOn: string;
  detail?: {
    escrowId: string;
    tradeId: string;
    companyName: string;
    type: string;
    quantity: number;
    pricePerShare: number;
    totalAmount: number;
    createdOn: string;
    lastUpdated: string;
    status: string;
    progress: Array<{ title: string; timestamp: string; completed: boolean }>;
  };
}

export interface EscrowStatusPageDto {
  summary: {
    totalEscrows: number;
    completed: number;
    completedPct: number;
    inProgress: number;
    inProgressPct: number;
    pending: number;
    pendingPct: number;
    failed: number;
    failedPct: number;
    cancelled: number;
    cancelledPct: number;
  };
  tabCounts: Record<string, number>;
  escrows: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    content: EscrowStatusItemDto[];
  };
  selectedEscrow: EscrowStatusItemDto['detail'] | null;
}

export interface EscrowStatusDetailDto {
  escrowId: string;
  tradeId: string;
  companyName: string;
  companySymbol: string;
  type: string;
  quantity: number;
  pricePerShare: number;
  totalAmount: number;
  buyerName: string;
  buyerMemberId: string;
  sellerName: string;
  sellerMemberId: string;
  status: string;
  statusMessage: string;
  createdOn: string;
  completedOn: string;
  lastUpdated: string;
  horizontalSteps: Array<{ stepNumber: number; title: string; status: string; timestamp: string }>;
  escrowSummary: {
    escrowId: string;
    tradeId: string;
    companyName: string;
    type: string;
    quantity: number;
    pricePerShare: number;
    totalEscrowAmount: number;
    buyer: string;
    seller: string;
    status: string;
    createdOn: string;
    completedOn: string;
  };
  progressSteps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    timestamp: string;
    completed: boolean;
    viewActionUrl: string;
  }>;
  quickActions: Array<{ id: string; title: string; actionType: string }>;
  transactionHistory: {
    events: Array<{ event: string; timestamp: string; actor: string; status: string }>;
  };
  paymentDetails: {
    paymentId: string;
    paymentMethod: string;
    amount: number;
    gatewayRef: string;
    status: string;
    paidAt: string;
  };
  shareDetails: {
    lockId: string;
    transferId: string;
    isin: string;
    shares: number;
    fromDemat: string;
    toDemat: string;
  };
  settlementDetails: {
    settlementId: string;
    payoutAmount: number;
    payoutBank: string;
    referenceNo: string;
    completedAt: string;
  };
  documents: Array<{ name: string; size: string; date: string; downloadUrl: string }>;
}

export interface ShareLockItemDto {
  lockId: string;
  tradeId: string;
  companyName: string;
  isin: string;
  quantity: number;
  lockDate: string;
  unlockDate: string;
  status: string;
  detail?: {
    lockId: string;
    tradeId: string;
    companyName: string;
    isin: string;
    quantity: number;
    lockDateTime: string;
    unlockCondition: string;
    status: string;
    lockProgress: Array<{ title: string; status: string; timestamp: string }>;
    recentActivity: Array<{ timestamp: string; description: string; dotColor: string }>;
    documents: string[];
  };
}

export interface ShareLockStatusPageDto {
  summary: {
    totalRequests: number;
    activeLocks: number;
    activeLocksPct: number;
    released: number;
    releasedPct: number;
    expiringSoon: number;
    expiringSoonPct: number;
    failed: number;
    failedPct: number;
  };
  tabCounts: Record<string, number>;
  locks: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    content: ShareLockItemDto[];
  };
  selectedLock: ShareLockItemDto['detail'] | null;
}

export interface ShareTransferItemDto {
  transferId: string;
  tradeId: string;
  companyName: string;
  fromSeller: string;
  toBuyer: string;
  quantity: number;
  transferDate: string;
  status: string;
  detail?: {
    transferId: string;
    tradeId: string;
    companyName: string;
    fromSeller: string;
    toBuyer: string;
    isin: string;
    quantity: number;
    transferDateTime: string;
    settlementRef: string;
    status: string;
    transferProgress: Array<{ title: string; description: string; timestamp: string; completed: boolean }>;
    documents: string[];
  };
}

export interface ShareTransferStatusPageDto {
  summary: {
    totalTransfers: number;
    completed: number;
    completedPct: number;
    inProgress: number;
    inProgressPct: number;
    pending: number;
    pendingPct: number;
    failed: number;
    failedPct: number;
  };
  tabCounts: Record<string, number>;
  transfers: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    content: ShareTransferItemDto[];
  };
  selectedTransfer: ShareTransferItemDto['detail'] | null;
}

export interface SettlementConfirmationDto {
  settlementId: string;
  escrowId: string;
  tradeId: string;
  progressSteps: Array<{ stepNumber: number; title: string; status: string; timestamp: string }>;
  settlementDetails: {
    settlementId: string;
    escrowId: string;
    tradeId: string;
    companyName: string;
    companySymbol: string;
    fromSeller: string;
    toBuyer: string;
    isin: string;
    quantity: number;
    pricePerShare: number;
    totalAmount: number;
    transferDate: string;
    settlementDate: string;
    settlementStatus: string;
    settlementReferenceNo: string;
    clearingCorporation: string;
    paymentReferenceNo: string;
    createdOn: string;
    lastUpdated: string;
  };
  successDetails: {
    headline: string;
    subheadline: string;
    tagline: string;
    buyerDelivery: {
      label: string;
      memberName: string;
      memberId: string;
      sharesCount: number;
      sharesFormatted: string;
      statusMessage: string;
      timestamp: string;
    };
    sellerPayment: {
      label: string;
      memberName: string;
      memberId: string;
      amount: number;
      amountFormatted: string;
      statusMessage: string;
      timestamp: string;
    };
  };
  documents: Array<{
    id: string;
    title: string;
    fileFormat: string;
    fileSize: string;
    downloadUrl: string;
  }>;
}

async function parseEscrowJson<T>(res: Response, fallbackMsg: string): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || fallbackMsg);
  }
  return unwrapApiData<T>(json, json as T);
}

export async function fetchEscrowDashboard(params: {
  tab?: string;
  search?: string;
  page?: number;
  size?: number;
}): Promise<EscrowDashboardDto> {
  const sp = new URLSearchParams();
  if (params.tab) sp.set('tab', params.tab);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.size !== undefined) sp.set('size', String(params.size));
  const qs = sp.toString();
  const res = await marketFetch(`/escrow/dashboard${qs ? `?${qs}` : ''}`);
  return parseEscrowJson<EscrowDashboardDto>(res, 'Failed to load escrow dashboard.');
}

export async function createEscrowTransaction(payload: {
  tradeId: string;
  negotiationId?: string;
  agreementId?: string;
  companySymbol: string;
  companyName: string;
  buyerMemberId: string;
  sellerMemberId: string;
  quantity: number;
  pricePerShare: number;
  paymentMode?: string;
  expectedSettlement?: string;
}): Promise<EscrowListItemDto> {
  const res = await marketFetch('/escrow/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseEscrowJson<EscrowListItemDto>(res, 'Failed to create escrow transaction.');
}

export async function fetchEscrowDetail(escrowId: string): Promise<EscrowDetailDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}`);
  return parseEscrowJson<EscrowDetailDto>(res, 'Failed to load escrow details.');
}

export async function transferFundsToEscrow(
  escrowId: string,
  payload: {
    amount: number;
    paymentMode: string;
    transactionReference?: string;
    utrNumber?: string;
    remarks?: string;
  }
): Promise<EscrowDetailDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}/transfer-funds`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseEscrowJson<EscrowDetailDto>(res, 'Failed to transfer funds to escrow.');
}

export async function fetchEscrowPipeline(
  escrowId: string,
  stage?: string
): Promise<EscrowPipelineDto> {
  const sp = new URLSearchParams();
  if (stage) sp.set('stage', stage);
  const qs = sp.toString();
  const res = await marketFetch(
    `/escrow/${encodeURIComponent(escrowId)}/pipeline${qs ? `?${qs}` : ''}`
  );
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to load escrow pipeline.');
}

export async function proceedEscrowPayment(
  escrowId: string,
  payload: {
    paymentMethod: string;
    upiApp?: string;
    bankName?: string;
    cardNumberLast4?: string;
  }
): Promise<EscrowPipelineDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}/proceed-payment`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to proceed with escrow payment.');
}

export async function verifyEscrowPayment(escrowId: string): Promise<EscrowPipelineDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}/verify-payment`, {
    method: 'POST',
  });
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to verify payment.');
}

export async function lockEscrowShares(escrowId: string): Promise<EscrowPipelineDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}/lock-shares`, {
    method: 'POST',
  });
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to lock shares.');
}

export async function transferEscrowShares(escrowId: string): Promise<EscrowPipelineDto> {
  const res = await marketFetch(`/escrow/${encodeURIComponent(escrowId)}/transfer-shares`, {
    method: 'POST',
  });
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to transfer shares.');
}

export async function setEscrowPipelineStage(
  escrowId: string,
  stage: string
): Promise<EscrowPipelineDto> {
  const res = await marketFetch(
    `/escrow/${encodeURIComponent(escrowId)}/set-stage?stage=${encodeURIComponent(stage)}`,
    { method: 'POST' }
  );
  return parseEscrowJson<EscrowPipelineDto>(res, 'Failed to update pipeline stage.');
}

export async function fetchEscrowStatusPage(params: {
  tab?: string;
  status?: string;
  search?: string;
  page?: number;
  size?: number;
  selectedId?: string;
}): Promise<EscrowStatusPageDto> {
  const sp = new URLSearchParams();
  if (params.tab) sp.set('tab', params.tab);
  if (params.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.size !== undefined) sp.set('size', String(params.size));
  if (params.selectedId) sp.set('selectedId', params.selectedId);
  const qs = sp.toString();
  const res = await marketFetch(`/escrow/status${qs ? `?${qs}` : ''}`);
  return parseEscrowJson<EscrowStatusPageDto>(res, 'Failed to load escrow status.');
}

export async function fetchEscrowStatusDetail(
  escrowId: string,
  tab?: string
): Promise<EscrowStatusDetailDto> {
  const sp = new URLSearchParams();
  if (tab) sp.set('tab', tab);
  const qs = sp.toString();
  const res = await marketFetch(
    `/escrow/status/${encodeURIComponent(escrowId)}${qs ? `?${qs}` : ''}`
  );
  return parseEscrowJson<EscrowStatusDetailDto>(res, 'Failed to load escrow status detail.');
}

export async function fetchShareLockStatusPage(params: {
  tab?: string;
  status?: string;
  search?: string;
  page?: number;
  size?: number;
  selectedId?: string;
}): Promise<ShareLockStatusPageDto> {
  const sp = new URLSearchParams();
  if (params.tab) sp.set('tab', params.tab);
  if (params.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.size !== undefined) sp.set('size', String(params.size));
  if (params.selectedId) sp.set('selectedId', params.selectedId);
  const qs = sp.toString();
  const res = await marketFetch(`/escrow/share-locks${qs ? `?${qs}` : ''}`);
  return parseEscrowJson<ShareLockStatusPageDto>(res, 'Failed to load share lock status.');
}

export async function fetchShareTransferStatusPage(params: {
  tab?: string;
  status?: string;
  search?: string;
  page?: number;
  size?: number;
  selectedId?: string;
}): Promise<ShareTransferStatusPageDto> {
  const sp = new URLSearchParams();
  if (params.tab) sp.set('tab', params.tab);
  if (params.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.size !== undefined) sp.set('size', String(params.size));
  if (params.selectedId) sp.set('selectedId', params.selectedId);
  const qs = sp.toString();
  const res = await marketFetch(`/escrow/share-transfers${qs ? `?${qs}` : ''}`);
  return parseEscrowJson<ShareTransferStatusPageDto>(res, 'Failed to load share transfer status.');
}

export async function fetchSettlementConfirmation(params?: {
  settlementId?: string;
  escrowId?: string;
}): Promise<SettlementConfirmationDto> {
  const sp = new URLSearchParams();
  if (params?.settlementId) sp.set('settlementId', params.settlementId);
  if (params?.escrowId) sp.set('escrowId', params.escrowId);
  const qs = sp.toString();
  const res = await marketFetch(`/escrow/settlement/confirmation${qs ? `?${qs}` : ''}`);
  return parseEscrowJson<SettlementConfirmationDto>(
    res,
    'Failed to load settlement confirmation.'
  );
}