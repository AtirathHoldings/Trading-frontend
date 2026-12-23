import React, { useState, useEffect, useRef } from 'react';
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
import { adminComplianceApi, adminParentApi } from '../adminApi';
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


const TYPE_COLORS = ['#2563eb', '#f59e0b', '#ea580c', '#ef4444', '#a855f7', '#10b981', '#06b6d4', '#64748b'];

const ComplianceCases: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'All Cases' | 'Open' | 'In Progress' | 'Under Review' | 'Resolved' | 'Closed'>('All Cases');
  const [selectedEntity, setSelectedEntity] = useState<string>('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [isEntityMenuOpen, setIsEntityMenuOpen] = useState<boolean>(false);
  const [entitySearch, setEntitySearch] = useState<string>('');
  const entityMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (entityMenuRef.current && !entityMenuRef.current.contains(e.target as Node)) {
        setIsEntityMenuOpen(false);
        setEntitySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [datePreset, setDatePreset] = useState<string>('All Dates');
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newCaseForm, setNewCaseForm] = useState({
    title: '',
    entity: '',
    caseType: '',
    riskLevel: 'Medium' as 'Critical' | 'High' | 'Medium' | 'Low',
    description: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);

  const [entityFilter, setEntityFilter] = useState<string>('All Entities');
  const [caseTypeFilter, setCaseTypeFilter] = useState<string>('All Case Types');
  const [riskFilter, setRiskFilter] = useState<string>('All Risk Levels');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');

  const [selectedCaseId, setSelectedCaseId] = useState<number>(1);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Investigation' | 'Related Data' | 'Activity Log'>('Details');
  const [casesList, setCasesList] = useState<ComplianceCaseItem[]>([]);
  const [apiTypeDist, setApiTypeDist] = useState<any[] | null>(null);
  const [apiStatusTrend, setApiStatusTrend] = useState<any[] | null>(null);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getCases(activeTab, searchQuery, entityFilter, caseTypeFilter, riskFilter, statusFilter)
      .then((data: any) => {
        if (!isMounted || !data) return;
        if (Array.isArray(data.typeDistribution) && data.typeDistribution.length > 0) {
          setApiTypeDist(data.typeDistribution);
        }
        if (Array.isArray(data.statusTrend) && data.statusTrend.length > 0) {
          setApiStatusTrend(data.statusTrend);
        }
        if (data?.cases && data.cases.length > 0) {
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
          setCasesList([]);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load compliance cases:', err);
        if (isMounted) setCasesList([]);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, entityFilter, caseTypeFilter, riskFilter, statusFilter]);

  const typeDistributionData = React.useMemo(() => {
    if (apiTypeDist && apiTypeDist.length > 0) return apiTypeDist;
    if (casesList.length === 0) return [];
    const counts: Record<string, number> = {};
    casesList.forEach((c) => {
      const key = c.caseType || 'Others';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      percent: `${((count / casesList.length) * 100).toFixed(1)}%`,
      color: TYPE_COLORS[idx % TYPE_COLORS.length]
    }));
  }, [apiTypeDist, casesList]);

  const statusTrendData = React.useMemo(() => {
    if (apiStatusTrend && apiStatusTrend.length > 0) return apiStatusTrend;
    if (casesList.length === 0) return [];
    const byMonth: Record<string, { month: string; open: number; progress: number; review: number; resolved: number; closed: number }> = {};
    casesList.forEach((c) => {
      const parsed = c.createdOn ? new Date(c.createdOn) : null;
      const month = parsed && !isNaN(parsed.getTime())
        ? parsed.toLocaleString('en-US', { month: 'short' })
        : 'Current';
      if (!byMonth[month]) {
        byMonth[month] = { month, open: 0, progress: 0, review: 0, resolved: 0, closed: 0 };
      }
      const st = (c.status || '').toLowerCase();
      if (st === 'open') byMonth[month].open += 1;
      else if (st === 'in progress') byMonth[month].progress += 1;
      else if (st === 'under review') byMonth[month].review += 1;
      else if (st === 'resolved') byMonth[month].resolved += 1;
      else if (st === 'closed') byMonth[month].closed += 1;
    });
    return Object.values(byMonth);
  }, [apiStatusTrend, casesList]);

  const filteredData = casesList.filter(item => {
    if (activeTab === 'Open' && item.status !== 'Open') return false;
    if (activeTab === 'In Progress' && item.status !== 'In Progress') return false;
    if (activeTab === 'Under Review' && item.status !== 'Under Review') return false;
    if (activeTab === 'Resolved' && item.status !== 'Resolved') return false;
    if (activeTab === 'Closed' && item.status !== 'Closed') return false;

    if (selectedEntity !== 'All Subsidiaries' && item.entity !== selectedEntity) return false;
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
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="cc-select-btn"
                onClick={() => {
                  setIsEntityMenuOpen((o) => {
                    if (o) setEntitySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedEntity}</span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {isEntityMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={entitySearch}
                        onChange={(e) => setEntitySearch(e.target.value)}
                        placeholder="Search subsidiary..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {entitySearch && (
                        <button
                          type="button"
                          onClick={() => setEntitySearch('')}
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
                      const allOptions = ['All Subsidiaries', ...entityOptions];
                      const filtered = allOptions.filter((name) =>
                        name.toLowerCase().includes(entitySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching subsidiaries</div>
                        );
                      }
                      return filtered.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            setSelectedEntity(name);
                            setCurrentPage(1);
                            setIsEntityMenuOpen(false);
                            setEntitySearch('');
                          }}
                          style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedEntity === name ? '#eff6ff' : 'transparent', color: selectedEntity === name ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedEntity === name ? 600 : 500, cursor: 'pointer' }}
                        >
                          {name}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <button className="cc-create-btn" onClick={() => setShowCreateModal(true)}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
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
                <span>+0%</span>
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
                <span>+0%</span>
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
                <span>+0%</span>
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
                <span>+0%</span>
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
              {entityOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            <select
              className="cc-filter-select"
              value={caseTypeFilter}
              onChange={(e) => setCaseTypeFilter(e.target.value)}
            >
              <option value="All Case Types">All Case Types</option>
              {Array.from(new Set(casesList.map((c: any) => c.caseType).filter(Boolean))).map((t: any) => (
                <option key={t} value={t}>{t}</option>
              ))}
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
                <span className="cc-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize + 1} to {Math.min(Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize, filteredData.length)} of {filteredData.length} cases
                </span>
                <div className="cc-pagination-controls">
                  <div className="cc-page-numbers">
                    <button
                      className={`cc-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / pageSize)) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`cc-page-btn ${Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`cc-page-btn ${currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize)) ? 'disabled' : ''}`}
                      disabled={currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize))}
                      onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(filteredData.length / pageSize)), p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="cc-page-size-select"
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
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
                  {typeDistributionData.length === 0 ? (
                    <div style={{ width: '100%', textAlign: 'center', padding: '40px 0', color: '#64748b', fontSize: 13 }}>
                      No case data available
                    </div>
                  ) : (
                    <>
                      <div style={{ width: 140, height: 140, position: 'relative' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={typeDistributionData}
                              dataKey="count"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={0}
                              outerRadius={65}
                              paddingAngle={1}
                            >
                              {typeDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }} />
                          </PieChart>
                        </ResponsiveContainer>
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
                    </>
                  )}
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
                      {(selectedCase.riskIndicators || []).map((indicator, idx) => (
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

      {/* Create Case Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setShowCreateModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '460px',
              padding: '20px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Create Compliance Case</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Open an investigation case and assign an officer</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCaseForm.title.trim() || !newCaseForm.entity || !newCaseForm.caseType.trim() || !newCaseForm.description.trim()) return;
                const created: ComplianceCaseItem = {
                  id: Date.now(),
                  caseId: `CAS-2026-${String(casesList.length + 1).padStart(4, '0')}`,
                  title: newCaseForm.title.trim(),
                  initials: newCaseForm.title.trim().slice(0, 2).toUpperCase(),
                  entity: newCaseForm.entity,
                  caseType: newCaseForm.caseType.trim(),
                  riskLevel: newCaseForm.riskLevel,
                  status: 'Open',
                  assignedTo: 'Compliance Officer',
                  createdOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  dueDate: new Date(Date.now() + 7 * 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  priority: newCaseForm.riskLevel,
                  source: 'Manual Entry',
                  description: newCaseForm.description.trim(),
                  investigationOwner: 'Compliance Team',
                  startDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  targetCompletion: new Date(Date.now() + 7 * 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                  currentStage: 'Open',
                  findings: 'Pending initial review.',
                  riskIndicators: ['Manual Review']
                };
                setCasesList(prev => [created, ...prev]);
                setNewCaseForm({ title: '', entity: '', caseType: 'KYC/AML', riskLevel: 'Medium', description: '' });
                setShowCreateModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Case Title *</label>
                <input
                  type="text"
                  required
                  value={newCaseForm.title}
                  onChange={(e) => setNewCaseForm({ ...newCaseForm, title: e.target.value })}
                  placeholder="Enter case title..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity *</label>
                <select
                  required
                  value={newCaseForm.entity}
                  onChange={(e) => setNewCaseForm({ ...newCaseForm, entity: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Subsidiary</option>
                  {entityOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Case Type *</label>
                <input
                  type="text"
                  required
                  value={newCaseForm.caseType}
                  onChange={(e) => setNewCaseForm({ ...newCaseForm, caseType: e.target.value })}
                  placeholder="e.g. KYC/AML"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Risk Level *</label>
                <select
                  required
                  value={newCaseForm.riskLevel}
                  onChange={(e) => setNewCaseForm({ ...newCaseForm, riskLevel: e.target.value as 'Critical' | 'High' | 'Medium' | 'Low' })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Description *</label>
                <textarea
                  rows={3}
                  required
                  value={newCaseForm.description}
                  onChange={(e) => setNewCaseForm({ ...newCaseForm, description: e.target.value })}
                  placeholder="Enter case description..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Create Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceCases;
