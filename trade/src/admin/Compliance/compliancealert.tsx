import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, AlertCircle, Info, Calendar, Plus,
  ChevronDown, Search, Filter, MoreVertical, X,
  ShieldAlert, Users, Layers, PlayCircle, CheckCircle2,
  XCircle, RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminComplianceApi } from '../adminApi';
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
  const [selectedEntity, setSelectedEntity] = useState('Atirath Holdings');
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState('All Alerts');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [alertTypeFilter, setAlertTypeFilter] = useState('All Alert Types');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [statusFilter, setStatusFilter] = useState('All Status');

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
    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (alertTypeFilter !== 'All Alert Types' && item.alertType !== alertTypeFilter) return false;
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    return true;
  });

  const selectedAlert = alertsList.find(item => item.id === selectedAlertId) || alertsList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setAlertTypeFilter('All Alert Types');
    setRiskFilter('All Risk Levels');
    setStatusFilter('All Status');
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
            <div className="alerts-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="alerts-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="alerts-create-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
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
              <span className="alerts-kpi-value">36</span>
              <div className="alerts-kpi-trend negative-red">
                <span>↑ +28%</span>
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
              <span className="alerts-kpi-value">8</span>
              <div className="alerts-kpi-trend negative-red">
                <span>↑ +60%</span>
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
              <span className="alerts-kpi-value">14</span>
              <div className="alerts-kpi-trend positive-green">
                <span>↓ -12%</span>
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
            flexWrap: 'nowrap',
            width: '100%',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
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
            onChange={(e) => setEntityFilter(e.target.value)}
          >
            <option value="All Entities">All Entities</option>
            <option value="Atirath Traders">Atirath Traders</option>
            <option value="Farm Vantara">Farm Vantara</option>
            <option value="Atirath Holdings">Atirath Holdings</option>
            <option value="Atirath Technologies">Atirath Technologies</option>
            <option value="Sunrise Ventures">Sunrise Ventures</option>
            <option value="Green Future Fund">Green Future Fund</option>
            <option value="Others">Others</option>
          </select>

          <select 
            className="alerts-filter-select"
            style={{ flexShrink: 0 }}
            value={alertTypeFilter}
            onChange={(e) => setAlertTypeFilter(e.target.value)}
          >
            <option value="All Alert Types">All Alert Types</option>
            <option value="Large Share Transfer">Large Share Transfer</option>
            <option value="Investor KYC Expiry">Investor KYC Expiry</option>
            <option value="Restricted User Activity">Restricted User Activity</option>
            <option value="Suspicious Transaction">Suspicious Transaction</option>
            <option value="Document Missing">Document Missing</option>
            <option value="PEP Match Found">PEP Match Found</option>
            <option value="Repeated Failed Login">Repeated Failed Login</option>
            <option value="Sanctions Screening">Sanctions Screening</option>
            <option value="Unusual Dividend Activity">Unusual Dividend Activity</option>
            <option value="Beneficial Owner Change">Beneficial Owner Change</option>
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

          <div className="alerts-filter-date-wrapper" style={{ flexShrink: 0, position: 'relative' }}>
            <button 
              className={`alerts-filter-btn ${showDatePicker ? 'active' : ''}`}
              onClick={() => setShowDatePicker(prev => !prev)}
              title="Select Date Range"
            >
              <Calendar size={13} color="#64748b" />
              <span>Date Range</span>
            </button>

            {showDatePicker && (
              <div className="alerts-date-popup">
                <div className="alerts-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                <div className="alerts-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                <div className="alerts-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                <div className="alerts-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
              </div>
            )}
          </div>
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
                      <th className="alerts-index-col">#</th>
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
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No alerts found
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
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
                          <td className="alerts-index-col">{row.id}</td>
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
                <span className="alerts-pagination-info">Showing {filteredData.length === 0 ? 0 : 1} to {filteredData.length} of {alertsList.length} alerts</span>
                <div className="alerts-pagination-controls">
                  <div className="alerts-page-numbers">
                    <button className="alerts-page-btn disabled">&lt;</button>
                    <button className="alerts-page-btn active">1</button>
                    <button className="alerts-page-btn">2</button>
                    <button className="alerts-page-btn">3</button>
                    <button className="alerts-page-btn">4</button>
                    <button className="alerts-page-btn">&gt;</button>
                  </div>

                  <select className="alerts-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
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
                    <span className={`alert-badge ${
                      selectedAlert.status === 'Open' ? 'status-open' :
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
                          <span className={`alert-badge ${
                            selectedAlert.riskLevel === 'High' ? 'risk-high' :
                            selectedAlert.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low'
                          }`}>
                            {selectedAlert.riskLevel}
                          </span>
                        </span>
                      </div>
                      <div className="alert-info-row">
                        <span className="alert-info-label">Status</span>
                        <span className="alert-info-val">
                          <span className={`alert-badge ${
                            selectedAlert.status === 'Open' ? 'status-open' :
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
    </div>
  );
};

export default ComplianceAlert;
