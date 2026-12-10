import React, { useState, useEffect } from 'react';
import { 
  PieChart as PieChartIcon, 
  IndianRupee, 
  Users, 
  Layers, 
  Search, 
  Plus, 
  Download, 
  ChevronDown, 
  MoreVertical, 
  BarChart2, 
  BookOpen, 
  Receipt, 
  ArrowRight, 
  X, 
  ArrowUp 
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CapTable.css';

interface CapTableRow {
  id: number;
  initials: string;
  name: string;
  category: 'Institutional' | 'Individual' | 'Foreign';
  shareClass: string;
  shares: string;
  ownership: string;
  investedAmount: string;
  avgCost: string;
  status: 'Active' | 'Inactive';
  avatarBg: string;
  avatarColor: string;
}

interface TransactionItem {
  id: number;
  date: string;
  type: 'Issuance' | 'Transfer';
  shares: string;
  price: string;
  iconType: 'green' | 'blue' | 'orange';
}

const CapTable: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeTab, setActiveTab] = useState<'Current Cap Table' | 'Fully Diluted' | 'Investment Rounds' | 'Dilution Analysis' | 'Historical Cap Table'>('Current Cap Table');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);

  // Table Data matching user's Cap Table screenshot
  const capTableData: CapTableRow[] = [
    {
      id: 1,
      initials: 'GF',
      name: 'Green Future Fund',
      category: 'Institutional',
      shareClass: 'Equity (ES)',
      shares: '12,00,000',
      ownership: '24.0%',
      investedAmount: '12.0',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#dcfce7',
      avatarColor: '#16a34a'
    },
    {
      id: 2,
      initials: 'SV',
      name: 'Sunrise Ventures',
      category: 'Institutional',
      shareClass: 'Preference (PS)',
      shares: '10,00,000',
      ownership: '20.0%',
      investedAmount: '7.5',
      avgCost: '75',
      status: 'Active',
      avatarBg: '#cffafe',
      avatarColor: '#0891b2'
    },
    {
      id: 3,
      initials: 'GE',
      name: 'Global Energy Partners',
      category: 'Institutional',
      shareClass: 'Equity (ES)',
      shares: '7,20,000',
      ownership: '14.4%',
      investedAmount: '7.2',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#f3e8ff',
      avatarColor: '#9333ea'
    },
    {
      id: 4,
      initials: 'NC',
      name: 'Nexus Capital',
      category: 'Institutional',
      shareClass: 'Series A (A1)',
      shares: '5,00,000',
      ownership: '10.0%',
      investedAmount: '5.0',
      avgCost: '120',
      status: 'Active',
      avatarBg: '#ffe4e6',
      avatarColor: '#e11d48'
    },
    {
      id: 5,
      initials: 'SI',
      name: 'Strategic Investors',
      category: 'Institutional',
      shareClass: 'Equity (ES)',
      shares: '4,00,000',
      ownership: '8.0%',
      investedAmount: '4.0',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#e0f2fe',
      avatarColor: '#0284c7'
    },
    {
      id: 6,
      initials: 'RK',
      name: 'Ramesh Kumar',
      category: 'Individual',
      shareClass: 'Equity (ES)',
      shares: '3,00,000',
      ownership: '6.0%',
      investedAmount: '3.0',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#e0e7ff',
      avatarColor: '#4f46e5'
    },
    {
      id: 7,
      initials: 'PV',
      name: 'Priya Verma',
      category: 'Individual',
      shareClass: 'ESOP (ESOP)',
      shares: '2,50,000',
      ownership: '5.0%',
      investedAmount: '2.5',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#ede9fe',
      avatarColor: '#7c3aed'
    },
    {
      id: 8,
      initials: 'AS',
      name: 'Amit Singh',
      category: 'Individual',
      shareClass: 'Equity (ES)',
      shares: '2,00,000',
      ownership: '4.0%',
      investedAmount: '2.0',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#fce7f3',
      avatarColor: '#db2777'
    },
    {
      id: 9,
      initials: 'MR',
      name: 'Meera Reddy',
      category: 'Individual',
      shareClass: 'Equity (ES)',
      shares: '1,50,000',
      ownership: '3.0%',
      investedAmount: '1.5',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#d1fae5',
      avatarColor: '#059669'
    },
    {
      id: 10,
      initials: 'DB',
      name: 'David Brown',
      category: 'Foreign',
      shareClass: 'Equity (ES)',
      shares: '1,30,000',
      ownership: '2.6%',
      investedAmount: '1.3',
      avgCost: '100',
      status: 'Active',
      avatarBg: '#ccfbf1',
      avatarColor: '#0d9488'
    }
  ];

  // Recent Transactions List matching screenshot
  const recentTransactions: TransactionItem[] = [
    {
      id: 1,
      date: '10 Sep 2026',
      type: 'Issuance',
      shares: '2,50,000',
      price: '100',
      iconType: 'green'
    },
    {
      id: 2,
      date: '05 Sep 2026',
      type: 'Transfer',
      shares: '50,000',
      price: '100',
      iconType: 'blue'
    },
    {
      id: 3,
      date: '01 Sep 2026',
      type: 'Issuance',
      shares: '1,00,000',
      price: '75',
      iconType: 'orange'
    },
    {
      id: 4,
      date: '25 Aug 2026',
      type: 'Transfer',
      shares: '30,000',
      price: '100',
      iconType: 'blue'
    },
    {
      id: 5,
      date: '20 Aug 2026',
      type: 'Issuance',
      shares: '5,00,000',
      price: '120',
      iconType: 'green'
    }
  ];

  const mapCapTableRow = (row: any): CapTableRow => ({
    id: row.number || Number(row.id) || 1,
    initials: row.initials || 'SH',
    name: row.shareholderName || row.name || '',
    category: (row.category || 'Institutional') as any,
    shareClass: row.shareClass || 'Equity - A',
    shares: row.noOfShares || row.shares || '1,00,000',
    ownership: row.ownershipPercentage || row.ownership || '5.0%',
    investedAmount: row.investedAmountCr || row.investedAmount || '₹ 5.0 Cr',
    avgCost: row.avgCost || '₹ 100',
    status: (row.status || 'Active') as any,
    avatarBg: row.avatarBg || '#eff6ff',
    avatarColor: row.avatarColor || '#3b82f6'
  });

  const [capTableState, setCapTableState] = useState<CapTableRow[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCapTable(selectedSubsidiary).then((data: any) => {
      const items = data?.capTableRows || data?.shareholders;
      if (isMounted && items && Array.isArray(items)) {
        setCapTableState(items.map(mapCapTableRow));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Filtered rows
  const filteredRows = capTableState.filter(row => {
    if (!searchQuery) return true;
    const q = (searchQuery || '').toLowerCase();
    return (
      (row.name || (row as any).shareholderName || '')?.toLowerCase().includes(q) ||
      (row.category || '')?.toLowerCase().includes(q) ||
      (row.shareClass || '')?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="captable-container">
      {/* Top Universal Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration" 
      />

      {/* Main Page Content */}
      <div className="captable-content">
        {/* Title Row */}
        <div className="ct-header-row">
          <div className="ct-title-area">
            <h1>Cap Table</h1>
            <p>Complete shareholding structure, ownership, dilution and investment history.</p>
          </div>

          <div className="ct-actions-area">
            <button className="ct-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} color="#64748b" />
            </button>

            <div className="ct-status-pill">
              <span className="ct-dot-green"></span>
              <span>Active</span>
              <ChevronDown size={12} color="#15803d" />
            </div>

            <button 
              className="btn-add-transaction" 
              type="button"
              onClick={() => setIsAddTxModalOpen(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Transaction</span>
            </button>

            <button className="btn-export" type="button">
              <Download size={14} color="#475569" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="ct-kpi-row">
          {/* Total Shares */}
          <div className="ct-kpi-card card-blue">
            <div className="ct-kpi-icon-box blue">
              <PieChartIcon size={22} color="#2563eb" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Shares</span>
              <span className="ct-kpi-value">50,00,000</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+12%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Total Equity Value */}
          <div className="ct-kpi-card card-green">
            <div className="ct-kpi-icon-box green">
              <IndianRupee size={22} color="#16a34a" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Equity Value</span>
              <span className="ct-kpi-value">₹ 50.0 Cr</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+18%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Total Shareholders */}
          <div className="ct-kpi-card card-rose">
            <div className="ct-kpi-icon-box rose">
              <Users size={22} color="#e11d48" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Total Shareholders</span>
              <span className="ct-kpi-value">12</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+20%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Share Classes */}
          <div className="ct-kpi-card card-indigo">
            <div className="ct-kpi-icon-box indigo">
              <Layers size={22} color="#2563eb" />
            </div>
            <div className="ct-kpi-info">
              <span className="ct-kpi-title">Share Classes</span>
              <span className="ct-kpi-value">4</span>
              <div className="ct-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Row Unified Grid matching Screenshot 1 Exactly */}
        <div className="captable-dashboard-grid">
          {/* ================= ROW 1: Cap Table & Shareholding Summary ================= */}
          <div className="ct-grid-row ct-grid-row-1">
            {/* Cap Table Card (Left) */}
            <div className="ct-card ct-table-card">
              {/* Card Header with Tabs and Search/Filter */}
              <div className="ct-card-header">
                <div className="ct-tabs-nav">
                  {(['Current Cap Table', 'Fully Diluted', 'Investment Rounds', 'Dilution Analysis', 'Historical Cap Table'] as const).map(tab => (
                    <button
                      key={tab}
                      type="button"
                      className={`ct-tab-item ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="ct-table-controls">
                  <div className="ct-search-box">
                    <Search size={14} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search shareholder, investor..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Table Wrapper */}
              <div className="ct-table-wrapper">
                <table className="ct-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '28px', textAlign: 'center' }}>#</th>
                      <th>Shareholder Name</th>
                      <th>Category</th>
                      <th>Share Class</th>
                      <th>No. of Shares</th>
                      <th>Ownership (%)</th>
                      <th>Invested Amount (₹ Cr)</th>
                      <th>Avg. Cost (₹)</th>
                      <th>Status</th>
                      <th style={{ width: '26px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No shareholders found
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row) => (
                        <tr key={row.id}>
                          <td className="ct-col-num" style={{ textAlign: 'center' }}>{row.id}</td>
                          <td>
                            <div className="ct-shareholder-cell">
                              <div 
                                className="ct-avatar" 
                                style={{ backgroundColor: row.avatarBg, color: row.avatarColor }}
                              >
                                {row.initials}
                              </div>
                              <span className="ct-shareholder-name">{row.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`ct-badge-cat ${(row.category || '').toLowerCase()}`}>
                              {row.category}
                            </span>
                          </td>
                          <td>{row.shareClass}</td>
                          <td style={{ fontWeight: 500 }}>{row.shares}</td>
                          <td style={{ fontWeight: 500 }}>{row.ownership}</td>
                          <td style={{ fontWeight: 500 }}>{row.investedAmount}</td>
                          <td style={{ fontWeight: 500 }}>{row.avgCost}</td>
                          <td>
                            <span className="ct-badge-status active">
                              Active
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="ct-action-btn" type="button" title="Actions">
                              <MoreVertical size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination */}
              <div className="ct-table-footer">
                <span>Showing {filteredRows.length === 0 ? 0 : 1} to {filteredRows.length} of {capTableState.length} shareholders</span>
                <div className="ct-pagination-group">
                  <div className="ct-pagination-controls">
                    <button 
                      className="ct-page-btn" 
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                    >
                      &lt;
                    </button>
                    <button 
                      className={`ct-page-btn ${currentPage === 1 ? 'active' : ''}`}
                      type="button"
                      onClick={() => setCurrentPage(1)}
                    >
                      1
                    </button>
                    <button 
                      className={`ct-page-btn ${currentPage === 2 ? 'active' : ''}`}
                      type="button"
                      onClick={() => setCurrentPage(2)}
                    >
                      2
                    </button>
                    <button 
                      className="ct-page-btn" 
                      type="button"
                      disabled={currentPage === 2}
                      onClick={() => setCurrentPage(2)}
                    >
                      &gt;
                    </button>
                  </div>

                  <select className="ct-page-size-select" defaultValue="10">
                    <option value="10">10 / page</option>
                    <option value="20">20 / page</option>
                    <option value="50">50 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column of Row 1: Two separate stacked cards matching Image 1 */}
            <div className="ct-right-stack-col">
              {/* Card 1: Shareholding Summary */}
              <div className="ct-card ct-summary-card">
                <h3 className="ct-summary-title">Shareholding Summary</h3>
                
                <div className="ct-summary-donut-area">
                  <div className="ct-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Circumference = 2 * PI * 40 ≈ 251.327 */}
                      {/* 1. Green Future Fund: 24.0% = 60.32 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#2563eb"
                        strokeWidth="18"
                        strokeDasharray="60.32 191.01"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Sunrise Ventures: 20.0% = 50.27 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="18"
                        strokeDasharray="50.27 201.06"
                        strokeDashoffset="-60.32"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Global Energy Partners: 14.4% = 36.19 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#c084fc"
                        strokeWidth="18"
                        strokeDasharray="36.19 215.14"
                        strokeDashoffset="-110.59"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 4. Nexus Capital: 10.0% = 25.13 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#eab308"
                        strokeWidth="18"
                        strokeDasharray="25.13 226.2"
                        strokeDashoffset="-146.78"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 5. Strategic Investors: 8.0% = 20.11 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f97316"
                        strokeWidth="18"
                        strokeDasharray="20.11 231.22"
                        strokeDashoffset="-171.91"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 6. Others: 23.6% = 59.31 */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#fbbf24"
                        strokeWidth="18"
                        strokeDasharray="59.31 192.02"
                        strokeDashoffset="-192.02"
                        transform="rotate(-90 60 60)"
                      />
                      {/* Center Text */}
                      <text x="60" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                        50,00,000
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#64748b">
                        Total Shares
                      </text>
                    </svg>
                  </div>

                  <div className="ct-donut-legend-col">
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        <span>Green Future Fund</span>
                      </div>
                      <span className="ct-legend-val">24.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                        <span>Sunrise Ventures</span>
                      </div>
                      <span className="ct-legend-val">20.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#c084fc' }}></span>
                        <span>Global Energy Partners</span>
                      </div>
                      <span className="ct-legend-val">14.4%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#eab308' }}></span>
                        <span>Nexus Capital</span>
                      </div>
                      <span className="ct-legend-val">10.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                        <span>Strategic investors</span>
                      </div>
                      <span className="ct-legend-val">8.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                        <span>Others</span>
                      </div>
                      <span className="ct-legend-val">23.6%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Key Information (Separate Card!) */}
              <div className="ct-card ct-keyinfo-card">
                <div className="ct-keyinfo-header">
                  <BookOpen size={16} color="#2563eb" />
                  <h4>Key Information</h4>
                </div>

                <div className="ct-keyinfo-list">
                  <div className="ct-keyinfo-row">
                    <span>Authorized Capital</span>
                    <span className="ct-keyinfo-val">₹ 500.00 Cr</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Issued Capital</span>
                    <span className="ct-keyinfo-val">₹ 50.00 Cr</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Paid-up Capital</span>
                    <span className="ct-keyinfo-val">₹ 32.50 Cr</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Total Shares</span>
                    <span className="ct-keyinfo-val">50,00,000</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Face Value</span>
                    <span className="ct-keyinfo-val">₹ 10</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Share Classes</span>
                    <span className="ct-keyinfo-val">4</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Shareholders</span>
                    <span className="ct-keyinfo-val">12</span>
                  </div>
                  <div className="ct-keyinfo-row">
                    <span>Last Updated</span>
                    <span className="ct-keyinfo-val">10 Sep 2026</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= ROW 2: Bottom 3 Charts & Recent Transactions ================= */}
          <div className="ct-grid-row ct-grid-row-2">
            {/* Bottom 3 Charts (Left) */}
            <div className="ct-bottom-charts-group">
              {/* Chart 1: Ownership by Share Class */}
              <div className="ct-card ct-chart-card">
                <div className="ct-chart-header">
                  <div className="ct-chart-icon-badge">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <h3>Ownership by Share Class</h3>
                </div>
                <div className="ct-donut-container">
                  <div className="ct-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* Donut Segments matching Screenshot 1 */}
                      {/* 1. Yellow: ESOP 10.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="18"
                        strokeDasharray="25.13 226.2"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Coral: Series A 10.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f43f5e"
                        strokeWidth="18"
                        strokeDasharray="25.13 226.2"
                        strokeDashoffset="-25.13"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Purple: Equity Shares 60.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#8b5cf6"
                        strokeWidth="18"
                        strokeDasharray="150.8 100.53"
                        strokeDashoffset="-50.26"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 4. Teal: Preference Shares 20.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="18"
                        strokeDasharray="50.27 201.06"
                        strokeDashoffset="-201.06"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                        50,00,000
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#64748b">
                        Total Shares
                      </text>
                    </svg>
                  </div>

                  <div className="ct-donut-legend-col">
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        <span>Equity Shares (ES)</span>
                      </div>
                      <span className="ct-legend-val">60.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                        <span>Preference Shares (PS)</span>
                      </div>
                      <span className="ct-legend-val">20.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                        <span>ESOP (ESOP)</span>
                      </div>
                      <span className="ct-legend-val">10.0%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#f43f5e' }}></span>
                        <span>Series A Preference (A1)</span>
                      </div>
                      <span className="ct-legend-val">10.0%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart 2: Ownership by Category */}
              <div className="ct-card ct-chart-card">
                <div className="ct-chart-header">
                  <div className="ct-chart-icon-badge">
                    <PieChartIcon size={12} color="#ffffff" />
                  </div>
                  <h3>Ownership by Category</h3>
                </div>
                <div className="ct-donut-container">
                  <div className="ct-donut-svg-wrapper">
                    <svg viewBox="0 0 120 120">
                      {/* 1. Orange: Foreign 3.0% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#f97316"
                        strokeWidth="18"
                        strokeDasharray="7.54 243.79"
                        strokeDashoffset="0"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2. Blue: Individual 20.6% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#2563eb"
                        strokeWidth="18"
                        strokeDasharray="51.77 199.56"
                        strokeDashoffset="-7.54"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 3. Purple: Institutional 76.4% */}
                      <circle
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke="#8b5cf6"
                        strokeWidth="18"
                        strokeDasharray="192.01 59.32"
                        strokeDashoffset="-59.31"
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                        50,00,000
                      </text>
                      <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#64748b">
                        Total Shares
                      </text>
                    </svg>
                  </div>

                  <div className="ct-donut-legend-col">
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        <span>Institutional</span>
                      </div>
                      <span className="ct-legend-val">76.4%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#8b5cf6' }}></span>
                        <span>Individual</span>
                      </div>
                      <span className="ct-legend-val">20.6%</span>
                    </div>
                    <div className="ct-legend-row">
                      <div className="ct-legend-label">
                        <span className="ct-legend-dot" style={{ backgroundColor: '#f97316' }}></span>
                        <span>Foreign</span>
                      </div>
                      <span className="ct-legend-val">3.0%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart 3: Investment vs Ownership */}
              <div className="ct-card ct-chart-card">
                <div className="ct-chart-header">
                  <div className="ct-chart-icon-badge">
                    <BarChart2 size={12} color="#ffffff" />
                  </div>
                  <h3>Investment vs Ownership</h3>
                </div>
                <div className="ct-combo-chart-wrapper">
                  <svg className="ct-combo-chart-svg" viewBox="0 0 320 135">
                    <line x1="28" y1="18" x2="285" y2="18" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="39" x2="285" y2="39" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="60" x2="285" y2="60" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="81" x2="285" y2="81" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="28" y1="102" x2="285" y2="102" stroke="#e2e8f0" />

                    <text x="24" y="21" textAnchor="end" fontSize="7.5" fill="#64748b">16</text>
                    <text x="24" y="42" textAnchor="end" fontSize="7.5" fill="#64748b">12</text>
                    <text x="24" y="63" textAnchor="end" fontSize="7.5" fill="#64748b">8</text>
                    <text x="24" y="84" textAnchor="end" fontSize="7.5" fill="#64748b">4</text>
                    <text x="24" y="105" textAnchor="end" fontSize="7.5" fill="#64748b">0</text>
                    
                    <text x="10" y="60" textAnchor="middle" fontSize="6.5" fill="#64748b" transform="rotate(-90 10 60)">
                      Investment (₹ Cr)
                    </text>

                    <text x="289" y="21" textAnchor="start" fontSize="7.5" fill="#64748b">40%</text>
                    <text x="289" y="42" textAnchor="start" fontSize="7.5" fill="#64748b">30%</text>
                    <text x="289" y="63" textAnchor="start" fontSize="7.5" fill="#64748b">20%</text>
                    <text x="289" y="84" textAnchor="start" fontSize="7.5" fill="#64748b">10%</text>
                    <text x="289" y="105" textAnchor="start" fontSize="7.5" fill="#64748b">0%</text>

                    <text x="312" y="60" textAnchor="middle" fontSize="6.5" fill="#64748b" transform="rotate(90 312 60)">
                      Ownership (%)
                    </text>

                    {/* Bars */}
                    <rect x="44" y="39" width="16" height="63" rx="2" fill="#60a5fa" />
                    <rect x="85" y="62.5" width="16" height="39.5" rx="2" fill="#60a5fa" />
                    <rect x="126" y="64" width="16" height="38" rx="2" fill="#60a5fa" />
                    <rect x="167" y="75.7" width="16" height="26.3" rx="2" fill="#60a5fa" />
                    <rect x="208" y="81" width="16" height="21" rx="2" fill="#60a5fa" />
                    <rect x="249" y="90" width="16" height="12" rx="2" fill="#60a5fa" />

                    {/* Line */}
                    <path
                      d="M 52,51.6 L 93,60 L 134,71.7 L 175,81 L 216,85.2 L 257,92.3"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />

                    <circle cx="52" cy="51.6" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="93" cy="60" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="134" cy="71.7" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="175" cy="81" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="216" cy="85.2" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="257" cy="92.3" r="3" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />

                    <text x="52" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">GF Fund</text>
                    <text x="93" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">Sunrise</text>
                    <text x="134" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">Global</text>
                    <text x="175" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">Nexus</text>
                    <text x="216" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">Strategic</text>
                    <text x="257" y="114" textAnchor="middle" fontSize="7.5" fill="#64748b">Others</text>
                  </svg>

                  <div className="ct-combo-legend">
                    <div className="ct-combo-legend-item">
                      <span className="ct-legend-box"></span>
                      <span>Investment (₹ Cr)</span>
                    </div>
                    <div className="ct-combo-legend-item">
                      <span className="ct-legend-dot-orange"></span>
                      <span>Ownership %</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Transactions Card (Right of Row 2) */}
            <div className="ct-card ct-transactions-card">
              <div className="ct-tx-header">
                <div className="ct-tx-title-group">
                  <div className="ct-chart-icon-badge">
                    <Receipt size={12} color="#ffffff" />
                  </div>
                  <h4>Recent Transactions</h4>
                </div>
                <button className="ct-tx-view-all" type="button">View All</button>
              </div>

              <table className="ct-tx-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Shares</th>
                    <th>Price (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div className="ct-tx-date-cell">
                          <span className={`ct-tx-icon-circle ${tx.iconType}`}>
                            {tx.type === 'Issuance' ? (
                              <Plus size={10} strokeWidth={2.5} />
                            ) : (
                              <ArrowRight size={10} strokeWidth={2.5} />
                            )}
                          </span>
                          <span>{tx.date}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`ct-badge-tx ${(tx.type || '').toLowerCase()}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{tx.shares}</td>
                      <td style={{ fontWeight: 500 }}>{tx.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {isAddTxModalOpen && (
        <div className="ct-modal-backdrop" onClick={() => setIsAddTxModalOpen(false)}>
          <div className="ct-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ct-modal-header">
              <h3>Add New Transaction</h3>
              <button 
                className="ct-modal-close" 
                type="button" 
                onClick={() => setIsAddTxModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="ct-modal-body">
              <div className="ct-form-group">
                <label>Transaction Type</label>
                <select defaultValue="Issuance">
                  <option value="Issuance">Issuance</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Buyback">Buyback</option>
                </select>
              </div>
              <div className="ct-form-group">
                <label>Shareholder / Investor Name</label>
                <input type="text" placeholder="e.g. Green Future Fund" />
              </div>
              <div className="ct-form-group">
                <label>Share Class</label>
                <select defaultValue="Equity (ES)">
                  <option value="Equity (ES)">Equity (ES)</option>
                  <option value="Preference (PS)">Preference (PS)</option>
                  <option value="Series A (A1)">Series A (A1)</option>
                  <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                </select>
              </div>
              <div className="ct-form-group">
                <label>No. of Shares</label>
                <input type="text" placeholder="e.g. 1,00,000" />
              </div>
              <div className="ct-form-group">
                <label>Price per Share (₹)</label>
                <input type="text" placeholder="e.g. 100" />
              </div>
            </div>
            <div className="ct-modal-footer">
              <button 
                className="btn-secondary" 
                type="button" 
                onClick={() => setIsAddTxModalOpen(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                type="button" 
                onClick={() => setIsAddTxModalOpen(false)}
              >
                Save Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CapTable;
