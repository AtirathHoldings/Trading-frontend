import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Splash from './user/Authentication/Splash';
import Login from './user/Authentication/Login';
import Verify from './user/Authentication/Verify';
import Register from './user/Authentication/Register';
import RegisterStep2 from './user/Authentication/RegisterStep2';
import RegisterStep3 from './user/Authentication/RegisterStep3';
import RegisterStep4 from './user/Authentication/RegisterStep4';
import ForgotPassword from './user/Authentication/ForgotPassword';
import ResetPassword from './user/Authentication/ResetPassword';
import MainLayout from './components/MainLayout';
import InternalMarket from './user/InternalMarket/InternalMarket';
import GroupCompanies from './user/InternalMarket/GroupCompanies';
import CompanyDetails from './user/InternalMarket/CompanyDetails';
import TopGainers from './user/InternalMarket/topgainers';
import TopLosers from './user/InternalMarket/toplosers';
import MemberDashboard from './user/MemberDashboard/MemberDashboard';
import PortfolioDashboard from './user/portfolio/PortfolioDashboard';
import PortfolioOverview from './user/MemberDashboard/Portfolio';
import Holdings from './user/portfolio/Holdings';
import Transactions from './user/MemberDashboard/Transactions';
import EscrowDashboard from './user/EscrowSettlements/EscrowDashboard';
import EscrowStatus from './user/EscrowSettlements/EscrowStatus';
import EscrowStatusViewScreen from './user/EscrowSettlements/EscrowStatusViewScreen';
import EscrowDetails from './user/EscrowSettlements/EscrowDetails';
import SettlementInProgress from './user/EscrowSettlements/SettlementInProgress';
import SettlementCompleted from './user/EscrowSettlements/SettlementCompleted';
import FundsEscrows from './user/EscrowSettlements/FundsEscrows';
import FundsEscrowsPayment from './user/EscrowSettlements/FundsEscrowsPayment';
import FundsEscrowsShareLock from './user/EscrowSettlements/FundsEscrowsShareLock';
import FundsEscrowsShareTransfer from './user/EscrowSettlements/FundsEscrowsShareTransfer';
import PendingActions from './user/MemberDashboard/PendingActions';
import Notifications from './user/notification/Notifications';
import NotificationPreferences from './user/notification/NotificationPreferences';
import NegotiationDashboard from './user/Negotiation/NegotiationDashboard';
import NegotiationDetails from './user/Negotiation/NegotiationDetails';
import CounterOffer from './user/Negotiation/CounterOffer';
import NegotiationHistory from './user/Negotiation/NegotiationHistory';
import TradeAgreement from './user/Negotiation/TradeAgreement';
import NegotiationNotification from './user/Negotiation/NegotiationNotification';
import TradeTerminal from './user/Trade/TradeTerminal';
import BuyShares from './user/Trade/BuyShares';
import OrderReview from './user/Trade/OrderReview';
import OrderConfirmation from './user/Trade/OrderConfirmation';
import OrderMatching from './user/Trade/OrderMatching';
import OrderDetails from './user/Orders/OrderDetails';
import OrderStatus from './user/Orders/OrderStatus';
import Positions from './user/portfolio/Positions';
import TradeHistory from './user/portfolio/TradeHistory';
import TradeDetails from './user/portfolio/TradeDetails';
import PortfolioAnalytics from './user/portfolio/PortfolioAnalytics';
import PnLReport from './user/portfolio/PnLReport';
import OwnershipStatement from './user/portfolio/OwnershipStatement';
import TransactionStatement from './user/portfolio/TransactionStatement';
import MyOrders from './user/Orders/MyOrders';
import Profile from './user/profile/Profile';
import KycVerification from './user/profile/KycVerification';
import BankAccounts from './user/profile/BankAccounts';
import Security from './user/profile/Security';
import ActiveDevices from './user/profile/ActiveDevices';
import Documents from './user/profile/Documents';
import Settings from './user/profile/Settings';
import ApplicantProfile from './user/External/ApplicantProfile';
import ExternalAccessRequest from './user/External/ExternalAccessRequest';
import KycReview from './user/External/KycReview';
import RequestStatus from './user/External/RequestStatus';
import Approval from './user/External/Approval';
import Rejected from './user/External/Rejected';
import ParentDashboard from './admin/ParentCompany/ParentDashboard';
import SubsidiaryCompanies from './admin/ParentCompany/SubsidiaryCompanies';
import SubsidiaryCompanyDetail from './admin/ParentCompany/SubsidiaryCompanyDetail';
import GroupShareCapital from './admin/ParentCompany/GroupShareCapital';
import GroupShareholders from './admin/ParentCompany/GroupShareholders';
import GroupHoldings from './admin/ParentCompany/GroupHoldings';
import GroupMarketActivity from './admin/ParentCompany/GroupMarketActivity';
import GroupTradeMonitoring from './admin/ParentCompany/GroupTradeMonitoring';
import GroupEscrowSettlement from './admin/ParentCompany/GroupEscrowSettlement';
import Approvals from './admin/ParentCompany/Approvals';
import InvestorRequests from './admin/ParentCompany/InvestorRequests';
import GroupReports from './admin/ParentCompany/GroupReports';
import SubsidiaryDashboard from './admin/SubsidiaryAdministration/SubsidiaryDashboard';
import CompanyProfile from './admin/SubsidiaryAdministration/CompanyProfile';
import ShareClasses from './admin/SubsidiaryAdministration/ShareClasses';
import ShareIssuance from './admin/SubsidiaryAdministration/ShareIssuance';
import Shareholders from './admin/SubsidiaryAdministration/Shareholders';
import CapTable from './admin/SubsidiaryAdministration/CapTable';
import ShareTransferRules from './admin/SubsidiaryAdministration/ShareTransferRules';
import TradingRules from './admin/SubsidiaryAdministration/TradingRules';
import CompanyApprovers from './admin/SubsidiaryAdministration/CompanyApprovers';
import CompanyDocuments from './admin/SubsidiaryAdministration/CompanyDocuments';
import CompanyTransactions from './admin/SubsidiaryAdministration/CompanyTransactions';
import CompanyReports from './admin/SubsidiaryAdministration/CompanyReports';
import UserManagement from './admin/SystemAdministration/UserManagement';
import RoleManagement from './admin/SystemAdministration/RoleManagement';
import PermissionManagement from './admin/SystemAdministration/PermissionManagement';
import AccessControl from './admin/SystemAdministration/AccessControl';
import ApprovalWorkflow from './admin/SystemAdministration/ApprovalWorkflow';
import TradingRuleConfiguration from './admin/SystemAdministration/TradingRuleConfiguration';
import NotificationConfiguration from './admin/SystemAdministration/NotificationConfiguration';
import SystemSettings from './admin/SystemAdministration/SystemSettings';
import AuditActivityLogs from './admin/SystemAdministration/AuditActivityLogs';
import ComplianceAlert from './admin/Compliance/compliancealert';
import ComplianceCases from './admin/Compliance/compliancecases';
import ComplianceDashboard from './admin/Compliance/compliancedashboard';
import ComplianceKycReview from './admin/Compliance/kycreview';
import RestrictedShares from './admin/Compliance/restrictedshares';
import RestrictedUsers from './admin/Compliance/restrictedusers';
import SuspiciousTransactions from './admin/Compliance/suspicioustranscations';
import TransactionMonitoring from './admin/Compliance/transcationmonitoring';
import OperationsDashboard from './admin/Operation/OperationsDashboard';
import PendingTrades from './admin/Operation/PendingTrades';
import PendingTransfers from './admin/Operation/PendingTransfers';
import SettlementMonitoring from './admin/Operation/SettlementMonitoring';
import EscrowMonitoring from './admin/Operation/EscrowMonitoring';
import FailedTransaction from './admin/Operation/FailedTransaction';
import Reconsiliation from './admin/Operation/Reconsiliation';
import Disputes from './admin/Operation/Disputes';
import SupportTicket from './admin/Operation/SupportTicket';
import { AnimatePresence } from 'framer-motion';
import './App.css';

// Admin & Application Router
function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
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
          <Route path="/portfolio/trade-details" element={<TradeDetails />} />
          <Route path="/portfolio/trade-details/:tradeId" element={<TradeDetails />} />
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
          <Route path="/trade" element={<TradeTerminal />} />
          <Route path="/trade/buy" element={<BuyShares />} />
          <Route path="/trade/review" element={<OrderReview />} />
          <Route path="/trade/confirmation" element={<OrderConfirmation />} />
          <Route path="/trade/matching" element={<OrderMatching />} />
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

          {/* Add other sidebar routes here as needed */}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default App;
