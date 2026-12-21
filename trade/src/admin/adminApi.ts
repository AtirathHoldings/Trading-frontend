import { marketFetch, unwrapApiData } from '../user/InternalMarket/marketApi';

/**
 * Helper to call an Admin API endpoint and unwrap the response data safely.
 */
export async function fetchAdminData<T>(endpoint: string, fallback: T): Promise<T> {
  try {
    const res = await marketFetch(endpoint);
    if (!res.ok) {
      console.warn(`[adminApi] GET ${endpoint} returned status ${res.status}`);
      return fallback;
    }
    const json = await res.json();
    return unwrapApiData<T>(json, fallback);
  } catch (err) {
    console.warn(`[adminApi] Failed to fetch ${endpoint}:`, err);
    return fallback;
  }
}

export async function postAdminData<T>(endpoint: string, body: any, fallback: T): Promise<T> {
  try {
    const res = await marketFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.warn(`[adminApi] POST ${endpoint} returned status ${res.status}`);
      return fallback;
    }
    const json = await res.json();
    return unwrapApiData<T>(json, fallback);
  } catch (err) {
    console.warn(`[adminApi] Failed to post ${endpoint}:`, err);
    return fallback;
  }
}

export async function putAdminData<T>(endpoint: string, body?: any, fallback?: T): Promise<T | null> {
  try {
    const res = await marketFetch(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      console.warn(`[adminApi] PUT ${endpoint} returned status ${res.status}`);
      return fallback ?? null;
    }
    const json = await res.json();
    return unwrapApiData<T>(json, fallback as any);
  } catch (err) {
    console.warn(`[adminApi] Failed to put ${endpoint}:`, err);
    return fallback ?? null;
  }
}

// ============================================================================
// 1. PARENT COMPANY MODULE APIS
// ============================================================================
export const adminParentApi = {
  getDashboard: (company?: string, dateRange?: string) =>
    fetchAdminData(`/admin/parent/dashboard?company=${encodeURIComponent(company || 'All')}&dateRange=${encodeURIComponent(dateRange || 'Today')}`, null),

  getSubsidiaries: (query?: string, sector?: string) =>
    fetchAdminData(`/admin/parent/subsidiaries?query=${encodeURIComponent(query || '')}&sector=${encodeURIComponent(sector || '')}`, null),

  createSubsidiary: (payload: any) =>
    postAdminData('/admin/parent/subsidiaries', payload, null),

  getSubsidiaryDetail: (id: string | number) =>
    fetchAdminData(`/admin/parent/subsidiaries/${id}`, null),

  getShareCapital: (subsidiary?: string, shareClass?: string) =>
    fetchAdminData(`/admin/parent/share-capital?subsidiary=${encodeURIComponent(subsidiary || '')}&shareClass=${encodeURIComponent(shareClass || '')}`, null),

  getShareholders: (subsidiary?: string, category?: string, query?: string) =>
    fetchAdminData(`/admin/parent/shareholders?subsidiary=${encodeURIComponent(subsidiary || '')}&category=${encodeURIComponent(category || '')}&query=${encodeURIComponent(query || '')}`, null),

  createShareholder: (payload: any) =>
    postAdminData('/admin/parent/shareholders', payload, null),

  getHoldings: (subsidiary?: string, holdingType?: string) =>
    fetchAdminData(`/admin/parent/holdings?subsidiary=${encodeURIComponent(subsidiary || '')}&holdingType=${encodeURIComponent(holdingType || '')}`, null),

  getMarketActivity: (subsidiary?: string, tradeType?: string) =>
    fetchAdminData(`/admin/parent/market-activity?subsidiary=${encodeURIComponent(subsidiary || '')}&tradeType=${encodeURIComponent(tradeType || '')}`, null),

  getTradeMonitoring: (subsidiary?: string, severity?: string) =>
    fetchAdminData(`/admin/parent/trade-monitoring?subsidiary=${encodeURIComponent(subsidiary || '')}&severity=${encodeURIComponent(severity || '')}`, null),

  getEscrowSettlements: (company?: string, status?: string) =>
    fetchAdminData(`/admin/parent/escrow-settlement?company=${encodeURIComponent(company || '')}&status=${encodeURIComponent(status || '')}`, null),

  getApprovals: (category?: string, status?: string) =>
    fetchAdminData(`/admin/parent/approvals?category=${encodeURIComponent(category || '')}&status=${encodeURIComponent(status || '')}`, null),

  getInvestorRequests: (type?: string, status?: string) =>
    fetchAdminData(`/admin/parent/investor-requests?type=${encodeURIComponent(type || '')}&status=${encodeURIComponent(status || '')}`, null),

  createInvestorRequest: (payload: any) =>
    postAdminData('/admin/parent/investor-requests', payload, null),

  getReports: (reportType?: string, subsidiary?: string) =>
    fetchAdminData(`/admin/parent/reports?reportType=${encodeURIComponent(reportType || '')}&subsidiary=${encodeURIComponent(subsidiary || '')}`, null),
};

// ============================================================================
// 2. SUBSIDIARY ADMINISTRATION MODULE APIS
// ============================================================================
export const adminSubsidiaryApi = {
  getDashboard: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/dashboard?company=${encodeURIComponent(company || '')}`, null),

  getCompanyProfile: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/company-profile?company=${encodeURIComponent(company || '')}`, null),

  getShareClasses: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/share-classes?company=${encodeURIComponent(company || '')}`, null),

  getShareIssuance: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/share-issuance?company=${encodeURIComponent(company || '')}`, null),

  getShareholders: (company?: string, query?: string) =>
    fetchAdminData(`/admin/subsidiary/shareholders?company=${encodeURIComponent(company || '')}&query=${encodeURIComponent(query || '')}`, null),

  getCapTable: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/cap-table?company=${encodeURIComponent(company || '')}`, null),

  getShareTransferRules: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/share-transfer-rules?company=${encodeURIComponent(company || '')}`, null),

  getTradingRules: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/trading-rules?company=${encodeURIComponent(company || '')}`, null),

  getCompanyApprovers: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/company-approvers?company=${encodeURIComponent(company || '')}`, null),

  getCompanyDocuments: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/company-documents?company=${encodeURIComponent(company || '')}`, null),

  getCompanyTransactions: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/company-transactions?company=${encodeURIComponent(company || '')}`, null),

  getCompanyReports: (company?: string) =>
    fetchAdminData(`/admin/subsidiary/company-reports?company=${encodeURIComponent(company || '')}`, null),
};

// ============================================================================
// 3. COMPLIANCE MODULE APIS
// ============================================================================
export const adminComplianceApi = {
  getDashboard: (company?: string, dateRange?: string) =>
    fetchAdminData(`/admin/subsidiary/compliance/dashboard?company=${encodeURIComponent(company || '')}&dateRange=${encodeURIComponent(dateRange || '')}`, null),

  getKycReviewPage: (tab?: string, query?: string, entityType?: string, status?: string, riskLevel?: string) =>
    fetchAdminData(`/admin/subsidiary/compliance/kyc?tab=${encodeURIComponent(tab || '')}&query=${encodeURIComponent(query || '')}&entityType=${encodeURIComponent(entityType || '')}&status=${encodeURIComponent(status || '')}&riskLevel=${encodeURIComponent(riskLevel || '')}`, null),

  getKycDetail: (id: string) =>
    fetchAdminData(`/admin/subsidiary/compliance/kyc/${id}`, null),

  updateKycStatus: (id: string, status: string, notes?: string) =>
    putAdminData(`/admin/subsidiary/compliance/kyc/${id}/status`, { status, notes }, null),

  getAlerts: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/alerts?severity=${encodeURIComponent(args[2] || args[0] || '')}&status=${encodeURIComponent(args[3] || args[1] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),

  getTransactionMonitoring: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/transactions?riskScore=${encodeURIComponent(args[2] || '')}&status=${encodeURIComponent(args[3] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),

  getSuspiciousTransactions: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/suspicious-transactions?status=${encodeURIComponent(args[3] || '')}&type=${encodeURIComponent(args[2] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),

  getRestrictedUsers: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/restricted-users?category=${encodeURIComponent(args[2] || '')}&status=${encodeURIComponent(args[3] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),

  getRestrictedShares: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/restricted-shares?reason=${encodeURIComponent(args[2] || '')}&status=${encodeURIComponent(args[3] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),

  getCases: (...args: any[]) =>
    fetchAdminData(`/admin/subsidiary/compliance/cases?priority=${encodeURIComponent(args[2] || '')}&status=${encodeURIComponent(args[3] || '')}&query=${encodeURIComponent(args[1] || '')}&tab=${encodeURIComponent(args[0] || '')}`, null),
};

// ============================================================================
// 4. OPERATIONS MODULE APIS
// ============================================================================
export const adminOperationsApi = {
  getDashboard: (dateRange?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/dashboard?dateRange=${encodeURIComponent(dateRange || '')}`, null),

  getPendingTrades: (query?: string, status?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/trades?query=${encodeURIComponent(query || '')}&status=${encodeURIComponent(status || '')}`, null),

  approvePendingTrade: (id: string | number) =>
    putAdminData(`/admin/subsidiary/operations/trades/${id}/approve`, {}, null),

  rejectPendingTrade: (id: string | number, reason?: string) =>
    putAdminData(`/admin/subsidiary/operations/trades/${id}/reject`, { reason }, null),

  getPendingTransfers: (status?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/transfers?status=${encodeURIComponent(status || '')}`, null),

  getEscrowMonitoring: (status?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/escrow?status=${encodeURIComponent(status || '')}`, null),

  getSettlementMonitoring: (status?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/settlements?status=${encodeURIComponent(status || '')}`, null),

  getFailedTransactions: (type?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/failed-transactions?type=${encodeURIComponent(type || '')}`, null),

  getReconciliation: (status?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/reconciliation?status=${encodeURIComponent(status || '')}`, null),

  getDisputes: (status?: string, priority?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/disputes?status=${encodeURIComponent(status || '')}&priority=${encodeURIComponent(priority || '')}`, null),

  getSupportTickets: (status?: string, priority?: string) =>
    fetchAdminData(`/admin/subsidiary/operations/tickets?status=${encodeURIComponent(status || '')}&priority=${encodeURIComponent(priority || '')}`, null),
};

// ============================================================================
// 5. SYSTEM ADMINISTRATION MODULE APIS
// ============================================================================
export const adminSystemApi = {
  getUsers: (status?: string, role?: string, query?: string) =>
    fetchAdminData(`/admin/system/users?status=${encodeURIComponent(status || '')}&role=${encodeURIComponent(role || '')}&query=${encodeURIComponent(query || '')}`, null),

  getRoles: () =>
    fetchAdminData(`/admin/system/roles`, null),

  getPermissions: (module?: string) =>
    fetchAdminData(`/admin/system/permissions?module=${encodeURIComponent(module || '')}`, null),

  getAccessControl: () =>
    fetchAdminData(`/admin/system/access`, null),

  getApprovalWorkflows: (module?: string) =>
    fetchAdminData(`/admin/system/workflows?module=${encodeURIComponent(module || '')}`, null),

  getTradingRules: () =>
    fetchAdminData(`/admin/system/trading-rules`, null),

  getNotifications: () =>
    fetchAdminData(`/admin/system/notifications`, null),

  getSystemSettings: () =>
    fetchAdminData(`/admin/system/settings`, null),

  getAuditLogs: (module?: string, query?: string) =>
    fetchAdminData(`/admin/system/audit-logs?module=${encodeURIComponent(module || '')}&query=${encodeURIComponent(query || '')}`, null),
};
