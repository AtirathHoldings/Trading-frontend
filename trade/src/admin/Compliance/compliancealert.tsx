import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, AlertCircle, Info, Calendar, Plus,
  ChevronDown, Search, Filter, MoreVertical, X,
  ShieldAlert, Users, Layers, PlayCircle, CheckCircle2,
  XCircle, RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/compliancealert.css';

interface ComplianceAlertItem {
  id: number;
  alertId: string;
  dateTime: string;
  entity: string;
  alertType: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Investigating' | 'Resolved' | 'Dismissed';
  description: string;
  detectionSource?: string;
  longDescription?: string;
  investor?: string;
  fromEntity?: string;
  toEntity?: string;
  shares?: string;
  amount?: string;
  transactionDate?: string;
  referenceNo?: string;
  riskIndicators?: string[];
}


const ComplianceAlert: React.FC = () => {
  const navigate = useNavigate();

  // Controls state
  const [selectedEntity, setSelectedEntity] = useState('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [isEntityMenuOpen, setIsEntityMenuOpen] = useState(false);
  const [entitySearch, setEntitySearch] = useState('');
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
  const [activeTab, setActiveTab] = useState('All Alerts');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [alertTypeFilter, setAlertTypeFilter] = useState('All Alert Types');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [datePreset, setDatePreset] = useState('All Dates');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAlertForm, setNewAlertForm] = useState({
    entity: '',
    alertType: '',
    riskLevel: 'High' as 'High' | 'Medium' | 'Low',
    description: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      const names = data.subsidiaries.map((s: any) => s.name).filter(Boolean);
      setEntityOptions(names);
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);

  const [selectedAlertId, setSelectedAlertId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [alertsList, setAlertsList] = useState<ComplianceAlertItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getAlerts(activeTab, searchQuery, riskFilter, statusFilter).then((data: any) => {
      if (isMounted && data?.alerts) {
        const mapped = data.alerts.map((a: any, idx: number) => ({
          id: a.id || a.number || idx + 1,
          alertId: a.alertId || `ALT-2026-${String(idx + 1).padStart(4, '0')}`,
          dateTime: a.dateTime || '',
          entity: a.entity || '',
          alertType: a.alertType || '',
          riskLevel: a.riskLevel || 'Low',
          description: a.description || '',
          status: a.status || 'Open',
          assignedTo: a.assignedTo || 'Compliance Officer',
          actionTaken: a.actionTaken || 'None',
          resolution: a.resolution || ''
        }));
        setAlertsList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, riskFilter, statusFilter]);

  // Filtered rows
  const filteredData = alertsList.filter(item => {
    // Tabs
    if (activeTab === 'Open Alerts' && item.status !== 'Open') return false;
    if (activeTab === 'In Progress' && item.status !== 'In Progress' && item.status !== 'Investigating') return false;
    if (activeTab === 'Resolved' && item.status !== 'Resolved') return false;
    if (activeTab === 'Dismissed' && item.status !== 'Dismissed') return false;

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = (item.alertId || '').toLowerCase().includes(q);
      const matchEntity = (item.entity || '').toLowerCase().includes(q);
      const matchDesc = (item.description || '').toLowerCase().includes(q);
      const matchType = (item.alertType || '').toLowerCase().includes(q);
      if (!matchId && !matchEntity && !matchDesc && !matchType) return false;
    }

    // Dropdowns
    if (selectedEntity !== 'All Subsidiaries' && item.entity !== selectedEntity) return false;
    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (alertTypeFilter !== 'All Alert Types' && item.alertType !== alertTypeFilter) return false;
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    if (datePreset !== 'All Dates' && item.dateTime) {
      const parsed = new Date(item.dateTime);
      if (!isNaN(parsed.getTime())) {
        const now = new Date();
        if (datePreset === 'Last 7 Days') {
          const diffDays = (now.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays > 7 || diffDays < 0) return false;
        } else if (datePreset === 'Last 30 Days') {
          const diffDays = (now.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays > 30 || diffDays < 0) return false;
        } else if (datePreset === 'This Month') {
          if (parsed.getMonth() !== now.getMonth() || parsed.getFullYear() !== now.getFullYear()) return false;
        }
      }
    }

    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedAlert = alertsList.find(item => item.id === selectedAlertId) || alertsList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setAlertTypeFilter('All Alert Types');
    setRiskFilter('All Risk Levels');
    setStatusFilter('All Status');
    setDatePreset('All Dates');
    setActiveTab('All Alerts');
    setShowDatePicker(false);
  };

  return (
    <div className="alerts-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="alerts-content">
        {/* Page Header Row */}
        <div className="alerts-header-row">
          <div className="alerts-title-area">
            <h1>Compliance Alerts</h1>
            <p>Monitor and manage compliance alerts across all subsidiaries.</p>
          </div>

          <div className="alerts-header-controls">
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="alerts-select-btn"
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

            <button className="alerts-create-btn" onClick={() => setShowCreateModal(true)}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span>Create Alert</span>
            </button>
          </div>
        </div>

        {/* 3 KPI Summary Cards Grid (100% Full Width) */}
        <div className="alerts-kpi-grid">
          {/* Card 1: Total Alerts */}
          <div className="alerts-kpi-card">
            <div className="alerts-kpi-icon-wrap red">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </div>
            <div className="alerts-kpi-details">
              <span className="alerts-kpi-label">Total Alerts</span>
              <span className="alerts-kpi-value">{alertsList.length}</span>
              <div className="alerts-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="alerts-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: High Risk Alerts */}
          <div className="alerts-kpi-card">
            <div className="alerts-kpi-icon-wrap red">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </div>
            <div className="alerts-kpi-details">
              <span className="alerts-kpi-label">High Risk Alerts</span>
              <span className="alerts-kpi-value">{alertsList.filter(a => a.riskLevel === 'High').length}</span>
              <div className="alerts-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="alerts-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Medium Risk Alerts */}
          <div className="alerts-kpi-card">
            <div className="alerts-kpi-icon-wrap amber">
              <AlertCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="alerts-kpi-details">
              <span className="alerts-kpi-label">Medium Risk Alerts</span>
              <span className="alerts-kpi-value">{alertsList.filter(a => a.riskLevel === 'Medium').length}</span>
              <div className="alerts-kpi-trend positive-green">
                <span>↓ 0%</span>
                <span className="alerts-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="alerts-tabs-box">
          <div className="alerts-category-tabs">
            <button
              className={`alerts-tab-btn ${activeTab === 'All Alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Alerts')}
            >
              <Layers size={13} />
              <span>All Alerts ({alertsList.length})</span>
            </button>

            <button
              className={`alerts-tab-btn ${activeTab === 'Open Alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('Open Alerts')}
            >
              <AlertCircle size={13} />
              <span>Open Alerts ({alertsList.filter(a => a.status === 'Open').length})</span>
            </button>

            <button
              className={`alerts-tab-btn ${activeTab === 'In Progress' ? 'active' : ''}`}
              onClick={() => setActiveTab('In Progress')}
            >
              <PlayCircle size={13} />
              <span>In Progress ({alertsList.filter(a => a.status === 'In Progress' || a.status === 'Investigating').length})</span>
            </button>

            <button
              className={`alerts-tab-btn ${activeTab === 'Resolved' ? 'active' : ''}`}
              onClick={() => setActiveTab('Resolved')}
            >
              <CheckCircle2 size={13} />
              <span>Resolved ({alertsList.filter(a => a.status === 'Resolved').length})</span>
            </button>

            <button
              className={`alerts-tab-btn ${activeTab === 'Dismissed' ? 'active' : ''}`}
              onClick={() => setActiveTab('Dismissed')}
            >
              <XCircle size={13} />
              <span>Dismissed ({alertsList.filter(a => a.status === 'Dismissed').length})</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar (Separate Box - Strictly One Straight Line) */}
        <div
          className="alerts-filters-box"
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            width: '100%',
            overflow: 'visible',
            overflowX: 'visible',
            overflowY: 'visible',
            position: 'relative',
            zIndex: 20,
            boxSizing: 'border-box'
          }}
        >
          <div
            className="alerts-search-box"
            style={{ flex: '1 1 200px', minWidth: '180px', maxWidth: '320px', flexShrink: 0 }}
          >
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by alert ID, entity, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="alerts-filter-select"
            style={{ flexShrink: 0 }}
            value={entityFilter}
            onChange={(e) => { setEntityFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="All Entities">All Entities</option>
            {Array.from(new Set([...entityOptions, ...alertsList.map(a => a.entity).filter(Boolean)])).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <select
            className="alerts-filter-select"
            style={{ flexShrink: 0 }}
            value={alertTypeFilter}
            onChange={(e) => setAlertTypeFilter(e.target.value)}
          >
            <option value="All Alert Types">All Alert Types</option>
            {Array.from(new Set(alertsList.map((a: any) => a.alertType || a.type).filter(Boolean))).map((t: any) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            className="alerts-filter-select"
            style={{ flexShrink: 0 }}
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="All Risk Levels">All Risk Levels</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            className="alerts-filter-select"
            style={{ flexShrink: 0 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
            <option value="Dismissed">Dismissed</option>
          </select>
        </div>

        {/* Main Split: Left Column (Table) & Right Column (Details) */}
        <div className="alerts-main-split">
          <div className="alerts-left-column">
            {/* Box 3: Table Box */}
            <div className="alerts-table-box">
              <div className="alerts-table-scroll">
                <table className="alerts-table">
                  <thead>
                    <tr>
                      <th>Alert ID</th>
                      <th>Date & Time</th>
                      <th>Entity</th>
                      <th>Alert Type</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No alerts found
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row) => {
                        const isSelected = row.id === selectedAlertId;

                        let riskClass = 'risk-low';
                        if (row.riskLevel === 'High') riskClass = 'risk-high';
                        else if (row.riskLevel === 'Medium') riskClass = 'risk-medium';

                        let statusClass = 'status-open';
                        if (row.status === 'In Progress') statusClass = 'status-progress';
                        else if (row.status === 'Investigating') statusClass = 'status-investigating';
                        else if (row.status === 'Resolved') statusClass = 'status-resolved';
                        else if (row.status === 'Dismissed') statusClass = 'status-dismissed';

                        return (
                          <tr
                            key={row.id}
                            className={`alerts-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedAlertId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            <td
                              className="alerts-id-cell clickable"
                              title="Click Alert ID to view details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAlertId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              {row.alertId}
                            </td>
                            <td className="alerts-datetime-cell">{row.dateTime}</td>
                            <td className="alerts-entity-cell">{row.entity}</td>
                            <td className="alerts-type-cell">{row.alertType}</td>
                            <td>
                              <span className={`alert-badge ${riskClass}`}>
                                {row.riskLevel}
                              </span>
                            </td>
                            <td>
                              <span className={`alert-badge ${statusClass}`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="alerts-desc-cell" title={row.description}>
                              {row.description}
                            </td>
                            <td>
                              <button
                                className="alerts-action-eye-btn"
                                title="View Details"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedAlertId(row.id);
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
              <div className="alerts-pagination-footer">
                <span className="alerts-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to {Math.min(safePage * pageSize, filteredData.length)} of {filteredData.length} alerts
                </span>
                <div className="alerts-pagination-controls">
                  <div className="alerts-page-numbers">
                    <button
                      className={`alerts-page-btn ${safePage <= 1 ? 'disabled' : ''}`}
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`alerts-page-btn ${safePage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`alerts-page-btn ${safePage >= totalPages ? 'disabled' : ''}`}
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="alerts-page-size-select"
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
          </div>

          {/* Right Column: Alert Details Card */}
          {showRightPanel && selectedAlert && (
            <div className="alert-details-card">
              {/* Header */}
              <div className="alert-details-header">
                <h2>Alert Details</h2>
                <button
                  className="alert-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Profile / Alert Banner */}
              <div className="alert-profile-banner">
                <div className="alert-avatar-wrap">
                  <AlertTriangle size={16} strokeWidth={2.5} />
                </div>
                <div className="alert-profile-meta">
                  <div className="alert-profile-meta-top">
                    <div>
                      <div className="alert-profile-id">{selectedAlert.alertId}</div>
                      <div className="alert-profile-type">{selectedAlert.alertType}</div>
                      <div className="alert-profile-date">{selectedAlert.dateTime}</div>
                    </div>
                    <span className={`alert-badge ${selectedAlert.status === 'Open' ? 'status-open' :
                        selectedAlert.status === 'In Progress' ? 'status-progress' :
                          selectedAlert.status === 'Investigating' ? 'status-investigating' :
                            selectedAlert.status === 'Resolved' ? 'status-resolved' : 'status-dismissed'
                      }`}>
                      {selectedAlert.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="alert-details-tabs">
                {['Details', 'Investors', 'Related Transactions', 'Activity Log'].map(tab => (
                  <button
                    key={tab}
                    className={`alert-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Body: Details */}
              {activeDetailsTab === 'Details' && (
                <>
                  {/* 1. Alert Information */}
                  <div className="alert-section-block">
                    <div className="alert-section-title">
                      <ShieldAlert size={13} />
                      <span>Alert Information</span>
                    </div>
                    <div className="alert-info-table">
                      <div className="alert-info-row">
                        <span className="alert-info-label">Alert ID</span>
                        <span className="alert-info-val">{selectedAlert.alertId}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Alert Type</span>
                        <span className="alert-info-val">{selectedAlert.alertType}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Risk Level</span>
                        <span className="alert-info-val">
                          <span className={`alert-badge ${selectedAlert.riskLevel === 'High' ? 'risk-high' :
                              selectedAlert.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low'
                            }`}>
                            {selectedAlert.riskLevel}
                          </span>
                        </span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Status</span>
                        <span className="alert-info-val">
                          <span className={`alert-badge ${selectedAlert.status === 'Open' ? 'status-open' :
                              selectedAlert.status === 'In Progress' ? 'status-progress' :
                                selectedAlert.status === 'Investigating' ? 'status-investigating' :
                                  selectedAlert.status === 'Resolved' ? 'status-resolved' : 'status-dismissed'
                            }`}>
                            {selectedAlert.status}
                          </span>
                        </span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Entity</span>
                        <span className="alert-info-val">{selectedAlert.entity}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Detected On</span>
                        <span className="alert-info-val">{selectedAlert.dateTime}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Detection Source</span>
                        <span className="alert-info-val">{selectedAlert.detectionSource || 'Transaction Monitoring'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Description</span>
                        <span className="alert-info-val" style={{ textAlign: 'left', marginTop: '1px' }}>
                          {selectedAlert.longDescription || selectedAlert.description}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Involved Parties */}
                  <div className="alert-section-block">
                    <div className="alert-section-title">
                      <Users size={13} />
                      <span>Involved Parties</span>
                    </div>
                    <div className="alert-info-table">
                      <div className="alert-info-row">
                        <span className="alert-info-label">Investor</span>
                        <span className="alert-info-val">{selectedAlert.investor || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">From</span>
                        <span className="alert-info-val">{selectedAlert.fromEntity || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">To</span>
                        <span className="alert-info-val alert-link-val">{selectedAlert.toEntity || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Shares</span>
                        <span className="alert-info-val">{selectedAlert.shares || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Amount</span>
                        <span className="alert-info-val">{selectedAlert.amount || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Transaction Date</span>
                        <span className="alert-info-val">{selectedAlert.transactionDate || '-'}</span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Reference No.</span>
                        <span className="alert-info-val">{selectedAlert.referenceNo || '-'}</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Risk Indicators */}
                  <div className="alert-section-block">
                    <div className="alert-section-title">
                      <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span>
                      <span>Risk Indicators</span>
                    </div>
                    <div className="alert-risk-box">
                      <ul className="alert-risk-list">
                        {(selectedAlert.riskIndicators && selectedAlert.riskIndicators.length > 0 ? selectedAlert.riskIndicators : ['No risk indicators flagged']).map((ind, idx) => (
                          <li key={idx}>{ind}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}

              {activeDetailsTab !== 'Details' && (
                <div style={{ padding: '20px 0', textAlign: 'center', color: '#64748b', fontSize: '11px' }}>
                  <p>No extra records available for {activeDetailsTab}</p>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="alert-details-actions">
                <button className="alert-btn-investigate">
                  <Search size={12} />
                  <span>Investigate</span>
                </button>
                <button
                  className="alert-btn-note"
                  onClick={() => navigate('/transaction-monitoring')}
                >
                  Add Note
                </button>
                <button className="alert-btn-dismiss">
                  <span>✕</span>
                  <span>Dismiss</span>
                </button>
                <button className="alert-btn-more">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Alert Modal */}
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
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Create Compliance Alert</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Flag a risk event, policy breach, or suspicious activity</p>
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
                if (!newAlertForm.entity || !newAlertForm.alertType.trim() || !newAlertForm.description.trim()) {
                  return;
                }
                const created: ComplianceAlertItem = {
                  id: alertsList.length + 1,
                  alertId: `ALT-2026-${String(alertsList.length + 1).padStart(4, '0')}`,
                  dateTime: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                  entity: newAlertForm.entity,
                  alertType: newAlertForm.alertType.trim(),
                  riskLevel: newAlertForm.riskLevel,
                  status: 'Open',
                  description: newAlertForm.description.trim()
                };
                setAlertsList(prev => [created, ...prev]);
                setActiveTab('All Alerts');
                setNewAlertForm({ entity: '', alertType: '', riskLevel: 'High', description: '' });
                setShowCreateModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity *</label>
                <select
                  required
                  value={newAlertForm.entity}
                  onChange={(e) => setNewAlertForm({ ...newAlertForm, entity: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Subsidiary</option>
                  {entityOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Alert Type *</label>
                <input
                  type="text"
                  required
                  value={newAlertForm.alertType}
                  onChange={(e) => setNewAlertForm({ ...newAlertForm, alertType: e.target.value })}
                  placeholder="e.g. Suspicious Transaction"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Risk Level *</label>
                <select
                  required
                  value={newAlertForm.riskLevel}
                  onChange={(e) => setNewAlertForm({ ...newAlertForm, riskLevel: e.target.value as 'High' | 'Medium' | 'Low' })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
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
                  value={newAlertForm.description}
                  onChange={(e) => setNewAlertForm({ ...newAlertForm, description: e.target.value })}
                  placeholder="Enter alert description..."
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
                  Create Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceAlert;
