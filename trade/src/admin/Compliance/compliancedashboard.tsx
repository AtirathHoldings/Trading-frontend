import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminComplianceApi } from '../adminApi';
import { 
  ShieldCheck, Users, AlertTriangle, FileText, BarChart2, 
  PieChart, Calendar, ChevronDown, MoreVertical, ArrowUpRight,
  Clock, ShieldAlert, Upload
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/Compliancestyle/compliancedashboard.css';

const ComplianceDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedEntity, setSelectedEntity] = useState('Atirath Holdings');
  const [selectedDateRange, setSelectedDateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    adminComplianceApi.getDashboard(selectedEntity, selectedDateRange)
      .then((data: any) => {
        if (data) {
          setDashboardData(data);
        }
      })
      .catch(console.warn);
  }, [selectedEntity, selectedDateRange]);

  // KPI summary data
  const kpiData = [
    {
      title: 'Total Entities',
      value: dashboardData?.kpis?.[0]?.value || '0',
      change: dashboardData?.kpis?.[0]?.change || '+0%',
      isPositive: true,
      timeframe: 'vs last quarter',
      icon: <ShieldCheck size={24} />,
      colorClass: 'blue'
    },
    {
      title: 'KYC Verified',
      value: dashboardData?.kpis?.[1]?.value || '0',
      change: dashboardData?.kpis?.[1]?.change || '+0%',
      isPositive: true,
      timeframe: 'vs last quarter',
      icon: <Users size={24} />,
      colorClass: 'green'
    },
    {
      title: 'Open Compliance Cases',
      value: dashboardData?.kpis?.[2]?.value || '0',
      change: dashboardData?.kpis?.[2]?.change || '+0%',
      isPositive: false,
      timeframe: 'vs last quarter',
      icon: <AlertTriangle size={24} />,
      colorClass: 'pink'
    },
    {
      title: 'Regulatory Filings Due',
      value: dashboardData?.kpis?.[3]?.value || '0',
      change: dashboardData?.kpis?.[3]?.change || '+0%',
      isPositive: false,
      timeframe: 'vs last quarter',
      icon: <FileText size={24} />,
      colorClass: 'slate-blue'
    }
  ];

  // Stacked Bar Data
  const subsidiaryData = (dashboardData?.subsidiaryData && dashboardData.subsidiaryData.length > 0)
    ? dashboardData.subsidiaryData
    : (dashboardData?.complianceStatusBySubsidiary && dashboardData.complianceStatusBySubsidiary.length > 0)
    ? dashboardData.complianceStatusBySubsidiary.map((cs: any) => ({
        name: cs.entityName || cs.name || '',
        compliant: cs.compliant || 0,
        review: cs.underReview || cs.review || 0,
        nonCompliant: cs.nonCompliant || 0,
        total: cs.total || 0
      }))
    : [];

  // Recent Compliance Alerts
  const recentAlerts = dashboardData?.recentComplianceAlerts || dashboardData?.recentAlerts || [];

  // Regulatory Filings Due
  const regulatoryFilings = dashboardData?.regulatoryFilingsDue || dashboardData?.regulatoryFilings || [];

  // Open Compliance Cases
  const openCases = dashboardData?.openComplianceCases || dashboardData?.openCases || [];

  // Pending Approvals
  const pendingApprovals = dashboardData?.pendingApprovals || [];

  // KYC Donut Data
  const kycTotal = dashboardData?.kycStatus?.totalInvestors || 0;
  const kycSlices = (dashboardData?.kycStatus?.slices && dashboardData.kycStatus.slices.length > 0)
    ? dashboardData.kycStatus.slices
    : [
        { label: 'Verified', percentage: 0, count: 0, color: '#34d399' },
        { label: 'Under Review', percentage: 0, count: 0, color: '#fbbf24' },
        { label: 'Pending', percentage: 0, count: 0, color: '#fb923c' },
        { label: 'Rejected', percentage: 0, count: 0, color: '#f87171' },
      ];

  // Cases Donut Data
  const casesTotal = dashboardData?.complianceCases?.openCases || 0;
  const caseSlices = (dashboardData?.complianceCases?.slices && dashboardData.complianceCases.slices.length > 0)
    ? dashboardData.complianceCases.slices
    : [
        { label: 'KYC Issues', percentage: 0, count: 0, color: '#3b82f6' },
        { label: 'Transaction Alerts', percentage: 0, count: 0, color: '#fbbf24' },
        { label: 'Restricted User', percentage: 0, count: 0, color: '#fb923c' },
        { label: 'Share Transfer', percentage: 0, count: 0, color: '#c084fc' },
        { label: 'Others', percentage: 0, count: 0, color: '#94a3b8' },
      ];

  const getRiskBadgeClass = (risk: string) => {
    switch ((risk || "").toLowerCase()) {
      case 'high':
        return 'badge-risk-high';
      case 'medium':
        return 'badge-risk-medium';
      case 'low':
        return 'badge-risk-low';
      default:
        return 'badge-status-default';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch ((status || "").toLowerCase()) {
      case 'open':
        return 'badge-status-open';
      case 'under review':
        return 'badge-status-review';
      case 'investigating':
        return 'badge-status-investigating';
      case 'in progress':
        return 'badge-status-progress';
      case 'resolved':
        return 'badge-status-resolved';
      case 'pending':
        return 'badge-status-pending';
      case 'not started':
        return 'badge-status-default';
      default:
        return 'badge-status-default';
    }
  };

  return (
    <div className="compliance-dashboard-wrapper">
      <Header placeholder="Search companies, subsidiaries, trades, projects, reports..." />

      <div className="compliance-dashboard-content">
        {/* Header Title & Filters (Side-by-side / Opposite each other) */}
        <div className="compliance-header-section">
          <div className="compliance-header-row">
            <div className="compliance-title-group">
              <h1>Compliance Dashboard</h1>
              <p>Monitor regulatory compliance, KYC status, transactions and risk alerts across all subsidiaries.</p>
            </div>

            <div className="compliance-filters-group">
              <div className="compliance-dropdown">
                <select 
                  value={selectedEntity} 
                  onChange={(e) => setSelectedEntity(e.target.value)}
                >
                  <option value="Atirath Holdings">Atirath Holdings</option>
                  <option value="Atirath Traders">Atirath Traders</option>
                  <option value="Atirath Technologies">Atirath Technologies</option>
                  <option value="Farm Vantara">Farm Vantara</option>
                  <option value="All Subsidiaries">All Subsidiaries</option>
                </select>
                <ChevronDown size={14} color="#1d4ed8" />
              </div>

              <div className="compliance-date-filter">
                <Calendar size={15} color="#1d4ed8" />
                <span>{selectedDateRange}</span>
                <ChevronDown size={14} color="#1d4ed8" />
              </div>
            </div>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="compliance-kpi-grid">
          {/* Card 1: Total Entities */}
          <div className="compliance-kpi-card card-blue">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DBEAFE"/>
                <path d="M24 13L33 17V24C33 29.5 29.2 34.6 24 36C18.8 34.6 15 29.5 15 24V17L24 13Z" fill="#1D4ED8"/>
                <path d="M21 24.5L23 26.5L27.5 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">Total Entities</div>
              <div className="compliance-kpi-value">5</div>
              <div className="compliance-kpi-trend positive">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">+25%</span>
                </div>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: KYC Verified */}
          <div className="compliance-kpi-card card-green">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DCFCE7"/>
                <path d="M21 20C22.6569 20 24 18.6569 24 17C24 15.3431 22.6569 14 21 14C19.3431 14 18 15.3431 18 17C18 18.6569 19.3431 20 21 20Z" fill="#10B981"/>
                <path d="M15 28C15 25.5 17 23 21 23C25 23 27 25.5 27 28V29H15V28Z" fill="#10B981"/>
                <path d="M26 15C27.1 15 28 15.9 28 17C28 18.1 27.1 19 26 19" stroke="#10B981" strokeWidth="2" strokeLinecap="round"/>
                <path d="M28 23.5C29.5 24.2 30.5 25.5 30.5 27.5V28.5H28" stroke="#10B981" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">KYC Verified</div>
              <div className="compliance-kpi-value">342</div>
              <div className="compliance-kpi-trend positive">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">+18%</span>
                </div>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Open Compliance Cases */}
          <div className="compliance-kpi-card card-pink">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#FEE2E2"/>
                <path d="M24 14L34 32H14L24 14Z" fill="#EF4444"/>
                <path d="M24 21V25" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="24" cy="28.5" r="1.2" fill="white"/>
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">Open Compliance Cases</div>
              <div className="compliance-kpi-value">12</div>
              <div className="compliance-kpi-trend negative">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">+50%</span>
                </div>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Regulatory Filings Due */}
          <div className="compliance-kpi-card card-purple-blue">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DBEAFE"/>
                <path d="M17 14C17 12.8954 17.8954 12 19 12H25.5L31 17.5V32C31 33.1046 30.1046 34 29 34H19C17.8954 34 17 33.1046 17 32V14Z" fill="#1D4ED8"/>
                <path d="M21 20H27" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M21 24H27" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M21 28H25" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">Regulatory Filings Due</div>
              <div className="compliance-kpi-value">5</div>
              <div className="compliance-kpi-trend negative">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">+25%</span>
                </div>
                <span className="subtext">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section: 3 Analytics Visualizations */}
        <div className="compliance-charts-grid">
          {/* 1. Compliance Status by Subsidiary (Stacked Bar Chart) */}
          <div className="compliance-chart-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <BarChart2 size={13} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>Compliance Status by Subsidiary</span>
              </div>
            </div>

            <div className="stacked-bar-container">
              <div className="stacked-bar-body">
                <div className="stacked-y-axis-label">No. of Entities</div>
                <div className="stacked-y-axis">
                  <span>125</span>
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                  <span>0</span>
                </div>
                <div className="stacked-bars-area">
                  <div className="stacked-grid-lines">
                    <div className="stacked-grid-line"></div>
                    <div className="stacked-grid-line"></div>
                    <div className="stacked-grid-line"></div>
                    <div className="stacked-grid-line"></div>
                    <div className="stacked-grid-line"></div>
                    <div className="stacked-grid-line"></div>
                  </div>

                  {subsidiaryData.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '160px', color: '#64748b', fontSize: '13px' }}>
                      No subsidiary compliance data available
                    </div>
                  ) : (
                    subsidiaryData.map((item: any, i: number) => {
                      const maxHeight = 160;
                      const maxVal = Math.max(...subsidiaryData.map((d: any) => d.total || 1), 100);
                      const cHeight = ((item.compliant || 0) / maxVal) * maxHeight;
                      const rHeight = ((item.review || 0) / maxVal) * maxHeight;
                      const ncHeight = ((item.nonCompliant || 0) / maxVal) * maxHeight;

                      return (
                        <div key={i} className="stacked-bar-col">
                          <span className="stacked-bar-total">{item.total || 0}</span>
                          <div className="stacked-bar-stack">
                            <div 
                              className="stack-segment compliant" 
                              style={{ height: `${cHeight}px` }}
                              title={`Compliant: ${item.compliant || 0}`}
                            />
                            <div 
                              className="stack-segment under-review" 
                              style={{ height: `${rHeight}px` }}
                              title={`Under Review: ${item.review || 0}`}
                            />
                            {ncHeight > 0 && (
                              <div 
                                className="stack-segment non-compliant" 
                                style={{ height: `${ncHeight}px` }}
                                title={`Non Compliant: ${item.nonCompliant || 0}`}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="stacked-x-axis">
                {subsidiaryData.map((item: any, i: number) => (
                  <span key={i} className="stacked-x-label">{item.name}</span>
                ))}
              </div>

              <div className="chart-legend-row">
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: '#34d399' }}></span>
                  <span>Compliant</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                  <span>Under Review</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                  <span>Non Compliant</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. KYC Status (Donut Chart) */}
          <div className="compliance-chart-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <PieChart size={13} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>KYC Status</span>
              </div>
              <button 
                className="compliance-view-all-btn"
                onClick={() => navigate('/compliance/kyc-review')}
                title="View All KYC Reviews"
              >
                View All &gt;
              </button>
            </div>

            <div className="donut-chart-layout">
              <div className="donut-visual-container">
                <svg className="donut-svg" viewBox="0 0 100 100">
                  <g transform="rotate(-90 50 50)">
                    {kycTotal === 0 ? (
                      <circle
                        cx="50"
                        cy="50"
                        r="34"
                        fill="transparent"
                        stroke="#e2e8f0"
                        strokeWidth="15"
                      />
                    ) : (
                      (() => {
                        let offset = 0;
                        const circumference = 213.63;
                        return kycSlices.map((slice: any, idx: number) => {
                          const dash = (slice.percentage / 100) * circumference;
                          const currentOffset = offset;
                          offset -= dash;
                          return (
                            <circle
                              key={idx}
                              cx="50"
                              cy="50"
                              r="34"
                              fill="transparent"
                              stroke={slice.color || '#34d399'}
                              strokeWidth="15"
                              strokeDasharray={`${dash} ${circumference}`}
                              strokeDashoffset={currentOffset}
                            />
                          );
                        });
                      })()
                    )}
                  </g>
                  <text x="50" y="47" textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="800" fill="#0010a0">
                    {kycTotal}
                  </text>
                  <text x="50" y="60" textAnchor="middle" dominantBaseline="central" fontSize="6.5" fontWeight="600" fill="#64748b">
                    Total Investors
                  </text>
                </svg>
              </div>

              <div className="donut-legend-list">
                {kycSlices.map((slice: any, idx: number) => (
                  <div className="donut-legend-entry" key={idx}>
                    <div className="donut-legend-label">
                      <span className="legend-dot" style={{ backgroundColor: slice.color || '#34d399' }}></span>
                      <span>{slice.label}</span>
                    </div>
                    <span className="donut-legend-stats">{slice.percentage}% ({slice.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Compliance Cases (Donut Chart) */}
          <div className="compliance-chart-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <BarChart2 size={13} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>Compliance Cases</span>
              </div>
            </div>

            <div className="donut-chart-layout">
              <div className="donut-visual-container">
                <svg className="donut-svg" viewBox="0 0 100 100">
                  <g transform="rotate(-90 50 50)">
                    {casesTotal === 0 ? (
                      <circle
                        cx="50"
                        cy="50"
                        r="34"
                        fill="transparent"
                        stroke="#e2e8f0"
                        strokeWidth="15"
                      />
                    ) : (
                      (() => {
                        let offset = 0;
                        const circumference = 213.63;
                        return caseSlices.map((slice: any, idx: number) => {
                          const dash = (slice.percentage / 100) * circumference;
                          const currentOffset = offset;
                          offset -= dash;
                          return (
                            <circle
                              key={idx}
                              cx="50"
                              cy="50"
                              r="34"
                              fill="transparent"
                              stroke={slice.color || '#3b82f6'}
                              strokeWidth="15"
                              strokeDasharray={`${dash} ${circumference}`}
                              strokeDashoffset={currentOffset}
                            />
                          );
                        });
                      })()
                    )}
                  </g>
                  <text x="50" y="47" textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="800" fill="#0010a0">
                    {casesTotal}
                  </text>
                  <text x="50" y="60" textAnchor="middle" dominantBaseline="central" fontSize="6.5" fontWeight="600" fill="#64748b">
                    Open Cases
                  </text>
                </svg>
              </div>

              <div className="donut-legend-list">
                {caseSlices.map((slice: any, idx: number) => (
                  <div className="donut-legend-entry" key={idx}>
                    <div className="donut-legend-label">
                      <span className="legend-dot" style={{ backgroundColor: slice.color || '#3b82f6' }}></span>
                      <span>{slice.label}</span>
                    </div>
                    <span className="donut-legend-stats">{slice.percentage}% ({slice.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Tables Layout */}
        <div className="compliance-tables-vertical-layout">
          {/* 1. Recent Compliance Alerts */}
          <div className="compliance-table-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <ShieldAlert size={14} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>Recent Compliance Alerts</span>
              </div>
              <button 
                className="compliance-view-all" 
                onClick={() => navigate('/compliance/alerts')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              >
                View All &gt;
              </button>
            </div>

            <div className="compliance-table-container">
              <table className="compliance-custom-table">
                <thead>
                  <tr>
                    <th className="table-index">#</th>
                    <th>Date & Time</th>
                    <th>Entity</th>
                    <th>Type</th>
                    <th>Risk Level</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent compliance alerts found
                      </td>
                    </tr>
                  ) : (
                    recentAlerts.map((row: any) => (
                      <tr key={row.id}>
                        <td className="table-index">{row.id}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{row.dateTime}</td>
                        <td style={{ fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                        <td>{row.type}</td>
                        <td>
                          <span className={`comp-badge ${getRiskBadgeClass(row.risk)}`}>
                            {row.risk}
                          </span>
                        </td>
                        <td style={{ color: '#1e293b' }}>
                          {row.description}
                        </td>
                        <td>
                          <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                            {row.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button className="table-more-action" title="More Actions">
                            <MoreVertical size={16} color="#1d4ed8" strokeWidth={2.5} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. dani kinda: Open Compliance Cases */}
          <div className="compliance-table-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <ShieldCheck size={14} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>Open Compliance Cases</span>
              </div>
              <a href="#view-cases" className="compliance-view-all">View All</a>
            </div>

            <div className="compliance-table-container">
              <table className="compliance-custom-table">
                <thead>
                  <tr>
                    <th className="table-index">#</th>
                    <th>Case ID</th>
                    <th>Entity</th>
                    <th>Type</th>
                    <th>Assigned To</th>
                    <th>Opened On</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {openCases.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No open compliance cases found
                      </td>
                    </tr>
                  ) : (
                    openCases.map((row: any) => (
                      <tr key={row.id}>
                        <td className="table-index">{row.id}</td>
                        <td style={{ fontWeight: 700, color: '#1d4ed8' }}>{row.caseId}</td>
                        <td style={{ fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                        <td>{row.type}</td>
                        <td>{row.assignedTo}</td>
                        <td>{row.openedOn}</td>
                        <td>
                          <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>
                          <span className={`comp-badge ${getRiskBadgeClass(row.priority)}`}>
                            {row.priority}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button className="table-more-action" title="More Actions">
                            <MoreVertical size={16} color="#1d4ed8" strokeWidth={2.5} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. dani kinda: Regulatory Filings Due and Pending Approvals pakka pakkana */}
          <div className="compliance-tables-side-by-side">
            {/* Table 3: Regulatory Filings Due */}
            <div className="compliance-table-card">
              <div className="compliance-card-header">
                <div className="compliance-card-title">
                  <div className="chart-header-badge">
                    <FileText size={14} color="#ffffff" strokeWidth={2.5} />
                  </div>
                  <span>Regulatory Filings Due</span>
                </div>
                <a href="#view-filings" className="compliance-view-all">View All</a>
              </div>

              <div className="compliance-table-container">
                <table className="compliance-custom-table">
                  <thead>
                    <tr>
                      <th className="table-index">#</th>
                      <th>Filing Type</th>
                      <th>Entity</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regulatoryFilings.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No regulatory filings due
                        </td>
                      </tr>
                    ) : (
                      regulatoryFilings.map((row: any) => (
                        <tr key={row.id}>
                          <td className="table-index">{row.id}</td>
                          <td style={{ fontWeight: 600 }}>{row.type}</td>
                          <td style={{ fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                          <td>{row.dueDate}</td>
                          <td>
                            <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                              {row.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="table-more-action" title="More Actions">
                              <MoreVertical size={16} color="#1d4ed8" strokeWidth={2.5} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 4: Pending Approvals */}
            <div className="compliance-table-card">
              <div className="compliance-card-header">
                <div className="compliance-card-title">
                  <div className="chart-header-badge">
                    <Upload size={14} color="#ffffff" strokeWidth={2.5} />
                  </div>
                  <span>Pending Approvals</span>
                </div>
                <a href="#view-approvals" className="compliance-view-all">View All</a>
              </div>

              <div className="compliance-table-container">
                <table className="compliance-custom-table">
                  <thead>
                    <tr>
                      <th className="table-index">#</th>
                      <th>Request Type</th>
                      <th>Entity</th>
                      <th>Requested On</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingApprovals.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No pending approvals found
                        </td>
                      </tr>
                    ) : (
                      pendingApprovals.map((row: any) => (
                        <tr key={row.id}>
                          <td className="table-index">{row.id}</td>
                          <td style={{ fontWeight: 600 }}>{row.requestType}</td>
                          <td style={{ fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                          <td>{row.requestedOn}</td>
                          <td>
                            <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                              {row.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="table-more-action" title="More Actions">
                              <MoreVertical size={16} color="#1d4ed8" strokeWidth={2.5} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceDashboard;
