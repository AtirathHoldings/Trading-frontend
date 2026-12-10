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
  const total = data.reduce((acc, curr) => acc + (curr.count || 0), 0);
  const size = 112;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        {total > 0 && data.map((item, index) => {
          const percent = total > 0 ? (item.count || 0) / total : 0;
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

  // KPI Data matching API
  const kpiData = [
    {
      title: 'Total Subsidiaries',
      value: subData?.kpis?.[0]?.value || subData?.totalSubsidiaries || '0',
      trend: subData?.kpis?.[0]?.change || '+0%',
      period: 'vs last quarter',
      colorClass: 'blue',
      icon: <Landmark size={22} />
    },
    {
      title: 'Active Projects',
      value: subData?.kpis?.[1]?.value || subData?.activeProjects || '0',
      trend: subData?.kpis?.[1]?.change || '+0%',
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
      value: subData?.kpis?.[2]?.value || subData?.totalEmployees || '0',
      trend: subData?.kpis?.[2]?.change || '+0%',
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
      value: subData?.kpis?.[3]?.value || subData?.totalInvestment || '₹ 0',
      trend: subData?.kpis?.[3]?.change || '+0%',
      period: 'vs last quarter',
      colorClass: 'mint',
      icon: <IndianRupee size={22} strokeWidth={2.5} />
    },
    {
      title: 'Total Revenue (YTD)',
      value: subData?.kpis?.[4]?.value || subData?.totalRevenue || '₹ 0',
      trend: subData?.kpis?.[4]?.change || '+0%',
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

  // Performance Table Data
  const performanceData: any[] = subData?.performanceData || subData?.subsidiaries || [];

  // Projects Status Donut Data
  const projectStatusData: any[] = subData?.projectStatusData || subData?.projectStatus || [];

  // Compliance Status Bars
  const complianceData: any[] = subData?.complianceData || subData?.compliance || [];

  // Employee Distribution Donut Data
  const employeeData: any[] = subData?.employeeData || subData?.employeeDistribution || [];

  // Trend Data for Investment vs Revenue
  const trendData: any[] = subData?.trendData || [];

  // Recent Activities
  const recentActivities: any[] = subData?.recentActivities || subData?.activities || [];

  // Upcoming Milestones
  const upcomingMilestones: any[] = subData?.upcomingMilestones || subData?.milestones || [];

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
                  {performanceData.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No subsidiaries found
                      </td>
                    </tr>
                  ) : (
                    performanceData.map((row) => (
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
                    ))
                  )}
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
                <DonutChart data={projectStatusData} totalText={String(projectStatusData.reduce((acc: number, c: any) => acc + (c.count || 0), 0))} subText="Total Projects" />

                <div className="donut-legend-list">
                  {projectStatusData.length === 0 ? (
                    <div style={{ padding: '16px', color: '#94a3b8', fontSize: '12px', textAlign: 'center' }}>
                      No project status data
                    </div>
                  ) : (
                    projectStatusData.map((item, idx) => (
                      <div key={idx} className="legend-item">
                        <div className="legend-left">
                          <span className="legend-dot" style={{ backgroundColor: item.color }} />
                          <span>{item.label}</span>
                        </div>
                        <span className="legend-value">{item.count} ({item.percent})</span>
                      </div>
                    ))
                  )}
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
                {complianceData.length === 0 ? (
                  <div style={{ padding: '24px', color: '#94a3b8', fontSize: '12px', textAlign: 'center' }}>
                    No compliance records available
                  </div>
                ) : (
                  complianceData.map((comp, idx) => (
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
                  ))
                )}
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
              {trendData.length === 0 ? (
                <div style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '13px' }}>
                  No trend data available
                </div>
              ) : (
                <>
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
                </>
              )}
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
              <DonutChart data={employeeData} totalText={String(employeeData.reduce((acc: number, c: any) => acc + (c.count || 0), 0))} subText="Total Employees" />

              <div className="donut-legend-list">
                {employeeData.length === 0 ? (
                  <div style={{ padding: '16px', color: '#94a3b8', fontSize: '12px', textAlign: 'center' }}>
                    No employee distribution data
                  </div>
                ) : (
                  employeeData.map((item, idx) => (
                    <div key={idx} className="legend-item">
                      <div className="legend-left">
                        <span className="legend-dot" style={{ backgroundColor: item.color }} />
                        <span>{item.label}</span>
                      </div>
                      <span className="legend-value">{item.count} ({item.percent})</span>
                    </div>
                  ))
                )}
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
                  {recentActivities.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No recent activities found
                      </td>
                    </tr>
                  ) : (
                    recentActivities.map((act, idx) => (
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
                    ))
                  )}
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
                  {upcomingMilestones.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No upcoming milestones found
                      </td>
                    </tr>
                  ) : (
                    upcomingMilestones.map((milestone, idx) => (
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
                    ))
                  )}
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
