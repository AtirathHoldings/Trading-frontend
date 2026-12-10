import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  PieChart as PieChartIcon, 
  Coins, 
  Users, 
  ArrowUp, 
  Search, 
  Eye, 
  Plus, 
  ChevronDown, 
  X, 
  Edit3, 
  BarChart2
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/ShareClasses.css';

interface ShareClassItem {
  id: number;
  name: string;
  code: string;
  type: 'Equity' | 'Preference';
  faceValue: number;
  issuedShares: string;
  authorizedShares: string;
  approxValue: string;
  votingRights: string;
  dividendRights: string;
  transferability: string;
  investorCategory: string;
  status: 'Active' | 'Inactive';
  createdOn: string;
  lastUpdated: string;
  description: string;
}

// Compact Responsive Donut Chart Component
const MiniDonut = ({
  data,
  centerTotal,
  centerLabel
}: {
  data: { label: string; percent: number; color: string }[];
  centerTotal: string;
  centerLabel: string;
}) => {
  const size = 76;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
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
        <span style={{ fontSize: '9px', fontWeight: 800, color: '#0f172a', lineHeight: 1.1 }}>
          {centerTotal}
        </span>
        <span style={{ fontSize: '6.5px', color: '#64748b', fontWeight: 500, marginTop: '1px' }}>
          {centerLabel}
        </span>
      </div>
    </div>
  );
};

const ShareClasses = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeFilterTab, setActiveFilterTab] = useState<'All' | 'Equity' | 'Preference' | 'Other'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<number[]>([1]);
  const [selectedShareClassId, setSelectedShareClassId] = useState<number>(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [activeDetailsTab, setActiveDetailsTab] = useState('Details');

  // Share Classes Data (Exact match to screenshot)
  const shareClassesList: ShareClassItem[] = [
    {
      id: 1,
      name: 'Equity Shares (ES)',
      code: 'ES',
      type: 'Equity',
      faceValue: 10,
      issuedShares: '30,00,000',
      authorizedShares: '1,00,00,000',
      approxValue: '₹ 30.0 Cr',
      votingRights: '1 vote / share',
      dividendRights: 'Yes (As declared)',
      transferability: 'Restricted',
      investorCategory: 'All Eligible Investors',
      status: 'Active',
      createdOn: '15 Jan 2020',
      lastUpdated: '12 Sep 2026',
      description: 'Ordinary equity shares with full voting rights. Eligible for dividends as per board resolution. Transfer subject to approval.'
    },
    {
      id: 2,
      name: 'Preference Shares (PS)',
      code: 'PS',
      type: 'Preference',
      faceValue: 10,
      issuedShares: '10,00,000',
      authorizedShares: '50,00,000',
      approxValue: '₹ 10.0 Cr',
      votingRights: 'No',
      dividendRights: 'Fixed (8%)',
      transferability: 'Subject to Board Approval',
      investorCategory: 'Strategic & Institutional',
      status: 'Active',
      createdOn: '10 Mar 2021',
      lastUpdated: '05 Aug 2026',
      description: 'Cumulative preference shares with priority over equity shares in dividend distribution and capital return.'
    },
    {
      id: 3,
      name: 'Employee Stock Option (ESOP)',
      code: 'ESOP',
      type: 'Equity',
      faceValue: 10,
      issuedShares: '5,00,000',
      authorizedShares: '10,00,000',
      approxValue: '₹ 5.0 Cr',
      votingRights: '1 vote / share',
      dividendRights: 'No',
      transferability: 'Non-transferable',
      investorCategory: 'Employees Only',
      status: 'Active',
      createdOn: '01 Jul 2022',
      lastUpdated: '20 Jul 2026',
      description: 'Reserved shares for employee stock options with 4-year vesting schedule and 1-year cliff.'
    },
    {
      id: 4,
      name: 'Series A Preference (A1)',
      code: 'A1',
      type: 'Preference',
      faceValue: 10,
      issuedShares: '5,00,000',
      authorizedShares: '20,00,000',
      approxValue: '₹ 5.0 Cr',
      votingRights: 'No',
      dividendRights: 'Cumulative (10%)',
      transferability: 'Restricted to Series A',
      investorCategory: 'Institutional Investors',
      status: 'Active',
      createdOn: '18 Nov 2023',
      lastUpdated: '14 Jan 2026',
      description: 'Series A convertible preference shares carrying 10% cumulative preferential dividend rights.'
    }
  ];

  const mapShareClass = (c: any): ShareClassItem => ({
    id: c.number || Number(c.id) || 1,
    name: c.className || c.name || '',
    code: c.code || (c.className || c.name || 'SC').substring(0, 3).toUpperCase(),
    type: (c.classType || c.type || 'Equity') as any,
    faceValue: Number(c.faceValue) || 10,
    issuedShares: c.issuedShares || '1,00,000',
    authorizedShares: c.authorizedShares || '5,00,000',
    approxValue: c.approxValue || '₹ 10.0 Cr',
    votingRights: c.votingRights || '1 Vote per share',
    dividendRights: c.dividendRights || 'As declared',
    transferability: c.transferability || 'Free Transferable',
    investorCategory: c.investorCategory || 'Institutional, Retail',
    status: (c.status || 'Active') as any,
    createdOn: c.createdOn || '01 Jan 2026',
    lastUpdated: c.lastUpdated || 'Today',
    description: c.description || 'Configured share class structure.'
  });

  const [shareClassesListState, setShareClassesListState] = useState<ShareClassItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getShareClasses(selectedSubsidiary).then((data: any) => {
      if (isMounted && data?.shareClasses) {
        setShareClassesListState(data.shareClasses.map(mapShareClass));
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Filtering logic
  const filteredList = (shareClassesListState || []).filter((item) => {
    if (activeFilterTab === 'Equity' && item.type !== 'Equity') return false;
    if (activeFilterTab === 'Preference' && item.type !== 'Preference') return false;
    if (activeFilterTab === 'Other') return false;

    if (searchQuery.trim() !== '') {
      const q = (searchQuery || '').toLowerCase();
      return (
        (item.name || (item as any).className || '')?.toLowerCase().includes(q) ||
        (item.type || (item as any).classType || '')?.toLowerCase().includes(q) ||
        (item.votingRights || '')?.toLowerCase().includes(q) ||
        (item.dividendRights || '')?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedClass = (shareClassesListState && shareClassesListState.find(c => c.id === selectedShareClassId)) || shareClassesListState[0] || ({} as ShareClassItem);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(filteredList.map(item => item.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleToggleRow = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRows(prev => 
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  // Donut 1: Share Class Distribution Data
  const shareClassDistributionData = [
    { label: 'Equity Shares (ES)', percent: 60.0, color: '#2563eb' },
    { label: 'Preference Shares (PS)', percent: 20.0, color: '#38bdf8' },
    { label: 'ESOP (ESOP)', percent: 10.0, color: '#22c55e' },
    { label: 'Series A Preference', percent: 10.0, color: '#c084fc' }
  ];

  // Donut 2: Investor Categories Data
  const investorCategoriesData = [
    { label: 'Promoters', percent: 62.5, color: '#2563eb' },
    { label: 'Strategic Investors', percent: 25.0, color: '#06b6d4' },
    { label: 'Employees (ESOP)', percent: 10.0, color: '#eab308' },
    { label: 'Others', percent: 2.5, color: '#a855f7' }
  ];

  // Grouped Bar Chart: Authorized vs Issued Shares (in Lakhs)
  const barChartData = [
    { name: 'Equity', issued: 30, authorized: 100 },
    { name: 'Preference', issued: 10, authorized: 50 },
    { name: 'ESOP', issued: 5, authorized: 10 },
    { name: 'Series A', issued: 5, authorized: 20 }
  ];

  return (
    <div className="share-classes-container">
      {/* Top Search & Admin Navbar */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration"
      />

      <div className="share-classes-content">
        {/* Header Title Area */}
        <div className="sc-header-row">
          <div className="sc-title-area">
            <h1>Share Classes</h1>
            <p>Manage share classes, rights, voting, and distribution rules for the subsidiary.</p>
          </div>

          <div className="sc-actions-area">
            <button className="sc-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>

            <button className="sc-status-pill" type="button">
              <span className="sc-dot-green" />
              <span>Active</span>
              <ChevronDown size={13} color="#15803d" />
            </button>

            <button className="btn-add-share-class" type="button">
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Share Class</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards Row */}
        {/* 4 KPI Stat Cards Row */}
        <div className="sc-kpi-row">
          {/* Card 1: Total Share Classes */}
          <div className="sc-kpi-card card-blue">
            <div className="sc-kpi-icon-box blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#2563eb">
                <path d="M11.99 2L2 7l10 5 10-5-10.01-5zm-8.03 9.47L2 12l10 5 10-5-1.96-.53L12 15l-8.04-3.53zm0 4.53L2 16.53 12 21.53l10-5-1.96-.53L12 19.53l-8.04-3.53z"/>
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Share Classes</span>
              <span className="sc-kpi-value">4</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+0%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Issued Shares */}
          <div className="sc-kpi-card card-green">
            <div className="sc-kpi-icon-box green">
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10H12V2z" fill="#10b981"/>
                <path d="M13.5 1.5V10.5H22.5C22 5.5 18.5 2 13.5 1.5z" fill="#10b981"/>
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Issued Shares</span>
              <span className="sc-kpi-value">50,00,000</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+12%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Equity Value */}
          <div className="sc-kpi-card card-amber">
            <div className="sc-kpi-icon-box amber">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" fill="#fb923c" />
                <path d="M4.5 5.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5.5c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
                
                <ellipse cx="12" cy="10.5" rx="7.5" ry="2.2" fill="#fb923c" />
                <path d="M4.5 10.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-2.2c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
                
                <ellipse cx="12" cy="15.5" rx="7.5" ry="2.2" fill="#fb923c" />
                <path d="M4.5 15.5v2.2c0 1.4 3.36 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-2.2c0 1.4-3.36 2.5-7.5 2.5s-7.5-1.1-7.5-2.5z" fill="#ea580c" />
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Total Equity Value</span>
              <span className="sc-kpi-value">₹ 50.0 Cr</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+18%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Investor Categories */}
          <div className="sc-kpi-card card-purple">
            <div className="sc-kpi-icon-box purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#9333ea">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19.5 11c1.38 0 2.5-1.12 2.5-2.5S20.88 6 19.5 6s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zm0 1.5c-1.25 0-2.45.31-3.5.85 1.19.89 2 2.21 2 3.65v2h5v-2c0-1.87-3.33-2.85-5.5-2.85z" />
                <path d="M4.5 11c1.38 0 2.5-1.12 2.5-2.5S5.88 6 4.5 6 2 7.12 2 8.5 3.12 11 4.5 11zm0 1.5C2.33 12.5 0 13.48 0 15.35v2h5v-2c0-1.44.81-2.76 2-3.65-1.05-.54-2.25-.85-3.5-.85z" />
              </svg>
            </div>
            <div className="sc-kpi-info">
              <span className="sc-kpi-title">Investor Categories</span>
              <span className="sc-kpi-value">3</span>
              <div className="sc-kpi-trend">
                <ArrowUp size={11} strokeWidth={2.5} />
                <span>+50%</span>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Section: Left (Table + Charts) and Right (Details Slide Card) */}
        <div className="sc-main-layout">
          {/* Left Column */}
          <div className="sc-main-left">
            {/* Table Card */}
            <div className="sc-table-card">
              {/* Filter Tabs + Search + Filter Button */}
              <div className="sc-table-header-bar">
                <div className="sc-filter-tabs">
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'All' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('All')}
                  >
                    All Share Classes (4)
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Equity' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Equity')}
                  >
                    Equity (2)
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Preference' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Preference')}
                  >
                    Preference (1)
                  </button>
                  <button
                    type="button"
                    className={`sc-tab-btn ${activeFilterTab === 'Other' ? 'active' : ''}`}
                    onClick={() => setActiveFilterTab('Other')}
                  >
                    Other (1)
                  </button>
                </div>

                <div className="sc-search-filter-wrap">
                  <div className="sc-search-box">
                    <Search size={13} color="#94a3b8" />
                    <input 
                      type="text" 
                      placeholder="Search by class name, type, rights..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="sc-table-wrapper">
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th style={{ width: '22px', textAlign: 'center', padding: '8px 2px' }}>#</th>
                      <th style={{ width: '20%' }}>Class Name</th>
                      <th style={{ width: '10%', textAlign: 'center' }}>Class Type</th>
                      <th style={{ width: '10%', textAlign: 'center' }}>Face Value (₹)</th>
                      <th style={{ width: '12%', textAlign: 'right' }}>Issued Shares</th>
                      <th style={{ width: '13%', textAlign: 'right' }}>Authorized Shares</th>
                      <th style={{ width: '11%', textAlign: 'center' }}>Voting Rights</th>
                      <th style={{ width: '12%', textAlign: 'center' }}>Dividend Rights</th>
                      <th style={{ width: '8%', textAlign: 'center' }}>Status</th>
                      <th style={{ width: '38px', textAlign: 'center', padding: '8px 2px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          No share classes found
                        </td>
                      </tr>
                    ) : (
                      filteredList.map((item) => {
                        const isDetailsActive = selectedShareClassId === item.id && isDetailsOpen;
                        return (
                          <tr 
                            key={item.id} 
                            className={isDetailsActive ? 'selected-row' : ''}
                            onClick={() => {
                              setSelectedShareClassId(item.id);
                              setIsDetailsOpen(true);
                            }}
                            title="Click to view details in slide card"
                          >
                            <td style={{ color: '#64748b', textAlign: 'center', fontWeight: 600 }}>{item.id}</td>
                            <td>
                              <span className="sc-class-name" title={item.name}>
                                {item.name}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={item.type === 'Equity' ? 'badge-type-equity' : 'badge-type-preference'}>
                                {item.type}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>{item.faceValue}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.issuedShares}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{item.authorizedShares}</td>
                            <td style={{ textAlign: 'center' }}>{item.votingRights}</td>
                            <td style={{ textAlign: 'center' }}>{item.dividendRights}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className="badge-status-active">
                                {item.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div className="sc-row-actions">
                                <button 
                                  className="sc-btn-view" 
                                  type="button" 
                                  title="View Details"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedShareClassId(item.id);
                                    setIsDetailsOpen(true);
                                  }}
                                >
                                  <Eye size={12} />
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

              {/* Table Footer */}
              <div className="sc-table-footer">
                Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of {shareClassesList.length} share classes
              </div>
            </div>

            {/* Bottom 3 Analytics Cards Grid - Perfectly Aligned */}
            <div className="sc-bottom-grid">
              {/* Card 1: Share Class Distribution */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span className="sc-chart-header-bar" />
                  <h3 title="Share Class Distribution (Issued Shares)">Share Class Distribution</h3>
                </div>

                <div className="sc-chart-body-donut">
                  <MiniDonut 
                    data={shareClassDistributionData} 
                    centerTotal="50,00,000" 
                    centerLabel="Total Shares" 
                  />

                  <div className="sc-chart-legend">
                    {shareClassDistributionData.map((item, idx) => (
                      <div key={idx} className="sc-legend-item">
                        <div className="sc-legend-left">
                          <span className="sc-legend-dot" style={{ backgroundColor: item.color }} />
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="sc-legend-pct">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: Authorized vs Issued Shares Bar Chart */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span className="sc-chart-header-bar" />
                  <h3>Authorized vs Issued Shares</h3>
                </div>

                <div className="sc-bar-chart-content">
                  <svg viewBox="0 0 230 92" style={{ width: '100%', height: '88px' }}>
                    {/* Y-Axis Gridlines & labels */}
                    {[
                      { val: '100L', y: 12 },
                      { val: '75L', y: 30 },
                      { val: '50L', y: 48 },
                      { val: '25L', y: 66 },
                      { val: '0', y: 80 }
                    ].map((grid, idx) => (
                      <g key={idx}>
                        <text x="20" y={grid.y + 2.5} fill="#94a3b8" fontSize="6.5" textAnchor="end">
                          {grid.val}
                        </text>
                        <line x1="24" y1={grid.y} x2="225" y2={grid.y} stroke="#f1f5f9" strokeDasharray="2 2" />
                      </g>
                    ))}

                    {/* Bars */}
                    {barChartData.map((item, idx) => {
                      const groupX = 34 + idx * 48;
                      const maxH = 68;
                      const issuedHeight = (item.issued / 100) * maxH;
                      const authHeight = (item.authorized / 100) * maxH;

                      return (
                        <g key={idx}>
                          {/* Issued Bar (dark blue) */}
                          <rect
                            x={groupX}
                            y={80 - issuedHeight}
                            width="8"
                            height={issuedHeight}
                            fill="#2563eb"
                            rx="1.5"
                          />
                          {/* Authorized Bar (light blue) */}
                          <rect
                            x={groupX + 9.5}
                            y={80 - authHeight}
                            width="8"
                            height={authHeight}
                            fill="#bfdbfe"
                            rx="1.5"
                          />
                          {/* X-axis label */}
                          <text
                            x={groupX + 9}
                            y="90"
                            fill="#64748b"
                            fontSize="6.5"
                            textAnchor="middle"
                          >
                            {item.name}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Chart Legend */}
                  <div className="sc-bar-chart-legend">
                    <div className="sc-bar-legend-item">
                      <span className="sc-bar-legend-box" style={{ backgroundColor: '#2563eb' }} />
                      <span>Issued Shares</span>
                    </div>
                    <div className="sc-bar-legend-item">
                      <span className="sc-bar-legend-box" style={{ backgroundColor: '#bfdbfe' }} />
                      <span>Authorized Shares</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Investor Categories Donut */}
              <div className="sc-chart-card">
                <div className="sc-chart-header">
                  <span style={{ color: '#2563eb', display: 'flex' }}>
                    <BarChart2 size={12} />
                  </span>
                  <h3>Investor Categories</h3>
                </div>

                <div className="sc-chart-body-donut">
                  <MiniDonut 
                    data={investorCategoriesData} 
                    centerTotal="50,00,000" 
                    centerLabel="Total Shares" 
                  />

                  <div className="sc-chart-legend">
                    {investorCategoriesData.map((item, idx) => (
                      <div key={idx} className="sc-legend-item">
                        <div className="sc-legend-left">
                          <span className="sc-legend-dot" style={{ backgroundColor: item.color }} />
                          <span title={item.label}>{item.label}</span>
                        </div>
                        <span className="sc-legend-pct">{item.percent.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Share Class Details Slide Card */}
          {isDetailsOpen && (
            <div className="sc-details-right">
              {/* Details Header */}
              <div className="sc-details-header">
                <h3>Share Class Details</h3>
                <button 
                  className="sc-btn-close" 
                  type="button" 
                  title="Close panel"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>

              {/* Title & Badge */}
              <div className="sc-details-banner">
                <div className="sc-details-icon-box">
                  <Layers size={16} />
                </div>
                <div className="sc-details-title-wrap">
                  <div className="sc-details-title-line">
                    <h4>{selectedClass.name}</h4>
                    <span className="sc-badge-active-mini">● Active</span>
                  </div>
                  <span className="sc-details-subtext">Common equity shares with full voting rights</span>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="sc-details-tabs">
                {['Details', 'Rights', 'Terms', 'Holders (3)', 'History'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`sc-details-tab-btn ${activeDetailsTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveDetailsTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Key Value Details List */}
              <div className="sc-kv-list">
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Class Name</span>
                  <span className="sc-kv-val">{selectedClass.name}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Class Type</span>
                  <span className="sc-kv-val">{selectedClass.type}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Face Value</span>
                  <span className="sc-kv-val">₹ {selectedClass.faceValue}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Issued Shares</span>
                  <span className="sc-kv-val">{selectedClass.issuedShares}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Authorized Shares</span>
                  <span className="sc-kv-val">{selectedClass.authorizedShares}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Approx. Value</span>
                  <span className="sc-kv-val">{selectedClass.approxValue}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Voting Rights</span>
                  <span className="sc-kv-val">{selectedClass.votingRights}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Dividend Rights</span>
                  <span className="sc-kv-val">{selectedClass.dividendRights}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Transferability</span>
                  <span className="sc-kv-val">{selectedClass.transferability}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Investor Category</span>
                  <span className="sc-kv-val">{selectedClass.investorCategory}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Status</span>
                  <span className="sc-kv-val" style={{ color: '#15803d' }}>
                    <span className="sc-dot-green" style={{ display: 'inline-block', marginRight: '4px' }} />
                    Active
                  </span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Created On</span>
                  <span className="sc-kv-val">{selectedClass.createdOn}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Last Updated</span>
                  <span className="sc-kv-val">{selectedClass.lastUpdated}</span>
                </div>
                <div className="sc-kv-row">
                  <span className="sc-kv-label">Description</span>
                  <span className="sc-kv-desc">{selectedClass.description}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="sc-details-actions">
                <button className="sc-btn-edit" type="button">
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
                <button className="sc-btn-view-holders" type="button">
                  <Users size={12} />
                  <span>View Holders</span>
                </button>
                <button className="sc-btn-more-dropdown" type="button">
                  <span>More</span>
                  <ChevronDown size={11} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareClasses;
