import React, { useState, useEffect } from 'react';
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
import { adminComplianceApi } from '../adminApi';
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

const mockSuspiciousTxns: SuspiciousTransactionItem[] = [
  {
    id: 1,
    txnId: 'TXN-2042',
    dateTime: '24 Sep 2026, 15:40',
    entity: 'Atirath Holdings',
    investor: 'Rajesh Verma',
    initials: 'RV',
    fromParty: 'Rajesh Verma',
    toParty: 'Priya Nair',
    shares: '25,000',
    pricePerShare: '120.00',
    amount: '30,00,000',
    alertType: 'Unusual Trading Pattern',
    riskLevel: 'High',
    status: 'Under Investigation',
    detectionSource: 'Surveillance Engine',
    detectionRule: 'RUL-VOL-SPIKE-400',
    detectedOn: '24 Sep 2026, 15:42',
    confidenceScore: '94%',
    notes: 'Volume spike 400% above 30-day moving average within 15 minutes of market close.'
  },
  {
    id: 2,
    txnId: 'TXN-2041',
    dateTime: '23 Sep 2026, 11:20',
    entity: 'Atirath Technologies',
    investor: 'Amit Shah',
    initials: 'AS',
    fromParty: 'Amit Shah',
    toParty: 'Deepak Joshi',
    shares: '50,000',
    pricePerShare: '150.00',
    amount: '75,00,000',
    alertType: 'Price Manipulation',
    riskLevel: 'High',
    status: 'Under Investigation',
    detectionSource: 'Order Book Monitor',
    detectionRule: 'RUL-BID-OFFER-DEVIATION',
    detectedOn: '23 Sep 2026, 11:22',
    confidenceScore: '89%',
    notes: 'Price executed 18% above previous traded price with low market depth.'
  },
  {
    id: 3,
    txnId: 'TXN-2040',
    dateTime: '22 Sep 2026, 16:15',
    entity: 'Farm Vantara',
    investor: 'Anand Rao',
    initials: 'AR',
    fromParty: 'Anand Rao',
    toParty: 'Vikram Patel',
    shares: '12,000',
    pricePerShare: '85.00',
    amount: '10,20,000',
    alertType: 'Layering',
    riskLevel: 'Medium',
    status: 'Pending Info',
    detectionSource: 'Order Feed Analyzer',
    detectionRule: 'RUL-ORDER-CANCEL-RATIO',
    detectedOn: '22 Sep 2026, 16:18',
    confidenceScore: '76%',
    notes: 'High cancel-to-trade ratio observed prior to execution.'
  },
  {
    id: 4,
    txnId: 'TXN-2039',
    dateTime: '21 Sep 2026, 09:30',
    entity: 'Atirath Traders',
    investor: 'Sunita Sharma',
    initials: 'SS',
    fromParty: 'Sunita Sharma',
    toParty: 'HDFC Bank',
    shares: '80,000',
    pricePerShare: '95.00',
    amount: '76,00,000',
    alertType: 'Insider Trading',
    riskLevel: 'High',
    status: 'Under Investigation',
    detectionSource: 'Pre-Clearance Validator',
    detectionRule: 'RUL-BLACKOUT-WINDOW',
    detectedOn: '21 Sep 2026, 09:32',
    confidenceScore: '92%',
    notes: 'Trade registered during earnings blackout window.'
  },
  {
    id: 5,
    txnId: 'TXN-2038',
    dateTime: '20 Sep 2026, 14:05',
    entity: 'Tri Energy Battery',
    investor: 'Suresh Mehta',
    initials: 'SM',
    fromParty: 'Suresh Mehta',
    toParty: 'Company',
    shares: '15,000',
    pricePerShare: '110.00',
    amount: '16,50,000',
    alertType: 'Wash Trading',
    riskLevel: 'Medium',
    status: 'Resolved',
    detectionSource: 'Account Linkage Service',
    detectionRule: 'RUL-BENEFICIAL-OWNER-MATCH',
    detectedOn: '20 Sep 2026, 14:08',
    confidenceScore: '81%',
    notes: 'Verified corporate treasury buyback transaction; no beneficial ownership conflict found.'
  },
  {
    id: 6,
    txnId: 'TXN-2037',
    dateTime: '19 Sep 2026, 13:45',
    entity: 'CS INTERIO',
    investor: 'Karan Johar',
    initials: 'KJ',
    fromParty: 'Karan Johar',
    toParty: 'Manish Roy',
    shares: '8,000',
    pricePerShare: '65.00',
    amount: '5,20,000',
    alertType: 'Other',
    riskLevel: 'Low',
    status: 'Closed (No Issue)',
    detectionSource: 'Threshold Watchdog',
    detectionRule: 'RUL-DAILY-LIMIT-CHECK',
    detectedOn: '19 Sep 2026, 13:48',
    confidenceScore: '65%',
    notes: 'Authorized retail transfer within limits following document review.'
  },
  {
    id: 7,
    txnId: 'TXN-2036',
    dateTime: '18 Sep 2026, 10:10',
    entity: 'Royal One Heating',
    investor: 'ESOP Trust',
    initials: 'ET',
    fromParty: 'ESOP Trust',
    toParty: 'Rahul Dravid',
    shares: '35,000',
    pricePerShare: '50.00',
    amount: '17,50,000',
    alertType: 'Unusual Trading Pattern',
    riskLevel: 'Medium',
    status: 'Resolved',
    detectionSource: 'Compliance Audit',
    detectionRule: 'RUL-OFFMARKET-TRANSFER',
    detectedOn: '18 Sep 2026, 10:12',
    confidenceScore: '78%',
    notes: 'Employee stock option exercise verified with board resolution.'
  },
  {
    id: 8,
    txnId: 'TXN-2035',
    dateTime: '17 Sep 2026, 17:50',
    entity: 'NEU1 Smart Stay',
    investor: 'Rohit Sen',
    initials: 'RS',
    fromParty: 'Rohit Sen',
    toParty: 'Priya Mehta',
    shares: '20,000',
    pricePerShare: '140.00',
    amount: '28,00,000',
    alertType: 'Price Manipulation',
    riskLevel: 'Low',
    status: 'Closed (No Issue)',
    detectionSource: 'Volatility Monitor',
    detectionRule: 'RUL-VOLATILITY-CHECK',
    detectedOn: '17 Sep 2026, 17:52',
    confidenceScore: '60%',
    notes: 'Price adjustment verified against market fair valuation report.'
  }
];

// Stacked Bar Chart: Suspicious Transactions Trend
const trendData = [
  { month: 'Apr', high: 4, medium: 5, low: 3, total: 12 },
  { month: 'May', high: 6, medium: 8, low: 4, total: 18 },
  { month: 'Jun', high: 8, medium: 10, low: 4, total: 22 },
  { month: 'Jul', high: 7, medium: 9, low: 4, total: 20 },
  { month: 'Aug', high: 5, medium: 7, low: 4, total: 16 },
  { month: 'Sep', high: 4, medium: 6, low: 4, total: 14 }
];

// Donut Chart: Alert Type Distribution
const distributionData = [
  { name: 'Unusual Trading Pattern', value: 10, percent: '31.3%', color: '#3b82f6' },
  { name: 'Price Manipulation', value: 7, percent: '21.9%', color: '#10b981' },
  { name: 'Layering', value: 5, percent: '15.6%', color: '#f59e0b' },
  { name: 'Insider Trading', value: 4, percent: '12.5%', color: '#f97316' },
  { name: 'Wash Trading', value: 3, percent: '9.4%', color: '#a855f7' },
  { name: 'Other', value: 3, percent: '9.4%', color: '#c084fc' }
];

const SuspiciousTransactions: React.FC = () => {
  const navigate = useNavigate();

  // Control states
  const [selectedEntity] = useState('Atirath Holdings');
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [alertTypeFilter, setAlertTypeFilter] = useState('All Alert Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedTxnId, setSelectedTxnId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [suspiciousList, setSuspiciousList] = useState<SuspiciousTransactionItem[]>(mockSuspiciousTxns);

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
          setSuspiciousList(mockSuspiciousTxns);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load suspicious transactions:', err);
        if (isMounted) setSuspiciousList(mockSuspiciousTxns);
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
            <div className="st-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="st-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="st-flag-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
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
                <span>↑ +45%</span>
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
                <span>↑ +27%</span>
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
                <span>↑ +33%</span>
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
                <span>↓ -14%</span>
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
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Sunrise Ventures">Sunrise Ventures</option>
              <option value="Others">Others</option>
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

            <div className="st-filter-date-wrapper">
              <button
                className={`st-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Date Range"
              >
                <Calendar size={13} color="#64748b" />
                <span>Date Range</span>
              </button>

              {showDatePicker && (
                <div className="st-date-popup">
                  <div className="st-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                  <div className="st-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                  <div className="st-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                  <div className="st-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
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
                      <th>#</th>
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
                          <td>{row.id}</td>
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
                <span className="st-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {suspiciousList.length} transactions</span>
                <div className="st-pagination-controls">
                  <div className="st-page-numbers">
                    <button className="st-page-btn">&lt;</button>
                    <button className="st-page-btn active">1</button>
                    <button className="st-page-btn">2</button>
                    <button className="st-page-btn">3</button>
                    <button className="st-page-btn">&gt;</button>
                  </div>

                  <select className="st-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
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
                          innerRadius={46}
                          outerRadius={72}
                          paddingAngle={2}
                        >
                          {distributionData.map((entry, index) => (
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
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1e40af' }}>32</div>
                      <div style={{ fontSize: 9.5, color: '#1e40af', whiteSpace: 'nowrap', fontWeight: 600 }}>Flagged Transactions</div>
                    </div>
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
    </div>
  );
};

export default SuspiciousTransactions;
