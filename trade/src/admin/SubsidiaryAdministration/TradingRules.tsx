import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X,
  ArrowUp,
  BarChart2,
  PieChart as PieChartIcon,
  Edit2,
  Copy,
  Clock
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/TradingRules.css';

interface TradingRuleItem {
  id: number;
  name: string;
  type: 'Trading Window' | 'Price Limit' | 'Order Limit' | 'Eligibility Rule' | 'Compliance Rule' | 'Other Rule' | 'Approval Rule';
  typeBadge: 'window' | 'price' | 'order' | 'eligibility' | 'compliance' | 'other' | 'approval';
  shareClasses: string;
  parameters: string;
  status: 'Active' | 'Suspended' | 'Inactive';
  effectiveFrom: string;
  description: string;
  windowOpenDate?: string;
  windowCloseDate?: string;
  restrictedPeriod?: string;
  conditions?: string;
  createdBy: string;
  createdOn: string;
  lastUpdated: string;
}

const TradingRules: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All Trading Rules' | 'Trading Windows' | 'Price Limits' | 'Order Limits' | 'Eligibility Rules' | 'Other Rules'>('All Trading Rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRuleId, setSelectedRuleId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Applicable Classes' | 'Exceptions' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isAddRuleModalOpen, setIsAddRuleModalOpen] = useState(false);

  // New Rule Form State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState<TradingRuleItem['type']>('Trading Window');
  const [newShareClass, setNewShareClass] = useState('All Classes');
  const [newParameters, setNewParameters] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const [rulesList, setRulesList] = useState<TradingRuleItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getTradingRules(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.rules) {
        const mapped = data.rules.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          name: r.ruleName || r.name || '',
          type: r.ruleType || r.type || 'Trading Window',
          typeBadge: ((r.ruleType || r.type || 'window').toLowerCase().replace(/[^a-z0-9]/g, '')) as any,
          shareClasses: r.applicableShareClasses || r.shareClasses || 'All Classes',
          parameters: r.parameters || '',
          status: r.status || 'Active',
          effectiveFrom: r.effectiveFrom || '01 Jan 2025',
          description: r.description || `${r.ruleName || r.name || 'Trading rule'} defined for subsidiary.`,
          windowOpenDate: r.windowOpenDate || '1st day of quarter',
          windowCloseDate: r.windowCloseDate || '25th day of quarter',
          restrictedPeriod: r.restrictedPeriod || 'None',
          conditions: r.conditions || 'Standard market conditions apply.',
          createdBy: r.createdBy || 'Compliance Officer',
          createdOn: r.createdOn || '',
          lastUpdated: r.lastUpdated || ''
        }));
        setRulesList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Tab Filtering Logic
  const filteredRules = (rulesList || []).filter(rule => {
    if (activeTab === 'Trading Windows' && rule.type !== 'Trading Window') return false;
    if (activeTab === 'Price Limits' && rule.type !== 'Price Limit') return false;
    if (activeTab === 'Order Limits' && rule.type !== 'Order Limit') return false;
    if (activeTab === 'Eligibility Rules' && rule.type !== 'Eligibility Rule') return false;
    if (activeTab === 'Other Rules' && rule.type !== 'Other Rule' && rule.type !== 'Compliance Rule' && rule.type !== 'Approval Rule') return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (rule.name || '').toLowerCase().includes(q) ||
        (rule.type || '').toLowerCase().includes(q) ||
        (rule.shareClasses || '').toLowerCase().includes(q) ||
        (rule.parameters || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedRule = rulesList.find(r => r.id === selectedRuleId) || rulesList[0];

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    let badgeType: TradingRuleItem['typeBadge'] = 'window';
    if (newRuleType === 'Price Limit') badgeType = 'price';
    if (newRuleType === 'Order Limit') badgeType = 'order';
    if (newRuleType === 'Eligibility Rule') badgeType = 'eligibility';
    if (newRuleType === 'Compliance Rule') badgeType = 'compliance';
    if (newRuleType === 'Other Rule') badgeType = 'other';
    if (newRuleType === 'Approval Rule') badgeType = 'approval';

    const newRule: TradingRuleItem = {
      id: rulesList.length + 1,
      name: newRuleName,
      type: newRuleType,
      typeBadge: badgeType,
      shareClasses: newShareClass,
      parameters: newParameters || 'Standard terms apply',
      status: 'Active',
      effectiveFrom: '01 Jan 2025',
      description: newDescription || `${newRuleName} defined for subsidiary administration.`,
      windowOpenDate: '1st day of quarter',
      windowCloseDate: '25th day of quarter',
      restrictedPeriod: 'Last 5 days of quarter',
      conditions: 'Trades not allowed during restricted period.',
      createdBy: 'Priya Verma',
      createdOn: 'Just now',
      lastUpdated: 'Just now'
    };

    setRulesList([...rulesList, newRule]);
    setSelectedRuleId(newRule.id);
    setIsDetailsOpen(true);
    setIsAddRuleModalOpen(false);

    // Reset Form
    setNewRuleName('');
    setNewParameters('');
    setNewDescription('');
  };

  return (
    <div className="tr-container">
      {/* Universal Top Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration" 
      />

      {/* Main Content Area */}
      <div className="tr-content">
        {/* Title Row */}
        <div className="tr-header-row">
          <div className="tr-title-area">
            <h1>Trading Rules</h1>
            <p>Define and manage trading rules, order limits, trading windows, price bands and compliance requirements.</p>
          </div>

          <div className="tr-actions-area">
            <button className="tr-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} color="#64748b" />
            </button>

            <div className="tr-status-pill">
              <span className="tr-dot-green"></span>
              <span>Active</span>
              <ChevronDown size={12} color="#15803d" />
            </div>

            <button 
              className="btn-add-trading-rule" 
              type="button"
              onClick={() => setIsAddRuleModalOpen(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Trading Rule</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="tr-kpi-row">
          {/* Card 1: Total Trading Rules */}
          <div className="tr-kpi-card card-blue">
            <div className="tr-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="10" width="4" height="10" rx="1.5" fill="#2563eb" />
                <rect x="10" y="5" width="4" height="15" rx="1.5" fill="#2563eb" />
                <rect x="16" y="2" width="4" height="18" rx="1.5" fill="#2563eb" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Total Trading Rules</span>
              <span className="tr-kpi-value">10</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+25%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Active Rules */}
          <div className="tr-kpi-card card-green">
            <div className="tr-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#16a34a" />
                <path d="M12 6.5v5.5l3.5 2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Active Rules</span>
              <span className="tr-kpi-value">8</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+14%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Suspended Rules */}
          <div className="tr-kpi-card card-rose">
            <div className="tr-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#ef4444" />
                <rect x="9" y="8" width="2.2" height="8" rx="1.1" fill="#ffffff" />
                <rect x="12.8" y="8" width="2.2" height="8" rx="1.1" fill="#ffffff" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Suspended Rules</span>
              <span className="tr-kpi-value">1</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} color="#dc2626" />
                <span style={{ color: '#dc2626' }}>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Applicable Share Classes */}
          <div className="tr-kpi-card card-purple">
            <div className="tr-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#7c3aed">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="tr-kpi-info">
              <span className="tr-kpi-title">Applicable Share Classes</span>
              <span className="tr-kpi-value">4</span>
              <div className="tr-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Layout: Left Column (Table + 3 Analytics Cards) vs Right Column (Rule Details Full Height) */}
        <div className={`tr-main-layout ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* ================= LEFT COLUMN ================= */}
          <div className="tr-left-column">
            {/* Rules Table Card */}
            <div className="tr-card tr-table-card">
              {/* Header with 6 Tabs and Search / Filter */}
              <div className="tr-card-header">
                <div className="tr-tabs-nav">
                  {(['All Trading Rules', 'Trading Windows', 'Price Limits', 'Order Limits', 'Eligibility Rules', 'Other Rules'] as const).map(tab => {
                    let count = 0;
                    if (tab === 'All Trading Rules') count = 10;
                    if (tab === 'Trading Windows') count = 3;
                    if (tab === 'Price Limits') count = 2;
                    if (tab === 'Order Limits') count = 2;
                    if (tab === 'Eligibility Rules') count = 2;
                    if (tab === 'Other Rules') count = 1;

                    return (
                      <button
                        key={tab}
                        type="button"
                        className={`tr-tab-item ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="tr-table-controls">
                  <div className="tr-search-box">
                    <Search size={14} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by rule name, type..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="tr-table-wrapper">
                <table className="tr-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '28px', textAlign: 'center' }}>#</th>
                      <th>Rule Name</th>
                      <th>Rule Type</th>
                      <th>Applicable Share Classes</th>
                      <th>Parameters</th>
                      <th>Status</th>
                      <th>Effective From</th>
                      <th style={{ width: '26px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No trading rules found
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
                            <td className="tr-col-num" style={{ textAlign: 'center' }}>{rule.id}</td>
                            <td className="tr-rule-name-cell">{rule.name}</td>
                            <td>
                              <span className={`tr-badge-type ${rule.typeBadge}`}>
                                {rule.type}
                              </span>
                            </td>
                            <td>{rule.shareClasses}</td>
                            <td style={{ color: '#475569' }}>{rule.parameters}</td>
                            <td>
                              <span className={`tr-badge-status ${(rule.status || "Active").toLowerCase()}`}>
                                {rule.status}
                              </span>
                            </td>
                            <td style={{ color: '#475569' }}>{rule.effectiveFrom}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="tr-action-btn" type="button" title="Actions">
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
              <div className="tr-table-footer">
                <span>Showing {filteredRules.length === 0 ? 0 : 1} to {filteredRules.length} of {rulesList.length} rules</span>
                <div className="tr-pagination-group">
                  <div className="tr-pagination-controls">
                    <button 
                      className="tr-page-btn" 
                      type="button" 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                    >
                      &lt;
                    </button>
                    <button className="tr-page-btn active" type="button">
                      1
                    </button>
                    <button 
                      className="tr-page-btn" 
                      type="button" 
                      disabled={true}
                    >
                      &gt;
                    </button>
                  </div>
                  <select className="tr-page-size-select">
                    <option value="10">10 / page</option>
                    <option value="25">25 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom 3 Analytics Cards in a Row */}
            <div className="tr-analytics-row">
              {/* Card 1: Rules by Type (Donut) */}
              <div className="tr-card tr-chart-card">
                <div className="tr-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Rules by Type</h3>
                </div>
                <div className="tr-donut-container">
                  <div className="tr-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Circumference = 2 * PI * 40 ≈ 251.327 */}
                      {/* 1. Trading Window: 30% = 75.40 (offset 0) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#3b82f6"
                        strokeWidth="16"
                        strokeDasharray="75.40 175.93"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Price Limit: 20% = 50.27 (offset -75.40) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#a855f7"
                        strokeWidth="16"
                        strokeDasharray="50.27 201.06"
                        strokeDashoffset="-75.40"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Order Limit: 20% = 50.27 (offset -125.67) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="16"
                        strokeDasharray="50.27 201.06"
                        strokeDashoffset="-125.67"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 4. Eligibility Rule: 10% = 25.13 (offset -175.94) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="16"
                        strokeDasharray="25.13 226.20"
                        strokeDashoffset="-175.94"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 5. Compliance Rule: 10% = 25.13 (offset -201.07) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f87171"
                        strokeWidth="16"
                        strokeDasharray="25.13 226.20"
                        strokeDashoffset="-201.07"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 6. Approval Rule: 10% = 25.13 (offset -226.20) */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#38bdf8"
                        strokeWidth="16"
                        strokeDasharray="25.13 226.20"
                        strokeDashoffset="-226.20"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                        10
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="7.5" fill="#64748b">
                        Total Rules
                      </text>
                    </svg>
                  </div>

                  <div className="tr-donut-legend-col">
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                        <span>Trading Window</span>
                      </div>
                      <span className="tr-legend-val">30.0% (3)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                        <span>Price Limit</span>
                      </div>
                      <span className="tr-legend-val">20.0% (2)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span>Order Limit</span>
                      </div>
                      <span className="tr-legend-val">20.0% (2)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                        <span>Eligibility Rule</span>
                      </div>
                      <span className="tr-legend-val">10.0% (1)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                        <span>Compliance Rule</span>
                      </div>
                      <span className="tr-legend-val">10.0% (1)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#38bdf8' }}></span>
                        <span>Approval Rule</span>
                      </div>
                      <span className="tr-legend-val">10.0% (1)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Rule Status (Donut) */}
              <div className="tr-card tr-chart-card">
                <div className="tr-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Rule Status</h3>
                </div>
                <div className="tr-donut-container">
                  <div className="tr-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Active: 80% = 201.06 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="16"
                        strokeDasharray="201.06 50.27"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* Suspended: 10% = 25.13 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#ef4444"
                        strokeWidth="16"
                        strokeDasharray="25.13 226.20"
                        strokeDashoffset="-201.06"
                        transform="rotate(-90 60 60)"
                      />
                      {/* Inactive: 10% = 25.13 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#60a5fa"
                        strokeWidth="16"
                        strokeDasharray="25.13 226.20"
                        strokeDashoffset="-226.19"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                        10
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="7.5" fill="#64748b">
                        Total Rules
                      </text>
                    </svg>
                  </div>

                  <div className="tr-donut-legend-col">
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span>Active</span>
                      </div>
                      <span className="tr-legend-val">80.0% (8)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                        <span>Suspended</span>
                      </div>
                      <span className="tr-legend-val">10.0% (1)</span>
                    </div>
                    <div className="tr-legend-row">
                      <div className="tr-legend-label">
                        <span className="tr-legend-dot" style={{ backgroundColor: '#60a5fa' }}></span>
                        <span>Inactive</span>
                      </div>
                      <span className="tr-legend-val">10.0% (1)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Applicable Share Classes Bar Chart */}
              <div className="tr-card tr-chart-card">
                <div className="tr-chart-header">
                  <BarChart2 size={13} color="#2563eb" />
                  <h3>Applicable Share Classes</h3>
                </div>
                <div className="tr-bar-chart-wrapper">
                  <svg className="tr-bar-chart-svg" viewBox="0 0 320 120">
                    {/* Grid Lines */}
                    <line x1="28" y1="18" x2="295" y2="18" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="36" x2="295" y2="36" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="54" x2="295" y2="54" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="72" x2="295" y2="72" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="90" x2="295" y2="90" stroke="#e2e8f0" />

                    {/* Y-axis Labels */}
                    <text x="22" y="21" textAnchor="end" fontSize="7.5" fill="#94a3b8">6</text>
                    <text x="22" y="35" textAnchor="end" fontSize="7.5" fill="#94a3b8">5</text>
                    <text x="22" y="49" textAnchor="end" fontSize="7.5" fill="#94a3b8">4</text>
                    <text x="22" y="63" textAnchor="end" fontSize="7.5" fill="#94a3b8">3</text>
                    <text x="22" y="77" textAnchor="end" fontSize="7.5" fill="#94a3b8">2</text>
                    <text x="22" y="93" textAnchor="end" fontSize="7.5" fill="#94a3b8">0</text>

                    {/* Bars */}
                    {/* Bar 1: Equity Shares (ES) = 5 */}
                    <rect x="52" y="28" width="22" height="62" rx="2" fill="#60a5fa" />
                    <text x="63" y="22" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">5</text>

                    {/* Bar 2: Preference Shares (PS) = 4 */}
                    <rect x="122" y="42" width="22" height="48" rx="2" fill="#60a5fa" />
                    <text x="133" y="36" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">4</text>

                    {/* Bar 3: ESOP (ESOP) = 2 */}
                    <rect x="192" y="70" width="22" height="20" rx="2" fill="#60a5fa" />
                    <text x="203" y="64" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">2</text>

                    {/* Bar 4: Series A (A1) = 1 */}
                    <rect x="262" y="80" width="22" height="10" rx="2" fill="#60a5fa" />
                    <text x="273" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">1</text>

                    {/* X-axis Category Labels */}
                    <text x="63" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Equity Shares</text>
                    <text x="63" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">(ES)</text>

                    <text x="133" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Preference</text>
                    <text x="133" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">Shares (PS)</text>

                    <text x="203" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">ESOP</text>
                    <text x="203" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">(ESOP)</text>

                    <text x="273" y="103" textAnchor="middle" fontSize="7.5" fill="#64748b">Series A</text>
                    <text x="273" y="112" textAnchor="middle" fontSize="7.5" fill="#64748b">(A1)</text>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Rule Details Panel (Full Height) ================= */}
          {isDetailsOpen && selectedRule && selectedRule.name && (
            <div className="tr-right-column">
              <div className="tr-card tr-details-card">
                <div className="tr-details-body">
                  <div className="tr-details-header">
                    <h3>Rule Details</h3>
                    <button 
                      className="tr-close-btn" 
                      type="button"
                      onClick={() => setIsDetailsOpen(false)}
                      title="Close Details Panel"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {/* Banner */}
                  <div className="tr-rule-banner">
                    <div className="tr-banner-icon">
                      <Clock size={18} color="#2563eb" />
                    </div>
                    <div className="tr-banner-info">
                      <div className="tr-banner-title-row">
                        <span className="tr-banner-title">{selectedRule.name}</span>
                        <span className="tr-pill-active">
                          <span className="tr-dot-green"></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </div>
                      <div className="tr-banner-sub-row">
                        <span className={`tr-badge-type ${selectedRule.typeBadge}`}>
                          {selectedRule.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs */}
                  <div className="tr-subtabs-nav">
                    {(['Details', 'Applicable Classes', 'Exceptions', 'History'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        className={`tr-subtab-item ${activeDetailsTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveDetailsTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Details List (2-column layout matching screenshot) */}
                  <div className="tr-details-list">
                    <div className="tr-details-row">
                      <span className="tr-details-label">Rule Name</span>
                      <span className="tr-details-val">{selectedRule.name}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Rule Type</span>
                      <span className="tr-details-val">{selectedRule.type}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Description</span>
                      <span className="tr-details-val">{selectedRule.description}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Applicable Share Classes</span>
                      <span className="tr-details-val">{selectedRule.shareClasses}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Window Open Date</span>
                      <span className="tr-details-val">{selectedRule.windowOpenDate || '1st day of quarter'}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Window Close Date</span>
                      <span className="tr-details-val">{selectedRule.windowCloseDate || '25th day of quarter'}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Restricted Period</span>
                      <span className="tr-details-val">{selectedRule.restrictedPeriod || 'Last 5 days of quarter'}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Conditions</span>
                      <span className="tr-details-val">{selectedRule.conditions || 'Trades not allowed during restricted period.'}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Effective From</span>
                      <span className="tr-details-val">{selectedRule.effectiveFrom}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Status</span>
                      <span className="tr-details-val">
                        <span className="tr-pill-active">
                          <span className="tr-dot-green"></span>
                          <span>{selectedRule.status}</span>
                        </span>
                      </span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Created By</span>
                      <span className="tr-details-val">{selectedRule.createdBy}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Created On</span>
                      <span className="tr-details-val">{selectedRule.createdOn}</span>
                    </div>

                    <div className="tr-details-row">
                      <span className="tr-details-label">Last Updated</span>
                      <span className="tr-details-val">{selectedRule.lastUpdated}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="tr-details-actions">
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

      {/* Add Trading Rule Modal */}
      {isAddRuleModalOpen && (
        <div className="tr-modal-backdrop" onClick={() => setIsAddRuleModalOpen(false)}>
          <div className="tr-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="tr-modal-header">
              <h3>Add Trading Rule</h3>
              <button 
                className="tr-modal-close" 
                type="button" 
                onClick={() => setIsAddRuleModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRuleSubmit}>
              <div className="tr-modal-body">
                <div className="tr-form-group">
                  <label>Rule Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Trading Window (Quarterly)" 
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                  />
                </div>

                <div className="tr-form-row">
                  <div className="tr-form-group">
                    <label>Rule Type</label>
                    <select 
                      value={newRuleType}
                      onChange={(e) => setNewRuleType(e.target.value as any)}
                    >
                      <option value="Trading Window">Trading Window</option>
                      <option value="Price Limit">Price Limit</option>
                      <option value="Order Limit">Order Limit</option>
                      <option value="Eligibility Rule">Eligibility Rule</option>
                      <option value="Compliance Rule">Compliance Rule</option>
                      <option value="Approval Rule">Approval Rule</option>
                      <option value="Other Rule">Other Rule</option>
                    </select>
                  </div>

                  <div className="tr-form-group">
                    <label>Applicable Share Classes</label>
                    <select 
                      value={newShareClass}
                      onChange={(e) => setNewShareClass(e.target.value)}
                    >
                      <option value="All Classes">All Classes</option>
                      <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                      <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                      <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                      <option value="Series A (A1)">Series A (A1)</option>
                      <option value="ES, PS">ES, PS</option>
                    </select>
                  </div>
                </div>

                <div className="tr-form-group">
                  <label>Parameters *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Open: 1-25 of quarter" 
                    value={newParameters}
                    onChange={(e) => setNewParameters(e.target.value)}
                  />
                </div>

                <div className="tr-form-group">
                  <label>Description</label>
                  <textarea 
                    rows={3} 
                    placeholder="Detailed explanation of the rule..." 
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="tr-modal-footer">
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setIsAddRuleModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradingRules;
