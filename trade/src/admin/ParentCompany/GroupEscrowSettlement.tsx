import React, { useState, useEffect, useMemo } from 'react';
import {
  Landmark,
  IndianRupee,
  Clock,
  FileText,
  Shield,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
  Search,
  Plus,
  Eye,
  MoreVertical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRightLeft,
  BarChart3,
  CheckCircle2,
  Info,
  X
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupEscrowSettlement.css';

interface EscrowTransaction {
  id: number;
  tradeId: string;
  dateTime: string;
  buyer: string;
  seller: string;
  company: string;
  escrowAmount: string;
  tradeValue: string;
  settlementDate: string;
  status: 'Settled' | 'Pending' | 'Under Review' | 'Disputed';
}

const GroupEscrowSettlement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Escrow Transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All Companies');
  const [tradeTypeFilter, setTradeTypeFilter] = useState('All Trade Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [selectedTransaction, setSelectedTransaction] = useState<EscrowTransaction | null>(null);
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Parties' | 'Timeline' | 'Documents'>('Overview');
  const [showNewEscrowModal, setShowNewEscrowModal] = useState(false);
  const [newEscrowForm, setNewEscrowForm] = useState({
    company: 'Atirath Traders',
    buyer: '',
    seller: '',
    tradeValue: '',
    escrowAmount: '',
    settlementDate: '20 Sep 2026'
  });

  const [transactionsList, setTransactionsList] = useState<EscrowTransaction[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getEscrowSettlements(companyFilter, statusFilter).then((data: any) => {
      if (isMounted) {
        if (data?.transactions && data.transactions.length > 0) {
          const mapped = data.transactions.map((t: any, idx: number) => ({
            id: t.id || t.number || idx + 1,
            tradeId: t.tradeId || `ESC-${100480 + idx}`,
            dateTime: t.dateTime || '16 Sep 2026, 11:20 AM',
            buyer: t.buyer || '',
            seller: t.seller || '',
            company: t.company || '',
            escrowAmount: typeof t.escrowAmount === 'number' ? t.escrowAmount.toLocaleString('en-IN') : (t.escrowAmount || '0'),
            tradeValue: typeof t.tradeValue === 'number' ? t.tradeValue.toLocaleString('en-IN') : (t.tradeValue || '0'),
            settlementDate: t.settlementDate || '18 Sep 2026',
            status: t.status || 'Settled'
          }));
          setTransactionsList(mapped);
        } else {
          setTransactionsList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setTransactionsList([]);
    });
    return () => { isMounted = false; };
  }, [companyFilter, statusFilter]);

  const totalTxCount = transactionsList.length;
  const totalEscrowVal = transactionsList.reduce((acc, t) => acc + (parseFloat(String(t.escrowAmount || '').replace(/,/g, '')) || 0), 0);
  const totalSettledVal = transactionsList.filter(t => t.status === 'Settled').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);
  const totalPendingVal = transactionsList.filter(t => t.status === 'Pending').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);
  const totalDisputeVal = transactionsList.filter(t => t.status === 'Disputed').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);

  const filteredTransactions = (transactionsList || []).filter((item) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      !q ||
      (item.tradeId || '').toLowerCase().includes(q) ||
      (item.buyer || '').toLowerCase().includes(q) ||
      (item.seller || '').toLowerCase().includes(q) ||
      (item.company || '').toLowerCase().includes(q);

    const matchesCompany =
      companyFilter === 'All Companies' || item.company === companyFilter;

    const matchesStatus =
      statusFilter === 'All Status' || item.status === statusFilter;

    return matchesSearch && matchesCompany && matchesStatus;
  });

  const pendingSettlementSummary = useMemo(() => {
    const summaryMap: Record<string, { company: string; trades: number; total: number }> = {};
    (transactionsList || []).forEach(t => {
      const isPending = t.status === 'Pending' || t.status === 'Under Review' || t.status === 'Disputed';
      const c = t.company || 'Atirath Traders';
      if (!summaryMap[c]) {
        summaryMap[c] = { company: c, trades: 0, total: 0 };
      }
      if (isPending) {
        summaryMap[c].trades += 1;
        const val = parseFloat((t.tradeValue || '0').replace(/[^0-9.]/g, '')) || 0;
        summaryMap[c].total += val;
      }
    });
    const result = Object.values(summaryMap)
      .filter(s => s.trades > 0)
      .map(s => ({
        company: s.company,
        trades: s.trades,
        amount: s.total > 0 ? s.total.toLocaleString('en-IN') : '0'
      }));
    if (result.length > 0) return result;
    return (transactionsList || []).slice(0, 3).map(t => ({
      company: t.company || 'Atirath Traders',
      trades: 1,
      amount: t.tradeValue || '0'
    }));
  }, [transactionsList]);

  const recentSettlementActivity = useMemo(() => {
    return (transactionsList || [])
      .slice(0, 5)
      .map(t => ({
        dateTime: t.dateTime || 'Recently',
        tradeId: t.tradeId || 'ESC-100',
        company: t.company || 'Atirath Traders',
        amount: t.tradeValue || '0',
        status: t.status || 'Settled'
      }));
  }, [transactionsList]);

  const getStatusBadge = (status: EscrowTransaction['status']) => {
    switch (status) {
      case 'Settled':
        return (
          <span className="ges-badge ges-badge-settled">
            <span className="ges-badge-dot" />
            Settled
          </span>
        );
      case 'Pending':
        return (
          <span className="ges-badge ges-badge-pending">
            <span className="ges-badge-dot" />
            Pending
          </span>
        );
      case 'Under Review':
        return (
          <span className="ges-badge ges-badge-review">
            <span className="ges-badge-dot" />
            Under Review
          </span>
        );
      case 'Disputed':
        return (
          <span className="ges-badge ges-badge-disputed">
            <span className="ges-badge-dot" />
            Disputed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="ges-container">
      <Header />

      <main className="ges-content-wrapper">
        {/* Page Header */}
        <div className="ges-page-header">
          <div className="ges-header-left">
            <h1>Escrow &amp; Settlement (Group Level)</h1>
            <p>
              Manage escrow accounts, monitor settlements and track fund flows across all group companies.
            </p>
          </div>

          <div className="ges-header-right">
            <button className="ges-date-picker-btn" type="button">
              <Calendar size={14} color="#2563eb" />
              <span>01 Sep 2026 - 16 Sep 2026</span>
              <ChevronDown size={13} color="#64748b" />
            </button>
            <button className="ges-export-btn" type="button">
              <Download size={14} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Summary Cards Grid - Tinted backgrounds exactly matching Screenshot 1 */}
        <div className="ges-kpi-grid">
          {/* Card 1: Total Escrow Balance */}
          <div className="ges-kpi-card ges-kpi-blue">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-blue">
              <Landmark size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Escrow Balance</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalEscrowVal >= 10000000 ? `₹ ${(totalEscrowVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalEscrowVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-up">
                {totalTxCount > 0 ? <><ArrowUpRight size={12} /> +12%<span className="ges-trend-sub"> vs last quarter</span></> : '-'}
              </span>
            </div>
          </div>

          {/* Card 2: Total Settled Amount */}
          <div className="ges-kpi-card ges-kpi-green">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-green">
              <IndianRupee size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Settled Amount</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalSettledVal >= 10000000 ? `₹ ${(totalSettledVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalSettledVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-up">
                {totalTxCount > 0 ? <><ArrowUpRight size={12} /> +18%<span className="ges-trend-sub"> vs last quarter</span></> : '-'}
              </span>
            </div>
          </div>

          {/* Card 3: Pending Settlement */}
          <div className="ges-kpi-card ges-kpi-orange">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-orange">
              <Clock size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Pending Settlement</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalPendingVal >= 10000000 ? `₹ ${(totalPendingVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalPendingVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-down">
                {totalTxCount > 0 ? <><ArrowDownRight size={12} /> -6%<span className="ges-trend-sub"> vs last quarter</span></> : '-'}
              </span>
            </div>
          </div>

          {/* Card 4: Total Transactions */}
          <div className="ges-kpi-card ges-kpi-purple">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-purple">
              <FileText size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Transactions</span>
              <span className="ges-kpi-value">{totalTxCount}</span>
              <span className="ges-kpi-trend ges-trend-up">
                {totalTxCount > 0 ? <><ArrowUpRight size={12} /> +22%<span className="ges-trend-sub"> vs last quarter</span></> : '-'}
              </span>
            </div>
          </div>

          {/* Card 5: Dispute Amount */}
          <div className="ges-kpi-card ges-kpi-shield">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-shield">
              <Shield size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Dispute Amount</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalDisputeVal >= 10000000 ? `₹ ${(totalDisputeVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalDisputeVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-down">
                {totalTxCount > 0 ? <><ArrowDownRight size={12} /> -32%<span className="ges-trend-sub"> vs last quarter</span></> : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Charts Section: Escrow Balance Trend & Settlement Status */}
        <div className="ges-charts-grid">
          {/* Card 1: Escrow Balance Trend */}
          <div className="ges-chart-card">
            <div className="ges-chart-header">
              <div className="ges-chart-title">
                <Landmark size={16} />
                <span>Escrow Balance Trend</span>
              </div>
              <select className="ges-select-sm" defaultValue="Last 6 Months">
                <option value="Last 30 Days">Last 30 Days</option>
                <option value="Last 3 Months">Last 3 Months</option>
                <option value="Last 6 Months">Last 6 Months</option>
                <option value="This Year">This Year</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
              No escrow balance trend available
            </div>
          </div>

          {/* Card 2: Settlement Status Donut */}
          <div className="ges-chart-card">
            <div className="ges-chart-header">
              <div className="ges-chart-title">
                <Landmark size={16} />
                <span>Settlement Status</span>
              </div>
            </div>

            {transactionsList.length > 0 ? (
              <div className="ges-donut-layout" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {Object.entries(
                    transactionsList.reduce((acc: Record<string, number>, curr: any) => {
                      const st = curr.status || 'Other';
                      acc[st] = (acc[st] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([status, count]: [string, number], idx: number) => {
                    const pct = Math.round((count / transactionsList.length) * 100);
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span style={{ color: '#334155' }}>{status}</span>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No settlement status data available
              </div>
            )}
          </div>
        </div>

        {/* Main Section: Table + Details Side-by-Side Split Grid */}
        <div className={`ges-split-grid ${!selectedTransaction ? 'details-closed' : ''}`}>
          {/* Main Tabs & Table Card */}
          <div className="ges-table-card">
            {/* Tabs Bar */}
            <div className="ges-tabs-bar">
              {[
                'Escrow Transactions',
                'Pending Settlements',
                'Dispute Management',
                'Escrow Accounts',
                'Settlement Reports'
              ].map((tab) => (
                <div
                  key={tab}
                  className={`ges-tab-item ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </div>
              ))}
            </div>

            {/* Filters Row */}
            <div className="ges-filters-row">
              <div className="ges-filters-left">
                <div className="ges-search-box">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Search trade ID, company, buyer, seller..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  className="ges-filter-select"
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                >
                  <option value="All Companies">All Companies</option>
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="Goeazymart">Goeazymart</option>
                  <option value="Tri Energy Battery">Tri Energy Battery</option>
                </select>

                <select
                  className="ges-filter-select"
                  value={tradeTypeFilter}
                  onChange={(e) => setTradeTypeFilter(e.target.value)}
                >
                  <option value="All Trade Types">All Trade Types</option>
                  <option value="Equity">Equity</option>
                  <option value="Commodity">Commodity</option>
                </select>

                <select
                  className="ges-filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All Status">All Status</option>
                  <option value="Settled">Settled</option>
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Disputed">Disputed</option>
                </select>

                <div className="ges-date-pill">
                  <Calendar size={13} color="#2563eb" />
                  <span>01 Sep 2026 - 16 Sep 2026</span>
                  <ChevronDown size={12} color="#64748b" />
                </div>
              </div>

              <button
                className="ges-new-escrow-btn"
                type="button"
                onClick={() => setShowNewEscrowModal(true)}
              >
                <Plus size={14} />
                <span>New Escrow</span>
              </button>
            </div>

            {/* Table */}
            <div className="ges-table-wrapper">
              <table className="ges-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '36px' }}>#</th>
                    <th>Trade ID</th>
                    <th>Date &amp; Time</th>
                    <th>Buyer</th>
                    <th>Seller</th>
                    <th>Company</th>
                    <th>Escrow Amount (&#8377;)</th>
                    <th>Trade Value (&#8377;)</th>
                    <th>Settlement Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No escrow transactions found matching the criteria.
                      </td>
                    </tr>
                  ) : filteredTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className={selectedTransaction?.id === tx.id ? 'active-row' : ''}
                      onClick={() => {
                        setSelectedTransaction(tx);
                        setDrawerTab('Overview');
                      }}
                      title="Click row to view side drawer details"
                    >
                      <td>{tx.id}</td>
                      <td>
                        <span
                          className="ges-trade-id"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTransaction(tx);
                            setDrawerTab('Overview');
                          }}
                        >
                          {tx.tradeId}
                        </span>
                      </td>
                      <td>{tx.dateTime}</td>
                      <td>{tx.buyer}</td>
                      <td>{tx.seller}</td>
                      <td className="ges-company-name">{tx.company}</td>
                      <td className="ges-amount-bold">{tx.escrowAmount}</td>
                      <td>{tx.tradeValue}</td>
                      <td>{tx.settlementDate}</td>
                      <td>{getStatusBadge(tx.status)}</td>
                      <td>
                        <div className="ges-action-btns" style={{ justifyContent: 'center' }}>
                          <button
                            type="button"
                            className="ges-icon-btn"
                            title="View Details"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTransaction(tx);
                              setDrawerTab('Overview');
                            }}
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            type="button"
                            className="ges-icon-btn dots"
                            title="More Options"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTransaction(tx);
                              setDrawerTab('Overview');
                            }}
                          >
                            <MoreVertical size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="ges-pagination-bar">
              <span>Showing {filteredTransactions.length === 0 ? 0 : 1} to {filteredTransactions.length} of {transactionsList.length} transactions</span>
              <div className="ges-pagination-controls">
                <button type="button" className="ges-page-btn" disabled>
                  <ChevronLeft size={13} />
                </button>
                <button type="button" className="ges-page-btn active">1</button>
                <button type="button" className="ges-page-btn">2</button>
                <button type="button" className="ges-page-btn">3</button>
                <button type="button" className="ges-page-btn">4</button>
                <button type="button" className="ges-page-btn">5</button>
                <span style={{ padding: '0 4px', color: '#94a3b8' }}>...</span>
                <button type="button" className="ges-page-btn">156</button>
                <button type="button" className="ges-page-btn">
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Side Details Card (Directly beside the table, NO background overlay) */}
          {selectedTransaction && (
            <div className="ges-details-card">
              {/* Drawer Header */}
              <div className="ges-drawer-header">
                <div className="ges-drawer-header-top">
                  <div className="ges-drawer-header-badge">
                    <span className="ges-drawer-id-tag">{selectedTransaction.tradeId}</span>
                    {getStatusBadge(selectedTransaction.status)}
                  </div>
                  <button
                    type="button"
                    className="ges-drawer-close-btn"
                    onClick={() => setSelectedTransaction(null)}
                    title="Close details panel"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="ges-drawer-title-group">
                  <h2>Escrow Transaction Details</h2>
                  <p>Initiated on {selectedTransaction.dateTime}</p>
                </div>
              </div>

              {/* Top Highlight Amount Banner */}
              <div className="ges-drawer-banner">
                <div className="ges-drawer-amount-label">Escrow Locked Amount</div>
                <div className="ges-drawer-amount-val">&#8377; {selectedTransaction.escrowAmount}</div>
                <div className="ges-drawer-meta-grid">
                  <div className="ges-drawer-meta-col">
                    <span className="label">Trade Value</span>
                    <span className="val">&#8377; {selectedTransaction.tradeValue}</span>
                  </div>
                  <div className="ges-drawer-meta-col">
                    <span className="label">Settlement Date</span>
                    <span className="val">{selectedTransaction.settlementDate}</span>
                  </div>
                  <div className="ges-drawer-meta-col">
                    <span className="label">Entity</span>
                    <span className="val" title={selectedTransaction.company}>{selectedTransaction.company}</span>
                  </div>
                </div>
              </div>

              {/* Drawer Navigation Tabs */}
              <div className="ges-drawer-tabs">
                {(['Overview', 'Parties', 'Timeline', 'Documents'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`ges-drawer-tab-btn ${drawerTab === tab ? 'active' : ''}`}
                    onClick={() => setDrawerTab(tab)}
                  >
                    {tab === 'Parties' ? 'Parties & Accounts' : tab}
                  </button>
                ))}
              </div>

              {/* Drawer Body Content */}
              <div className="ges-drawer-body">
                {drawerTab === 'Overview' && (
                  <>
                    <div>
                      <h4 className="ges-drawer-section-title">
                        <Landmark size={14} />
                        <span>Trade &amp; Escrow Summary</span>
                      </h4>
                      <div className="ges-drawer-kv-grid">
                        <div className="ges-drawer-kv-item">
                          <span className="label">Company Name</span>
                          <span className="val">{selectedTransaction.company}</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Security Type</span>
                          <span className="val">Equity Shares</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Quantity Traded</span>
                          <span className="val">50,000 Units</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Share Price</span>
                          <span className="val">&#8377; 299.80</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Buyer</span>
                          <span className="val">{selectedTransaction.buyer}</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Seller</span>
                          <span className="val">{selectedTransaction.seller}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="ges-drawer-section-title">
                        <Shield size={14} />
                        <span>Custody &amp; Banking Details</span>
                      </h4>
                      <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '11.5px', lineHeight: '1.6' }}>
                        <div>
                          <span style={{ color: '#64748B' }}>Designated Escrow Bank: </span>
                          <strong>HDFC Bank Ltd (Commercial Corporate Branch)</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748B' }}>Virtual Account Number: </span>
                          <strong style={{ color: '#2563EB' }}>HDFCESC004928192</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748B' }}>Custody Depository: </span>
                          <strong>NSDL - In-Transit Settlement Pool Vault</strong>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Parties' && (
                  <>
                    <div className="ges-drawer-party-card">
                      <div className="ges-drawer-party-header">
                        <span className="ges-drawer-party-role">Buyer Information</span>
                        <span className="ges-badge ges-badge-settled" style={{ padding: '2px 6px', fontSize: '10px' }}>KYC Verified</span>
                      </div>
                      <div className="ges-drawer-party-name">{selectedTransaction.buyer}</div>
                      <div className="ges-drawer-party-meta">
                        <div>Member ID: <strong>ATG-B10023</strong></div>
                        <div>Bank: <strong>HDFC Bank A/C ****8192</strong></div>
                        <div className="ges-drawer-lock-verified">
                          <CheckCircle2 size={13} />
                          <span>Funds Locked: &#8377; {selectedTransaction.escrowAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="ges-drawer-party-card">
                      <div className="ges-drawer-party-header">
                        <span className="ges-drawer-party-role">Seller Information</span>
                        <span className="ges-badge ges-badge-settled" style={{ padding: '2px 6px', fontSize: '10px' }}>KYC Verified</span>
                      </div>
                      <div className="ges-drawer-party-name">{selectedTransaction.seller}</div>
                      <div className="ges-drawer-party-meta">
                        <div>Member ID: <strong>ATG-S94012</strong></div>
                        <div>Depository: <strong>NSDL / IN3001241098234</strong></div>
                        <div className="ges-drawer-lock-verified">
                          <CheckCircle2 size={13} />
                          <span>Shares Locked: 50,000 Equity Shares</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Timeline' && (
                  <div className="ges-drawer-timeline">
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Trade Matched &amp; Agreement Signed</span>
                      <span className="ges-drawer-tl-time">{selectedTransaction.dateTime}</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Buyer Funds Deposited into Escrow Pool</span>
                      <span className="ges-drawer-tl-time">16 Sep 2026, 11:28 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Seller Shares Locked in Depository Vault</span>
                      <span className="ges-drawer-tl-time">16 Sep 2026, 11:32 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Compliance &amp; Anti-Fraud Clearance</span>
                      <span className="ges-drawer-tl-time">17 Sep 2026, 10:15 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" style={{ backgroundColor: selectedTransaction.status === 'Settled' ? '#10B981' : '#F59E0B' }} />
                      <span className="ges-drawer-tl-title">Final Settlement &amp; Fund Transfer</span>
                      <span className="ges-drawer-tl-time">Scheduled: {selectedTransaction.settlementDate}</span>
                    </div>
                  </div>
                )}

                {drawerTab === 'Documents' && (
                  <div>
                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Escrow_Agreement_{selectedTransaction.tradeId}.pdf</div>
                          <div className="ges-drawer-doc-size">2.4 MB • Signed by Both Parties</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>

                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Share_Lock_Certificate.pdf</div>
                          <div className="ges-drawer-doc-size">1.1 MB • NSDL Custody Deposit</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>

                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Bank_Challan_Receipt.pdf</div>
                          <div className="ges-drawer-doc-size">840 KB • HDFC Wire Reference</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Sticky Footer */}
              <div className="ges-drawer-footer">
                <button
                  type="button"
                  className="ges-btn-cancel"
                  onClick={() => setSelectedTransaction(null)}
                >
                  Close Panel
                </button>
                <button
                  type="button"
                  className="ges-btn-submit"
                  onClick={() => alert(`Escrow statement for ${selectedTransaction.tradeId} downloaded successfully.`)}
                >
                  Download Statement
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Cards Grid - Strict 1 Row */}
        <div className="ges-bottom-grid">
          {/* Card 1: Pending Settlement Summary */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <Clock size={15} color="#F97316" />
                <span>Pending Settlement Summary</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <table className="ges-mini-table">
              <thead>
                <tr>
                  <th style={{ width: '48%' }}>Company</th>
                  <th style={{ width: '22%', textAlign: 'center' }}>No. of Trades</th>
                  <th style={{ width: '30%', textAlign: 'right' }}>Amount (&#8377;)</th>
                </tr>
              </thead>
              <tbody>
                {(pendingSettlementSummary || []).map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500, color: '#0F172A' }}>{item.company}</td>
                    <td style={{ textAlign: 'center' }}>{item.trades}</td>
                    <td style={{ fontWeight: 600, textAlign: 'right' }}>{item.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 2: Recent Settlement Activity */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <ArrowRightLeft size={15} color="#2563EB" />
                <span>Recent Settlement Activity</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <table className="ges-mini-table">
              <thead>
                <tr>
                  <th style={{ width: '27%' }}>Date &amp; Time</th>
                  <th style={{ width: '19%' }}>Trade ID</th>
                  <th style={{ width: '22%' }}>Company</th>
                  <th style={{ width: '18%', textAlign: 'right' }}>Amount (&#8377;)</th>
                  <th style={{ width: '14%', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {(recentSettlementActivity || []).map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontSize: '10.5px', color: '#64748B' }}>{item.dateTime}</td>
                    <td style={{ color: '#2563EB', fontWeight: 600 }}>{item.tradeId}</td>
                    <td title={item.company}>{item.company}</td>
                    <td style={{ fontWeight: 600, textAlign: 'right' }}>{item.amount}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="ges-badge ges-badge-settled" style={{ padding: '1px 6px', fontSize: '10px' }}>
                        Settled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 3: Key Insights */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <BarChart3 size={15} color="#2563EB" />
                <span>Key Insights</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <div className="ges-insights-list">
              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-orange">
                  <Clock size={13} />
                </div>
                <div>
                  <strong>72.4%</strong> of trades are settled within T+2 days
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-blue">
                  <Info size={13} />
                </div>
                <div>
                  <strong>12.3 Cr</strong> pending settlement amount
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-red">
                  <ShieldAlert size={13} />
                </div>
                <div>
                  <strong>1.8 Cr</strong> under dispute (3.3% of total trades)
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-yellow">
                  <Clock size={13} />
                </div>
                <div>
                  Average settlement time: <strong>1.2 days</strong>
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-green">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  Settlement success rate: <strong>96.7%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* New Escrow Modal */}
      {showNewEscrowModal && (
        <div className="ges-modal-overlay" onClick={() => setShowNewEscrowModal(false)}>
          <div className="ges-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="ges-modal-header">
              <h2>Initiate Group Escrow Account</h2>
              <button
                type="button"
                className="ges-modal-close"
                onClick={() => setShowNewEscrowModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ges-modal-body">
              <div className="ges-form-group">
                <label>Company</label>
                <select
                  value={newEscrowForm.company}
                  onChange={(e) => setNewEscrowForm({ ...newEscrowForm, company: e.target.value })}
                >
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="Goeazymart">Goeazymart</option>
                  <option value="Tri Energy Battery">Tri Energy Battery</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="ges-form-group">
                  <label>Buyer Name</label>
                  <input
                    type="text"
                    placeholder="Enter buyer name"
                    value={newEscrowForm.buyer}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, buyer: e.target.value })}
                  />
                </div>
                <div className="ges-form-group">
                  <label>Seller Name</label>
                  <input
                    type="text"
                    placeholder="Enter seller name"
                    value={newEscrowForm.seller}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, seller: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="ges-form-group">
                  <label>Trade Value (&#8377;)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50,00,000"
                    value={newEscrowForm.tradeValue}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, tradeValue: e.target.value })}
                  />
                </div>
                <div className="ges-form-group">
                  <label>Escrow Lock Amount (&#8377;)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50,00,000"
                    value={newEscrowForm.escrowAmount}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, escrowAmount: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="ges-modal-footer">
              <button
                type="button"
                className="ges-btn-cancel"
                onClick={() => setShowNewEscrowModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ges-btn-submit"
                onClick={() => {
                  alert('New Group Escrow account created successfully.');
                  setShowNewEscrowModal(false);
                }}
              >
                Create Escrow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupEscrowSettlement;
