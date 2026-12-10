import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Globe, 
  Mail, 
  Phone, 
  ExternalLink, 
  Edit3, 
  ChevronDown, 
  PieChart as PieChartIcon, 
  BarChart2, 
  Users, 
  Activity, 
  IndianRupee, 
  Factory, 
  Mountain, 
  Building, 
  CheckCircle2, 
  FileText, 
  MessageSquare,
  ArrowUp,
  Sparkles,
  Zap,
  Landmark,
  Clock
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import buildingImg from '../../assets/images/building.jpg';
import '../../adminstyle/subsidarystyle/CompanyProfile.css';

// Reusable Donut Chart for Shareholding Pattern
const ShareholdingDonut = ({ data = [] }: { data?: { label: string; percent: number; color: string }[] }) => {
  const size = 100;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;
  const total = data.reduce((acc, curr) => acc + (curr.percent || 0), 0);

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
          const sliceFraction = item.percent / total;
          const strokeDasharray = `${sliceFraction * circumference} ${circumference}`;
          const strokeDashoffset = -accumulatedPercent * circumference;
          accumulatedPercent += sliceFraction;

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
        <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{total > 0 ? `${Math.round(total)}%` : '0%'}</span>
        <span style={{ fontSize: '8.5px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total</span>
      </div>
    </div>
  );
};

const CompanyProfile = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCompanyProfile(selectedSubsidiary).then((data: any) => {
      if (isMounted && data) {
        setProfileData(data);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const tabs = [
    'Overview',
    'Key Details',
    'Financials',
    'Shareholding',
    'Projects',
    'Plants',
    'Land Assets',
    'Employees',
    'Compliance',
    'Documents',
    'Activity Log'
  ];

  // 5 KPI Stat Cards
  const kpiStats = [
    {
      title: 'Total Projects',
      value: profileData?.kpis?.[0]?.value || profileData?.totalProjects || '0',
      trend: profileData?.kpis?.[0]?.change || '+0%',
      subtext: 'vs last quarter',
      colorClass: 'blue',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="11" width="4" height="10" rx="1.5" />
          <rect x="10" y="6" width="4" height="15" rx="1.5" />
          <rect x="17" y="2" width="4" height="19" rx="1.5" />
        </svg>
      )
    },
    {
      title: 'Total Plants',
      value: profileData?.kpis?.[1]?.value || profileData?.totalPlants || '0',
      trend: profileData?.kpis?.[1]?.change || '+0%',
      subtext: 'vs last quarter',
      colorClass: 'green',
      icon: <Factory size={20} />
    },
    {
      title: 'Land Area (Acres)',
      value: profileData?.kpis?.[2]?.value || profileData?.landArea || '0',
      trend: profileData?.kpis?.[2]?.change || '+0%',
      subtext: 'vs last quarter',
      colorClass: 'amber',
      icon: <Mountain size={20} />
    },
    {
      title: 'Total Employees',
      value: profileData?.kpis?.[3]?.value || profileData?.totalEmployees || '0',
      trend: profileData?.kpis?.[3]?.change || '+0%',
      subtext: 'vs last quarter',
      colorClass: 'purple',
      icon: <Users size={20} />
    },
    {
      title: 'Total Revenue (YTD)',
      value: profileData?.kpis?.[4]?.value || profileData?.totalRevenue || '₹ 0',
      trend: profileData?.kpis?.[4]?.change || '+0%',
      subtext: 'vs last quarter',
      colorClass: 'rose',
      icon: <IndianRupee size={20} strokeWidth={2.5} />
    }
  ];

  // Financial summary data for bar chart
  const financialData: any[] = Array.isArray(profileData?.financialData) ? profileData.financialData : [];

  // Key Management List
  const managementList: any[] = Array.isArray(profileData?.managementList)
    ? profileData.managementList
    : (Array.isArray(profileData?.management) ? profileData.management : []);

  // Recent Activities
  const recentActivities: any[] = Array.isArray(profileData?.recentActivities)
    ? profileData.recentActivities
    : (Array.isArray(profileData?.activities) ? profileData.activities : []);

  // Shareholding pattern
  const shareholdingPattern: any[] = Array.isArray(profileData?.shareholdingPattern)
    ? profileData.shareholdingPattern
    : [];

  return (
    <div className="company-profile-container">
      {/* Header */}
      <Header 
        placeholder="Search companies, subsidiaries, trades, members, reports..." 
        userSubtitle="Subsidiary Administration"
      />

      <div className="company-profile-content">
        {/* Header Title Area */}
        <div className="profile-header-row">
          <div className="profile-title-area">
            <h1>Subsidiary Company Profile</h1>
            <p>View and manage complete details, operations, financials and compliance for the subsidiary.</p>
          </div>

          <div className="profile-actions-area">
            <button className="profile-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>
            <div className="profile-status-pill">
              <span className="status-dot-green" />
              <span>Active</span>
              <ChevronDown size={13} color="#15803d" />
            </div>
            <button className="btn-edit-details" type="button">
              <Edit3 size={13} />
              <span>Edit Details</span>
            </button>
          </div>
        </div>

        {/* Company Summary Banner Card */}
        <div className="company-summary-card">
          <img 
            src={buildingImg} 
            alt="Atirath Holdings Building" 
            className="company-building-img"
          />
          <div className="company-summary-details">
            <div className="company-title-line">
              <h2>Atirath Holdings India Limited</h2>
              <span className="badge-active-green">Active</span>
            </div>
            <div className="company-sub-line">
              <span><strong>CIN:</strong> U40109TG2020PLC138765</span>
              <span className="sub-line-sep">|</span>
              <span><strong>Incorporation Date:</strong> 15 Jan 2020</span>
            </div>
            <p className="company-desc-text">
              EPC company for CBG plants from Napier Grass, residues and organic waste.
            </p>
            <div className="company-meta-strip">
              <div className="meta-strip-item">
                <div className="meta-strip-icon-box">
                  <Landmark size={18} color="#2563eb" />
                </div>
                <div className="meta-strip-text-box">
                  <span className="meta-strip-label">Company Type</span>
                  <span className="meta-strip-value">Public Limited</span>
                </div>
              </div>

              <div className="meta-strip-divider" />

              <div className="meta-strip-item">
                <div className="meta-strip-icon-box">
                  <Factory size={18} color="#2563eb" />
                </div>
                <div className="meta-strip-text-box">
                  <span className="meta-strip-label">Industry</span>
                  <span className="meta-strip-value">Renewable Energy</span>
                </div>
              </div>

              <div className="meta-strip-divider" />

              <div className="meta-strip-item">
                <div className="meta-strip-icon-box">
                  <MapPin size={18} color="#2563eb" />
                </div>
                <div className="meta-strip-text-box">
                  <span className="meta-strip-label">Head Office</span>
                  <span className="meta-strip-value">Hyderabad, Telangana</span>
                </div>
              </div>

              <div className="meta-strip-divider" />

              <div className="meta-strip-item">
                <div className="meta-strip-icon-box">
                  <MapPin size={18} color="#2563eb" />
                </div>
                <div className="meta-strip-text-box">
                  <span className="meta-strip-label">Registered Office</span>
                  <span className="meta-strip-value">Hyderabad, Telangana</span>
                </div>
              </div>

              <div className="meta-strip-divider" />

              <div className="meta-strip-item">
                <div className="meta-strip-icon-box">
                  <Globe size={18} color="#2563eb" />
                </div>
                <div className="meta-strip-text-box">
                  <span className="meta-strip-label">Website</span>
                  <a href="https://www.atirathholdings.in" target="_blank" rel="noreferrer" className="meta-strip-link">
                    www.atirathholdings.in
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="profile-tabs-bar">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`profile-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* 5 KPI Stat Cards in 1 Row */}
        <div className="profile-kpi-row">
          {kpiStats.map((kpi, idx) => (
            <div key={idx} className={`profile-kpi-card ${kpi.colorClass}`}>
              <div className={`profile-kpi-icon ${kpi.colorClass}`}>
                {kpi.icon}
              </div>
              <div className="profile-kpi-info">
                <span className="profile-kpi-title">{kpi.title}</span>
                <span className="profile-kpi-value">{kpi.value}</span>
                <div className="profile-kpi-trend">
                  <ArrowUp size={11} strokeWidth={3} />
                  <span>{kpi.trend}</span>
                  <span className="subtext">{kpi.subtext}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Dashboard Layout: Left Tall Card + Right 2x2 Grid */}
        <div className="profile-dashboard-layout">
          {/* Left Column: Company Information (Full Height Spanning Both Rows) */}
          <div className="profile-info-column">
            <div className="profile-card company-info-tall-card">
              <div className="profile-card-header">
                <div className="profile-card-title-wrap">
                  <span style={{ color: '#2563eb' }}><Building2 size={16} /></span>
                  <h3>Company Information</h3>
                </div>
                <button className="btn-card-action" type="button">Edit</button>
              </div>

              <div className="company-info-list">
                <div className="info-row">
                  <span className="info-label">Company Name</span>
                  <span className="info-val">{profileData?.companyName || profileData?.name || selectedSubsidiary}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">CIN</span>
                  <span className="info-val">{profileData?.cin || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">PAN</span>
                  <span className="info-val">{profileData?.pan || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">GSTIN</span>
                  <span className="info-val">{profileData?.gstin || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Incorporation Date</span>
                  <span className="info-val">{profileData?.incorporationDate || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Company Type</span>
                  <span className="info-val">{profileData?.companyType || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Industry</span>
                  <span className="info-val">{profileData?.industry || profileData?.sector || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Authorised Capital</span>
                  <span className="info-val">{profileData?.authorisedCapital || '₹ 0'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Paid-up Capital</span>
                  <span className="info-val">{profileData?.paidUpCapital || '₹ 0'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Registered Office</span>
                  <span className="info-val">
                    {profileData?.registeredOffice || '-'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Head Office</span>
                  <span className="info-val">
                    {profileData?.headOffice || '-'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Website</span>
                  <span className="info-val">
                    {profileData?.website ? (
                      <a href={profileData.website.startsWith('http') ? profileData.website : `https://${profileData.website}`} target="_blank" rel="noreferrer" className="info-link">
                        <ExternalLink size={12} />
                        <span>{profileData.website}</span>
                      </a>
                    ) : '-'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <span className="info-val">
                    {profileData?.email ? (
                      <a href={`mailto:${profileData.email}`} className="info-link">
                        <Mail size={12} />
                        <span>{profileData.email}</span>
                      </a>
                    ) : '-'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Phone</span>
                  <span className="info-val">
                    {profileData?.phone ? (
                      <a href={`tel:${profileData.phone}`} className="info-link">
                        <Phone size={12} />
                        <span>{profileData.phone}</span>
                      </a>
                    ) : '-'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 2x2 Grid (Shareholding, Financials, Management, Activities) */}
          <div className="profile-right-grid">
            {/* Card 1: Shareholding Pattern */}
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-title-wrap">
                  <span style={{ color: '#2563eb' }}><PieChartIcon size={16} /></span>
                  <h3>Shareholding Pattern</h3>
                </div>
                <button className="btn-card-action" type="button">View Details</button>
              </div>

              <div className="shareholding-content">
                <ShareholdingDonut data={shareholdingPattern} />

                <div className="shareholding-legend">
                  {shareholdingPattern.length === 0 ? (
                    <div style={{ padding: '16px', color: '#94a3b8', fontSize: '12px', textAlign: 'center' }}>
                      No shareholding pattern data available
                    </div>
                  ) : (
                    shareholdingPattern.map((item: any, idx: number) => (
                      <div key={idx} className="shareholding-item">
                        <div className="shareholding-item-left">
                          <span className="shareholding-dot" style={{ backgroundColor: item.color || '#2563eb' }} />
                          <span>{item.label}</span>
                        </div>
                        <span className="shareholding-percent">{item.percent}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Financial Summary (₹ Cr) */}
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-title-wrap">
                  <span style={{ color: '#2563eb' }}><BarChart2 size={16} /></span>
                  <h3>Financial Summary <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 500 }}>(₹ Cr)</span></h3>
                </div>
                <button className="btn-card-action" type="button">View Financials</button>
              </div>

              <div className="financial-chart-content">
                {financialData.length === 0 ? (
                  <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px' }}>
                    No financial data available
                  </div>
                ) : (
                  <>
                    {/* Chart Legend */}
                    <div className="financial-legend">
                      <div className="financial-legend-item">
                        <span className="financial-legend-box" style={{ backgroundColor: '#3b82f6' }} />
                        <span>Revenue</span>
                      </div>
                      <div className="financial-legend-item">
                        <span className="financial-legend-box" style={{ backgroundColor: '#22c55e' }} />
                        <span>EBITDA</span>
                      </div>
                      <div className="financial-legend-item">
                        <span className="financial-legend-box" style={{ backgroundColor: '#eab308' }} />
                        <span>Net Profit</span>
                      </div>
                    </div>

                    {/* Grouped Bar Chart SVG */}
                    <svg className="financial-svg-wrap" viewBox="0 0 320 160" preserveAspectRatio="none">
                      {/* Y-axis gridlines & labels */}
                      {[0, 50, 100, 150].map((val, idx) => {
                        const y = 135 - (val / 150) * 115;
                        return (
                          <g key={idx}>
                            <text x="20" y={y + 3.5} fill="#94a3b8" fontSize="8.5" textAnchor="end">
                              {val}
                            </text>
                            <line x1="26" y1={y} x2="315" y2={y} stroke="#f1f5f9" strokeDasharray="2 2" />
                          </g>
                        );
                      })}

                      {/* Grouped Bars */}
                      {financialData.map((item, idx) => {
                        const groupX = 42 + idx * 70;
                        const revHeight = (item.revenue / 150) * 115;
                        const ebitdaHeight = (item.ebitda / 150) * 115;
                        const profitHeight = (item.profit / 150) * 115;

                        return (
                          <g key={idx}>
                            {/* Revenue Bar */}
                            <rect
                              x={groupX}
                              y={135 - revHeight}
                              width="11"
                              height={revHeight}
                              fill="#3b82f6"
                              rx="1.5"
                            />
                            {/* EBITDA Bar */}
                            <rect
                              x={groupX + 13}
                              y={135 - ebitdaHeight}
                              width="11"
                              height={ebitdaHeight}
                              fill="#22c55e"
                              rx="1.5"
                            />
                            {/* Net Profit Bar */}
                            <rect
                              x={groupX + 26}
                              y={135 - profitHeight}
                              width="11"
                              height={profitHeight}
                              fill="#eab308"
                              rx="1.5"
                            />

                            {/* Revenue label on top of revenue bar */}
                            <text
                              x={groupX + 5}
                              y={135 - revHeight - 3}
                              fill="#0f172a"
                              fontSize="7.5"
                              fontWeight="700"
                              textAnchor="middle"
                            >
                              {item.revenue}
                            </text>

                            {/* X-axis year label */}
                            <text
                              x={groupX + 18}
                              y="150"
                              fill="#64748b"
                              fontSize="9"
                              textAnchor="middle"
                            >
                              {item.year}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </>
                )}
              </div>
            </div>

            {/* Card 3: Key Management */}
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-title-wrap">
                  <span style={{ color: '#2563eb' }}><Users size={16} /></span>
                  <h3>Key Management</h3>
                </div>
                <button className="btn-card-action" type="button">View All</button>
              </div>

              <div className="management-list">
                {managementList.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                    No key management records found
                  </div>
                ) : (
                  managementList.map((m, idx) => (
                    <div key={idx} className="management-item">
                      <div className="management-left">
                        <div className="management-avatar" style={{ backgroundColor: m.bgColor || '#3b82f6' }}>
                          {m.initials || 'MG'}
                        </div>
                        <div className="management-name-block">
                          <span className="management-name">{m.name}</span>
                          <span className="management-role">{m.role}</span>
                        </div>
                      </div>
                      <button className="btn-message-mgmt" type="button" title={`Email ${m.name}`}>
                        <Mail size={14} color="#2563eb" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Card 4: Recent Activities */}
            <div className="profile-card recent-activities-card">
              <div className="profile-card-header">
                <div className="profile-card-title-wrap">
                  <span style={{ color: '#2563eb' }}><Activity size={16} /></span>
                  <h3>Recent Activities</h3>
                </div>
                <button className="btn-card-action" type="button">View All</button>
              </div>

              <div className="activities-table-wrapper">
                <table className="profile-activities-table">
                  <thead>
                    <tr>
                      <th style={{ width: '38%' }}>Date & Time</th>
                      <th style={{ width: '38%' }}>Activity</th>
                      <th style={{ width: '24%', textAlign: 'right' }}>User</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivities.length === 0 ? (
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                          No recent activities found
                        </td>
                      </tr>
                    ) : (
                      recentActivities.map((act, idx) => (
                        <tr key={idx}>
                          <td>
                            <div className="profile-activity-time">
                              <span 
                                className="profile-activity-icon" 
                                style={{ backgroundColor: act.iconBg || '#3b82f6' }}
                              >
                                {act.icon || <CheckCircle2 size={10} color="#ffffff" strokeWidth={3} />}
                              </span>
                              <span className="profile-activity-time-text" title={act.time}>
                                {act.time}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="profile-activity-desc" title={act.activity}>
                              {act.activity}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <span className="profile-activity-user" title={act.user}>
                              {act.user}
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
    </div>
  );
};

export default CompanyProfile;
