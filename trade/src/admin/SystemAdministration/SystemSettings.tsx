import React, { useState, useMemo, useEffect } from 'react';
import { adminSystemApi } from '../adminApi';
import {
  Settings,
  CheckCircle2,
  PauseCircle,
  Layers,
  Search,
  Plus,
  MoreVertical,
  X,
  FileText,
  ShieldCheck,
  Sliders,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit,
  Copy,
  Ban,
  PieChart as PieChartIcon,
  BarChart2,
  Clock,
  Monitor,
  ArrowLeftRight,
  Wallet,
  UserCheck,
  Cpu,
  Bell,
  Server,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/SystemSettings.css';

export interface SystemSettingItem {
  id: number;
  name: string;
  key: string;
  module: 'General' | 'Security' | 'Trading' | 'Settlement' | 'Compliance' | 'Integrations' | 'Notifications' | 'System';
  dataType: 'Text' | 'Boolean' | 'Number' | 'Dropdown' | 'Email';
  currentValue: string;
  defaultValue: string;
  minValue?: string;
  maxValue?: string;
  options?: string[];
  status: 'Active' | 'Inactive';
  lastUpdated: string;
  createdOn: string;
  createdBy: string;
  updatedBy: string;
  description: string;
  categoryLabel: string;
  validationRules: string[];
  affectedModules: string[];
  isSecret?: boolean;
  requiresRestart?: boolean;
  allowedValues?: string;
  historyCount?: number;
}

export interface ConfigurationChangeLog {
  id: number;
  dateTime: string;
  settingName: string;
  oldValue: string;
  newValue: string;
  updatedBy: string;
}

const initialSettingsData: SystemSettingItem[] = [
  {
    id: 1,
    name: 'Platform Name',
    key: 'platform.name',
    module: 'General',
    dataType: 'Text',
    currentValue: 'Atirath Trading Platform',
    defaultValue: 'Atirath Trading Platform',
    status: 'Active',
    lastUpdated: '01 Sep 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'System-wide platform branding name displayed across client interfaces.',
    categoryLabel: 'Platform Branding',
    validationRules: ['Must not be empty', 'Max length 100 characters', 'Applies to all platform interfaces'],
    affectedModules: ['Platform Branding', 'Navigation', 'Email Templates']
  },
  {
    id: 2,
    name: 'Maintenance Mode',
    key: 'system.maintenance',
    module: 'System',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Active',
    lastUpdated: '01 Sep 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Suspends user logins and trade executions for scheduled infrastructure maintenance.',
    categoryLabel: 'System Availability',
    validationRules: ['Boolean value True/False', 'Super Admin approval required to toggle', 'Broadcast banner displayed'],
    affectedModules: ['Authentication Service', 'Trade Execution Engine', 'Public Portal']
  },
  {
    id: 3,
    name: 'Max Trade Limit',
    key: 'trading.max_limit',
    module: 'Trading',
    dataType: 'Number',
    currentValue: '₹10,00,00,000',
    defaultValue: '₹5,00,00,000',
    minValue: '₹1,00,000',
    maxValue: '₹1,00,00,00,000',
    status: 'Active',
    lastUpdated: '31 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Maximum trade value per transaction',
    categoryLabel: 'Trading Limit',
    validationRules: [
      'Must be a positive number',
      'Minimum value: ₹1,00,000',
      'Maximum value: ₹1,00,00,00,000',
      'Applies to all users'
    ],
    affectedModules: ['Trade Management', 'Risk Management']
  },
  {
    id: 4,
    name: 'Default Settlement Cycle',
    key: 'settlement.cycle',
    module: 'Settlement',
    dataType: 'Dropdown',
    currentValue: 'T+1',
    defaultValue: 'T+2',
    options: ['T+0', 'T+1', 'T+2', 'T+3'],
    status: 'Active',
    lastUpdated: '30 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Standard settlement turnaround timeline for secondary market shares.',
    categoryLabel: 'Settlement Cycle',
    validationRules: ['Must be a valid cycle from list', 'Regulatory compliance check mandatory', 'Applies to equity trades'],
    affectedModules: ['Settlement Engine', 'Escrow Monitoring', 'Clearing House']
  },
  {
    id: 5,
    name: 'KYC Mandatory',
    key: 'compliance.kyc_required',
    module: 'Compliance',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '28 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Mandates verified KYC submission before secondary share trading permissions are issued.',
    categoryLabel: 'Compliance Verification',
    validationRules: ['Boolean True/False', 'Enforced by SEBI guidelines', 'Blocks unverified accounts'],
    affectedModules: ['User Onboarding', 'Compliance Engine', 'Order Placement']
  },
  {
    id: 6,
    name: 'Session Timeout (Minutes)',
    key: 'security.session_timeout',
    module: 'Security',
    dataType: 'Number',
    currentValue: '30',
    defaultValue: '15',
    minValue: '5',
    maxValue: '120',
    status: 'Active',
    lastUpdated: '25 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Idle duration before automatic session invalidation and user logout.',
    categoryLabel: 'Session Management',
    validationRules: ['Must be between 5 and 120 minutes', 'Requires token refresh', 'Applies to all web sessions'],
    affectedModules: ['Auth Gateway', 'Security Manager']
  },
  {
    id: 7,
    name: 'Password Expiry (Days)',
    key: 'security.password_expiry',
    module: 'Security',
    dataType: 'Number',
    currentValue: '90',
    defaultValue: '60',
    minValue: '30',
    maxValue: '365',
    status: 'Active',
    lastUpdated: '20 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'System',
    description: 'Periodic interval requiring mandatory credential rotation.',
    categoryLabel: 'Password Policy',
    validationRules: ['Must be between 30 and 365 days', 'Cannot reuse last 5 passwords', 'Grace period of 5 days'],
    affectedModules: ['User Identity', 'Access Control']
  },
  {
    id: 8,
    name: 'Email Notifications',
    key: 'notification.email_enabled',
    module: 'Notifications',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '18 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Enable system outbound transactional email routing for order events.',
    categoryLabel: 'Notification Dispatcher',
    validationRules: ['Boolean True/False', 'SMTP gateway must be healthy', 'Rate limit enforced'],
    affectedModules: ['Notification Engine', 'SMTP Service']
  },
  {
    id: 9,
    name: 'SMS Notifications',
    key: 'notification.sms_enabled',
    module: 'Notifications',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'False',
    status: 'Active',
    lastUpdated: '15 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Enable SMS alerts for critical OTP authentication and execution events.',
    categoryLabel: 'SMS Gateway',
    validationRules: ['Boolean True/False', 'Telecom DLT registration verified', 'Applies to verified phone numbers'],
    affectedModules: ['SMS Dispatcher', '2FA Service']
  },
  {
    id: 10,
    name: 'Support Email',
    key: 'support.email',
    module: 'System',
    dataType: 'Email',
    currentValue: 'support@atirath.com',
    defaultValue: 'help@atirath.com',
    status: 'Active',
    lastUpdated: '10 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Primary customer support and operational escalation inbox.',
    categoryLabel: 'Helpdesk Routing',
    validationRules: ['Valid email format', 'Domain must match verified company domain', 'Active mailbox required'],
    affectedModules: ['Support Desk', 'Footer Links', 'Automated Receipts']
  },
  {
    id: 11,
    name: 'Default Currency',
    key: 'general.currency',
    module: 'General',
    dataType: 'Dropdown',
    currentValue: 'INR (₹)',
    defaultValue: 'INR (₹)',
    options: ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)'],
    status: 'Active',
    lastUpdated: '09 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Base accounting currency for market listings and escrow balances.',
    categoryLabel: 'Currency & Valuation',
    validationRules: ['Standard ISO-4217 currency code', 'Supported by settlement banking partners'],
    affectedModules: ['Valuation Engine', 'Settlement Engine', 'Portfolio']
  },
  {
    id: 12,
    name: 'Timezone Offset',
    key: 'general.timezone',
    module: 'General',
    dataType: 'Dropdown',
    currentValue: 'Asia/Kolkata (IST)',
    defaultValue: 'Asia/Kolkata (IST)',
    options: ['Asia/Kolkata (IST)', 'UTC', 'America/New_York (EST)', 'Asia/Dubai (GST)'],
    status: 'Active',
    lastUpdated: '08 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Platform baseline timezone for market open/close and audit logs.',
    categoryLabel: 'Localization',
    validationRules: ['Valid IANA timezone database entry', 'DST auto-adjust enabled'],
    affectedModules: ['Market Scheduler', 'Audit Logs']
  },
  {
    id: 13,
    name: 'Date Display Format',
    key: 'general.date_format',
    module: 'General',
    dataType: 'Dropdown',
    currentValue: 'DD MMM YYYY',
    defaultValue: 'DD MMM YYYY',
    options: ['DD MMM YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY'],
    status: 'Active',
    lastUpdated: '05 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'System-wide visual date rendering format.',
    categoryLabel: 'Localization',
    validationRules: ['Standard date token pattern', 'Applies to UI and exported reports'],
    affectedModules: ['UI Tables', 'Reports Export', 'Contract PDFs']
  },
  {
    id: 14,
    name: 'Company Registration ID',
    key: 'general.company_cin',
    module: 'General',
    dataType: 'Text',
    currentValue: 'U67190MH2023PTC123456',
    defaultValue: 'U67190MH2023PTC123456',
    status: 'Active',
    lastUpdated: '04 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Corporate Identification Number (CIN) printed on legal settlement deeds.',
    categoryLabel: 'Legal Entity',
    validationRules: ['21-character alphanumeric MCA CIN format', 'Verified with MCA portal'],
    affectedModules: ['Legal Agreements', 'Tax Invoices']
  },
  {
    id: 15,
    name: 'Allow Self Registration',
    key: 'general.self_registration',
    module: 'General',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '01 Aug 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Permits public uninvited investor registration without corporate invitation code.',
    categoryLabel: 'Access Governance',
    validationRules: ['Requires Board compliance resolution to enable', 'Secondary review mandatory'],
    affectedModules: ['Onboarding Portal', 'Authentication']
  },
  {
    id: 16,
    name: 'Fiscal Year Start Month',
    key: 'general.fiscal_year_start',
    module: 'General',
    dataType: 'Dropdown',
    currentValue: 'April',
    defaultValue: 'April',
    options: ['January', 'April', 'July', 'October'],
    status: 'Active',
    lastUpdated: '28 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Commencement month for annual financial book closing and PnL reporting.',
    categoryLabel: 'Accounting',
    validationRules: ['Valid calendar month', 'Aligns with Indian Tax Year'],
    affectedModules: ['PnL Reports', 'Tax Statements']
  },
  {
    id: 17,
    name: 'Two-Factor Authentication (2FA)',
    key: 'security.mfa_enforced',
    module: 'Security',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '25 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Enforces authenticator app or SMS OTP challenge on every login.',
    categoryLabel: 'Access Security',
    validationRules: ['Mandatory for all admin and privileged accounts', 'TOTP RFC-6238 compliant'],
    affectedModules: ['Authentication Service', 'Security Manager']
  },
  {
    id: 18,
    name: 'Max Login Attempts',
    key: 'security.max_login_attempts',
    module: 'Security',
    dataType: 'Number',
    currentValue: '5',
    defaultValue: '5',
    minValue: '3',
    maxValue: '10',
    status: 'Active',
    lastUpdated: '22 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Permitted consecutive failed passwords before account lockout.',
    categoryLabel: 'Brute Force Defense',
    validationRules: ['Integer between 3 and 10', 'Triggers automatic security alert'],
    affectedModules: ['Authentication Service', 'Fraud Detection']
  },
  {
    id: 19,
    name: 'IP Whitelist Verification',
    key: 'security.ip_whitelist_enabled',
    module: 'Security',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '18 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Restricts admin console access strictly to corporate VPN CIDR blocks.',
    categoryLabel: 'Network Security',
    validationRules: ['Requires at least one static IPv4/IPv6 range configured'],
    affectedModules: ['Admin Console Gateway', 'Firewall']
  },
  {
    id: 20,
    name: 'Order Expiry Duration (Hours)',
    key: 'trading.order_validity_hours',
    module: 'Trading',
    dataType: 'Number',
    currentValue: '72',
    defaultValue: '48',
    minValue: '1',
    maxValue: '168',
    status: 'Active',
    lastUpdated: '15 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Maximum lifetime before an unmatched limit order automatically expires.',
    categoryLabel: 'Order Lifecycle',
    validationRules: ['Between 1 and 168 hours', 'Applies to active bids and offers'],
    affectedModules: ['Order Book', 'Matching Engine']
  },
  {
    id: 21,
    name: 'Market Maker Spread Cap (%)',
    key: 'trading.spread_cap',
    module: 'Trading',
    dataType: 'Number',
    currentValue: '10.0',
    defaultValue: '8.0',
    minValue: '1.0',
    maxValue: '25.0',
    status: 'Active',
    lastUpdated: '12 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Maximum percentage gap permitted between best bid and best ask.',
    categoryLabel: 'Volatility Controls',
    validationRules: ['Positive float percentage', 'Enforced during live continuous sessions'],
    affectedModules: ['Trading Engine', 'Circuit Breakers']
  },
  {
    id: 22,
    name: 'Block Trade Pre-Approval',
    key: 'trading.block_trade_approval',
    module: 'Trading',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '10 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Requires Compliance Head sign-off for single transactions exceeding ₹5 Crore.',
    categoryLabel: 'Institutional Trading',
    validationRules: ['Boolean True/False', 'Routes to Approval Workflow module'],
    affectedModules: ['Approval Workflow', 'Order Execution']
  },
  {
    id: 23,
    name: 'Algorithmic Trading Gateway',
    key: 'trading.algo_gateway_active',
    module: 'Trading',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '05 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Enables external FIX/REST programmatic algorithmic order routing.',
    categoryLabel: 'Automated Trading',
    validationRules: ['Requires valid SEBI Algo Certificate registration'],
    affectedModules: ['API Gateway', 'Market Data Feed']
  },
  {
    id: 24,
    name: 'Partial Settlement Allowance',
    key: 'settlement.allow_partial',
    module: 'Settlement',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'False',
    status: 'Active',
    lastUpdated: '02 Jul 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Permits tranche-based delivery versus payment if escrow funds match partial lots.',
    categoryLabel: 'Settlement Flexibility',
    validationRules: ['Both counter-parties must assent in contract agreement'],
    affectedModules: ['Escrow Engine', 'Settlement Engine']
  },
  {
    id: 25,
    name: 'Escrow Auto-Release Threshold',
    key: 'settlement.escrow_auto_release',
    module: 'Settlement',
    dataType: 'Number',
    currentValue: '₹50,00,000',
    defaultValue: '₹25,00,000',
    minValue: '₹0',
    maxValue: '₹5,00,00,000',
    status: 'Active',
    lastUpdated: '28 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Threshold below which escrow funds auto-release upon digital share demat transfer confirmation.',
    categoryLabel: 'Escrow Automation',
    validationRules: ['Requires 2-party digital signoff hash validation'],
    affectedModules: ['Escrow Engine', 'Banking Gateway']
  },
  {
    id: 26,
    name: 'Weekend Settlement Processing',
    key: 'settlement.weekend_clearing',
    module: 'Settlement',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '25 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Enables RTGS fund clearing queues during Saturday and bank holidays.',
    categoryLabel: 'Banking Integration',
    validationRules: ['Dependent on RBI RTGS operating window schedule'],
    affectedModules: ['Settlement Engine', 'Bank Reconciliation']
  },
  {
    id: 27,
    name: 'PEP Screening Automation',
    key: 'compliance.pep_screening',
    module: 'Compliance',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '20 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Continuous daily screening against Politically Exposed Persons & sanctions databases.',
    categoryLabel: 'AML & Sanctions',
    validationRules: ['WorldCheck / Dow Jones AML API sync operational'],
    affectedModules: ['Compliance Engine', 'User Management']
  },
  {
    id: 28,
    name: 'Annual Re-KYC Cycle (Days)',
    key: 'compliance.re_kyc_period',
    module: 'Compliance',
    dataType: 'Number',
    currentValue: '365',
    defaultValue: '365',
    minValue: '180',
    maxValue: '730',
    status: 'Active',
    lastUpdated: '18 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Days between mandatory periodic identity documentation refreshes.',
    categoryLabel: 'KYC Lifecycle',
    validationRules: ['PBI / SEBI high-risk investor compliance rule'],
    affectedModules: ['Compliance Engine', 'Notification Engine']
  },
  {
    id: 29,
    name: 'Automated Suspicious Activity Report',
    key: 'compliance.auto_sar_filing',
    module: 'Compliance',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '15 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Auto-generates draft SAR reports for FIU-IND upon unusual volume spikes.',
    categoryLabel: 'FIU Reporting',
    validationRules: ['Requires Principal Compliance Officer review before push'],
    affectedModules: ['Compliance Engine', 'Audit Logs']
  },
  {
    id: 30,
    name: 'WhatsApp Trade Confirmations',
    key: 'notification.whatsapp_enabled',
    module: 'Notifications',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'False',
    status: 'Active',
    lastUpdated: '12 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Sends real-time end-to-end encrypted trade execution summaries via WhatsApp Business API.',
    categoryLabel: 'Instant Messaging',
    validationRules: ['Meta Business Manager template approval mandatory'],
    affectedModules: ['Notification Engine', 'Meta Gateway']
  },
  {
    id: 31,
    name: 'Push Notification Alerts',
    key: 'notification.push_enabled',
    module: 'Notifications',
    dataType: 'Boolean',
    currentValue: 'False',
    defaultValue: 'False',
    status: 'Inactive',
    lastUpdated: '08 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Web push notifications for incoming counter-offers and price triggers.',
    categoryLabel: 'Browser Alerts',
    validationRules: ['VAPID public key setup required'],
    affectedModules: ['Notification Engine', 'Web Worker']
  },
  {
    id: 32,
    name: 'Database Backup Frequency (Hours)',
    key: 'system.db_backup_interval',
    module: 'System',
    dataType: 'Number',
    currentValue: '6',
    defaultValue: '12',
    minValue: '1',
    maxValue: '24',
    status: 'Active',
    lastUpdated: '05 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'System',
    description: 'Interval between point-in-time PostgreSQL snapshot captures to encrypted cold storage.',
    categoryLabel: 'Disaster Recovery',
    validationRules: ['Stored across 3 availability zones with AES-256 encryption'],
    affectedModules: ['Database Manager', 'Infrastructure']
  },
  {
    id: 33,
    name: 'System Log Retention (Days)',
    key: 'system.log_retention_days',
    module: 'System',
    dataType: 'Number',
    currentValue: '365',
    defaultValue: '180',
    minValue: '90',
    maxValue: '2555',
    status: 'Active',
    lastUpdated: '01 Jun 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Audit log storage duration in compliance with SEBI regulatory archives.',
    categoryLabel: 'Audit Archives',
    validationRules: ['Immutable WORM storage compliance mandatory'],
    affectedModules: ['Audit & Activity Logs', 'System Monitor']
  },
  {
    id: 34,
    name: 'External Bloomberg Data Sync',
    key: 'integrations.bloomberg_sync',
    module: 'Integrations',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'False',
    status: 'Active',
    lastUpdated: '28 May 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Real-time market reference valuation sync via Bloomberg Terminal API.',
    categoryLabel: 'Market Data Feed',
    validationRules: ['Valid Bloomberg B-PIPE enterprise connection active'],
    affectedModules: ['Valuation Engine', 'Analytics']
  },
  {
    id: 35,
    name: 'NSDL Demat Depository Sync',
    key: 'integrations.nsdl_sync',
    module: 'Integrations',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '25 May 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    description: 'Direct STP integration for secondary share transfers into NSDL accounts.',
    categoryLabel: 'Depository Gateway',
    validationRules: ['Digital certificate signed and whitelisted with NSDL gateway'],
    affectedModules: ['Settlement Engine', 'Share Transfer']
  },
  {
    id: 36,
    name: 'DocuSign Legal Contract Sync',
    key: 'integrations.docusign_sync',
    module: 'Integrations',
    dataType: 'Boolean',
    currentValue: 'True',
    defaultValue: 'True',
    status: 'Active',
    lastUpdated: '20 May 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    description: 'Automated bilateral share purchase agreement signing via DocuSign eSign API.',
    categoryLabel: 'Digital Signatures',
    validationRules: ['OAuth2 integration token healthy', 'Adheres to IT Act 2000 digital sign standard'],
    affectedModules: ['Trade Agreement', 'Escrow Engine']
  }
];

const initialChangeLogs: ConfigurationChangeLog[] = [
  {
    id: 1,
    dateTime: '31 Aug 2026 04:15 PM',
    settingName: 'Max Trade Limit',
    oldValue: '₹5,00,00,000',
    newValue: '₹10,00,00,000',
    updatedBy: 'Priya Mehta'
  },
  {
    id: 2,
    dateTime: '28 Aug 2026 11:20 AM',
    settingName: 'KYC Mandatory',
    oldValue: 'False',
    newValue: 'True',
    updatedBy: 'Admin User'
  },
  {
    id: 3,
    dateTime: '25 Aug 2026 10:05 AM',
    settingName: 'Session Timeout',
    oldValue: '15',
    newValue: '30',
    updatedBy: 'Priya Mehta'
  },
  {
    id: 4,
    dateTime: '20 Aug 2026 03:12 PM',
    settingName: 'Password Expiry',
    oldValue: '60',
    newValue: '90',
    updatedBy: 'System'
  },
  {
    id: 5,
    dateTime: '18 Aug 2026 09:45 AM',
    settingName: 'Email Notifications',
    oldValue: 'False',
    newValue: 'True',
    updatedBy: 'Admin User'
  }
];

const SystemSettings: React.FC = () => {
  // State management
  const [settings, setSettings] = useState<SystemSettingItem[]>(initialSettingsData);
  const [changeLogs, setChangeLogs] = useState<ConfigurationChangeLog[]>(initialChangeLogs);

  const mapSetting = (s: any): SystemSettingItem => ({
    id: s.number || Number(s.id) || 1,
    name: s.settingName || s.name || '',
    key: s.settingKey || s.key || '',
    description: s.description || 'Configured system setting parameter',
    module: (s.module || 'System') as any,
    currentValue: s.currentValue || '',
    defaultValue: s.defaultValue || s.currentValue || '',
    dataType: (s.dataType || 'Text') as any,
    status: (s.status || 'Active') as any,
    isSecret: s.isSecret ?? false,
    requiresRestart: s.requiresRestart ?? false,
    allowedValues: s.allowedValues || '',
    lastUpdated: s.lastUpdated || 'Today',
    createdOn: s.createdOn || '01 Jan 2026, 10:00 AM',
    createdBy: s.createdBy || 'Admin User',
    updatedBy: s.updatedBy || 'Admin User',
    categoryLabel: s.categoryLabel || 'General',
    validationRules: s.validationRules || [],
    affectedModules: s.affectedModules || [],
    historyCount: s.historyCount ?? 3
  });

  const [selectedSettingId, setSelectedSettingId] = useState<number | null>(null);

  useEffect(() => {
    adminSystemApi.getSystemSettings().then((data: any) => {
      const items = data?.settings;
      if (items && Array.isArray(items) && items.length > 0) {
        const mapped = items.map(mapSetting);
        setSettings(mapped);
      }
    }).catch(err => console.error('Failed to fetch system settings:', err));
  }, []);

  // Navigation & Filter Tabs
  const [activeTab, setActiveTab] = useState<string>('All Settings');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedDataType, setSelectedDataType] = useState<string>('All Data Types');
  const [selectedSubsidiary, setSelectedSubsidiary] = useState<string>('Atirath Holdings');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Drawer Tab (Details / Change History / Affected Modules)
  const [drawerTab, setDrawerTab] = useState<'Details' | 'Change History' | 'Affected Modules'>('Details');

  // Popup menu state
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingSetting, setEditingSetting] = useState<SystemSettingItem | null>(null);

  // Form state for Add Setting
  const [newSetting, setNewSetting] = useState({
    name: '',
    key: '',
    module: 'General' as SystemSettingItem['module'],
    dataType: 'Text' as SystemSettingItem['dataType'],
    currentValue: '',
    defaultValue: '',
    description: '',
    categoryLabel: 'General Setting',
    status: 'Active' as SystemSettingItem['status'],
    validationRule1: 'Must not be empty',
    validationRule2: 'Applies to all platform users'
  });

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter logic
  const filteredSettings = useMemo(() => {
    return settings.filter(item => {
      // Tab filter
      if (activeTab !== 'All Settings' && item.module !== activeTab) {
        return false;
      }
      // Module dropdown filter
      if (selectedModule !== 'All Modules' && item.module !== selectedModule) {
        return false;
      }
      // Status dropdown filter
      if (selectedStatus !== 'All Status' && item.status !== selectedStatus) {
        return false;
      }
      // Data type filter
      if (selectedDataType !== 'All Data Types' && item.dataType !== selectedDataType) {
        return false;
      }
      // Search term filter
      if (searchTerm.trim() !== '') {
        const query = (searchTerm || '').toLowerCase();
        const matchName = (item.name || (item as any).settingName || '')?.toLowerCase().includes(query);
        const matchKey = (item.key || (item as any).settingKey || '')?.toLowerCase().includes(query);
        const matchDesc = (item.description || '')?.toLowerCase().includes(query);
        const matchVal = (item.currentValue || '')?.toLowerCase().includes(query);
        if (!matchName && !matchKey && !matchDesc && !matchVal) {
          return false;
        }
      }
      return true;
    });
  }, [settings, activeTab, selectedModule, selectedStatus, selectedDataType, searchTerm]);

  // Pagination calculation
  const totalItems = filteredSettings.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const paginatedSettings = filteredSettings.slice(startIndex, startIndex + itemsPerPage);

  // Selected setting object
  const selectedSetting = useMemo(() => {
    if (!selectedSettingId) return null;
    return settings.find(s => s.id === selectedSettingId) || null;
  }, [settings, selectedSettingId]);

  // KPI Calculations
  const totalSettingsCount = settings.length;
  const activeSettingsCount = settings.filter(s => s.status === 'Active').length;
  const disabledSettingsCount = settings.filter(s => s.status === 'Inactive').length;
  const uniqueModulesCount = new Set(settings.map(s => s.module)).size;

  // Donut chart counts by module
  const moduleCounts = useMemo(() => {
    const counts: Record<string, number> = {
      General: 0,
      Security: 0,
      Trading: 0,
      Settlement: 0,
      Compliance: 0,
      Integrations: 0,
      Notifications: 0,
      System: 0
    };
    settings.forEach(s => {
      if (counts[s.module] !== undefined) {
        counts[s.module]++;
      }
    });
    return counts;
  }, [settings]);

  // Handlers
  const handleRowClick = (setting: SystemSettingItem) => {
    setSelectedSettingId(setting.id);
  };

  const handleCloseDetails = () => {
    setSelectedSettingId(null);
  };

  const handleToggleStatus = (setting: SystemSettingItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus: 'Active' | 'Inactive' = setting.status === 'Active' ? 'Inactive' : 'Active';
    const updated = settings.map(s => s.id === setting.id ? { ...s, status: newStatus, lastUpdated: 'Today' } : s);
    setSettings(updated);

    // Log change
    const newLog: ConfigurationChangeLog = {
      id: Date.now(),
      dateTime: 'Just now',
      settingName: setting.name,
      oldValue: setting.status,
      newValue: newStatus,
      updatedBy: 'Admin User'
    };
    setChangeLogs([newLog, ...changeLogs.slice(0, 4)]);
    setOpenMenuId(null);
    showToast(`Setting "${setting.name}" status updated to ${newStatus}`);
  };

  const handleOpenEdit = (setting: SystemSettingItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingSetting({ ...setting });
    setIsEditModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSetting) return;

    const oldSetting = settings.find(s => s.id === editingSetting.id);
    const updated = settings.map(s => s.id === editingSetting.id ? { ...editingSetting, lastUpdated: 'Today' } : s);
    setSettings(updated);

    if (oldSetting && oldSetting.currentValue !== editingSetting.currentValue) {
      const newLog: ConfigurationChangeLog = {
        id: Date.now(),
        dateTime: 'Just now',
        settingName: editingSetting.name,
        oldValue: oldSetting.currentValue,
        newValue: editingSetting.currentValue,
        updatedBy: 'Admin User'
      };
      setChangeLogs([newLog, ...changeLogs.slice(0, 4)]);
    }

    setIsEditModalOpen(false);
    showToast(`Setting "${editingSetting.name}" saved successfully`);
  };

  const handleCloneSetting = (setting: SystemSettingItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const clonedId = Math.max(...settings.map(s => s.id)) + 1;
    const cloned: SystemSettingItem = {
      ...setting,
      id: clonedId,
      name: `${setting.name} (Copy)`,
      key: `${setting.key}_copy`,
      lastUpdated: 'Today',
      createdOn: 'Today, 12:00 PM',
      createdBy: 'Admin User',
      updatedBy: 'Admin User'
    };
    setSettings([cloned, ...settings]);
    setSelectedSettingId(cloned.id);
    setOpenMenuId(null);
    showToast(`Setting "${cloned.name}" created via clone`);
  };

  const handleCreateSetting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetting.name.trim() || !newSetting.key.trim()) return;

    const newId = Math.max(...settings.map(s => s.id)) + 1;
    const rules = [newSetting.validationRule1, newSetting.validationRule2].filter(Boolean);

    const created: SystemSettingItem = {
      id: newId,
      name: newSetting.name,
      key: newSetting.key,
      module: newSetting.module,
      dataType: newSetting.dataType,
      currentValue: newSetting.currentValue || newSetting.defaultValue || 'Default',
      defaultValue: newSetting.defaultValue || newSetting.currentValue || 'Default',
      status: newSetting.status,
      lastUpdated: 'Today',
      createdOn: 'Today, 12:00 PM',
      createdBy: 'Admin User',
      updatedBy: 'Admin User',
      description: newSetting.description || `${newSetting.name} configuration parameter`,
      categoryLabel: newSetting.categoryLabel || `${newSetting.module} Parameter`,
      validationRules: rules.length > 0 ? rules : ['Standard format validation'],
      affectedModules: [newSetting.module, 'Platform Engine']
    };

    setSettings([created, ...settings]);
    setSelectedSettingId(created.id);
    setIsAddModalOpen(false);
    showToast(`New setting "${created.name}" created successfully`);

    // Reset form
    setNewSetting({
      name: '',
      key: '',
      module: 'General',
      dataType: 'Text',
      currentValue: '',
      defaultValue: '',
      description: '',
      categoryLabel: 'General Setting',
      status: 'Active',
      validationRule1: 'Must not be empty',
      validationRule2: 'Applies to all platform users'
    });
  };

  // Helper for module badge class
  const getModuleBadgeClass = (module: string) => {
    switch ((module || "").toLowerCase()) {
      case 'general': return 'general';
      case 'system': return 'system';
      case 'trading': return 'trading';
      case 'settlement': return 'settlement';
      case 'compliance': return 'compliance';
      case 'security': return 'security';
      case 'notifications': return 'notifications';
      default: return 'general';
    }
  };

  return (
    <div className="ss-page-container">
      <Header />

      <div className="ss-page-content">
        {/* Header Section */}
        <div className="ss-header-section">
          <div className="ss-title-area">
            <h1 className="ss-page-title">System Settings</h1>
            <p className="ss-page-subtitle">Configure and manage platform-wide settings, integrations and system parameters.</p>
          </div>

          <div className="ss-header-actions">
            <select
              className="ss-company-select"
              value={selectedSubsidiary}
              onChange={(e) => setSelectedSubsidiary(e.target.value)}
            >
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Securities Ltd">Atirath Securities Ltd</option>
              <option value="FinTech Subsidiary Corp">FinTech Subsidiary Corp</option>
              <option value="Global Escrow Partners">Global Escrow Partners</option>
            </select>

            <button
              className="ss-create-btn"
              onClick={() => setIsAddModalOpen(true)}
            >
              <Plus size={14} />
              <span>Add Setting</span>
            </button>
          </div>
        </div>

        {/* Top 4 KPI Metric Cards */}
        <div className="ss-kpi-grid">
          <div className="ss-kpi-card">
            <div className="ss-kpi-icon-wrap blue">
              <Settings size={20} />
            </div>
            <div className="ss-kpi-details">
              <span className="ss-kpi-title">Total Settings</span>
              <span className="ss-kpi-value">{totalSettingsCount}</span>
              <span className="ss-kpi-trend positive">
                <TrendingUp size={11} />
                +12% vs last quarter
              </span>
            </div>
          </div>

          <div className="ss-kpi-card">
            <div className="ss-kpi-icon-wrap green">
              <CheckCircle2 size={20} />
            </div>
            <div className="ss-kpi-details">
              <span className="ss-kpi-title">Active Settings</span>
              <span className="ss-kpi-value">{activeSettingsCount}</span>
              <span className="ss-kpi-trend positive">
                <TrendingUp size={11} />
                +20% vs last quarter
              </span>
            </div>
          </div>

          <div className="ss-kpi-card">
            <div className="ss-kpi-icon-wrap red">
              <PauseCircle size={20} />
            </div>
            <div className="ss-kpi-details">
              <span className="ss-kpi-title">Disabled Settings</span>
              <span className="ss-kpi-value">{disabledSettingsCount}</span>
              <span className="ss-kpi-trend negative">
                <TrendingDown size={11} />
                -25% vs last quarter
              </span>
            </div>
          </div>

          <div className="ss-kpi-card">
            <div className="ss-kpi-icon-wrap purple">
              <Layers size={20} />
            </div>
            <div className="ss-kpi-details">
              <span className="ss-kpi-title">Configuration Modules</span>
              <span className="ss-kpi-value">{uniqueModulesCount}</span>
              <span className="ss-kpi-trend positive">
                <TrendingUp size={11} />
                +14% vs last quarter
              </span>
            </div>
          </div>
        </div>

        {/* 9 Filter Tabs */}
        <div className="ss-tabs-container">
          <button
            className={`ss-tab-btn ${activeTab === 'All Settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('All Settings'); setCurrentPage(1); }}
          >
            <Monitor size={13} />
            All Settings
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'General' ? 'active' : ''}`}
            onClick={() => { setActiveTab('General'); setCurrentPage(1); }}
          >
            <Sliders size={13} />
            General
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Security' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Security'); setCurrentPage(1); }}
          >
            <ShieldCheck size={13} />
            Security
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Trading' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Trading'); setCurrentPage(1); }}
          >
            <ArrowLeftRight size={13} />
            Trading
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Settlement' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Settlement'); setCurrentPage(1); }}
          >
            <Wallet size={13} />
            Settlement
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Compliance' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Compliance'); setCurrentPage(1); }}
          >
            <UserCheck size={13} />
            Compliance
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Integrations' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Integrations'); setCurrentPage(1); }}
          >
            <Cpu size={13} />
            Integrations
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'Notifications' ? 'active' : ''}`}
            onClick={() => { setActiveTab('Notifications'); setCurrentPage(1); }}
          >
            <Bell size={13} />
            Notifications
          </button>
          <button
            className={`ss-tab-btn ${activeTab === 'System' ? 'active' : ''}`}
            onClick={() => { setActiveTab('System'); setCurrentPage(1); }}
          >
            <Server size={13} />
            System
          </button>
        </div>

        {/* Real-time Search and Filter Controls */}
        <div className="ss-controls-bar">
          <div className="ss-search-wrap">
            <Search size={14} className="ss-search-icon" />
            <input
              type="text"
              className="ss-search-input"
              placeholder="Search by setting name, key, description..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>

          <select
            className="ss-filter-select"
            value={selectedModule}
            onChange={(e) => { setSelectedModule(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Modules">All Modules</option>
            <option value="General">General</option>
            <option value="Security">Security</option>
            <option value="Trading">Trading</option>
            <option value="Settlement">Settlement</option>
            <option value="Compliance">Compliance</option>
            <option value="Integrations">Integrations</option>
            <option value="Notifications">Notifications</option>
            <option value="System">System</option>
          </select>

          <select
            className="ss-filter-select"
            value={selectedStatus}
            onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            className="ss-filter-select"
            value={selectedDataType}
            onChange={(e) => { setSelectedDataType(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Data Types">All Data Types</option>
            <option value="Text">Text</option>
            <option value="Number">Number</option>
            <option value="Boolean">Boolean</option>
            <option value="Dropdown">Dropdown</option>
            <option value="Email">Email</option>
          </select>
        </div>

        {/* Main Grid: Left Table & Right Details Drawer */}
        <div className={`ss-main-grid ${selectedSetting ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="ss-table-card">
            <div className="ss-table-wrap">
              <table className="ss-table">
                <thead>
                  <tr>
                    <th className="ss-col-id">#</th>
                    <th className="ss-col-name">Setting Name</th>
                    <th className="ss-col-key">Setting Key</th>
                    <th className="ss-col-module">Module</th>
                    <th className="ss-col-type">Data Type</th>
                    <th className="ss-col-value">Current Value</th>
                    <th className="ss-col-status">Status</th>
                    <th className="ss-col-date">Last Updated</th>
                    <th className="ss-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSettings.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                        No settings found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedSettings.map((item) => {
                      const isSelected = selectedSettingId === item.id;
                      return (
                        <tr
                          key={item.id}
                          className={isSelected ? 'selected' : ''}
                          onClick={() => handleRowClick(item)}
                        >
                          <td className="ss-col-id" style={{ color: '#64748b', fontWeight: 600 }}>{item.id}</td>
                          <td className="ss-col-name">
                            <span className="ss-name-cell" title={item.name}>
                              {item.name}
                            </span>
                          </td>
                          <td className="ss-col-key">
                            <span className="ss-key-cell" title={item.key}>
                              {item.key}
                            </span>
                          </td>
                          <td className="ss-col-module">
                            <span className={`ss-module-badge ${getModuleBadgeClass(item.module)}`}>
                              {item.module}
                            </span>
                          </td>
                          <td className="ss-col-type">{item.dataType}</td>
                          <td className="ss-col-value" title={item.currentValue} style={{ fontWeight: 500 }}>
                            {item.currentValue}
                          </td>
                          <td className="ss-col-status">
                            <span className={`ss-status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                              <span className="ss-status-dot" />
                              {item.status}
                            </span>
                          </td>
                          <td className="ss-col-date" style={{ color: '#64748b' }}>{item.lastUpdated}</td>
                          <td className="ss-col-actions" style={{ position: 'relative' }}>
                            <button
                              className="ss-action-menu-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId(openMenuId === item.id ? null : item.id);
                              }}
                              title="Actions"
                            >
                              <MoreVertical size={13} />
                            </button>

                            {openMenuId === item.id && (
                              <div className="ss-actions-popup" onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="ss-actions-popup-item"
                                  onClick={() => handleOpenEdit(item)}
                                >
                                  <Edit size={12} />
                                  Edit Setting
                                </button>
                                <button
                                  className="ss-actions-popup-item"
                                  onClick={() => handleCloneSetting(item)}
                                >
                                  <Copy size={12} />
                                  Clone Setting
                                </button>
                                <button
                                  className={`ss-actions-popup-item ${item.status === 'Active' ? 'danger' : ''}`}
                                  onClick={() => handleToggleStatus(item)}
                                >
                                  <Ban size={12} />
                                  {item.status === 'Active' ? 'Deactivate' : 'Activate'}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="ss-pagination-footer">
              <div>
                Showing {totalItems === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} settings
              </div>

              <div className="ss-pagination-controls">
                <button
                  className="ss-page-btn"
                  disabled={validCurrentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  title="Previous Page"
                >
                  <ChevronLeft size={13} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`ss-page-btn ${validCurrentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  className="ss-page-btn"
                  disabled={validCurrentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  title="Next Page"
                >
                  <ChevronRight size={13} />
                </button>

                <select
                  className="ss-per-page-select"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Setting Details Drawer */}
          {selectedSetting && (
            <div className="ss-details-card">
              <div className="ss-details-header">
                <span className="ss-details-title">Setting Details</span>
                <button
                  className="ss-details-close-btn"
                  onClick={handleCloseDetails}
                  title="Close Details"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Selected Banner */}
              <div className="ss-details-banner">
                <div className="ss-details-avatar">
                  <Settings size={18} />
                </div>
                <div className="ss-details-banner-info">
                  <div className="ss-details-name-row">
                    <span className="name">{selectedSetting.name}</span>
                    <span className={`ss-status-badge ${selectedSetting.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="ss-status-dot" />
                      {selectedSetting.status}
                    </span>
                  </div>
                  <span className="cat-text">{selectedSetting.categoryLabel}</span>
                  <span className="desc-text" title={selectedSetting.description}>{selectedSetting.description}</span>
                </div>
              </div>

              {/* Drawer Tabs */}
              <div className="ss-drawer-tabs">
                <button
                  className={`ss-drawer-tab-btn ${drawerTab === 'Details' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('Details')}
                >
                  Details
                </button>
                <button
                  className={`ss-drawer-tab-btn ${drawerTab === 'Change History' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('Change History')}
                >
                  Change History
                </button>
                <button
                  className={`ss-drawer-tab-btn ${drawerTab === 'Affected Modules' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('Affected Modules')}
                >
                  Affected Modules
                </button>
              </div>

              {/* Drawer Content */}
              <div className="ss-drawer-content">
                {drawerTab === 'Details' && (
                  <>
                    {/* Basic Information Section */}
                    <div className="ss-drawer-section">
                      <div className="ss-section-title">
                        <FileText size={12} color="#1d4ed8" />
                        <span>Basic Information</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Setting Key</span>
                        <span className="ss-info-val" style={{ fontFamily: 'monospace' }}>{selectedSetting.key}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Setting Name</span>
                        <span className="ss-info-val">{selectedSetting.name}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Module</span>
                        <span className="ss-info-val">{selectedSetting.module}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Data Type</span>
                        <span className="ss-info-val">{selectedSetting.dataType}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Current Value</span>
                        <span className="ss-info-val" style={{ color: '#1d4ed8', fontWeight: 700 }}>{selectedSetting.currentValue}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Default Value</span>
                        <span className="ss-info-val">{selectedSetting.defaultValue}</span>
                      </div>
                      {selectedSetting.minValue && (
                        <div className="ss-info-row">
                          <span className="ss-info-label">Minimum Value</span>
                          <span className="ss-info-val">{selectedSetting.minValue}</span>
                        </div>
                      )}
                      {selectedSetting.maxValue && (
                        <div className="ss-info-row">
                          <span className="ss-info-label">Maximum Value</span>
                          <span className="ss-info-val">{selectedSetting.maxValue}</span>
                        </div>
                      )}
                      <div className="ss-info-row">
                        <span className="ss-info-label">Status</span>
                        <span className="ss-info-val">
                          <span className={`ss-status-badge ${selectedSetting.status === 'Active' ? 'active' : 'inactive'}`}>
                            <span className="ss-status-dot" />
                            {selectedSetting.status}
                          </span>
                        </span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Created On</span>
                        <span className="ss-info-val">{selectedSetting.createdOn}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Created By</span>
                        <span className="ss-info-val">{selectedSetting.createdBy}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Last Updated</span>
                        <span className="ss-info-val">{selectedSetting.lastUpdated}</span>
                      </div>
                      <div className="ss-info-row">
                        <span className="ss-info-label">Updated By</span>
                        <span className="ss-info-val">{selectedSetting.updatedBy}</span>
                      </div>
                    </div>

                    {/* Validation Rules Section */}
                    <div className="ss-drawer-section">
                      <div className="ss-section-title">
                        <ShieldCheck size={12} color="#10b981" />
                        <span>Validation Rules</span>
                      </div>
                      <div className="ss-rules-list">
                        {selectedSetting.validationRules.map((rule, idx) => (
                          <div key={idx} className="ss-rule-item">
                            <Check size={12} className="ss-rule-check" />
                            <span>{rule}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Affected Modules Section */}
                    <div className="ss-drawer-section">
                      <div className="ss-section-title">
                        <Layers size={12} color="#2563eb" />
                        <span>Affected Modules</span>
                      </div>
                      <div className="ss-affected-modules-wrap">
                        {selectedSetting.affectedModules.map((mod, idx) => (
                          <span key={idx} className="ss-affected-badge">
                            {mod}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Change History' && (
                  <div className="ss-drawer-section">
                    <div className="ss-section-title">
                      <Clock size={12} color="#1d4ed8" />
                      <span>Audit Trail &amp; Modifications</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                      <div style={{ fontSize: '9.5px', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px', borderLeft: '3px solid #2563eb' }}>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>Value updated to {selectedSetting.currentValue}</div>
                        <div style={{ color: '#64748b', fontSize: '8.5px', marginTop: '2px' }}>{selectedSetting.lastUpdated} by {selectedSetting.updatedBy}</div>
                      </div>
                      <div style={{ fontSize: '9.5px', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px', borderLeft: '3px solid #94a3b8' }}>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>Initial setting registered with default {selectedSetting.defaultValue}</div>
                        <div style={{ color: '#64748b', fontSize: '8.5px', marginTop: '2px' }}>{selectedSetting.createdOn} by {selectedSetting.createdBy}</div>
                      </div>
                    </div>
                  </div>
                )}

                {drawerTab === 'Affected Modules' && (
                  <div className="ss-drawer-section">
                    <div className="ss-section-title">
                      <Layers size={12} color="#2563eb" />
                      <span>System Dependencies</span>
                    </div>
                    <p style={{ fontSize: '9.5px', color: '#64748b', margin: '4px 0 8px 0' }}>
                      Modifying this parameter triggers cache invalidation across the following microservices:
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedSetting.affectedModules.map((mod, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#f1f5f9', borderRadius: '6px', fontSize: '9.5px' }}>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{mod}</span>
                          <span style={{ color: '#10b981', fontWeight: 600, fontSize: '9px' }}>Synchronized</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons in Drawer */}
              <div className="ss-drawer-actions-grid">
                <button
                  className="ss-drawer-btn primary"
                  onClick={() => handleOpenEdit(selectedSetting)}
                >
                  <Edit size={12} />
                  <span>Edit Setting</span>
                </button>

                <button
                  className="ss-drawer-btn outline"
                  onClick={() => handleCloneSetting(selectedSetting)}
                >
                  <Copy size={12} />
                  <span>Clone Setting</span>
                </button>

                <button
                  className="ss-drawer-btn danger"
                  onClick={() => handleToggleStatus(selectedSetting)}
                >
                  <Ban size={12} />
                  <span>{selectedSetting.status === 'Active' ? 'Deactivate Setting' : 'Activate Setting'}</span>
                </button>

                <button
                  className="ss-drawer-btn outline"
                  onClick={() => {
                    showToast(`Exported configuration bundle for ${selectedSetting.name}`);
                  }}
                >
                  <MoreVertical size={12} />
                  <span>More Actions</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Row: 3 Analytics Cards */}
        <div className="ss-bottom-grid">
          {/* Card 1: Settings by Module Donut Chart */}
          <div className="ss-card">
            <div className="ss-card-header">
              <div className="ss-card-title">
                <PieChartIcon size={14} color="#1d4ed8" />
                <span>Settings by Module</span>
              </div>
            </div>

            <div className="ss-donut-wrapper">
              <div className="ss-donut-chart-container">
                <svg width="115" height="115" viewBox="0 0 115 115" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Total 36 items: circumference = 2 * PI * 38 = 238.76 */}
                  {/* General: 8/36 = 22.2% => strokeDasharray: 53.05 185.7 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="15"
                    strokeDasharray="53.05 185.7"
                    strokeDashoffset="0"
                  />
                  {/* Security: 6/36 = 16.7% => 39.8 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="15"
                    strokeDasharray="39.8 198.9"
                    strokeDashoffset="-53.05"
                  />
                  {/* Trading: 6/36 = 16.7% => 39.8 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="15"
                    strokeDasharray="39.8 198.9"
                    strokeDashoffset="-92.85"
                  />
                  {/* Settlement: 4/36 = 11.1% => 26.5 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#a855f7"
                    strokeWidth="15"
                    strokeDasharray="26.5 212.2"
                    strokeDashoffset="-132.65"
                  />
                  {/* Compliance: 4/36 = 11.1% => 26.5 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#06b6d4"
                    strokeWidth="15"
                    strokeDasharray="26.5 212.2"
                    strokeDashoffset="-159.15"
                  />
                  {/* Notifications: 4/36 = 11.1% => 26.5 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#ec4899"
                    strokeWidth="15"
                    strokeDasharray="26.5 212.2"
                    strokeDashoffset="-185.65"
                  />
                  {/* System: 4/36 = 11.1% => 26.5 */}
                  <circle
                    cx="57.5"
                    cy="57.5"
                    r="38"
                    fill="transparent"
                    stroke="#64748b"
                    strokeWidth="15"
                    strokeDasharray="26.5 212.2"
                    strokeDashoffset="-212.15"
                  />
                </svg>

                <div className="ss-donut-center-text">
                  <span className="total">{totalSettingsCount}</span>
                  <span className="label">Total Settings</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="ss-donut-legend">
                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#ef4444' }} />
                    <span className="ss-legend-label">General</span>
                  </div>
                  <span className="ss-legend-val">8 (22.2%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#3b82f6' }} />
                    <span className="ss-legend-label">Security</span>
                  </div>
                  <span className="ss-legend-val">6 (16.7%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#f59e0b' }} />
                    <span className="ss-legend-label">Trading</span>
                  </div>
                  <span className="ss-legend-val">6 (16.7%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#a855f7' }} />
                    <span className="ss-legend-label">Settlement</span>
                  </div>
                  <span className="ss-legend-val">4 (11.1%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#06b6d4' }} />
                    <span className="ss-legend-label">Compliance</span>
                  </div>
                  <span className="ss-legend-val">4 (11.1%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#ec4899' }} />
                    <span className="ss-legend-label">Notifications</span>
                  </div>
                  <span className="ss-legend-val">4 (11.1%)</span>
                </div>

                <div className="ss-legend-item">
                  <div className="ss-legend-left">
                    <span className="ss-legend-dot" style={{ backgroundColor: '#64748b' }} />
                    <span className="ss-legend-label">System</span>
                  </div>
                  <span className="ss-legend-val">4 (11.1%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Settings by Status */}
          <div className="ss-card">
            <div className="ss-card-header">
              <div className="ss-card-title">
                <BarChart2 size={14} color="#1d4ed8" />
                <span>Settings by Status</span>
              </div>
            </div>

            <div className="ss-bar-chart-list">
              <div className="ss-bar-item">
                <span className="ss-bar-name">Active</span>
                <div className="ss-bar-track">
                  <div
                    className="ss-bar-fill"
                    style={{
                      width: `${(activeSettingsCount / totalSettingsCount) * 100}%`,
                      backgroundColor: '#10b981'
                    }}
                  />
                </div>
                <span className="ss-bar-val">
                  {activeSettingsCount} ({((activeSettingsCount / totalSettingsCount) * 100).toFixed(1)}%)
                </span>
              </div>

              <div className="ss-bar-item">
                <span className="ss-bar-name">Inactive</span>
                <div className="ss-bar-track">
                  <div
                    className="ss-bar-fill"
                    style={{
                      width: `${(disabledSettingsCount / totalSettingsCount) * 100}%`,
                      backgroundColor: '#ef4444'
                    }}
                  />
                </div>
                <span className="ss-bar-val">
                  {disabledSettingsCount} ({((disabledSettingsCount / totalSettingsCount) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Recent Configuration Changes */}
          <div className="ss-card">
            <div className="ss-card-header">
              <div className="ss-card-title">
                <Clock size={14} color="#1d4ed8" />
                <span>Recent Configuration Changes</span>
              </div>
            </div>

            <table className="ss-changes-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Setting</th>
                  <th>Old Value</th>
                  <th>New Value</th>
                  <th>Updated By</th>
                </tr>
              </thead>
              <tbody>
                {changeLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ color: '#64748b', fontSize: '9px' }}>{log.dateTime}</td>
                    <td style={{ fontWeight: 600, color: '#1e40af' }}>{log.settingName}</td>
                    <td style={{ color: '#64748b', fontFamily: 'monospace' }}>{log.oldValue}</td>
                    <td style={{ color: '#10b981', fontWeight: 600, fontFamily: 'monospace' }}>{log.newValue}</td>
                    <td style={{ color: '#475569' }}>{log.updatedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Setting Modal */}
      {isAddModalOpen && (
        <div className="ss-modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="ss-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="ss-modal-header">
              <h3>Add New System Setting</h3>
              <button
                className="ss-details-close-btn"
                onClick={() => setIsAddModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateSetting}>
              <div className="ss-modal-body">
                <div className="ss-form-group">
                  <label>Setting Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Settlement Cutoff Time"
                    value={newSetting.name}
                    onChange={(e) => setNewSetting({ ...newSetting, name: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Setting Key *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., settlement.cutoff_time"
                    value={newSetting.key}
                    onChange={(e) => setNewSetting({ ...newSetting, key: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Module *</label>
                  <select
                    value={newSetting.module}
                    onChange={(e) => setNewSetting({ ...newSetting, module: e.target.value as any })}
                  >
                    <option value="General">General</option>
                    <option value="Security">Security</option>
                    <option value="Trading">Trading</option>
                    <option value="Settlement">Settlement</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Integrations">Integrations</option>
                    <option value="Notifications">Notifications</option>
                    <option value="System">System</option>
                  </select>
                </div>

                <div className="ss-form-group">
                  <label>Data Type *</label>
                  <select
                    value={newSetting.dataType}
                    onChange={(e) => setNewSetting({ ...newSetting, dataType: e.target.value as any })}
                  >
                    <option value="Text">Text</option>
                    <option value="Number">Number</option>
                    <option value="Boolean">Boolean</option>
                    <option value="Dropdown">Dropdown</option>
                    <option value="Email">Email</option>
                  </select>
                </div>

                <div className="ss-form-group">
                  <label>Current Value *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 17:00 IST"
                    value={newSetting.currentValue}
                    onChange={(e) => setNewSetting({ ...newSetting, currentValue: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Default Value *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 15:30 IST"
                    value={newSetting.defaultValue}
                    onChange={(e) => setNewSetting({ ...newSetting, defaultValue: e.target.value })}
                  />
                </div>

                <div className="ss-form-group full-width">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    placeholder="Detailed explanation of what this parameter controls..."
                    value={newSetting.description}
                    onChange={(e) => setNewSetting({ ...newSetting, description: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Validation Rule 1</label>
                  <input
                    type="text"
                    placeholder="e.g., Must follow 24-hr format"
                    value={newSetting.validationRule1}
                    onChange={(e) => setNewSetting({ ...newSetting, validationRule1: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Validation Rule 2</label>
                  <input
                    type="text"
                    placeholder="e.g., Applies to intraday trading"
                    value={newSetting.validationRule2}
                    onChange={(e) => setNewSetting({ ...newSetting, validationRule2: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Status</label>
                  <select
                    value={newSetting.status}
                    onChange={(e) => setNewSetting({ ...newSetting, status: e.target.value as any })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="ss-modal-footer">
                <button
                  type="button"
                  className="ss-btn-cancel"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ss-btn-submit">
                  Save Setting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Setting Modal */}
      {isEditModalOpen && editingSetting && (
        <div className="ss-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="ss-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="ss-modal-header">
              <h3>Edit System Setting: {editingSetting.name}</h3>
              <button
                className="ss-details-close-btn"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="ss-modal-body">
                <div className="ss-form-group">
                  <label>Setting Name</label>
                  <input
                    type="text"
                    required
                    value={editingSetting.name}
                    onChange={(e) => setEditingSetting({ ...editingSetting, name: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Setting Key</label>
                  <input
                    type="text"
                    readOnly
                    style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
                    value={editingSetting.key}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Current Value *</label>
                  <input
                    type="text"
                    required
                    value={editingSetting.currentValue}
                    onChange={(e) => setEditingSetting({ ...editingSetting, currentValue: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Default Value</label>
                  <input
                    type="text"
                    value={editingSetting.defaultValue}
                    onChange={(e) => setEditingSetting({ ...editingSetting, defaultValue: e.target.value })}
                  />
                </div>

                <div className="ss-form-group">
                  <label>Status</label>
                  <select
                    value={editingSetting.status}
                    onChange={(e) => setEditingSetting({ ...editingSetting, status: e.target.value as any })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="ss-form-group">
                  <label>Category Subtitle</label>
                  <input
                    type="text"
                    value={editingSetting.categoryLabel}
                    onChange={(e) => setEditingSetting({ ...editingSetting, categoryLabel: e.target.value })}
                  />
                </div>

                <div className="ss-form-group full-width">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={editingSetting.description}
                    onChange={(e) => setEditingSetting({ ...editingSetting, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="ss-modal-footer">
                <button
                  type="button"
                  className="ss-btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ss-btn-submit">
                  Update Setting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="ss-toast">
          <CheckCircle2 size={15} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default SystemSettings;
