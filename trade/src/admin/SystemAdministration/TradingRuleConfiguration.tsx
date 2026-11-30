import React, { useState, useMemo, useEffect } from 'react';
import { adminSystemApi } from '../adminApi';
import { 
  Settings, 
  CheckCircle, 
  PauseCircle, 
  AlertTriangle, 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  X, 
  ShieldCheck, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Edit, 
  Copy, 
  Ban, 
  PieChart as PieChartIcon, 
  BarChart2, 
  Layers, 
  CheckCircle2,
  Sliders,
  Clock
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/TradingRuleConfiguration.css';

export interface TradingRuleItem {
  id: number;
  ruleId: string;
  name: string;
  category: 'Trading Limit' | 'Risk Management' | 'Compliance' | 'Market Rule' | 'Custom Rule';
  type: string;
  description: string;
  status: 'Active' | 'Inactive';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  lastUpdated: string;
  createdOn: string;
  createdBy: string;
  updatedBy: string;
  limitType: string;
  maxValue: string;
  currency: string;
  appliesTo: string;
  overrideAllowed: boolean;
  alertThreshold: string;
  autoBlock: boolean;
  conditions: string[];
  affectedModules?: string[];
}

const initialRules: TradingRuleItem[] = [
  {
    id: 1,
    ruleId: 'TRD-001',
    name: 'Trade Value Limit',
    category: 'Trading Limit',
    type: 'Threshold',
    description: 'Max trade value per transaction',
    status: 'Active',
    priority: 'High',
    lastUpdated: '15 Sep 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    limitType: 'Per Transaction',
    maxValue: '₹10,00,000',
    currency: 'INR',
    appliesTo: 'All Users',
    overrideAllowed: false,
    alertThreshold: '80%',
    autoBlock: true,
    conditions: [
      'User must be KYC verified',
      'Counterparty rating >= Minimum',
      'Instrument must be eligible',
      'Within trading hours'
    ],
    affectedModules: ['Trade Execution', 'Order Booking', 'Settlement Engine']
  },
  {
    id: 2,
    ruleId: 'TRD-002',
    name: 'Position Limit',
    category: 'Trading Limit',
    type: 'Threshold',
    description: 'Max open position per user',
    status: 'Active',
    priority: 'High',
    lastUpdated: '14 Sep 2026',
    createdOn: '02 Jan 2026, 11:15 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    limitType: 'Aggregate Open Position',
    maxValue: '₹50,00,000',
    currency: 'INR',
    appliesTo: 'Retail Users',
    overrideAllowed: false,
    alertThreshold: '85%',
    autoBlock: true,
    conditions: [
      'Portfolio risk factor < 1.5',
      'Active trading account',
      'Collateral deposit verified'
    ],
    affectedModules: ['Portfolio Engine', 'Risk Management']
  },
  {
    id: 3,
    ruleId: 'RSK-001',
    name: 'Counterparty Rating',
    category: 'Risk Management',
    type: 'Validation',
    description: 'Minimum rating for counterparties',
    status: 'Active',
    priority: 'Medium',
    lastUpdated: '12 Sep 2026',
    createdOn: '05 Jan 2026, 09:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    limitType: 'Credit Rating Score',
    maxValue: 'BBB+ Minimum',
    currency: 'N/A',
    appliesTo: 'Corporate Counterparties',
    overrideAllowed: true,
    alertThreshold: '75%',
    autoBlock: false,
    conditions: [
      'External rating agency verified',
      'No credit default record in 12 months',
      'Audited balance sheet on file'
    ],
    affectedModules: ['Counterparty Onboarding', 'Risk Engine']
  },
  {
    id: 4,
    ruleId: 'MKT-001',
    name: 'Instrument Eligibility',
    category: 'Market Rule',
    type: 'Validation',
    description: 'Allowed instruments for trading',
    status: 'Active',
    priority: 'Medium',
    lastUpdated: '10 Sep 2026',
    createdOn: '08 Jan 2026, 02:00 PM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    limitType: 'Security Classification',
    maxValue: 'Equity & Preferred Only',
    currency: 'N/A',
    appliesTo: 'All Investors',
    overrideAllowed: false,
    alertThreshold: '90%',
    autoBlock: true,
    conditions: [
      'Listed subsidiary company shares',
      'Active depository share certificate',
      'Cap table lockup expired'
    ],
    affectedModules: ['Internal Market', 'Trading Terminal']
  },
  {
    id: 5,
    ruleId: 'MKT-002',
    name: 'Trading Hours',
    category: 'Market Rule',
    type: 'Time Based',
    description: 'Allowed trading time windows',
    status: 'Active',
    priority: 'High',
    lastUpdated: '09 Sep 2026',
    createdOn: '10 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    limitType: 'Execution Window',
    maxValue: '09:15 AM - 03:30 PM IST',
    currency: 'N/A',
    appliesTo: 'Market Wide',
    overrideAllowed: false,
    alertThreshold: '95%',
    autoBlock: true,
    conditions: [
      'Exchange clearing house open',
      'Settlement bank gateway online',
      'Regular market session active'
    ],
    affectedModules: ['Order Gateway', 'Market Engine']
  },
  {
    id: 6,
    ruleId: 'RSK-002',
    name: 'Price Deviation Check',
    category: 'Risk Management',
    type: 'Validation',
    description: 'Price deviation threshold',
    status: 'Inactive',
    priority: 'High',
    lastUpdated: '08 Sep 2026',
    createdOn: '12 Jan 2026, 04:45 PM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    limitType: 'Reference Price Band',
    maxValue: '± 5.0% Band',
    currency: 'Percentage',
    appliesTo: 'All Orders',
    overrideAllowed: true,
    alertThreshold: '70%',
    autoBlock: false,
    conditions: [
      'Previous closing price benchmark',
      'VWAP baseline verification',
      'High volatility buffer disabled'
    ],
    affectedModules: ['Order Validation', 'Price Feed Filter']
  },
  {
    id: 7,
    ruleId: 'TRD-003',
    name: 'Daily Trade Limit',
    category: 'Trading Limit',
    type: 'Threshold',
    description: 'Max daily trade value per user',
    status: 'Active',
    priority: 'Medium',
    lastUpdated: '07 Sep 2026',
    createdOn: '15 Jan 2026, 01:20 PM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    limitType: '24-Hour Cumulative Total',
    maxValue: '₹25,00,000',
    currency: 'INR',
    appliesTo: 'Individual Accounts',
    overrideAllowed: false,
    alertThreshold: '80%',
    autoBlock: true,
    conditions: [
      'Account tier standard limit',
      'Daily settlement clearance completed',
      'No open dispute tickets'
    ],
    affectedModules: ['User Ledger', 'Pre-Trade Check']
  },
  {
    id: 8,
    ruleId: 'CMP-001',
    name: 'KYC Verification',
    category: 'Compliance',
    type: 'Mandatory',
    description: 'KYC must be completed before trade',
    status: 'Active',
    priority: 'High',
    lastUpdated: '05 Sep 2026',
    createdOn: '20 Jan 2026, 11:00 AM',
    createdBy: 'Compliance Officer',
    updatedBy: 'Priya Mehta',
    limitType: 'Compliance Clearance',
    maxValue: 'Level 2 Full KYC',
    currency: 'N/A',
    appliesTo: 'All Participants',
    overrideAllowed: false,
    alertThreshold: '100%',
    autoBlock: true,
    conditions: [
      'PAN & Aadhaar / Corporate registration verified',
      'Bank account penny drop successful',
      'Periodic re-KYC within 1 year'
    ],
    affectedModules: ['User Management', 'Compliance Checker']
  },
  {
    id: 9,
    ruleId: 'CMP-002',
    name: 'Sanction Screening',
    category: 'Compliance',
    type: 'Validation',
    description: 'Check against sanction lists',
    status: 'Active',
    priority: 'High',
    lastUpdated: '04 Sep 2026',
    createdOn: '22 Jan 2026, 03:30 PM',
    createdBy: 'Compliance Officer',
    updatedBy: 'Admin User',
    limitType: 'AML / OFAC Screening',
    maxValue: 'Zero Tolerance',
    currency: 'N/A',
    appliesTo: 'All Parties & Beneficiaries',
    overrideAllowed: false,
    alertThreshold: '100%',
    autoBlock: true,
    conditions: [
      'OFAC / UNSC sanctions list match score < 10%',
      'PEP screening check passed',
      'No adverse media tags'
    ],
    affectedModules: ['Escrow Clearing', 'KYC Gateway']
  },
  {
    id: 10,
    ruleId: 'MKT-003',
    name: 'Market Circuit Breaker',
    category: 'Market Rule',
    type: 'System',
    description: 'Auto halt on market volatility',
    status: 'Active',
    priority: 'Critical',
    lastUpdated: '02 Sep 2026',
    createdOn: '25 Jan 2026, 09:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    limitType: 'Index Volatility Threshold',
    maxValue: '10% Index Drop',
    currency: 'Percentage',
    appliesTo: 'Platform Wide Freeze',
    overrideAllowed: false,
    alertThreshold: '90%',
    autoBlock: true,
    conditions: [
      'Market-wide automated circuit breaker',
      'Emergency board notification trigger',
      '30-minute cooling halt'
    ],
    affectedModules: ['Execution Matching', 'Market Broadcaster']
  },
  // Additional rules to fulfill the 48 total rules count across categories
  {
    id: 11,
    ruleId: 'TRD-004',
    name: 'Order Lot Size Limit',
    category: 'Trading Limit',
    type: 'Threshold',
    description: 'Minimum and maximum lot quantity per order',
    status: 'Active',
    priority: 'Medium',
    lastUpdated: '01 Sep 2026',
    createdOn: '28 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    limitType: 'Lot Size',
    maxValue: '10,000 Units',
    currency: 'Shares',
    appliesTo: 'All Orders',
    overrideAllowed: true,
    alertThreshold: '80%',
    autoBlock: false,
    conditions: ['Single batch limit enforced', 'Board approval for bulk orders'],
    affectedModules: ['Order Entry', 'Trading Terminal']
  },
  {
    id: 12,
    ruleId: 'RSK-003',
    name: 'Intraday Margin Requirement',
    category: 'Risk Management',
    type: 'Threshold',
    description: 'Maintenance margin for active buy commitments',
    status: 'Active',
    priority: 'High',
    lastUpdated: '28 Aug 2026',
    createdOn: '01 Feb 2026, 11:30 AM',
    createdBy: 'Risk Head',
    updatedBy: 'Rakesh Kumar',
    limitType: 'Margin Coverage',
    maxValue: '100% Cash / Escrow',
    currency: 'INR',
    appliesTo: 'Buyer Accounts',
    overrideAllowed: false,
    alertThreshold: '90%',
    autoBlock: true,
    conditions: ['Funds locked in escrow before order book placement'],
    affectedModules: ['Escrow Engine', 'Risk Controller']
  },
  {
    id: 13,
    ruleId: 'CMP-003',
    name: 'Insider Trading Blackout',
    category: 'Compliance',
    type: 'Time Based',
    description: 'Blackout window prior to quarterly financial results',
    status: 'Active',
    priority: 'Critical',
    lastUpdated: '25 Aug 2026',
    createdOn: '05 Feb 2026, 02:15 PM',
    createdBy: 'Compliance Officer',
    updatedBy: 'Admin User',
    limitType: 'Designated Window',
    maxValue: '15 Days Before Results',
    currency: 'N/A',
    appliesTo: 'Key Management Personnel',
    overrideAllowed: false,
    alertThreshold: '100%',
    autoBlock: true,
    conditions: ['KMP user ID matching', 'Director share transfer freeze'],
    affectedModules: ['User Gateway', 'Compliance Engine']
  },
  {
    id: 14,
    ruleId: 'CUS-001',
    name: 'Subsidiary Preferential Allocation',
    category: 'Custom Rule',
    type: 'System',
    description: 'Preferential allotment rules for group employees',
    status: 'Active',
    priority: 'Low',
    lastUpdated: '20 Aug 2026',
    createdOn: '10 Feb 2026, 03:45 PM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    limitType: 'Allocation Band',
    maxValue: '5% of Total Issue',
    currency: 'Percentage',
    appliesTo: 'Group Employees',
    overrideAllowed: true,
    alertThreshold: '75%',
    autoBlock: false,
    conditions: ['Employee code validation', '1-year vesting lockup active'],
    affectedModules: ['Share Issuance', 'Cap Table']
  },
  {
    id: 15,
    ruleId: 'CUS-002',
    name: 'Institutional Fee Waiver Tier',
    category: 'Custom Rule',
    type: 'Threshold',
    description: 'Custom fee discounts for volume trades > ₹1 Crore',
    status: 'Active',
    priority: 'Low',
    lastUpdated: '15 Aug 2026',
    createdOn: '15 Feb 2026, 09:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    limitType: 'Transaction Tier',
    maxValue: '0.1% Platform Fee',
    currency: 'Percentage',
    appliesTo: 'Institutional Tier 1',
    overrideAllowed: false,
    alertThreshold: '80%',
    autoBlock: false,
    conditions: ['Tier 1 Institutional Agreement signed'],
    affectedModules: ['Fee Calculation Engine', 'Settlement']
  }
];

const TradingRuleConfiguration: React.FC = () => {
  const [rules, setRules] = useState<TradingRuleItem[]>(initialRules);

  const mapRule = (r: any): TradingRuleItem => ({
    id: r.number || Number(r.id) || 1,
    ruleId: r.ruleId || `TR-${String(r.number || r.id || 1).padStart(3, '0')}`,
    name: r.ruleName || r.name || '',
    category: r.category || 'Trading Limit',
    description: r.description || '',
    type: r.type || 'Automated Enforcement',
    priority: (r.priority || 'High') as any,
    status: (r.status || 'Active') as any,
    lastUpdated: r.lastUpdated || 'Today',
    createdOn: r.createdOn || r.effectiveFrom || '01 Jan 2026',
    createdBy: r.createdBy || 'System Admin',
    updatedBy: r.updatedBy || 'Admin User',
    limitType: r.limitType || 'Price Band',
    maxValue: r.maxValue || '10%',
    currency: r.currency || 'INR',
    appliesTo: r.appliesTo || 'All Users',
    overrideAllowed: r.overrideAllowed ?? false,
    alertThreshold: r.alertThreshold || '90%',
    autoBlock: r.autoBlock ?? true,
    conditions: Array.isArray(r.conditions) ? r.conditions : ['Deviation threshold > 10%'],
    affectedModules: Array.isArray(r.affectedModules) ? r.affectedModules : ['Trading Terminal', 'Order Matching Engine']
  });

  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);

  useEffect(() => {
    adminSystemApi.getTradingRules().then((data: any) => {
      const items = data?.rules;
      if (items && Array.isArray(items) && items.length > 0) {
        const mapped = items.map(mapRule);
        setRules(mapped);
      }
    }).catch(err => console.error('Failed to fetch trading rules:', err));
  }, []);
  const [activeTab, setActiveTab] = useState<string>('All Rules');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Rule Categories');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedCompany, setSelectedCompany] = useState<string>('Atirath Holdings');
  
  // Drawer Internal Tabs
  const [drawerTab, setDrawerTab] = useState<'Details' | 'Conditions' | 'Affected Modules' | 'Activity Log'>('Details');
  
  // Table multi-selection
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [openActionMenuId, setOpenActionMenuId] = useState<number | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered Rules
  const filteredRules = useMemo(() => {
    return rules.filter(r => {
      // Tab filter
      if (activeTab === 'Trading Limits' && r.category !== 'Trading Limit') return false;
      if (activeTab === 'Risk Rules' && r.category !== 'Risk Management') return false;
      if (activeTab === 'Compliance Rules' && r.category !== 'Compliance') return false;
      if (activeTab === 'Market Rules' && r.category !== 'Market Rule') return false;
      if (activeTab === 'Custom Rules' && r.category !== 'Custom Rule') return false;

      // Dropdown Category
      if (selectedCategory !== 'All Rule Categories' && r.category !== selectedCategory) return false;

      // Dropdown Status
      if (selectedStatus !== 'All Status' && r.status !== selectedStatus) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = (searchQuery || '').toLowerCase();
        const matchName = (r.name || (r as any).ruleName || '')?.toLowerCase().includes(q);
        const matchDesc = (r.description || '')?.toLowerCase().includes(q);
        const matchCat = (r.category || '')?.toLowerCase().includes(q);
        const matchId = (r.ruleId || '')?.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchCat && !matchId) return false;
      }

      return true;
    });
  }, [rules, activeTab, selectedCategory, selectedStatus, searchQuery]);

  // Paginated Rules
  const totalPages = Math.ceil(filteredRules.length / pageSize) || 1;
  const paginatedRules = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRules.slice(start, start + pageSize);
  }, [filteredRules, currentPage, pageSize]);

  // Selected Rule
  const selectedRule = useMemo(() => {
    return rules.find(r => r.id === selectedRuleId) || null;
  }, [rules, selectedRuleId]);

  // Checkbox helpers
  const handleSelectAll = () => {
    if (checkedIds.length === paginatedRules.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(paginatedRules.map(r => r.id));
    }
  };

  const handleToggleRow = (id: number) => {
    setCheckedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setActiveTab('All Rules');
    setSearchQuery('');
    setSelectedCategory('All Rule Categories');
    setSelectedStatus('All Status');
    setSelectedModule('All Modules');
    setCurrentPage(1);
    showToast('Filters reset to default view');
  };

  const handleToggleStatus = (id: number) => {
    setRules(prev => prev.map(r => {
      if (r.id === id) {
        const nextStatus = r.status === 'Active' ? 'Inactive' : 'Active';
        showToast(`Rule "${r.name}" set to ${nextStatus}`);
        return { ...r, status: nextStatus };
      }
      return r;
    }));
    setOpenActionMenuId(null);
  };

  const handleCloneRule = (rule: TradingRuleItem) => {
    const newRule: TradingRuleItem = {
      ...rule,
      id: Math.max(...rules.map(r => r.id), 0) + 1,
      ruleId: `TRD-${Math.floor(100 + Math.random() * 900)}`,
      name: `${rule.name} (Copy)`,
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      lastUpdated: 'Today'
    };
    setRules([newRule, ...rules]);
    setSelectedRuleId(newRule.id);
    setOpenActionMenuId(null);
    showToast(`Cloned rule as "${newRule.name}"`);
  };

  const handleDeleteRule = (id: number) => {
    setRules(prev => prev.filter(r => r.id !== id));
    if (selectedRuleId === id) {
      setSelectedRuleId(null);
    }
    setOpenActionMenuId(null);
    showToast('Rule deleted successfully');
  };

  // Form State for Create/Edit Modal
  const [formData, setFormData] = useState({
    name: '',
    category: 'Trading Limit' as TradingRuleItem['category'],
    type: 'Threshold',
    description: '',
    priority: 'High' as TradingRuleItem['priority'],
    limitType: 'Per Transaction',
    maxValue: '₹10,00,000',
    currency: 'INR',
    appliesTo: 'All Users',
    overrideAllowed: false,
    alertThreshold: '80%',
    autoBlock: true,
    conditionsText: 'User must be KYC verified\nCounterparty rating >= Minimum\nInstrument must be eligible\nWithin trading hours'
  });

  const openCreateModal = () => {
    setFormData({
      name: '',
      category: 'Trading Limit',
      type: 'Threshold',
      description: '',
      priority: 'High',
      limitType: 'Per Transaction',
      maxValue: '₹10,00,000',
      currency: 'INR',
      appliesTo: 'All Users',
      overrideAllowed: false,
      alertThreshold: '80%',
      autoBlock: true,
      conditionsText: 'User must be KYC verified\nCounterparty rating >= Minimum'
    });
    setIsCreateModalOpen(true);
  };

  const openEditModal = (rule: TradingRuleItem) => {
    setFormData({
      name: rule.name,
      category: rule.category,
      type: rule.type,
      description: rule.description,
      priority: rule.priority,
      limitType: rule.limitType,
      maxValue: rule.maxValue,
      currency: rule.currency,
      appliesTo: rule.appliesTo,
      overrideAllowed: rule.overrideAllowed,
      alertThreshold: rule.alertThreshold,
      autoBlock: rule.autoBlock,
      conditionsText: rule.conditions.join('\n')
    });
    setIsEditModalOpen(true);
    setOpenActionMenuId(null);
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const parsedConditions = formData.conditionsText
      .split('\n')
      .map(c => c.trim())
      .filter(Boolean);

    const newRule: TradingRuleItem = {
      id: Math.max(...rules.map(r => r.id), 0) + 1,
      ruleId: `TRD-${Math.floor(100 + Math.random() * 900)}`,
      name: formData.name,
      category: formData.category,
      type: formData.type || 'Threshold',
      description: formData.description || 'Configured platform trading rule',
      status: 'Active',
      priority: formData.priority,
      lastUpdated: 'Just now',
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      updatedBy: 'Admin User',
      limitType: formData.limitType,
      maxValue: formData.maxValue,
      currency: formData.currency,
      appliesTo: formData.appliesTo,
      overrideAllowed: formData.overrideAllowed,
      alertThreshold: formData.alertThreshold,
      autoBlock: formData.autoBlock,
      conditions: parsedConditions.length > 0 ? parsedConditions : ['Standard platform rule conditions apply']
    };

    setRules([newRule, ...rules]);
    setSelectedRuleId(newRule.id);
    setIsCreateModalOpen(false);
    showToast(`Created rule: ${newRule.name}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRuleId) return;

    const parsedConditions = formData.conditionsText
      .split('\n')
      .map(c => c.trim())
      .filter(Boolean);

    setRules(prev => prev.map(r => {
      if (r.id === selectedRuleId) {
        return {
          ...r,
          name: formData.name,
          category: formData.category,
          type: formData.type,
          description: formData.description,
          priority: formData.priority,
          limitType: formData.limitType,
          maxValue: formData.maxValue,
          currency: formData.currency,
          appliesTo: formData.appliesTo,
          overrideAllowed: formData.overrideAllowed,
          alertThreshold: formData.alertThreshold,
          autoBlock: formData.autoBlock,
          conditions: parsedConditions,
          lastUpdated: 'Just now',
          updatedBy: 'Admin User'
        };
      }
      return r;
    }));

    setIsEditModalOpen(false);
    showToast('Trading rule updated successfully');
  };

  return (
    <div className="trc-page-container">
      <Header 
        placeholder="Search companies, subsidiaries, trades, transactions, investors..." 
        userSubtitle="System Administration" 
      />

      <div className="trc-page-content">
        {/* Header Section */}
        <div className="trc-header-section">
          <div className="trc-title-area">
            <h1 className="trc-page-title">Trading Rule Configuration</h1>
            <p className="trc-page-subtitle">
              Define and manage trading rules, limits, risk parameters and validations for the platform.
            </p>
          </div>

          <div className="trc-header-actions">
            <select 
              className="trc-company-select"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                showToast(`Switched view to ${e.target.value}`);
              }}
            >
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Green Future Fund">Green Future Fund</option>
            </select>

            <button 
              type="button" 
              className="trc-create-btn"
              onClick={openCreateModal}
            >
              <Plus size={14} />
              <span>Create Rule</span>
            </button>
          </div>
        </div>

        {/* Row 1: Top 5 KPI Metric Cards */}
        <div className="trc-kpi-grid">
          {/* Card 1: Total Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap blue">
              <Settings size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Total Rules</span>
              <span className="trc-kpi-value">48</span>
              <span className="trc-kpi-trend positive">↑ +14% vs last quarter</span>
            </div>
          </div>

          {/* Card 2: Active Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap green">
              <CheckCircle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Active Rules</span>
              <span className="trc-kpi-value">42</span>
              <span className="trc-kpi-trend positive">↑ +20% vs last quarter</span>
            </div>
          </div>

          {/* Card 3: Inactive Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap red">
              <PauseCircle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Inactive Rules</span>
              <span className="trc-kpi-value">6</span>
              <span className="trc-kpi-trend negative">↓ -25% vs last quarter</span>
            </div>
          </div>

          {/* Card 4: Risk Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap amber">
              <AlertTriangle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Risk Rules</span>
              <span className="trc-kpi-value">12</span>
              <span className="trc-kpi-trend negative">↑ +33% vs last quarter</span>
            </div>
          </div>

          {/* Card 5: Compliance Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap purple">
              <FileText size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Compliance Rules</span>
              <span className="trc-kpi-value">10</span>
              <span className="trc-kpi-trend positive">↑ +11% vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Row 2: Filter Tabs */}
        <div className="trc-tabs-container">
          {[
            { id: 'All Rules', label: 'All Rules' },
            { id: 'Trading Limits', label: 'Trading Limits' },
            { id: 'Risk Rules', label: 'Risk Rules' },
            { id: 'Compliance Rules', label: 'Compliance Rules' },
            { id: 'Market Rules', label: 'Market Rules' },
            { id: 'Custom Rules', label: 'Custom Rules' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`trc-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Row 3: Search and Filter Bar */}
        <div className="trc-controls-bar">
          <div className="trc-search-wrap">
            <Search size={13} className="trc-search-icon" />
            <input 
              type="text" 
              className="trc-search-input"
              placeholder="Search by rule name, description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select 
            className="trc-filter-select"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Rule Categories">All Rule Categories</option>
            <option value="Trading Limit">Trading Limit</option>
            <option value="Risk Management">Risk Management</option>
            <option value="Compliance">Compliance</option>
            <option value="Market Rule">Market Rule</option>
            <option value="Custom Rule">Custom Rule</option>
          </select>

          <select 
            className="trc-filter-select"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select 
            className="trc-filter-select"
            value={selectedModule}
            onChange={(e) => {
              setSelectedModule(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All Modules">All Modules</option>
            <option value="Trading">Trading</option>
            <option value="Settlement">Settlement</option>
            <option value="Risk">Risk</option>
            <option value="Compliance">Compliance</option>
            <option value="System">System</option>
          </select>
        </div>

        {/* Row 4: Main Grid (Table on Left, Details Card on Right) */}
        <div className={`trc-main-grid ${selectedRule ? 'with-details' : 'full-width'}`}>
          {/* Table Card */}
          <div className="trc-table-card">
            <div className="trc-table-wrap">
              <table className="trc-table">
                <thead>
                  <tr>
                    <th className="trc-col-id">#</th>
                    <th className="trc-col-name">Rule Name</th>
                    <th className="trc-col-category">Category</th>
                    <th className="trc-col-type">Type</th>
                    <th className="trc-col-desc">Description</th>
                    <th className="trc-col-status">Status</th>
                    <th className="trc-col-priority">Priority</th>
                    <th className="trc-col-date">Last Updated</th>
                    <th className="trc-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRules.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No trading rules found matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedRules.map((item, index) => {
                      const rowNumber = (currentPage - 1) * pageSize + index + 1;
                      const isSelected = selectedRuleId === item.id;

                      const getCatClass = (cat: string) => {
                        switch (cat) {
                          case 'Trading Limit': return 'trading-limit';
                          case 'Risk Management': return 'risk-management';
                          case 'Compliance': return 'compliance';
                          case 'Market Rule': return 'market-rule';
                          default: return 'custom-rule';
                        }
                      };

                      return (
                        <tr 
                          key={item.id} 
                          className={isSelected ? 'selected' : ''}
                          onClick={() => setSelectedRuleId(item.id)}
                        >
                          <td className="trc-col-id">{rowNumber}</td>
                          <td className="trc-col-name">
                            <span className="trc-rule-name-cell">{item.name}</span>
                          </td>
                          <td className="trc-col-category">
                            <span className={`trc-cat-badge ${getCatClass(item.category)}`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="trc-col-type">{item.type}</td>
                          <td className="trc-col-desc" title={item.description}>
                            {item.description}
                          </td>
                          <td className="trc-col-status">
                            <span className={`trc-status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                              <span className="trc-status-dot"></span>
                              <span>{item.status}</span>
                            </span>
                          </td>
                          <td className="trc-col-priority">
                            <span className={`trc-priority-badge ${(item.priority || "Medium").toLowerCase()}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="trc-col-date">{item.lastUpdated}</td>
                          <td className="trc-col-actions" onClick={(e) => e.stopPropagation()}>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <button 
                                type="button" 
                                className="trc-action-menu-btn"
                                onClick={() => setOpenActionMenuId(openActionMenuId === item.id ? null : item.id)}
                              >
                                <MoreVertical size={13} />
                              </button>

                              {openActionMenuId === item.id && (
                                <div className="trc-actions-popup">
                                  <button 
                                    type="button" 
                                    className="trc-actions-popup-item"
                                    onClick={() => {
                                      setSelectedRuleId(item.id);
                                      setOpenActionMenuId(null);
                                    }}
                                  >
                                    <FileText size={11} />
                                    <span>View Details</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="trc-actions-popup-item"
                                    onClick={() => openEditModal(item)}
                                  >
                                    <Edit size={11} />
                                    <span>Edit Rule</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="trc-actions-popup-item"
                                    onClick={() => handleCloneRule(item)}
                                  >
                                    <Copy size={11} />
                                    <span>Clone Rule</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="trc-actions-popup-item"
                                    onClick={() => handleToggleStatus(item.id)}
                                  >
                                    <Ban size={11} />
                                    <span>{item.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="trc-actions-popup-item danger"
                                    onClick={() => handleDeleteRule(item.id)}
                                  >
                                    <X size={11} />
                                    <span>Delete Rule</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="trc-pagination-footer">
              <div className="trc-pagination-info">
                Showing {filteredRules.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, 48)} of 48 rules
              </div>

              <div className="trc-pagination-controls">
                <button 
                  type="button" 
                  className="trc-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                >
                  <ChevronLeft size={13} />
                </button>

                {[1, 2, 3, 4, 5].map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`trc-page-btn ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button 
                  type="button" 
                  className="trc-page-btn"
                  disabled={currentPage === 5}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, 5))}
                >
                  <ChevronRight size={13} />
                </button>

                <select 
                  className="trc-per-page-select"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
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

          {/* Rule Details Card (Right Drawer) */}
          {selectedRule && (
            <div className="trc-details-card">
              <div className="trc-details-header">
                <span className="trc-details-title">Rule Details</span>
                <button 
                  type="button" 
                  className="trc-details-close-btn"
                  onClick={() => setSelectedRuleId(null)}
                >
                  <X size={13} />
                </button>
              </div>

              {/* Selected Rule Banner */}
              <div className="trc-details-banner">
                <div className="trc-details-avatar">
                  <Sliders size={17} />
                </div>
                <div className="trc-details-banner-info">
                  <div className="trc-details-name-row">
                    <span className="name">{selectedRule.name}</span>
                    <span className={`trc-status-badge ${selectedRule.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="trc-status-dot"></span>
                      <span>{selectedRule.status}</span>
                    </span>
                  </div>
                  <span className="cat-text">{selectedRule.category}</span>
                  <span className="desc-text">{selectedRule.description}</span>
                </div>
              </div>

              {/* Drawer Tabs */}
              <div className="trc-drawer-tabs">
                {(['Details', 'Conditions', 'Affected Modules', 'Activity Log'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`trc-drawer-tab-btn ${drawerTab === tab ? 'active' : ''}`}
                    onClick={() => setDrawerTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Drawer Content */}
              <div className="trc-drawer-content">
                {drawerTab === 'Details' && (
                  <>
                    {/* Basic Information */}
                    <div className="trc-drawer-section">
                      <div className="trc-section-title">
                        <FileText size={11} color="#2563eb" />
                        <span>Basic Information</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Rule Name</span>
                        <span className="trc-info-val">{selectedRule.name}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Rule ID</span>
                        <span className="trc-info-val">{selectedRule.ruleId}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Category</span>
                        <span className="trc-info-val">{selectedRule.category}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Type</span>
                        <span className="trc-info-val">{selectedRule.type}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Description</span>
                        <span className="trc-info-val">{selectedRule.description}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Status</span>
                        <span className={`trc-status-badge ${selectedRule.status === 'Active' ? 'active' : 'inactive'}`}>
                          <span className="trc-status-dot"></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Priority</span>
                        <span className={`trc-priority-badge ${(selectedRule.priority || "Medium").toLowerCase()}`}>
                          {selectedRule.priority}
                        </span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Created On</span>
                        <span className="trc-info-val">{selectedRule.createdOn}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Created By</span>
                        <span className="trc-info-val">{selectedRule.createdBy}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Last Updated</span>
                        <span className="trc-info-val">{selectedRule.lastUpdated}, 09:30 AM</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Updated By</span>
                        <span className="trc-info-val">{selectedRule.updatedBy}</span>
                      </div>
                    </div>

                    {/* Rule Configuration */}
                    <div className="trc-drawer-section">
                      <div className="trc-section-title">
                        <ShieldCheck size={11} color="#2563eb" />
                        <span>Rule Configuration</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Limit Type</span>
                        <span className="trc-info-val">{selectedRule.limitType}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Maximum Value</span>
                        <span className="trc-info-val">{selectedRule.maxValue}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Currency</span>
                        <span className="trc-info-val">{selectedRule.currency}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Applies To</span>
                        <span className="trc-info-val">{selectedRule.appliesTo}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Override Allowed</span>
                        <span className={`trc-val-tag ${selectedRule.overrideAllowed ? 'yes' : 'no'}`}>
                          {selectedRule.overrideAllowed ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Alert Threshold</span>
                        <span className="trc-info-val">{selectedRule.alertThreshold}</span>
                      </div>
                      <div className="trc-info-row">
                        <span className="trc-info-label">Auto Block</span>
                        <span className={`trc-val-tag ${selectedRule.autoBlock ? 'yes' : 'no'}`}>
                          {selectedRule.autoBlock ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>

                    {/* Conditions Summary */}
                    <div className="trc-drawer-section">
                      <div className="trc-section-title">
                        <CheckCircle2 size={11} color="#2563eb" />
                        <span>Conditions Summary</span>
                      </div>
                      <div className="trc-conditions-list">
                        {(selectedRule.conditions || []).map((cond, idx) => (
                          <div key={idx} className="trc-condition-item">
                            <Check size={11} className="trc-condition-check" />
                            <span>{cond}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Conditions' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Active Trigger Rules:</div>
                    {(selectedRule.conditions || []).map((cond, idx) => (
                      <div key={idx} style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                        <span style={{ fontWeight: 600, color: '#1d4ed8' }}>Rule {idx + 1}: </span>
                        <span style={{ color: '#334155' }}>{cond}</span>
                      </div>
                    ))}
                  </div>
                )}

                {drawerTab === 'Affected Modules' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Target Integration Services:</div>
                    {(selectedRule.affectedModules || ['Trade Execution', 'Order Booking', 'Settlement Engine']).map((mod, idx) => (
                      <div key={idx} style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <ShieldCheck size={12} color="#1d4ed8" />
                        <span style={{ color: '#334155', fontWeight: 500 }}>{mod}</span>
                      </div>
                    ))}
                  </div>
                )}

                {drawerTab === 'Activity Log' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '9.5px' }}>
                    <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Threshold parameter updated</div>
                      <div style={{ color: '#94a3b8' }}>15 Sep 2026, 09:30 AM by Priya Mehta</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #10b981', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Rule condition validated</div>
                      <div style={{ color: '#94a3b8' }}>10 Sep 2026, 02:15 PM by Admin User</div>
                    </div>
                    <div style={{ borderLeft: '2px solid #64748b', paddingLeft: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>Rule created and initialized</div>
                      <div style={{ color: '#94a3b8' }}>01 Jan 2026, 10:00 AM by System</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Actions */}
              <div className="trc-drawer-actions-grid">
                <button 
                  type="button" 
                  className="trc-drawer-btn primary"
                  onClick={() => openEditModal(selectedRule)}
                >
                  <Edit size={11} />
                  <span>Edit Rule</span>
                </button>

                <button 
                  type="button" 
                  className="trc-drawer-btn outline"
                  onClick={() => handleCloneRule(selectedRule)}
                >
                  <Copy size={11} />
                  <span>Clone Rule</span>
                </button>

                <button 
                  type="button" 
                  className="trc-drawer-btn danger"
                  onClick={() => handleToggleStatus(selectedRule.id)}
                >
                  <Ban size={11} />
                  <span>{selectedRule.status === 'Active' ? 'Deactivate Rule' : 'Activate Rule'}</span>
                </button>

                <button 
                  type="button" 
                  className="trc-drawer-btn outline"
                  onClick={() => showToast('Additional rule options exported')}
                >
                  <MoreVertical size={11} />
                  <span>More Actions</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Row 5: Bottom 3 Analytics Cards */}
        <div className="trc-bottom-grid">
          {/* Card 1: Rules by Category (Donut Chart) */}
          <div className="trc-card">
            <div className="trc-card-header">
              <span className="trc-card-title">
                <PieChartIcon size={14} color="#2563eb" />
                <span>Rules by Category</span>
              </span>
            </div>
            
            <div className="trc-donut-wrapper">
              <div className="trc-donut-chart-container">
                <svg width="115" height="115" viewBox="0 0 100 100">
                  {/* Segment 1: Trading Limit 14 (29.2%) -> #ef4444 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="15"
                    strokeDasharray="69.7 169.1"
                    strokeDashoffset="0"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Segment 2: Risk Management 12 (25.0%) -> #3b82f6 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="15"
                    strokeDasharray="59.7 179.1"
                    strokeDashoffset="-69.7"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Segment 3: Compliance 10 (20.8%) -> #10b981 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="15"
                    strokeDasharray="49.7 189.1"
                    strokeDashoffset="-129.4"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Segment 4: Market Rule 8 (16.7%) -> #8b5cf6 */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#8b5cf6"
                    strokeWidth="15"
                    strokeDasharray="39.8 199.0"
                    strokeDashoffset="-179.1"
                    transform="rotate(-90 50 50)"
                  />
                  {/* Segment 5: Custom Rule 4 (8.3%) -> #f59e0b */}
                  <circle
                    cx="50" cy="50" r="38"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="15"
                    strokeDasharray="19.9 218.9"
                    strokeDashoffset="-218.9"
                    transform="rotate(-90 50 50)"
                  />
                </svg>

                <div className="trc-donut-center-text">
                  <span className="total">48</span>
                  <span className="label">Total Rules</span>
                </div>
              </div>

              {/* Donut Legend */}
              <div className="trc-donut-legend">
                <div className="trc-legend-item">
                  <div className="trc-legend-left">
                    <span className="trc-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span className="trc-legend-label">Trading Limit</span>
                  </div>
                  <span className="trc-legend-val">14 (29.2%)</span>
                </div>

                <div className="trc-legend-item">
                  <div className="trc-legend-left">
                    <span className="trc-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span className="trc-legend-label">Risk Management</span>
                  </div>
                  <span className="trc-legend-val">12 (25.0%)</span>
                </div>

                <div className="trc-legend-item">
                  <div className="trc-legend-left">
                    <span className="trc-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="trc-legend-label">Compliance</span>
                  </div>
                  <span className="trc-legend-val">10 (20.8%)</span>
                </div>

                <div className="trc-legend-item">
                  <div className="trc-legend-left">
                    <span className="trc-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                    <span className="trc-legend-label">Market Rule</span>
                  </div>
                  <span className="trc-legend-val">8 (16.7%)</span>
                </div>

                <div className="trc-legend-item">
                  <div className="trc-legend-left">
                    <span className="trc-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="trc-legend-label">Custom Rule</span>
                  </div>
                  <span className="trc-legend-val">4 (8.3%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Rules by Status (Bar Chart) */}
          <div className="trc-card">
            <div className="trc-card-header">
              <span className="trc-card-title">
                <BarChart2 size={14} color="#2563eb" />
                <span>Rules by Status</span>
              </span>
            </div>

            <div className="trc-bar-chart-list">
              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">Active</span>
                  <span className="trc-bar-val">42 (87.5%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '87.5%', backgroundColor: '#10b981' }}></div>
                </div>
              </div>

              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">Inactive</span>
                  <span className="trc-bar-val">6 (12.5%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '12.5%', backgroundColor: '#ef4444' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Rules by Priority (Bar Chart) */}
          <div className="trc-card">
            <div className="trc-card-header">
              <span className="trc-card-title">
                <Layers size={14} color="#2563eb" />
                <span>Rules by Priority</span>
              </span>
            </div>

            <div className="trc-bar-chart-list">
              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">Low</span>
                  <span className="trc-bar-val">4 (8.3%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '8.3%', backgroundColor: '#94a3b8' }}></div>
                </div>
              </div>

              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">Medium</span>
                  <span className="trc-bar-val">16 (33.3%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '33.3%', backgroundColor: '#f59e0b' }}></div>
                </div>
              </div>

              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">High</span>
                  <span className="trc-bar-val">20 (41.7%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '41.7%', backgroundColor: '#f97316' }}></div>
                </div>
              </div>

              <div className="trc-bar-item">
                <div className="trc-bar-label-row">
                  <span className="trc-bar-name">Critical</span>
                  <span className="trc-bar-val">8 (16.7%)</span>
                </div>
                <div className="trc-bar-track">
                  <div className="trc-bar-fill" style={{ width: '16.7%', backgroundColor: '#dc2626' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Create Rule */}
      {isCreateModalOpen && (
        <div className="trc-modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="trc-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="trc-modal-header">
              <h3>Create Trading Rule</h3>
              <button 
                type="button" 
                className="trc-details-close-btn"
                onClick={() => setIsCreateModalOpen(false)}
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSaveCreate}>
              <div className="trc-modal-body">
                <div className="trc-form-group full-width">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Settlement Margin Cap"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  >
                    <option value="Trading Limit">Trading Limit</option>
                    <option value="Risk Management">Risk Management</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Market Rule">Market Rule</option>
                    <option value="Custom Rule">Custom Rule</option>
                  </select>
                </div>

                <div className="trc-form-group">
                  <label>Type</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Threshold, Validation"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  />
                </div>

                <div className="trc-form-group full-width">
                  <label>Description</label>
                  <input 
                    type="text" 
                    placeholder="Brief description of the rule..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="trc-form-group">
                  <label>Limit Type</label>
                  <input 
                    type="text" 
                    value={formData.limitType}
                    onChange={(e) => setFormData({ ...formData, limitType: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Maximum Value</label>
                  <input 
                    type="text" 
                    value={formData.maxValue}
                    onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Applies To</label>
                  <input 
                    type="text" 
                    value={formData.appliesTo}
                    onChange={(e) => setFormData({ ...formData, appliesTo: e.target.value })}
                  />
                </div>

                <div className="trc-form-group full-width">
                  <label>Conditions (one per line)</label>
                  <textarea 
                    rows={3}
                    value={formData.conditionsText}
                    onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="trc-modal-footer">
                <button 
                  type="button" 
                  className="trc-btn-cancel"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="trc-btn-submit">
                  Create Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Rule */}
      {isEditModalOpen && (
        <div className="trc-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="trc-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="trc-modal-header">
              <h3>Edit Trading Rule</h3>
              <button 
                type="button" 
                className="trc-details-close-btn"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="trc-modal-body">
                <div className="trc-form-group full-width">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  >
                    <option value="Trading Limit">Trading Limit</option>
                    <option value="Risk Management">Risk Management</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Market Rule">Market Rule</option>
                    <option value="Custom Rule">Custom Rule</option>
                  </select>
                </div>

                <div className="trc-form-group">
                  <label>Type</label>
                  <input 
                    type="text" 
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  />
                </div>

                <div className="trc-form-group full-width">
                  <label>Description</label>
                  <input 
                    type="text" 
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="trc-form-group">
                  <label>Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="trc-form-group">
                  <label>Maximum Value</label>
                  <input 
                    type="text" 
                    value={formData.maxValue}
                    onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
                  />
                </div>

                <div className="trc-form-group full-width">
                  <label>Conditions (one per line)</label>
                  <textarea 
                    rows={3}
                    value={formData.conditionsText}
                    onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="trc-modal-footer">
                <button 
                  type="button" 
                  className="trc-btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="trc-btn-submit">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="trc-toast">
          <Check size={14} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default TradingRuleConfiguration;
