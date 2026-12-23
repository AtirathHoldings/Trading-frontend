import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, Search, CheckCircle, MinusCircle, Filter,
  Calendar, Plus, MoreVertical, X, FileText, ChevronDown, Mail,
  RotateCcw, Eye, BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList, CartesianGrid
} from 'recharts';
import Header from '../../components/Header';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/suspicioustranscations.css';

interface SuspiciousTransactionItem {
  id: number;
  txnId: string;
  dateTime: string;
  entity: string;
  investor: string;
  initials: string;
  fromParty: string;
  toParty: string;
  shares: string;
  pricePerShare: string;
  amount: string;
  alertType: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  status: 'Under Investigation' | 'Pending Info' | 'Resolved' | 'Closed (No Issue)';
  detectionSource: string;
  detectionRule: string;
  detectedOn: string;
  confidenceScore: string;
  notes: string;
}


const ST_DIST_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#f97316', '#a855f7', '#c084fc'];

const SuspiciousTransactions: React.FC = () => {
  const navigate = useNavigate();

  // Control states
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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeTab, setActiveTab] = useState('All');
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [newFlagForm, setNewFlagForm] = useState({
    entity: '',
    investor: '',
    alertType: '',
    riskLevel: 'High' as 'High' | 'Medium' | 'Low',
    notes: ''
  });

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [alertTypeFilter, setAlertTypeFilter] = useState('All Alert Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedTxnId, setSelectedTxnId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [suspiciousList, setSuspiciousList] = useState<SuspiciousTransactionItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getSuspiciousTransactions(activeTab, searchQuery, riskFilter, alertTypeFilter, statusFilter)
      .then((data: any) => {
        if (isMounted && data?.transactions && data.transactions.length > 0) {
          const mapped = data.transactions.map((tx: any, idx: number) => ({
            id: tx.id || tx.number || idx + 1,
            txnId: tx.transactionId || tx.txnId || `TXN-${2042 + idx}`,
            dateTime: tx.dateTime || '24 Sep 2026, 15:40',
            investor: tx.investorOrShareholder || tx.investor || 'Rajesh Verma',
            initials: tx.initials || 'RV',
            fromParty: tx.fromParty || tx.investor || 'Rajesh Verma',
            toParty: tx.toParty || 'Priya Nair',
            shares: tx.shares || '25,000',
            pricePerShare: tx.pricePerShare || '120.00',
            amount: typeof tx.amount === 'number' ? tx.amount.toLocaleString('en-IN') : (tx.amount || '30,00,000'),
            entity: tx.entity || 'Atirath Holdings',
            alertType: tx.alertType || 'Unusual Trading Pattern',
            riskLevel: tx.riskLevel || 'High',
            status: tx.status || 'Under Investigation',
            detectionSource: tx.detectionSource || 'Surveillance Engine',
            detectionRule: tx.detectionRule || 'RUL-VOL-SPIKE-400',
            detectedOn: tx.detectedOn || '24 Sep 2026, 15:42',
            confidenceScore: tx.confidenceScore || '90%',
            notes: tx.notes || 'Suspicious volume surge detected'
          }));
          setSuspiciousList(mapped);
        } else if (isMounted) {
          setSuspiciousList([]);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load suspicious transactions:', err);
        if (isMounted) setSuspiciousList([]);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, riskFilter, alertTypeFilter, statusFilter]);

  // Filter logic
  const filteredData = suspiciousList.filter(item => {
    if (activeTab === 'Under Investigation' && item.status !== 'Under Investigation') return false;
    if (activeTab === 'Pending Information' && item.status !== 'Pending Info') return false;
    if (activeTab === 'Resolved' && item.status !== 'Resolved') return false;
    if (activeTab === 'Closed (No Issue)' && item.status !== 'Closed (No Issue)') return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = (item.txnId || '').toLowerCase().includes(q);
      const matchInvestor = (item.investor || '').toLowerCase().includes(q);
      const matchEntity = (item.entity || '').toLowerCase().includes(q);
      const matchAlert = (item.alertType || '').toLowerCase().includes(q);
      if (!matchId && !matchInvestor && !matchEntity && !matchAlert) return false;
    }

    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;
    if (alertTypeFilter !== 'All Alert Types' && item.alertType !== alertTypeFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    return true;
  });

  const selectedTxn = suspiciousList.find(t => t.id === selectedTxnId) || suspiciousList[0];

  const trendData = React.useMemo(() => {
    if (suspiciousList.length === 0) return [];
    const byMonth: Record<string, { month: string; high: number; medium: number; low: number; total: number }> = {};
    suspiciousList.forEach((t) => {
      const parsed = t.dateTime ? new Date(t.dateTime) : null;
      const month = parsed && !isNaN(parsed.getTime())
        ? parsed.toLocaleString('en-US', { month: 'short' })
        : 'Current';
      if (!byMonth[month]) byMonth[month] = { month, high: 0, medium: 0, low: 0, total: 0 };
      const r = (t.riskLevel || '').toLowerCase();
      if (r === 'high') byMonth[month].high += 1;
      else if (r === 'medium') byMonth[month].medium += 1;
      else byMonth[month].low += 1;
      byMonth[month].total += 1;
    });
    return Object.values(byMonth);
  }, [suspiciousList]);

  const distributionData = React.useMemo(() => {
    if (suspiciousList.length === 0) return [];
    const counts: Record<string, number> = {};
    suspiciousList.forEach((t) => {
      const key = t.alertType || 'Other';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      percent: `${((value / suspiciousList.length) * 100).toFixed(1)}%`,
      color: ST_DIST_COLORS[idx % ST_DIST_COLORS.length]
    }));
  }, [suspiciousList]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setRiskFilter('All Risk Levels');
    setAlertTypeFilter('All Alert Types');
    setStatusFilter('All Status');
    setActiveTab('All');
    setShowDatePicker(false);
  };

  return (
    <div className="st-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="st-content">
        {/* Page Header Row */}
        <div className="st-header-row">
          <div className="st-title-area">
            <h1>Suspicious Transactions</h1>
            <p>Identify, review and investigate potentially suspicious share transactions.</p>
          </div>

          <div className="st-header-controls">
            <div ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="st-select-btn"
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

            <button
              className="st-flag-btn"
              onClick={() => setShowFlagModal(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" y1="22" x2="4" y2="15" />
              </svg>
              <span>Flag Transaction</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="st-kpi-grid">
          {/* Card 1: Total Flagged */}
          <div className="st-kpi-card">
            <div className="st-kpi-icon-wrap red">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </div>
            <div className="st-kpi-details">
              <span className="st-kpi-label">Total Flagged</span>
              <div className="st-kpi-value">{suspiciousList.length}</div>
              <div className="st-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="st-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Under Investigation */}
          <div className="st-kpi-card">
            <div className="st-kpi-icon-wrap red">
              <Search size={18} strokeWidth={2.2} />
            </div>
            <div className="st-kpi-details">
              <span className="st-kpi-label">Under Investigation</span>
              <div className="st-kpi-value">{suspiciousList.filter(t => t.status === 'Under Investigation').length}</div>
              <div className="st-kpi-trend negative-red">
                <span>↑ +0%</span>
                <span className="st-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Resolved */}
          <div className="st-kpi-card">
            <div className="st-kpi-icon-wrap green">
              <CheckCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="st-kpi-details">
              <span className="st-kpi-label">Resolved</span>
              <div className="st-kpi-value">{suspiciousList.filter(t => t.status === 'Resolved').length}</div>
              <div className="st-kpi-trend positive-green">
                <span>↑ +0%</span>
                <span className="st-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Closed (No Issue) */}
          <div className="st-kpi-card">
            <div className="st-kpi-icon-wrap purple">
              <MinusCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="st-kpi-details">
              <span className="st-kpi-label">Closed (No Issue)</span>
              <div className="st-kpi-value">{suspiciousList.filter(t => t.status === 'Closed (No Issue)').length}</div>
              <div className="st-kpi-trend positive-green">
                <span>↓ 0%</span>
                <span className="st-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="st-tabs-box">
          <div className="st-category-tabs">
            <button
              className={`st-tab-btn ${activeTab === 'All' ? 'active' : ''}`}
              onClick={() => setActiveTab('All')}
            >
              <FileText size={13} />
              <span>All ({suspiciousList.length})</span>
            </button>

            <button
              className={`st-tab-btn ${activeTab === 'Under Investigation' ? 'active' : ''}`}
              onClick={() => setActiveTab('Under Investigation')}
            >
              <Search size={13} color="#d97706" />
              <span>Under Investigation ({suspiciousList.filter(t => t.status === 'Under Investigation').length})</span>
            </button>

            <button
              className={`st-tab-btn ${activeTab === 'Pending Information' ? 'active' : ''}`}
              onClick={() => setActiveTab('Pending Information')}
            >
              <FileText size={13} color="#0284c7" />
              <span>Pending Information ({suspiciousList.filter(t => t.status === 'Pending Info').length})</span>
            </button>

            <button
              className={`st-tab-btn ${activeTab === 'Resolved' ? 'active' : ''}`}
              onClick={() => setActiveTab('Resolved')}
            >
              <CheckCircle size={13} color="#16a34a" />
              <span>Resolved ({suspiciousList.filter(t => t.status === 'Resolved').length})</span>
            </button>

            <button
              className={`st-tab-btn ${activeTab === 'Closed (No Issue)' ? 'active' : ''}`}
              onClick={() => setActiveTab('Closed (No Issue)')}
            >
              <MinusCircle size={13} color="#64748b" />
              <span>Closed (No Issue) ({suspiciousList.filter(t => t.status === 'Closed (No Issue)').length})</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar (Separate Box) */}
        <div className="st-filters-box">
          <div className="st-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by transaction ID, investor, entity..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="st-filter-controls-group">
            <select
              className="st-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entities">All Entities</option>
              {entityOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            <select
              className="st-filter-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All Risk Levels">All Risk Levels</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              className="st-filter-select"
              value={alertTypeFilter}
              onChange={(e) => setAlertTypeFilter(e.target.value)}
            >
              <option value="All Alert Types">All Alert Types</option>
              <option value="Unusual Trading Pattern">Unusual Trading Pattern</option>
              <option value="Price Manipulation">Price Manipulation</option>
              <option value="Layering">Layering</option>
              <option value="Insider Trading">Insider Trading</option>
              <option value="Wash Trading">Wash Trading</option>
            </select>

            <select
              className="st-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Under Investigation">Under Investigation</option>
              <option value="Pending Info">Pending Info</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed (No Issue)">Closed (No Issue)</option>
            </select>
          </div>
        </div>

        {/* Main Split: Left Column (Table + 2 Charts) & Right Column (Details) */}
        <div className="st-main-split">
          <div className="st-left-column">
            {/* Box 3: Table Box */}
            <div className="st-table-box">
              <div className="st-table-scroll">
                <table className="st-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Date & Time</th>
                      <th>Entity</th>
                      <th>Investor / Shareholder</th>
                      <th>Alert Type</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No suspicious transactions found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                        const isSelected = row.id === selectedTxnId;

                        let riskClass = 'risk-low';
                        if (row.riskLevel === 'High') riskClass = 'risk-high';
                        else if (row.riskLevel === 'Medium') riskClass = 'risk-medium';

                        let statusClass = 'status-investigation';
                        if (row.status === 'Pending Info') statusClass = 'status-pending-info';
                        else if (row.status === 'Resolved') statusClass = 'status-resolved';
                        else if (row.status === 'Closed (No Issue)') statusClass = 'status-closed';

                        return (
                          <tr
                            key={row.id}
                            className={`st-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedTxnId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            <td
                              className="st-id-cell clickable"
                              title="Click Transaction ID to view details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTxnId(row.id);
                                setShowRightPanel(true);
                              }}
                            >
                              {row.txnId}
                            </td>
                            <td>{row.dateTime}</td>
                            <td>{row.entity}</td>
                            <td className="st-name-cell">{row.investor}</td>
                            <td>{row.alertType}</td>
                            <td>
                              <span className={`st-badge ${riskClass}`}>{row.riskLevel}</span>
                            </td>
                            <td>
                              <span className={`st-badge ${statusClass}`}>{row.status}</span>
                            </td>
                            <td>
                              <button
                                className="st-action-eye-btn"
                                title="View Details"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTxnId(row.id);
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
              <div className="st-pagination-footer">
                <span className="st-pagination-info">
                  Showing {filteredData.length === 0 ? 0 : (Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize + 1} to {Math.min(Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize, filteredData.length)} of {filteredData.length} transactions
                </span>
                <div className="st-pagination-controls">
                  <div className="st-page-numbers">
                    <button
                      className={`st-page-btn ${currentPage <= 1 ? 'disabled' : ''}`}
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >&lt;</button>
                    {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / pageSize)) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`st-page-btn ${Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >{page}</button>
                    ))}
                    <button
                      className={`st-page-btn ${currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize)) ? 'disabled' : ''}`}
                      disabled={currentPage >= Math.max(1, Math.ceil(filteredData.length / pageSize))}
                      onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(filteredData.length / pageSize)), p + 1))}
                    >&gt;</button>
                  </div>

                  <select
                    className="st-page-size-select"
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
            <div className="st-charts-grid">
              {/* Chart 1: Stacked Bar Chart matching Image 2 */}
              <div className="st-chart-card">
                <div className="st-chart-header">
                  <div className="st-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Suspicious Transactions Trend</span>
                </div>
                <div style={{ width: '100%', height: 185 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trendData} margin={{ top: 22, right: 15, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 11, fill: '#1e40af', fontWeight: 600 }}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 25]}
                        ticks={[0, 5, 10, 15, 20, 25]}
                        tick={{ fontSize: 10, fill: '#1e40af', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        label={{
                          value: 'No. of Transactions',
                          angle: -90,
                          position: 'insideLeft',
                          offset: 0,
                          style: { fontSize: 11, fill: '#1e40af', fontWeight: 700, textAnchor: 'middle' }
                        }}
                      />
                      <Tooltip
                        contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }}
                        formatter={(value: any, name: any) => [
                          value,
                          name === 'high' ? 'High Risk' : name === 'medium' ? 'Medium Risk' : 'Low Risk'
                        ]}
                      />
                      <Bar dataKey="high" stackId="a" fill="#f87171" radius={[0, 0, 0, 0]} barSize={34}>
                        <LabelList dataKey="high" position="center" fill="#ffffff" fontSize={10} fontWeight={600} />
                      </Bar>
                      <Bar dataKey="medium" stackId="a" fill="#fbbf24" radius={[0, 0, 0, 0]} barSize={34} />
                      <Bar dataKey="low" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={34}>
                        <LabelList dataKey="total" position="top" fill="#1e40af" fontSize={11} fontWeight={700} offset={4} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="st-chart-legend">
                  <div className="st-legend-item">
                    <span className="st-legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                    <span>High Risk</span>
                  </div>
                  <div className="st-legend-item">
                    <span className="st-legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                    <span>Medium Risk</span>
                  </div>
                  <div className="st-legend-item">
                    <span className="st-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>Low Risk</span>
                  </div>
                </div>
              </div>

              {/* Chart 2: Donut Chart matching Image 2 */}
              <div className="st-chart-card">
                <div className="st-chart-header">
                  <div className="st-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Alert Type Distribution</span>
                </div>
                <div className="st-donut-container">
                  <div style={{ width: 155, height: 155, position: 'relative' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={distributionData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={0}
                          outerRadius={72}
                          paddingAngle={1}
                        >
                          {distributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="st-donut-legend">
                    {distributionData.map((item, idx) => (
                      <div className="st-donut-legend-row" key={idx}>
                        <div className="st-donut-legend-label">
                          <span className="st-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span style={{ color: '#1e40af', fontSize: '11.5px', fontWeight: 500 }}>{item.name}</span>
                        </div>
                        <span className="st-donut-legend-val" style={{ color: '#1e40af', fontSize: '11.5px', fontWeight: 700 }}>
                          {item.percent} ({item.value})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Transaction Details Card */}
          {showRightPanel && selectedTxn && (
            <div className="st-details-card">
              {/* Header */}
              <div className="st-details-header">
                <h2>Transaction Details</h2>
                <button
                  className="st-close-btn"
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner */}
              <div className="st-details-banner">
                <div className="st-banner-avatar">
                  {selectedTxn.initials}
                </div>
                <div className="st-banner-meta">
                  <div className="st-banner-top">
                    <div>
                      <div className="st-banner-id">{selectedTxn.txnId}</div>
                      <div className="st-banner-type">{selectedTxn.alertType}</div>
                      <div className="st-banner-date">{selectedTxn.dateTime}</div>
                    </div>
                    <div className="st-banner-badges">
                      <span className={`st-badge ${selectedTxn.riskLevel === 'High' ? 'risk-high' :
                        selectedTxn.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low'
                        }`}>
                        {selectedTxn.riskLevel} Risk
                      </span>
                      <span className={`st-badge ${selectedTxn.status === 'Pending Info' ? 'status-pending-info' :
                        selectedTxn.status === 'Resolved' ? 'status-resolved' :
                          selectedTxn.status === 'Closed (No Issue)' ? 'status-closed' : 'status-investigation'
                        }`}>
                        {selectedTxn.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="st-details-tabs">
                {['Details', 'Alerts', 'Investigation', 'Related', 'History'].map(tab => (
                  <button
                    key={tab}
                    className={`st-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  {/* Block 1: Transaction Information */}
                  <div className="st-section-block">
                    <div className="st-section-title">
                      <FileText size={13} />
                      <span>Transaction Information</span>
                    </div>
                    <div className="st-info-table">
                      <div className="st-info-row">
                        <span className="st-info-label">Transaction ID</span>
                        <span className="st-info-val">{selectedTxn.txnId}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Transaction Type</span>
                        <span className="st-info-val">Share Transfer</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Entity</span>
                        <span className="st-info-val">{selectedTxn.entity}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Investor / Shareholder</span>
                        <span className="st-info-val">{selectedTxn.investor}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">From</span>
                        <span className="st-info-val">{selectedTxn.fromParty}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">To</span>
                        <span className="st-info-val" style={{ color: '#2563eb' }}>{selectedTxn.toParty}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">No. of Shares</span>
                        <span className="st-info-val">{selectedTxn.shares}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Amount (₹)</span>
                        <span className="st-info-val">{selectedTxn.amount}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Price per Share (₹)</span>
                        <span className="st-info-val">{selectedTxn.pricePerShare}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Transaction Date</span>
                        <span className="st-info-val">{selectedTxn.dateTime}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Status</span>
                        <span className="st-info-val">
                          <span className={`st-badge ${selectedTxn.status === 'Pending Info' ? 'status-pending-info' :
                            selectedTxn.status === 'Resolved' ? 'status-resolved' :
                              selectedTxn.status === 'Closed (No Issue)' ? 'status-closed' : 'status-investigation'
                            }`}>{selectedTxn.status}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 2: Alert Information */}
                  <div className="st-section-block">
                    <div className="st-section-title">
                      <AlertTriangle size={13} color="#2563eb" />
                      <span>Alert Information</span>
                    </div>
                    <div className="st-info-table">
                      <div className="st-info-row">
                        <span className="st-info-label">Alert Type</span>
                        <span className="st-info-val">{selectedTxn.alertType}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Risk Level</span>
                        <span className="st-info-val">
                          <span className={`st-badge ${selectedTxn.riskLevel === 'High' ? 'risk-high' :
                            selectedTxn.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low'
                            }`}>{selectedTxn.riskLevel}</span>
                        </span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Detection Source</span>
                        <span className="st-info-val">{selectedTxn.detectionSource}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Detection Rule</span>
                        <span className="st-info-val">{selectedTxn.detectionRule}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Detected On</span>
                        <span className="st-info-val">{selectedTxn.detectedOn}</span>
                      </div>
                      <div className="st-info-row">
                        <span className="st-info-label">Confidence Score</span>
                        <span className="st-info-val">{selectedTxn.confidenceScore}</span>
                      </div>
                    </div>
                  </div>

                  {/* Block 3: Additional Notes */}
                  <div className="st-section-block">
                    <div className="st-section-title">
                      <FileText size={13} color="#2563eb" />
                      <span>Additional Notes</span>
                    </div>
                    <div className="st-notes-box">
                      {selectedTxn.notes}
                    </div>
                  </div>
                </>
              )}

              {activeDetailsTab !== 'Details' && (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '11px' }}>
                  <p>No extra records available for {activeDetailsTab}</p>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="st-details-actions">
                <button
                  className="st-btn-investigate"
                  onClick={() => navigate('/restricted-users')}
                >
                  <Search size={12} />
                  <span>Investigate</span>
                </button>
                <button className="st-btn-request">
                  <Mail size={12} />
                  <span>Request Information</span>
                </button>
                <button className="st-btn-more">
                  <MoreVertical size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Flag Transaction Modal */}
      {showFlagModal && (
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
          onClick={() => setShowFlagModal(false)}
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
                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                    <line x1="4" y1="22" x2="4" y2="15" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Flag Suspicious Transaction</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Report unusual trading activity for compliance review</p>
                </div>
              </div>
              <button
                onClick={() => setShowFlagModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFlagForm.entity || !newFlagForm.investor.trim() || !newFlagForm.alertType.trim() || !newFlagForm.notes.trim()) return;
                const created: any = {
                  id: Date.now(),
                  txnId: `TXN-FLAG-${String(suspiciousList.length + 1).padStart(4, '0')}`,
                  dateTime: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                  entity: newFlagForm.entity,
                  investor: newFlagForm.investor.trim(),
                  alertType: newFlagForm.alertType.trim(),
                  riskLevel: newFlagForm.riskLevel,
                  status: 'Under Investigation',
                  shares: '0',
                  amount: '₹0',
                  pricePerShare: '₹0',
                  txnType: 'Share Transfer',
                  flagReason: newFlagForm.notes.trim(),
                  ruleTriggered: 'Manual Compliance Flag',
                  notes: newFlagForm.notes.trim()
                };
                setSuspiciousList(prev => [created, ...prev]);
                setNewFlagForm({ entity: '', investor: '', alertType: 'Unusual Trading Pattern', riskLevel: 'High', notes: '' });
                setShowFlagModal(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Entity *</label>
                <select
                  required
                  value={newFlagForm.entity}
                  onChange={(e) => setNewFlagForm({ ...newFlagForm, entity: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="">Select Subsidiary</option>
                  {entityOptions.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Investor / Shareholder *</label>
                <input
                  type="text"
                  required
                  value={newFlagForm.investor}
                  onChange={(e) => setNewFlagForm({ ...newFlagForm, investor: e.target.value })}
                  placeholder="Enter investor name..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Alert Type *</label>
                <input
                  type="text"
                  required
                  value={newFlagForm.alertType}
                  onChange={(e) => setNewFlagForm({ ...newFlagForm, alertType: e.target.value })}
                  placeholder="e.g. Unusual Trading Pattern"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Risk Level *</label>
                <select
                  required
                  value={newFlagForm.riskLevel}
                  onChange={(e) => setNewFlagForm({ ...newFlagForm, riskLevel: e.target.value as 'High' | 'Medium' | 'Low' })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Notes *</label>
                <textarea
                  rows={3}
                  required
                  value={newFlagForm.notes}
                  onChange={(e) => setNewFlagForm({ ...newFlagForm, notes: e.target.value })}
                  placeholder="Enter suspicious activity notes..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowFlagModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Flag Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuspiciousTransactions;
