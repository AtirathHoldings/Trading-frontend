import React, { useState, useEffect } from 'react';
import {
  Folder, AlertTriangle, Clock, CheckCircle2, Search, Filter,
  Calendar, Plus, X, ChevronDown, FileText, MoreVertical,
  Mail, ShieldAlert, ClipboardList, RotateCcw, Eye, BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import Header from '../../components/Header';
import { adminComplianceApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/compliancecases.css';

interface ComplianceCaseItem {
  id: number;
  caseId: string;
  title: string;
  initials: string;
  entity: string;
  caseType: string;
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Under Review' | 'Resolved' | 'Closed';
  assignedTo: string;
  createdOn: string;
  dueDate: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  source: string;
  description: string;
  investigationOwner: string;
  startDate: string;
  targetCompletion: string;
  currentStage: string;
  findings: string;
  riskIndicators: string[];
}

const mockCases: ComplianceCaseItem[] = [
  {
    id: 1,
    caseId: 'CAS-2026-0042',
    title: 'High volume trade discrepancy in Atirath Holdings',
    initials: 'AH',
    entity: 'Atirath Holdings',
    caseType: 'Market Abuse',
    riskLevel: 'Critical',
    status: 'Open',
    assignedTo: 'Vikram Malhotra',
    createdOn: '24 Sep 2026',
    dueDate: '08 Oct 2026',
    priority: 'Critical',
    source: 'Surveillance Alert',
    description: 'Sudden spike in trading volume without corresponding corporate announcements or filings.',
    investigationOwner: 'Vikram Malhotra',
    startDate: '24 Sep 2026',
    targetCompletion: '08 Oct 2026',
    currentStage: 'Evidence Gathering',
    findings: 'Trading accounts identified belonging to related parties; statements requested from broker.',
    riskIndicators: ['Volume > 400% avg', 'Related party counterparty', 'Off-market settlement']
  },
  {
    id: 2,
    caseId: 'CAS-2026-0041',
    title: 'Delayed statutory filings for Q2 2026',
    initials: 'AT',
    entity: 'Atirath Technologies',
    caseType: 'Regulatory Breach',
    riskLevel: 'High',
    status: 'In Progress',
    assignedTo: 'Priya Sharma',
    createdOn: '22 Sep 2026',
    dueDate: '05 Oct 2026',
    priority: 'High',
    source: 'Statutory Calendar',
    description: 'Q2 audited financials not uploaded to the regulatory filing portal within prescribed deadline.',
    investigationOwner: 'Priya Sharma',
    startDate: '22 Sep 2026',
    targetCompletion: '05 Oct 2026',
    currentStage: 'Document Review',
    findings: 'Audit committee approval obtained; pending board resolution sign-off.',
    riskIndicators: ['Deadline exceeded by 4 days', 'Penalty risk active']
  },
  {
    id: 3,
    caseId: 'CAS-2026-0040',
    title: 'Unverified KYC documents uploaded',
    initials: 'FV',
    entity: 'Farm Vantara',
    caseType: 'KYC/AML',
    riskLevel: 'Medium',
    status: 'Under Review',
    assignedTo: 'Anand Verma',
    createdOn: '20 Sep 2026',
    dueDate: '02 Oct 2026',
    priority: 'Medium',
    source: 'KYC Sub-system',
    description: 'Mismatch detected between Aadhaar OCR extract and submitted PAN card details.',
    investigationOwner: 'Anand Verma',
    startDate: '20 Sep 2026',
    targetCompletion: '02 Oct 2026',
    currentStage: 'Identity Verification',
    findings: 'Physical document copy re-requested from shareholder.',
    riskIndicators: ['OCR score < 80%', 'Name format variation']
  },
  {
    id: 4,
    caseId: 'CAS-2026-0039',
    title: 'Potential insider trading alert triggered',
    initials: 'AT',
    entity: 'Atirath Traders',
    caseType: 'Insider Trading',
    riskLevel: 'Critical',
    status: 'Open',
    assignedTo: 'Vikram Malhotra',
    createdOn: '18 Sep 2026',
    dueDate: '01 Oct 2026',
    priority: 'Critical',
    source: 'Trade Monitoring',
    description: 'Pre-clearance trade executed during black-out window preceding quarterly release.',
    investigationOwner: 'Vikram Malhotra',
    startDate: '18 Sep 2026',
    targetCompletion: '01 Oct 2026',
    currentStage: 'Initial Triage',
    findings: 'Trade confirmation received; checking insider registry for covered person status.',
    riskIndicators: ['Black-out period trade', 'Executive director account']
  },
  {
    id: 5,
    caseId: 'CAS-2026-0038',
    title: 'Unauthorized transfer threshold exceeded',
    initials: 'TB',
    entity: 'Tri Energy Battery',
    caseType: 'Fraud',
    riskLevel: 'High',
    status: 'In Progress',
    assignedTo: 'Rajesh Nair',
    createdOn: '15 Sep 2026',
    dueDate: '29 Sep 2026',
    priority: 'High',
    source: 'Transfer Gateway',
    description: 'Single beneficiary received multiple tranches exceeding daily permissible limit.',
    investigationOwner: 'Rajesh Nair',
    startDate: '15 Sep 2026',
    targetCompletion: '29 Sep 2026',
    currentStage: 'Forensic Audit',
    findings: 'Bank reconciliation reports reviewed; dual authorization missing on tranche 2.',
    riskIndicators: ['Split transaction pattern', 'Approval bypass flag']
  },
  {
    id: 6,
    caseId: 'CAS-2026-0037',
    title: 'Share certificate dispute verification',
    initials: 'CI',
    entity: 'CS INTERIO',
    caseType: 'Others',
    riskLevel: 'Low',
    status: 'Resolved',
    assignedTo: 'Sunita Reddy',
    createdOn: '12 Sep 2026',
    dueDate: '22 Sep 2026',
    priority: 'Low',
    source: 'Shareholder Grievance',
    description: 'Duplicate folio request following loss of original physical share certificate.',
    investigationOwner: 'Sunita Reddy',
    startDate: '12 Sep 2026',
    targetCompletion: '22 Sep 2026',
    currentStage: 'Resolved',
    findings: 'Indemnity bond and gazette notification verified; duplicate certificate issued.',
    riskIndicators: ['Lost folio claim verified']
  },
  {
    id: 7,
    caseId: 'CAS-2026-0036',
    title: 'Missing beneficial ownership declarations',
    initials: 'RO',
    entity: 'Royal One Heating',
    caseType: 'KYC/AML',
    riskLevel: 'Medium',
    status: 'Resolved',
    assignedTo: 'Anand Verma',
    createdOn: '10 Sep 2026',
    dueDate: '20 Sep 2026',
    priority: 'Medium',
    source: 'Annual Compliance Audit',
    description: 'UBO declaration form BEN-2 not updated after restructuring of corporate holding.',
    investigationOwner: 'Anand Verma',
    startDate: '10 Sep 2026',
    targetCompletion: '20 Sep 2026',
    currentStage: 'Resolved',
    findings: 'Form BEN-2 filed with RoC with receipt acknowledgment.',
    riskIndicators: ['UBO discrepancy resolved']
  },
  {
    id: 8,
    caseId: 'CAS-2026-0035',
    title: 'Repeated login attempts from restricted region',
    initials: 'NS',
    entity: 'NEU1 Smart Stay',
    caseType: 'Market Abuse',
    riskLevel: 'High',
    status: 'Closed',
    assignedTo: 'Priya Sharma',
    createdOn: '05 Sep 2026',
    dueDate: '15 Sep 2026',
    priority: 'High',
    source: 'Security Firewall',
    description: 'Multiple failed 2FA verification attempts from IP ranges under high-risk jurisdiction.',
    investigationOwner: 'Priya Sharma',
    startDate: '05 Sep 2026',
    targetCompletion: '15 Sep 2026',
    currentStage: 'Closed',
    findings: 'User confirmed legitimate overseas travel; MFA credentials reset securely.',
    riskIndicators: ['Foreign IP range', 'Failed 2FA attempts']
  }
];

const typeDistributionData = [
  { name: 'Market Abuse', percent: '25.0%', count: 6, color: '#2563eb' },
  { name: 'KYC/AML', percent: '16.7%', count: 4, color: '#f59e0b' },
  { name: 'Regulatory Breach', percent: '16.7%', count: 4, color: '#ea580c' },
  { name: 'Insider Trading', percent: '12.5%', count: 3, color: '#ef4444' },
  { name: 'Fraud', percent: '12.5%', count: 3, color: '#a855f7' },
  { name: 'Others', percent: '16.7%', count: 4, color: '#10b981' }
];

const statusTrendData = [
  { month: 'Apr', open: 2, progress: 1, review: 1, resolved: 1, closed: 1 },
  { month: 'May', open: 2, progress: 2, review: 1, resolved: 1, closed: 1 },
  { month: 'Jun', open: 3, progress: 1, review: 2, resolved: 1, closed: 1 },
  { month: 'Jul', open: 2, progress: 2, review: 1, resolved: 2, closed: 1 },
  { month: 'Aug', open: 3, progress: 2, review: 1, resolved: 2, closed: 2 },
  { month: 'Sep', open: 4, progress: 2, review: 2, resolved: 2, closed: 2 }
];

const ComplianceCases: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All Cases' | 'Open' | 'In Progress' | 'Under Review' | 'Resolved' | 'Closed'>('All Cases');
  const [selectedEntity] = useState<string>('Atirath Holdings');
  const [dateRange, setDateRange] = useState<string>('01 Apr 2026 - 30 Sep 2026');
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [entityFilter, setEntityFilter] = useState<string>('All Entities');
  const [caseTypeFilter, setCaseTypeFilter] = useState<string>('All Case Types');
  const [riskFilter, setRiskFilter] = useState<string>('All Risk Levels');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');

  const [selectedCaseId, setSelectedCaseId] = useState<number>(1);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Investigation' | 'Related Data' | 'Activity Log'>('Details');
  const [casesList, setCasesList] = useState<ComplianceCaseItem[]>(mockCases);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getCases(activeTab, searchQuery, entityFilter, caseTypeFilter, riskFilter, statusFilter)
      .then((data: any) => {
        if (isMounted && data?.cases && data.cases.length > 0) {
          const mapped = data.cases.map((cs: any, idx: number) => ({
            id: cs.id || cs.number || idx + 1,
            caseId: cs.caseId || `CAS-2026-${String(idx + 1).padStart(4, '0')}`,
            title: cs.title || '',
            initials: cs.initials || 'CC',
            entity: cs.entity || '',
            caseType: cs.caseType || '',
            riskLevel: cs.riskLevel || 'Medium',
            status: cs.status || 'Open',
            assignedTo: cs.assignedTo || 'Compliance Officer',
            createdOn: cs.createdOn || '',
            dueDate: cs.dueDate || '',
            priority: cs.priority || 'Medium',
            source: cs.source || 'Audit Surveillance',
            description: cs.description || '',
            investigationOwner: cs.investigationOwner || cs.assignedTo || 'Compliance Team',
            startDate: cs.startDate || cs.createdOn || '',
            targetCompletion: cs.targetCompletion || cs.dueDate || '',
            currentStage: cs.currentStage || 'Investigation',
            findings: cs.findings || 'Investigation active.',
            riskIndicators: cs.riskIndicators || ['Audit Review Flag']
          }));
          setCasesList(mapped);
        } else if (isMounted && (!data?.cases || data.cases.length === 0)) {
          setCasesList(mockCases);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load compliance cases:', err);
        if (isMounted) setCasesList(mockCases);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, entityFilter, caseTypeFilter, riskFilter, statusFilter]);

  const filteredData = casesList.filter(item => {
    if (activeTab === 'Open' && item.status !== 'Open') return false;
    if (activeTab === 'In Progress' && item.status !== 'In Progress') return false;
    if (activeTab === 'Under Review' && item.status !== 'Under Review') return false;
    if (activeTab === 'Resolved' && item.status !== 'Resolved') return false;
    if (activeTab === 'Closed' && item.status !== 'Closed') return false;

    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (caseTypeFilter !== 'All Case Types' && item.caseType !== caseTypeFilter) return false;
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const match =
        (item.caseId || '').toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.entity || '').toLowerCase().includes(q) ||
        (item.caseType || '').toLowerCase().includes(q) ||
        (item.assignedTo || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const selectedCase = casesList.find(item => item.id === selectedCaseId) || casesList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setCaseTypeFilter('All Case Types');
    setRiskFilter('All Risk Levels');
    setStatusFilter('All Status');
    setActiveTab('All Cases');
    setShowDatePicker(false);
  };

  const getRiskClass = (risk: string) => {
    switch (risk) {
      case 'Critical':
        return 'risk-critical';
      case 'High':
        return 'risk-high';
      case 'Medium':
        return 'risk-medium';
      case 'Low':
        return 'risk-low';
      default:
        return 'risk-medium';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Open':
        return 'status-open';
      case 'In Progress':
        return 'status-progress';
      case 'Under Review':
        return 'status-review';
      case 'Resolved':
        return 'status-resolved';
      case 'Closed':
        return 'status-closed';
      default:
        return 'status-open';
    }
  };

  return (
    <div className="cc-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="cc-content">
        {/* Page Header Row */}
        <div className="cc-header-row">
          <div className="cc-title-area">
            <h1>Compliance Cases</h1>
            <p>Manage and track compliance cases across all subsidiaries.</p>
          </div>

          <div className="cc-header-controls">
            <div className="cc-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="cc-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="cc-create-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
              <span>Create Case</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="cc-kpi-grid">
          {/* Card 1: Total Cases */}
          <div className="cc-kpi-card">
            <div className="cc-kpi-icon-wrap amber">
              <Folder size={18} strokeWidth={2.2} />
            </div>
            <div className="cc-kpi-details">
              <span className="cc-kpi-label">Total Cases</span>
              <div className="cc-kpi-value">{casesList.length}</div>
              <div className="cc-kpi-trend positive-green">
                <span>+14%</span>
                <span className="cc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Open Cases */}
          <div className="cc-kpi-card">
            <div className="cc-kpi-icon-wrap red">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </div>
            <div className="cc-kpi-details">
              <span className="cc-kpi-label">Open Cases</span>
              <div className="cc-kpi-value">{casesList.filter(c => c.status === 'Open').length}</div>
              <div className="cc-kpi-trend negative-red">
                <span>+25%</span>
                <span className="cc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: In Progress Cases */}
          <div className="cc-kpi-card">
            <div className="cc-kpi-icon-wrap amber">
              <Clock size={18} strokeWidth={2.2} />
            </div>
            <div className="cc-kpi-details">
              <span className="cc-kpi-label">In Progress Cases</span>
              <div className="cc-kpi-value">{casesList.filter(c => c.status === 'In Progress').length}</div>
              <div className="cc-kpi-trend positive-green">
                <span>+18%</span>
                <span className="cc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Resolved Cases */}
          <div className="cc-kpi-card">
            <div className="cc-kpi-icon-wrap green">
              <CheckCircle2 size={18} strokeWidth={2.2} />
            </div>
            <div className="cc-kpi-details">
              <span className="cc-kpi-label">Resolved Cases</span>
              <div className="cc-kpi-value">{casesList.filter(c => c.status === 'Resolved').length}</div>
              <div className="cc-kpi-trend positive-green">
                <span>+32%</span>
                <span className="cc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box) */}
        <div className="cc-tabs-box">
          <div className="cc-category-tabs">
            <button
              className={`cc-tab-btn ${activeTab === 'All Cases' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Cases')}
            >
              All Cases
            </button>

            <button
              className={`cc-tab-btn ${activeTab === 'Open' ? 'active' : ''}`}
              onClick={() => setActiveTab('Open')}
            >
              Open ({casesList.filter(c => c.status === 'Open').length})
            </button>

            <button
              className={`cc-tab-btn ${activeTab === 'In Progress' ? 'active' : ''}`}
              onClick={() => setActiveTab('In Progress')}
            >
              In Progress ({casesList.filter(c => c.status === 'In Progress').length})
            </button>

            <button
              className={`cc-tab-btn ${activeTab === 'Under Review' ? 'active' : ''}`}
              onClick={() => setActiveTab('Under Review')}
            >
              Under Review ({casesList.filter(c => c.status === 'Under Review').length})
            </button>

            <button
              className={`cc-tab-btn ${activeTab === 'Resolved' ? 'active' : ''}`}
              onClick={() => setActiveTab('Resolved')}
            >
              Resolved ({casesList.filter(c => c.status === 'Resolved').length})
            </button>

            <button
              className={`cc-tab-btn ${activeTab === 'Closed' ? 'active' : ''}`}
              onClick={() => setActiveTab('Closed')}
            >
              Closed ({casesList.filter(c => c.status === 'Closed').length})
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar (Separate Box) */}
        <div className="cc-filters-box">
          <div className="cc-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by case ID, title, entity, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="cc-filter-controls-group">
            <select
              className="cc-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entities">All Entities</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Green Future Fund">Green Future Fund</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Others">Others</option>
            </select>

            <select
              className="cc-filter-select"
              value={caseTypeFilter}
              onChange={(e) => setCaseTypeFilter(e.target.value)}
            >
              <option value="All Case Types">All Case Types</option>
              <option value="Market Abuse">Market Abuse</option>
              <option value="KYC/AML">KYC/AML</option>
              <option value="Market Manipulation">Market Manipulation</option>
              <option value="Policy Violation">Policy Violation</option>
              <option value="Sanctions">Sanctions</option>
              <option value="Regulatory Breach">Regulatory Breach</option>
              <option value="Insider Trading">Insider Trading</option>
              <option value="Ownership Violation">Ownership Violation</option>
              <option value="Fraud">Fraud</option>
              <option value="Financial Irregularity">Financial Irregularity</option>
            </select>

            <select
              className="cc-filter-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All Risk Levels">All Risk Levels</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              className="cc-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            <div className="cc-filter-date-wrapper">
              <button
                className={`cc-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Date Range"
              >
                <Calendar size={13} color="#64748b" />
                <span>Date Range</span>
              </button>

              {showDatePicker && (
                <div className="cc-date-popup">
                  <div className="cc-date-preset" onClick={() => { setDateRange('Last 7 Days'); setShowDatePicker(false); }}>Last 7 Days</div>
                  <div className="cc-date-preset" onClick={() => { setDateRange('Last 30 Days'); setShowDatePicker(false); }}>Last 30 Days</div>
                  <div className="cc-date-preset" onClick={() => { setDateRange('This Month'); setShowDatePicker(false); }}>This Month</div>
                  <div className="cc-date-preset" onClick={() => { setDateRange('01 Apr 2026 - 30 Sep 2026'); setShowDatePicker(false); }}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Split: Left Column (Table + Charts) & Right Details Panel */}
        <div className="cc-main-split">
          <div className="cc-left-column">
            {/* Box 3: Table Box */}
            <div className="cc-table-box">
              <div className="cc-table-scroll">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Case ID</th>
                      <th>Title</th>
                      <th>Entity</th>
                      <th>Case Type</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Assigned To</th>
                      <th>Created On</th>
                      <th>Due Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No compliance cases found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                      const isSelected = row.id === selectedCaseId;

                      return (
                        <tr
                          key={row.id}
                          className={`cc-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedCaseId(row.id);
                            setShowRightPanel(true);
                          }}
                        >
                          <td>{row.id}</td>
                          <td
                            className="cc-id-cell clickable"
                            title="Click Case ID to view details"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCaseId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            {row.caseId}
                          </td>
                          <td className="cc-title-cell" title={row.title}>{row.title}</td>
                          <td>{row.entity}</td>
                          <td>{row.caseType}</td>
                          <td>
                            <span className={`cc-badge ${getRiskClass(row.riskLevel)}`}>
                              {row.riskLevel}
                            </span>
                          </td>
                          <td>
                            <span className={`cc-badge ${getStatusClass(row.status)}`}>
                              {row.status}
                            </span>
                          </td>
                          <td>{row.assignedTo}</td>
                          <td>{row.createdOn}</td>
                          <td>{row.dueDate}</td>
                          <td>
                            <button
                              className="cc-action-eye-btn"
                              title="View Case Details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCaseId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    }))}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination Footer */}
              <div className="cc-pagination-footer">
                <span className="cc-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {casesList.length} cases</span>
                <div className="cc-pagination-controls">
                  <div className="cc-page-numbers">
                    <button className="cc-page-btn">&lt;</button>
                    <button className="cc-page-btn active">1</button>
                    <button className="cc-page-btn">2</button>
                    <button className="cc-page-btn">3</button>
                    <button className="cc-page-btn">&gt;</button>
                  </div>

                  <select className="cc-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Two Charts Grid Placed Directly Below Table in Left Column */}
            <div className="cc-charts-grid">
              {/* Chart 1: Cases by Type Donut Chart */}
              <div className="cc-chart-card">
                <div className="cc-chart-header">
                  <div className="cc-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Cases by Type</span>
                </div>
                <div className="cc-donut-container">
                  <div style={{ width: 140, height: 140, position: 'relative' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={typeDistributionData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={42}
                          outerRadius={65}
                          paddingAngle={2}
                        >
                          {typeDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>24</div>
                      <div style={{ fontSize: 8.5, color: '#64748b', whiteSpace: 'nowrap' }}>Total Cases</div>
                    </div>
                  </div>

                  <div className="cc-donut-legend">
                    {typeDistributionData.map((item, idx) => (
                      <div className="cc-donut-legend-row" key={idx}>
                        <div className="cc-donut-legend-label">
                          <span className="cc-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span>{item.name}</span>
                        </div>
                        <span className="cc-donut-legend-val">{item.percent} ({item.count})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart 2: Case Status Trend Stacked Bar Chart */}
              <div className="cc-chart-card">
                <div className="cc-chart-header">
                  <div className="cc-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Case Status Trend</span>
                </div>
                <div style={{ width: '100%', height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <XAxis dataKey="month" tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis
                        tick={{ fontSize: 9.5, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        domain={[0, 12]}
                        ticks={[0, 3, 6, 9, 12]}
                        label={{ value: 'No. of Cases', angle: -90, position: 'insideLeft', style: { fontSize: 8.5, fill: '#64748b', textAnchor: 'middle' }, offset: 8 }}
                      />
                      <Tooltip
                        contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }}
                      />
                      <Bar dataKey="open" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} barSize={16} />
                      <Bar dataKey="progress" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} barSize={16} />
                      <Bar dataKey="review" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={16} />
                      <Bar dataKey="resolved" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={16} />
                      <Bar dataKey="closed" stackId="a" fill="#94a3b8" radius={[3, 3, 0, 0]} barSize={16} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="cc-chart-legend">
                  <div className="cc-legend-item">
                    <span className="cc-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span>Open</span>
                  </div>
                  <div className="cc-legend-item">
                    <span className="cc-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span>In Progress</span>
                  </div>
                  <div className="cc-legend-item">
                    <span className="cc-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>Under Review</span>
                  </div>
                  <div className="cc-legend-item">
                    <span className="cc-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span>Resolved</span>
                  </div>
                  <div className="cc-legend-item">
                    <span className="cc-legend-dot" style={{ backgroundColor: '#94a3b8' }}></span>
                    <span>Closed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Details Panel: Positioned on the right of Left Column */}
          {showRightPanel && selectedCase && (
            <div className="cc-details-card">
              {/* Header */}
              <div className="cc-details-header">
                <h2>Case Details</h2>
                <button
                  className="cc-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner */}
              <div className="cc-details-banner">
                <div className="cc-banner-avatar">
                  {selectedCase.initials}
                </div>
                <div className="cc-banner-meta">
                  <div className="cc-banner-top">
                    <div>
                      <div className="cc-banner-name">{selectedCase.caseId}</div>
                      <div className="cc-banner-role" title={selectedCase.title}>{selectedCase.title}</div>
                      <div className="cc-banner-ids">Created On {selectedCase.createdOn}, 11:20 AM</div>
                    </div>
                    <span className={`cc-badge ${getStatusClass(selectedCase.status)}`}>
                      {selectedCase.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="cc-details-tabs">
                {['Details', 'Investigation', 'Related Data', 'Activity Log'].map(tab => (
                  <button
                    key={tab}
                    className={`cc-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab as any)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  {/* Block 1: Case Information */}
                  <div className="cc-section-block">
                    <div className="cc-section-title">
                      <FileText size={13} color="#2563eb" />
                      <span>Case Information</span>
                    </div>
                    <div className="cc-info-table">
                      <div className="cc-info-row">
                        <span className="cc-info-label">Case ID</span>
                        <span className="cc-info-val">{selectedCase.caseId}</span>
                      </div>
                      <div className="cc-info-row" style={{ alignItems: 'flex-start' }}>
                        <span className="cc-info-label">Title</span>
                        <span className="cc-info-val" style={{ maxWidth: '180px', textAlign: 'right' }}>{selectedCase.title}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Entity</span>
                        <span className="cc-info-val">{selectedCase.entity}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Case Type</span>
                        <span className="cc-info-val">{selectedCase.caseType}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Risk Level</span>
                        <span className="cc-info-val">
                          <span className={`cc-badge ${getRiskClass(selectedCase.riskLevel)}`}>
                            {selectedCase.riskLevel}
                          </span>
                        </span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Status</span>
                        <span className="cc-info-val">
                          <span className={`cc-badge ${getStatusClass(selectedCase.status)}`}>
                            {selectedCase.status}
                          </span>
                        </span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Assigned To</span>
                        <span className="cc-info-val">{selectedCase.assignedTo}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Created On</span>
                        <span className="cc-info-val">{selectedCase.createdOn}, 11:20 AM</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Due Date</span>
                        <span className="cc-info-val">{selectedCase.dueDate}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Priority</span>
                        <span className="cc-info-val">
                          <span className={`cc-badge ${getRiskClass(selectedCase.priority)}`}>
                            {selectedCase.priority}
                          </span>
                        </span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Source</span>
                        <span className="cc-info-val">{selectedCase.source}</span>
                      </div>
                      <div className="cc-info-row" style={{ alignItems: 'flex-start' }}>
                        <span className="cc-info-label">Description</span>
                        <span className="cc-info-val" style={{ maxWidth: '180px', textAlign: 'right' }}>
                          {selectedCase.description}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 2: Investigation Summary */}
                  <div className="cc-section-block">
                    <div className="cc-section-title">
                      <ClipboardList size={13} color="#2563eb" />
                      <span>Investigation Summary</span>
                    </div>
                    <div className="cc-info-table">
                      <div className="cc-info-row">
                        <span className="cc-info-label">Investigation Owner</span>
                        <span className="cc-info-val">{selectedCase.investigationOwner}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Start Date</span>
                        <span className="cc-info-val">{selectedCase.startDate}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Target Completion</span>
                        <span className="cc-info-val">{selectedCase.targetCompletion}</span>
                      </div>
                      <div className="cc-info-row">
                        <span className="cc-info-label">Current Stage</span>
                        <span className="cc-info-val">{selectedCase.currentStage}</span>
                      </div>
                      <div className="cc-info-row" style={{ alignItems: 'flex-start' }}>
                        <span className="cc-info-label">Findings</span>
                        <span className="cc-info-val" style={{ maxWidth: '180px', textAlign: 'right' }}>
                          {selectedCase.findings}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 3: Risk Indicators */}
                  <div className="cc-risk-alert-box">
                    <div className="cc-risk-alert-title">
                      <ShieldAlert size={13} color="#991b1b" />
                      <span>Risk Indicators</span>
                    </div>
                    <ul className="cc-risk-bullets">
                      {selectedCase.riskIndicators.map((indicator, idx) => (
                        <li key={idx}>{indicator}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {activeDetailsTab !== 'Details' && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '11px' }}>
                  <p>No extra records available for {activeDetailsTab}</p>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="cc-details-actions">
                <button className="cc-btn-investigate">
                  <Search size={12} />
                  <span>Start Investigation</span>
                </button>
                <button className="cc-btn-note">
                  <Mail size={12} />
                  <span>Add Note</span>
                </button>
                <button className="cc-btn-more" title="More Options">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplianceCases;
