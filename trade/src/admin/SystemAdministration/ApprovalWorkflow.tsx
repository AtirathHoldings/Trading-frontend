import React, { useState, useMemo, useEffect } from 'react';
import { adminSystemApi } from '../adminApi';
import { 
  GitFork, 
  CheckCircle, 
  PauseCircle, 
  Layers, 
  Clock, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  X, 
  FileText, 
  ShieldCheck, 
  Sliders, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  Edit,
  Copy,
  Ban,
  Coins,
  Users,
  PieChart,
  BarChart2,
  FolderKanban,
  CheckCircle2
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/systemadministrationstyle/ApprovalWorkflow.css';

export interface WorkflowItem {
  id: number;
  name: string;
  module: string;
  description: string;
  levels: number;
  status: 'Active' | 'Inactive';
  lastUpdated: string;
  createdOn: string;
  createdBy: string;
  updatedBy: string;
  approvalType: 'Sequential' | 'Parallel';
  approvalRequired: 'All Levels' | 'Any Level';
  allowDelegation: boolean;
  autoEscalation: boolean;
  escalationTime: string;
  conditions: string[];
}

const initialWorkflows: WorkflowItem[] = [
  {
    id: 1,
    name: 'Trade Execution Approval',
    module: 'Trade Management',
    description: 'Approval for trade execution',
    levels: 3,
    status: 'Active',
    lastUpdated: '15 Sep 2026',
    createdOn: '01 Jan 2026, 10:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Trade Value > ₹10 Lakhs',
      'Counterparty Risk Rating >= Medium',
      'New Counterparty',
      'Cross-border Trade'
    ]
  },
  {
    id: 2,
    name: 'Settlement Release Approval',
    module: 'Settlement',
    description: 'Approval for settlement release',
    levels: 2,
    status: 'Active',
    lastUpdated: '14 Sep 2026',
    createdOn: '02 Jan 2026, 11:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: false,
    escalationTime: '12 hours',
    conditions: [
      'Settlement Value > ₹5 Lakhs',
      'Third-Party Clearing Escrow Verified'
    ]
  },
  {
    id: 3,
    name: 'Large Trade Approval',
    module: 'Trade Management',
    description: 'High value trade approval (> ₹10 Cr)',
    levels: 4,
    status: 'Active',
    lastUpdated: '12 Sep 2026',
    createdOn: '05 Jan 2026, 09:15 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: true,
    escalationTime: '48 hours',
    conditions: [
      'Trade Value > ₹10 Crores',
      'Director Level Signoff Required',
      'Margin Coverage >= 100%'
    ]
  },
  {
    id: 4,
    name: 'User Creation Approval',
    module: 'User Management',
    description: 'Approve new user accounts',
    levels: 2,
    status: 'Active',
    lastUpdated: '10 Sep 2026',
    createdOn: '10 Jan 2026, 02:00 PM',
    createdBy: 'Priya Mehta',
    updatedBy: 'Admin User',
    approvalType: 'Parallel',
    approvalRequired: 'Any Level',
    allowDelegation: true,
    autoEscalation: false,
    escalationTime: '24 hours',
    conditions: [
      'External Domain Email Registration',
      'Privileged Role Assigned'
    ]
  },
  {
    id: 5,
    name: 'Role Assignment Approval',
    module: 'User Management',
    description: 'Approve role assignments',
    levels: 2,
    status: 'Active',
    lastUpdated: '10 Sep 2026',
    createdOn: '12 Jan 2026, 04:45 PM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Admin Role Assignment',
      'Cross-Company Access Granted'
    ]
  },
  {
    id: 6,
    name: 'Module Access Approval',
    module: 'System Settings',
    description: 'Approve module access changes',
    levels: 3,
    status: 'Active',
    lastUpdated: '09 Sep 2026',
    createdOn: '15 Jan 2026, 10:20 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '36 hours',
    conditions: [
      'Trading Engine Write Access',
      'Banking Interface Alteration'
    ]
  },
  {
    id: 7,
    name: 'KYC Approval',
    module: 'Compliance',
    description: 'Approve KYC verification',
    levels: 2,
    status: 'Active',
    lastUpdated: '08 Sep 2026',
    createdOn: '20 Jan 2026, 01:10 PM',
    createdBy: 'Rakesh Kumar',
    updatedBy: 'Priya Mehta',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '12 hours',
    conditions: [
      'Corporate Entity KYC',
      'PEP Match Flagged',
      'High Risk Jurisdiction'
    ]
  },
  {
    id: 8,
    name: 'Escrow Release Approval',
    module: 'Settlement',
    description: 'Approve escrow fund release',
    levels: 3,
    status: 'Inactive',
    lastUpdated: '05 Sep 2026',
    createdOn: '22 Jan 2026, 11:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: false,
    escalationTime: '24 hours',
    conditions: [
      'Dispute Flag Pending Verification',
      'Release Amount > ₹25 Lakhs'
    ]
  },
  {
    id: 9,
    name: 'System Settings Approval',
    module: 'System Settings',
    description: 'Approve critical system changes',
    levels: 3,
    status: 'Active',
    lastUpdated: '04 Sep 2026',
    createdOn: '25 Jan 2026, 03:30 PM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Global Security Config Modification',
      'API Gateway Secret Key Rotation'
    ]
  },
  {
    id: 10,
    name: 'Report Publication Approval',
    module: 'Reports',
    description: 'Approve external report publication',
    levels: 2,
    status: 'Active',
    lastUpdated: '02 Sep 2026',
    createdOn: '28 Jan 2026, 05:00 PM',
    createdBy: 'Priya Mehta',
    updatedBy: 'Priya Mehta',
    approvalType: 'Parallel',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: false,
    escalationTime: '48 hours',
    conditions: [
      'SEBI Quarterly Statutory Filing',
      'Auditor Certificate Attached'
    ]
  },
  {
    id: 11,
    name: 'Share Issuance Approval',
    module: 'Trade Management',
    description: 'Approval for corporate share issuance',
    levels: 3,
    status: 'Active',
    lastUpdated: '30 Aug 2026',
    createdOn: '01 Feb 2026, 09:00 AM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: true,
    escalationTime: '72 hours',
    conditions: [
      'Total Value > ₹50 Lakhs',
      'Board Resolution Attached'
    ]
  },
  {
    id: 12,
    name: 'Off-Market Trade Approval',
    module: 'Trade Management',
    description: 'Approval for inter-company off-market deals',
    levels: 2,
    status: 'Active',
    lastUpdated: '28 Aug 2026',
    createdOn: '05 Feb 2026, 10:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Vikram Rao',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Off-Market Pricing Variance > 5%',
      'Connected Party Trade'
    ]
  },
  {
    id: 13,
    name: 'Margin Extension Approval',
    module: 'Trade Management',
    description: 'Authorize client intraday margin extension',
    levels: 3,
    status: 'Inactive',
    lastUpdated: '25 Aug 2026',
    createdOn: '10 Feb 2026, 12:00 PM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: false,
    escalationTime: '6 hours',
    conditions: [
      'Extension Amount > ₹2 Crores',
      'Collateral Haircut Applied'
    ]
  },
  {
    id: 14,
    name: 'Bulk Order Execution',
    module: 'Trade Management',
    description: 'Approval for block order execution sweeps',
    levels: 4,
    status: 'Active',
    lastUpdated: '22 Aug 2026',
    createdOn: '15 Feb 2026, 04:00 PM',
    createdBy: 'Rakesh Kumar',
    updatedBy: 'Priya Mehta',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Block Quantity > 50,000 Shares',
      'Price Impact Threshold >= 1.5%'
    ]
  },
  {
    id: 15,
    name: 'Dispute Settlement Approval',
    module: 'Settlement',
    description: 'Resolution of claims and compensation payout',
    levels: 2,
    status: 'Active',
    lastUpdated: '20 Aug 2026',
    createdOn: '20 Feb 2026, 02:15 PM',
    createdBy: 'Admin User',
    updatedBy: 'Rakesh Kumar',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditions: [
      'Arbitration Verdict Attached',
      'Claim Amount > ₹2 Lakhs'
    ]
  },
  {
    id: 16,
    name: 'AML Escalation Review',
    module: 'Compliance',
    description: 'Review of AML flagged suspicious transactions',
    levels: 2,
    status: 'Active',
    lastUpdated: '18 Aug 2026',
    createdOn: '25 Feb 2026, 11:45 AM',
    createdBy: 'Admin User',
    updatedBy: 'Admin User',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: true,
    escalationTime: '12 hours',
    conditions: [
      'Risk Score > 85',
      'Rapid High-Frequency Fund Movement'
    ]
  },
  {
    id: 17,
    name: 'Statutory Audit Release',
    module: 'Reports',
    description: 'Review of annual corporate governance reports',
    levels: 1,
    status: 'Active',
    lastUpdated: '15 Aug 2026',
    createdOn: '01 Mar 2026, 03:20 PM',
    createdBy: 'Priya Mehta',
    updatedBy: 'Vikram Rao',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: true,
    autoEscalation: false,
    escalationTime: '48 hours',
    conditions: [
      'Finalized Ledger Accounts Audit',
      'External Signoff Complete'
    ]
  },
  {
    id: 18,
    name: 'Emergency Maintenance Freeze',
    module: 'Others',
    description: 'Authorization for scheduled emergency platform freeze',
    levels: 1,
    status: 'Active',
    lastUpdated: '10 Aug 2026',
    createdOn: '05 Mar 2026, 09:30 AM',
    createdBy: 'Admin User',
    updatedBy: 'Priya Mehta',
    approvalType: 'Sequential',
    approvalRequired: 'All Levels',
    allowDelegation: false,
    autoEscalation: false,
    escalationTime: '2 hours',
    conditions: [
      'Database Migration Required',
      'Exchange Market Closed'
    ]
  }
];

const ApprovalWorkflow: React.FC = () => {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>(initialWorkflows);

  const mapWorkflow = (w: any): WorkflowItem => ({
    id: w.number || Number(w.id) || 1,
    name: w.workflowName || w.name || '',
    module: w.module || 'Trade Management',
    description: w.description || 'Configured approval workflow',
    levels: w.approvalLevels ?? w.levels ?? 2,
    status: (w.status || 'Active') as any,
    lastUpdated: w.lastUpdated || 'Today',
    createdOn: w.createdOn || '01 Jan 2026',
    createdBy: w.createdBy || 'Admin User',
    updatedBy: w.updatedBy || 'Admin User',
    approvalType: w.approvalType || 'Sequential',
    approvalRequired: w.approvalRequired || 'All Levels',
    allowDelegation: w.allowDelegation ?? true,
    autoEscalation: w.autoEscalation ?? true,
    escalationTime: w.escalationTime || '24 hours',
    conditions: w.conditions || ['Order Value > ₹10 Lakhs', 'Counterparty Limit Check']
  });

  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | null>(null);

  useEffect(() => {
    adminSystemApi.getApprovalWorkflows().then((data: any) => {
      const items = data?.workflows;
      if (items && Array.isArray(items) && items.length > 0) {
        const mapped = items.map(mapWorkflow);
        setWorkflows(mapped);
      }
    }).catch(err => console.error('Failed to fetch approval workflows:', err));
  }, []);
  const [activeTab, setActiveTab] = useState<string>('All Workflows');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedLevels, setSelectedLevels] = useState<string>('All Approval Levels');
  const [selectedCompany, setSelectedCompany] = useState<string>('Atirath Holdings');
  
  // Drawer Internal Tabs
  const [drawerTab, setDrawerTab] = useState<'Details' | 'Approval Levels' | 'Conditions' | 'Activity Log'>('Details');
  
  // Table multi-selection
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  
  // Action menu popup for a row
  const [openActionMenuId, setOpenActionMenuId] = useState<number | null>(null);
  
  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  
  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Filter logic
  const filteredWorkflows = useMemo(() => {
    return workflows.filter(item => {
      // Tab filter
      if (activeTab === 'Trade Workflows' && item.module !== 'Trade Management') return false;
      if (activeTab === 'Settlement Workflows' && item.module !== 'Settlement') return false;
      if (activeTab === 'User Management' && item.module !== 'User Management') return false;
      if (activeTab === 'System Settings' && item.module !== 'System Settings') return false;
      if (activeTab === 'Other Modules' && !['Compliance', 'Reports', 'Others'].includes(item.module)) return false;

      // Module dropdown filter
      if (selectedModule !== 'All Modules' && item.module !== selectedModule) return false;

      // Status dropdown filter
      if (selectedStatus !== 'All Status' && item.status !== selectedStatus) return false;

      // Levels dropdown filter
      if (selectedLevels !== 'All Approval Levels') {
        if (selectedLevels === '1 Level' && item.levels !== 1) return false;
        if (selectedLevels === '2 Levels' && item.levels !== 2) return false;
        if (selectedLevels === '3 Levels' && item.levels !== 3) return false;
        if (selectedLevels === '4+ Levels' && item.levels < 4) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = (searchQuery || '').toLowerCase();
        const matchesName = (item.name || (item as any).workflowName || '')?.toLowerCase().includes(q);
        const matchesModule = (item.module || '')?.toLowerCase().includes(q);
        const matchesDesc = (item.description || '')?.toLowerCase().includes(q);
        if (!matchesName && !matchesModule && !matchesDesc) return false;
      }

      return true;
    });
  }, [workflows, activeTab, selectedModule, selectedStatus, selectedLevels, searchQuery]);

  // Pagination slice
  const totalPages = Math.ceil(filteredWorkflows.length / pageSize) || 1;
  const paginatedWorkflows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredWorkflows.slice(startIndex, startIndex + pageSize);
  }, [filteredWorkflows, currentPage, pageSize]);

  // Selected item object
  const selectedWorkflow = useMemo(() => {
    return workflows.find(w => w.id === selectedWorkflowId) || null;
  }, [workflows, selectedWorkflowId]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedModule('All Modules');
    setSelectedStatus('All Status');
    setSelectedLevels('All Approval Levels');
    setActiveTab('All Workflows');
    setCurrentPage(1);
    showToast('Filters reset to default');
  };

  // Checkbox handling
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setCheckedIds(paginatedWorkflows.map(w => w.id));
    } else {
      setCheckedIds([]);
    }
  };

  const handleToggleRow = (id: number) => {
    setCheckedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Workflow actions
  const handleToggleStatus = (id: number) => {
    setWorkflows(prev => prev.map(w => {
      if (w.id === id) {
        const nextStatus = w.status === 'Active' ? 'Inactive' : 'Active';
        showToast(`Workflow "${w.name}" set to ${nextStatus}`);
        return { ...w, status: nextStatus };
      }
      return w;
    }));
    setOpenActionMenuId(null);
  };

  const handleCloneWorkflow = (workflow: WorkflowItem) => {
    const newWorkflow: WorkflowItem = {
      ...workflow,
      id: Math.max(...workflows.map(w => w.id), 0) + 1,
      name: `${workflow.name} (Copy)`,
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      lastUpdated: 'Today'
    };
    setWorkflows([newWorkflow, ...workflows]);
    setSelectedWorkflowId(newWorkflow.id);
    setOpenActionMenuId(null);
    showToast(`Cloned workflow as "${newWorkflow.name}"`);
  };

  const handleDeleteWorkflow = (id: number) => {
    setWorkflows(prev => prev.filter(w => w.id !== id));
    if (selectedWorkflowId === id) {
      setSelectedWorkflowId(null);
    }
    setOpenActionMenuId(null);
    showToast('Workflow deleted');
  };

  // Form State for Create/Edit Modal
  const [formData, setFormData] = useState({
    name: '',
    module: 'Trade Management',
    description: '',
    levels: 3,
    approvalType: 'Sequential' as 'Sequential' | 'Parallel',
    approvalRequired: 'All Levels' as 'All Levels' | 'Any Level',
    allowDelegation: true,
    autoEscalation: true,
    escalationTime: '24 hours',
    conditionsText: 'Trade Value > ₹10 Lakhs\nCounterparty Risk Rating >= Medium\nCross-border Trade'
  });

  const openCreateModal = () => {
    setFormData({
      name: '',
      module: 'Trade Management',
      description: '',
      levels: 3,
      approvalType: 'Sequential',
      approvalRequired: 'All Levels',
      allowDelegation: true,
      autoEscalation: true,
      escalationTime: '24 hours',
      conditionsText: 'Trade Value > ₹10 Lakhs\nCounterparty Risk Rating >= Medium'
    });
    setIsCreateModalOpen(true);
  };

  const openEditModal = (wf: WorkflowItem) => {
    setFormData({
      name: wf.name,
      module: wf.module,
      description: wf.description,
      levels: wf.levels,
      approvalType: wf.approvalType,
      approvalRequired: wf.approvalRequired,
      allowDelegation: wf.allowDelegation,
      autoEscalation: wf.autoEscalation,
      escalationTime: wf.escalationTime,
      conditionsText: wf.conditions.join('\n')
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

    const newWf: WorkflowItem = {
      id: Math.max(...workflows.map(w => w.id), 0) + 1,
      name: formData.name,
      module: formData.module,
      description: formData.description || 'Configured approval process',
      levels: Number(formData.levels) || 2,
      status: 'Active',
      lastUpdated: 'Just now',
      createdOn: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdBy: 'Admin User',
      updatedBy: 'Admin User',
      approvalType: formData.approvalType,
      approvalRequired: formData.approvalRequired,
      allowDelegation: formData.allowDelegation,
      autoEscalation: formData.autoEscalation,
      escalationTime: formData.escalationTime,
      conditions: parsedConditions.length > 0 ? parsedConditions : ['Standard Evaluation Rules']
    };

    setWorkflows([newWf, ...workflows]);
    setSelectedWorkflowId(newWf.id);
    setIsCreateModalOpen(false);
    showToast(`Created workflow: ${newWf.name}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkflowId) return;

    const parsedConditions = formData.conditionsText
      .split('\n')
      .map(c => c.trim())
      .filter(Boolean);

    setWorkflows(prev => prev.map(w => {
      if (w.id === selectedWorkflowId) {
        return {
          ...w,
          name: formData.name,
          module: formData.module,
          description: formData.description,
          levels: Number(formData.levels) || 2,
          approvalType: formData.approvalType,
          approvalRequired: formData.approvalRequired,
          allowDelegation: formData.allowDelegation,
          autoEscalation: formData.autoEscalation,
          escalationTime: formData.escalationTime,
          conditions: parsedConditions,
          lastUpdated: 'Just now',
          updatedBy: 'Admin User'
        };
      }
      return w;
    }));

    setIsEditModalOpen(false);
    showToast('Workflow changes saved successfully');
  };

  return (
    <div className="wf-page-container">
      <Header 
        placeholder="Search companies, subsidiaries, trades, transactions, investors..." 
        userSubtitle="System Administration" 
      />

      <div className="wf-page-content">
        {/* Header Section */}
        <div className="wf-header-section">
        <div className="wf-title-area">
          <h1 className="wf-page-title">Approval Workflow Configuration</h1>
          <p className="wf-page-subtitle">
            Define and manage multi-level approval workflows for different modules and transactions.
          </p>
        </div>

        <div className="wf-header-actions">
          <select 
            className="wf-company-select"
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
            className="wf-create-btn"
            onClick={openCreateModal}
          >
            <Plus size={14} />
            <span>Create Workflow</span>
          </button>
        </div>
      </div>

      {/* Row 1: Top 5 KPI Metric Cards */}
      <div className="wf-kpi-grid">
        {/* Card 1: Total Workflows */}
        <div className="wf-kpi-card blue">
          <div className="wf-kpi-icon-wrap">
            <GitFork size={17} strokeWidth={2.2} />
          </div>
          <div className="wf-kpi-info">
            <span className="wf-kpi-title">Total Workflows</span>
            <span className="wf-kpi-value">18</span>
            <div className="wf-kpi-trend">
              <span className="wf-trend-val up">&#8593; +20%</span>
              <span className="wf-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 2: Active Workflows */}
        <div className="wf-kpi-card green">
          <div className="wf-kpi-icon-wrap">
            <CheckCircle size={17} strokeWidth={2.2} />
          </div>
          <div className="wf-kpi-info">
            <span className="wf-kpi-title">Active Workflows</span>
            <span className="wf-kpi-value">15</span>
            <div className="wf-kpi-trend">
              <span className="wf-trend-val up">&#8593; +15%</span>
              <span className="wf-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 3: Inactive Workflows */}
        <div className="wf-kpi-card red">
          <div className="wf-kpi-icon-wrap">
            <PauseCircle size={17} strokeWidth={2.2} />
          </div>
          <div className="wf-kpi-info">
            <span className="wf-kpi-title">Inactive Workflows</span>
            <span className="wf-kpi-value">3</span>
            <div className="wf-kpi-trend">
              <span className="wf-trend-val down">&#8595; -25%</span>
              <span className="wf-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 4: Total Approval Levels */}
        <div className="wf-kpi-card purple">
          <div className="wf-kpi-icon-wrap">
            <Layers size={17} strokeWidth={2.2} />
          </div>
          <div className="wf-kpi-info">
            <span className="wf-kpi-title">Total Approval Levels</span>
            <span className="wf-kpi-value">52</span>
            <div className="wf-kpi-trend">
              <span className="wf-trend-val up">&#8593; +18%</span>
              <span className="wf-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>

        {/* Card 5: Pending Changes */}
        <div className="wf-kpi-card orange">
          <div className="wf-kpi-icon-wrap">
            <Clock size={17} strokeWidth={2.2} />
          </div>
          <div className="wf-kpi-info">
            <span className="wf-kpi-title">Pending Changes</span>
            <span className="wf-kpi-value">4</span>
            <div className="wf-kpi-trend">
              <span className="wf-trend-val down">&#8595; -33%</span>
              <span className="wf-trend-sub">vs last quarter</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Category Tabs Bar */}
      <div className="wf-tabs-bar">
        {[
          { label: 'All Workflows', icon: Layers },
          { label: 'Trade Workflows', icon: TrendingUp },
          { label: 'Settlement Workflows', icon: Coins },
          { label: 'User Management', icon: Users },
          { label: 'System Settings', icon: Sliders },
          { label: 'Other Modules', icon: FolderKanban }
        ].map((tab, idx) => {
          const Icon = tab.icon;
          return (
            <button
              key={idx}
              type="button"
              className={`wf-tab-btn ${activeTab === tab.label ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.label);
                setCurrentPage(1);
                showToast(`Viewing: ${tab.label}`);
              }}
            >
              <Icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Search & Filter Card */}
      <div className="wf-search-filter-card">
        <div className="wf-search-input-wrap">
          <Search size={13} color="#94a3b8" />
          <input 
            type="text" 
            placeholder="Search by workflow name, module, description..." 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <select 
          className="wf-filter-select"
          value={selectedModule}
          onChange={(e) => {
            setSelectedModule(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All Modules">All Modules</option>
          <option value="Trade Management">Trade Management</option>
          <option value="Settlement">Settlement</option>
          <option value="User Management">User Management</option>
          <option value="System Settings">System Settings</option>
          <option value="Compliance">Compliance</option>
          <option value="Reports">Reports</option>
          <option value="Others">Others</option>
        </select>

        <select 
          className="wf-filter-select"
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
          className="wf-filter-select"
          value={selectedLevels}
          onChange={(e) => {
            setSelectedLevels(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All Approval Levels">All Approval Levels</option>
          <option value="1 Level">1 Level</option>
          <option value="2 Levels">2 Levels</option>
          <option value="3 Levels">3 Levels</option>
          <option value="4+ Levels">4+ Levels</option>
        </select>
      </div>

      {/* Row 4: Main Grid (Table on Left, Details Card on Right) */}
      <div className={`wf-main-grid ${selectedWorkflow ? 'with-details' : 'full-width'}`}>
        {/* Table Card */}
        <div className="wf-table-card">
          <div className="wf-table-wrap">
            <table className="wf-table">
              <thead>
                <tr>
                  <th className="wf-col-id">#</th>
                  <th className="wf-col-name">Workflow Name</th>
                  <th className="wf-col-module">Module</th>
                  <th className="wf-col-desc">Description</th>
                  <th className="wf-col-levels">Approval Levels</th>
                  <th className="wf-col-status">Status</th>
                  <th className="wf-col-date">Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {paginatedWorkflows.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                      No approval workflows found matching the criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedWorkflows.map((item, index) => {
                    const rowNumber = (currentPage - 1) * pageSize + index + 1;
                    const isSelected = selectedWorkflowId === item.id;

                    return (
                      <tr 
                        key={item.id} 
                        className={isSelected ? 'selected' : ''}
                        onClick={() => setSelectedWorkflowId(item.id)}
                      >
                        <td className="wf-col-id">{rowNumber}</td>
                        <td className="wf-col-name">
                          <span className="wf-workflow-name-cell">{item.name}</span>
                        </td>
                        <td className="wf-col-module">
                          <span className="wf-module-badge">{item.module}</span>
                        </td>
                        <td className="wf-col-desc" title={item.description}>
                          {item.description}
                        </td>
                        <td className="wf-col-levels">
                          <span className="wf-levels-badge">{item.levels} Levels</span>
                        </td>
                        <td className="wf-col-status">
                          <span className={`wf-status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                            <span className="wf-status-dot"></span>
                            <span>{item.status}</span>
                          </span>
                        </td>
                        <td className="wf-col-date">{item.lastUpdated}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="wf-pagination-footer">
            <div className="wf-pagination-info">
              Showing {filteredWorkflows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, filteredWorkflows.length)} of {filteredWorkflows.length} workflows
            </div>

            <div className="wf-pagination-controls">
              <button 
                type="button" 
                className="wf-page-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                <ChevronLeft size={13} />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`wf-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}

              <button 
                type="button" 
                className="wf-page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                <ChevronRight size={13} />
              </button>

              <select 
                className="wf-per-page-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>

        {/* Details Card (Right Drawer) */}
        {selectedWorkflow && (
          <div className="wf-details-card">
            <div className="wf-details-header">
              <span className="wf-details-title">Workflow Details</span>
              <button 
                type="button" 
                className="wf-details-close-btn"
                onClick={() => setSelectedWorkflowId(null)}
              >
                <X size={13} />
              </button>
            </div>

            {/* Selected Workflow Banner */}
            <div className="wf-details-banner">
              <div className="wf-details-avatar">
                <GitFork size={17} />
              </div>
              <div className="wf-details-banner-info">
                <div className="wf-details-name-row">
                  <span className="name">{selectedWorkflow.name}</span>
                  <span className={`wf-status-badge ${selectedWorkflow.status === 'Active' ? 'active' : 'inactive'}`}>
                    <span className="wf-status-dot"></span>
                    <span>{selectedWorkflow.status}</span>
                  </span>
                </div>
                <span className="module-text">{selectedWorkflow.module}</span>
                <span className="desc-text">{selectedWorkflow.description}</span>
              </div>
            </div>

            {/* Drawer Tabs */}
            <div className="wf-drawer-tabs">
              {(['Details', 'Approval Levels', 'Conditions', 'Activity Log'] as const).map(tab => (
                <button
                  key={tab}
                  type="button"
                  className={`wf-drawer-tab-btn ${drawerTab === tab ? 'active' : ''}`}
                  onClick={() => setDrawerTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Drawer Content */}
            <div className="wf-drawer-content">
              {drawerTab === 'Details' && (
                <>
                  {/* Basic Information */}
                  <div className="wf-drawer-section">
                    <div className="wf-section-title">
                      <FileText size={11} color="#2563eb" />
                      <span>Basic Information</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Workflow Name</span>
                      <span className="wf-info-val">{selectedWorkflow.name}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Module</span>
                      <span className="wf-info-val">{selectedWorkflow.module}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Description</span>
                      <span className="wf-info-val">{selectedWorkflow.description}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Status</span>
                      <span className={`wf-status-badge ${selectedWorkflow.status === 'Active' ? 'active' : 'inactive'}`}>
                        <span className="wf-status-dot"></span>
                        <span>{selectedWorkflow.status}</span>
                      </span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Created On</span>
                      <span className="wf-info-val">{selectedWorkflow.createdOn}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Created By</span>
                      <span className="wf-info-val">{selectedWorkflow.createdBy}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Last Updated</span>
                      <span className="wf-info-val">{selectedWorkflow.lastUpdated}, 09:30 AM</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Updated By</span>
                      <span className="wf-info-val">{selectedWorkflow.updatedBy}</span>
                    </div>
                  </div>

                  {/* Approval Configuration */}
                  <div className="wf-drawer-section">
                    <div className="wf-section-title">
                      <ShieldCheck size={11} color="#2563eb" />
                      <span>Approval Configuration</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Total Approval Levels</span>
                      <span className="wf-info-val">{selectedWorkflow.levels}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Approval Type</span>
                      <span className="wf-info-val">{selectedWorkflow.approvalType}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Approval Required</span>
                      <span className="wf-info-val">{selectedWorkflow.approvalRequired}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Allow Delegation</span>
                      <span className="wf-val-tag">{selectedWorkflow.allowDelegation ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Auto Escalation</span>
                      <span className="wf-val-tag">{selectedWorkflow.autoEscalation ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="wf-info-row">
                      <span className="wf-info-label">Escalation Time</span>
                      <span className="wf-info-val">{selectedWorkflow.escalationTime}</span>
                    </div>
                  </div>

                  {/* Applicable Conditions */}
                  <div className="wf-drawer-section">
                    <div className="wf-section-title">
                      <CheckCircle2 size={11} color="#2563eb" />
                      <span>Applicable Conditions</span>
                    </div>
                    <div className="wf-conditions-list">
                      {selectedWorkflow.conditions.map((cond, idx) => (
                        <div key={idx} className="wf-condition-item">
                          <Check size={11} className="wf-condition-check" />
                          <span>{cond}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {drawerTab === 'Approval Levels' && (
                <div className="wf-step-list">
                  {Array.from({ length: selectedWorkflow.levels }).map((_, idx) => (
                    <div key={idx} className="wf-step-card">
                      <div className="wf-step-header">
                        <span>Level {idx + 1} Approver</span>
                        <span className="wf-step-badge">
                          {idx === 0 ? 'Operations Analyst' : idx === 1 ? 'Risk Manager' : 'Executive Director'}
                        </span>
                      </div>
                      <div className="wf-step-sub">Required: 1 of 2 authorized signers</div>
                      <div className="wf-step-sub" style={{ color: '#059669' }}>
                        SLA: {idx === 0 ? '4 hours' : idx === 1 ? '12 hours' : '24 hours'}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'Conditions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '10px' }}>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>Active Trigger Rules:</div>
                  {selectedWorkflow.conditions.map((cond, idx) => (
                    <div key={idx} style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                      <span style={{ fontWeight: 600, color: '#1d4ed8' }}>Rule {idx + 1}: </span>
                      <span style={{ color: '#334155' }}>{cond}</span>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'Activity Log' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '9.5px' }}>
                  <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Updated escalation policy</div>
                    <div style={{ color: '#94a3b8' }}>15 Sep 2026, 09:30 AM by Priya Mehta</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #10b981', paddingLeft: '8px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>New condition applied</div>
                    <div style={{ color: '#94a3b8' }}>12 Sep 2026, 04:15 PM by Admin User</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #64748b', paddingLeft: '8px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Workflow initialized</div>
                    <div style={{ color: '#94a3b8' }}>01 Jan 2026, 10:00 AM by System</div>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Actions */}
            <div className="wf-drawer-actions-grid">
              <button 
                type="button" 
                className="wf-drawer-btn primary"
                onClick={() => openEditModal(selectedWorkflow)}
              >
                <Edit size={11} />
                <span>Edit Workflow</span>
              </button>

              <button 
                type="button" 
                className="wf-drawer-btn outline"
                onClick={() => handleCloneWorkflow(selectedWorkflow)}
              >
                <Copy size={11} />
                <span>Clone Workflow</span>
              </button>

              <button 
                type="button" 
                className="wf-drawer-btn danger"
                onClick={() => handleToggleStatus(selectedWorkflow.id)}
              >
                <Ban size={11} />
                <span>{selectedWorkflow.status === 'Active' ? 'Deactivate Workflow' : 'Activate Workflow'}</span>
              </button>

              <button 
                type="button" 
                className="wf-drawer-btn outline"
                onClick={() => setOpenActionMenuId(openActionMenuId === selectedWorkflow.id ? null : selectedWorkflow.id)}
              >
                <MoreVertical size={11} />
                <span>More Actions</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Row 5: Bottom 3 Analytics Cards */}
      <div className="wf-bottom-grid">
        {/* Card 1: Workflows by Module */}
        <div className="wf-card">
          <div className="wf-card-header">
            <div className="wf-card-title">
              <PieChart size={13} color="#2563eb" />
              <span>Workflows by Module</span>
            </div>
          </div>

          <div className="wf-donut-wrap">
            <div className="wf-donut-svg-wrap">
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                {/* Circumference = 2 * PI * 38 ≈ 238.7
                    6 Trade (33.3%) -> 79.6
                    3 Settlement (16.7%) -> 39.8
                    2 User Management (11.1%) -> 26.5
                    2 Compliance (11.1%) -> 26.5
                    2 System Settings (11.1%) -> 26.5
                    2 Reports (11.1%) -> 26.5
                    1 Others (5.6%) -> 13.3
                */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="14" strokeDasharray="79.6 238.7" strokeDashoffset="0" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#3b82f6" strokeWidth="14" strokeDasharray="39.8 238.7" strokeDashoffset="-79.6" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="14" strokeDasharray="26.5 238.7" strokeDashoffset="-119.4" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="14" strokeDasharray="26.5 238.7" strokeDashoffset="-145.9" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ec4899" strokeWidth="14" strokeDasharray="26.5 238.7" strokeDashoffset="-172.4" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14" strokeDasharray="26.5 238.7" strokeDashoffset="-198.9" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#94a3b8" strokeWidth="14" strokeDasharray="13.3 238.7" strokeDashoffset="-225.4" />
              </svg>
              <div className="wf-donut-center">
                <span className="wf-donut-center-val">18</span>
                <span className="wf-donut-center-lbl">Total Workflows</span>
              </div>
            </div>

            <div className="wf-donut-legend">
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                  <span className="wf-donut-legend-name">Trade Management</span>
                </div>
                <span className="wf-donut-legend-val">6 (33.3%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                  <span className="wf-donut-legend-name">Settlement</span>
                </div>
                <span className="wf-donut-legend-val">3 (16.7%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                  <span className="wf-donut-legend-name">User Management</span>
                </div>
                <span className="wf-donut-legend-val">2 (11.1%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                  <span className="wf-donut-legend-name">Compliance</span>
                </div>
                <span className="wf-donut-legend-val">2 (11.1%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#ec4899' }}></span>
                  <span className="wf-donut-legend-name">System Settings</span>
                </div>
                <span className="wf-donut-legend-val">2 (11.1%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                  <span className="wf-donut-legend-name">Reports</span>
                </div>
                <span className="wf-donut-legend-val">2 (11.1%)</span>
              </div>
              <div className="wf-donut-legend-row">
                <div className="wf-donut-legend-left">
                  <span className="wf-donut-legend-dot" style={{ backgroundColor: '#94a3b8' }}></span>
                  <span className="wf-donut-legend-name">Others</span>
                </div>
                <span className="wf-donut-legend-val">1 (5.6%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Workflows by Status */}
        <div className="wf-card">
          <div className="wf-card-header">
            <div className="wf-card-title">
              <BarChart2 size={13} color="#2563eb" />
              <span>Workflows by Status</span>
            </div>
          </div>

          <div className="wf-bars-wrap">
            <div className="wf-bar-row">
              <span className="wf-bar-lbl">Active</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '83.3%', backgroundColor: '#10b981' }}></div>
              </div>
              <span className="wf-bar-val">15 (83.3%)</span>
            </div>

            <div className="wf-bar-row">
              <span className="wf-bar-lbl">Inactive</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '16.7%', backgroundColor: '#ef4444' }}></div>
              </div>
              <span className="wf-bar-val">3 (16.7%)</span>
            </div>
          </div>
        </div>

        {/* Card 3: Approval Levels Distribution */}
        <div className="wf-card">
          <div className="wf-card-header">
            <div className="wf-card-title">
              <BarChart2 size={13} color="#2563eb" />
              <span>Approval Levels Distribution</span>
            </div>
          </div>

          <div className="wf-bars-wrap">
            <div className="wf-bar-row">
              <span className="wf-bar-lbl">1 Level</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '11.1%', backgroundColor: '#8b5cf6' }}></div>
              </div>
              <span className="wf-bar-val">2 (11.1%)</span>
            </div>

            <div className="wf-bar-row">
              <span className="wf-bar-lbl">2 Levels</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '44.4%', backgroundColor: '#2563eb' }}></div>
              </div>
              <span className="wf-bar-val">8 (44.4%)</span>
            </div>

            <div className="wf-bar-row">
              <span className="wf-bar-lbl">3 Levels</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '33.3%', backgroundColor: '#f97316' }}></div>
              </div>
              <span className="wf-bar-val">6 (33.3%)</span>
            </div>

            <div className="wf-bar-row">
              <span className="wf-bar-lbl">4+ Levels</span>
              <div className="wf-bar-track">
                <div className="wf-bar-fill" style={{ width: '11.1%', backgroundColor: '#ef4444' }}></div>
              </div>
              <span className="wf-bar-val">2 (11.1%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Create Workflow Modal */}
      {isCreateModalOpen && (
        <div className="wf-modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="wf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="wf-modal-header">
              <h3>Create Approval Workflow</h3>
              <button 
                type="button" 
                className="wf-details-close-btn"
                onClick={() => setIsCreateModalOpen(false)}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveCreate}>
              <div className="wf-modal-body">
                <div className="wf-form-group full-width">
                  <label>Workflow Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Counterparty Onboarding Approval" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Module *</label>
                  <select 
                    value={formData.module}
                    onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                  >
                    <option value="Trade Management">Trade Management</option>
                    <option value="Settlement">Settlement</option>
                    <option value="User Management">User Management</option>
                    <option value="System Settings">System Settings</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Reports">Reports</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Approval Levels (1 - 5) *</label>
                  <select 
                    value={formData.levels}
                    onChange={(e) => setFormData({ ...formData, levels: Number(e.target.value) })}
                  >
                    <option value={1}>1 Level</option>
                    <option value={2}>2 Levels</option>
                    <option value={3}>3 Levels</option>
                    <option value={4}>4 Levels</option>
                    <option value={5}>5 Levels</option>
                  </select>
                </div>

                <div className="wf-form-group full-width">
                  <label>Description</label>
                  <input 
                    type="text" 
                    placeholder="Brief description of the workflow purpose" 
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Approval Type</label>
                  <select 
                    value={formData.approvalType}
                    onChange={(e) => setFormData({ ...formData, approvalType: e.target.value as any })}
                  >
                    <option value="Sequential">Sequential (One by one)</option>
                    <option value="Parallel">Parallel (Simultaneous)</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Approval Required</label>
                  <select 
                    value={formData.approvalRequired}
                    onChange={(e) => setFormData({ ...formData, approvalRequired: e.target.value as any })}
                  >
                    <option value="All Levels">All Levels (Unanimous)</option>
                    <option value="Any Level">Any Level</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Escalation SLA Time</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 24 hours" 
                    value={formData.escalationTime}
                    onChange={(e) => setFormData({ ...formData, escalationTime: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Delegation & Escalation</label>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '11px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.allowDelegation}
                        onChange={(e) => setFormData({ ...formData, allowDelegation: e.target.checked })}
                      />
                      <span>Allow Delegation</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.autoEscalation}
                        onChange={(e) => setFormData({ ...formData, autoEscalation: e.target.checked })}
                      />
                      <span>Auto Escalation</span>
                    </label>
                  </div>
                </div>

                <div className="wf-form-group full-width">
                  <label>Applicable Conditions (One per line)</label>
                  <textarea 
                    rows={3}
                    placeholder="Trade Value > ₹10 Lakhs&#10;Risk Rating >= Medium"
                    value={formData.conditionsText}
                    onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="wf-modal-footer">
                <button 
                  type="button" 
                  className="wf-btn-cancel"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="wf-btn-submit"
                >
                  Create Workflow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Workflow Modal */}
      {isEditModalOpen && (
        <div className="wf-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="wf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="wf-modal-header">
              <h3>Edit Approval Workflow</h3>
              <button 
                type="button" 
                className="wf-details-close-btn"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="wf-modal-body">
                <div className="wf-form-group full-width">
                  <label>Workflow Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Module *</label>
                  <select 
                    value={formData.module}
                    onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                  >
                    <option value="Trade Management">Trade Management</option>
                    <option value="Settlement">Settlement</option>
                    <option value="User Management">User Management</option>
                    <option value="System Settings">System Settings</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Reports">Reports</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Approval Levels (1 - 5) *</label>
                  <select 
                    value={formData.levels}
                    onChange={(e) => setFormData({ ...formData, levels: Number(e.target.value) })}
                  >
                    <option value={1}>1 Level</option>
                    <option value={2}>2 Levels</option>
                    <option value={3}>3 Levels</option>
                    <option value={4}>4 Levels</option>
                    <option value={5}>5 Levels</option>
                  </select>
                </div>

                <div className="wf-form-group full-width">
                  <label>Description</label>
                  <input 
                    type="text" 
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Approval Type</label>
                  <select 
                    value={formData.approvalType}
                    onChange={(e) => setFormData({ ...formData, approvalType: e.target.value as any })}
                  >
                    <option value="Sequential">Sequential</option>
                    <option value="Parallel">Parallel</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Approval Required</label>
                  <select 
                    value={formData.approvalRequired}
                    onChange={(e) => setFormData({ ...formData, approvalRequired: e.target.value as any })}
                  >
                    <option value="All Levels">All Levels</option>
                    <option value="Any Level">Any Level</option>
                  </select>
                </div>

                <div className="wf-form-group">
                  <label>Escalation SLA Time</label>
                  <input 
                    type="text" 
                    value={formData.escalationTime}
                    onChange={(e) => setFormData({ ...formData, escalationTime: e.target.value })}
                  />
                </div>

                <div className="wf-form-group">
                  <label>Delegation & Escalation</label>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '11px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.allowDelegation}
                        onChange={(e) => setFormData({ ...formData, allowDelegation: e.target.checked })}
                      />
                      <span>Allow Delegation</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.autoEscalation}
                        onChange={(e) => setFormData({ ...formData, autoEscalation: e.target.checked })}
                      />
                      <span>Auto Escalation</span>
                    </label>
                  </div>
                </div>

                <div className="wf-form-group full-width">
                  <label>Applicable Conditions (One per line)</label>
                  <textarea 
                    rows={3}
                    value={formData.conditionsText}
                    onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="wf-modal-footer">
                <button 
                  type="button" 
                  className="wf-btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="wf-btn-submit"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Message */}
      {toastMessage && (
        <div className="wf-toast">
          <CheckCircle size={14} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}
      </div>
    </div>
  );
};

export default ApprovalWorkflow;
