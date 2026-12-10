import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  X,
  PieChart as PieChartIcon, 
  BarChart2, 
  Users, 
  User, 
  Briefcase, 
  ArrowUp, 
  FileText,
  Edit3,
  Check,
  ExternalLink
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/Shareholders.css';

interface ShareholderItem {
  id: number;
  initials: string;
  name: string;
  category: 'Institutional' | 'Individual' | 'Foreign';
  type: string;
  shares: string;
  sharesNum: number;
  ownership: string;
  ownershipNum: number;
  investment: string;
  status: 'Active' | 'Inactive';
  avatarBg: string;
  // Detail card fields
  pan: string;
  country: string;
  address: string;
  contactPerson: string;
  email: string;
  phone: string;
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  lastUpdated: string;
}

const Shareholders = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeFilterTab, setActiveFilterTab] = useState<'All' | 'Institutional' | 'Individual' | 'Foreign'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShareholderId, setSelectedShareholderId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'Overview' | 'Holdings' | 'Documents' | 'History'>('Overview');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Shareholders data - exact match to user screenshot
  const shareholdersList: ShareholderItem[] = [
    {
      id: 1,
      initials: 'GF',
      name: 'Green Future Fund',
      category: 'Institutional',
      type: 'VC Fund',
      shares: '12,00,000',
      sharesNum: 1200000,
      ownership: '24.0%',
      ownershipNum: 24.0,
      investment: '12.0',
      status: 'Active',
      avatarBg: '#60a5fa',
      pan: 'AAACG1234D',
      country: 'India',
      address: 'Unit 501, Capital Tower, Bandra Kurla Complex, Mumbai, Maharashtra - 400051',
      contactPerson: 'Rahul Mehta',
      email: 'rahul@greenfuturefund.in',
      phone: '+91 98765 43210',
      kycStatus: 'Verified',
      lastUpdated: '10 Sep 2026'
    },
    {
      id: 2,
      initials: 'SV',
      name: 'Sunrise Ventures',
      category: 'Institutional',
      type: 'PE Fund',
      shares: '8,00,000',
      sharesNum: 800000,
      ownership: '16.0%',
      ownershipNum: 16.0,
      investment: '8.0',
      status: 'Active',
      avatarBg: '#2dd4bf',
      pan: 'AABCS5678E',
      country: 'India',
      address: '12th Floor, World Trade Tower, Barakhamba Road, New Delhi - 110001',
      contactPerson: '',
      email: 'vikram@sunriseventures.in',
      phone: '+91 98111 22334',
      kycStatus: 'Verified',
      lastUpdated: '12 Sep 2026'
    },
    {
      id: 3,
      initials: 'GE',
      name: 'Global Energy Partners',
      category: 'Institutional',
      type: 'Strategic',
      shares: '7,20,000',
      sharesNum: 720000,
      ownership: '14.4%',
      ownershipNum: 14.4,
      investment: '7.2',
      status: 'Active',
      avatarBg: '#c084fc',
      pan: 'AAACG9012F',
      country: 'Singapore',
      address: '10 Marina Boulevard, Marina Bay Financial Centre, Singapore - 018983',
      contactPerson: 'David Tan',
      email: 'dtan@globalenergy.sg',
      phone: '+65 6789 0123',
      kycStatus: 'Verified',
      lastUpdated: '15 Sep 2026'
    },
    {
      id: 4,
      initials: 'NC',
      name: 'Nexus Capital',
      category: 'Institutional',
      type: 'PE Fund',
      shares: '5,00,000',
      sharesNum: 500000,
      ownership: '10.0%',
      ownershipNum: 10.0,
      investment: '5.0',
      status: 'Active',
      avatarBg: '#fb7185',
      pan: 'AAACN3456G',
      country: 'India',
      address: '802, Express Towers, Nariman Point, Mumbai, Maharashtra - 400021',
      contactPerson: 'Priya Sen',
      email: 'priya@nexuscap.in',
      phone: '+91 98222 33445',
      kycStatus: 'Verified',
      lastUpdated: '18 Sep 2026'
    },
    {
      id: 5,
      initials: 'SI',
      name: 'Strategic Investors',
      category: 'Institutional',
      type: 'Corporate',
      shares: '4,00,000',
      sharesNum: 400000,
      ownership: '8.0%',
      ownershipNum: 8.0,
      investment: '4.0',
      status: 'Active',
      avatarBg: '#38bdf8',
      pan: 'AAACS7890H',
      country: 'India',
      address: 'Level 4, UB City, Vittal Mallya Road, Bengaluru, Karnataka - 560001',
      contactPerson: 'Ananya Rao',
      email: 'ananya@strategicinv.in',
      phone: '+91 98333 44556',
      kycStatus: 'Verified',
      lastUpdated: '20 Sep 2026'
    },
    {
      id: 6,
      initials: 'RK',
      name: 'Ramesh Kumar',
      category: 'Individual',
      type: 'Promoter',
      shares: '3,00,000',
      sharesNum: 300000,
      ownership: '6.0%',
      ownershipNum: 6.0,
      investment: '3.0',
      status: 'Active',
      avatarBg: '#818cf8',
      pan: 'ABRPK1234K',
      country: 'India',
      address: 'Bungalow 14, Road No. 10, Jubilee Hills, Hyderabad, Telangana - 500033',
      contactPerson: 'Ramesh Kumar',
      email: 'ramesh.kumar@atirath.com',
      phone: '+91 98444 55667',
      kycStatus: 'Verified',
      lastUpdated: '22 Sep 2026'
    },
    {
      id: 7,
      initials: 'PV',
      name: 'Priya Verma',
      category: 'Individual',
      type: 'Individual',
      shares: '2,50,000',
      sharesNum: 250000,
      ownership: '5.0%',
      ownershipNum: 5.0,
      investment: '2.5',
      status: 'Active',
      avatarBg: '#a78bfa',
      pan: 'ABVPP5678L',
      country: 'India',
      address: 'Flat 402, Lotus Court, Koregaon Park, Pune, Maharashtra - 411001',
      contactPerson: 'Priya Verma',
      email: 'priya.verma@gmail.com',
      phone: '+91 98555 66778',
      kycStatus: 'Verified',
      lastUpdated: '24 Sep 2026'
    },
    {
      id: 8,
      initials: 'AS',
      name: 'Amit Singh',
      category: 'Individual',
      type: 'Individual',
      shares: '2,00,000',
      sharesNum: 200000,
      ownership: '4.0%',
      ownershipNum: 4.0,
      investment: '2.0',
      status: 'Active',
      avatarBg: '#e879f9',
      pan: 'ABCSA9012M',
      country: 'India',
      address: '5B, Golf Links, New Delhi - 110003',
      contactPerson: 'Amit Singh',
      email: 'amit.singh@outlook.com',
      phone: '+91 98666 77889',
      kycStatus: 'Verified',
      lastUpdated: '25 Sep 2026'
    },
    {
      id: 9,
      initials: 'MR',
      name: 'Meera Reddy',
      category: 'Individual',
      type: 'Individual',
      shares: '1,50,000',
      sharesNum: 150000,
      ownership: '3.0%',
      ownershipNum: 3.0,
      investment: '1.5',
      status: 'Active',
      avatarBg: '#34d399',
      pan: 'ABMPR3456N',
      country: 'India',
      address: 'Villa 22, Palm Meadows, Whitefield, Bengaluru, Karnataka - 560066',
      contactPerson: 'Meera Reddy',
      email: 'meera.reddy@gmail.com',
      phone: '+91 98777 88990',
      kycStatus: 'Verified',
      lastUpdated: '26 Sep 2026'
    },
    {
      id: 10,
      initials: 'DB',
      name: 'David Brown',
      category: 'Foreign',
      type: 'Individual',
      shares: '1,30,000',
      sharesNum: 130000,
      ownership: '2.6%',
      ownershipNum: 2.6,
      investment: '1.3',
      status: 'Active',
      avatarBg: '#2dd4bf',
      pan: 'FBXDB7890P',
      country: 'United Kingdom',
      address: '24 Berkeley Square, Mayfair, London W1J 6HE, United Kingdom',
      contactPerson: 'David Brown',
      email: 'david.brown@ukinvest.co.uk',
      phone: '+44 20 7946 0912',
      kycStatus: 'Verified',
      lastUpdated: '28 Sep 2026'
    }
  ];

  const mapShareholder = (s: any): ShareholderItem => ({
    id: s.number || Number(s.id) || 1,
    initials: s.initials || 'SH',
    name: s.shareholderName || s.name || '',
    category: (s.category || 'Institutional') as any,
    type: s.type || 'Corporate',
    shares: s.noOfShares || s.shares || '1,00,000',
    sharesNum: parseInt(String(s.noOfShares || s.shares || '100000').replace(/,/g, ''), 10) || 100000,
    ownership: s.ownershipPercentage || s.ownership || '5.0%',
    ownershipNum: parseFloat(String(s.ownershipPercentage || s.ownership || '5.0').replace('%', '')) || 5.0,
    investment: s.investmentCr || s.investment || '5.0',
    status: (s.status || 'Active') as any,
    avatarBg: s.avatarBg || '#3b82f6',
    pan: s.pan || 'AAACS1234K',
    country: s.country || 'India',
    address: s.address || 'Hyderabad, Telangana - 500081',
    contactPerson: s.contactPerson || s.shareholderName || s.name || 'Managing Director',
    email: s.email || `${(s.shareholderName || s.name || 'investor').toLowerCase().replace(/\s+/g, '.')}@capital.com`,
    phone: s.phone || '+91 98765 43210',
    kycStatus: (s.kycStatus || 'Verified') as any,
    lastUpdated: s.lastUpdated || 'Today'
  });

  const [shareholdersListState, setShareholdersListState] = useState<ShareholderItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareholders(selectedSubsidiary, searchQuery).then((data: any) => {
      if (isMounted && data?.shareholders) {
        setShareholdersListState(data.shareholders.map(mapShareholder));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary, searchQuery]);

  // Currently selected shareholder for details view
  const activeShareholder = (shareholdersListState && shareholdersListState.find(s => s.id === selectedShareholderId)) || shareholdersListState[0] || ({} as ShareholderItem);

  // Filtering logic
  const filteredList = (shareholdersListState || []).filter(item => {
    if (activeFilterTab !== 'All' && item.category !== activeFilterTab) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = (searchQuery || '').toLowerCase();
      return (
        (item.name || (item as any).shareholderName || '')?.toLowerCase().includes(q) ||
        (item.pan || '')?.toLowerCase().includes(q) ||
        (item.category || '')?.toLowerCase().includes(q) ||
        (item.type || '')?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleRowClick = (shareholder: ShareholderItem) => {
    setSelectedShareholderId(shareholder.id);
    setIsDetailsOpen(true);
  };

  return (
    <div className="shareholders-container">
      {/* Top Header */}
      <Header />

      {/* Main Content Area */}
      <div className="shareholders-content">
        {/* Title Section */}
        <div className="sh-header-row">
          <div className="sh-title-area">
            <h1>Shareholders</h1>
            <p>View and manage all shareholders, their holdings, categories and related information.</p>
          </div>

          <div className="sh-actions-area">
            <button className="sh-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} color="#64748b" />
            </button>

            <div className="sh-status-pill">
              <span className="sh-dot-green"></span>
              <span>Active</span>
              <ChevronDown size={12} color="#15803d" />
            </div>

            <button className="btn-add-shareholder" type="button">
              <Plus size={15} strokeWidth={2.5} />
              <span>Add Shareholder</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards in a Row */}
        <div className="sh-kpi-row">
          {/* Total Shareholders */}
          <div className="sh-kpi-card card-blue">
            <div className="sh-kpi-icon-box blue">
              <Users size={22} color="#2563eb" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Total Shareholders</span>
              <span className="sh-kpi-value">12</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+20%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Institutional Investors */}
          <div className="sh-kpi-card card-green">
            <div className="sh-kpi-icon-box green">
              <User size={22} color="#16a34a" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Institutional Investors</span>
              <span className="sh-kpi-value">5</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+25%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Individual Investors */}
          <div className="sh-kpi-card card-purple">
            <div className="sh-kpi-icon-box purple">
              <Briefcase size={22} color="#9333ea" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Individual Investors</span>
              <span className="sh-kpi-value">6</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+20%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Foreign Investors */}
          <div className="sh-kpi-card card-amber">
            <div className="sh-kpi-icon-box amber">
              <PieChartIcon size={22} color="#d97706" />
            </div>
            <div className="sh-kpi-info">
              <span className="sh-kpi-title">Foreign Investors</span>
              <span className="sh-kpi-value">1</span>
              <div className="sh-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.8} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Section: Table Card (Left) + Shareholder Details Card (Right - Equal Height to Table) */}
        <div className="sh-top-section">
          {/* Table Card */}
          <div className="sh-table-card">
            {/* Filter Tabs + Search + Filter Button */}
            <div className="sh-table-header-bar">
              <div className="sh-filter-tabs">
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('All')}
                >
                  All Shareholders (12)
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Institutional' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Institutional')}
                >
                  Institutional (5)
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Individual' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Individual')}
                >
                  Individual (6)
                </button>
                <button
                  type="button"
                  className={`sh-tab-btn ${activeFilterTab === 'Foreign' ? 'active' : ''}`}
                  onClick={() => setActiveFilterTab('Foreign')}
                >
                  Foreign (1)
                </button>
              </div>

              <div className="sh-search-filter-wrap">
                <div className="sh-search-box">
                  <Search size={13} color="#94a3b8" />
                  <input 
                    type="text" 
                    placeholder="Search by name, PAN, category..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Data Table - Checkbox column removed as requested */}
            <div className="sh-table-wrapper">
              <table className="sh-table">
                <thead>
                  <tr>
                    <th style={{ width: '36px', textAlign: 'center' }}>#</th>
                    <th style={{ minWidth: '160px' }}>Shareholder Name</th>
                    <th style={{ width: '95px' }}>Category</th>
                    <th style={{ width: '85px' }}>Type</th>
                    <th style={{ width: '95px' }}>No. of Shares</th>
                    <th style={{ width: '90px' }}>Ownership (%)</th>
                    <th style={{ width: '105px' }}>Investment (₹ Cr)</th>
                    <th style={{ width: '75px', textAlign: 'center' }}>Status</th>
                    <th style={{ width: '40px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No shareholders found
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((item, index) => {
                      const isSelected = selectedShareholderId === item.id && isDetailsOpen;

                      return (
                        <tr 
                          key={item.id} 
                          className={isSelected ? 'selected-row' : ''}
                          onClick={() => handleRowClick(item)}
                          title="Click to view shareholder details"
                        >
                          <td style={{ textAlign: 'center', color: '#64748b' }}>
                            {index + 1}
                          </td>
                          <td>
                            <div className="sh-name-cell">
                              <span 
                                className="sh-avatar" 
                                style={{ backgroundColor: item.avatarBg }}
                              >
                                {item.initials}
                              </span>
                              <span className="sh-name-text" title={item.name}>
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`sh-cat-badge cat-${(item.category || '').toLowerCase()}`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="sh-type-text">{item.type}</td>
                          <td className="sh-number-cell">{item.shares}</td>
                          <td className="sh-number-cell">{item.ownership}</td>
                          <td className="sh-number-cell">{item.investment}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="sh-status-badge active">
                              Active
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }} onClick={(e) => { e.stopPropagation(); handleRowClick(item); }}>
                            <button className="sh-action-btn" type="button" title="More options">
                              <MoreVertical size={14} color="#64748b" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer: Pagination & Per Page */}
            <div className="sh-table-footer">
              <span className="sh-footer-info">
                Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of {shareholdersList.length} shareholders
              </span>
              
              <div className="sh-pagination-wrap">
                <div className="sh-pagination">
                  <button className="sh-page-nav" disabled>&lt;</button>
                  <button className={`sh-page-num ${currentPage === 1 ? 'active' : ''}`} onClick={() => setCurrentPage(1)}>1</button>
                  <button className={`sh-page-num ${currentPage === 2 ? 'active' : ''}`} onClick={() => setCurrentPage(2)}>2</button>
                  <button className="sh-page-nav">&gt;</button>
                </div>

                <div className="sh-per-page-select">
                  <span>10 / page</span>
                  <ChevronDown size={13} color="#64748b" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Shareholder Details Card - Slide in when clicked & Equal Height */}
          {isDetailsOpen && activeShareholder && (
            <div className="sh-details-right" key={activeShareholder.id}>
              {/* Header with Title and Close X button */}
              <div className="sh-details-header">
                <h3>Shareholder Details</h3>
                <button 
                  type="button" 
                  className="sh-close-btn"
                  onClick={() => setIsDetailsOpen(false)}
                  title="Close details"
                >
                  <X size={15} color="#64748b" />
                </button>
              </div>

              {/* Profile Card Header */}
              <div className="sh-profile-section">
                <div className="sh-profile-top">
                  <div className="sh-profile-avatar" style={{ backgroundColor: activeShareholder.avatarBg }}>
                    {activeShareholder.initials}
                  </div>
                  <div className="sh-profile-info">
                    <div className="sh-name-row">
                      <h4>{activeShareholder.name}</h4>
                      <span className="sh-active-pill">
                        <span className="sh-active-dot"></span>
                        Active
                      </span>
                    </div>
                    <div className="sh-sub-badges">
                      <span className="sh-sub-badge primary">
                        {activeShareholder.category === 'Institutional' ? 'Institutional Investor' : `${activeShareholder.category} Investor`}
                      </span>
                      <span className="sh-sub-badge secondary">
                        {activeShareholder.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Tabs */}
              <div className="sh-details-tabs">
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Overview' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Overview')}
                >
                  Overview
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Holdings' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Holdings')}
                >
                  Holdings
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'Documents' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('Documents')}
                >
                  Documents
                </button>
                <button
                  type="button"
                  className={`sh-dtab-btn ${activeDetailsTab === 'History' ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab('History')}
                >
                  History
                </button>
              </div>

              {/* Tab Body: Overview Details */}
              {activeDetailsTab === 'Overview' && (
                <div className="sh-details-list">
                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Shareholder Name</span>
                    <span className="sh-dvalue">{activeShareholder.name}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Category</span>
                    <span className="sh-dvalue">{activeShareholder.category}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Type</span>
                    <span className="sh-dvalue">{activeShareholder.type}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">No. of Shares</span>
                    <span className="sh-dvalue font-semibold">{activeShareholder.shares}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Ownership (%)</span>
                    <span className="sh-dvalue font-semibold">{activeShareholder.ownership}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Investment Amount</span>
                    <span className="sh-dvalue font-semibold">₹ {activeShareholder.investment} Cr</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">PAN</span>
                    <span className="sh-dvalue">{activeShareholder.pan}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Country</span>
                    <span className="sh-dvalue">{activeShareholder.country}</span>
                  </div>

                  <div className="sh-detail-row address-row">
                    <span className="sh-dlabel">Registered Address</span>
                    <span className="sh-dvalue address-text">{activeShareholder.address}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Contact Person</span>
                    <span className="sh-dvalue">{activeShareholder.contactPerson}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Email</span>
                    <span className="sh-dvalue email-link">{activeShareholder.email}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Phone</span>
                    <span className="sh-dvalue">{activeShareholder.phone}</span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">KYC Status</span>
                    <span className="sh-dvalue kyc-status">
                      <Check size={13} strokeWidth={3} color="#16a34a" />
                      <span>{activeShareholder.kycStatus}</span>
                    </span>
                  </div>

                  <div className="sh-detail-row">
                    <span className="sh-dlabel">Last Updated</span>
                    <span className="sh-dvalue">{activeShareholder.lastUpdated}</span>
                  </div>
                </div>
              )}

              {/* Tab Body: Holdings */}
              {activeDetailsTab === 'Holdings' && (
                <div className="sh-tab-alt-content">
                  <div className="sh-holdings-card">
                    <span className="sh-holdings-title">Primary Holdings</span>
                    <div className="sh-holdings-row">
                      <span>Equity Shares (ES)</span>
                      <strong>{activeShareholder.shares}</strong>
                    </div>
                    <div className="sh-holdings-row">
                      <span>Face Value</span>
                      <strong>₹ 10.00</strong>
                    </div>
                    <div className="sh-holdings-row">
                      <span>Total Value</span>
                      <strong>₹ {activeShareholder.investment} Cr</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Body: Documents */}
              {activeDetailsTab === 'Documents' && (
                <div className="sh-tab-alt-content">
                  <div className="sh-doc-item">
                    <FileText size={14} color="#2563eb" />
                    <div className="sh-doc-meta">
                      <span>Shareholder_Agreement.pdf</span>
                      <small>2.4 MB • Verified</small>
                    </div>
                    <ExternalLink size={12} color="#64748b" />
                  </div>
                  <div className="sh-doc-item">
                    <FileText size={14} color="#2563eb" />
                    <div className="sh-doc-meta">
                      <span>KYC_PAN_Card.pdf</span>
                      <small>1.1 MB • Verified</small>
                    </div>
                    <ExternalLink size={12} color="#64748b" />
                  </div>
                </div>
              )}

              {/* Tab Body: History */}
              {activeDetailsTab === 'History' && (
                <div className="sh-tab-alt-content">
                  <div className="sh-history-item">
                    <div className="sh-history-dot"></div>
                    <div className="sh-history-meta">
                      <span>Initial Share Issuance</span>
                      <small>10 Sep 2026 • 12,00,000 shares allotted</small>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons at bottom of Details Card */}
              <div className="sh-details-actions">
                <button type="button" className="sh-btn-edit">
                  <Edit3 size={13} />
                  <span>Edit</span>
                </button>
                <button type="button" className="sh-btn-docs">
                  <FileText size={13} color="#475569" />
                  <span>View Documents</span>
                </button>
                <button type="button" className="sh-btn-more">
                  <span>More</span>
                  <ChevronDown size={12} color="#475569" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section: 3 Analytics Cards (Full Width under Table & Form) */}
        <div className="sh-analytics-row">
          {/* Card 1: Shareholding Pattern */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <PieChartIcon size={14} color="#2563eb" />
                <h3>Shareholding Pattern</h3>
              </div>
            </div>

            <div className="sh-donut-wrap">
              <div className="sh-donut-chart">
                <svg width="116" height="116" viewBox="0 0 116 116">
                  {/* Green Future Fund: 24% = 0.24 * 263.89 = 63.33 */}
                  <circle
                    cx="58" cy="58" r="42"
                    fill="transparent"
                    stroke="#2563eb"
                    strokeWidth="16"
                    strokeDasharray="63.33 263.89"
                    strokeDashoffset="0"
                    transform="rotate(-90 58 58)"
                  />
                  {/* Sunrise Ventures: 16% = 42.22 */}
                  <circle
                    cx="58" cy="58" r="42"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="16"
                    strokeDasharray="42.22 263.89"
                    strokeDashoffset="-63.33"
                    transform="rotate(-90 58 58)"
                  />
                  {/* Global Energy Partners: 14.4% = 38.00 */}
                  <circle
                    cx="58" cy="58" r="42"
                    fill="transparent"
                    stroke="#c084fc"
                    strokeWidth="16"
                    strokeDasharray="38.00 263.89"
                    strokeDashoffset="-105.55"
                    transform="rotate(-90 58 58)"
                  />
                  {/* Nexus Capital: 10% = 26.39 */}
                  <circle
                    cx="58" cy="58" r="42"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="16"
                    strokeDasharray="26.39 263.89"
                    strokeDashoffset="-143.55"
                    transform="rotate(-90 58 58)"
                  />
                  {/* Others: 35.6% = 93.95 */}
                  <circle
                    cx="58" cy="58" r="42"
                    fill="transparent"
                    stroke="#06b6d4"
                    strokeWidth="16"
                    strokeDasharray="93.95 263.89"
                    strokeDashoffset="-169.94"
                    transform="rotate(-90 58 58)"
                  />
                </svg>
                <div className="sh-donut-center-text">
                  <span className="sh-center-val">50,00,000</span>
                  <span className="sh-center-lbl">Total Shares</span>
                </div>
              </div>

              <div className="sh-donut-legend">
                <div className="sh-legend-item">
                  <div className="sh-legend-left">
                    <span className="sh-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                    <span>Green Future Fund</span>
                  </div>
                  <span className="sh-legend-pct">24.0%</span>
                </div>
                <div className="sh-legend-item">
                  <div className="sh-legend-left">
                    <span className="sh-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span>Sunrise Ventures</span>
                  </div>
                  <span className="sh-legend-pct">16.0%</span>
                </div>
                <div className="sh-legend-item">
                  <div className="sh-legend-left">
                    <span className="sh-legend-dot" style={{ backgroundColor: '#c084fc' }}></span>
                    <span>Global Energy Partners</span>
                  </div>
                  <span className="sh-legend-pct">14.4%</span>
                </div>
                <div className="sh-legend-item">
                  <div className="sh-legend-left">
                    <span className="sh-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span>Nexus Capital</span>
                  </div>
                  <span className="sh-legend-pct">10.0%</span>
                </div>
                <div className="sh-legend-item">
                  <div className="sh-legend-left">
                    <span className="sh-legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
                    <span>Others</span>
                  </div>
                  <span className="sh-legend-pct">35.6%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Shareholders by Category */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <BarChart2 size={14} color="#2563eb" />
                <h3>Shareholders by Category</h3>
              </div>
            </div>

            <div className="sh-bar-chart-container">
              {/* Y Axis ticks */}
              <div className="sh-y-axis">
                <span>6</span>
                <span>4</span>
                <span>2</span>
                <span>0</span>
              </div>

              {/* Chart area with gridlines & bars */}
              <div className="sh-bars-area">
                <div className="sh-gridline line-6"></div>
                <div className="sh-gridline line-4"></div>
                <div className="sh-gridline line-2"></div>
                <div className="sh-gridline line-0"></div>

                <div className="sh-bars-columns">
                  {/* Institutional (5) */}
                  <div className="sh-bar-col">
                    <span className="sh-bar-val">5</span>
                    <div className="sh-bar-fill bar-blue" style={{ height: '83%' }}></div>
                    <span className="sh-bar-lbl">Institutional</span>
                  </div>

                  {/* Individual (6) */}
                  <div className="sh-bar-col">
                    <span className="sh-bar-val">6</span>
                    <div className="sh-bar-fill bar-purple" style={{ height: '100%' }}></div>
                    <span className="sh-bar-lbl">Individual</span>
                  </div>

                  {/* Foreign (1) */}
                  <div className="sh-bar-col">
                    <span className="sh-bar-val">1</span>
                    <div className="sh-bar-fill bar-orange" style={{ height: '17%' }}></div>
                    <span className="sh-bar-lbl">Foreign</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Top Shareholders */}
          <div className="sh-chart-card">
            <div className="sh-chart-header">
              <div className="sh-chart-title-wrap">
                <Users size={14} color="#2563eb" />
                <h3>Top Shareholders</h3>
              </div>
            </div>

            <div className="sh-top-list">
              {/* Green Future Fund 24.0% */}
              <div className="sh-top-item">
                <span className="sh-top-name">Green Future Fund</span>
                <div className="sh-top-bar-track">
                  <div className="sh-top-bar-fill" style={{ width: '80%', backgroundColor: '#06b6d4' }}></div>
                </div>
                <span className="sh-top-pct">24.0%</span>
              </div>

              {/* Sunrise Ventures 16.0% */}
              <div className="sh-top-item">
                <span className="sh-top-name">Sunrise Ventures</span>
                <div className="sh-top-bar-track">
                  <div className="sh-top-bar-fill" style={{ width: '60%', backgroundColor: '#10b981' }}></div>
                </div>
                <span className="sh-top-pct">16.0%</span>
              </div>

              {/* Global Energy Partners 14.4% */}
              <div className="sh-top-item">
                <span className="sh-top-name">Global Energy Partners</span>
                <div className="sh-top-bar-track">
                  <div className="sh-top-bar-fill" style={{ width: '52%', backgroundColor: '#c084fc' }}></div>
                </div>
                <span className="sh-top-pct">14.4%</span>
              </div>

              {/* Nexus Capital 10.0% */}
              <div className="sh-top-item">
                <span className="sh-top-name">Nexus Capital</span>
                <div className="sh-top-bar-track">
                  <div className="sh-top-bar-fill" style={{ width: '38%', backgroundColor: '#f97316' }}></div>
                </div>
                <span className="sh-top-pct">10.0%</span>
              </div>

              {/* Strategic Investors 8.0% */}
              <div className="sh-top-item">
                <span className="sh-top-name">Strategic Investors</span>
                <div className="sh-top-bar-track">
                  <div className="sh-top-bar-fill" style={{ width: '30%', backgroundColor: '#3b82f6' }}></div>
                </div>
                <span className="sh-top-pct">8.0%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shareholders;
