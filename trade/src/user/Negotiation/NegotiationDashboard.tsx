import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Info,
  Plus,
  MessageCircle,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Search,
  Filter,
  FileText,
  BookOpen,
  BarChart2,
  X,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import Header from '../../components/Header';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiation.css';
import '../../style/memberdashboardstyle/pendingactions.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  fetchNegotiationCompanies,
  fetchNegotiationDashboard,
  formatIndianNumber,
  formatInrCurrency,
  initiateNegotiation,
  type NegotiationCompanyOption,
  type NegotiationDashboardDto,
  rememberNegotiationNo,
} from './negotiationApi';

const renderStatusBadge = (status: string) => {
  let bgColor = '#f1f5f9';
  let textColor = '#64748b';

  switch (status) {
    case 'Active':
      bgColor = '#dcfce7';
      textColor = '#16a34a';
      break;
    case 'Awaiting Response':
      bgColor = '#ffedd5';
      textColor = '#ea580c';
      break;
    case 'Under Negotiation':
      bgColor = '#e0f2fe';
      textColor = '#0284c7';
      break;
    case 'Accepted':
    case 'Agreement Confirmed':
      bgColor = '#dcfce7';
      textColor = '#16a34a';
      break;
    case 'Rejected':
      bgColor = '#fee2e2';
      textColor = '#ef4444';
      break;
    case 'Expired':
      bgColor = '#f1f5f9';
      textColor = '#64748b';
      break;
  }

  return (
    <span
      style={{
        backgroundColor: bgColor,
        color: textColor,
        padding: '4px 10px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
};

const renderTypeBadge = (type: string) => {
  const normalized = (type || '').toUpperCase();
  const isBuy = normalized === 'BUY';
  const label = isBuy ? 'Buy' : normalized === 'SELL' ? 'Sell' : type;
  return (
    <span
      style={{
        backgroundColor: isBuy ? '#dcfce7' : '#fee2e2',
        color: isBuy ? '#16a34a' : '#ef4444',
        padding: '4px 12px',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: 600,
      }}
    >
      {label}
    </span>
  );
};

const COMPANY_DEFAULT_CP: Record<string, { memberId: string; name: string }> = {
  'ATG-H': { memberId: 'ATG10044', name: 'Rahul Verma' },
  'ATG-T': { memberId: 'ATG10044', name: 'Rahul Verma' },
  'ATG-E': { memberId: 'ATG10052', name: 'Sneha Patel' },
  'ATG-F': { memberId: 'ATG10039', name: 'Manoj Tiwari' },
  'ATG-L': { memberId: 'ATG10061', name: 'Divya Kapoor' },
  'ATG-M': { memberId: 'ATG10048', name: 'Amit Joshi' },
  'ATG-R': { memberId: 'ATG10085', name: 'Pooja Hegde' },
  'FVT':   { memberId: 'ATG10072', name: 'Priya Sharma' },
  'GEM':   { memberId: 'ATG10081', name: 'Vikram Reddy' },
  'CSI':   { memberId: 'ATG10063', name: 'Anita Desai' },
  'TEB':   { memberId: 'ATG10078', name: 'Suresh Nair' },
  'ROHE':  { memberId: 'ATG10069', name: 'Karan Malhotra' },
};

const CompanyLogo = ({ symbol }: { symbol: string }) => {
  const sym = (symbol || '').toUpperCase();
  if (sym === 'ATG-H') {
    return (
      <div className="table-logo-container">
        <div className="logo-icon-triangle-red small-logo"></div>
        <div className="logo-icon-triangle-blue small-logo"></div>
      </div>
    );
  }
  const palette: Record<string, string> = {
    FVT: '#22c55e',
    GEM: '#ef4444',
    CSI: '#1e293b',
    TEB: '#3b82f6',
    ROHE: '#f59e0b',
  };
  const bg = palette[sym] || '#64748b';
  const letter = sym.charAt(0) || 'A';
  return (
    <div
      style={{
        width: 20,
        height: 20,
        borderRadius: '50%',
        backgroundColor: bg,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 10,
        fontWeight: 'bold',
      }}
    >
      {letter}
    </div>
  );
};

const splitDateTime = (raw: string): { date: string; time: string } => {
  if (!raw) return { date: '-', time: '' };
  const match = raw.match(/^(\d{1,2}\s+\w+\s+\d{4})\s+(.+)$/);
  if (match) return { date: match[1], time: match[2] };
  return { date: raw, time: '' };
};

const TAB_TO_API_PARAM: Record<string, string> = {
  'All Negotiations': 'ALL',
  Active: 'ACTIVE',
  'Awaiting Response': 'AWAITING_RESPONSE',
  Accepted: 'ACCEPTED',
  Rejected: 'REJECTED',
  Expired: 'EXPIRED',
};

const NegotiationDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All Negotiations');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [dashboard, setDashboard] = useState<NegotiationDashboardDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showNewModal, setShowNewModal] = useState(false);
  const [companies, setCompanies] = useState<NegotiationCompanyOption[]>([]);
  const [infoModal, setInfoModal] = useState<'guide' | 'faqs' | null>(null);
  const [submittingNew, setSubmittingNew] = useState(false);
  const [newFormError, setNewFormError] = useState<string | null>(null);
  const [newForm, setNewForm] = useState({
    companySymbol: '',
    type: 'BUY',
    counterpartyMemberId: '',
    shares: '',
    proposedPrice: '',
    settlementTimeline: 'T+3 Days',
    paymentMode: 'Bank Transfer (Escrow)',
    message: '',
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchNegotiationDashboard({
        tab: TAB_TO_API_PARAM[activeTab] || 'ALL',
        search: debouncedSearch,
        page: currentPage,
        size: 6,
      });
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load negotiation dashboard.');
    }
  }, [activeTab, debouncedSearch, currentPage]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    fetchNegotiationCompanies()
      .then((list) => {
        setCompanies(list);
        if (list.length > 0) {
          const firstSym = list[0].symbol;
          const defaultCp = COMPANY_DEFAULT_CP[firstSym]?.memberId || '';
          setNewForm((prev) => ({
            ...prev,
            companySymbol: prev.companySymbol || firstSym,
            counterpartyMemberId: prev.counterpartyMemberId || defaultCp,
          }));
        }
      })
      .catch(() => {
        // leave list empty on error
      });
  }, []);

  const handleTabClick = (tabName: string) => {
    setActiveTab(tabName);
    setCurrentPage(1);
  };

  const summary = dashboard?.summary;
  const tabs = [
    { name: 'All Negotiations', count: null as number | null },
    { name: 'Active', count: summary?.active ?? 0 },
    { name: 'Awaiting Response', count: summary?.awaitingResponse ?? 0 },
    { name: 'Accepted', count: summary?.accepted ?? 0 },
    { name: 'Rejected', count: summary?.rejected ?? 0 },
    { name: 'Expired', count: summary?.expired ?? 0 },
  ];

  const insightsData = useMemo(() => {
    const months = dashboard?.insights?.months || [];
    const series = dashboard?.insights?.series || [];
    const initiatedSeries = series[0]?.data || [];
    const receivedSeries = series[1]?.data || [];
    return months.map((m, idx) => ({
      name: m,
      initiated: initiatedSeries[idx] ?? 0,
      received: receivedSeries[idx] ?? 0,
    }));
  }, [dashboard]);

  const statusData = useMemo(
    () =>
      (dashboard?.statusBreakdown?.items || []).map((item) => ({
        name: item.status,
        value: item.count,
        percentage: item.percentage,
        color: item.color,
      })),
    [dashboard]
  );

  const rawRows = dashboard?.negotiations?.content || [];
  const rows = useMemo(() => {
    if (typeFilter === 'ALL') return rawRows;
    return rawRows.filter((r) => (r.type || '').toUpperCase() === typeFilter);
  }, [rawRows, typeFilter]);

  const totalElements = dashboard?.negotiations?.totalElements ?? 0;
  const pageSize = dashboard?.negotiations?.pageSize ?? 6;
  const totalPages = Math.max(1, dashboard?.negotiations?.totalPages ?? 1);
  const startIndex = (currentPage - 1) * pageSize;

  const openNegotiationDetail = (negotiationNo: string) => {
    const no = rememberNegotiationNo(negotiationNo);
    navigate('/dashboard/negotiations/details', { state: { negotiationNo: no } });
  };

  const handleCreateNegotiation = async (e: React.FormEvent) => {
    e.preventDefault();
    const shares = Number(newForm.shares);
    const price = Number(newForm.proposedPrice);
    if (!newForm.companySymbol.trim()) {
      setNewFormError('Please select a company.');
      return;
    }
    if (!Number.isFinite(shares) || shares < 1 || !Number.isFinite(price) || price <= 0) {
      setNewFormError('Please enter valid positive shares and proposed price.');
      return;
    }
    setSubmittingNew(true);
    setNewFormError(null);
    try {
      const created = await initiateNegotiation({
        companySymbol: newForm.companySymbol,
        type: newForm.type,
        counterpartyMemberId: newForm.counterpartyMemberId.trim() || undefined,
        shares,
        proposedPrice: price,
        settlementTimeline: newForm.settlementTimeline,
        paymentMode: newForm.paymentMode,
        message: newForm.message.trim() || undefined,
      });
      setShowNewModal(false);
      setNewForm((prev) => ({ ...prev, message: '' }));
      setCurrentPage(1);
      setActiveTab('All Negotiations');
      await loadDashboard();
      if (created?.negotiationNo) {
        openNegotiationDetail(created.negotiationNo);
      }
    } catch (err) {
      setNewFormError(err instanceof Error ? err.message : 'Unable to initiate negotiation.');
    } finally {
      setSubmittingNew(false);
    }
  };

  const handleQuickAction = (actionId: string) => {
    switch (actionId) {
      case 'start-new':
        setShowNewModal(true);
        break;
      case 'view-orders':
        navigate('/orders');
        break;
      case 'guidelines':
        setInfoModal('guide');
        break;
      case 'faqs':
        setInfoModal('faqs');
        break;
    }
  };

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Header Section */}
        <div className="n-header-section">
          <div className="n-header-text">
            <h1>Negotiation Dashboard</h1>
            <p>Track and manage all your ongoing and past negotiations.</p>
          </div>
          <div className="n-header-actions">
            <button className="n-btn-secondary" onClick={() => setInfoModal('guide')}>
              <Info size={16} /> View Negotiation Guide
            </button>
            <button className="n-btn-primary" onClick={() => navigate('/group-companies')}>
              <Plus size={16} /> Start New Negotiation
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '16px',
              fontSize: '13px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{error}</span>
            <button className="n-btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={loadDashboard}>
              Retry
            </button>
          </div>
        )}

        {/* KPIs Section */}
        <div className="n-kpi-grid">
          <div className="n-kpi-card" onClick={() => handleTabClick('All Negotiations')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">All Negotiations</div>
                <div className="n-kpi-value">{summary?.allNegotiations ?? 0}</div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>
                <MessageCircle size={20} />
              </div>
            </div>
            <div
              className="n-kpi-bottom blue"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/dashboard/negotiations/notifications');
              }}
              style={{ cursor: 'pointer' }}
            >
              View all
            </div>
          </div>

          <div className="n-kpi-card" onClick={() => handleTabClick('Active')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">Active</div>
                <div className="n-kpi-value" style={{ color: '#16a34a' }}>
                  {summary?.active ?? 0}
                </div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
                <Users size={20} />
              </div>
            </div>
            <div className="n-kpi-bottom green">In progress</div>
          </div>

          <div className="n-kpi-card" onClick={() => handleTabClick('Awaiting Response')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">Awaiting Your Response</div>
                <div className="n-kpi-value" style={{ color: '#ea580c' }}>
                  {summary?.awaitingResponse ?? 0}
                </div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#ffedd5', color: '#ea580c' }}>
                <Clock size={20} />
              </div>
            </div>
            <div className="n-kpi-bottom orange">Action required</div>
          </div>

          <div className="n-kpi-card" onClick={() => handleTabClick('Accepted')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">Accepted</div>
                <div className="n-kpi-value" style={{ color: '#22c55e' }}>
                  {summary?.accepted ?? 0}
                </div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#dcfce7', color: '#22c55e' }}>
                <CheckCircle2 size={20} />
              </div>
            </div>
            <div className="n-kpi-bottom green">Agreement reached</div>
          </div>

          <div className="n-kpi-card" onClick={() => handleTabClick('Rejected')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">Rejected</div>
                <div className="n-kpi-value" style={{ color: '#ef4444' }}>
                  {summary?.rejected ?? 0}
                </div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>
                <XCircle size={20} />
              </div>
            </div>
            <div className="n-kpi-bottom red">View details</div>
          </div>

          <div className="n-kpi-card" onClick={() => handleTabClick('Expired')} style={{ cursor: 'pointer' }}>
            <div className="n-kpi-top">
              <div>
                <div className="n-kpi-label">Expired</div>
                <div className="n-kpi-value">{summary?.expired ?? 0}</div>
              </div>
              <div className="n-kpi-icon-wrapper" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>
                <Clock size={20} />
              </div>
            </div>
            <div className="n-kpi-bottom grey">View details</div>
          </div>
        </div>

        {/* Charts & Actions Section */}
        <div className="n-charts-grid">
          <div className="n-card">
            <div className="n-card-header">
              <div className="n-card-icon">
                <BarChart2 size={18} color="#2563eb" />
              </div>
              <div>
                <h3>{dashboard?.insights?.title || 'Negotiation Insights'}</h3>
                <p>{dashboard?.insights?.subtitle || 'Overview of your negotiation activity.'}</p>
              </div>
            </div>
            <div className="n-chart-container" style={{ display: 'flex', flexDirection: 'column', height: '240px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginBottom: '8px', paddingRight: '12px' }}>
                <div className="n-legend-item" style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#64748b' }}>
                  <div className="n-legend-color" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1d4ed8', marginRight: '6px' }}></div>
                  {dashboard?.insights?.series?.[0]?.name || 'Initiated by You'}
                </div>
                <div className="n-legend-item" style={{ display: 'flex', alignItems: 'center', fontSize: '11px', color: '#64748b' }}>
                  <div className="n-legend-color" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#93c5fd', marginRight: '6px' }}></div>
                  {dashboard?.insights?.series?.[1]?.name || 'Received from Others'}
                </div>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={insightsData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barGap={2} barSize={12}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="initiated" fill="#1d4ed8" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="received" fill="#93c5fd" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="n-card">
            <div className="n-card-header">
              <h3>Negotiation Status</h3>
            </div>
            <div className="n-donut-layout">
              <div className="n-donut-chart">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={statusData} innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value" stroke="none">
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="n-donut-center">
                  <div className="n-donut-total">{dashboard?.statusBreakdown?.total ?? 0}</div>
                  <div className="n-donut-label">Total</div>
                </div>
              </div>
              <div className="n-donut-legend">
                {statusData.map((item) => (
                  <div className="n-d-legend-row" key={item.name}>
                    <div className="n-d-legend-left">
                      <div className="n-legend-color" style={{ backgroundColor: item.color }}></div>
                      <span>{item.name}</span>
                    </div>
                    <div className="n-d-legend-right">
                      <span className="n-d-val">{item.value}</span>
                      <span className="n-d-pct">({Math.round(item.percentage)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="n-card">
            <div className="n-card-header">
              <div className="n-card-icon">
                <Plus size={18} color="#2563eb" style={{ transform: 'rotate(45deg)' }} />
              </div>
              <h3>Quick Actions</h3>
            </div>
            <div className="n-quick-actions">
              {(dashboard?.quickActions || [
                { id: 'start-new', title: 'Start New Negotiation', description: 'Initiate a negotiation with a counterparty', actionType: 'CREATE' },
                { id: 'view-orders', title: 'View My Orders', description: 'Find matching orders for negotiation', actionType: 'NAVIGATE' },
                { id: 'guidelines', title: 'Negotiation Guidelines', description: 'Learn about the negotiation process', actionType: 'INFO' },
                { id: 'faqs', title: 'FAQs', description: 'Get answers to common questions', actionType: 'FAQ' },
              ]).map((qa) => {
                const Icon =
                  qa.id === 'view-orders'
                    ? FileText
                    : qa.id === 'guidelines'
                    ? BookOpen
                    : qa.id === 'faqs'
                    ? HelpCircle
                    : Plus;
                return (
                  <div
                    key={qa.id}
                    className="n-qa-item"
                    onClick={() => handleQuickAction(qa.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="n-qa-icon">
                      <Icon size={16} />
                    </div>
                    <div className="n-qa-text">
                      <h4>{qa.title}</h4>
                      <p>{qa.description}</p>
                    </div>
                    <div className="n-qa-arrow">›</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="n-table-section">
          <div className="n-table-controls">
            <div className="n-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  className={`n-tab ${activeTab === tab.name ? 'active' : ''}`}
                  onClick={() => handleTabClick(tab.name)}
                >
                  {tab.name} {tab.count !== null && `(${tab.count})`}
                </button>
              ))}
            </div>
            <div className="n-table-actions" style={{ position: 'relative' }}>
              <div className="n-search-box">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search negotiations..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <button className="n-filter-btn" onClick={() => setShowFilters((p) => !p)}>
                <Filter size={16} /> Filters{typeFilter !== 'ALL' ? ` (${typeFilter})` : ''}
              </button>
              {showFilters && (
                <div
                  style={{
                    position: 'absolute',
                    top: '42px',
                    right: 0,
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '10px',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                    zIndex: 20,
                    minWidth: '160px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    Deal Type
                  </div>
                  {(['ALL', 'BUY', 'SELL'] as const).map((t) => (
                    <button
                      key={t}
                      className="n-btn-secondary"
                      style={{
                        padding: '6px 10px',
                        fontSize: '12px',
                        justifyContent: 'flex-start',
                        backgroundColor: typeFilter === t ? '#eff6ff' : '#fff',
                        borderColor: typeFilter === t ? '#2563eb' : '#e2e8f0',
                        color: typeFilter === t ? '#1d4ed8' : '#334155',
                      }}
                      onClick={() => {
                        setTypeFilter(t);
                        setShowFilters(false);
                      }}
                    >
                      {t === 'ALL' ? 'All Types' : t === 'BUY' ? 'Buy Orders' : 'Sell Orders'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="n-table-wrapper">
            <table className="n-table">
              <thead>
                <tr>
                  <th>Negotiation ID</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Counterparty</th>
                  <th>Shares</th>
                  <th>Current Price (₹)</th>
                  <th>Proposed Price (₹)</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: '36px', color: '#64748b', fontSize: '13px' }}>
                      No negotiations found for "{activeTab}".
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => {
                    const dt = splitDateTime(row.lastUpdated);
                    return (
                      <tr
                        key={row.negotiationNo}
                        onClick={() => openNegotiationDetail(row.negotiationNo)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="n-id-col">{row.negotiationNo}</td>
                        <td>
                          <div className="n-company-col">
                            <CompanyLogo symbol={row.companySymbol} />
                            <div>
                              <div className="n-comp-name">{row.companyName}</div>
                              <div className="n-comp-sym">({row.companySymbol})</div>
                            </div>
                          </div>
                        </td>
                        <td>{renderTypeBadge(row.type)}</td>
                        <td>
                          <div className="n-cp-name">{row.counterpartyName}</div>
                          <div className="n-cp-id">({row.counterpartyMemberId})</div>
                        </td>
                        <td className="n-shares">{formatIndianNumber(row.shares)}</td>
                        <td>{formatInrCurrency(row.currentPrice)}</td>
                        <td>{formatInrCurrency(row.proposedPrice)}</td>
                        <td>{renderStatusBadge(row.status)}</td>
                        <td>
                          <div className="n-date">{dt.date}</div>
                          {dt.time && <div className="n-time">{dt.time}</div>}
                        </td>
                        <td>
                          <button
                            className="n-view-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              openNegotiationDetail(row.negotiationNo);
                            }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="n-pagination">
            <div className="n-page-info">
              {totalElements > 0
                ? `Showing ${startIndex + 1} to ${Math.min(startIndex + rows.length, totalElements)} of ${totalElements} negotiations`
                : 'Showing 0 negotiations'}
            </div>
            {totalPages > 1 && (
              <div className="n-page-controls">
                <button
                  className={`n-page-btn ${currentPage === 1 ? 'disabled' : ''}`}
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  «
                </button>
                <button
                  className={`n-page-btn ${currentPage === 1 ? 'disabled' : ''}`}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`n-page-btn ${currentPage === p ? 'active' : ''}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className={`n-page-btn ${currentPage === totalPages ? 'disabled' : ''}`}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  ›
                </button>
                <button
                  className={`n-page-btn ${currentPage === totalPages ? 'disabled' : ''}`}
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  »
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Start New Negotiation Modal */}
      {showNewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '500px',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(15,23,42,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Start New Negotiation</h3>
              <button
                onClick={() => setShowNewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            {newFormError && (
              <div style={{ marginBottom: '12px', padding: '8px 12px', borderRadius: '8px', backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '12px' }}>
                {newFormError}
              </div>
            )}
            <form onSubmit={handleCreateNegotiation} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label className="nd-form-group" style={{ margin: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Company</span>
                  <select
                    className="nd-select"
                    value={newForm.companySymbol}
                    onChange={(e) => {
                      const sym = e.target.value;
                      const defaultCp = COMPANY_DEFAULT_CP[sym]?.memberId || '';
                      setNewForm((p) => {
                        const isCurrentDefault = Object.values(COMPANY_DEFAULT_CP).some(
                          (c) => c.memberId === p.counterpartyMemberId
                        );
                        return {
                          ...p,
                          companySymbol: sym,
                          counterpartyMemberId: (!p.counterpartyMemberId || isCurrentDefault) ? defaultCp : p.counterpartyMemberId,
                        };
                      });
                    }}
                  >
                    {companies.length === 0 ? (
                      <option value="">Select company...</option>
                    ) : (
                      companies.map((c) => (
                        <option key={c.symbol} value={c.symbol}>
                          {c.companyName} ({c.symbol})
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <label className="nd-form-group" style={{ margin: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Order Side</span>
                  <select
                    className="nd-select"
                    value={newForm.type}
                    onChange={(e) => setNewForm((p) => ({ ...p, type: e.target.value }))}
                  >
                    <option value="BUY">Buy</option>
                    <option value="SELL">Sell</option>
                  </select>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label className="nd-form-group" style={{ margin: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Shares Quantity</span>
                  <input
                    className="nd-input"
                    type="number"
                    min={1}
                    value={newForm.shares}
                    onChange={(e) => setNewForm((p) => ({ ...p, shares: e.target.value }))}
                  />
                </label>
                <label className="nd-form-group" style={{ margin: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Proposed Price (₹)</span>
                  <input
                    className="nd-input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={newForm.proposedPrice}
                    onChange={(e) => setNewForm((p) => ({ ...p, proposedPrice: e.target.value }))}
                  />
                </label>
              </div>
              <label className="nd-form-group" style={{ margin: 0 }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Counterparty Member ID</span>
                <input
                  className="nd-input"
                  type="text"
                  placeholder={COMPANY_DEFAULT_CP[newForm.companySymbol]?.memberId || 'e.g. ATG10044'}
                  value={newForm.counterpartyMemberId}
                  onChange={(e) => setNewForm((p) => ({ ...p, counterpartyMemberId: e.target.value }))}
                />
                {COMPANY_DEFAULT_CP[newForm.companySymbol] && (
                  <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                    Assigned Representative: <strong style={{ color: '#0f172a' }}>{COMPANY_DEFAULT_CP[newForm.companySymbol].name}</strong> ({COMPANY_DEFAULT_CP[newForm.companySymbol].memberId})
                  </span>
                )}
              </label>
              <label className="nd-form-group" style={{ margin: 0 }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px', display: 'block' }}>Initial Message (Optional)</span>
                <input
                  className="nd-input"
                  type="text"
                  placeholder="Add an introductory note..."
                  value={newForm.message}
                  onChange={(e) => setNewForm((p) => ({ ...p, message: e.target.value }))}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="n-btn-secondary" onClick={() => setShowNewModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="n-btn-primary" disabled={submittingNew}>
                  {submittingNew ? 'Starting...' : 'Initiate Negotiation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Guidelines / FAQs Modal */}
      {infoModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '520px',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(15,23,42,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                {infoModal === 'guide' ? 'Negotiation Guidelines' : 'Frequently Asked Questions'}
              </h3>
              <button
                onClick={() => setInfoModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            {infoModal === 'guide' ? (
              <ul style={{ margin: '0 0 16px', paddingLeft: '18px', color: '#475569', fontSize: '13px', lineHeight: 1.7 }}>
                <li>All offers and counter-offers become binding once accepted by both parties.</li>
                <li>Review price per share, quantity, settlement timeline, and escrow payment mode before submitting.</li>
                <li>Once accepted, confirm the Trade Agreement to initiate Escrow settlement within T+3 Days.</li>
                <li>All messages and calls are logged for platform compliance.</li>
              </ul>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', color: '#475569', fontSize: '13px', marginBottom: '16px' }}>
                <div>
                  <strong>How long is a negotiation offer valid?</strong>
                  <p style={{ margin: '4px 0 0' }}>Standard negotiations expire after 3 days if no action is taken.</p>
                </div>
                <div>
                  <strong>Can I revise my counter offer?</strong>
                  <p style={{ margin: '4px 0 0' }}>Yes, until the counterparty accepts or rejects, you can submit revised terms.</p>
                </div>
                <div>
                  <strong>What happens after accepting an offer?</strong>
                  <p style={{ margin: '4px 0 0' }}>A Trade Agreement PDF is generated and both parties confirm before Escrow locks funds/shares.</p>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="n-btn-primary" onClick={() => setInfoModal(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NegotiationDashboard;
