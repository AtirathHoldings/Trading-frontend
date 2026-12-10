import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import MainLayout from './components/MainLayout';
import { AuthGuard, AdultTradingGuard, AdminGuard } from './user/Authentication/AuthGuard';
import './App.css';

import Splash from './user/Authentication/Splash';
import Login from './user/Authentication/Login';
import Verify from './user/Authentication/Verify';
import Register from './user/Authentication/Register';
import RegisterStep2 from './user/Authentication/RegisterStep2';
import RegisterStep3 from './user/Authentication/RegisterStep3';
import RegisterStep4 from './user/Authentication/RegisterStep4';
import ForgotPassword from './user/Authentication/ForgotPassword';
import ResetPassword from './user/Authentication/ResetPassword';

const InternalMarket = lazy(() => import('./user/InternalMarket/InternalMarket'));
const GroupCompanies = lazy(() => import('./user/InternalMarket/GroupCompanies'));
const CompanyDetails = lazy(() => import('./user/InternalMarket/CompanyDetails'));
const TopGainers = lazy(() => import('./user/InternalMarket/topgainers'));
const TopLosers = lazy(() => import('./user/InternalMarket/toplosers'));
const MemberDashboard = lazy(() => import('./user/MemberDashboard/MemberDashboard'));
const PortfolioDashboard = lazy(() => import('./user/portfolio/PortfolioDashboard'));
const PortfolioOverview = lazy(() => import('./user/MemberDashboard/Portfolio'));
const Holdings = lazy(() => import('./user/portfolio/Holdings'));
const Transactions = lazy(() => import('./user/MemberDashboard/Transactions'));

const EscrowDashboard = lazy(() => import('./user/EscrowSettlements/EscrowDashboard'));
const EscrowStatus = lazy(() => import('./user/EscrowSettlements/EscrowStatus'));
const EscrowStatusViewScreen = lazy(() => import('./user/EscrowSettlements/EscrowStatusViewScreen'));
const EscrowDetails = lazy(() => import('./user/EscrowSettlements/EscrowDetails'));
const SettlementInProgress = lazy(() => import('./user/EscrowSettlements/SettlementInProgress'));
const SettlementCompleted = lazy(() => import('./user/EscrowSettlements/SettlementCompleted'));
const FundsEscrows = lazy(() => import('./user/EscrowSettlements/FundsEscrows'));
const FundsEscrowsPayment = lazy(() => import('./user/EscrowSettlements/FundsEscrowsPayment'));
const FundsEscrowsShareLock = lazy(() => import('./user/EscrowSettlements/FundsEscrowsShareLock'));
const FundsEscrowsShareTransfer = lazy(() => import('./user/EscrowSettlements/FundsEscrowsShareTransfer'));

const PendingActions = lazy(() => import('./user/MemberDashboard/PendingActions'));
const Notifications = lazy(() => import('./user/notification/Notifications'));
const NotificationPreferences = lazy(() => import('./user/notification/NotificationPreferences'));

const NegotiationDashboard = lazy(() => import('./user/Negotiation/NegotiationDashboard'));
const NegotiationDetails = lazy(() => import('./user/Negotiation/NegotiationDetails'));
const CounterOffer = lazy(() => import('./user/Negotiation/CounterOffer'));
const NegotiationHistory = lazy(() => import('./user/Negotiation/NegotiationHistory'));
const TradeAgreement = lazy(() => import('./user/Negotiation/TradeAgreement'));
const NegotiationNotification = lazy(() => import('./user/Negotiation/NegotiationNotification'));

const TradeTerminal = lazy(() => import('./user/Trade/TradeTerminal'));
const BuyShares = lazy(() => import('./user/Trade/BuyShares'));
const OrderReview = lazy(() => import('./user/Trade/OrderReview'));
const OrderMatching = lazy(() => import('./user/Trade/OrderMatching'));
const OrderConfirmation = lazy(() => import('./user/Trade/OrderConfirmation'));
const OrderDetails = lazy(() => import('./user/Orders/OrderDetails'));
const OrderStatus = lazy(() => import('./user/Orders/OrderStatus'));
const MyOrders = lazy(() => import('./user/Orders/MyOrders'));

const Positions = lazy(() => import('./user/portfolio/Positions'));
const TradeHistory = lazy(() => import('./user/portfolio/TradeHistory'));
const PortfolioAnalytics = lazy(() => import('./user/portfolio/PortfolioAnalytics'));
const PnLReport = lazy(() => import('./user/portfolio/PnLReport'));
const OwnershipStatement = lazy(() => import('./user/portfolio/OwnershipStatement'));
const TransactionStatement = lazy(() => import('./user/portfolio/TransactionStatement'));

const Profile = lazy(() => import('./user/profile/Profile'));
const KycVerification = lazy(() => import('./user/profile/KycVerification'));
const BankAccounts = lazy(() => import('./user/profile/BankAccounts'));
const Security = lazy(() => import('./user/profile/Security'));
const ActiveDevices = lazy(() => import('./user/profile/ActiveDevices'));
const Documents = lazy(() => import('./user/profile/Documents'));
const Settings = lazy(() => import('./user/profile/Settings'));

const ApplicantProfile = lazy(() => import('./user/External/ApplicantProfile'));
const ExternalAccessRequest = lazy(() => import('./user/External/ExternalAccessRequest'));
const KycReview = lazy(() => import('./user/External/KycReview'));
const RequestStatus = lazy(() => import('./user/External/RequestStatus'));
const Approval = lazy(() => import('./user/External/Approval'));
const Rejected = lazy(() => import('./user/External/Rejected'));

const ParentDashboard = lazy(() => import('./admin/ParentCompany/ParentDashboard'));
const SubsidiaryCompanies = lazy(() => import('./admin/ParentCompany/SubsidiaryCompanies'));
const SubsidiaryCompanyDetail = lazy(() => import('./admin/ParentCompany/SubsidiaryCompanyDetail'));
const GroupShareCapital = lazy(() => import('./admin/ParentCompany/GroupShareCapital'));
const GroupShareholders = lazy(() => import('./admin/ParentCompany/GroupShareholders'));
const GroupHoldings = lazy(() => import('./admin/ParentCompany/GroupHoldings'));
const GroupMarketActivity = lazy(() => import('./admin/ParentCompany/GroupMarketActivity'));
const GroupTradeMonitoring = lazy(() => import('./admin/ParentCompany/GroupTradeMonitoring'));
const GroupEscrowSettlement = lazy(() => import('./admin/ParentCompany/GroupEscrowSettlement'));
const Approvals = lazy(() => import('./admin/ParentCompany/Approvals'));
const InvestorRequests = lazy(() => import('./admin/ParentCompany/InvestorRequests'));
const GroupReports = lazy(() => import('./admin/ParentCompany/GroupReports'));

const SubsidiaryDashboard = lazy(() => import('./admin/SubsidiaryAdministration/SubsidiaryDashboard'));
const CompanyProfile = lazy(() => import('./admin/SubsidiaryAdministration/CompanyProfile'));
const ShareClasses = lazy(() => import('./admin/SubsidiaryAdministration/ShareClasses'));
const ShareIssuance = lazy(() => import('./admin/SubsidiaryAdministration/ShareIssuance'));
const Shareholders = lazy(() => import('./admin/SubsidiaryAdministration/Shareholders'));
const CapTable = lazy(() => import('./admin/SubsidiaryAdministration/CapTable'));
const ShareTransferRules = lazy(() => import('./admin/SubsidiaryAdministration/ShareTransferRules'));
const TradingRules = lazy(() => import('./admin/SubsidiaryAdministration/TradingRules'));
const CompanyApprovers = lazy(() => import('./admin/SubsidiaryAdministration/CompanyApprovers'));
const CompanyDocuments = lazy(() => import('./admin/SubsidiaryAdministration/CompanyDocuments'));
const CompanyTransactions = lazy(() => import('./admin/SubsidiaryAdministration/CompanyTransactions'));
const CompanyReports = lazy(() => import('./admin/SubsidiaryAdministration/CompanyReports'));

const UserManagement = lazy(() => import('./admin/SystemAdministration/UserManagement'));
const RoleManagement = lazy(() => import('./admin/SystemAdministration/RoleManagement'));
const PermissionManagement = lazy(() => import('./admin/SystemAdministration/PermissionManagement'));
const AccessControl = lazy(() => import('./admin/SystemAdministration/AccessControl'));
const ApprovalWorkflow = lazy(() => import('./admin/SystemAdministration/ApprovalWorkflow'));
const TradingRuleConfiguration = lazy(() => import('./admin/SystemAdministration/TradingRuleConfiguration'));
const NotificationConfiguration = lazy(() => import('./admin/SystemAdministration/NotificationConfiguration'));
const SystemSettings = lazy(() => import('./admin/SystemAdministration/SystemSettings'));
const AuditActivityLogs = lazy(() => import('./admin/SystemAdministration/AuditActivityLogs'));

const ComplianceAlert = lazy(() => import('./admin/Compliance/compliancealert'));
const ComplianceCases = lazy(() => import('./admin/Compliance/compliancecases'));
const ComplianceDashboard = lazy(() => import('./admin/Compliance/compliancedashboard'));
const ComplianceKycReview = lazy(() => import('./admin/Compliance/kycreview'));
const RestrictedShares = lazy(() => import('./admin/Compliance/restrictedshares'));
const RestrictedUsers = lazy(() => import('./admin/Compliance/restrictedusers'));
const SuspiciousTransactions = lazy(() => import('./admin/Compliance/suspicioustranscations'));
const TransactionMonitoring = lazy(() => import('./admin/Compliance/transcationmonitoring'));

const OperationsDashboard = lazy(() => import('./admin/Operation/OperationsDashboard'));
const PendingTrades = lazy(() => import('./admin/Operation/PendingTrades'));
const PendingTransfers = lazy(() => import('./admin/Operation/PendingTransfers'));
const SettlementMonitoring = lazy(() => import('./admin/Operation/SettlementMonitoring'));
const EscrowMonitoring = lazy(() => import('./admin/Operation/EscrowMonitoring'));
const FailedTransaction = lazy(() => import('./admin/Operation/FailedTransaction'));
const Reconsiliation = lazy(() => import('./admin/Operation/Reconsiliation'));
const Disputes = lazy(() => import('./admin/Operation/Disputes'));
const SupportTicket = lazy(() => import('./admin/Operation/SupportTicket'));

function RouteLoader() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        color: '#475569',
        fontSize: '14px',
        fontWeight: 500,
      }}
    >
      <div
        className="cta-spin"
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '9999px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#002266',
        }}
      />
      <span>Loading page...</span>
    </div>
  );
}

// Admin & Application Router
function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    document.querySelectorAll('.main-layout-content, .main-layout-page-body').forEach((el) => {
      el.scrollTop = 0;
    });
  }, [location.pathname]);
  return (
    <Suspense fallback={<RouteLoader />}>
      <AnimatePresence>
        <Routes location={location}>
        {/* Auth & Public Routes */}
        <Route path="/" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-step2" element={<RegisterStep2 />} />
        <Route path="/register-step3" element={<RegisterStep3 />} />
        <Route path="/register-step4" element={<RegisterStep4 />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected Dashboard Routes with Sidebar Layout */}
        <Route element={<AuthGuard />}>
          <Route element={<MainLayout />}>
            <Route path="/internal-market" element={<InternalMarket />} />
            <Route path="/group-companies" element={<GroupCompanies />} />
            <Route path="/company-details" element={<CompanyDetails />} />
            <Route path="/top-gainers" element={<TopGainers />} />
            <Route path="/topgainers" element={<TopGainers />} />
            <Route path="/top-losers" element={<TopLosers />} />
            <Route path="/toplosers" element={<TopLosers />} />
            <Route path="/dashboard" element={<MemberDashboard />} />
            <Route path="/portfolio" element={<PortfolioDashboard />} />
            <Route path="/portfolio-overview" element={<PortfolioOverview />} />
            <Route path="/portfolio/positions" element={<Positions />} />
            <Route path="/portfolio/trade-history" element={<TradeHistory />} />
            <Route path="/portfolio/analytics" element={<PortfolioAnalytics />} />
            <Route path="/portfolio/pnl-report" element={<PnLReport />} />
            <Route path="/portfolio/ownership-statement" element={<OwnershipStatement />} />
            <Route path="/portfolio/transaction-statement" element={<TransactionStatement />} />
            <Route path="/transaction-statement" element={<TransactionStatement />} />
            <Route path="/holdings" element={<Holdings />} />
            <Route path="/escrow" element={<EscrowDashboard />} />
            <Route path="/escrow/status" element={<EscrowStatus />} />
            <Route path="/escrow/status/view" element={<EscrowStatusViewScreen />} />
            <Route path="/escrow/details" element={<EscrowDetails />} />
            <Route path="/escrow/funds" element={<FundsEscrows />} />
            <Route path="/escrow/fund/payment" element={<FundsEscrowsPayment />} />
            <Route path="/escrow/share-lock" element={<FundsEscrowsShareLock />} />
            <Route path="/escrow/share-transfer" element={<FundsEscrowsShareTransfer />} />
            <Route path="/escrow/settlement" element={<SettlementInProgress />} />
            <Route path="/escrow/completed" element={<SettlementCompleted />} />
            <Route path="/external-member-request" element={<ExternalAccessRequest />} />
            <Route path="/applicant-profile" element={<ApplicantProfile />} />
            <Route path="/kyc-review" element={<KycReview />} />
            <Route path="/request-status" element={<RequestStatus />} />
            <Route path="/approval" element={<Approval />} />
            <Route path="/rejected" element={<Rejected />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/pending-actions" element={<PendingActions />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/notification-preferences" element={<NotificationPreferences />} />
            <Route path="/negotiations" element={<NegotiationDashboard />} />
            <Route path="/dashboard/negotiations/details" element={<NegotiationDetails />} />
            <Route path="/dashboard/negotiations/details/counter-offer" element={<CounterOffer />} />
            <Route path="/dashboard/negotiations/details/history" element={<NegotiationHistory />} />
            <Route path="/dashboard/negotiations/details/agreement" element={<TradeAgreement />} />
            <Route path="/dashboard/negotiations/notifications" element={<NegotiationNotification />} />

            {/* Adult-Only Trading Routes */}
            <Route element={<AdultTradingGuard />}>
              <Route path="/trade" element={<TradeTerminal />} />
              <Route path="/trade/buy" element={<BuyShares />} />
              <Route path="/trade/review" element={<OrderReview />} />
              <Route path="/trade/matching" element={<OrderMatching />} />
              <Route path="/trade/confirmation" element={<OrderConfirmation />} />
            </Route>

            <Route path="/orders" element={<MyOrders />} />
            <Route path="/orders/details" element={<OrderDetails />} />
            <Route path="/orders/status" element={<OrderStatus />} />
            <Route path="/order-book" element={<Navigate to="/company-details" state={{ activeTab: 'Order Book' }} replace />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/kyc" element={<KycVerification />} />
            <Route path="/bank-accounts" element={<BankAccounts />} />
            <Route path="/security" element={<Security />} />
            <Route path="/active-devices" element={<ActiveDevices />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/settings" element={<Settings />} />

            {/* Admin Protected Routes */}
            <Route element={<AdminGuard />}>
              {/* Parent Company Protected Routes */}
              <Route path="/parent-dashboard" element={<ParentDashboard />} />
              <Route path="/subsidiaries" element={<SubsidiaryCompanies />} />
              <Route path="/subsidiaries/:id" element={<SubsidiaryCompanyDetail />} />
              <Route path="/subsidiary-detail" element={<SubsidiaryCompanyDetail />} />
              <Route path="/parent/subsidiary/:id" element={<SubsidiaryCompanyDetail />} />
              <Route path="/share-capital" element={<GroupShareCapital />} />
              <Route path="/shareholders" element={<GroupShareholders />} />
              <Route path="/group-holdings" element={<GroupHoldings />} />
              <Route path="/market-activity" element={<GroupMarketActivity />} />
              <Route path="/trade-monitoring" element={<GroupTradeMonitoring />} />
              <Route path="/parent/escrow-settlement" element={<GroupEscrowSettlement />} />
              <Route path="/parent-company/escrow" element={<GroupEscrowSettlement />} />
              <Route path="/parent/escrow" element={<GroupEscrowSettlement />} />
              <Route path="/escrow-settlement" element={<GroupEscrowSettlement />} />
              <Route path="/approvals" element={<Approvals />} />
              <Route path="/parent/approvals" element={<Approvals />} />
              <Route path="/parent-company/approvals" element={<Approvals />} />
              <Route path="/investor-requests" element={<InvestorRequests />} />
              <Route path="/parent/investor-requests" element={<InvestorRequests />} />
              <Route path="/parent-company/investor-requests" element={<InvestorRequests />} />
              <Route path="/reports" element={<GroupReports />} />
              <Route path="/parent/reports" element={<GroupReports />} />
              <Route path="/parent-company/reports" element={<GroupReports />} />
              <Route path="/group-reports" element={<GroupReports />} />

              {/* Subsidiary Administration Protected Routes */}
              <Route path="/subsidiary/dashboard" element={<SubsidiaryDashboard />} />
              <Route path="/subsidiary-dashboard" element={<SubsidiaryDashboard />} />
              <Route path="/subsidiary/profile" element={<CompanyProfile />} />
              <Route path="/subsidiary-profile" element={<CompanyProfile />} />
              <Route path="/company-profile" element={<CompanyProfile />} />
              <Route path="/subsidiary/share-classes" element={<ShareClasses />} />
              <Route path="/subsidiary-share-classes" element={<ShareClasses />} />
              <Route path="/share-classes" element={<ShareClasses />} />
              <Route path="/subsidiary/share-issuance" element={<ShareIssuance />} />
              <Route path="/subsidiary-share-issuance" element={<ShareIssuance />} />
              <Route path="/share-issuance" element={<ShareIssuance />} />
              <Route path="/subsidiary/shareholders" element={<Shareholders />} />
              <Route path="/subsidiary-shareholders" element={<Shareholders />} />
              <Route path="/subsidiary/cap-table" element={<CapTable />} />
              <Route path="/subsidiary-cap-table" element={<CapTable />} />
              <Route path="/cap-table" element={<CapTable />} />
              <Route path="/subsidiary/share-transfer-rules" element={<ShareTransferRules />} />
              <Route path="/subsidiary-share-transfer-rules" element={<ShareTransferRules />} />
              <Route path="/share-transfer-rules" element={<ShareTransferRules />} />
              <Route path="/subsidiary/trading-rules" element={<TradingRules />} />
              <Route path="/subsidiary-trading-rules" element={<TradingRules />} />
              <Route path="/trading-rules" element={<TradingRules />} />
              <Route path="/subsidiary/company-approvers" element={<CompanyApprovers />} />
              <Route path="/subsidiary-company-approvers" element={<CompanyApprovers />} />
              <Route path="/company-approvers" element={<CompanyApprovers />} />
              <Route path="/subsidiary/company-documents" element={<CompanyDocuments />} />
              <Route path="/subsidiary-company-documents" element={<CompanyDocuments />} />
              <Route path="/company-documents" element={<CompanyDocuments />} />
              <Route path="/subsidiary/company-transactions" element={<CompanyTransactions />} />
              <Route path="/subsidiary-company-transactions" element={<CompanyTransactions />} />
              <Route path="/company-transactions" element={<CompanyTransactions />} />
              <Route path="/subsidiary/company-reports" element={<CompanyReports />} />
              <Route path="/subsidiary-company-reports" element={<CompanyReports />} />
              <Route path="/company-reports" element={<CompanyReports />} />

              {/* System Administration Protected Routes */}
              <Route path="/system-admin/user-management" element={<UserManagement />} />
              <Route path="/system-admin/users" element={<UserManagement />} />
              <Route path="/user-management" element={<UserManagement />} />
              <Route path="/admin/user-management" element={<UserManagement />} />
              <Route path="/system-administration/user-management" element={<UserManagement />} />
              <Route path="/system-admin/role-management" element={<RoleManagement />} />
              <Route path="/system-admin/roles" element={<RoleManagement />} />
              <Route path="/role-management" element={<RoleManagement />} />
              <Route path="/admin/role-management" element={<RoleManagement />} />
              <Route path="/system-administration/role-management" element={<RoleManagement />} />
              <Route path="/system-admin/permission-management" element={<PermissionManagement />} />
              <Route path="/system-admin/permissions" element={<PermissionManagement />} />
              <Route path="/permission-management" element={<PermissionManagement />} />
              <Route path="/admin/permission-management" element={<PermissionManagement />} />
              <Route path="/system-administration/permission-management" element={<PermissionManagement />} />
              <Route path="/system-admin/access-control" element={<AccessControl />} />
              <Route path="/system-admin/access" element={<AccessControl />} />
              <Route path="/access-control" element={<AccessControl />} />
              <Route path="/admin/access-control" element={<AccessControl />} />
              <Route path="/system-administration/access-control" element={<AccessControl />} />
              <Route path="/system-admin/approval-workflow" element={<ApprovalWorkflow />} />
              <Route path="/system-admin/workflows" element={<ApprovalWorkflow />} />
              <Route path="/approval-workflow" element={<ApprovalWorkflow />} />
              <Route path="/admin/approval-workflow" element={<ApprovalWorkflow />} />
              <Route path="/system-administration/approval-workflow" element={<ApprovalWorkflow />} />
              <Route path="/system-admin/trading-rules" element={<TradingRuleConfiguration />} />
              <Route path="/system-admin/trading-rule-configuration" element={<TradingRuleConfiguration />} />
              <Route path="/trading-rule-configuration" element={<TradingRuleConfiguration />} />
              <Route path="/admin/trading-rule-configuration" element={<TradingRuleConfiguration />} />
              <Route path="/system-administration/trading-rule-configuration" element={<TradingRuleConfiguration />} />
              <Route path="/system-admin/notification-config" element={<NotificationConfiguration />} />
              <Route path="/system-admin/notification-configuration" element={<NotificationConfiguration />} />
              <Route path="/notification-configuration" element={<NotificationConfiguration />} />
              <Route path="/admin/notification-configuration" element={<NotificationConfiguration />} />
              <Route path="/system-administration/notification-configuration" element={<NotificationConfiguration />} />
              <Route path="/system-admin/settings" element={<SystemSettings />} />
              <Route path="/system-admin/system-settings" element={<SystemSettings />} />
              <Route path="/system-settings" element={<SystemSettings />} />
              <Route path="/admin/system-settings" element={<SystemSettings />} />
              <Route path="/system-administration/system-settings" element={<SystemSettings />} />
              <Route path="/system-admin/audit-logs" element={<AuditActivityLogs />} />
              <Route path="/system-admin/audit-activity-logs" element={<AuditActivityLogs />} />
              <Route path="/audit-activity-logs" element={<AuditActivityLogs />} />
              <Route path="/admin/audit-activity-logs" element={<AuditActivityLogs />} />
              <Route path="/audit-logs" element={<AuditActivityLogs />} />

              {/* Compliance Protected Routes */}
              <Route path="/compliance/dashboard" element={<ComplianceDashboard />} />
              <Route path="/compliance" element={<ComplianceDashboard />} />
              <Route path="/compliance-dashboard" element={<ComplianceDashboard />} />
              <Route path="/compliance/alerts" element={<ComplianceAlert />} />
              <Route path="/compliance-alerts" element={<ComplianceAlert />} />
              <Route path="/compliance/cases" element={<ComplianceCases />} />
              <Route path="/compliance-cases" element={<ComplianceCases />} />
              <Route path="/compliance/transaction-monitoring" element={<TransactionMonitoring />} />
              <Route path="/transaction-monitoring" element={<TransactionMonitoring />} />
              <Route path="/transcationmonitoring" element={<TransactionMonitoring />} />
              <Route path="/compliance/suspicious-transactions" element={<SuspiciousTransactions />} />
              <Route path="/suspicious-transactions" element={<SuspiciousTransactions />} />
              <Route path="/suspicioustranscations" element={<SuspiciousTransactions />} />
              <Route path="/compliance/kyc-review" element={<ComplianceKycReview />} />
              <Route path="/compliance-kyc-review" element={<ComplianceKycReview />} />
              <Route path="/admin/kyc-review" element={<ComplianceKycReview />} />
              <Route path="/compliance/restricted-users" element={<RestrictedUsers />} />
              <Route path="/restricted-users" element={<RestrictedUsers />} />
              <Route path="/restrictedusers" element={<RestrictedUsers />} />
              <Route path="/compliance/restricted-shares" element={<RestrictedShares />} />
              <Route path="/restricted-shares" element={<RestrictedShares />} />
              <Route path="/restrictedshares" element={<RestrictedShares />} />

              {/* Operations Protected Routes */}
              <Route path="/operations/dashboard" element={<OperationsDashboard />} />
              <Route path="/operations" element={<OperationsDashboard />} />
              <Route path="/operations-dashboard" element={<OperationsDashboard />} />
              <Route path="/operations/pending-trades" element={<PendingTrades />} />
              <Route path="/pending-trades" element={<PendingTrades />} />
              <Route path="/operations/pending-transfers" element={<PendingTransfers />} />
              <Route path="/pending-transfers" element={<PendingTransfers />} />
              <Route path="/operations/settlement-monitoring" element={<SettlementMonitoring />} />
              <Route path="/settlement-monitoring" element={<SettlementMonitoring />} />
              <Route path="/operations/escrow-monitoring" element={<EscrowMonitoring />} />
              <Route path="/escrow-monitoring" element={<EscrowMonitoring />} />
              <Route path="/operations/failed-transactions" element={<FailedTransaction />} />
              <Route path="/operations/failed-transaction" element={<FailedTransaction />} />
              <Route path="/failed-transactions" element={<FailedTransaction />} />
              <Route path="/failed-transaction" element={<FailedTransaction />} />
              <Route path="/operations/reconciliation" element={<Reconsiliation />} />
              <Route path="/operations/reconsiliation" element={<Reconsiliation />} />
              <Route path="/reconciliation" element={<Reconsiliation />} />
              <Route path="/reconsiliation" element={<Reconsiliation />} />
              <Route path="/operations/disputes" element={<Disputes />} />
              <Route path="/disputes" element={<Disputes />} />
              <Route path="/operations/support-tickets" element={<SupportTicket />} />
              <Route path="/operations/support-ticket" element={<SupportTicket />} />
              <Route path="/support-tickets" element={<SupportTicket />} />
              <Route path="/support-ticket" element={<SupportTicket />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default App;
