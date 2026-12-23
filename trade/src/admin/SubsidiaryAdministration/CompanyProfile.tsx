import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  ExternalLink,
  Edit3,
  ChevronDown,
  Search,
  X,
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
  Clock,
  Eye,
  ArrowLeft
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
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
  const location = useLocation();
  const initialSub = (location.state as any)?.subsidiary || 'All Subsidiaries';
  const [selectedSubsidiary, setSelectedSubsidiary] = useState(initialSub);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [subsidiarySearch, setSubsidiarySearch] = useState('');
  const subsidiaryMenuRef = useRef<HTMLDivElement>(null);
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [subsidiariesList, setSubsidiariesList] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (subsidiaryMenuRef.current && !subsidiaryMenuRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setSubsidiarySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      setSubsidiariesList(data.subsidiaries);
      setEntityOptions(data.subsidiaries.map((s: any) => s.name).filter(Boolean));
    }).catch(() => { });
    return () => { isMounted = false; };
  }, []);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (subsidiaryMenuRef.current && !subsidiaryMenuRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setSubsidiarySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    'Financials',
    'Shareholding',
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
            {selectedSubsidiary !== 'All Subsidiaries' && (
              <button
                type="button"
                onClick={() => setSelectedSubsidiary('All Subsidiaries')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <ArrowLeft size={15} />
                Back
              </button>
            )}
            <div ref={subsidiaryMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="profile-select-btn"
                onClick={() => {
                  setIsSubsidiaryMenuOpen((o) => {
                    if (o) setSubsidiarySearch('');
                    return !o;
                  });
                }}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {isSubsidiaryMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={subsidiarySearch}
                        onChange={(e) => setSubsidiarySearch(e.target.value)}
                        placeholder="Search subsidiary..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {subsidiarySearch && (
                        <button
                          type="button"
                          onClick={() => setSubsidiarySearch('')}
                          aria-label="Clear search"
                          style={{ position: 'absolute', right: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ padding: '4px', maxHeight: '220px', overflowY: 'auto' }}>
                    {(() => {
                      const allOptions = ['All Subsidiaries', ...entityOptions];
                      const filtered = allOptions.filter((name) =>
                        name.toLowerCase().includes(subsidiarySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching subsidiaries</div>
                        );
                      }
                      return filtered.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            setSelectedSubsidiary(name);
                            setIsSubsidiaryMenuOpen(false);
                            setSubsidiarySearch('');
                          }}
                          style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedSubsidiary === name ? '#eff6ff' : 'transparent', color: selectedSubsidiary === name ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedSubsidiary === name ? 600 : 500, cursor: 'pointer' }}
                        >
                          {name}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="profile-status-pill"
                onClick={() => setShowStatusDropdown(prev => !prev)}
                style={{
                  backgroundColor: statusFilter === 'Inactive' ? '#fef2f2' : statusFilter === 'All Status' ? '#eff6ff' : '#f0fdf4',
                  borderColor: statusFilter === 'Inactive' ? '#fecaca' : statusFilter === 'All Status' ? '#bfdbfe' : '#bbf7d0',
                  color: statusFilter === 'Inactive' ? '#dc2626' : statusFilter === 'All Status' ? '#1d4ed8' : '#15803d',
                  cursor: 'pointer'
                }}
              >
                <span
                  className="status-dot-green"
                  style={{
                    backgroundColor: statusFilter === 'Inactive' ? '#ef4444' : statusFilter === 'All Status' ? '#2563eb' : '#22c55e'
                  }}
                />
                <span>{statusFilter}</span>
                <ChevronDown size={13} />
              </button>

              {showStatusDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '150px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '6px',
                    zIndex: 50
                  }}
                >
                  {[
                    { label: 'All Status', color: '#2563eb' },
                    { label: 'Active', color: '#22c55e' },
                    { label: 'Inactive', color: '#ef4444' }
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.label);
                        setShowStatusDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        border: 'none',
                        borderRadius: '7px',
                        backgroundColor: statusFilter === opt.label ? '#eff6ff' : 'transparent',
                        color: statusFilter === opt.label ? '#2563eb' : '#334155',
                        fontSize: '13px',
                        fontWeight: statusFilter === opt.label ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: opt.color, flexShrink: 0 }} />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button className="btn-edit-details" type="button" onClick={() => setShowEditModal(true)}>
              <Edit3 size={13} />
              <span>Edit Details</span>
            </button>
          </div>
        </div>

        {/* Company Summary Banner Card */}
        {selectedSubsidiary !== 'All Subsidiaries' && (
          <div className="company-summary-card">
            <img
              src={buildingImg}
              alt="Atirath Holdings Building"
              className="company-building-img"
            />
            <div className="company-summary-details">
              <div className="company-title-line">
                <h2>{profileData?.companyName || selectedSubsidiary}</h2>
                <span className="badge-active-green">{profileData?.status || 'Active'}</span>
              </div>
              <div className="company-sub-line">
                <span><strong>CIN:</strong> {profileData?.cin || '-'}</span>
                <span className="sub-line-sep">|</span>
                <span><strong>Incorporation Date:</strong> {profileData?.incorporationDate || '-'}</span>
              </div>
              <p className="company-desc-text">
                {profileData?.description || '-'}
              </p>
              <div className="company-meta-strip">
                <div className="meta-strip-item">
                  <div className="meta-strip-icon-box">
                    <Landmark size={18} color="#2563eb" />
                  </div>
                  <div className="meta-strip-text-box">
                    <span className="meta-strip-label">Company Type</span>
                    <span className="meta-strip-value">{profileData?.companyType || '-'}</span>
                  </div>
                </div>

                <div className="meta-strip-divider" />

                <div className="meta-strip-item">
                  <div className="meta-strip-icon-box">
                    <Factory size={18} color="#2563eb" />
                  </div>
                  <div className="meta-strip-text-box">
                    <span className="meta-strip-label">Industry</span>
                    <span className="meta-strip-value">{profileData?.industry || '-'}</span>
                  </div>
                </div>

                <div className="meta-strip-divider" />

                <div className="meta-strip-item">
                  <div className="meta-strip-icon-box">
                    <MapPin size={18} color="#2563eb" />
                  </div>
                  <div className="meta-strip-text-box">
                    <span className="meta-strip-label">Head Office</span>
                    <span className="meta-strip-value">{profileData?.headOffice || '-'}</span>
                  </div>
                </div>

                <div className="meta-strip-divider" />

                <div className="meta-strip-item">
                  <div className="meta-strip-icon-box">
                    <MapPin size={18} color="#2563eb" />
                  </div>
                  <div className="meta-strip-text-box">
                    <span className="meta-strip-label">Registered Office</span>
                    <span className="meta-strip-value">{profileData?.registeredOffice || '-'}</span>
                  </div>
                </div>

                <div className="meta-strip-divider" />

                <div className="meta-strip-item">
                  <div className="meta-strip-icon-box">
                    <Globe size={18} color="#2563eb" />
                  </div>
                  <div className="meta-strip-text-box">
                    <span className="meta-strip-label">Website</span>
                    {profileData?.website ? (
                      <a href={profileData.website.startsWith('http') ? profileData.website : `https://${profileData.website}`} target="_blank" rel="noreferrer" className="meta-strip-link">
                        {profileData.website}
                      </a>
                    ) : (
                      <span className="meta-strip-value">-</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs Bar */}
        {selectedSubsidiary === 'All Subsidiaries' ? (
          <div className="profile-card" style={{ marginTop: '8px' }}>
            <div className="profile-card-header">
              <div className="profile-card-title-wrap">
                <span style={{ color: '#2563eb' }}><Building2 size={16} /></span>
                <h3>Subsidiary Performance Overview</h3>
              </div>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Click any company to view full profile</span>
            </div>
            <div className="profile-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="profile-table">
                <thead>
                  <tr>
                    <th>Subsidiary Name</th>
                    <th>Sector</th>
                    <th>Active Projects</th>
                    <th>Employees</th>
                    <th>Investment (₹ Cr)</th>
                    <th>Revenue (₹ Cr)</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {subsidiariesList.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>No subsidiaries found</td>
                    </tr>
                  ) : (
                    subsidiariesList.map((row: any, idx: number) => (
                      <tr
                        key={row.id || idx}
                        onClick={() => { setSelectedSubsidiary(row.name); setActiveTab('Overview'); }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.name || '-'}</td>
                        <td>{row.sector || '-'}</td>
                        <td>{row.projects ?? 0}</td>
                        <td>{row.employees ?? 0}</td>
                        <td>{row.investment ?? 0}</td>
                        <td>{row.revenue ?? 0}</td>
                        <td>
                          <span className="badge-active-green">{row.status || 'Active'}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            title={`View ${row.name || 'subsidiary'} profile`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSubsidiary(row.name);
                              setActiveTab('Overview');
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '30px',
                              height: '30px',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              background: '#ffffff',
                              color: '#2563eb',
                              cursor: 'pointer'
                            }}
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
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

            {activeTab === 'Overview' && (
              <>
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

                {/* Main Dashboard Layout: 3 Equal-Height Columns */}
                <div className="profile-dashboard-layout" style={{ alignItems: 'stretch' }}>
                  {/* Left Column: Company Information (Full Height Spanning Both Rows) */}
                  <div className="profile-info-column">
                    <div className="profile-card company-info-tall-card">
                      <div className="profile-card-header">
                        <div className="profile-card-title-wrap">
                          <span style={{ color: '#2563eb' }}><Building2 size={16} /></span>
                          <h3>Company Information</h3>
                        </div>
                        <button className="btn-card-action" type="button" onClick={() => setShowEditModal(true)}>Edit</button>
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

                  {/* Right Column: Key Management & Recent Activities */}
                  <div className="profile-right-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gridAutoRows: '1fr', alignItems: 'stretch', height: '100%' }}>
                    {/* Card 3: Key Management */}
                    <div className="profile-card" style={{ height: '100%', minHeight: '420px', boxSizing: 'border-box' }}>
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
                    <div className="profile-card recent-activities-card" style={{ height: '100%', minHeight: '420px', boxSizing: 'border-box' }}>
                      <div className="profile-card-header">
                        <div className="profile-card-title-wrap">
                          <span style={{ color: '#2563eb' }}><Activity size={16} /></span>
                          <h3>Recent Activities</h3>
                        </div>
                        <button className="btn-card-action" type="button" onClick={() => setActiveTab('Activity Log')}>View All</button>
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
              </>
            )}

            {activeTab === 'Financials' && (
              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-card-title-wrap">
                    <span style={{ color: '#2563eb' }}><BarChart2 size={16} /></span>
                    <h3>Financial Summary <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 500 }}>(₹ Cr)</span></h3>
                  </div>
                </div>

                <div className="financial-chart-content">
                  {financialData.length === 0 ? (
                    <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px' }}>
                      No financial data available
                    </div>
                  ) : (
                    <>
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

                      <svg className="financial-svg-wrap" viewBox="0 0 320 160" preserveAspectRatio="none">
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

                        {financialData.map((item, idx) => {
                          const groupX = 42 + idx * 70;
                          const revHeight = (item.revenue / 150) * 115;
                          const ebitdaHeight = (item.ebitda / 150) * 115;
                          const profitHeight = (item.profit / 150) * 115;

                          return (
                            <g key={idx}>
                              <rect x={groupX} y={135 - revHeight} width="11" height={revHeight} fill="#3b82f6" rx="1.5" />
                              <rect x={groupX + 13} y={135 - ebitdaHeight} width="11" height={ebitdaHeight} fill="#22c55e" rx="1.5" />
                              <rect x={groupX + 26} y={135 - profitHeight} width="11" height={profitHeight} fill="#eab308" rx="1.5" />
                              <text x={groupX + 5} y={135 - revHeight - 3} fill="#0f172a" fontSize="7.5" fontWeight="700" textAnchor="middle">
                                {item.revenue}
                              </text>
                              <text x={groupX + 18} y="150" fill="#64748b" fontSize="9" textAnchor="middle">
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
            )}

            {activeTab === 'Shareholding' && (
              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-card-title-wrap">
                    <span style={{ color: '#2563eb' }}><PieChartIcon size={16} /></span>
                    <h3>Shareholding Pattern</h3>
                  </div>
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
            )}

            {activeTab === 'Compliance' && (
              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-card-title-group">
                    <span className="card-title-icon"><Building2 size={15} color="#2563eb" /></span>
                    <h3>Compliance Overview</h3>
                  </div>
                </div>
                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                  {profileData?.complianceStatus || 'No compliance records available'}
                </div>
              </div>
            )}

            {activeTab === 'Documents' && (
              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-card-title-group">
                    <span className="card-title-icon"><FileText size={15} color="#2563eb" /></span>
                    <h3>Company Documents</h3>
                  </div>
                </div>
                {(!profileData?.documents || profileData.documents.length === 0) ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No documents available</div>
                ) : (
                  <div className="profile-table-wrap" style={{ overflowX: 'auto' }}>
                    <table className="profile-table">
                      <thead>
                        <tr>
                          <th>Document Name</th>
                          <th>Category</th>
                          <th>Format</th>
                          <th>Uploaded On</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profileData.documents.map((d: any, i: number) => (
                          <tr key={i}>
                            <td>{d.name || d.title || '-'}</td>
                            <td>{d.category || '-'}</td>
                            <td>{d.format || 'PDF'}</td>
                            <td>{d.uploadedOn || d.date || '-'}</td>
                            <td>{d.status || 'Verified'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Activity Log' && (
              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-card-title-group">
                    <span className="card-title-icon"><Activity size={15} color="#2563eb" /></span>
                    <h3>Activity Log</h3>
                  </div>
                </div>
                {(!profileData?.recentActivities || profileData.recentActivities.length === 0) ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No activity logs available</div>
                ) : (
                  <div className="profile-table-wrap" style={{ overflowX: 'auto' }}>
                    <table className="profile-table">
                      <thead>
                        <tr>
                          <th>Date & Time</th>
                          <th>Activity</th>
                          <th>User</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profileData.recentActivities.map((a: any, i: number) => (
                          <tr key={i}>
                            <td>{a.date || a.dateTime || '-'}</td>
                            <td>{a.activity || a.description || '-'}</td>
                            <td>{a.user || 'System'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Company Details Modal */}
      {showEditModal && (
        <div
          key={selectedSubsidiary}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setShowEditModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '680px',
              padding: '20px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Edit Company Details</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Company Name</label>
                <input
                  type="text"
                  defaultValue={profileData?.companyName || ''}
                  placeholder="Enter company name..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>CIN</label>
                  <input
                    type="text"
                    defaultValue={profileData?.cin || ''}
                    placeholder="Enter CIN..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>PAN</label>
                  <input
                    type="text"
                    defaultValue={profileData?.pan || ''}
                    placeholder="Enter PAN..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>GSTIN</label>
                  <input
                    type="text"
                    defaultValue={profileData?.gstin || ''}
                    placeholder="Enter GSTIN..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Incorporation Date</label>
                  <input
                    type="text"
                    defaultValue={profileData?.incorporationDate || ''}
                    placeholder="e.g. 15 Jan 2020"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Company Type</label>
                  <input
                    type="text"
                    defaultValue={profileData?.companyType || ''}
                    placeholder="e.g. Public Limited"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Industry</label>
                  <input
                    type="text"
                    defaultValue={profileData?.industry || ''}
                    placeholder="e.g. Renewable Energy"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Authorised Capital</label>
                  <input
                    type="text"
                    defaultValue={profileData?.authorisedCapital || ''}
                    placeholder="e.g. ₹ 10 Cr"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Website</label>
                  <input
                    type="text"
                    defaultValue={profileData?.website || ''}
                    placeholder="e.g. www.example.com"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Head Office</label>
                  <input
                    type="text"
                    defaultValue={profileData?.headOffice || ''}
                    placeholder="City, State"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Registered Office</label>
                  <input
                    type="text"
                    defaultValue={profileData?.registeredOffice || ''}
                    placeholder="City, State"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Description</label>
                <textarea
                  rows={2}
                  defaultValue={profileData?.description || ''}
                  placeholder="Enter company description..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyProfile;
