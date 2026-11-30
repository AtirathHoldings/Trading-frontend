import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminComplianceApi } from '../adminApi';
import {
  FileText, CheckCircle2, Clock, Hourglass, XCircle,
  Users, Building2, Landmark, User, Layers,
  Search, Filter, ChevronDown, Calendar, Plus,
  MoreVertical, X, Edit3, ShieldAlert, CreditCard, ChevronRight,
  RotateCcw, Eye
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/Compliancestyle/kycreview.css';

interface KycRecord {
  id: number;
  reqId: string;
  name: string;
  entityType: string;
  panCin: string;
  reqDate: string;
  status: 'Verified' | 'Under Review' | 'Pending' | 'Rejected';
  riskLevel: 'Low' | 'Medium' | 'High';
  // Detailed info
  initials: string;
  dob: string;
  email: string;
  phone: string;
  address: string;
  aadhaar?: string;
  nationality: string;
  occupation: string;
  sourceOfFunds: string;
  pepStatus: string;
  sanctionsCheck: string;
  adverseMedia: string;
}

const mockKycData: KycRecord[] = [
  {
    id: 1,
    reqId: 'KYC-2026-001',
    name: 'Rajesh Kumar',
    entityType: 'Individual Investor',
    panCin: 'ABCPK1234F',
    reqDate: '24 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'RK',
    dob: '15 Aug 1982',
    email: 'rajesh.kumar@gmail.com',
    phone: '+91 98765 43210',
    address: 'Flat 402, Green Meadows, Banjara Hills, Hyderabad',
    aadhaar: 'XXXX-XXXX-4589',
    nationality: 'Indian',
    occupation: 'Software Executive',
    sourceOfFunds: 'Salary & Equity Savings',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 2,
    reqId: 'KYC-2026-002',
    name: 'Sunrise Ventures Pvt Ltd',
    entityType: 'Corporate Investor',
    panCin: 'U72900TG2020PTC145678',
    reqDate: '23 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'SV',
    dob: '12 Jan 2020',
    email: 'compliance@sunriseventures.in',
    phone: '+91 40 2345 6789',
    address: '8th Floor, Cyber Towers, HITEC City, Hyderabad',
    aadhaar: '-',
    nationality: 'Indian',
    occupation: 'Corporate Entity',
    sourceOfFunds: 'Retained Earnings',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 3,
    reqId: 'KYC-2026-003',
    name: 'Priya Mehta',
    entityType: 'Director / KMP',
    panCin: 'BZMPM9876K',
    reqDate: '22 Sep 2026',
    status: 'Under Review',
    riskLevel: 'Medium',
    initials: 'PM',
    dob: '28 Mar 1978',
    email: 'priya.mehta@alirathholdings.com',
    phone: '+91 98111 22334',
    address: 'Plot 12, Jubilee Hills, Hyderabad',
    aadhaar: 'XXXX-XXXX-7821',
    nationality: 'Indian',
    occupation: 'Managing Director',
    sourceOfFunds: 'Director Remuneration',
    pepStatus: 'Domestic PEP',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Review in progress'
  },
  {
    id: 4,
    reqId: 'KYC-2026-004',
    name: 'Anand Verma',
    entityType: 'Individual Investor',
    panCin: 'CGHPA5432L',
    reqDate: '21 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'AV',
    dob: '05 Nov 1985',
    email: 'anand.verma@outlook.com',
    phone: '+91 97234 56789',
    address: 'B-14, Shanti Niketan, New Delhi',
    aadhaar: 'XXXX-XXXX-1290',
    nationality: 'Indian',
    occupation: 'Consultant',
    sourceOfFunds: 'Professional Income',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 5,
    reqId: 'KYC-2026-005',
    name: 'Vikram Patel',
    entityType: 'Individual Investor',
    panCin: 'DFGPP8765M',
    reqDate: '20 Sep 2026',
    status: 'Pending',
    riskLevel: 'Medium',
    initials: 'VP',
    dob: '19 Jun 1990',
    email: 'vikram.patel@gmail.com',
    phone: '+91 98450 12345',
    address: 'Flat 101, Sea View Apts, Worli, Mumbai',
    aadhaar: 'XXXX-XXXX-3412',
    nationality: 'Indian',
    occupation: 'Business Owner',
    sourceOfFunds: 'Business Profits',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Pending document validation'
  },
  {
    id: 6,
    reqId: 'KYC-2026-006',
    name: 'Blue Horizon Capital',
    entityType: 'Corporate Investor',
    panCin: 'U65990MH2019PTC324567',
    reqDate: '19 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'BH',
    dob: '15 Jul 2019',
    email: 'ops@bluehorizoncap.com',
    phone: '+91 22 6677 8899',
    address: '14th Floor, Maker Chambers V, Nariman Point, Mumbai',
    aadhaar: '-',
    nationality: 'Indian',
    occupation: 'Investment Fund',
    sourceOfFunds: 'Institutional Capital',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 7,
    reqId: 'KYC-2026-007',
    name: 'Sunita Reddy',
    entityType: 'Employee',
    panCin: 'FGHPS2345N',
    reqDate: '18 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'SR',
    dob: '02 Feb 1993',
    email: 'sunita.reddy@atirath.com',
    phone: '+91 99887 66554',
    address: 'D-304, Rainbow Vistas, Moosapet, Hyderabad',
    aadhaar: 'XXXX-XXXX-9901',
    nationality: 'Indian',
    occupation: 'Finance Manager',
    sourceOfFunds: 'Salary Income',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 8,
    reqId: 'KYC-2026-008',
    name: 'Deepak Joshi',
    entityType: 'Individual Investor',
    panCin: 'JKLPD6789P',
    reqDate: '17 Sep 2026',
    status: 'Under Review',
    riskLevel: 'High',
    initials: 'DJ',
    dob: '10 Dec 1974',
    email: 'deepak.joshi@rediffmail.com',
    phone: '+91 98200 45678',
    address: 'Villa 7, Palm Meadows, Whitefield, Bangalore',
    aadhaar: 'XXXX-XXXX-6743',
    nationality: 'Indian',
    occupation: 'Real Estate Developer',
    sourceOfFunds: 'Property Sales',
    pepStatus: 'Close Associate of PEP',
    sanctionsCheck: 'Clear',
    adverseMedia: 'Enhanced due diligence active'
  },
  {
    id: 9,
    reqId: 'KYC-2026-009',
    name: 'Amit Shah',
    entityType: 'Director / KMP',
    panCin: 'MNOPS3456Q',
    reqDate: '16 Sep 2026',
    status: 'Pending',
    riskLevel: 'Medium',
    initials: 'AS',
    dob: '22 Apr 1980',
    email: 'amit.shah@atirathtech.com',
    phone: '+91 97110 98765',
    address: 'B-601, Prestige Shantiniketan, Bangalore',
    aadhaar: 'XXXX-XXXX-5521',
    nationality: 'Indian',
    occupation: 'Chief Technology Officer',
    sourceOfFunds: 'Executive Compensation',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 10,
    reqId: 'KYC-2026-010',
    name: 'Green Future Fund',
    entityType: 'Corporate Investor',
    panCin: 'U67190KA2021PTC156789',
    reqDate: '15 Sep 2026',
    status: 'Verified',
    riskLevel: 'Low',
    initials: 'GF',
    dob: '08 Aug 2021',
    email: 'contact@greenfuturefund.org',
    phone: '+91 80 4123 4567',
    address: 'Level 5, UB City, Vittal Mallya Road, Bangalore',
    aadhaar: '-',
    nationality: 'Indian',
    occupation: 'Venture Capital',
    sourceOfFunds: 'LP Contributions',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  },
  {
    id: 11,
    reqId: 'KYC-2026-011',
    name: 'Karan Johar',
    entityType: 'Individual Investor',
    panCin: 'PQRST7890R',
    reqDate: '14 Sep 2026',
    status: 'Rejected',
    riskLevel: 'High',
    initials: 'KJ',
    dob: '25 May 1972',
    email: 'karan.j@dharma.com',
    phone: '+91 98210 11223',
    address: 'Bandra West, Mumbai',
    aadhaar: 'XXXX-XXXX-8812',
    nationality: 'Indian',
    occupation: 'Producer',
    sourceOfFunds: 'Media Production',
    pepStatus: 'No',
    sanctionsCheck: 'Match Found',
    adverseMedia: 'Sanctions list match detected'
  },
  {
    id: 12,
    reqId: 'KYC-2026-012',
    name: 'Suresh Kumar',
    entityType: 'Employee',
    panCin: 'TUVWS1234S',
    reqDate: '13 Sep 2026',
    status: 'Under Review',
    riskLevel: 'Low',
    initials: 'SK',
    dob: '18 Sep 1995',
    email: 'suresh.k@farmvantara.com',
    phone: '+91 96543 21098',
    address: 'House 45, Sector 14, Gurgaon',
    aadhaar: 'XXXX-XXXX-2198',
    nationality: 'Indian',
    occupation: 'Operations Associate',
    sourceOfFunds: 'Salary',
    pepStatus: 'No',
    sanctionsCheck: 'Clear',
    adverseMedia: 'No issues found'
  }
];

const KycReview: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [selectedEntity, setSelectedEntity] = useState('Atirath Holdings');
  const [dateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [activeCategory, setActiveCategory] = useState('All Requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('All Entity Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');

  const [selectedRecordId, setSelectedRecordId] = useState<number>(1);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<number[]>([]);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [kycData, setKycData] = useState<KycRecord[]>(mockKycData);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch Live KYC Review Page data from Backend
  useEffect(() => {
    adminComplianceApi.getKycReviewPage(activeCategory, searchQuery, entityFilter, statusFilter, riskFilter)
      .then((res: any) => {
        if (res?.requests && res.requests.length > 0) {
          const liveList: KycRecord[] = res.requests.map((r: any, idx: number) => {
            const rawStatus = (r.status || '').toUpperCase();
            let status: 'Verified' | 'Under Review' | 'Pending' | 'Rejected' = 'Pending';
            if (rawStatus === 'VERIFIED' || rawStatus === 'APPROVED') status = 'Verified';
            else if (rawStatus === 'UNDER_REVIEW' || rawStatus === 'UNDER REVIEW' || rawStatus === 'IN_PROGRESS') status = 'Under Review';
            else if (rawStatus === 'REJECTED') status = 'Rejected';
            else if (rawStatus === 'PENDING') status = 'Pending';
            else if (r.status === 'Verified' || r.status === 'Under Review' || r.status === 'Pending' || r.status === 'Rejected') status = r.status;

            return {
              id: idx + 1,
              reqId: r.requestId || `KYC-2026-${String(idx + 1).padStart(3, '0')}`,
              name: r.nameOrEntity || 'Investor',
              entityType: r.entityType || 'Individual Investor',
              panCin: r.panOrCin || '',
              reqDate: r.requestDate || 'Today',
              status,
              riskLevel: (r.riskLevel || 'Low') as any,
              initials: (r.nameOrEntity || 'IN').split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase(),
              dob: r.dob || '-',
              email: r.email || `${(r.nameOrEntity || 'investor').toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
              phone: r.phone || '-',
              address: r.address || '-',
              aadhaar: r.aadhaar || '-',
              nationality: r.nationality || '-',
              occupation: r.occupation || 'Business',
              sourceOfFunds: r.sourceOfFunds || 'Trading Income',
              pepStatus: r.pepStatus || 'No',
              sanctionsCheck: r.sanctionsCheck || 'Clear',
              adverseMedia: r.adverseMedia || 'No issues found'
            };
          });
          setKycData(liveList);
        } else {
          setKycData(mockKycData);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Backend KYC fetch error, using default data:', err);
        setKycData(mockKycData);
        setIsLoading(false);
      });
  }, [activeCategory, entityFilter, statusFilter, riskFilter]);

  // Filtered rows
  const filteredData = kycData.filter(item => {
    // Category tabs
    if (activeCategory === 'Individual Investors' && item.entityType !== 'Individual Investor') return false;
    if (activeCategory === 'Corporate Investors' && item.entityType !== 'Corporate Investor') return false;
    if (activeCategory === 'Directors / KMP' && item.entityType !== 'Director / KMP') return false;
    if (activeCategory === 'Employees' && item.entityType !== 'Employee') return false;
    if (activeCategory === 'Others' && ['Individual Investor', 'Corporate Investor', 'Director / KMP', 'Employee'].includes(item.entityType)) return false;

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = (item.name || '').toLowerCase().includes(q);
      const matchPan = (item.panCin || '').toLowerCase().includes(q);
      const matchReq = (item.reqId || '').toLowerCase().includes(q);
      const matchEmail = (item.email || '').toLowerCase().includes(q);
      if (!matchName && !matchPan && !matchReq && !matchEmail) return false;
    }

    // Entity dropdown
    if (entityFilter !== 'All Entity Types' && item.entityType !== entityFilter) return false;

    // Status dropdown
    if (statusFilter !== 'All Status' && item.status !== statusFilter) return false;

    // Risk dropdown
    if (riskFilter !== 'All Risk Levels' && item.riskLevel !== riskFilter) return false;

    return true;
  });

  const selectedRecord = kycData.find(item => item.id === selectedRecordId) || kycData[0];

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedCheckboxes(filteredData.map(item => item.id));
    } else {
      setSelectedCheckboxes([]);
    }
  };

  const handleCheckboxItem = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCheckboxes(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleVerifyKyc = async () => {
    try {
      await adminComplianceApi.updateKycStatus(selectedRecord.reqId, 'VERIFIED');
      setKycData(prev => prev.map(k => k.id === selectedRecord.id ? { ...k, status: 'Verified' } : k));
      alert(`KYC for ${selectedRecord.name} marked as Verified!`);
    } catch (err) {
      console.warn('Update KYC error:', err);
    }
  };

  const handleRejectKyc = async () => {
    try {
      await adminComplianceApi.updateKycStatus(selectedRecord.reqId, 'REJECTED');
      setKycData(prev => prev.map(k => k.id === selectedRecord.id ? { ...k, status: 'Rejected' } : k));
      alert(`KYC for ${selectedRecord.name} marked as Rejected.`);
    } catch (err) {
      console.warn('Update KYC error:', err);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setEntityFilter('All Entity Types');
    setStatusFilter('All Status');
    setRiskFilter('All Risk Levels');
    setActiveCategory('All Requests');
    setShowDatePicker(false);
  };

  return (
    <div className="kyc-review-container">
      {/* Top Header - edge to edge */}
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="kyc-review-content">
        {/* Page Title & Main Actions */}
        <div className="kyc-header-row">
          <div className="kyc-title-area">
            <h1>KYC Review</h1>
            <p>Review and verify KYC documents for investors, shareholders and key stakeholders.</p>
          </div>

          <div className="kyc-header-controls">
            <div className="kyc-select-btn">
              <span>{selectedEntity}</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <div className="kyc-date-btn">
              <Calendar size={14} color="#64748b" />
              <span>{dateRange}</span>
              <ChevronDown size={14} color="#64748b" />
            </div>

            <button className="kyc-new-request-btn">
              <Plus size={16} color="#ffffff" strokeWidth={2.5} />
              <span>New KYC Request</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <div className="kyc-kpi-grid">
          {/* Card 1: Total KYC Requests */}
          <div className="kyc-kpi-card">
            <div className="kyc-kpi-icon-wrap blue-solid">
              <FileText size={18} color="#ffffff" />
            </div>
            <div className="kyc-kpi-details">
              <span className="kyc-kpi-label">Total KYC Requests</span>
              <div className="kyc-kpi-value">{kycData.length}</div>
              <div className="kyc-kpi-trend positive">
                <span>+0%</span>
                <span className="kyc-kpi-subtext">vs last quarter</span>
              </div>
            </div>
          </div>

        {/* Card 2: Verified */}
        <div className="kyc-kpi-card">
          <div className="kyc-kpi-icon-wrap green">
            <CheckCircle2 size={20} />
          </div>
          <div className="kyc-kpi-details">
            <span className="kyc-kpi-label">Verified</span>
            <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Verified').length}</div>
            <div className="kyc-kpi-trend positive">
              <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Verified').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Under Review */}
        <div className="kyc-kpi-card">
          <div className="kyc-kpi-icon-wrap amber">
            <Clock size={20} />
          </div>
          <div className="kyc-kpi-details">
            <span className="kyc-kpi-label">Under Review</span>
            <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Under Review').length}</div>
            <div className="kyc-kpi-trend amber">
              <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Under Review').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
            </div>
          </div>
        </div>

        {/* Card 4: Pending */}
        <div className="kyc-kpi-card">
          <div className="kyc-kpi-icon-wrap cyan">
            <Hourglass size={20} />
          </div>
          <div className="kyc-kpi-details">
            <span className="kyc-kpi-label">Pending</span>
            <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Pending').length}</div>
            <div className="kyc-kpi-trend cyan">
              <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Pending').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
            </div>
          </div>
        </div>

        {/* Card 5: Rejected */}
        <div className="kyc-kpi-card">
          <div className="kyc-kpi-icon-wrap red">
            <XCircle size={20} />
          </div>
          <div className="kyc-kpi-details">
            <span className="kyc-kpi-label">Rejected</span>
            <div className="kyc-kpi-value">{kycData.filter(k => k.status === 'Rejected').length}</div>
            <div className="kyc-kpi-trend negative">
              <span>{kycData.length > 0 ? ((kycData.filter(k => k.status === 'Rejected').length / kycData.length) * 100).toFixed(1) + '%' : '0%'}</span>
            </div>
          </div>
        </div>
      </div>

        {/* Box 1: Category Tabs (Separate Box - 100% Full Width) */}
        <div className="kyc-tabs-box">
          <div className="kyc-category-tabs">
            <button 
              className={`kyc-tab-btn ${activeCategory === 'All Requests' ? 'active' : ''}`}
              onClick={() => setActiveCategory('All Requests')}
            >
              <Layers size={13} />
              <span>All Requests ({kycData.length})</span>
            </button>

            <button 
              className={`kyc-tab-btn ${activeCategory === 'Individual Investors' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Individual Investors')}
            >
              <User size={13} />
              <span>Individual Investors ({kycData.filter(i => i.entityType === 'Individual Investor').length})</span>
            </button>

            <button 
              className={`kyc-tab-btn ${activeCategory === 'Corporate Investors' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Corporate Investors')}
            >
              <Building2 size={13} />
              <span>Corporate Investors ({kycData.filter(i => i.entityType === 'Corporate Investor').length})</span>
            </button>

            <button 
              className={`kyc-tab-btn ${activeCategory === 'Directors / KMP' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Directors / KMP')}
            >
              <Landmark size={13} />
              <span>Directors / KMP ({kycData.filter(i => i.entityType === 'Director / KMP').length})</span>
            </button>

            <button 
              className={`kyc-tab-btn ${activeCategory === 'Employees' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Employees')}
            >
              <Users size={13} />
              <span>Employees ({kycData.filter(i => i.entityType === 'Employee').length})</span>
            </button>

            <button 
              className={`kyc-tab-btn ${activeCategory === 'Others' ? 'active' : ''}`}
              onClick={() => setActiveCategory('Others')}
            >
              <FileText size={13} />
              <span>Others ({kycData.filter(i => !['Individual Investor', 'Corporate Investor', 'Director / KMP', 'Employee'].includes(i.entityType)).length})</span>
            </button>
          </div>
        </div>

        {/* Box 2: Filter Toolbar */}
        <div className="kyc-filters-box">
          <div className="kyc-search-box">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by name, email, PAN, request ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="kyc-filter-controls-group">
            <select 
              className="kyc-filter-select"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="All Entity Types">All Entity Types</option>
              <option value="Individual Investor">Individual Investor</option>
              <option value="Corporate Investor">Corporate Investor</option>
              <option value="Director / KMP">Director / KMP</option>
              <option value="Employee">Employee</option>
            </select>

            <select 
              className="kyc-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Under Review">Under Review</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select 
              className="kyc-filter-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All Risk Levels">All Risk Levels</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <div className="kyc-filter-date-wrapper">
              <button 
                className={`kyc-filter-btn ${showDatePicker ? 'active' : ''}`}
                onClick={() => setShowDatePicker(prev => !prev)}
                title="Select Request Date Range"
              >
                <Calendar size={13} color="#64748b" />
                <span>Request Date</span>
              </button>

              {showDatePicker && (
                <div className="kyc-date-popup">
                  <div className="kyc-date-preset" onClick={() => setShowDatePicker(false)}>Last 7 Days</div>
                  <div className="kyc-date-preset" onClick={() => setShowDatePicker(false)}>Last 30 Days</div>
                  <div className="kyc-date-preset" onClick={() => setShowDatePicker(false)}>This Month</div>
                  <div className="kyc-date-preset" onClick={() => setShowDatePicker(false)}>Default (Apr - Sep 2026)</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Split: Left Column (Table) & Right Column (Details) */}
        <div className="kyc-main-split">
          <div className="kyc-left-column">
            {/* Box 3: Table Box */}
            <div className="kyc-table-box">
              <div className="kyc-table-scroll">
                <table className="kyc-table">
                  <thead>
                    <tr>
                      <th className="kyc-index-col">#</th>
                      <th>Request ID</th>
                      <th>Name / Entity</th>
                      <th>Entity Type</th>
                      <th>PAN / CIN</th>
                      <th>Request Date</th>
                      <th>Status</th>
                      <th>Risk Level</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                          No KYC records found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => {
                      const isSelected = row.id === selectedRecordId;

                      let statusClass = 'status-verified';
                      if (row.status === 'Under Review') statusClass = 'status-review';
                      else if (row.status === 'Pending') statusClass = 'status-pending';
                      else if (row.status === 'Rejected') statusClass = 'status-rejected';

                      let riskClass = 'risk-low';
                      if (row.riskLevel === 'Medium') riskClass = 'risk-medium';
                      else if (row.riskLevel === 'High') riskClass = 'risk-high';

                      return (
                        <tr 
                          key={row.id}
                          className={`kyc-table-row ${isSelected && showRightPanel ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedRecordId(row.id);
                            setShowRightPanel(true);
                          }}
                        >
                          <td className="kyc-index-col">{row.id}</td>
                          <td 
                            className="kyc-req-id clickable"
                            title="Click Request ID to view details"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRecordId(row.id);
                              setShowRightPanel(true);
                            }}
                          >
                            {row.reqId}
                          </td>
                          <td className="kyc-entity-name">{row.name}</td>
                          <td className="kyc-entity-type">{row.entityType}</td>
                          <td className="kyc-pan-cin">{row.panCin}</td>
                          <td className="kyc-req-date">{row.reqDate}</td>
                          <td>
                            <span className={`comp-badge ${statusClass}`}>
                              {row.status}
                            </span>
                          </td>
                          <td>
                            <span className={`comp-badge ${riskClass}`}>
                              {row.riskLevel}
                            </span>
                          </td>
                          <td>
                            <button 
                              className="kyc-action-eye-btn" 
                              title="View Details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecordId(row.id);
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
              <div className="kyc-pagination-footer">
                <span className="kyc-pagination-info">Showing {filteredData.length > 0 ? 1 : 0} to {Math.min(filteredData.length, 10)} of {kycData.length} requests</span>
                <div className="kyc-pagination-controls">
                  <div className="kyc-page-numbers">
                    <button className="kyc-page-btn disabled">&lt;</button>
                    <button className="kyc-page-btn active">1</button>
                    <button className="kyc-page-btn">2</button>
                    <button className="kyc-page-btn">3</button>
                    <button className="kyc-page-btn">4</button>
                    <button className="kyc-page-btn">5</button>
                    <span className="kyc-page-dots">...</span>
                    <button className="kyc-page-btn">29</button>
                    <button className="kyc-page-btn">&gt;</button>
                  </div>

                  <select className="kyc-page-size-select" defaultValue="12 / page">
                    <option value="12 / page">12 / page</option>
                    <option value="25 / page">25 / page</option>
                    <option value="50 / page">50 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

        {/* Right Side: KYC Details Card */}
        {showRightPanel && selectedRecord && (
          <div className="kyc-details-card">
            {/* Header */}
            <div className="kyc-details-header">
              <h2>KYC Details</h2>
              <button 
                className="kyc-close-btn" 
                onClick={() => setShowRightPanel(false)}
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Profile Info Row */}
            <div className="kyc-profile-banner">
              <div className="kyc-avatar">{selectedRecord.initials}</div>
              <div className="kyc-profile-meta">
                <div className="kyc-profile-meta-top">
                  <div>
                    <div className="kyc-profile-name">{selectedRecord.name}</div>
                    <div className="kyc-profile-entity">{selectedRecord.entityType}</div>
                  </div>
                  <span className={`comp-badge ${
                    selectedRecord.status === 'Verified' ? 'status-verified' :
                    selectedRecord.status === 'Under Review' ? 'status-review' :
                    selectedRecord.status === 'Pending' ? 'status-pending' : 'status-rejected'
                  }`}>
                    {selectedRecord.status}
                  </span>
                </div>
                <div className="kyc-profile-subrow">
                  <span className="kyc-profile-id-tag">{selectedRecord.reqId}</span>
                  <span>Request Date: {selectedRecord.reqDate}</span>
                </div>
              </div>
            </div>

            {/* Sub Tabs */}
            <div className="kyc-details-tabs">
              {['Details', 'Documents', 'Verification', 'Remarks', 'History'].map(tab => (
                <button
                  key={tab}
                  className={`kyc-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveDetailsTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Body: Details */}
            {activeDetailsTab === 'Details' && (
              <>
                {/* 1. Basic Information */}
                <div className="kyc-section-block">
                  <div className="kyc-section-title">
                    <User size={14} />
                    <span>Basic Information</span>
                  </div>
                  <div className="kyc-info-table">
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Full Name</span>
                      <span className="kyc-info-val">{selectedRecord.name}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Entity Type</span>
                      <span className="kyc-info-val">{selectedRecord.entityType}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Date Of Birth</span>
                      <span className="kyc-info-val">{selectedRecord.dob}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Email</span>
                      <span className="kyc-info-val">{selectedRecord.email}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Phone</span>
                      <span className="kyc-info-val">{selectedRecord.phone}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Address</span>
                      <span className="kyc-info-val">{selectedRecord.address}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Identity Information */}
                <div className="kyc-section-block">
                  <div className="kyc-section-title">
                    <CreditCard size={14} />
                    <span>Identity Information</span>
                  </div>
                  <div className="kyc-info-table">
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">PAN</span>
                      <span className="kyc-info-val">{selectedRecord.panCin}</span>
                    </div>
                    {selectedRecord.aadhaar && (
                      <div className="kyc-info-row">
                        <span className="kyc-info-label">Aadhaar</span>
                        <span className="kyc-info-val">{selectedRecord.aadhaar}</span>
                      </div>
                    )}
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Nationality</span>
                      <span className="kyc-info-val">{selectedRecord.nationality}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Occupation</span>
                      <span className="kyc-info-val">{selectedRecord.occupation}</span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Source of Funds</span>
                      <span className="kyc-info-val">{selectedRecord.sourceOfFunds}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Risk Assessment */}
                <div className="kyc-section-block">
                  <div className="kyc-section-title">
                    <ShieldAlert size={14} />
                    <span>Risk Assessment</span>
                  </div>
                  <div className="kyc-info-table">
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Risk Level</span>
                      <span className="kyc-info-val">
                        <span className={`comp-badge ${
                          selectedRecord.riskLevel === 'Low' ? 'risk-low' :
                          selectedRecord.riskLevel === 'Medium' ? 'risk-medium' : 'risk-high'
                        }`}>
                          {selectedRecord.riskLevel}
                        </span>
                      </span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">PEP Status</span>
                      <span className={`kyc-info-val ${selectedRecord.pepStatus === 'No' ? 'kyc-val-green' : ''}`}>
                        {selectedRecord.pepStatus}
                      </span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Sanctions Check</span>
                      <span className={`kyc-info-val ${selectedRecord.sanctionsCheck === 'Clear' ? 'kyc-val-green' : ''}`}>
                        {selectedRecord.sanctionsCheck}
                      </span>
                    </div>
                    <div className="kyc-info-row">
                      <span className="kyc-info-label">Adverse Media</span>
                      <span className={`kyc-info-val ${selectedRecord.adverseMedia === 'No issues found' ? 'kyc-val-green' : ''}`}>
                        {selectedRecord.adverseMedia}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeDetailsTab !== 'Details' && (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                <p>No extra records for {activeDetailsTab}</p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="kyc-details-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button 
                className="kyc-btn-edit" 
                style={{ background: '#10b981', color: '#fff', border: 'none' }}
                onClick={handleVerifyKyc}
              >
                <CheckCircle2 size={13} />
                <span>Verify KYC</span>
              </button>
              <button 
                className="kyc-btn-edit" 
                style={{ background: '#ef4444', color: '#fff', border: 'none' }}
                onClick={handleRejectKyc}
              >
                <XCircle size={13} />
                <span>Reject</span>
              </button>
              <button className="kyc-btn-edit">
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
              <button 
                className="kyc-btn-request-info"
                onClick={() => navigate('/compliance/alerts')}
              >
                Request More Info
              </button>
              <button className="kyc-btn-view-docs">
                View Documents
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);
};

export default KycReview;
