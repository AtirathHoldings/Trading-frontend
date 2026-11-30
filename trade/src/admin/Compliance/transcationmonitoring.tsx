import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight, AlertTriangle, Clock, CheckCircle, Search, Filter,
  Calendar, Plus, MoreVertical, X, Shield, FileText, ChevronDown, Check,
  RotateCcw, Eye, BarChart2
} from 'lucide-react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList, CartesianGrid
} from 'recharts';
import Header from '../../components/Header';
import { adminComplianceApi } from '../adminApi';
import '../../adminstyle/Compliancestyle/transcationmonitoring.css';

interface TransactionItem {
  id: number;
  txnId: string;
  dateTime: string;
  entity: string;
  type: string;
  investor: string;
  fromParty: string;
  toParty: string;
  shares: string;
  pricePerShare: string;
  amount: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  status: 'Flagged' | 'Under Review' | 'Cleared';
  pepCheck: 'Clear' | 'Match Found';
  sanctionsCheck: 'Clear' | 'Match Found';
  adverseMedia: 'Clear' | 'Match Found';
  shareholdingLimit: 'Normal' | 'Exceeds Limit';
  unusualPattern: 'Normal' | 'Detected';
  riskNotes: string[];
}

const mockTransactions: TransactionItem[] = [
  {
    id: 1,
    txnId: 'TXN-1042',
    dateTime: '24 Sep 2026, 14:32',
    entity: 'Atirath Holdings',
    type: 'Share Transfer',
    investor: 'Rajesh Verma',
    fromParty: 'Rajesh Verma',
    toParty: 'Priya Nair',
    shares: '25,000',
    pricePerShare: '120.00',
    amount: '30,00,000',
    riskLevel: 'High',
    status: 'Flagged',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Exceeds Limit',
    unusualPattern: 'Detected',
    riskNotes: ['Rapid accumulation within 48 hours', 'Transfer volume exceeds 5% of voting rights']
  },
  {
    id: 2,
    txnId: 'TXN-1041',
    dateTime: '23 Sep 2026, 11:15',
    entity: 'Atirath Technologies',
    type: 'Share Issuance',
    investor: 'Suresh Mehta',
    fromParty: 'Treasury',
    toParty: 'Suresh Mehta',
    shares: '50,000',
    pricePerShare: '150.00',
    amount: '75,00,000',
    riskLevel: 'Low',
    status: 'Cleared',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['Board approved ESOP issuance']
  },
  {
    id: 3,
    txnId: 'TXN-1040',
    dateTime: '22 Sep 2026, 16:45',
    entity: 'Farm Vantara',
    type: 'Share Transfer',
    investor: 'Anand Rao',
    fromParty: 'Anand Rao',
    toParty: 'Vikram Patel',
    shares: '10,000',
    pricePerShare: '85.00',
    amount: '8,50,000',
    riskLevel: 'Medium',
    status: 'Under Review',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Match Found',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['Adverse news mention on transferee entity under verification']
  },
  {
    id: 4,
    txnId: 'TXN-1039',
    dateTime: '21 Sep 2026, 10:20',
    entity: 'Atirath Traders',
    type: 'Pledge / Encumbrance',
    investor: 'Sunita Sharma',
    fromParty: 'Sunita Sharma',
    toParty: 'HDFC Bank',
    shares: '1,00,000',
    pricePerShare: '95.00',
    amount: '95,00,000',
    riskLevel: 'High',
    status: 'Flagged',
    pepCheck: 'Match Found',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Detected',
    riskNotes: ['PEP match on promoter associate account', 'Pledge ratio exceeds 40% promoter stake']
  },
  {
    id: 5,
    txnId: 'TXN-1038',
    dateTime: '20 Sep 2026, 15:10',
    entity: 'Tri Energy Battery',
    type: 'Share Buyback',
    investor: 'Deepak Joshi',
    fromParty: 'Deepak Joshi',
    toParty: 'Company',
    shares: '15,000',
    pricePerShare: '110.00',
    amount: '16,50,000',
    riskLevel: 'Low',
    status: 'Cleared',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['Tender offer compliant']
  },
  {
    id: 6,
    txnId: 'TXN-1037',
    dateTime: '19 Sep 2026, 12:00',
    entity: 'CS INTERIO',
    type: 'Share Transfer',
    investor: 'Amit Shah',
    fromParty: 'Amit Shah',
    toParty: 'Karan Johar',
    shares: '8,000',
    pricePerShare: '65.00',
    amount: '5,20,000',
    riskLevel: 'Low',
    status: 'Cleared',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['Standard retail transfer cleared']
  },
  {
    id: 7,
    txnId: 'TXN-1036',
    dateTime: '18 Sep 2026, 09:40',
    entity: 'Royal One Heating',
    type: 'Corporate Action',
    investor: 'ESOP Trust',
    fromParty: 'ESOP Trust',
    toParty: 'Employees',
    shares: '40,000',
    pricePerShare: '50.00',
    amount: '20,00,000',
    riskLevel: 'Medium',
    status: 'Under Review',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['Vesting schedule documentation pending HR clearance']
  },
  {
    id: 8,
    txnId: 'TXN-1035',
    dateTime: '17 Sep 2026, 17:25',
    entity: 'NEU1 Smart Stay',
    type: 'Share Transfer',
    investor: 'Manish Roy',
    fromParty: 'Manish Roy',
    toParty: 'Rahul Dravid',
    shares: '30,000',
    pricePerShare: '140.00',
    amount: '42,00,000',
    riskLevel: 'Low',
    status: 'Cleared',
    pepCheck: 'Clear',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Clear',
    shareholdingLimit: 'Normal',
    unusualPattern: 'Normal',
    riskNotes: ['KYC verified, transfer stamp duty verified']
  }
];

// Bar Chart Data: Monthly Transaction Volume Trend
const volumeTrendData = [
  { month: 'Apr', total: 120, flagged: 12 },
  { month: 'May', total: 150, flagged: 18 },
  { month: 'Jun', total: 180, flagged: 25 },
  { month: 'Jul', total: 165, flagged: 22 },
  { month: 'Aug', total: 140, flagged: 16 },
  { month: 'Sep', total: 170, flagged: 20 },
];

// Donut Chart Data: Transaction Types Breakdown
const transactionTypeData = [
  { name: 'Share Transfer', value: 499, percent: '40.0%', color: '#3b82f6' },
  { name: 'Share Issuance', value: 250, percent: '20.0%', color: '#10b981' },
  { name: 'Share Buyback', value: 187, percent: '15.0%', color: '#f59e0b' },
  { name: 'Pledge / Encumbrance', value: 125, percent: '10.0%', color: '#f97316' },
  { name: 'Corporate Action', value: 100, percent: '8.0%', color: '#34d399' },
  { name: 'Others', value: 87, percent: '7.0%', color: '#a855f7' }
];

const TransactionMonitoring: React.FC = () => {
  const navigate = useNavigate();

  // Control states
  const [selectedEntity] = useState('Atirath Holdings');
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeTab, setActiveTab] = useState('All Transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entities');
  const [typeFilter, setTypeFilter] = useState('All Transaction Types');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [selectedTxnId, setSelectedTxnId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [transactionList, setTransactionList] = useState<TransactionItem[]>(mockTransactions);

  useEffect(() => {
    let isMounted = true;
    adminComplianceApi.getTransactionMonitoring(activeTab, searchQuery, typeFilter, riskFilter, statusFilter)
      .then((data: any) => {
        if (isMounted && data?.transactions && data.transactions.length > 0) {
          const mapped = data.transactions.map((tx: any, idx: number) => ({
            id: tx.id || tx.number || idx + 1,
            txnId: tx.transactionId || tx.txnId || `TXN-${1042 + idx}`,
            dateTime: tx.dateTime || '24 Sep 2026, 14:32',
            investor: tx.investorOrShareholder || tx.investor || 'Rajesh Verma',
            entity: tx.entity || 'Atirath Holdings',
            type: tx.type || 'Share Transfer',
            fromParty: tx.fromParty || tx.investor || 'Rajesh Verma',
            toParty: tx.toParty || 'Priya Nair',
            shares: tx.shares || '25,000',
            pricePerShare: tx.pricePerShare || '120.00',
            amount: typeof tx.amount === 'number' ? tx.amount.toLocaleString('en-IN') : (tx.amount || '30,00,000'),
            riskLevel: tx.riskLevel || 'Low',
            status: tx.status || 'Cleared',
            pepCheck: tx.pepCheck || 'Clear',
            sanctionsCheck: tx.sanctionsCheck || 'Clear',
            adverseMedia: tx.adverseMedia || 'Clear',
            shareholdingLimit: tx.shareholdingLimit || 'Normal',
            unusualPattern: tx.unusualPattern || 'Normal',
            riskNotes: tx.riskNotes || ['Standard audit review flag']
          }));
          setTransactionList(mapped);
        } else if (isMounted) {
          setTransactionList(mockTransactions);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load transaction monitoring:', err);
        if (isMounted) setTransactionList(mockTransactions);
      });
    return () => { isMounted = false; };
  }, [activeTab, searchQuery, typeFilter, riskFilter, statusFilter]);

  // Filter logic
  const filteredData = transactionList.filter(item => {
    if (activeTab === 'Flagged' && item.status !== 'Flagged') return false;
    if (activeTab === 'Under Review' && item.status !== 'Under Review') return false;
    if (activeTab === 'Cleared' && item.status !== 'Cleared') return false;
    if (activeTab === 'High Risk' && item.riskLevel !== 'High') return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = (item.txnId || '').toLowerCase().includes(q);
      const matchInvestor = (item.investor || '').toLowerCase().includes(q);
      const matchEntity = (item.entity || '').toLowerCase().includes(q);
      const matchType = (item.type || '').toLowerCase().includes(q);
      if (!matchId && !matchInvestor && !matchEntity && !matchType) return false;
    }

    if (entityFilter !== 'All Entities' && item.entity !== entityFilter) return false;
    if (typeFilter !== 'All Transaction Types' && item.type !== typeFilter) return false;
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    return true;
  });

  const selectedTxn = transactionList.find(t => t.id === selectedTxnId) || transactionList[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entities');
    setTypeFilter('All Transaction Types');
    setRiskFilter('All Risk Levels');
    setStatusFilter('All Status');
    setActiveTab('All Transactions');
    setShowDatePicker(false);
  };

  return (
    <div className="tm-container">
      {/* Top Header */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="tm-content">
        {/* Page Header Row */}
        <div className="tm-header-row">
          <div className="tm-title-area">
            <h1>Transaction Monitoring</h1>
            <p>Monitor and analyze share transactions for unusual or suspicious activity.</p>
          </div>

          <div className="tm-header-controls">
            <div className="tm-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <div className="tm-date-btn">
              <Calendar size={13} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </div>

            <button className="tm-screen-btn">
              <Plus size={15} color="#ffffff" strokeWidth={2.5} />
              <span>Run Screening</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="tm-kpi-grid">
          {/* Card 1: Total Transactions */}
          <div className="tm-kpi-card">
            <div className="tm-kpi-icon-wrap purple">
              <ArrowLeftRight size={18} strokeWidth={2.2} />
            </div>
            <div className="tm-kpi-details">
              <span className="tm-kpi-label">Total Transactions</span>
              <div className="tm-kpi-value">{transactionList.length}</div>
              <div className="tm-kpi-trend positive-green">
                <span>↑ +18%</span>
                <span className="tm-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Flagged Transactions */}
          <div className="tm-kpi-card">
            <div className="tm-kpi-icon-wrap red">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </div>
            <div className="tm-kpi-details">
              <span className="tm-kpi-label">Flagged Transactions</span>
              <div className="tm-kpi-value">{transactionList.filter(t => t.status === 'Flagged').length}</div>
              <div className="tm-kpi-trend negative-red">
                <span>↓ +45%</span>
                <span className="tm-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Under Review */}
          <div className="tm-kpi-card">
            <div className="tm-kpi-icon-wrap amber">
              <Clock size={18} strokeWidth={2.2} />
            </div>
            <div className="tm-kpi-details">
              <span className="tm-kpi-label">Under Review</span>
              <div className="tm-kpi-value">{transactionList.filter(t => t.status === 'Under Review' || t.riskLevel === 'High').length}</div>
              <div className="tm-kpi-trend negative-red">
                <span>↑ +28%</span>
                <span className="tm-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Cleared Transactions */}
          <div className="tm-kpi-card">
            <div className="tm-kpi-icon-wrap green">
              <CheckCircle size={18} strokeWidth={2.2} />
            </div>
            <div className="tm-kpi-details">
              <span className="tm-kpi-label">Cleared Transactions</span>
              <div className="tm-kpi-value">{transactionList.filter(t => t.status === 'Cleared').length}</div>
              <div className="tm-kpi-trend positive-green">
                <span>↑ +16%</span>
                <span className="tm-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="tm-tabs-box">
          <div className="tm-category-tabs">
            <button 
              className={`tm-tab-btn ${activeTab === 'All Transactions' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Transactions')}
            >
              <FileText size={13} />
              <span>All Transactions ({transactionList.length})</span>
            </button>

            <button 
              className={`tm-tab-btn ${activeTab === 'Flagged' ? 'active' : ''}`}
              onClick={() => setActiveTab('Flagged')}
            >
              <AlertTriangle size={13} color="#dc2626" />
              <span>Flagged ({transactionList.filter(t => t.status === 'Flagged').length})</span>
            </button>

            <button 
              className={`tm-tab-btn ${activeTab === 'Under Review' ? 'active' : ''}`}
              onClick={() => setActiveTab('Under Review')}
            >
              <Clock size={13} color="#d97706" />
              <span>Under Review ({transactionList.filter(t => t.status === 'Under Review').length})</span>
            </button>

            <button 
              className={`tm-tab-btn ${activeTab === 'Cleared' ? 'active' : ''}`}
              onClick={() => setActiveTab('Cleared')}
            >
              <CheckCircle size={13} color="#16a34a" />
              <span>Cleared ({transactionList.filter(t => t.status === 'Cleared').length})</span>
            </button>

            <button 
              className={`tm-tab-btn ${activeTab === 'High Risk' ? 'active' : ''}`}
              onClick={() => setActiveTab('High Risk')}
            >
              <Shield size={13} color="#7c3aed" />
              <span>High Risk ({transactionList.filter(t => t.riskLevel === 'High').length})</span>
            </button>

            <button 
              className={`tm-tab-btn ${activeTab === 'Search & Screening' ? 'active' : ''}`}
              onClick={() => setActiveTab('Search & Screening')}
            >
              <Search size={13} />
              <span>Search & Screening</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar (Separate Box) */}
        <div className="tm-filters-box">
          <div className="tm-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by investor, company, transaction ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="tm-filter-controls-group">
            <select 
              className="tm-filter-select"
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
              className="tm-filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All Transaction Types">All Transaction Types</option>
              <option value="Share Transfer">Share Transfer</option>
              <option value="Share Issuance">Share Issuance</option>
              <option value="Pledge Creation">Pledge Creation</option>
              <option value="Share Buyback">Share Buyback</option>
              <option value="Corporate Action">Corporate Action</option>
            </select>

            <select 
              className="tm-filter-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All Risk Levels">All Risk Levels</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select 
              className="tm-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Flagged">Flagged</option>
              <option value="Under Review">Under Review</option>
              <option value="Cleared">Cleared</option>
            </select>

            <div className="tm-filter-date-wrapper">
              <button 
                className={`tm-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Date Range"
              >
                <Calendar size={13} color="#64748b" />
                <span>Date Range</span>
              </button>

              {showDatePicker && (
                <div className="tm-date-popup">
                  <div className="tm-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                  <div className="tm-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                  <div className="tm-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                  <div className="tm-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Split: Left Column (Table + 2 Charts) & Right Column (Details) */}
        <div className="tm-main-split">
          <div className="tm-left-column">
            {/* Box 3: Table Box */}
            <div className="tm-table-box">
              <div className="tm-table-scroll">
                <table className="tm-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Transaction ID</th>
                      <th>Date & Time</th>
                      <th>Entity</th>
                      <th>Type</th>
                      <th>Investor / Shareholder</th>
                      <th>Amount (₹)</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No monitored transactions found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                      const isSelected = row.id === selectedTxnId;

                      let riskClass = 'risk-low';
                      if (row.riskLevel === 'High') riskClass = 'risk-high';
                      else if (row.riskLevel === 'Medium') riskClass = 'risk-medium';

                      let statusClass = 'status-cleared';
                      if (row.status === 'Flagged') statusClass = 'status-flagged';
                      else if (row.status === 'Under Review') statusClass = 'status-review';

                      return (
                        <tr 
                          key={row.id}
                          className={`tm-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedTxnId(row.id);
                            setShowRightPanel(true);
                          }}
                        >
                          <td>{row.id}</td>
                          <td 
                            className="tm-id-cell clickable"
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
                          <td>{row.type}</td>
                          <td className="tm-name-cell">{row.investor}</td>
                          <td style={{ fontWeight: 600 }}>{row.amount}</td>
                          <td>
                            <span className={`tm-badge ${riskClass}`}>{row.riskLevel}</span>
                          </td>
                          <td>
                            <span className={`tm-badge ${statusClass}`}>{row.status}</span>
                          </td>
                          <td>
                            <button 
                              className="tm-action-eye-btn" 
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
              <div className="tm-pagination-footer">
                <span className="tm-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {transactionList.length} transactions</span>
                <div className="tm-pagination-controls">
                  <div className="tm-page-numbers">
                    <button className="tm-page-btn">&lt;</button>
                    <button className="tm-page-btn active">1</button>
                    <button className="tm-page-btn">2</button>
                    <button className="tm-page-btn">3</button>
                    <button className="tm-page-btn">4</button>
                    <button className="tm-page-btn">5</button>
                    <span>...</span>
                    <button className="tm-page-btn">125</button>
                    <button className="tm-page-btn">&gt;</button>
                  </div>

                  <select className="tm-page-size-select" defaultValue="10 / page">
                    <option value="10 / page">10 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Two Charts Grid Placed Directly Below Table in Left Column */}
            <div className="tm-charts-grid">
              {/* Chart 1: Combo Bar & Line Chart matching Image 2 */}
              <div className="tm-chart-card">
                <div className="tm-chart-header">
                  <div className="tm-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Transaction Volume Trend</span>
                </div>
                <div style={{ width: '100%', height: 185 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={volumeTrendData} margin={{ top: 22, right: 15, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="month" 
                        tick={{ fontSize: 11, fill: '#1e40af', fontWeight: 600 }} 
                        axisLine={{ stroke: '#cbd5e1' }} 
                        tickLine={false} 
                      />
                      <YAxis 
                        domain={[0, 200]} 
                        ticks={[0, 50, 100, 150, 200]} 
                        tick={{ fontSize: 10, fill: '#1e40af', fontWeight: 600 }} 
                        axisLine={false} 
                        tickLine={false}
                        label={{ 
                          value: 'Transactions', 
                          angle: -90, 
                          position: 'insideLeft', 
                          offset: 0, 
                          style: { fontSize: 11, fill: '#1e40af', fontWeight: 700, textAnchor: 'middle' } 
                        }} 
                      />
                      <Tooltip 
                        contentStyle={{ fontSize: 11, borderRadius: 6, borderColor: '#e2e8f0' }}
                        formatter={(value: any, name: any) => [value, name === 'total' ? 'Total Transactions' : 'Flagged Transactions']}
                      />
                      <Bar dataKey="total" fill="#2563eb" radius={[3, 3, 0, 0]} barSize={34}>
                        <LabelList dataKey="total" position="top" fill="#1e40af" fontSize={11} fontWeight={700} offset={4} />
                      </Bar>
                      <Line 
                        type="linear" 
                        dataKey="flagged" 
                        stroke="#f59e0b" 
                        strokeWidth={2.5} 
                        dot={{ r: 4.5, fill: '#f59e0b', stroke: '#f59e0b' }} 
                        activeDot={{ r: 6 }}
                      >
                        <LabelList dataKey="flagged" position="top" fill="#f59e0b" fontSize={10.5} fontWeight={700} offset={6} />
                      </Line>
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className="tm-chart-legend">
                  <div className="tm-legend-item">
                    <span className="tm-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                    <span>Total Transactions</span>
                  </div>
                  <div className="tm-legend-item">
                    <span className="tm-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span>Flagged Transactions</span>
                  </div>
                </div>
              </div>

              {/* Chart 2: Donut Chart matching Image 2 */}
              <div className="tm-chart-card">
                <div className="tm-chart-header">
                  <div className="tm-chart-icon-box">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <span>Transaction Types</span>
                </div>
                <div className="tm-donut-container">
                  <div style={{ width: 155, height: 155, position: 'relative' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={transactionTypeData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={46}
                          outerRadius={72}
                          paddingAngle={2}
                        >
                          {transactionTypeData.map((entry, index) => (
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
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1e40af' }}>1,248</div>
                      <div style={{ fontSize: 9.5, color: '#1e40af', whiteSpace: 'nowrap', fontWeight: 600 }}>Total Transactions</div>
                    </div>
                  </div>

                  <div className="tm-donut-legend">
                    {transactionTypeData.map((item, idx) => (
                      <div className="tm-donut-legend-row" key={idx}>
                        <div className="tm-donut-legend-label">
                          <span className="tm-legend-dot" style={{ backgroundColor: item.color }}></span>
                          <span style={{ color: '#1e40af', fontSize: '11.5px', fontWeight: 500 }}>{item.name}</span>
                        </div>
                        <span className="tm-donut-legend-val" style={{ color: '#1e40af', fontSize: '11.5px', fontWeight: 700 }}>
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
            <div className="tm-details-card">
              {/* Header */}
              <div className="tm-details-header">
                <h2>Transaction Details</h2>
                <button 
                  className="tm-close-btn" 
                  onClick={() => setShowRightPanel(false)}
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner */}
              <div className="tm-details-banner">
                <div className="tm-banner-icon">
                  <ArrowLeftRight size={18} strokeWidth={2.2} />
                </div>
                <div className="tm-banner-meta">
                  <div className="tm-banner-top">
                    <div>
                      <div className="tm-banner-id">{selectedTxn.txnId}</div>
                      <div className="tm-banner-type">{selectedTxn.type}</div>
                      <div className="tm-banner-date">{selectedTxn.dateTime}</div>
                    </div>
                    <span className={`tm-badge ${
                      selectedTxn.status === 'Flagged' ? 'status-flagged' :
                      selectedTxn.status === 'Under Review' ? 'status-review' : 'status-cleared'
                    }`}>
                      {selectedTxn.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="tm-details-tabs">
                {['Details', 'Screening Results', 'Related Alerts', 'History'].map(tab => (
                  <button
                    key={tab}
                    className={`tm-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeDetailsTab === 'Details' && (
                <>
                  {/* Block 1: Transaction Information */}
                  <div className="tm-section-block">
                    <div className="tm-section-title">
                      <FileText size={13} />
                      <span>Transaction Information</span>
                    </div>
                    <div className="tm-info-table">
                      <div className="tm-info-row">
                        <span className="tm-info-label">Transaction ID</span>
                        <span className="tm-info-val">{selectedTxn.txnId}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Type</span>
                        <span className="tm-info-val">{selectedTxn.type}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Entity</span>
                        <span className="tm-info-val">{selectedTxn.entity}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Investor / Shareholder</span>
                        <span className="tm-info-val">{selectedTxn.investor}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">From</span>
                        <span className="tm-info-val">{selectedTxn.fromParty}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">To</span>
                        <span className="tm-info-val" style={{ color: '#2563eb' }}>{selectedTxn.toParty}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">No. of Shares</span>
                        <span className="tm-info-val">{selectedTxn.shares}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Amount (₹)</span>
                        <span className="tm-info-val">{selectedTxn.amount}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Price per Share (₹)</span>
                        <span className="tm-info-val">{selectedTxn.pricePerShare}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Transaction Date</span>
                        <span className="tm-info-val">{selectedTxn.dateTime}</span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Status</span>
                        <span className="tm-info-val">
                          <span className={`tm-badge ${
                            selectedTxn.status === 'Flagged' ? 'status-flagged' :
                            selectedTxn.status === 'Under Review' ? 'status-review' : 'status-cleared'
                          }`}>{selectedTxn.status}</span>
                        </span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Risk Level</span>
                        <span className="tm-info-val">
                          <span className={`tm-badge ${
                            selectedTxn.riskLevel === 'High' ? 'risk-high' :
                            selectedTxn.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low'
                          }`}>{selectedTxn.riskLevel}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 2: Screening Summary */}
                  <div className="tm-section-block">
                    <div className="tm-section-title">
                      <Shield size={13} />
                      <span>Screening Summary</span>
                    </div>
                    <div className="tm-info-table">
                      <div className="tm-info-row">
                        <span className="tm-info-label">PEP Check</span>
                        <span className={`tm-badge ${selectedTxn.pepCheck === 'Clear' ? 'risk-low' : 'risk-high'}`}>
                          {selectedTxn.pepCheck}
                        </span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Sanctions Check</span>
                        <span className={`tm-badge ${selectedTxn.sanctionsCheck === 'Clear' ? 'risk-low' : 'risk-high'}`}>
                          {selectedTxn.sanctionsCheck}
                        </span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Adverse Media</span>
                        <span className={`tm-badge ${selectedTxn.adverseMedia === 'Clear' ? 'risk-low' : 'risk-high'}`}>
                          {selectedTxn.adverseMedia}
                        </span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Shareholding Limit</span>
                        <span className={`tm-badge ${selectedTxn.shareholdingLimit === 'Normal' ? 'risk-low' : 'risk-high'}`}>
                          {selectedTxn.shareholdingLimit}
                        </span>
                      </div>
                      <div className="tm-info-row">
                        <span className="tm-info-label">Unusual Pattern</span>
                        <span className={`tm-badge ${selectedTxn.unusualPattern === 'Normal' ? 'risk-low' : 'risk-high'}`}>
                          {selectedTxn.unusualPattern}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Block 3: Risk Notes */}
                  <div className="tm-section-block">
                    <div className="tm-section-title">
                      <AlertTriangle size={13} color="#dc2626" />
                      <span>Risk Notes</span>
                    </div>
                    <div className="tm-risk-box">
                      <ul className="tm-risk-list">
                        {selectedTxn.riskNotes.map((note, i) => (
                          <li key={i}>{note}</li>
                        ))}
                      </ul>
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
              <div className="tm-details-actions">
                <button className="tm-btn-investigate">
                  <Search size={12} />
                  <span>Investigate</span>
                </button>
                <button 
                  className="tm-btn-note"
                  onClick={() => navigate('/suspicious-transactions')}
                >
                  Add Note
                </button>
                <button className="tm-btn-cleared">
                  <Check size={12} />
                  <span>Mark as Cleared</span>
                </button>
                <button className="tm-btn-more">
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

export default TransactionMonitoring;
