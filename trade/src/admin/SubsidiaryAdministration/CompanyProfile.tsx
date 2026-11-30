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
const ShareholdingDonut = () => {
  const data = [
    { label: 'Atirath Group (Promoter)', percent: 62.5, color: '#2563eb' },
    { label: 'Strategic Investors', percent: 18.4, color: '#22c55e' },
    { label: 'Institutional Investors', percent: 12.1, color: '#eab308' },
    { label: 'Retail Investors', percent: 5.0, color: '#a855f7' },
    { label: 'Others', percent: 2.0, color: '#06b6d4' },
  ];

  const size = 100;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((item, index) => {
          const sliceFraction = item.percent / 100;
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
        <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>100%</span>
        <span style={{ fontSize: '8.5px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total Shares</span>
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
      value: '24',
      trend: '+26%',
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
      value: '5',
      trend: '+25%',
      subtext: 'vs last quarter',
      colorClass: 'green',
      icon: <Factory size={20} />
    },
    {
      title: 'Land Area (Acres)',
      value: '2,450',
      trend: '+12%',
      subtext: 'vs last quarter',
      colorClass: 'amber',
      icon: <Mountain size={20} />
    },
    {
      title: 'Total Employees',
      value: '524',
      trend: '+18%',
      subtext: 'vs last quarter',
      colorClass: 'purple',
      icon: <Users size={20} />
    },
    {
      title: 'Total Revenue (YTD)',
      value: '₹ 124.8 Cr',
      trend: '+22%',
      subtext: 'vs last quarter',
      colorClass: 'rose',
      icon: <IndianRupee size={20} strokeWidth={2.5} />
    }
  ];

  // Financial summary data for bar chart
  const financialData = [
    { year: '2022', revenue: 68.4, ebitda: 22.1, profit: 11.2 },
    { year: '2023', revenue: 92.1, ebitda: 32.4, profit: 18.5 },
    { year: '2024', revenue: 112.6, ebitda: 41.2, profit: 24.8 },
    { year: '2025 (YTD)', revenue: 124.8, ebitda: 48.6, profit: 28.4 },
  ];

  // Key Management List
  const managementList = [
    {
      name: 'Ramesh Kumar',
      role: 'Managing Director',
      initials: 'RK',
      bgColor: '#ec4899'
    },
    {
      name: 'Priya Verma',
      role: 'Chief Financial Officer',
      initials: 'PV',
      bgColor: '#3b82f6'
    },
    {
      name: 'Amit Singh',
      role: 'Chief Operating Officer',
      initials: 'AS',
      bgColor: '#a855f7'
    },
    {
      name: 'Meera Reddy',
      role: 'Company Secretary',
      initials: 'MR',
      bgColor: '#22c55e'
    }
  ];

  // Recent Activities
  const recentActivities = [
    {
      time: '16 Sep 2026, 11:30 AM',
      activity: 'Company details updated',
      user: 'Ramesh Kumar',
      iconBg: '#3b82f6',
      icon: <CheckCircle2 size={10} color="#ffffff" strokeWidth={3} />
    },
    {
      time: '15 Sep 2026, 04:20 PM',
      activity: 'Financial statement uploaded',
      user: 'Priya Verma',
      iconBg: '#ec4899',
      icon: <FileText size={10} color="#ffffff" strokeWidth={2.5} />
    },
    {
      time: '14 Sep 2026, 02:15 PM',
      activity: 'New project added',
      user: 'Amit Singh',
      iconBg: '#06b6d4',
      icon: <CheckCircle2 size={10} color="#ffffff" strokeWidth={3} />
    },
    {
      time: '13 Sep 2026, 10:45 AM',
      activity: 'Shareholding details updated',
      user: 'Meera Reddy',
      iconBg: '#f59e0b',
      icon: <Users size={10} color="#ffffff" strokeWidth={2.5} />
    },
    {
      time: '12 Sep 2026, 03:10 PM',
      activity: 'Compliance document added',
      user: 'Karthik R',
      iconBg: '#3b82f6',
      icon: <FileText size={10} color="#ffffff" strokeWidth={2.5} />
    }
  ];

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
                  <span className="info-val">Atirath Holdings India Limited</span>
                </div>
                <div className="info-row">
                  <span className="info-label">CIN</span>
                  <span className="info-val">U40109TG2020PLC138765</span>
                </div>
                <div className="info-row">
                  <span className="info-label">PAN</span>
                  <span className="info-val">AAECA1234D</span>
                </div>
                <div className="info-row">
                  <span className="info-label">GSTIN</span>
                  <span className="info-val">36AAECA1234D1Z5</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Incorporation Date</span>
                  <span className="info-val">15 Jan 2020</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Company Type</span>
                  <span className="info-val">Public Limited</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Industry</span>
                  <span className="info-val">Renewable Energy</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Authorised Capital</span>
                  <span className="info-val">₹ 500.00 Cr</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Paid-up Capital</span>
                  <span className="info-val">₹ 320.50 Cr</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Registered Office</span>
                  <span className="info-val">
                    Plot No. 12, Financial District, Hyderabad, Telangana – 500032
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Head Office</span>
                  <span className="info-val">
                    Atirath Towers, Gachibowli, Hyderabad, Telangana – 500032
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Website</span>
                  <span className="info-val">
                    <a href="https://www.atirathholdings.in" target="_blank" rel="noreferrer" className="info-link">
                      <ExternalLink size={12} />
                      <span>www.atirathholdings.in</span>
                    </a>
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <span className="info-val">
                    <a href="mailto:info@atirathholdings.in" className="info-link">
                      <Mail size={12} />
                      <span>info@atirathholdings.in</span>
                    </a>
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Phone</span>
                  <span className="info-val">
                    <a href="tel:+914012345678" className="info-link">
                      <Phone size={12} />
                      <span>+91 40 1234 5678</span>
                    </a>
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
                <ShareholdingDonut />

                <div className="shareholding-legend">
                  <div className="shareholding-item">
                    <div className="shareholding-item-left">
                      <span className="shareholding-dot" style={{ backgroundColor: '#2563eb' }} />
                      <span>Atirath Group (Promoter)</span>
                    </div>
                    <span className="shareholding-percent">62.5%</span>
                  </div>
                  <div className="shareholding-item">
                    <div className="shareholding-item-left">
                      <span className="shareholding-dot" style={{ backgroundColor: '#22c55e' }} />
                      <span>Strategic Investors</span>
                    </div>
                    <span className="shareholding-percent">18.4%</span>
                  </div>
                  <div className="shareholding-item">
                    <div className="shareholding-item-left">
                      <span className="shareholding-dot" style={{ backgroundColor: '#eab308' }} />
                      <span>Institutional Investors</span>
                    </div>
                    <span className="shareholding-percent">12.1%</span>
                  </div>
                  <div className="shareholding-item">
                    <div className="shareholding-item-left">
                      <span className="shareholding-dot" style={{ backgroundColor: '#a855f7' }} />
                      <span>Retail Investors</span>
                    </div>
                    <span className="shareholding-percent">5.0%</span>
                  </div>
                  <div className="shareholding-item">
                    <div className="shareholding-item-left">
                      <span className="shareholding-dot" style={{ backgroundColor: '#06b6d4' }} />
                      <span>Others</span>
                    </div>
                    <span className="shareholding-percent">2.0%</span>
                  </div>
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
                {managementList.map((m, idx) => (
                  <div key={idx} className="management-item">
                    <div className="management-left">
                      <div className="management-avatar" style={{ backgroundColor: m.bgColor }}>
                        {m.initials}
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
                ))}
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
                    {recentActivities.map((act, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="profile-activity-time">
                            <span 
                              className="profile-activity-icon" 
                              style={{ backgroundColor: act.iconBg }}
                            >
                              {act.icon}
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

export default CompanyProfile;
