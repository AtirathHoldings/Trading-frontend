import React, { useState, useMemo, useEffect, useRef } from 'react';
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


const TradingRuleConfiguration: React.FC = () => {
  const [rules, setRules] = useState<TradingRuleItem[]>([]);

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
      const items = data?.rules || data;
      if (items && Array.isArray(items)) {
        const mapped = items.map(mapRule);
        setRules(mapped);
      } else {
        setRules([]);
      }
    }).catch(err => {
      console.error('Failed to fetch trading rules:', err);
      setRules([]);
    });
  }, []);
  const [activeTab, setActiveTab] = useState<string>('All Rules');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Rule Categories');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [selectedModule, setSelectedModule] = useState<string>('All Modules');
  const [selectedCompany, setSelectedCompany] = useState<string>('All Companies');
  const [showCompanyMenu, setShowCompanyMenu] = useState<boolean>(false);
  const [companySearch, setCompanySearch] = useState<string>('');
  const companyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(e.target as Node)) {
        setShowCompanyMenu(false);
        setCompanySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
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
            <div ref={companyMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="trc-company-select"
                onClick={() => {
                  setShowCompanyMenu((o) => {
                    if (o) setCompanySearch('');
                    return !o;
                  });
                }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', cursor: 'pointer' }}
              >
                <span>{selectedCompany}</span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>▼</span>
              </button>

              {showCompanyMenu && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={companySearch}
                        onChange={(e) => setCompanySearch(e.target.value)}
                        placeholder="Search company..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {companySearch && (
                        <button
                          type="button"
                          onClick={() => setCompanySearch('')}
                          aria-label="Clear search"
                          style={{ position: 'absolute', right: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '4px', maxHeight: '220px', overflowY: 'auto' }}>
                    {(() => {
                      const allCompanies = Array.from(new Set(['All Companies', ...(rules.map((r: any) => r.company).filter(Boolean) as string[]), 'Sunrise Ventures', 'Green Future Fund']));
                      const filtered = allCompanies.filter((c) =>
                        c.toLowerCase().includes(companySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching companies</div>
                        );
                      }
                      return filtered.map((c) => (
                        <div
                          key={c}
                          onClick={() => {
                            setSelectedCompany(c);
                            setShowCompanyMenu(false);
                            setCompanySearch('');
                            showToast(`Switched view to ${c}`);
                          }}
                          style={{ padding: '7px 10px', fontSize: '12px', borderRadius: '6px', fontWeight: selectedCompany === c ? 600 : 500, color: selectedCompany === c ? '#2563eb' : '#334155', backgroundColor: selectedCompany === c ? '#eff6ff' : 'transparent', cursor: 'pointer' }}
                        >
                          {c}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button 
              type="button" 
              className="trc-create-btn"
              onClick={openCreateModal}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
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
              <span className="trc-kpi-value">{rules.length}</span>
              <span className="trc-kpi-trend">From live API</span>
            </div>
          </div>

          {/* Card 2: Active Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap green">
              <CheckCircle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Active Rules</span>
              <span className="trc-kpi-value">{rules.filter(r => r.status === 'Active').length}</span>
              <span className="trc-kpi-trend">Active rules</span>
            </div>
          </div>

          {/* Card 3: Inactive Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap red">
              <PauseCircle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Inactive Rules</span>
              <span className="trc-kpi-value">{rules.filter(r => r.status === 'Inactive').length}</span>
              <span className="trc-kpi-trend">Inactive rules</span>
            </div>
          </div>

          {/* Card 4: Risk Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap amber">
              <AlertTriangle size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Risk Rules</span>
              <span className="trc-kpi-value">{rules.filter(r => r.category === 'Risk Management').length}</span>
              <span className="trc-kpi-trend">Risk category</span>
            </div>
          </div>

          {/* Card 5: Compliance Rules */}
          <div className="trc-kpi-card">
            <div className="trc-kpi-icon-wrap purple">
              <FileText size={18} />
            </div>
            <div className="trc-kpi-details">
              <span className="trc-kpi-title">Compliance Rules</span>
              <span className="trc-kpi-value">{rules.filter(r => r.category === 'Compliance').length}</span>
              <span className="trc-kpi-trend">Compliance category</span>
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
                      <div style={{ color: '#94a3b8' }}>-</div>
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
          {(() => {
            const total = rules.length || 1;
            const catCounts: Record<string, number> = {};
            rules.forEach(r => {
              const key = r.category || 'Others';
              catCounts[key] = (catCounts[key] || 0) + 1;
            });
            const palette = ['#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'];
            const entries = Object.entries(catCounts).slice(0, 5);
            const circumference = 238.76;
            let offset = 0;

            return (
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
                      {entries.length === 0 ? (
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#e2e8f0" strokeWidth="15" />
                      ) : entries.map(([name, count], idx) => {
                        const dash = (count / total) * circumference;
                        const currentOffset = offset;
                        offset -= dash;
                        return (
                          <circle
                            key={name}
                            cx="50" cy="50" r="38"
                            fill="transparent"
                            stroke={palette[idx % palette.length]}
                            strokeWidth="15"
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={currentOffset}
                            transform="rotate(-90 50 50)"
                          />
                        );
                      })}
                    </svg>

                    <div className="trc-donut-center-text">
                      <span className="total">{rules.length}</span>
                      <span className="label">Total Rules</span>
                    </div>
                  </div>

                  {/* Donut Legend */}
                  <div className="trc-donut-legend">
                    {entries.map(([name, count], idx) => (
                      <div key={name} className="trc-legend-item">
                        <div className="trc-legend-left">
                          <span className="trc-legend-dot" style={{ backgroundColor: palette[idx % palette.length] }}></span>
                          <span className="trc-legend-label">{name}</span>
                        </div>
                        <span className="trc-legend-val">
                          {count} ({rules.length > 0 ? ((count / rules.length) * 100).toFixed(1) : '0.0'}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 2: Rules by Status (Bar Chart) */}
          {(() => {
            const total = rules.length || 1;
            const activeCount = rules.filter(r => r.status === 'Active').length;
            const inactiveCount = rules.filter(r => r.status === 'Inactive').length;
            const activePct = rules.length > 0 ? ((activeCount / total) * 100).toFixed(1) : '0.0';
            const inactivePct = rules.length > 0 ? ((inactiveCount / total) * 100).toFixed(1) : '0.0';

            return (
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
                      <span className="trc-bar-val">{activeCount} ({activePct}%)</span>
                    </div>
                    <div className="trc-bar-track">
                      <div className="trc-bar-fill" style={{ width: `${activePct}%`, backgroundColor: '#10b981' }}></div>
                    </div>
                  </div>

                  <div className="trc-bar-item">
                    <div className="trc-bar-label-row">
                      <span className="trc-bar-name">Inactive</span>
                      <span className="trc-bar-val">{inactiveCount} ({inactivePct}%)</span>
                    </div>
                    <div className="trc-bar-track">
                      <div className="trc-bar-fill" style={{ width: `${inactivePct}%`, backgroundColor: '#ef4444' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Card 3: Rules by Priority (Bar Chart) */}
          {(() => {
            const total = rules.length || 1;
            const priorities: { label: 'Low' | 'Medium' | 'High' | 'Critical'; color: string }[] = [
              { label: 'Low', color: '#94a3b8' },
              { label: 'Medium', color: '#f59e0b' },
              { label: 'High', color: '#f97316' },
              { label: 'Critical', color: '#dc2626' }
            ];

            return (
              <div className="trc-card">
                <div className="trc-card-header">
                  <span className="trc-card-title">
                    <Layers size={14} color="#2563eb" />
                    <span>Rules by Priority</span>
                  </span>
                </div>

                <div className="trc-bar-chart-list">
                  {priorities.map(p => {
                    const count = rules.filter(r => r.priority === p.label).length;
                    const pct = rules.length > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
                    return (
                      <div key={p.label} className="trc-bar-item">
                        <div className="trc-bar-label-row">
                          <span className="trc-bar-name">{p.label}</span>
                          <span className="trc-bar-val">{count} ({pct}%)</span>
                        </div>
                        <div className="trc-bar-track">
                          <div className="trc-bar-fill" style={{ width: `${pct}%`, backgroundColor: p.color }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Modal: Create Rule */}
      {isCreateModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '660px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.12), 0 8px 10px -6px rgba(0,0,0,0.08)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Settings size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                    Create Trading Rule
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                    Define trading limits, risk parameters, and validation conditions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} style={{ padding: '14px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Rule Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Settlement Margin Cap"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Trading Limit">Trading Limit</option>
                    <option value="Risk Management">Risk Management</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Market Rule">Market Rule</option>
                    <option value="Custom Rule">Custom Rule</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Type *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Threshold, Validation"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Description *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Brief description of the rule..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Limit Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.limitType}
                    onChange={(e) => setFormData({ ...formData, limitType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Maximum Value *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.maxValue}
                    onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Applies To *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.appliesTo}
                    onChange={(e) => setFormData({ ...formData, appliesTo: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Conditions (one per line) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formData.conditionsText}
                    onChange={(e) => setFormData({ ...formData, conditionsText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      color: '#0f172a',
                      outline: 'none',
                      boxSizing: 'border-box',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '14px',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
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
