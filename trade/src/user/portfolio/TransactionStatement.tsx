import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import {
  Calendar,
  ChevronDown,
  Download,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  Search,
  RotateCw,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Zap,
  Mail,
  FileCheck,
  X,
  CheckCircle,
  FileText
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import '../../style/portfoliestyle/TransactionStatement.css';
import logoFull from '../../assets/images/logo-full.png';

interface TransactionItem {
  id: string;
  date: string;
  time: string;
  company: string;
  companyLogoType: 'atirath' | 'cs-interio' | 'tri-energy' | 'royal-one' | 'farm-vantara' | 'atirath-tech';
  type: 'Buy' | 'Sell' | 'Dividend' | 'Corporate Action';
  shares: string;
  price: string;
  amount: string;
  isCredit?: boolean;
  paymentMode: string;
  status: 'Completed' | 'Pending';
  remarks: string;
}

const mockTransactions: TransactionItem[] = [
  {
    id: 'TXN250918004',
    date: '18 Sep 2025',
    time: '11:28 AM',
    company: 'Atirath Holdings',
    companyLogoType: 'atirath',
    type: 'Buy',
    shares: '1,000',
    price: '230.00',
    amount: '2,30,000',
    isCredit: false,
    paymentMode: 'Bank Transfer',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250917021',
    date: '17 Sep 2025',
    time: '04:15 PM',
    company: 'CS Interio',
    companyLogoType: 'cs-interio',
    type: 'Sell',
    shares: '500',
    price: '145.00',
    amount: '72,500',
    isCredit: true,
    paymentMode: 'Escrow',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250915033',
    date: '15 Sep 2025',
    time: '12:10 PM',
    company: 'Tri Energy Battery',
    companyLogoType: 'tri-energy',
    type: 'Buy',
    shares: '600',
    price: '225.00',
    amount: '1,35,000',
    isCredit: false,
    paymentMode: 'UPI',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250914018',
    date: '14 Sep 2025',
    time: '03:45 PM',
    company: 'Royal One Heating',
    companyLogoType: 'royal-one',
    type: 'Sell',
    shares: '400',
    price: '235.00',
    amount: '94,000',
    isCredit: true,
    paymentMode: 'Escrow',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250912011',
    date: '12 Sep 2025',
    time: '11:20 AM',
    company: 'Farm Vantara',
    companyLogoType: 'farm-vantara',
    type: 'Dividend',
    shares: '-',
    price: '-',
    amount: '12,500',
    isCredit: true,
    paymentMode: 'Bank Transfer',
    status: 'Completed',
    remarks: 'Q1 2025'
  },
  {
    id: 'TXN250910026',
    date: '10 Sep 2025',
    time: '02:18 PM',
    company: 'Atirath Technologies',
    companyLogoType: 'atirath-tech',
    type: 'Buy',
    shares: '800',
    price: '180.00',
    amount: '1,44,000',
    isCredit: false,
    paymentMode: 'Bank Transfer',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250908014',
    date: '08 Sep 2025',
    time: '10:30 AM',
    company: 'CS Interio',
    companyLogoType: 'cs-interio',
    type: 'Corporate Action',
    shares: '-',
    price: '-',
    amount: '-',
    isCredit: false,
    paymentMode: '-',
    status: 'Completed',
    remarks: 'Bonus Shares (1:1)'
  },
  {
    id: 'TXN250905017',
    date: '05 Sep 2025',
    time: '04:05 PM',
    company: 'Atirath Holdings',
    companyLogoType: 'atirath',
    type: 'Sell',
    shares: '300',
    price: '240.00',
    amount: '72,000',
    isCredit: true,
    paymentMode: 'UPI',
    status: 'Completed',
    remarks: '-'
  },
  {
    id: 'TXN250902009',
    date: '02 Sep 2025',
    time: '01:22 PM',
    company: 'Tri Energy Battery',
    companyLogoType: 'tri-energy',
    type: 'Buy',
    shares: '500',
    price: '210.00',
    amount: '1,05,000',
    isCredit: false,
    paymentMode: 'Bank Transfer',
    status: 'Pending',
    remarks: 'Settlement in progress'
  },
  {
    id: 'TXN250830012',
    date: '30 Aug 2025',
    time: '11:16 AM',
    company: 'Farm Vantara',
    companyLogoType: 'farm-vantara',
    type: 'Sell',
    shares: '750',
    price: '140.00',
    amount: '1,05,000',
    isCredit: true,
    paymentMode: 'Escrow',
    status: 'Completed',
    remarks: '-'
  }
];

const breakdownData = [
  { name: 'Buy', value: 42, percentage: '32.8%', color: '#10B981' },
  { name: 'Sell', value: 38, percentage: '29.7%', color: '#F87171' },
  { name: 'Dividend', value: 12, percentage: '9.4%', color: '#38BDF8' },
  { name: 'Corporate Action', value: 8, percentage: '6.3%', color: '#A855F7' },
  { name: 'Fees', value: 6, percentage: '4.7%', color: '#FB923C' },
  { name: 'Others', value: 22, percentage: '17.1%', color: '#94A3B8' }
];

const paymentModes = [
  { mode: 'Bank Transfer', count: 48, percentage: '37.5%', color: '#3B82F6', width: 37.5 },
  { mode: 'Escrow', count: 32, percentage: '25.0%', color: '#14B8A6', width: 25.0 },
  { mode: 'UPI', count: 28, percentage: '21.9%', color: '#8B5CF6', width: 21.9 },
  { mode: 'Wallet', count: 12, percentage: '9.4%', color: '#F59E0B', width: 9.4 },
  { mode: 'Others', count: 8, percentage: '6.2%', color: '#64748B', width: 6.2 }
];

const TransactionStatement: React.FC = () => {
  const navigate = useNavigate();

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [selectedType, setSelectedType] = useState('All Transaction Types');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTxn, setSelectedTxn] = useState<TransactionItem | null>(null);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter Logic
  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((txn) => {
      const matchSearch =
        searchTerm.trim() === '' ||
        txn.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        txn.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        txn.remarks.toLowerCase().includes(searchTerm.toLowerCase());

      const matchCompany =
        selectedCompany === 'All Companies' || txn.company === selectedCompany;

      const matchType =
        selectedType === 'All Transaction Types' || txn.type === selectedType;

      const matchStatus =
        selectedStatus === 'All Status' || txn.status === selectedStatus;

      return matchSearch && matchCompany && matchType && matchStatus;
    });
  }, [searchTerm, selectedCompany, selectedType, selectedStatus]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCompany('All Companies');
    setSelectedType('All Transaction Types');
    setSelectedStatus('All Status');
    setCurrentPage(1);
    showToast('Filters reset successfully.');
  };

  const handleDownloadStatement = (format: string = 'CSV') => {
    setIsDownloadOpen(false);
    const headers = ['Txn ID', 'Date', 'Time', 'Company', 'Type', 'Shares', 'Price (INR)', 'Amount (INR)', 'Payment Mode', 'Status', 'Remarks'];
    const rows = filteredTransactions.map(t => [
      t.id,
      t.date,
      t.time,
      `"${t.company}"`,
      t.type,
      t.shares,
      t.price,
      t.amount,
      t.paymentMode,
      t.status,
      `"${t.remarks}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Transaction_Statement_2025.${format.toLowerCase()}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Statement downloaded as ${format}.`);
  };

  // Helper for rendering custom company brand logos
  const renderCompanyLogo = (type: TransactionItem['companyLogoType']) => {
    switch (type) {
      case 'atirath':
        return (
          <div className="ts-company-logo" style={{ background: '#0F172A' }}>
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M12 2L4 18h4l4-8 4 8h4L12 2z" fill="#EF4444" />
              <path d="M12 8l-3 7h6l-3-7z" fill="#3B82F6" />
            </svg>
          </div>
        );
      case 'cs-interio':
        return (
          <div className="ts-company-logo" style={{ background: '#0F172A', color: '#38BDF8', fontWeight: 800 }}>
            <span>LS</span>
          </div>
        );
      case 'tri-energy':
        return (
          <div className="ts-company-logo" style={{ background: '#1E293B' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2px solid #F97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '6px', height: '6px', background: '#F97316', borderRadius: '50%' }} />
            </div>
          </div>
        );
      case 'royal-one':
        return (
          <div className="ts-company-logo" style={{ background: '#7F1D1D' }}>
            <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #FCA5A5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '6px', height: '6px', background: '#FFFFFF', borderRadius: '50%' }} />
            </div>
          </div>
        );
      case 'farm-vantara':
        return (
          <div className="ts-company-logo" style={{ background: '#14532D' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '1.5px solid #86EFAC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '8px', color: '#86EFAC' }}>🌿</span>
            </div>
          </div>
        );
      case 'atirath-tech':
        return (
          <div className="ts-company-logo" style={{ background: '#1E3A8A' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#60A5FA" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M7 12h10M12 7v10" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="ts-company-logo" style={{ background: '#3B82F6', color: '#FFFFFF' }}>
            A
          </div>
        );
    }
  };

  return (
    <div className="ts-page-container">
      <Header />

      <main className="ts-page-main">
        {/* Top Header Row */}
        <div className="ts-top-header">
          <div className="ts-title-section">
            <h1>Transaction Statement</h1>
            <p>Complete record of all financial and share transactions across your portfolio.</p>
          </div>

          <div className="ts-header-actions">
            <button className="ts-date-btn" onClick={() => showToast('Date range selected: 01 Jan 2025 - 18 Sep 2025')}>
              <Calendar size={14} color="#64748B" />
              <span>01 Jan 2025 - 18 Sep 2025</span>
              <ChevronDown size={14} color="#64748B" />
            </button>

            <div style={{ position: 'relative' }}>
              <button
                className="ts-download-btn"
                onClick={() => setIsDownloadOpen(!isDownloadOpen)}
              >
                <Download size={15} />
                <span>Download Statement</span>
                <ChevronDown size={14} />
              </button>

              {isDownloadOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: '6px',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  zIndex: 100,
                  minWidth: '180px',
                  overflow: 'hidden'
                }}>
                  <div
                    style={{ padding: '10px 14px', fontSize: '12.5px', color: '#1E293B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => handleDownloadStatement('CSV')}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <FileText size={14} color="#1A56DB" /> Download as CSV
                  </div>
                  <div
                    style={{ padding: '10px 14px', fontSize: '12.5px', color: '#1E293B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => handleDownloadStatement('Excel')}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <FileCheck size={14} color="#16A34A" /> Download as Excel (.xlsx)
                  </div>
                  <div
                    style={{ padding: '10px 14px', fontSize: '12.5px', color: '#1E293B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => handleDownloadStatement('PDF')}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <Download size={14} color="#DC2626" /> Download as PDF
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <div className="ts-kpi-grid">
          {/* Card 1 */}
          <div className="ts-kpi-card">
            <div className="ts-kpi-icon-wrap" style={{ background: '#F3E8FF', color: '#9333EA' }}>
              <ArrowLeftRight size={22} />
            </div>
            <div className="ts-kpi-info">
              <span className="ts-kpi-label">Total Transactions</span>
              <span className="ts-kpi-value">128</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="ts-kpi-card">
            <div className="ts-kpi-icon-wrap" style={{ background: '#DCFCE7', color: '#16A34A' }}>
              <TrendingUp size={22} />
            </div>
            <div className="ts-kpi-info">
              <span className="ts-kpi-label">Total Credits (₹)</span>
              <span className="ts-kpi-value green">₹ 32,40,000</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="ts-kpi-card">
            <div className="ts-kpi-icon-wrap" style={{ background: '#FEE2E2', color: '#DC2626' }}>
              <TrendingDown size={22} />
            </div>
            <div className="ts-kpi-info">
              <span className="ts-kpi-label">Total Debits (₹)</span>
              <span className="ts-kpi-value red">₹ 18,50,000</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="ts-kpi-card">
            <div className="ts-kpi-icon-wrap" style={{ background: '#E0F2FE', color: '#0284C7' }}>
              <Wallet size={22} />
            </div>
            <div className="ts-kpi-info">
              <span className="ts-kpi-label">Net Amount (₹)</span>
              <span className="ts-kpi-value green">₹ 13,90,000</span>
            </div>
          </div>

          {/* Card 5 */}
          <div className="ts-kpi-card">
            <div className="ts-kpi-icon-wrap" style={{ background: '#E0F2FE', color: '#0284C7' }}>
              <Clock size={22} />
            </div>
            <div className="ts-kpi-info">
              <span className="ts-kpi-label">Pending Settlements</span>
              <span className="ts-kpi-value">3</span>
              <span className="ts-kpi-subtext">₹ 2,35,000</span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="ts-filter-bar">
          <div className="ts-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by company, transaction ID, remarks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="ts-select"
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="All Companies">All Companies</option>
            <option value="Atirath Holdings">Atirath Holdings</option>
            <option value="CS Interio">CS Interio</option>
            <option value="Tri Energy Battery">Tri Energy Battery</option>
            <option value="Royal One Heating">Royal One Heating</option>
            <option value="Farm Vantara">Farm Vantara</option>
            <option value="Atirath Technologies">Atirath Technologies</option>
          </select>

          <select
            className="ts-select"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="All Transaction Types">All Transaction Types</option>
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
            <option value="Dividend">Dividend</option>
            <option value="Corporate Action">Corporate Action</option>
          </select>

          <select
            className="ts-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>

          <button className="ts-reset-btn" onClick={handleResetFilters}>
            <RotateCw size={14} />
            <span>Reset</span>
          </button>

          <button className="ts-apply-btn" onClick={() => showToast(`Applied filters (${filteredTransactions.length} results found)`)}>
            <Filter size={15} />
            <span>Apply Filters</span>
          </button>
        </div>

        {/* Two-Column Content Grid */}
        <div className="ts-content-grid">
          {/* Main Table Column */}
          <div className="ts-table-card">
            <div className="ts-table-wrapper">
              <table className="ts-table">
                <thead>
                  <tr>
                    <th>Txn ID</th>
                    <th>Date &amp; Time ↓</th>
                    <th>Company</th>
                    <th>Transaction Type</th>
                    <th>Shares / Qty</th>
                    <th>Price (₹)</th>
                    <th>Amount (₹)</th>
                    <th>Payment Mode</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: '36px', color: '#94A3B8' }}>
                        No transactions found matching the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((txn) => {
                      // Color amount based on type
                      let amountColor = '#0F172A';
                      if (txn.type === 'Sell' && txn.amount !== '-') amountColor = '#DC2626';
                      else if (txn.type === 'Dividend' || txn.type === 'Buy') amountColor = '#15803D';

                      return (
                        <tr key={txn.id}>
                          <td className="ts-txn-id">{txn.id}</td>
                          <td>
                            <div className="ts-date-cell">
                              <span className="ts-date-main">{txn.date}</span>
                              <span className="ts-date-time">{txn.time}</span>
                            </div>
                          </td>
                          <td>
                            <div className="ts-company-cell">
                              {renderCompanyLogo(txn.companyLogoType)}
                              <span className="ts-company-name">{txn.company}</span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`ts-type-pill ${
                                txn.type === 'Buy'
                                  ? 'buy'
                                  : txn.type === 'Sell'
                                  ? 'sell'
                                  : txn.type === 'Dividend'
                                  ? 'dividend'
                                  : 'corporate'
                              }`}
                            >
                              {txn.type}
                            </span>
                          </td>
                          <td style={{ fontWeight: 500 }}>{txn.shares}</td>
                          <td style={{ fontWeight: 500 }}>{txn.price}</td>
                          <td style={{ fontWeight: 600, color: amountColor }}>{txn.amount}</td>
                          <td>{txn.paymentMode}</td>
                          <td>
                            <span
                              className={`ts-status-pill ${
                                txn.status === 'Completed' ? 'completed' : 'pending'
                              }`}
                            >
                              {txn.status}
                            </span>
                          </td>
                          <td style={{ color: txn.remarks !== '-' ? '#475569' : '#94A3B8' }}>
                            {txn.remarks}
                          </td>
                          <td>
                            <div className="ts-actions-cell">
                              <button
                                className="ts-view-btn"
                                onClick={() => setSelectedTxn(txn)}
                              >
                                View
                              </button>
                              <button
                                className="ts-more-btn"
                                title="More options"
                                onClick={() => setSelectedTxn(txn)}
                              >
                                <MoreVertical size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="ts-pagination-bar">
              <span>Showing 1 - 10 of 128 transactions</span>
              <div className="ts-pagination-controls">
                <button
                  className="ts-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  className={`ts-page-btn ${currentPage === 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(1)}
                >
                  1
                </button>
                <button
                  className={`ts-page-btn ${currentPage === 2 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(2)}
                >
                  2
                </button>
                <button
                  className={`ts-page-btn ${currentPage === 3 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(3)}
                >
                  3
                </button>
                <button
                  className={`ts-page-btn ${currentPage === 4 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(4)}
                >
                  4
                </button>
                <button
                  className={`ts-page-btn ${currentPage === 5 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(5)}
                >
                  5
                </button>
                <span className="ts-page-dots">...</span>
                <button
                  className={`ts-page-btn ${currentPage === 13 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(13)}
                >
                  13
                </button>
                <button
                  className="ts-page-btn"
                  disabled={currentPage === 13}
                  onClick={() => setCurrentPage(prev => Math.min(13, prev + 1))}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: 3 Cards */}
          <div className="ts-widgets-col">
            {/* Widget 1: Transaction Type Breakdown */}
            <div className="ts-widget-card">
              <div className="ts-widget-header">
                <FileText size={18} />
                <h3>Transaction Type Breakdown</h3>
              </div>

              <div className="ts-donut-wrapper">
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie
                      data={breakdownData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {breakdownData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any, name: any) => [`${val} transactions`, name]}
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="ts-donut-center-text">
                  <span className="ts-donut-center-num">128</span>
                  <span className="ts-donut-center-lbl">Transactions</span>
                </div>
              </div>

              <div className="ts-breakdown-legend">
                {breakdownData.map((item) => (
                  <div key={item.name} className="ts-legend-item">
                    <div className="ts-legend-left">
                      <span className="ts-legend-dot" style={{ background: item.color }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="ts-legend-val">{item.value} ({item.percentage})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 2: Payment Mode Distribution */}
            <div className="ts-widget-card">
              <div className="ts-widget-header">
                <CreditCard size={18} />
                <h3>Payment Mode Distribution</h3>
              </div>

              <div className="ts-pm-list">
                {paymentModes.map((pm) => (
                  <div key={pm.mode} className="ts-pm-row">
                    <div className="ts-pm-meta">
                      <span className="ts-pm-label">{pm.mode}</span>
                      <span className="ts-pm-value">{pm.count} ({pm.percentage})</span>
                    </div>
                    <div className="ts-pm-bar-track">
                      <div
                        className="ts-pm-bar-fill"
                        style={{
                          width: `${pm.width}%`,
                          backgroundColor: pm.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 3: Quick Actions */}
            <div className="ts-widget-card">
              <div className="ts-widget-header">
                <Zap size={18} />
                <h3>Quick Actions</h3>
              </div>

              <div className="ts-quick-actions-grid">
                <div
                  className="ts-qa-btn"
                  onClick={() => handleDownloadStatement('CSV')}
                >
                  <div className="ts-qa-icon">
                    <Download size={16} />
                  </div>
                  <span className="ts-qa-title">Download Statement</span>
                </div>

                <div
                  className="ts-qa-btn"
                  onClick={() => showToast('Statement emailed to your registered address.')}
                >
                  <div className="ts-qa-icon">
                    <Mail size={16} />
                  </div>
                  <span className="ts-qa-title">Email Statement</span>
                </div>

                <div
                  className="ts-qa-btn"
                  onClick={() => {
                    setSelectedStatus('Pending');
                    showToast('Filtered by Pending Settlements');
                  }}
                >
                  <div className="ts-qa-icon">
                    <Clock size={16} />
                  </div>
                  <span className="ts-qa-title">View Pending Transactions</span>
                </div>

                <div
                  className="ts-qa-btn"
                  onClick={() => showToast('Reconciliation status: All ledger accounts in sync.')}
                >
                  <div className="ts-qa-icon">
                    <FileCheck size={16} />
                  </div>
                  <span className="ts-qa-title">Reconcile Transactions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Details Modal */}
      {selectedTxn && (
        <div className="ts-modal-overlay" onClick={() => setSelectedTxn(null)}>
          <div className="ts-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ts-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={18} color="#16A34A" />
                <h3 className="ts-modal-title">Transaction Details</h3>
              </div>
              <button className="ts-modal-close" onClick={() => setSelectedTxn(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="ts-modal-body">
              <div className="ts-modal-grid">
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Transaction ID</span>
                  <span className="ts-modal-val" style={{ color: '#1A56DB' }}>{selectedTxn.id}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Date &amp; Time</span>
                  <span className="ts-modal-val">{selectedTxn.date} at {selectedTxn.time}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Company</span>
                  <span className="ts-modal-val">{selectedTxn.company}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Transaction Type</span>
                  <span className="ts-modal-val">{selectedTxn.type}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Shares / Qty</span>
                  <span className="ts-modal-val">{selectedTxn.shares}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Price Per Share</span>
                  <span className="ts-modal-val">{selectedTxn.price !== '-' ? `₹ ${selectedTxn.price}` : '-'}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Total Amount</span>
                  <span className="ts-modal-val" style={{ color: selectedTxn.amount !== '-' ? '#15803D' : '#0F172A', fontSize: '15px' }}>
                    {selectedTxn.amount !== '-' ? `₹ ${selectedTxn.amount}` : '-'}
                  </span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Payment Mode</span>
                  <span className="ts-modal-val">{selectedTxn.paymentMode}</span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Status</span>
                  <span className="ts-modal-val">
                    <span className={`ts-status-pill ${selectedTxn.status === 'Completed' ? 'completed' : 'pending'}`}>
                      {selectedTxn.status}
                    </span>
                  </span>
                </div>
                <div className="ts-modal-item">
                  <span className="ts-modal-lbl">Remarks</span>
                  <span className="ts-modal-val">{selectedTxn.remarks}</span>
                </div>
              </div>
            </div>

            <div className="ts-modal-footer">
              <button
                className="ts-reset-btn"
                onClick={() => {
                  handleDownloadStatement('Receipt');
                  setSelectedTxn(null);
                }}
              >
                <Download size={14} />
                <span>Download Receipt</span>
              </button>
              <button
                className="ts-apply-btn"
                onClick={() => setSelectedTxn(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 500,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle size={16} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default TransactionStatement;
