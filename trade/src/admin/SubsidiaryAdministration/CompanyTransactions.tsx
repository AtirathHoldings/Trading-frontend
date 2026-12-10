import React, { useState, useEffect } from 'react';
import { 
  ArrowLeftRight, 
  ChevronDown, 
  Search, 
  Filter, 
  MoreVertical, 
  X, 
  FileText, 
  BarChart2, 
  Download, 
  Edit3, 
  Plus, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Coins, 
  Layers, 
  ShieldCheck, 
  FileCheck2,
  Trash2,
  Eye
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyTransactions.css';

interface TransactionItem {
  id: number;
  transactionId: string;
  type: 'Share Issuance' | 'Share Transfer' | 'Share Buyback' | 'Corporate Action' | 'Others';
  date: string;
  shares: string;
  value: string;
  pricePerShare: string;
  counterparty: string;
  status: 'Completed' | 'Under Review' | 'Rejected' | 'Pending' | 'Cancelled';
  paymentMode: string;
  referenceNo: string;
  approvedBy: string;
  approvedOn: string;
  remarks: string;
}

const CompanyTransactions: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'All' | 'Issuance' | 'Transfer' | 'Buyback' | 'Corporate' | 'Others'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxnId, setSelectedTxnId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Details' | 'Documents' | 'Approvals' | 'History'>('Details');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // New Transaction Form State
  const [newType, setNewType] = useState<TransactionItem['type']>('Share Issuance');
  const [newCounterparty, setNewCounterparty] = useState('');
  const [newShares, setNewShares] = useState('');
  const [newPrice, setNewPrice] = useState('100');
  const [newPaymentMode, setNewPaymentMode] = useState('Bank Transfer');
  const [newRemarks, setNewRemarks] = useState('');

  const mapTxn = (t: any): TransactionItem => ({
    id: t.number || Number(t.id) || 1,
    transactionId: t.transactionId || `TXN-2026-${String(t.number || t.id || 1).padStart(3, '0')}`,
    type: (t.transactionType || t.type || 'Share Issuance') as any,
    date: t.date || '10 Sep 2026',
    shares: t.shares || '1,00,000',
    value: t.value || '10,00,00,000',
    pricePerShare: t.pricePerShare || t.price || '100',
    counterparty: t.counterparty || 'External Investor',
    status: (t.status || 'Completed') as any,
    paymentMode: t.paymentMode || 'RTGS / Bank',
    referenceNo: t.referenceNo || `REF-${String(t.number || t.id || 1).padStart(5, '0')}`,
    approvedBy: t.approvedBy || 'Admin User',
    approvedOn: t.approvedOn || '10 Sep 2026, 11:30 AM',
    remarks: t.remarks || 'Standard corporate transaction execution.'
  });

  const [transactionsList, setTransactionsList] = useState<TransactionItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCompanyTransactions(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.transactions) {
        setTransactionsList(data.transactions.map(mapTxn));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const [initialTxnsDummy] = useState<TransactionItem[]>([
    {
      id: 1,
      transactionId: 'TXN-2025-001',
      type: 'Share Issuance',
      date: '10 Sep 2026',
      shares: '2,50,000',
      value: '25,00,00,000',
      pricePerShare: '100',
      counterparty: 'Sunrise Ventures',
      status: 'Completed',
      paymentMode: 'Bank Transfer',
      referenceNo: 'PAV/2026/0910/001',
      approvedBy: 'Ramesh Kumar',
      approvedOn: '10 Sep 2026, 04:20 PM',
      remarks: 'Issuance of equity shares to Sunrise Ventures as per board resolution dated 05 Sep 2026.'
    },
    {
      id: 2,
      transactionId: 'TXN-2025-002',
      type: 'Share Transfer',
      date: '05 Sep 2026',
      shares: '50,000',
      value: '50,00,000',
      pricePerShare: '100',
      counterparty: 'Amit Singh',
      status: 'Completed',
      paymentMode: 'Escrow Settlement',
      referenceNo: 'TXN-SET-2026-088',
      approvedBy: 'Ramesh Kumar',
      approvedOn: '05 Sep 2026, 02:15 PM',
      remarks: 'Direct secondary market transfer of Series A ordinary shares.'
    },
    {
      id: 3,
      transactionId: 'TXN-2025-003',
      type: 'Share Transfer',
      date: '01 Sep 2026',
      shares: '1,00,000',
      value: '1,00,00,000',
      pricePerShare: '100',
      counterparty: 'Nexus Capital',
      status: 'Under Review',
      paymentMode: 'Wire Transfer',
      referenceNo: 'REV-NX-2026-004',
      approvedBy: 'Pending Compliance',
      approvedOn: 'Pending Review',
      remarks: 'Institutional secondary share block transfer submitted for board review.'
    },
    {
      id: 4,
      transactionId: 'TXN-2025-004',
      type: 'Share Buyback',
      date: '25 Aug 2026',
      shares: '30,000',
      value: '30,00,000',
      pricePerShare: '100',
      counterparty: 'David Brown',
      status: 'Completed',
      paymentMode: 'Corporate Account',
      referenceNo: 'BB-CORP-2026-012',
      approvedBy: 'Board of Directors',
      approvedOn: '25 Aug 2026, 11:30 AM',
      remarks: 'Corporate share buyback of executive vested equity per approved employee option plan.'
    },
    {
      id: 5,
      transactionId: 'TXN-2025-005',
      type: 'Corporate Action',
      date: '20 Aug 2026',
      shares: '-',
      value: '-',
      pricePerShare: '-',
      counterparty: 'Stock Split (1:2)',
      status: 'Completed',
      paymentMode: 'N/A',
      referenceNo: 'CA-SPLIT-2026-01',
      approvedBy: 'Board Resolution',
      approvedOn: '20 Aug 2026, 09:00 AM',
      remarks: 'Corporate action: Execution of 1:2 sub-division of ordinary shares.'
    },
    {
      id: 6,
      transactionId: 'TXN-2025-006',
      type: 'Share Transfer',
      date: '18 Aug 2026',
      shares: '75,000',
      value: '75,00,000',
      pricePerShare: '100',
      counterparty: 'Meera Reddy',
      status: 'Completed',
      paymentMode: 'Bank Transfer',
      referenceNo: 'TR-MR-2026-090',
      approvedBy: 'Ramesh Kumar',
      approvedOn: '18 Aug 2026, 03:45 PM',
      remarks: 'Inter-se shareholder transfer executed with valid documentation.'
    },
    {
      id: 7,
      transactionId: 'TXN-2025-007',
      type: 'Share Issuance',
      date: '12 Aug 2026',
      shares: '5,00,000',
      value: '50,00,00,000',
      pricePerShare: '100',
      counterparty: 'Strategic Investors',
      status: 'Completed',
      paymentMode: 'Direct Wire',
      referenceNo: 'SI-INV-2026-03',
      approvedBy: 'Board of Directors',
      approvedOn: '12 Aug 2026, 05:00 PM',
      remarks: 'Preferential allotment of equity shares to institutional syndicate.'
    },
    {
      id: 8,
      transactionId: 'TXN-2025-008',
      type: 'Share Transfer',
      date: '05 Aug 2026',
      shares: '20,000',
      value: '20,00,000',
      pricePerShare: '100',
      counterparty: 'Ramesh Kumar',
      status: 'Rejected',
      paymentMode: 'Bank Transfer',
      referenceNo: '',
      approvedBy: 'Compliance Officer',
      approvedOn: '05 Aug 2026, 01:10 PM',
      remarks: 'Transfer rejected due to lock-in restriction on promoter quota shares.'
    },
    {
      id: 9,
      transactionId: 'TXN-2025-009',
      type: 'Share Issuance',
      date: '28 Jul 2026',
      shares: '1,00,000',
      value: '10,00,00,000',
      pricePerShare: '100',
      counterparty: 'Global Energy Partners',
      status: 'Completed',
      paymentMode: 'Escrow Settlement',
      referenceNo: 'GEP-EQ-2026-008',
      approvedBy: 'Ramesh Kumar',
      approvedOn: '28 Jul 2026, 12:00 PM',
      remarks: 'Strategic clean technology project funding tranche equity allotment.'
    },
    {
      id: 10,
      transactionId: 'TXN-2025-010',
      type: 'Others',
      date: '15 Jul 2026',
      shares: '-',
      value: '5,00,000',
      pricePerShare: '-',
      counterparty: 'Registration Fee',
      status: 'Completed',
      paymentMode: 'RTGS',
      referenceNo: 'REG-ROC-2026-77',
      approvedBy: 'Finance Head',
      approvedOn: '15 Jul 2026, 10:15 AM',
      remarks: 'Statutory capital enhancement registration stamp duty payment.'
    }
  ]);

  // Tab Filtering
  const filteredTransactions = (transactionsList || []).filter((txn) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = 
      (txn.transactionId || '')?.toLowerCase().includes(q) ||
      (txn.counterparty || '')?.toLowerCase().includes(q) ||
      (txn.type || (txn as any).transactionType || '')?.toLowerCase().includes(q) ||
      (txn.status || '')?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'Issuance') return txn.type === 'Share Issuance';
    if (activeTab === 'Transfer') return txn.type === 'Share Transfer';
    if (activeTab === 'Buyback') return txn.type === 'Share Buyback';
    if (activeTab === 'Corporate') return txn.type === 'Corporate Action';
    if (activeTab === 'Others') return txn.type === 'Others';
    return true; // All
  });

  const selectedTxn = (transactionsList && transactionsList.find(t => t.id === selectedTxnId)) || transactionsList[0] || ({} as TransactionItem);

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCounterparty.trim()) return;

    const sharesNum = parseInt(newShares.replace(/,/g, ''), 10) || 0;
    const priceNum = parseFloat(newPrice) || 0;
    const totalValNum = sharesNum * priceNum;

    const newTxn: TransactionItem = {
      id: Date.now(),
      transactionId: `TXN-2025-${String(transactionsList.length + 1).padStart(3, '0')}`,
      type: newType,
      date: '28 Oct 2026',
      shares: sharesNum > 0 ? sharesNum.toLocaleString('en-IN') : '-',
      value: totalValNum > 0 ? totalValNum.toLocaleString('en-IN') : '-',
      pricePerShare: priceNum > 0 ? String(priceNum) : '-',
      counterparty: newCounterparty,
      status: 'Completed',
      paymentMode: newPaymentMode,
      referenceNo: `REF/2026/TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      approvedBy: 'Admin User',
      approvedOn: '28 Oct 2026, 12:30 PM',
      remarks: newRemarks || 'Newly recorded transaction via subsidiary portal.'
    };

    setTransactionsList([newTxn, ...transactionsList]);
    setSelectedTxnId(newTxn.id);
    setIsDetailsOpen(true);
    setIsRecordModalOpen(false);

    // Reset Form
    setNewCounterparty('');
    setNewShares('');
    setNewPrice('100');
    setNewRemarks('');
  };

  const getTypeBadgeClass = (type: TransactionItem['type']) => {
    switch (type) {
      case 'Share Issuance': return 'issuance';
      case 'Share Transfer': return 'transfer';
      case 'Share Buyback': return 'buyback';
      case 'Corporate Action': return 'corporate';
      default: return 'others';
    }
  };

  const getStatusBadgeClass = (status: TransactionItem['status']) => {
    switch (status) {
      case 'Completed': return 'completed';
      case 'Under Review': return 'review';
      case 'Rejected': return 'rejected';
      case 'Pending': return 'pending';
      case 'Cancelled': return 'cancelled';
    }
  };

  return (
    <div className="ctx-container">
      {/* Top Application Header */}
      <Header />

      <div className="ctx-content">
        {/* Title Area */}
        <div className="ctx-header-row">
          <div className="ctx-title-area">
            <h1>Company Transactions</h1>
            <p>Track and manage all share-related and corporate transactions.</p>
          </div>

          {/* Right Action Controls */}
          <div className="ctx-actions-area">
            <button className="ctx-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} />
            </button>

            <div className="ctx-status-pill">
              <span className="ctx-status-dot"></span>
              <span>Active</span>
              <ChevronDown size={13} style={{ marginLeft: 2 }} />
            </div>

            <button 
              className="ctx-btn-record"
              onClick={() => setIsRecordModalOpen(true)}
              type="button"
            >
              <Plus size={15} />
              <span>Record Transaction</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Top Stat Cards */}
        <div className="ctx-kpi-grid">
          {/* Card 1: Total Transactions */}
          <div className="ctx-kpi-card card-blue">
            <div className="ctx-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 8h15M15 4l4 4-4 4" />
                <path d="M20 16H5M9 20l-4-4 4-4" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Total Transactions</span>
              <span className="ctx-kpi-value">156</span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +28%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Transaction Value */}
          <div className="ctx-kpi-card card-green">
            <div className="ctx-kpi-icon-box green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12M6 8h12M6 13h5a4 4 0 0 0 4-4M9 13l6 8" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Total Transaction Value</span>
              <span className="ctx-kpi-value">₹ 125.80 Cr</span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +32%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Share Issuances */}
          <div className="ctx-kpi-card card-rose">
            <div className="ctx-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                {/* 3 stacked cylindrical coins */}
                <ellipse cx="9" cy="6" rx="5.5" ry="2.2" fill="#ff4d6d" />
                <path d="M3.5 6v3.2c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V6" fill="#e01e4a" />
                <ellipse cx="9" cy="9.2" rx="5.5" ry="2" fill="#ff4d6d" />
                <path d="M3.5 9.2v3.2c0 1.2 2.46 2.2 5.5 2.2s5.5-1 5.5-2.2V9.2" fill="#e01e4a" />
                <ellipse cx="9" cy="12.4" rx="5.5" ry="2" fill="#ff4d6d" />
                <path d="M3.5 12.4v3.2c0 1.2 2.46 2.2 5.5 2.2 1.4 0 2.6-.2 3.6-.55v-2.3c-1 .35-2.2.55-3.6.55-3.04 0-5.5-1-5.5-2.2z" fill="#c9184a" />
                {/* Front Right Coin */}
                <circle cx="16.5" cy="15.5" r="4.5" fill="#ff4d6d" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="16.5" cy="15.5" r="2.8" stroke="#ffffff" strokeWidth="1" />
                <text x="16.5" y="17.2" textAnchor="middle" fontSize="5" fontWeight="900" fill="#ffffff">1</text>
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Share Issuances</span>
              <span className="ctx-kpi-value">18</span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +20%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Share Transfers */}
          <div className="ctx-kpi-card card-blue">
            <div className="ctx-kpi-icon-box blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 20V4M3 8l4-4 4 4" />
                <path d="M17 4v16m-4-4l4 4 4-4" />
              </svg>
            </div>
            <div className="ctx-kpi-info">
              <span className="ctx-kpi-title">Share Transfers</span>
              <span className="ctx-kpi-value">76</span>
              <div className="ctx-kpi-trend">
                <span className="ctx-trend-val">↑ +12%</span>
                <span className="ctx-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table (Left) + Transaction Details (Right) */}
        <div className={`ctx-table-details-grid ${!isDetailsOpen ? 'details-closed' : ''}`}>
          {/* Left Column: Table Card */}
          <div className="ctx-card ctx-table-card">
            {/* Filter Tabs & Search Bar */}
            <div className="ctx-tabs-search-bar">
              <div className="ctx-tabs-group">
                <button 
                  className={`ctx-tab-btn ${activeTab === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveTab('All')}
                >
                  All Transactions (156)
                </button>
                <button 
                  className={`ctx-tab-btn ${activeTab === 'Issuance' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Issuance')}
                >
                  Issuances (18)
                </button>
                <button 
                  className={`ctx-tab-btn ${activeTab === 'Transfer' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Transfer')}
                >
                  Transfers (76)
                </button>
                <button 
                  className={`ctx-tab-btn ${activeTab === 'Buyback' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Buyback')}
                >
                  Buybacks (6)
                </button>
                <button 
                  className={`ctx-tab-btn ${activeTab === 'Corporate' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Corporate')}
                >
                  Corporate Actions (12)
                </button>
                <button 
                  className={`ctx-tab-btn ${activeTab === 'Others' ? 'active' : ''}`}
                  onClick={() => setActiveTab('Others')}
                >
                  Others (44)
                </button>
              </div>

              <div className="ctx-search-filter-box">
                <div className="ctx-search-wrapper">
                  <Search size={13} color="#94a3b8" />
                  <input 
                    type="text" 
                    placeholder="Search by transaction ID, type..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <X size={12} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearchQuery('')} />
                  )}
                </div>
              </div>
            </div>

            {/* Table Content */}
            <div className="ctx-table-wrapper">
              <table className="ctx-table">
                <thead>
                  <tr>
                    <th style={{ width: '20px' }}>#</th>
                    <th>Transaction ID</th>
                    <th>Transaction Type</th>
                    <th>Date</th>
                    <th>Shares</th>
                    <th>Value (₹)</th>
                    <th>Price/Share (₹)</th>
                    <th>Counterparty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((item, idx) => {
                      const isSelected = selectedTxnId === item.id;
                      const typeClass = getTypeBadgeClass(item.type);
                      const statusClass = getStatusBadgeClass(item.status);

                      return (
                        <tr 
                          key={item.id} 
                          className={`${isSelected ? 'selected-row' : ''}`}
                          onClick={() => {
                            setSelectedTxnId(item.id);
                            if (!isDetailsOpen) setIsDetailsOpen(true);
                          }}
                        >
                          <td className="ctx-td-num">{idx + 1}</td>
                          <td className="ctx-id-text">{item.transactionId}</td>
                          <td>
                            <span className={`ctx-type-badge ${typeClass}`}>
                              <FileText size={10} />
                              <span>{item.type}</span>
                            </span>
                          </td>
                          <td>{item.date}</td>
                          <td>{item.shares}</td>
                          <td>{item.value}</td>
                          <td>{item.pricePerShare}</td>
                          <td style={{ fontWeight: 500, color: '#0f172a' }}>{item.counterparty}</td>
                          <td>
                            <span className={`ctx-status-pill-badge ${statusClass}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="ctx-table-footer">
              <div>
                Showing {filteredTransactions.length === 0 ? 0 : 1} to {filteredTransactions.length} of {transactionsList.length} transactions
              </div>

              <div className="ctx-pagination-controls">
                <div className="ctx-page-btns">
                  <button 
                    className="ctx-page-btn" 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    &lt;
                  </button>
                  <button className="ctx-page-btn active">1</button>
                  <button className="ctx-page-btn">2</button>
                  <button className="ctx-page-btn">3</button>
                  <button className="ctx-page-btn">4</button>
                  <button className="ctx-page-btn">5</button>
                  <button className="ctx-page-btn">&gt;</button>
                </div>

                <select className="ctx-page-size-select" defaultValue="10">
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Transaction Details Card */}
          {isDetailsOpen && (
            <div className="ctx-card ctx-details-card">
              {/* Header */}
              <div className="ctx-details-header">
                <h3>Transaction Details</h3>
                <button 
                  className="ctx-close-btn" 
                  onClick={() => setIsDetailsOpen(false)}
                  title="Close panel"
                  type="button"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Banner Box */}
              <div className="ctx-details-banner">
                <div className="ctx-details-banner-icon">
                  <FileText size={18} />
                </div>
                <div className="ctx-details-banner-meta">
                  <div className="ctx-details-banner-top">
                    <span className="ctx-details-banner-name">{selectedTxn.type}</span>
                    <span className={`ctx-status-pill-badge ${getStatusBadgeClass(selectedTxn.status)}`}>
                      ● {selectedTxn.status}
                    </span>
                  </div>
                  <span className="ctx-details-banner-sub">{selectedTxn.transactionId}</span>
                </div>
              </div>

              {/* Sub-Tabs */}
              <div className="ctx-details-tabs">
                <button 
                  className={`ctx-dtab-btn ${activeDetailsTab === 'Details' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Details')}
                >
                  Details
                </button>
                <button 
                  className={`ctx-dtab-btn ${activeDetailsTab === 'Documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Documents')}
                >
                  Documents (3)
                </button>
                <button 
                  className={`ctx-dtab-btn ${activeDetailsTab === 'Approvals' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Approvals')}
                >
                  Approvals (4)
                </button>
                <button 
                  className={`ctx-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('History')}
                >
                  History
                </button>
              </div>

              {/* Tab Content: Details */}
              {activeDetailsTab === 'Details' && (
                <>
                  <div className="ctx-details-list">
                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction ID</span>
                      <span className="ctx-kv-val">{selectedTxn.transactionId}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction Type</span>
                      <span className="ctx-kv-val">{selectedTxn.type}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Transaction Date</span>
                      <span className="ctx-kv-val">{selectedTxn.date}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Number of Shares</span>
                      <span className="ctx-kv-val">{selectedTxn.shares}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Price per Share</span>
                      <span className="ctx-kv-val">₹ {selectedTxn.pricePerShare}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Total Value</span>
                      <span className="ctx-kv-val">₹ {selectedTxn.value}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Counterparty</span>
                      <span className="ctx-kv-val" style={{ color: '#1d4ed8' }}>{selectedTxn.counterparty}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Payment Mode</span>
                      <span className="ctx-kv-val">{selectedTxn.paymentMode}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Reference No.</span>
                      <span className="ctx-kv-val">{selectedTxn.referenceNo}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Status</span>
                      <span className={`ctx-status-pill-badge ${getStatusBadgeClass(selectedTxn.status)}`}>
                        ● {selectedTxn.status}
                      </span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Approved By</span>
                      <span className="ctx-kv-val">{selectedTxn.approvedBy}</span>
                    </div>

                    <div className="ctx-kv-row">
                      <span className="ctx-kv-label">Approved On</span>
                      <span className="ctx-kv-val">{selectedTxn.approvedOn}</span>
                    </div>
                  </div>

                  {/* Remarks Box */}
                  <div className="ctx-remarks-box">
                    <div className="ctx-remarks-label">Remarks</div>
                    <p className="ctx-remarks-content">{selectedTxn.remarks}</p>
                  </div>
                </>
              )}

              {/* Tab Content: Documents */}
              {activeDetailsTab === 'Documents' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '11px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileCheck2 size={14} color="#16a34a" />
                      <span>Board_Resolution_Approval.pdf</span>
                    </div>
                    <Download size={13} style={{ cursor: 'pointer', color: '#2563eb' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileCheck2 size={14} color="#16a34a" />
                      <span>Allotment_Notice_Stamped.pdf</span>
                    </div>
                    <Download size={13} style={{ cursor: 'pointer', color: '#2563eb' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileCheck2 size={14} color="#16a34a" />
                      <span>Bank_Settlement_Challan.pdf</span>
                    </div>
                    <Download size={13} style={{ cursor: 'pointer', color: '#2563eb' }} />
                  </div>
                </div>
              )}

              {/* Tab Content: Approvals */}
              {activeDetailsTab === 'Approvals' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '6px 0', fontSize: '11px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px', background: '#f0fdf4', borderRadius: '6px' }}>
                    <CheckCircle2 size={16} color="#16a34a" />
                    <div>
                      <div style={{ fontWeight: 600, color: '#15803d' }}>Company Secretary</div>
                      <div style={{ fontSize: '9.5px', color: '#64748b' }}>Approved on 06 Sep 2026, 10:30 AM</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px', background: '#f0fdf4', borderRadius: '6px' }}>
                    <CheckCircle2 size={16} color="#16a34a" />
                    <div>
                      <div style={{ fontWeight: 600, color: '#15803d' }}>Managing Director</div>
                      <div style={{ fontSize: '9.5px', color: '#64748b' }}>Approved on 08 Sep 2026, 02:40 PM</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px', background: '#f0fdf4', borderRadius: '6px' }}>
                    <CheckCircle2 size={16} color="#16a34a" />
                    <div>
                      <div style={{ fontWeight: 600, color: '#15803d' }}>Statutory Compliance Officer</div>
                      <div style={{ fontSize: '9.5px', color: '#64748b' }}>Verified on 10 Sep 2026, 04:20 PM</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Content: History */}
              {activeDetailsTab === 'History' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '6px 0', fontSize: '11px' }}>
                  <div style={{ borderLeft: '2px solid #2563eb', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Transaction Completed</div>
                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>{selectedTxn.approvedOn}</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #94a3b8', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Payment Verified</div>
                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>{selectedTxn.date}, 02:00 PM</div>
                  </div>
                  <div style={{ borderLeft: '2px solid #94a3b8', paddingLeft: '8px', marginLeft: '4px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Submitted for Approval</div>
                    <div style={{ fontSize: '9.5px', color: '#64748b' }}>{selectedTxn.date}, 11:15 AM</div>
                  </div>
                </div>
              )}

              {/* Bottom Action Buttons */}
              <div className="ctx-details-actions">
                <button 
                  className="ctx-btn-edit" 
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Edit3 size={13} />
                  <span>Edit</span>
                </button>

                <button 
                  className="ctx-btn-down" 
                  type="button"
                  onClick={() => alert(`Downloading record statement for ${selectedTxn.transactionId}`)}
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>

                <button 
                  className="ctx-btn-more" 
                  type="button"
                  onClick={() => alert(`Additional audit actions for ${selectedTxn.transactionId}`)}
                >
                  <span>More</span>
                  <ChevronDown size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Analytics Cards (Full Width Row) */}
        <div className="ctx-analytics-row">
          {/* Card 1: Transactions by Type */}
          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <BarChart2 size={15} className="ctx-chart-icon" />
              <h3>Transactions by Type</h3>
            </div>

            <div className="ctx-donut-container">
              <div className="ctx-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {/* Share Transfer: 48.7% -> offset 25 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#06b6d4" strokeWidth="16" pathLength="100" strokeDasharray="48.7 51.3" strokeDashoffset="25" />
                  {/* Others: 28.2% -> offset 25 - 48.7 = -23.7 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#94a3b8" strokeWidth="16" pathLength="100" strokeDasharray="28.2 71.8" strokeDashoffset="-23.7" />
                  {/* Share Issuance: 11.5% -> offset -23.7 - 28.2 = -51.9 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#3b82f6" strokeWidth="16" pathLength="100" strokeDasharray="11.5 88.5" strokeDashoffset="-51.9" />
                  {/* Corporate Actions: 7.7% -> offset -51.9 - 11.5 = -63.4 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#a855f7" strokeWidth="16" pathLength="100" strokeDasharray="7.7 92.3" strokeDashoffset="-63.4" />
                  {/* Share Buyback: 3.8% -> offset -63.4 - 7.7 = -71.1 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f97316" strokeWidth="16" pathLength="100" strokeDasharray="3.8 96.2" strokeDashoffset="-71.1" />
                  
                  <text x="50" y="47" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">156</text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Total Transactions</text>
                </svg>
              </div>

              <div className="ctx-donut-legend-col">
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span className="ctx-legend-name">Share Issuance</span>
                  </div>
                  <span className="ctx-legend-val">11.5% (18)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                    <span className="ctx-legend-name">Share Transfer</span>
                  </div>
                  <span className="ctx-legend-val">48.7% (76)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                    <span className="ctx-legend-name">Share Buyback</span>
                  </div>
                  <span className="ctx-legend-val">3.8% (6)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                    <span className="ctx-legend-name">Corporate Actions</span>
                  </div>
                  <span className="ctx-legend-val">7.7% (12)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#94a3b8' }}></span>
                    <span className="ctx-legend-name">Others</span>
                  </div>
                  <span className="ctx-legend-val">28.2% (44)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Monthly Transaction Value */}
          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <BarChart2 size={15} className="ctx-chart-icon" />
              <h3>Monthly Transaction Value</h3>
            </div>

            <div className="ctx-barchart-wrapper">
              <span className="ctx-y-axis-title">Value (₹ Cr)</span>
              
              <div className="ctx-barchart-inner">
                {/* Horizontal reference grid lines */}
                <div className="ctx-barchart-gridline" style={{ bottom: '75%' }}></div>
                <div className="ctx-barchart-gridline" style={{ bottom: '50%' }}></div>
                <div className="ctx-barchart-gridline" style={{ bottom: '25%' }}></div>

                {/* Apr: 12.5 (31.25%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">12.5</span>
                  <div className="ctx-bar-fill" style={{ height: '31.25%' }}></div>
                  <span className="ctx-bar-lbl">Apr</span>
                </div>

                {/* May: 18.2 (45.5%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">18.2</span>
                  <div className="ctx-bar-fill" style={{ height: '45.5%' }}></div>
                  <span className="ctx-bar-lbl">May</span>
                </div>

                {/* Jun: 22.1 (55.25%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">22.1</span>
                  <div className="ctx-bar-fill" style={{ height: '55.25%' }}></div>
                  <span className="ctx-bar-lbl">Jun</span>
                </div>

                {/* Jul: 16.8 (42%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">16.8</span>
                  <div className="ctx-bar-fill" style={{ height: '42%' }}></div>
                  <span className="ctx-bar-lbl">Jul</span>
                </div>

                {/* Aug: 25.0 (62.5%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">25.0</span>
                  <div className="ctx-bar-fill" style={{ height: '62.5%' }}></div>
                  <span className="ctx-bar-lbl">Aug</span>
                </div>

                {/* Sep: 31.2 (78%) */}
                <div className="ctx-bar-col">
                  <span className="ctx-bar-val">31.2</span>
                  <div className="ctx-bar-fill" style={{ height: '78%' }}></div>
                  <span className="ctx-bar-lbl">Sep</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Transaction Status */}
          <div className="ctx-chart-card">
            <div className="ctx-chart-header">
              <BarChart2 size={15} className="ctx-chart-icon" />
              <h3>Transaction Status</h3>
            </div>

            <div className="ctx-donut-container">
              <div className="ctx-donut-svg-wrapper">
                <svg viewBox="0 0 100 100">
                  {/* Completed: 79.5% -> offset 25 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="16" pathLength="100" strokeDasharray="79.5 20.5" strokeDashoffset="25" />
                  {/* Under Review: 7.7% -> offset 25 - 79.5 = -54.5 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="16" pathLength="100" strokeDasharray="7.7 92.3" strokeDashoffset="-54.5" />
                  {/* Rejected: 5.8% -> offset -54.5 - 7.7 = -62.2 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="16" pathLength="100" strokeDasharray="5.8 94.2" strokeDashoffset="-62.2" />
                  {/* Pending: 5.1% -> offset -62.2 - 5.8 = -68.0 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#eab308" strokeWidth="16" pathLength="100" strokeDasharray="5.1 94.9" strokeDashoffset="-68.0" />
                  {/* Cancelled: 1.9% -> offset -68.0 - 5.1 = -73.1 */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="16" pathLength="100" strokeDasharray="1.9 98.1" strokeDashoffset="-73.1" />
                  
                  <text x="50" y="47" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">156</text>
                  <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#64748b">Total Transactions</text>
                </svg>
              </div>

              <div className="ctx-donut-legend-col">
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="ctx-legend-name">Completed</span>
                  </div>
                  <span className="ctx-legend-val">79.5% (124)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="ctx-legend-name">Under Review</span>
                  </div>
                  <span className="ctx-legend-val">7.7% (12)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#eab308' }}></span>
                    <span className="ctx-legend-name">Pending</span>
                  </div>
                  <span className="ctx-legend-val">5.1% (8)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                    <span className="ctx-legend-name">Rejected</span>
                  </div>
                  <span className="ctx-legend-val">5.8% (9)</span>
                </div>
                <div className="ctx-legend-row">
                  <div className="ctx-legend-left">
                    <span className="ctx-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                    <span className="ctx-legend-name">Cancelled</span>
                  </div>
                  <span className="ctx-legend-val">1.9% (3)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Transaction Modal */}
      {isRecordModalOpen && (
        <div className="ctx-modal-overlay" onClick={() => setIsRecordModalOpen(false)}>
          <div className="ctx-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ctx-modal-header">
              <h3>Record New Transaction</h3>
              <button className="ctx-close-btn" onClick={() => setIsRecordModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateTransaction}>
              <div className="ctx-modal-body">
                <div className="ctx-form-grid">
                  <div className="ctx-form-group">
                    <label>Transaction Type</label>
                    <select 
                      value={newType} 
                      onChange={(e) => setNewType(e.target.value as TransactionItem['type'])}
                    >
                      <option value="Share Issuance">Share Issuance</option>
                      <option value="Share Transfer">Share Transfer</option>
                      <option value="Share Buyback">Share Buyback</option>
                      <option value="Corporate Action">Corporate Action</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>

                  <div className="ctx-form-group">
                    <label>Counterparty / Investor</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Apex Global Ventures" 
                      value={newCounterparty}
                      onChange={(e) => setNewCounterparty(e.target.value)}
                      required 
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Number of Shares</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 50,000" 
                      value={newShares}
                      onChange={(e) => setNewShares(e.target.value)}
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Price per Share (₹)</label>
                    <input 
                      type="number" 
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>

                  <div className="ctx-form-group">
                    <label>Payment Mode</label>
                    <select 
                      value={newPaymentMode}
                      onChange={(e) => setNewPaymentMode(e.target.value)}
                    >
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Escrow Settlement">Escrow Settlement</option>
                      <option value="Wire Transfer">Wire Transfer</option>
                      <option value="RTGS">RTGS</option>
                      <option value="Corporate Account">Corporate Account</option>
                    </select>
                  </div>

                  <div className="ctx-form-group">
                    <label>Reference Code</label>
                    <input type="text" placeholder="Auto-generated" disabled />
                  </div>

                  <div className="ctx-form-group full">
                    <label>Remarks / Board Approval Notes</label>
                    <textarea 
                      rows={3} 
                      placeholder="Details of the board resolution or transaction rationale..."
                      value={newRemarks}
                      onChange={(e) => setNewRemarks(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="ctx-modal-footer">
                <button 
                  type="button" 
                  className="ctx-btn-cancel"
                  onClick={() => setIsRecordModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ctx-btn-submit">
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="ctx-modal-overlay" onClick={() => setIsFilterModalOpen(false)}>
          <div className="ctx-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ctx-modal-header">
              <h3>Filter Transactions</h3>
              <button className="ctx-close-btn" onClick={() => setIsFilterModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="ctx-modal-body">
              <div className="ctx-form-group">
                <label>Filter by Type</label>
                <select 
                  value={activeTab} 
                  onChange={(e) => setActiveTab(e.target.value as any)}
                >
                  <option value="All">All Types</option>
                  <option value="Issuance">Share Issuance</option>
                  <option value="Transfer">Share Transfer</option>
                  <option value="Buyback">Share Buyback</option>
                  <option value="Corporate">Corporate Action</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div className="ctx-form-group">
                <label>Filter by Date Range</label>
                <select defaultValue="all">
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="this-month">This Month (Sep 2026)</option>
                  <option value="last-quarter">Last Quarter</option>
                  <option value="this-year">This Year (2026)</option>
                </select>
              </div>
            </div>

            <div className="ctx-modal-footer">
              <button 
                type="button" 
                className="ctx-btn-cancel"
                onClick={() => {
                  setActiveTab('All');
                  setSearchQuery('');
                  setIsFilterModalOpen(false);
                }}
              >
                Reset
              </button>
              <button 
                type="button" 
                className="ctx-btn-submit"
                onClick={() => setIsFilterModalOpen(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="ctx-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="ctx-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ctx-modal-header">
              <h3>Edit Transaction ({selectedTxn.transactionId})</h3>
              <button className="ctx-close-btn" onClick={() => setIsEditModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              setIsEditModalOpen(false);
              alert('Transaction details updated successfully.');
            }}>
              <div className="ctx-modal-body">
                <div className="ctx-form-grid">
                  <div className="ctx-form-group">
                    <label>Counterparty</label>
                    <input type="text" defaultValue={selectedTxn.counterparty} />
                  </div>
                  <div className="ctx-form-group">
                    <label>Status</label>
                    <select defaultValue={selectedTxn.status}>
                      <option value="Completed">Completed</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                  <div className="ctx-form-group full">
                    <label>Remarks</label>
                    <textarea rows={3} defaultValue={selectedTxn.remarks} />
                  </div>
                </div>
              </div>

              <div className="ctx-modal-footer">
                <button 
                  type="button" 
                  className="ctx-btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ctx-btn-submit">
                  Update Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyTransactions;
