import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminComplianceApi, adminParentApi } from '../adminApi';
import {
  ShieldCheck, Users, AlertTriangle, FileText, BarChart2,
  PieChart, Calendar, ChevronDown, MoreVertical, ArrowUpRight,
  Clock, ShieldAlert, Upload, Search, X
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/Compliancestyle/compliancedashboard.css';

interface SolidPieSlice {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

const SolidPieChart: React.FC<{ slices: SolidPieSlice[] }> = ({ slices }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const nonZero = (slices || []).filter((s) => Number(s.count) > 0 || Number(s.percentage) > 0);
  if (nonZero.length === 0) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg className="donut-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="#e2e8f0" />
        </svg>
      </div>
    );
  }

  const total = nonZero.reduce((sum, s) => sum + (Number(s.count) || Number(s.percentage) || 0), 0) || 1;
  const hoveredSlice = hoveredIdx !== null ? nonZero[hoveredIdx] : null;

  if (nonZero.length === 1) {
    const only = nonZero[0];
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg className="donut-svg" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="44"
            fill={only.color || '#34d399'}
            style={{ cursor: 'pointer', transition: 'transform 0.15s ease', transformOrigin: '50px 50px', transform: hoveredIdx === 0 ? 'scale(1.04)' : 'scale(1)' }}
            onMouseEnter={() => setHoveredIdx(0)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        </svg>
        {hoveredSlice && (
          <div style={{ position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '10px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)', zIndex: 20 }}>
            {hoveredSlice.label}: {hoveredSlice.percentage}% ({hoveredSlice.count})
          </div>
        )}
      </div>
    );
  }

  let cumulativeAngle = -90;
  const cx = 50;
  const cy = 50;
  const r = 44;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg className="donut-svg" viewBox="0 0 100 100">
        {nonZero.map((slice, idx) => {
          const val = Number(slice.count) || Number(slice.percentage) || 0;
          const angle = (val / total) * 360;
          const startRad = (cumulativeAngle * Math.PI) / 180;
          const endRad = ((cumulativeAngle + angle) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startRad);
          const y1 = cy + r * Math.sin(startRad);
          const x2 = cx + r * Math.cos(endRad);
          const y2 = cy + r * Math.sin(endRad);
          const largeArc = angle > 180 ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          cumulativeAngle += angle;
          const isHovered = hoveredIdx === idx;
          return (
            <path
              key={slice.label || idx}
              d={d}
              fill={slice.color || '#3b82f6'}
              stroke="#ffffff"
              strokeWidth="1"
              style={{ cursor: 'pointer', transition: 'transform 0.15s ease, opacity 0.15s ease', transformOrigin: '50px 50px', transform: isHovered ? 'scale(1.05)' : 'scale(1)', opacity: hoveredIdx !== null && !isHovered ? 0.78 : 1 }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}
      </svg>
      {hoveredSlice && (
        <div style={{ position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '10px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)', zIndex: 20 }}>
          {hoveredSlice.label}: {hoveredSlice.percentage}% ({hoveredSlice.count})
        </div>
      )}
    </div>
  );
};

const ComplianceDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedEntity, setSelectedEntity] = useState('All Subsidiaries');
  const [entityOptions, setEntityOptions] = useState<string[]>([]);
  const [isEntityMenuOpen, setIsEntityMenuOpen] = useState(false);
  const [entitySearch, setEntitySearch] = useState('');
  const entityMenuRef = useRef<HTMLDivElement>(null);
  const [selectedDateRange] = useState('01 Apr 2026 - 30 Sep 2026');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (entityMenuRef.current && !entityMenuRef.current.contains(e.target as Node)) {
        setIsEntityMenuOpen(false);
        setEntitySearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      const names = data.subsidiaries.map((s: any) => s.name || s.companyName).filter((n: any): n is string => Boolean(n));
      if (names.length > 0) setEntityOptions(['All Subsidiaries', ...names]);
    });
    return () => { isMounted = false; };
  }, []);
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
      value: (() => {
        const v = String(dashboardData?.kpis?.[2]?.value ?? '0');
        const c = String(dashboardData?.kpis?.[2]?.change ?? '');
        if ((v === '0' || v === '') && /\d+/.test(c) && !c.includes('%')) {
          return c.match(/\d+/)?.[0] || '0';
        }
        return v;
      })(),
      change: String(dashboardData?.kpis?.[2]?.change || '').includes('%') ? dashboardData.kpis[2].change : '0%',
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
  const rawSubsidiaryData = (dashboardData?.subsidiaryData && dashboardData.subsidiaryData.length > 0)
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

  const matchesEntity = (val: any) =>
    selectedEntity === 'All Subsidiaries' ||
    String(val || '').toLowerCase().includes(selectedEntity.toLowerCase());

  const subsidiaryData = rawSubsidiaryData.filter((s: any) => matchesEntity(s.name));

  // Recent Compliance Alerts
  const recentAlerts = (dashboardData?.recentComplianceAlerts || dashboardData?.recentAlerts || []).filter((a: any) => matchesEntity(a.entity));

  // Regulatory Filings Due
  const regulatoryFilings = (dashboardData?.regulatoryFilingsDue || dashboardData?.regulatoryFilings || []).filter((f: any) => matchesEntity(f.entity));

  // Open Compliance Cases
  const openCases = (dashboardData?.openComplianceCases || dashboardData?.openCases || []).filter((c: any) => matchesEntity(c.entity));

  // Pending Approvals
  const pendingApprovals = (dashboardData?.pendingApprovals || []).filter((p: any) => matchesEntity(p.entity));

  // KYC Donut Data
  const kycTotal = dashboardData?.kycStatus?.totalInvestors || 0;
  const kycSlices = dashboardData?.kycStatus?.slices || [];

  // Cases Donut Data
  const casesTotal = dashboardData?.complianceCases?.openCases || 0;
  const caseSlices = dashboardData?.complianceCases?.slices || [];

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

            <div className="compliance-filters-group" ref={entityMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="compliance-dropdown"
                onClick={() => {
                  setIsEntityMenuOpen((o) => {
                    if (o) setEntitySearch('');
                    return !o;
                  });
                }}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: '180px' }}
              >
                <span>{selectedEntity}</span>
                <ChevronDown size={14} color="#1d4ed8" />
              </button>

              {isEntityMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, width: '250px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', pointerEvents: 'none' }} />
                      <input
                        type="text"
                        value={entitySearch}
                        onChange={(e) => setEntitySearch(e.target.value)}
                        placeholder="Search subsidiary..."
                        autoFocus
                        style={{ width: '100%', padding: '6px 28px 6px 30px', fontSize: '12px', color: '#1e293b', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                      />
                      {entitySearch && (
                        <button
                          type="button"
                          onClick={() => setEntitySearch('')}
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
                      const allOptions = entityOptions.length > 0 ? entityOptions : ['All Subsidiaries'];
                      const filtered = allOptions.filter((opt) =>
                        opt.toLowerCase().includes(entitySearch.trim().toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <div style={{ padding: '10px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>No matching subsidiaries</div>
                        );
                      }
                      return filtered.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setSelectedEntity(opt);
                            setIsEntityMenuOpen(false);
                            setEntitySearch('');
                          }}
                          style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedEntity === opt ? '#eff6ff' : 'transparent', color: selectedEntity === opt ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedEntity === opt ? 600 : 500, cursor: 'pointer' }}
                        >
                          {opt}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="compliance-kpi-grid">
          {/* Card 1: Total Entities */}
          <div className="compliance-kpi-card card-blue">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DBEAFE" />
                <path d="M24 13L33 17V24C33 29.5 29.2 34.6 24 36C18.8 34.6 15 29.5 15 24V17L24 13Z" fill="#1D4ED8" />
                <path d="M21 24.5L23 26.5L27.5 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">{kpiData[0].title}</div>
              <div className="compliance-kpi-value">{kpiData[0].value}</div>
              <div className="compliance-kpi-trend positive">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">{kpiData[0].change}</span>
                </div>
                <span className="subtext">{kpiData[0].timeframe}</span>
              </div>
            </div>
          </div>

          {/* Card 2: KYC Verified */}
          <div className="compliance-kpi-card card-green">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DCFCE7" />
                <path d="M21 20C22.6569 20 24 18.6569 24 17C24 15.3431 22.6569 14 21 14C19.3431 14 18 15.3431 18 17C18 18.6569 19.3431 20 21 20Z" fill="#10B981" />
                <path d="M15 28C15 25.5 17 23 21 23C25 23 27 25.5 27 28V29H15V28Z" fill="#10B981" />
                <path d="M26 15C27.1 15 28 15.9 28 17C28 18.1 27.1 19 26 19" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
                <path d="M28 23.5C29.5 24.2 30.5 25.5 30.5 27.5V28.5H28" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">{kpiData[1].title}</div>
              <div className="compliance-kpi-value">{kpiData[1].value}</div>
              <div className="compliance-kpi-trend positive">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">{kpiData[1].change}</span>
                </div>
                <span className="subtext">{kpiData[1].timeframe}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Open Compliance Cases */}
          <div className="compliance-kpi-card card-pink">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#FEE2E2" />
                <path d="M24 14L34 32H14L24 14Z" fill="#EF4444" />
                <path d="M24 21V25" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <circle cx="24" cy="28.5" r="1.2" fill="white" />
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">{kpiData[2].title}</div>
              <div className="compliance-kpi-value">{kpiData[2].value}</div>
              <div className="compliance-kpi-trend negative">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">{kpiData[2].change}</span>
                </div>
                <span className="subtext">{kpiData[2].timeframe}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Regulatory Filings Due */}
          <div className="compliance-kpi-card card-purple-blue">
            <div className="compliance-kpi-icon">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" fill="#DBEAFE" />
                <path d="M17 14C17 12.8954 17.8954 12 19 12H25.5L31 17.5V32C31 33.1046 30.1046 34 29 34H19C17.8954 34 17 33.1046 17 32V14Z" fill="#1D4ED8" />
                <path d="M21 20H27" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M21 24H27" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M21 28H25" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="compliance-kpi-info">
              <div className="compliance-kpi-title">{kpiData[3].title}</div>
              <div className="compliance-kpi-value">{kpiData[3].value}</div>
              <div className="compliance-kpi-trend negative">
                <div className="trend-line-top">
                  <span className="arrow">↑</span>
                  <span className="percentage">{kpiData[3].change}</span>
                </div>
                <span className="subtext">{kpiData[3].timeframe}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Compliance Status by Subsidiary (Full Width) */}
        <div className="compliance-chart-card" style={{ marginBottom: '16px' }}>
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

        {/* Section 2: KYC Status + Compliance Cases (2-Column Grid) */}
        <div className="compliance-charts-grid">
          {/* 2. KYC Status (Donut Chart) */}
          <div className="compliance-chart-card">
            <div className="compliance-card-header">
              <div className="compliance-card-title">
                <div className="chart-header-badge">
                  <PieChart size={13} color="#ffffff" strokeWidth={2.5} />
                </div>
                <span>KYC Status</span>
              </div>
            </div>

            <div className="donut-chart-layout">
              <div className="donut-visual-container">
                <SolidPieChart slices={kycSlices} />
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
                <SolidPieChart slices={caseSlices} />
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
              <table className="compliance-custom-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '12px 14px', width: '14%' }}>Date & Time</th>
                    <th style={{ textAlign: 'left', padding: '12px 14px', width: '12%' }}>Entity</th>
                    <th style={{ textAlign: 'left', padding: '12px 14px', width: '15%' }}>Type</th>
                    <th style={{ textAlign: 'center', padding: '12px 14px', width: '9%' }}>Risk Level</th>
                    <th style={{ textAlign: 'left', padding: '12px 14px', width: '32%' }}>Description</th>
                    <th style={{ textAlign: 'center', padding: '12px 14px', width: '10%' }}>Status</th>
                    <th style={{ textAlign: 'center', padding: '12px 14px', width: '8%' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent compliance alerts found
                      </td>
                    </tr>
                  ) : (
                    recentAlerts.map((row: any) => (
                      <tr key={row.id}>
                        <td style={{ textAlign: 'left', padding: '12px 14px', whiteSpace: 'nowrap' }}>{row.dateTime}</td>
                        <td style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                        <td style={{ textAlign: 'left', padding: '12px 14px' }}>{row.type}</td>
                        <td style={{ textAlign: 'center', padding: '12px 14px' }}>
                          <span className={`comp-badge ${getRiskBadgeClass(row.risk)}`}>
                            {row.risk}
                          </span>
                        </td>
                        <td style={{ textAlign: 'left', padding: '12px 14px', color: '#1e293b' }}>
                          {row.description}
                        </td>
                        <td style={{ textAlign: 'center', padding: '12px 14px' }}>
                          <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                            {row.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', padding: '12px 14px' }}>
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
          <div className="compliance-tables-side-by-side" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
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
                      <th>Filing Type</th>
                      <th>Entity</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regulatoryFilings.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No regulatory filings due
                        </td>
                      </tr>
                    ) : (
                      regulatoryFilings.map((row: any) => (
                        <tr key={row.id}>
                          <td style={{ fontWeight: 600 }}>{row.type}</td>
                          <td style={{ fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                          <td>{row.dueDate}</td>
                          <td>
                            <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                              {row.status}
                            </span>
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
                <table className="compliance-custom-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '12px 16px', width: '34%' }}>Request Type</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', width: '28%' }}>Entity</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', width: '20%' }}>Requested On</th>
                      <th style={{ textAlign: 'center', padding: '12px 16px', width: '18%' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingApprovals.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No pending approvals found
                        </td>
                      </tr>
                    ) : (
                      pendingApprovals.map((row: any) => (
                        <tr key={row.id}>
                          <td style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600 }}>{row.requestType}</td>
                          <td style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 700, color: '#1e3a8a' }}>{row.entity}</td>
                          <td style={{ textAlign: 'left', padding: '12px 16px' }}>{row.requestedOn}</td>
                          <td style={{ textAlign: 'center', padding: '12px 16px' }}>
                            <span className={`comp-badge ${getStatusBadgeClass(row.status)}`}>
                              {row.status}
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

export default ComplianceDashboard;
