import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  IndianRupee, 
  Calendar, 
  ChevronDown, 
  MoreVertical, 
  BarChart3, 
  ShieldCheck, 
  BarChart2, 
  Activity, 
  CheckCircle2, 
  FileText, 
  Clock, 
  Landmark,
  ArrowUp
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/subsidarystyle/SubsidiaryDashboard.css';
import { adminSubsidiaryApi } from '../adminApi';

// Reusable exact Donut Chart component
const DonutChart = ({ 
  data, 
  totalText, 
  subText 
}: { 
  data: { count: number; color: string }[]; 
  totalText: string; 
  subText: string;
}) => {
  const total = data.reduce((acc, curr) => acc + curr.count, 0);
  const size = 112;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((item, index) => {
          const percent = item.count / total;
          const strokeDasharray = `${percent * circumference} ${circumference}`;
          const strokeDashoffset = -accumulatedPercent * circumference;
          accumulatedPercent += percent;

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
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none'
      }}>
        <span style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{totalText}</span>
        <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 500, marginTop: '3px' }}>{subText}</span>
      </div>
    </div>
  );
};

const SubsidiaryDashboard = () => {
  const [selectedRange] = useState('01 Sep 2026 - 16 Sep 2026');
  const [selectedSubsidiary] = useState('All Subsidiaries');
  const [trendRange] = useState('Last 6 Months');
  const [subData, setSubData] = useState<any>(null);

  useEffect(() => {
    adminSubsidiaryApi.getDashboard(selectedSubsidiary)
      .then((data: any) => {
        if (data) setSubData(data);
      })
      .catch(console.warn);
  }, [selectedSubsidiary]);

  // KPI Data matching Screenshot 1
  const kpiData = [
    {
      title: 'Total Subsidiaries',
      value: subData?.kpis?.[0]?.value || '8',
      trend: subData?.kpis?.[0]?.change || '+14%',
      period: 'vs last quarter',
      colorClass: 'blue',
      icon: <Landmark size={22} />
    },
    {
      title: 'Active Projects',
      value: subData?.kpis?.[1]?.value || '24',
      trend: subData?.kpis?.[1]?.change || '+26%',
      period: 'vs last quarter',
      colorClass: 'green',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10c0-.34-.017-.676-.051-1.007L13 11V3.051C12.676 3.017 12.34 3 12 3v-1zm2 1.134V9h5.866A8.016 8.016 0 0 0 14 3.134z" />
        </svg>
      )
    },
    {
      title: 'Total Employees',
      value: subData?.kpis?.[2]?.value || '524',
      trend: subData?.kpis?.[2]?.change || '+12%',
      period: 'vs last quarter',
      colorClass: 'rose',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
        </svg>
      )
    },
    {
      title: 'Total Investment',
      value: subData?.kpis?.[3]?.value || '₹ 186.4 Cr',
      trend: subData?.kpis?.[3]?.change || '+22%',
      period: 'vs last quarter',
      colorClass: 'mint',
      icon: <IndianRupee size={22} strokeWidth={2.5} />
    },
    {
      title: 'Total Revenue (YTD)',
      value: subData?.kpis?.[4]?.value || '₹ 124.8 Cr',
      trend: subData?.kpis?.[4]?.change || '+18%',
      period: 'vs last quarter',
      colorClass: 'amber',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="10" width="4" height="11" rx="1.5" />
          <rect x="10" y="5" width="4" height="16" rx="1.5" />
          <rect x="17" y="2" width="4" height="19" rx="1.5" />
        </svg>
      )
    }
  ];

  // Performance Table Data (Exact 8 items from Screenshot 1)
  const performanceData = [
    { id: 1, name: 'Atirath Holdings', sector: 'Renewable Energy', projects: 6, employees: 120, investment: '52.9', revenue: '36.8', status: 'Active' },
    { id: 2, name: 'Atirath Technologies', sector: 'Technology', projects: 5, employees: 95, investment: '31.3', revenue: '18.6', status: 'Active' },
    { id: 3, name: 'Farm Vantara', sector: 'Agriculture', projects: 4, employees: 78, investment: '20.9', revenue: '12.4', status: 'Active' },
    { id: 4, name: 'Goeazymart', sector: 'Retail / FMCG', projects: 3, employees: 62, investment: '23.3', revenue: '14.2', status: 'Active' },
    { id: 5, name: 'Tri Energy Battery', sector: 'Energy Storage', projects: 2, employees: 48, investment: '11.6', revenue: '6.8', status: 'Active' },
    { id: 6, name: 'CS INTERIO', sector: 'Real Estate', projects: 2, employees: 28, investment: '7.3', revenue: '4.6', status: 'Active' },
    { id: 7, name: 'Royal One Heating', sector: 'Manufacturing', projects: 1, employees: 7, investment: '6.4', revenue: '3.0', status: 'Active' },
    { id: 8, name: 'NEU1 Smart Stay', sector: 'Hospitality', projects: 1, employees: 12, investment: '5.1', revenue: '2.8', status: 'Planning' },
  ];

  // Projects Status Donut Data
  const projectStatusData = [
    { label: 'Open', count: 6, percent: '25.0%', color: '#3b82f6' },
    { label: 'In Progress', count: 10, percent: '41.7%', color: '#22c55e' },
    { label: 'Completed', count: 5, percent: '20.8%', color: '#a855f7' },
    { label: 'On Hold', count: 2, percent: '8.3%', color: '#f59e0b' },
    { label: 'Cancelled', count: 1, percent: '4.2%', color: '#ef4444' },
  ];

  // Compliance Status Bars
  const complianceData = [
    { label: 'Statutory Compliance', percent: 92, color: '#22c55e' },
    { label: 'Environmental', percent: 78, color: '#0284c7' },
    { label: 'Financial Reporting', percent: 85, color: '#f59e0b' },
    { label: 'Regulatory Filings', percent: 88, color: '#a855f7' },
  ];

  // Employee Distribution Donut Data
  const employeeData = [
    { label: 'Management', count: 48, percent: '9.2%', color: '#3b82f6' },
    { label: 'Engineering', count: 186, percent: '35.5%', color: '#22c55e' },
    { label: 'Operations', count: 132, percent: '25.2%', color: '#f59e0b' },
    { label: 'Sales & Marketing', count: 78, percent: '14.9%', color: '#a855f7' },
    { label: 'Finance', count: 42, percent: '8.0%', color: '#f87171' },
    { label: 'HR & Admin', count: 38, percent: '7.3%', color: '#38bdf8' },
  ];

  // Trend Data for Investment vs Revenue
  const trendData = [
    { month: 'Apr', investment: 18.2, revenue: 11.5 },
    { month: 'May', investment: 21.4, revenue: 15.0 },
    { month: 'Jun', investment: 26.8, revenue: 19.5 },
    { month: 'Jul', investment: 32.6, revenue: 24.2 },
    { month: 'Aug', investment: 38.1, revenue: 29.8 },
    { month: 'Sep', investment: 45.3, revenue: 34.5 },
  ];

  // Recent Activities
  const recentActivities = [
    {
      time: '16 Sep 2026, 11:30 AM',
      subsidiary: 'Farm Vantara',
      activity: 'New project created – AP Expansion',
      user: 'Ramesh Kumar',
      iconBg: '#22c55e',
      icon: <CheckCircle2 size={11} color="#ffffff" strokeWidth={3} />
    },
    {
      time: '16 Sep 2026, 10:45 AM',
      subsidiary: 'Atirath Holdings',
      activity: 'Investment updated (₹ 5 Cr)',
      user: 'Priya Verma',
      iconBg: '#3b82f6',
      icon: <CheckCircle2 size={11} color="#ffffff" strokeWidth={3} />
    },
    {
      time: '15 Sep 2026, 04:20 PM',
      subsidiary: 'Goeazymart',
      activity: 'Compliance document submitted',
      user: 'Amit Singh',
      iconBg: '#ec4899',
      icon: <FileText size={11} color="#ffffff" strokeWidth={2.5} />
    },
    {
      time: '15 Sep 2026, 03:15 PM',
      subsidiary: 'Atirath Technologies',
      activity: 'New employee onboarded',
      user: 'Meera Reddy',
      iconBg: '#f97316',
      icon: <Users size={11} color="#ffffff" strokeWidth={2.5} />
    },
    {
      time: '14 Sep 2026, 12:10 PM',
      subsidiary: 'Tri Energy Battery',
      activity: 'Project milestone completed',
      user: 'Karthik R',
      iconBg: '#3b82f6',
      icon: <Clock size={11} color="#ffffff" strokeWidth={3} />
    }
  ];

  // Upcoming Milestones
  const upcomingMilestones = [
    {
      date: '20 Sep 2026',
      subsidiary: 'Farm Vantara',
      milestone: 'Land Acquisition Approval',
      status: 'Due Soon',
      statusClass: 'due-soon'
    },
    {
      date: '25 Sep 2026',
      subsidiary: 'Atirath Holdings',
      milestone: 'CBG Plant – Phase 1 Completion',
      status: 'On Track',
      statusClass: 'on-track'
    },
    {
      date: '28 Sep 2026',
      subsidiary: 'Goeazymart',
      milestone: 'Retail Platform Launch',
      status: 'On Track',
      statusClass: 'on-track'
    },
    {
      date: '30 Sep 2026',
      subsidiary: 'Atirath Technologies',
      milestone: 'Product Release v2.0',
      status: 'At Risk',
      statusClass: 'at-risk'
    },
    {
      date: '05 Oct 2026',
      subsidiary: 'CS INTERIO',
      milestone: 'Site Construction Start',
      status: 'On Track',
      statusClass: 'on-track'
    }
  ];

  return (
    <div className="subsidiary-dashboard-container">
      {/* Top Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration"
      />

      <div className="subsidiary-dashboard-content">
        {/* Header Title Area */}
        <div className="dashboard-header-row">
          <div className="dashboard-title-area">
            <h1>Subsidiary Dashboard</h1>
            <p>Overview of subsidiary operations, performance, compliance and key activities.</p>
          </div>

          <div className="dashboard-filters-area">
            <button className="filter-btn" type="button">
              <Calendar size={13} color="#64748b" />
              <span>{selectedRange}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>
            <button className="filter-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>
          </div>
        </div>

        {/* 5 KPI Stat Cards in Exactly 1 Row */}
        <div className="kpi-cards-row">
          {kpiData.map((kpi, idx) => (
            <div key={idx} className={`kpi-stat-card ${kpi.colorClass}`}>
              <div className={`kpi-icon-circle ${kpi.colorClass}`}>
                {kpi.icon}
              </div>
              <div className="kpi-stat-info">
                <span className="kpi-stat-title">{kpi.title}</span>
                <span className="kpi-stat-value">{kpi.value}</span>
                <div className="kpi-stat-trend positive">
                  <ArrowUp size={11} strokeWidth={3} />
                  <span>{kpi.trend}</span>
                  <span className="trend-subtext">{kpi.period}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Middle Section: Performance Table + Right Stacked Cards */}
        <div className="middle-section-grid">
          {/* Subsidiary Performance Overview Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <BarChart3 size={17} />
                </div>
                <h2>Subsidiary Performance Overview</h2>
              </div>
              <a href="#view-all" className="card-action-link" onClick={(e) => e.preventDefault()}>
                <span>View All</span>
                <ChevronDown size={12} />
              </a>
            </div>

            <div className="performance-table-wrap">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Subsidiary Name</th>
                    <th>Sector</th>
                    <th style={{ textAlign: 'center' }}>Active Projects</th>
                    <th style={{ textAlign: 'center' }}>Employees</th>
                    <th style={{ textAlign: 'right' }}>Investment (₹ Cr)</th>
                    <th style={{ textAlign: 'right' }}>Revenue (₹ Cr)</th>
                    <th style={{ textAlign: 'center' }}>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {performanceData.map((row) => (
                    <tr key={row.id}>
                      <td className="table-index">{row.id}</td>
                      <td className="company-name-cell">{row.name}</td>
                      <td style={{ color: '#475569' }}>{row.sector}</td>
                      <td style={{ textAlign: 'center', fontWeight: 500 }}>{row.projects}</td>
                      <td style={{ textAlign: 'center', fontWeight: 500 }}>{row.employees}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{row.investment}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{row.revenue}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge-status ${(row.status || '').toLowerCase()}`}>
                          {row.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="table-action-dots" type="button" title="Actions">
                          <MoreVertical size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Stacked Cards: Projects Status & Compliance */}
          <div className="right-stacked-cards">
            {/* Projects Status (All Subsidiaries) Card */}
            <div className="dashboard-card">
              <div className="card-header-bar">
                <div className="card-title-wrap">
                  <div className="card-title-icon">
                    <BarChart3 size={17} />
                  </div>
                  <h2>Projects Status (All Subsidiaries)</h2>
                </div>
                <a href="#view-all" className="card-action-link" onClick={(e) => e.preventDefault()}>
                  View All
                </a>
              </div>

              <div className="donut-chart-container">
                <DonutChart data={projectStatusData} totalText="24" subText="Total Projects" />

                <div className="donut-legend-list">
                  {projectStatusData.map((item, idx) => (
                    <div key={idx} className="legend-item">
                      <div className="legend-left">
                        <span className="legend-dot" style={{ backgroundColor: item.color }} />
                        <span>{item.label}</span>
                      </div>
                      <span className="legend-value">{item.count} ({item.percent})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Compliance Status Card */}
            <div className="dashboard-card">
              <div className="card-header-bar">
                <div className="card-title-wrap">
                  <div className="card-title-icon">
                    <ShieldCheck size={17} />
                  </div>
                  <h2>Compliance Status</h2>
                </div>
                <a href="#view-all" className="card-action-link" onClick={(e) => e.preventDefault()}>
                  View All
                </a>
              </div>

              <div className="compliance-bars-list">
                {complianceData.map((comp, idx) => (
                  <div key={idx} className="compliance-bar-item">
                    <span className="compliance-item-label">{comp.label}</span>
                    <div className="compliance-progress-track">
                      <div 
                        className="compliance-progress-fill" 
                        style={{ 
                          width: `${comp.percent}%`, 
                          backgroundColor: comp.color 
                        }} 
                      />
                    </div>
                    <span className="compliance-item-percent">{comp.percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Lower-Middle Section: Investment Trend & Employee Distribution */}
        <div className="lower-section-grid">
          {/* Investment vs Revenue Trend Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <BarChart2 size={17} />
                </div>
                <h2>Investment vs Revenue Trend</h2>
              </div>
              <button className="filter-btn" type="button" style={{ padding: '3px 8px', fontSize: '11.5px' }}>
                <span>{trendRange}</span>
                <ChevronDown size={11} color="#64748b" />
              </button>
            </div>

            <div className="trend-chart-wrapper">
              <svg className="trend-svg-container" viewBox="0 0 520 180" preserveAspectRatio="none">
                {/* Horizontal Grid lines */}
                {[0, 10, 20, 30, 40, 50, 60].map((val, idx) => {
                  const y = 148 - (val / 60) * 120;
                  return (
                    <g key={idx}>
                      <text x="22" y={y + 3.5} fill="#94a3b8" fontSize="9.5" textAnchor="end">
                        {val}
                      </text>
                      <line x1="30" y1={y} x2="510" y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
                    </g>
                  );
                })}

                {/* Y-axis label */}
                <text 
                  x="-88" 
                  y="9" 
                  fill="#64748b" 
                  fontSize="9.5" 
                  transform="rotate(-90)" 
                  textAnchor="middle" 
                  fontWeight="500"
                >
                  Amount (₹ Cr)
                </text>

                {/* Bars & Line chart points */}
                {trendData.map((item, idx) => {
                  const x = 65 + idx * 78;
                  const barHeight = (item.investment / 60) * 120;
                  const barY = 148 - barHeight;

                  return (
                    <g key={idx}>
                      {/* Investment Bar */}
                      <rect
                        x={x - 17}
                        y={barY}
                        width="34"
                        height={barHeight}
                        fill="#38bdf8"
                        rx="3"
                        opacity="0.9"
                      />
                      {/* Bar Value on top */}
                      <text 
                        x={x} 
                        y={barY - 5} 
                        fill="#1e293b" 
                        fontSize="9.5" 
                        fontWeight="600" 
                        textAnchor="middle"
                      >
                        {item.investment}
                      </text>

                      {/* X-axis label */}
                      <text 
                        x={x} 
                        y="166" 
                        fill="#64748b" 
                        fontSize="10" 
                        textAnchor="middle"
                      >
                        {item.month}
                      </text>
                    </g>
                  );
                })}

                {/* Revenue Line */}
                <path
                  d={trendData.map((item, idx) => {
                    const x = 65 + idx * 78;
                    const y = 148 - (item.revenue / 60) * 120;
                    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Revenue Dots */}
                {trendData.map((item, idx) => {
                  const x = 65 + idx * 78;
                  const y = 148 - (item.revenue / 60) * 120;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r="3.5"
                      fill="#eab308"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  );
                })}
              </svg>

              {/* Trend Legend */}
              <div className="trend-legend-bottom">
                <div className="trend-legend-item">
                  <span className="trend-color-box" style={{ backgroundColor: '#38bdf8' }} />
                  <span>Investment</span>
                </div>
                <div className="trend-legend-item">
                  <span className="trend-color-circle" style={{ backgroundColor: '#eab308' }} />
                  <span>Revenue</span>
                </div>
              </div>
            </div>
          </div>

          {/* Employee Distribution Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <Users size={17} />
                </div>
                <h2>Employee Distribution</h2>
              </div>
            </div>

            <div className="donut-chart-container">
              <DonutChart data={employeeData} totalText="524" subText="Total Employees" />

              <div className="donut-legend-list">
                {employeeData.map((item, idx) => (
                  <div key={idx} className="legend-item">
                    <div className="legend-left">
                      <span className="legend-dot" style={{ backgroundColor: item.color }} />
                      <span>{item.label}</span>
                    </div>
                    <span className="legend-value">{item.count} ({item.percent})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Recent Activities & Upcoming Milestones */}
        <div className="bottom-section-grid">
          {/* Recent Activities Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <Activity size={17} />
                </div>
                <h2>Recent Activities</h2>
              </div>
              <a href="#view-all" className="card-action-link" onClick={(e) => e.preventDefault()}>View All</a>
            </div>

            <div className="activity-table-wrap">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th style={{ width: '33%' }}>Date & Time</th>
                    <th style={{ width: '23%' }}>Subsidiary</th>
                    <th style={{ width: '26%' }}>Activity</th>
                    <th style={{ width: '18%', textAlign: 'right' }}>User</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((act, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="activity-time-cell">
                          <span 
                            className="activity-icon-badge" 
                            style={{ backgroundColor: act.iconBg }}
                          >
                            {act.icon}
                          </span>
                          <span>{act.time}</span>
                        </div>
                      </td>
                      <td className="activity-subsidiary-cell">{act.subsidiary}</td>
                      <td className="activity-desc-cell" title={act.activity}>{act.activity}</td>
                      <td className="activity-user-cell">{act.user}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Upcoming Milestones Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <Calendar size={17} />
                </div>
                <h2>Upcoming Milestones</h2>
              </div>
              <a href="#view-all" className="card-action-link" onClick={(e) => e.preventDefault()}>View All</a>
            </div>

            <div className="milestone-table-wrap">
              <table className="milestone-table">
                <thead>
                  <tr>
                    <th style={{ width: '22%' }}>Date</th>
                    <th style={{ width: '24%' }}>Subsidiary</th>
                    <th style={{ width: '34%' }}>Milestone</th>
                    <th style={{ width: '20%', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingMilestones.map((milestone, idx) => (
                    <tr key={idx}>
                      <td className="milestone-date-cell">
                        {milestone.date}
                      </td>
                      <td className="milestone-subsidiary-cell">
                        {milestone.subsidiary}
                      </td>
                      <td className="milestone-desc-cell" title={milestone.milestone}>
                        {milestone.milestone}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge-milestone ${milestone.statusClass}`}>
                          {milestone.status}
                        </span>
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

export default SubsidiaryDashboard;
