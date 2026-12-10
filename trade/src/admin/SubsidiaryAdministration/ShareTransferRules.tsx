import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X,
  ArrowUp,
  ArrowDown,
  Layers,
  BarChart2,
  PieChart as PieChartIcon,
  Edit2,
  Copy,
  Clock
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareTransferRules.css';

interface TransferRuleItem {
  id: number;
  name: string;
  type: 'Approval Workflow' | 'Pre-emptive Right' | 'Restriction' | 'General Rule';
  typeBadge: 'workflow' | 'preemptive' | 'restriction' | 'general';
  shareClasses: string;
  conditions: string;
  approvalRequired: string;
  status: 'Active' | 'Inactive';
  description: string;
  effectiveFrom: string;
  createdBy: string;
  createdOn: string;
  lastUpdated: string;
}

const ShareTransferRules: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Rules' | 'Transfer Restrictions' | 'Approval Workflow' | 'Pre-emptive Rights' | 'Other Rules'>('All Rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRuleId, setSelectedRuleId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Conditions' | 'Approval Flow' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isAddRuleModalOpen, setIsAddRuleModalOpen] = useState(false);

  // New Rule Form State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState<'Approval Workflow' | 'Pre-emptive Right' | 'Restriction' | 'General Rule'>('Approval Workflow');
  const [newShareClass, setNewShareClass] = useState('Equity Shares (ES)');
  const [newCondition, setNewCondition] = useState('');
  const [newApproval, setNewApproval] = useState('Yes (Board)');
  const [newDescription, setNewDescription] = useState('');

  const [rulesList, setRulesList] = useState<TransferRuleItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareTransferRules(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.rules) {
        const mapped = data.rules.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          name: r.ruleName || r.name || '',
          type: r.ruleType || r.type || 'General Rule',
          typeBadge: ((r.ruleType || r.type || 'general').toLowerCase().replace(/[^a-z0-9]/g, '')) as any,
          shareClasses: r.applicableShareClasses || r.shareClasses || 'All Classes',
          conditions: r.conditions || '',
          approvalRequired: r.approvalRequired || 'No',
          status: r.status || 'Active',
          description: r.description || `${r.ruleName || r.name || 'Transfer rule'} defined for subsidiary.`,
          effectiveFrom: r.effectiveFrom || '01 Jan 2025',
          createdBy: r.createdBy || 'Compliance Head',
          createdOn: r.createdOn || '',
          lastUpdated: r.lastUpdated || ''
        }));
        setRulesList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Tab Filtering
  const filteredRules = (rulesList || []).filter(rule => {
    // Tab match
    if (activeTab === 'Transfer Restrictions' && rule.type !== 'Restriction') return false;
    if (activeTab === 'Approval Workflow' && rule.type !== 'Approval Workflow') return false;
    if (activeTab === 'Pre-emptive Rights' && rule.type !== 'Pre-emptive Right') return false;
    if (activeTab === 'Other Rules' && rule.type !== 'General Rule') return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (rule.name || '').toLowerCase().includes(q) ||
        (rule.type || '').toLowerCase().includes(q) ||
        (rule.shareClasses || '').toLowerCase().includes(q) ||
        (rule.conditions || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedRule = rulesList.find(r => r.id === selectedRuleId) || rulesList[0];

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    let badgeType: 'workflow' | 'preemptive' | 'restriction' | 'general' = 'workflow';
    if (newRuleType === 'Pre-emptive Right') badgeType = 'preemptive';
    if (newRuleType === 'Restriction') badgeType = 'restriction';
    if (newRuleType === 'General Rule') badgeType = 'general';

    const newRule: TransferRuleItem = {
      id: rulesList.length + 1,
      name: newRuleName,
      type: newRuleType,
      typeBadge: badgeType,
      shareClasses: newShareClass,
      conditions: newCondition || 'Standard terms apply',
      approvalRequired: newApproval,
      status: 'Active',
      description: newDescription || `${newRuleName} defined for subsidiary administration.`,
      effectiveFrom: 'Today',
      createdBy: 'Admin User',
      createdOn: 'Just now',
      lastUpdated: 'Just now'
    };

    setRulesList([...rulesList, newRule]);
    setSelectedRuleId(newRule.id);
    setIsDetailsOpen(true);
    setIsAddRuleModalOpen(false);

    // Reset
    setNewRuleName('');
    setNewCondition('');
    setNewDescription('');
  };

  return (
    <div className="str-container">
      {/* Universal Top Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration" 
      />

      {/* Main Content Area */}
      <div className="str-content">
        {/* Title Row */}
        <div className="str-header-row">
          <div className="str-title-area">
            <h1>Share Transfer Rules</h1>
            <p>Define and manage rules for transfer of shares, approvals, restrictions and compliance checks.</p>
          </div>

          <div className="str-actions-area">
            <button className="str-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} color="#64748b" />
            </button>

            <div className="str-status-pill">
              <span className="str-dot-green"></span>
              <span>Active</span>
              <ChevronDown size={12} color="#15803d" />
            </div>

            <button 
              className="btn-add-rule" 
              type="button"
              onClick={() => setIsAddRuleModalOpen(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Rule</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="str-kpi-row">
          {/* Card 1: Total Rules */}
          <div className="str-kpi-card card-blue">
            <div className="str-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="4.5" y="6.5" width="15" height="15" rx="3" fill="#2563eb" />
                <path d="M8 3.5h5a2 2 0 0 1 2 2V7H6v-1.5a2 2 0 0 1 2-2z" fill="#1d4ed8" />
                <circle cx="17.5" cy="5.5" r="2.2" fill="#2563eb" />
                <path d="M8.5 14.5l2.2 2.2 4.8-5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Total Rules</span>
              <span className="str-kpi-value">8</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+14%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Applicable Share Classes */}
          <div className="str-kpi-card card-purple">
            <div className="str-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Applicable Share Classes</span>
              <span className="str-kpi-value">4</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Restricted Transfers */}
          <div className="str-kpi-card card-rose">
            <div className="str-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M4.47 21h15.06c1.54 0 2.5-1.67 1.73-3L13.73 4.99c-.77-1.33-2.69-1.33-3.46 0L2.74 18c-.77 1.33.19 3 1.73 3z" fill="#ef4444" />
                <path d="M12 9v5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="17" r="1.1" fill="#ffffff" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Restricted Transfers</span>
              <span className="str-kpi-value">2</span>
              <div className="str-kpi-trend negative">
                <ArrowDown size={11} strokeWidth={2.8} />
                <span>-33%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Auto Approved Transfers */}
          <div className="str-kpi-card card-blue">
            <div className="str-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#2563eb" />
                <path d="M8 12.3l2.8 2.8 5.4-5.6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="str-kpi-info">
              <span className="str-kpi-title">Auto Approved Transfers</span>
              <span className="str-kpi-value">3</span>
              <div className="str-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+50%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Layout: Left Column (Table + 3 Analytics Cards) vs Right Column (Rule Details Full Height) */}
        <div className={`str-main-layout ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* ================= LEFT COLUMN ================= */}
          <div className="str-left-column">
            {/* Rules Table Card */}
            <div className="str-card str-table-card">
              {/* Header with Tabs and Search */}
              <div className="str-card-header">
                <div className="str-tabs-nav">
                  {(['All Rules', 'Transfer Restrictions', 'Approval Workflow', 'Pre-emptive Rights', 'Other Rules'] as const).map(tab => {
                    let count = 0;
                    if (tab === 'All Rules') count = 8;
                    if (tab === 'Transfer Restrictions') count = 3;
                    if (tab === 'Approval Workflow') count = 2;
                    if (tab === 'Pre-emptive Rights') count = 1;
                    if (tab === 'Other Rules') count = 2;

                    return (
                      <button
                        key={tab}
                        type="button"
                        className={`str-tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="str-table-controls">
                  <div className="str-search-box">
                    <Search size={14} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by rule name, share class..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="str-table-wrapper">
                <table className="str-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '28px' }}>#</th>
                      <th>Rule Name</th>
                      <th>Rule Type</th>
                      <th>Applicable Share Classes</th>
                      <th>Conditions</th>
                      <th>Approval Required</th>
                      <th>Status</th>
                      <th style={{ width: '26px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No transfer rules found
                        </td>
                      </tr>
                    ) : (
                      filteredRules.map((rule) => {
                        const isSelected = selectedRuleId === rule.id && isDetailsOpen;
                        return (
                          <tr 
                            key={rule.id}
                            className={isSelected ? 'selected-row' : ''}
                            onClick={() => {
                              setSelectedRuleId(rule.id);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <td className="str-col-num">{rule.id}</td>
                            <td className="str-rule-name-cell">{rule.name}</td>
                            <td>
                              <span className={`str-badge-type ${rule.typeBadge}`}>
                                {rule.type}
                              </span>
                            </td>
                            <td>{rule.shareClasses}</td>
                            <td style={{ color: '#475569' }}>{rule.conditions}</td>
                            <td style={{ fontWeight: 500 }}>{rule.approvalRequired}</td>
                            <td>
                              <span className={`str-badge-status ${(rule.status || "Active").toLowerCase()}`}>
                                {rule.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="str-action-btn" type="button" title="Actions">
                                <MoreVertical size={14} color="#2563eb" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="str-table-footer">
                <span>Showing {filteredRules.length === 0 ? 0 : 1} to {filteredRules.length} of {rulesList.length} rules</span>
                <div className="str-pagination-group">
                  <div className="str-pagination-controls">
                    <button 
                      className="str-page-btn" 
                      type="button" 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                    >
                      &lt;
                    </button>
                    <button className="str-page-btn active" type="button">
                      1
                    </button>
                    <button 
                      className="str-page-btn" 
                      type="button" 
                      disabled={true}
                    >
                      &gt;
                    </button>
                  </div>
                  <select className="str-page-size-select">
                    <option value="10">10 / page</option>
                    <option value="25">25 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 3 Analytics Cards in a Row */}
            <div className="str-analytics-row">
              {/* Card 1: Rules by Type */}
              <div className="str-card str-chart-card">
                <div className="str-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Rules by Type</h3>
                </div>
                <div className="str-donut-container">
                  <div className="str-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Circumference = 2 * PI * 40 ≈ 251.327 */}
                      {/* 1. Blue: Approval Workflow 25.0% (12 to 3 o'clock) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#3b82f6"
                        strokeWidth="18"
                        strokeDasharray="62.83 188.5"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Salmon: Restriction 25.0% (3 to 6 o'clock) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f87171"
                        strokeWidth="18"
                        strokeDasharray="62.83 188.5"
                        strokeDashoffset="-62.83"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Purple: Pre-emptive Right 25.0% (6 to 9 o'clock) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#c084fc"
                        strokeWidth="18"
                        strokeDasharray="62.83 188.5"
                        strokeDashoffset="-125.66"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 4. Green: General Rule 25.0% (9 to 12 o'clock) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="18"
                        strokeDasharray="62.83 188.5"
                        strokeDashoffset="-188.5"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                        8
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#64748b">
                        Total Rules
                      </text>
                    </svg>
                  </div>

                  <div className="str-donut-legend-col">
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                        <span>Approval Workflow</span>
                      </div>
                      <span className="str-legend-val">25.0% (2)</span>
                    </div>
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                        <span>Restriction</span>
                      </div>
                      <span className="str-legend-val">25.0% (2)</span>
                    </div>
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#c084fc' }}></span>
                        <span>Pre-emptive Right</span>
                      </div>
                      <span className="str-legend-val">25.0% (2)</span>
                    </div>
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span>General Rule</span>
                      </div>
                      <span className="str-legend-val">25.0% (2)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Applicable Share Classes Bar Chart */}
              <div className="str-card str-chart-card">
                <div className="str-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Applicable Share Classes</h3>
                </div>
                <div className="str-bar-chart-wrapper">
                  <svg className="str-bar-chart-svg" viewBox="0 0 320 120">
                    {/* Grid Lines */}
                    <line x1="28" y1="18" x2="295" y2="18" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="36" x2="295" y2="36" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="54" x2="295" y2="54" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="72" x2="295" y2="72" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="90" x2="295" y2="90" stroke="#e2e8f0" />

                    {/* Y-axis Labels */}
                    <text x="22" y="21" textAnchor="end" fontSize="7.5" fill="#94a3b8">5</text>
                    <text x="22" y="39" textAnchor="end" fontSize="7.5" fill="#94a3b8">4</text>
                    <text x="22" y="57" textAnchor="end" fontSize="7.5" fill="#94a3b8">3</text>
                    <text x="22" y="75" textAnchor="end" fontSize="7.5" fill="#94a3b8">2</text>
                    <text x="22" y="93" textAnchor="end" fontSize="7.5" fill="#94a3b8">1</text>

                    {/* Bars */}
                    {/* Bar 1: Equity Shares (ES) = 4 */}
                    <rect x="52" y="36" width="22" height="54" rx="2" fill="#60a5fa" />
                    <text x="63" y="30" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">4</text>

                    {/* Bar 2: Preference Shares (PS) = 2 */}
                    <rect x="122" y="72" width="22" height="18" rx="2" fill="#60a5fa" />
                    <text x="133" y="66" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">2</text>

                    {/* Bar 3: ESOP (ESOP) = 2 */}
                    <rect x="192" y="72" width="22" height="18" rx="2" fill="#60a5fa" />
                    <text x="203" y="66" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">2</text>

                    {/* Bar 4: Series A Preference (A1) = 1 */}
                    <rect x="262" y="81" width="22" height="9" rx="2" fill="#60a5fa" />
                    <text x="273" y="75" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">1</text>

                    {/* X-axis Category Labels */}
                    <text x="63" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Equity</text>
                    <text x="63" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">Shares (ES)</text>

                    <text x="133" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Preference</text>
                    <text x="133" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">Shares (PS)</text>

                    <text x="203" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">ESOP</text>
                    <text x="203" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">(ESOP)</text>

                    <text x="273" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Series A</text>
                    <text x="273" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">Preference (A1)</text>
                  </svg>
                </div>
              </div>

              {/* Card 3: Transfer Approval Status (YTD) */}
              <div className="str-card str-chart-card">
                <div className="str-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Transfer Approval Status (YTD)</h3>
                </div>
                <div className="str-donut-container">
                  <div className="str-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Circumference = 2 * PI * 40 ≈ 251.327 */}
                      {/* Approved: 70/120 = 58.33% = 146.6 */}
                      {/* Pending: 30/120 = 25.0% = 62.83 */}
                      {/* Rejected: 20/120 = 16.67% = 41.89 */}
                      {/* 1. Green: Approved 58.3% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="18"
                        strokeDasharray="146.6 104.7"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Orange: Pending 25.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="18"
                        strokeDasharray="62.83 188.5"
                        strokeDashoffset="-146.6"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Red: Rejected 16.7% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#ef4444"
                        strokeWidth="18"
                        strokeDasharray="41.89 209.4"
                        strokeDashoffset="-209.43"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                        120
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="7.5" fill="#64748b">
                        Transfer Requests
                      </text>
                    </svg>
                  </div>

                  <div className="str-donut-legend-col">
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span>Approved</span>
                      </div>
                      <span className="str-legend-val">70 (58.3%)</span>
                    </div>
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                        <span>Pending</span>
                      </div>
                      <span className="str-legend-val">30 (25.0%)</span>
                    </div>
                    <div className="str-legend-row">
                      <div className="str-legend-label">
                        <span className="str-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                        <span>Rejected</span>
                      </div>
                      <span className="str-legend-val">20 (16.7%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Rule Details Panel (Full Height) ================= */}
          {isDetailsOpen && selectedRule && selectedRule.name && (
            <div className="str-right-column">
              <div className="str-card str-details-card">
                <div className="str-details-body">
                  <div className="str-details-header">
                    <h3>Rule Details</h3>
                    <button 
                      className="str-close-btn" 
                      type="button"
                      onClick={() => setIsDetailsOpen(false)}
                      title="Close Details Panel"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {/* Banner */}
                  <div className="str-rule-banner">
                    <div className="str-banner-icon">
                      <Layers size={18} color="#2563eb" />
                    </div>
                    <div className="str-banner-info">
                      <div className="str-banner-title-row">
                        <span className="str-banner-title">{selectedRule.name}</span>
                        <span className="str-pill-active">
                          <span className="str-dot-green"></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </div>
                      <div className="str-banner-sub-row">
                        <span className={`str-badge-type ${selectedRule.typeBadge}`}>
                          {selectedRule.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs */}
                  <div className="str-subtabs-nav">
                    {(['Details', 'Conditions', 'Approval Flow', 'History'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        className={`str-subtab-item ${activeDetailsTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveDetailsTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Details List (2-column layout matching screenshot) */}
                  <div className="str-details-list">
                    <div className="str-details-row">
                      <span className="str-details-label">Rule Name</span>
                      <span className="str-details-val">{selectedRule.name}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Rule Type</span>
                      <span className="str-details-val">{selectedRule.type}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Applicable Share Classes</span>
                      <span className="str-details-val">{selectedRule.shareClasses}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Description</span>
                      <span className="str-details-val">{selectedRule.description}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Conditions</span>
                      <span className="str-details-val">{selectedRule.conditions}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Approval Required</span>
                      <span className="str-details-val">{selectedRule.approvalRequired}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Effective From</span>
                      <span className="str-details-val">{selectedRule.effectiveFrom}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Status</span>
                      <span className="str-details-val">
                        <span className="str-pill-active">
                          <span className="str-dot-green"></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Created By</span>
                      <span className="str-details-val">{selectedRule.createdBy}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Created On</span>
                      <span className="str-details-val">{selectedRule.createdOn}</span>
                    </div>

                    <div className="str-details-row">
                      <span className="str-details-label">Last Updated</span>
                      <span className="str-details-val">{selectedRule.lastUpdated}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="str-details-actions">
                  <button className="btn-edit-rule" type="button">
                    <Edit2 size={13} color="#ffffff" />
                    <span>Edit</span>
                  </button>
                  <button className="btn-dup-rule" type="button">
                    <Copy size={13} color="#2563eb" />
                    <span>Duplicate</span>
                  </button>
                  <button className="btn-more-rule" type="button">
                    <span>More</span>
                    <ChevronDown size={12} color="#2563eb" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Rule Modal */}
      {isAddRuleModalOpen && (
        <div className="str-modal-backdrop" onClick={() => setIsAddRuleModalOpen(false)}>
          <div className="str-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="str-modal-header">
              <h3>Add Share Transfer Rule</h3>
              <button 
                className="str-modal-close" 
                type="button" 
                onClick={() => setIsAddRuleModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRuleSubmit}>
              <div className="str-modal-body">
                <div className="str-form-group">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Board Approval for ES Transfer" 
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                    required
                  />
                </div>

                <div className="str-form-group">
                  <label>Rule Type *</label>
                  <select 
                    value={newRuleType}
                    onChange={(e) => setNewRuleType(e.target.value as any)}
                  >
                    <option value="Approval Workflow">Approval Workflow</option>
                    <option value="Pre-emptive Right">Pre-emptive Right</option>
                    <option value="Restriction">Restriction</option>
                    <option value="General Rule">General Rule</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Applicable Share Class *</label>
                  <select 
                    value={newShareClass}
                    onChange={(e) => setNewShareClass(e.target.value)}
                  >
                    <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                    <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                    <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                    <option value="Series A Preference (A1)">Series A Preference (A1)</option>
                    <option value="All Classes">All Classes</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Conditions *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Transfer to external party" 
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    required
                  />
                </div>

                <div className="str-form-group">
                  <label>Approval Required *</label>
                  <select 
                    value={newApproval}
                    onChange={(e) => setNewApproval(e.target.value)}
                  >
                    <option value="Yes (Board)">Yes (Board)</option>
                    <option value="Yes (HR + Board)">Yes (HR + Board)</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>

                <div className="str-form-group">
                  <label>Description</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide details about compliance, governance, and conditions..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="str-modal-footer">
                <button 
                  type="button" 
                  className="btn-dup-rule" 
                  onClick={() => setIsAddRuleModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-add-rule">
                  Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareTransferRules;
