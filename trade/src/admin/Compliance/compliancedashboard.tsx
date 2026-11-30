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
  const defaultSubsidiaryData = [
    { name: 'Atirath Holdings', compliant: 85, review: 25, nonCompliant: 15, total: 125 },
    { name: 'Atirath Traders', compliant: 70, review: 20, nonCompliant: 10, total: 100 },
    { name: 'Atirath Tech', compliant: 60, review: 15, nonCompliant: 5, total: 80 },
    { name: 'Farm Vantara', compliant: 45, review: 15, nonCompliant: 10, total: 70 },
  ];
  const subsidiaryData = (dashboardData?.subsidiaryData && dashboardData.subsidiaryData.length > 0)
    ? dashboardData.subsidiaryData
    : defaultSubsidiaryData;

  // Recent Compliance Alerts
  const recentAlerts = dashboardData?.recentAlerts || [];

  // Regulatory Filings Due
  const regulatoryFilings = dashboardData?.regulatoryFilings || [];

  // Open Compliance Cases
  const openCases = [
    {
      id: 1,
      caseId: 'CC-2026-001',
      entity: 'Atirath Traders',
      type: 'Unusual Transaction',
      assignedTo: 'Suresh Kumar',
      openedOn: '29 Sep 2026',
      status: 'Open',
      priority: 'High'
    },
    {
      id: 2,
      caseId: 'CC-2026-002',
      entity: 'Farm Vantara',
      type: 'KYC Verification',
      assignedTo: 'Priya Mehta',
      openedOn: '28 Sep 2026',
      status: 'Under Review',
      priority: 'Medium'
    },
    {
      id: 3,
      caseId: 'CC-2026-003',
      entity: 'Atirath Holdings',
      type: 'Restricted User',
      assignedTo: 'Rajesh Nair',
      openedOn: '27 Sep 2026',
      status: 'Open',
      priority: 'High'
    },
    {
      id: 4,
      caseId: 'CC-2026-004',
      entity: 'Atirath Technologies',
      type: 'Suspicious Transaction',
      assignedTo: 'Suresh Kumar',
      openedOn: '25 Sep 2026',
      status: 'Investigating',
      priority: 'High'
    },
    {
      id: 5,
      caseId: 'CC-2026-005',
      entity: 'Others',
      type: 'Share Transfer',
      assignedTo: 'Priya Mehta',
      openedOn: '24 Sep 2026',
      status: 'Resolved',
      priority: 'Low'
    }
  ];

  // Pending Approvals
  const pendingApprovals = [
    {
      id: 1,
      requestType: 'KYC Approval',
      entity: 'Atirath Traders',
      requestedOn: '29 Sep 2026',
      status: 'Pending'
    },
    {
      id: 2,
      requestType: 'Share Transfer',
      entity: 'Farm Vantara',
      requestedOn: '28 Sep 2026',
      status: 'Pending'
    },
    {
      id: 3,
      requestType: 'User Unblock',
      entity: 'Atirath Holdings',
      requestedOn: '26 Sep 2026',
      status: 'Pending'
    },
    {
      id: 4,
      requestType: 'Transaction Review',
      entity: 'Atirath Technologies',
      requestedOn: '25 Sep 2026',
      status: 'Under Review'
    },
    {
      id: 5,
      requestType: 'Document Approval',
      entity: 'Others',
      requestedOn: '24 Sep 2026',
      status: 'Pending'
    }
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

                  {subsidiaryData.map((item: any, i: number) => {
                    const maxHeight = 160;
                    const cHeight = (item.compliant / 125) * maxHeight;
                    const rHeight = (item.review / 125) * maxHeight;
                    const ncHeight = (item.nonCompliant / 125) * maxHeight;

                    return (
                      <div key={i} className="stacked-bar-col">
                        <span className="stacked-bar-total">{item.total}</span>
                        <div className="stacked-bar-stack">
                          <div 
                            className="stack-segment compliant" 
                            style={{ height: `${cHeight}px` }}
                            title={`Compliant: ${item.compliant}`}
                          />
                          <div 
                            className="stack-segment under-review" 
                            style={{ height: `${rHeight}px` }}
                            title={`Under Review: ${item.review}`}
                          />
                          {ncHeight > 0 && (
                            <div 
                              className="stack-segment non-compliant" 
                              style={{ height: `${ncHeight}px` }}
                              title={`Non Compliant: ${item.nonCompliant}`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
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
                    {/* Verified: 76.3% -> 163.0 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#34d399"
                      strokeWidth="15"
                      strokeDasharray="163.0 213.63"
                      strokeDashoffset="0"
                    />
                    {/* Under Review: 15.5% -> 33.11 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#fbbf24"
                      strokeWidth="15"
                      strokeDasharray="33.11 213.63"
                      strokeDashoffset="-163.0"
                    />
                    {/* Pending: 6.1% -> 13.03 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#fb923c"
                      strokeWidth="15"
                      strokeDasharray="13.03 213.63"
                      strokeDashoffset="-196.11"
                    />
                    {/* Rejected: 2.1% -> 4.49 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#f87171"
                      strokeWidth="15"
                      strokeDasharray="4.49 213.63"
                      strokeDashoffset="-209.14"
                    />
                  </g>
                  <text x="50" y="47" textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="800" fill="#0010a0">
                    342
                  </text>
                  <text x="50" y="60" textAnchor="middle" dominantBaseline="central" fontSize="6.5" fontWeight="600" fill="#64748b">
                    Total Investors
                  </text>
                </svg>
              </div>

              <div className="donut-legend-list">
                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#34d399' }}></span>
                    <span>Verified</span>
                  </div>
                  <span className="donut-legend-stats">76.3% (261)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                    <span>Under Review</span>
                  </div>
                  <span className="donut-legend-stats">15.5% (53)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#fb923c' }}></span>
                    <span>Pending</span>
                  </div>
                  <span className="donut-legend-stats">6.1% (21)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#f87171' }}></span>
                    <span>Rejected</span>
                  </div>
                  <span className="donut-legend-stats">2.1% (7)</span>
                </div>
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
                    {/* KYC Issues: 33.3% -> 71.2 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#3b82f6"
                      strokeWidth="15"
                      strokeDasharray="71.2 213.63"
                      strokeDashoffset="0"
                    />
                    {/* Transaction Alerts: 25.0% -> 53.41 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#fbbf24"
                      strokeWidth="15"
                      strokeDasharray="53.41 213.63"
                      strokeDashoffset="-71.2"
                    />
                    {/* Restricted User: 16.7% -> 35.61 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#fb923c"
                      strokeWidth="15"
                      strokeDasharray="35.61 213.63"
                      strokeDashoffset="-124.61"
                    />
                    {/* Share Transfer: 16.7% -> 35.61 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#c084fc"
                      strokeWidth="15"
                      strokeDasharray="35.61 213.63"
                      strokeDashoffset="-160.22"
                    />
                    {/* Others: 8.3% -> 17.8 */}
                    <circle
                      cx="50"
                      cy="50"
                      r="34"
                      fill="transparent"
                      stroke="#94a3b8"
                      strokeWidth="15"
                      strokeDasharray="17.8 213.63"
                      strokeDashoffset="-195.83"
                    />
                  </g>
                  <text x="50" y="47" textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="800" fill="#0010a0">
                    12
                  </text>
                  <text x="50" y="60" textAnchor="middle" dominantBaseline="central" fontSize="6.5" fontWeight="600" fill="#64748b">
                    Open Cases
                  </text>
                </svg>
              </div>

              <div className="donut-legend-list">
                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>KYC Issues</span>
                  </div>
                  <span className="donut-legend-stats">33.3% (4)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                    <span>Transaction Alerts</span>
                  </div>
                  <span className="donut-legend-stats">25.0% (3)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#fb923c' }}></span>
                    <span>Restricted User</span>
                  </div>
                  <span className="donut-legend-stats">16.7% (2)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#c084fc' }}></span>
                    <span>Share Transfer</span>
                  </div>
                  <span className="donut-legend-stats">16.7% (2)</span>
                </div>

                <div className="donut-legend-entry">
                  <div className="donut-legend-label">
                    <span className="legend-dot" style={{ backgroundColor: '#94a3b8' }}></span>
                    <span>Others</span>
                  </div>
                  <span className="donut-legend-stats">8.3% (1)</span>
                </div>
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
                  {recentAlerts.map((row: any) => (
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
                  ))}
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
                  {openCases.map((row) => (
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
                  ))}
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
                    {regulatoryFilings.map((row: any) => (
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
                    ))}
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
                    {pendingApprovals.map((row) => (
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
                    ))}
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
