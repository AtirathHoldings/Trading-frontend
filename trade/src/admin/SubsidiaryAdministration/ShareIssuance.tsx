import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ChevronDown, 
  Search, 
  MoreVertical, 
  Calendar, 
  Minus, 
  X,
  BarChart2, 
  PieChart as PieChartIcon, 
  Building2, 
  BookOpen, 
  ArrowUp, 
  ArrowDown,
  FileText,
  Edit3,
  Check,
  CheckCircle2
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareIssuance.css';

// Reusable Donut Chart Component
const IssuanceDonut = ({ isFormOpen = true }: { isFormOpen?: boolean }) => {
  const data = [
    { label: 'Equity Shares (ES)', percent: 60.0, count: '(30,00,000)', color: '#2563eb' },
    { label: 'Preference Shares (PS)', percent: 20.0, count: '(10,00,000)', color: '#10b981' },
    { label: 'ESOP (ESOP)', percent: 10.0, count: '(5,00,000)', color: '#06b6d4' },
    { label: 'Series A Preference (A1)', percent: 10.0, count: '(5,00,000)', color: '#c084fc' }
  ];

  const size = isFormOpen ? 96 : 100;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isFormOpen ? '8px' : '16px', flex: 1, minWidth: 0 }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {data.map((item, index) => {
            const sliceFraction = item.percent / 100;
            const strokeDasharray = `${sliceFraction * circumference} ${circumference}`;
            const strokeDashoffset = -accumulated * circumference;
            accumulated += sliceFraction;

            return (
              <circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            textAlign: 'center',
            padding: '2px'
          }}
        >
          <span style={{ fontSize: '10px', fontWeight: 800, color: '#0f172a', lineHeight: 1.1 }}>
            50,00,000
          </span>
          <span style={{ fontSize: '7px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>
            Total Shares
          </span>
        </div>
      </div>

      {/* Legend with counts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: isFormOpen ? '4px' : '6px', flex: 1, minWidth: 0 }}>
        {data.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', color: '#475569', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '9.5px' }} title={item.label}>
                {item.label}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0, marginLeft: '4px' }}>
              <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '9.5px' }}>{item.percent.toFixed(1)}%</span>
              <span style={{ color: '#64748b', fontSize: '9px' }}>{item.count}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ShareIssuance = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeFilterTab, setActiveFilterTab] = useState<'Requests' | 'Approved' | 'All'>('Requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRowId, setSelectedRowId] = useState<number | null>(1);
  const [isFormOpen, setIsFormOpen] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    shareClass: 'Equity Shares (ES)',
    numberOfShares: '500000',
    faceValue: '10',
    issuePrice: '100',
    investor: 'Green Future Fund',
    issueDate: '2026-09-16',
    allotmentType: 'Preferential Allotment',
    remarks: ''
  });

  const handleRowClick = (row: any) => {
    if (!row) return;
    setSelectedRowId(row.id);
    setIsFormOpen(true);
    setFormData({
      shareClass: row.shareClass || 'Equity Shares (ES)',
      numberOfShares: String(row.noOfShares || '0').replace(/,/g, ''),
      faceValue: String(row.faceValue ?? 10),
      issuePrice: String(row.issuePrice ?? 100),
      investor: row.investor || '',
      issueDate: '2026-09-16',
      allotmentType: 'Preferential Allotment',
      remarks: `Issuance request for ${row.requestId || ''} (${row.investor || ''})`
    });
  };

  // Calculate Total Amount
  const numShares = parseFloat(formData.numberOfShares) || 0;
  const issuePrice = parseFloat(formData.issuePrice) || 0;
  const totalAmount = (numShares * issuePrice).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const [issuanceRequestsList, setIssuanceRequestsList] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareIssuance(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.requests) {
        const mapped = data.requests.map((r: any, idx: number) => ({
          id: r.id || r.number || idx + 1,
          requestId: r.requestId || `SI-2026-${String(idx + 1).padStart(3, '0')}`,
          shareClass: r.shareClass || 'Equity Shares (ES)',
          noOfShares: typeof r.noOfShares === 'number' ? r.noOfShares.toLocaleString('en-IN') : (r.noOfShares || '0'),
          faceValue: r.faceValue ?? 10,
          issuePrice: r.issuePrice ?? 100,
          totalAmount: typeof r.totalAmount === 'number' ? r.totalAmount.toLocaleString('en-IN') : (r.totalAmount || '0'),
          investor: r.investor || '',
          status: r.status || 'Pending Approval',
          statusClass: r.statusClass || (r.statusTheme ? `badge-status-${r.statusTheme}` : 'badge-status-pending-approval'),
          requestedOn: r.requestedOn || ''
        }));
        setIssuanceRequestsList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const filteredRequests = (issuanceRequestsList || []).filter((row: any) => {
    if (activeFilterTab === 'Requests' && (row.status || '').toLowerCase().includes('approved')) return false;
    if (activeFilterTab === 'Approved' && !(row.status || '').toLowerCase().includes('approved') && !(row.status || '').toLowerCase().includes('issued')) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (row.requestId || '').toLowerCase().includes(q) ||
        (row.shareClass || '').toLowerCase().includes(q) ||
        (row.investor || '').toLowerCase().includes(q) ||
        (row.status || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Recent Approvals Data
  const recentApprovals = [
    {
      id: 1,
      requestId: 'SI-2026-003',
      shareClass: 'Equity Shares (ES)',
      noOfShares: '8,00,000',
      investor: 'Global Energy Partners',
      approvedOn: '10 Sep 2026',
      approvedBy: 'Ramesh Kumar'
    },
    {
      id: 2,
      requestId: 'SI-2026-002',
      shareClass: 'Series A Preference (A1)',
      noOfShares: '5,00,000',
      investor: 'Nexus Capital',
      approvedOn: '05 Sep 2026',
      approvedBy: 'Priya Verma'
    },
    {
      id: 3,
      requestId: 'SI-2026-001',
      shareClass: 'Equity Shares (ES)',
      noOfShares: '20,00,000',
      investor: 'Strategic Investors',
      approvedOn: '01 Sep 2026',
      approvedBy: 'Amit Singh'
    }
  ];

  // Activity Log Data
  const activityLogs = [
    {
      time: '16 Sep 2026, 11:30 AM',
      activity: 'New issuance request created (SI-2026-006)',
      user: 'Ramesh Kumar',
      badgeClass: 'blue',
      icon: <FileText size={10} color="#2563eb" />
    },
    {
      time: '14 Sep 2026, 04:20 PM',
      activity: 'Documents uploaded for SI-2026-005',
      user: 'Priya Verma',
      badgeClass: 'orange',
      icon: <ArrowUp size={10} color="#ea580c" />
    },
    {
      time: '12 Sep 2026, 02:15 PM',
      activity: 'Issuance request updated',
      user: 'Amit Singh',
      badgeClass: 'pink',
      icon: <Edit3 size={10} color="#db2777" />
    },
    {
      time: '10 Sep 2026, 10:45 AM',
      activity: 'Request approved (SI-2026-003)',
      user: 'Meera Reddy',
      badgeClass: 'tan',
      icon: <Check size={10} color="#b45309" />
    },
    {
      time: '05 Sep 2026, 03:10 PM',
      activity: 'Shares allotted (SI-2026-002)',
      user: 'Karthik R',
      badgeClass: 'green',
      icon: <CheckCircle2 size={10} color="#16a34a" />
    }
  ];

  // Combo Chart Data for Issuance Trend (Months Apr to Sep)
  const trendData = [
    { month: 'Apr', shares: 5, capital: 5 },
    { month: 'May', shares: 8, capital: 8 },
    { month: 'Jun', shares: 12, capital: 15 },
    { month: 'Jul', shares: 15, capital: 22 },
    { month: 'Aug', shares: 18, capital: 35 },
    { month: 'Sep', shares: 22, capital: 45 }
  ];

  return (
    <div className="share-issuance-container">
      {/* Top Navbar */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration"
      />

      <div className="share-issuance-content">
        {/* Header Title */}
        <div className="si-header-row">
          <div className="si-title-area">
            <h1>Share Issuance</h1>
            <p>Issue new shares, manage allotments, and track issuance history.</p>
          </div>

          <div className="si-actions-area">
            <button className="si-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>

            <button className="si-status-pill" type="button">
              <span className="si-dot-green" />
              <span>Active</span>
              <ChevronDown size={13} color="#15803d" />
            </button>

            <button 
              className="btn-issue-new-shares" 
              type="button"
              onClick={() => {
                setSelectedRowId(null);
                setIsFormOpen(true);
                setFormData({
                  shareClass: '',
                  numberOfShares: '',
                  faceValue: '10',
                  issuePrice: '100',
                  investor: '',
                  issueDate: '2026-09-16',
                  allotmentType: '',
                  remarks: ''
                });
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Issue New Shares</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards Row */}
        <div className="si-kpi-row">
          {/* Card 1: Total Shares Issued */}
          <div className="si-kpi-card card-blue">
            <div className="si-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#2563eb">
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z"/>
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Shares Issued</span>
              <span className="si-kpi-value">50,00,000</span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+12%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Capital Raised */}
          <div className="si-kpi-card card-green">
            <div className="si-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a4.5 4.5 0 0 0 0-9" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Capital Raised</span>
              <span className="si-kpi-value">₹ 50.0 Cr</span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+18%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Investors */}
          <div className="si-kpi-card card-rose">
            <div className="si-kpi-icon-box rose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#e11d48">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Total Investors</span>
              <span className="si-kpi-value">12</span>
              <div className="si-kpi-trend green">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+33%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pending Issuances */}
          <div className="si-kpi-card card-purple">
            <div className="si-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#9333ea">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <div className="si-kpi-info">
              <span className="si-kpi-title">Pending Issuances</span>
              <span className="si-kpi-value">2</span>
              <div className="si-kpi-trend red">
                <ArrowDown size={11} strokeWidth={2.5} />
                <span>-50%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Split Layout: Left Content & Right Form */}
        <div className="si-main-layout">
          {/* Left Column (Table + 2 Sub Rows of 2 Cards) */}
          <div className="si-main-left">
            {/* 1. Issuance Requests Table Card */}
            <div className="si-table-card">
              {/* Header Filter Tabs & Search */}
              <div className="si-table-header-bar">
                <div className="si-filter-tabs">
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'Requests' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Requests')}
                  >
                    Issuance Requests (6)
                  </button>
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'Approved' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Approved')}
                  >
                    Approved Issuances (10)
                  </button>
                  <button
                    type="button"
                    className={`si-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('All')}
                  >
                    All Issuances (16)
                  </button>
                </div>

                <div className="si-search-filter-wrap">
                  <div className="si-search-box">
                    <Search size={13} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by request ID, investor, share class..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="si-table-wrapper">
                <table className="si-table">
                  <thead>
                    <tr>
                      <th style={{ width: '24px', textAlign: 'center' }}>#</th>
                      <th>Request ID</th>
                      <th>Share Class</th>
                      <th style={{ textAlign: 'right' }}>No. of Shares</th>
                      <th style={{ textAlign: 'center' }}>Face Value (₹)</th>
                      <th style={{ textAlign: 'center' }}>Issue Price (₹)</th>
                      <th style={{ textAlign: 'right' }}>Total Amount (₹)</th>
                      <th>Investor</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Requested On</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No share issuance requests found
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((row: any) => (
                        <tr 
                          key={row.id}
                          className={`si-table-clickable-row ${selectedRowId === row.id && isFormOpen ? 'selected-row' : ''}`}
                          onClick={() => handleRowClick(row)}
                          title="Click to view and edit in Issue New Shares slide panel"
                        >
                          <td style={{ color: '#64748b', textAlign: 'center' }}>{row.id}</td>
                          <td style={{ fontWeight: 600, color: '#1e40af' }}>{row.requestId}</td>
                          <td style={{ fontWeight: 500 }}>{row.shareClass}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{row.noOfShares}</td>
                          <td style={{ textAlign: 'center' }}>{row.faceValue}</td>
                          <td style={{ textAlign: 'center' }}>{row.issuePrice}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{row.totalAmount}</td>
                          <td>{row.investor}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={row.statusClass || 'badge-status-pending-approval'}>{row.status}</span>
                          </td>
                          <td style={{ color: '#475569' }}>{row.requestedOn}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button 
                              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '2px' }} 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(row);
                              }}
                            >
                              <MoreVertical size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination */}
              <div className="si-table-footer">
                <span>Showing {filteredRequests.length === 0 ? 0 : 1} to {filteredRequests.length} of {issuanceRequestsList.length} requests</span>
                <div className="si-pagination">
                  <button className="si-page-btn" type="button">&lt;</button>
                  <button className="si-page-btn active" type="button">1</button>
                  <button className="si-page-btn" type="button">2</button>
                  <button className="si-page-btn" type="button">&gt;</button>
                  <select className="si-page-select">
                    <option>10 / page</option>
                    <option>20 / page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Row 2: Issuance Trend & Share Class-wise Issuance */}
            <div className="si-two-cards-row">
              {/* Card A: Issuance Trend (Bar + Line Combo Chart) */}
              <div className="si-sub-card">
                <div className="si-sub-card-header">
                  <div className="si-sub-card-title-wrap">
                    <span style={{ color: '#2563eb', display: 'flex' }}><BarChart2 size={13} /></span>
                    <h3>Issuance Trend</h3>
                  </div>
                  <div className="si-dropdown-pill">
                    <span>Last 6 Months</span>
                    <ChevronDown size={11} />
                  </div>
                </div>

                {/* SVG Combo Chart */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  {(() => {
                    const vbWidth = isFormOpen ? 280 : 470;
                    const startX = isFormOpen ? 38 : 52;
                    const step = isFormOpen ? 38 : 74;
                    const lineX2 = isFormOpen ? 258 : 444;
                    const labelRightX = isFormOpen ? 272 : 458;
                    const barWidth = isFormOpen ? 14 : 20;

                    return (
                      <svg viewBox={`0 0 ${vbWidth} 115`} style={{ width: '100%', height: '110px' }}>
                        {/* Y-Axis Labels: Left (Shares Lakh: 25, 20, 15, 10, 5, 0) | Right (Amount ₹ Cr: 50, 40, 30, 20, 10, 0) */}
                        {[
                          { lVal: '25', rVal: '50', y: 15 },
                          { lVal: '20', rVal: '40', y: 32 },
                          { lVal: '15', rVal: '30', y: 49 },
                          { lVal: '10', rVal: '20', y: 66 },
                          { lVal: '5', rVal: '10', y: 83 },
                          { lVal: '0', rVal: '0', y: 98 }
                        ].map((grid, idx) => (
                          <g key={idx}>
                            <text x="18" y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="end">{grid.lVal}</text>
                            <line x1="22" y1={grid.y} x2={lineX2} y2={grid.y} stroke="#f1f5f9" strokeDasharray="2 2" />
                            <text x={labelRightX} y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="start">{grid.rVal}</text>
                          </g>
                        ))}

                        {/* Y-Axis titles */}
                        <text x="8" y="10" fill="#64748b" fontSize="6" transform="rotate(-90 8 10)" textAnchor="end">Shares (Lakh)</text>
                        <text x={labelRightX + 10} y="10" fill="#64748b" fontSize="6" transform={`rotate(90 ${labelRightX + 10} 10)`} textAnchor="start">Amount (₹ Cr)</text>

                        {/* Bars & Line */}
                        {trendData.map((d, idx) => {
                          const x = startX + idx * step;
                          const barH = (d.shares / 25) * 83;

                          return (
                            <g key={idx}>
                              {/* Blue Bar */}
                              <rect
                                x={x - barWidth / 2}
                                y={98 - barH}
                                width={barWidth}
                                height={barH}
                                fill="#3b82f6"
                                rx="1.5"
                              />
                              {/* Value label on top of bar */}
                              <text x={x} y={98 - barH - 2} fill="#0f172a" fontSize="6" fontWeight="700" textAnchor="middle">
                                {d.shares}L
                              </text>

                              {/* X-axis Month Label */}
                              <text x={x} y="108" fill="#64748b" fontSize="7" textAnchor="middle">
                                {d.month}
                              </text>
                            </g>
                          );
                        })}

                        {/* Line connecting capital dots */}
                        <polyline
                          fill="none"
                          stroke="#eab308"
                          strokeWidth="2"
                          points={trendData.map((d, idx) => `${startX + idx * step},${98 - (d.capital / 50) * 83}`).join(' ')}
                        />

                        {/* Dots on the line */}
                        {trendData.map((d, idx) => (
                          <circle
                            key={idx}
                            cx={startX + idx * step}
                            cy={98 - (d.capital / 50) * 83}
                            r="2.5"
                            fill="#eab308"
                            stroke="#ffffff"
                            strokeWidth="1"
                          />
                        ))}
                      </svg>
                    );
                  })()}

                  {/* Chart Legend */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', fontSize: '9px', color: '#475569' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '7px', height: '7px', backgroundColor: '#3b82f6', borderRadius: '1.5px' }} />
                      <span>Shares Issued</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '6px', height: '6px', backgroundColor: '#eab308', borderRadius: '50%' }} />
                      <span>Capital Raised (₹ Cr)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card B: Share Class-wise Issuance (Donut Chart) */}
              <div className="si-sub-card">
                <div className="si-sub-card-header">
                  <div className="si-sub-card-title-wrap">
                    <span style={{ color: '#2563eb', display: 'flex' }}><PieChartIcon size={13} /></span>
                    <h3>Share Class-wise Issuance</h3>
                  </div>
                </div>

                <IssuanceDonut isFormOpen={isFormOpen} />
              </div>
            </div>
          </div>

          {/* Right Column: Issue New Shares Slide Form */}
          {isFormOpen && (
            <div className="si-form-right" key={selectedRowId ?? 'new'}>
              <div className="si-form-header">
                <h3>Issue New Shares</h3>
                <button 
                  className="si-btn-minimize" 
                  type="button" 
                  title="Close panel"
                  onClick={() => setIsFormOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>

            {/* Field 1: Share Class */}
            <div className="si-form-group">
              <label className="si-label">Share Class <span className="req">*</span></label>
              <select 
                className="si-select"
                value={formData.shareClass}
                onChange={(e) => setFormData({ ...formData, shareClass: e.target.value })}
              >
                <option value="">Select Share Class</option>
                <option value="Equity Shares (ES)">Equity Shares (ES)</option>
                <option value="Preference Shares (PS)">Preference Shares (PS)</option>
                <option value="ESOP (ESOP)">ESOP (ESOP)</option>
                <option value="Series A Preference (A1)">Series A Preference (A1)</option>
              </select>
            </div>

            {/* Field 2: Number of Shares */}
            <div className="si-form-group">
              <label className="si-label">Number of Shares <span className="req">*</span></label>
              <input 
                type="number"
                className="si-input"
                placeholder="Enter number of shares"
                value={formData.numberOfShares}
                onChange={(e) => setFormData({ ...formData, numberOfShares: e.target.value })}
              />
            </div>

            {/* Field 3 & 4: Face Value & Issue Price */}
            <div className="si-form-row-2">
              <div className="si-form-group">
                <label className="si-label">Face Value (₹) <span className="req">*</span></label>
                <input 
                  type="number"
                  className="si-input"
                  placeholder="Enter face value"
                  value={formData.faceValue}
                  onChange={(e) => setFormData({ ...formData, faceValue: e.target.value })}
                />
              </div>

              <div className="si-form-group">
                <label className="si-label">Issue Price (₹) <span className="req">*</span></label>
                <input 
                  type="number"
                  className="si-input"
                  placeholder="Enter issue price"
                  value={formData.issuePrice}
                  onChange={(e) => setFormData({ ...formData, issuePrice: e.target.value })}
                />
              </div>
            </div>

            {/* Field 5: Total Amount (Readonly) */}
            <div className="si-form-group">
              <label className="si-label">Total Amount (₹)</label>
              <input 
                type="text"
                className="si-input readonly"
                readOnly
                value={totalAmount === '0.00' ? '0.00' : totalAmount}
              />
            </div>

            {/* Field 6: Investor */}
            <div className="si-form-group">
              <label className="si-label">Investor <span className="req">*</span></label>
              <select 
                className="si-select"
                value={formData.investor}
                onChange={(e) => setFormData({ ...formData, investor: e.target.value })}
              >
                <option value="">Select Investor</option>
                <option value="Green Future Fund">Green Future Fund</option>
                <option value="Sunrise Ventures">Sunrise Ventures</option>
                <option value="Atirath Holdings">Atirath Holdings</option>
                <option value="Global Energy Partners">Global Energy Partners</option>
                <option value="Nexus Capital">Nexus Capital</option>
                <option value="Strategic Investors">Strategic Investors</option>
              </select>
            </div>

            {/* Field 7 & 8: Issue Date & Allotment Type */}
            <div className="si-form-row-2">
              <div className="si-form-group">
                <label className="si-label">Issue Date <span className="req">*</span></label>
                <div className="si-input-date-wrap">
                  <input 
                    type="date"
                    className="si-input"
                    value={formData.issueDate}
                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="si-form-group">
                <label className="si-label">Allotment Type</label>
                <select 
                  className="si-select"
                  value={formData.allotmentType}
                  onChange={(e) => setFormData({ ...formData, allotmentType: e.target.value })}
                >
                  <option value="">Select Type</option>
                  <option value="Direct Allotment">Direct Allotment</option>
                  <option value="Rights Issue">Rights Issue</option>
                  <option value="Private Placement">Private Placement</option>
                  <option value="Preferential Allotment">Preferential Allotment</option>
                </select>
              </div>
            </div>

            {/* Field 9: Remarks */}
            <div className="si-form-group si-remarks-group">
              <label className="si-label">Remarks</label>
              <div className="si-textarea-wrap">
                <textarea 
                  className="si-textarea"
                  placeholder="Enter remarks (optional)"
                  maxLength={500}
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                />
                <div className="si-char-counter">{formData.remarks.length}/500</div>
              </div>
            </div>

            {/* Buttons */}
            <div className="si-form-actions">
              <button 
                className="si-btn-cancel" 
                type="button"
                onClick={() => setIsFormOpen(false)}
              >
                Cancel
              </button>
              <button className="si-btn-submit" type="button">
                Submit Request
              </button>
            </div>
          </div>
        )}
      </div>

        {/* Full-Width Bottom Row: Recent Approvals & Activity Log (50% each) */}
        <div className="si-bottom-full-row">
          {/* Card C: Recent Approvals Table */}
          <div className="si-sub-card">
            <div className="si-sub-card-header">
              <div className="si-sub-card-title-wrap">
                <span style={{ color: '#2563eb', display: 'flex' }}><Building2 size={13} /></span>
                <h3>Recent Approvals</h3>
              </div>
            </div>

            <div className="si-card-table-wrap">
              <table className="si-mini-table">
                <thead>
                  <tr>
                    <th className="si-col-reqid">Request ID</th>
                    <th className="si-col-class">Share Class</th>
                    <th className="si-col-shares">No. of Shares</th>
                    <th className="si-col-investor">Investor</th>
                    <th className="si-col-date">Approved On</th>
                    <th className="si-col-by">Approved By</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApprovals.map((item) => (
                    <tr key={item.id}>
                      <td className="si-col-reqid" style={{ fontWeight: 600 }}>{item.requestId}</td>
                      <td className="si-col-class">{item.shareClass}</td>
                      <td className="si-col-shares" style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.noOfShares}</td>
                      <td className="si-col-investor">{item.investor}</td>
                      <td className="si-col-date">{item.approvedOn}</td>
                      <td className="si-col-by" style={{ fontWeight: 500 }}>{item.approvedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card D: Activity Log */}
          <div className="si-sub-card">
            <div className="si-sub-card-header">
              <div className="si-sub-card-title-wrap">
                <span style={{ color: '#2563eb', display: 'flex' }}><BookOpen size={13} /></span>
                <h3>Activity Log</h3>
              </div>
              <button className="si-link-view-all" type="button">View All</button>
            </div>

            <div className="si-card-table-wrap">
              <table className="si-activity-table">
                <thead>
                  <tr>
                    <th className="si-act-col-time">Date & Time</th>
                    <th className="si-act-col-activity">Activity</th>
                    <th className="si-act-col-user">User</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td className="si-act-col-time">
                        <div className="si-act-time-box">
                          <span className={`si-act-badge ${log.badgeClass}`}>
                            {log.icon}
                          </span>
                          <span>{log.time}</span>
                        </div>
                      </td>
                      <td className="si-act-col-activity">
                        <span title={log.activity}>{log.activity}</span>
                      </td>
                      <td className="si-act-col-user" style={{ fontWeight: 500 }}>
                        <span>{log.user}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareIssuance;
