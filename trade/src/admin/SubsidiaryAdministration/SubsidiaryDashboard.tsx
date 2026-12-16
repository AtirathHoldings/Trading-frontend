import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';

// Reusable Solid Pie Chart component
const DonutChart = ({ 
  data, 
  totalText, 
  subText 
}: { 
  data: { label?: string; count: number; color: string }[]; 
  totalText: string; 
  subText: string;
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = data.reduce((acc, curr) => acc + (curr.count || 0), 0);
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 65;
  let currentAngle = -Math.PI / 2;

  const slices = data
    .filter(item => (item.count || 0) > 0)
    .map((item, idx) => {
      const pctNum = total > 0 ? ((item.count || 0) / total) * 100 : 0;
      const sliceAngle = (pctNum / 100) * 2 * Math.PI;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      currentAngle = endAngle;

      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;

      const pathData = sliceAngle >= 2 * Math.PI - 0.001
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
        : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

      const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.6;
      return {
        idx,
        label: item.label || subText,
        count: item.count || 0,
        pct: pctNum.toFixed(1),
        color: item.color,
        pathData,
        sliceAngle,
        labelX: cx + labelRadius * Math.cos(midAngle),
        labelY: cy + labelRadius * Math.sin(midAngle),
        popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.cos(midAngle),
        popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.sin(midAngle),
      };
    });

  const hoveredSlice = hoveredIdx !== null ? slices.find(s => s.idx === hoveredIdx) || null : null;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }} title={`${totalText} ${subText}`}>
      {hoveredSlice && (
        <div
          style={{
            position: 'absolute',
            top: '-24px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '3px 8px',
            borderRadius: '5px',
            fontSize: '10px',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            zIndex: 20,
            pointerEvents: 'none',
            boxShadow: '0 4px 10px rgba(15, 23, 42, 0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: hoveredSlice.color, flexShrink: 0 }} />
          <span>{hoveredSlice.label}</span>
          <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredSlice.count} • {hoveredSlice.pct}%)</span>
          <span
            style={{
              position: 'absolute',
              bottom: '-4px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderTop: '4px solid #0f172a',
            }}
          />
        </div>
      )}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {total === 0 ? (
          <circle cx={cx} cy={cy} r={radius} fill="#e2e8f0" />
        ) : (
          slices.map((slice) => {
            const isHovered = hoveredIdx === slice.idx;
            const isDimmed = hoveredIdx !== null && !isHovered;
            return (
              <g
                key={slice.idx}
                style={{
                  cursor: 'pointer',
                  transition: 'transform 0.18s ease, opacity 0.18s ease',
                  transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                }}
                opacity={isDimmed ? 0.55 : 1}
                onMouseEnter={() => setHoveredIdx(slice.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                {slice.sliceAngle > 0.35 && (
                  <text
                    x={slice.labelX}
                    y={slice.labelY}
                    fill="#ffffff"
                    fontSize="9"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ pointerEvents: 'none' }}
                  >
                    {slice.pct}%
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};

const SubsidiaryDashboard = () => {
  const navigate = useNavigate();
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('All Subsidiaries');
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>([]);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [showAllPerf, setShowAllPerf] = useState(false);
  const [trendRange, setTrendRange] = useState<'Last 6 Months' | 'Last 1 Year' | 'All Time'>('Last 6 Months');
  const [isTrendMenuOpen, setIsTrendMenuOpen] = useState(false);
  const [perfPage, setPerfPage] = useState(1);
  const perfPageSize = showAllPerf ? 100 : 10;
  const [subData, setSubData] = useState<any>(null);
  const subsidiaryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (subsidiaryMenuRef.current && !subsidiaryMenuRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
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
      if (names.length > 0) setSubsidiaryOptions(['All Subsidiaries', ...names]);
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    setPerfPage(1);
    adminSubsidiaryApi.getDashboard(selectedSubsidiary)
      .then((data: any) => {
        if (data) setSubData(data);
      })
      .catch(console.warn);
  }, [selectedSubsidiary]);

  // KPI Data matching API
  const fmtPct = (v?: string) => (v && String(v).includes('%') ? v : '0%');

  const kpiData = [
    {
      title: 'Total Subsidiaries',
      value: subData?.kpis?.[0]?.value || subData?.totalSubsidiaries || '0',
      trend: fmtPct(subData?.kpis?.[0]?.change),
      period: 'vs last quarter',
      colorClass: 'blue',
      icon: <Landmark size={22} />
    },
    {
      title: 'Active Projects',
      value: subData?.kpis?.[1]?.value || subData?.activeProjects || '0',
      trend: fmtPct(subData?.kpis?.[1]?.change),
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
      trend: fmtPct(subData?.kpis?.[2]?.change),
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
      trend: fmtPct(subData?.kpis?.[3]?.change),
      period: 'vs last quarter',
      colorClass: 'mint',
      icon: <IndianRupee size={22} strokeWidth={2.5} />
    },
    {
      title: 'Total Revenue (YTD)',
      value: (() => {
        const raw = String(subData?.kpis?.[4]?.value || subData?.totalRevenue || '₹ 0');
        const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
        if (!isNaN(num) && num >= 10000000) {
          return `₹ ${(num / 10000000).toFixed(2)} Cr`;
        }
        return raw;
      })(),
      trend: fmtPct(subData?.kpis?.[4]?.change),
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
  const perfTotalPages = Math.max(1, Math.ceil(performanceData.length / perfPageSize));
  const safePerfPage = Math.min(perfPage, perfTotalPages);
  const perfStartIdx = (safePerfPage - 1) * perfPageSize;
  const paginatedPerformanceData = performanceData.slice(perfStartIdx, perfStartIdx + perfPageSize);

  // Projects Status Donut Data
  const projectStatusData: any[] = subData?.projectStatusData || subData?.projectStatus || [];

  // Compliance Status Bars
  const complianceData: any[] = subData?.complianceData || subData?.compliance || [];

  // Employee Distribution Donut Data
  const employeeData: any[] = subData?.employeeData || subData?.employeeDistribution || [];

  // Trend Data for Investment vs Revenue
  const rawTrendData: any[] = subData?.trendData || [];
  const trendData: any[] =
    trendRange === 'Last 6 Months'
      ? rawTrendData.slice(-3)
      : trendRange === 'Last 1 Year'
      ? rawTrendData.slice(-4)
      : rawTrendData;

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

          <div className="dashboard-filters-area" ref={subsidiaryMenuRef} style={{ position: 'relative' }}>
            <button
              className="filter-btn"
              type="button"
              onClick={() => setIsSubsidiaryMenuOpen((o) => !o)}
            >
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={13} color="#64748b" />
            </button>

            {isSubsidiaryMenuOpen && (
              <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, minWidth: '210px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)', zIndex: 50, padding: '4px', maxHeight: '260px', overflowY: 'auto' }}>
                {subsidiaryOptions.length === 0 ? (
                  <div style={{ padding: '8px 10px', fontSize: '12px', color: '#64748b' }}>No subsidiaries available</div>
                ) : (
                  subsidiaryOptions.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => { setSelectedSubsidiary(sub); setIsSubsidiaryMenuOpen(false); }}
                      style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedSubsidiary === sub ? '#eff6ff' : 'transparent', color: selectedSubsidiary === sub ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedSubsidiary === sub ? 600 : 500, cursor: 'pointer' }}
                    >
                      {sub}
                    </button>
                  ))
                )}
              </div>
            )}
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
        {/* Middle Section: Projects Status & Compliance Side-by-Side */}
        <div className="right-stacked-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px', marginBottom: '20px' }}>
            {/* Projects Status (All Subsidiaries) Card */}
            <div className="dashboard-card" style={{ minHeight: '230px', padding: '20px 22px' }}>
              <div className="card-header-bar" style={{ marginBottom: '14px' }}>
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

              <div className="donut-chart-container" style={{ gap: '20px', flexWrap: 'wrap' }}>
                <DonutChart data={projectStatusData} totalText={String(projectStatusData.reduce((acc: number, c: any) => acc + (c.count || 0), 0))} subText="Total Projects" />

                <div className="donut-legend-list" style={{ gap: '10px' }}>
                  {projectStatusData.length === 0 ? (
                    <div style={{ padding: '16px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>
                      No project status data
                    </div>
                  ) : (
                    projectStatusData.map((item, idx) => (
                      <div key={idx} className="legend-item" style={{ fontSize: '13px' }}>
                        <div className="legend-left">
                          <span className="legend-dot" style={{ backgroundColor: item.color, width: '9px', height: '9px' }} />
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
            <div className="dashboard-card" style={{ minHeight: '230px', padding: '20px 22px' }}>
              <div className="card-header-bar" style={{ marginBottom: '14px' }}>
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

              <div className="compliance-bars-list" style={{ gap: '14px', justifyContent: 'center', flex: 1 }}>
                {complianceData.length === 0 ? (
                  <div style={{ padding: '24px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>
                    No compliance records available
                  </div>
                ) : (
                  complianceData.map((comp, idx) => {
                    const label = comp.label || comp.name || comp.category || comp.title || 'Compliance';
                    const rawPercent = comp.percent ?? comp.percentage ?? comp.value ?? comp.score ?? 0;
                    const percent = typeof rawPercent === 'string' ? parseFloat(rawPercent) || 0 : rawPercent;
                    const color = comp.color || ['#10b981', '#3b82f6', '#f59e0b', '#a855f7'][idx % 4];
                    return (
                      <div key={idx} className="compliance-bar-item" style={{ gap: '12px' }}>
                        <span className="compliance-item-label" style={{ fontSize: '13px' }}>{label}</span>
                        <div className="compliance-progress-track" style={{ height: '12px', borderRadius: '999px' }}>
                          <div 
                            className="compliance-progress-fill" 
                            style={{ 
                              width: `${percent}%`, 
                              backgroundColor: color,
                              height: '100%',
                              borderRadius: '999px'
                            }} 
                          />
                        </div>
                        <span className="compliance-item-percent" style={{ fontSize: '13px', fontWeight: 700 }}>{percent}%</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
        </div>

        {/* Section: Investment vs Revenue Trend (Full Width) */}
        <div className="dashboard-card" style={{ width: '100%', marginBottom: '16px', boxSizing: 'border-box' }}>
          <div className="card-header-bar">
            <div className="card-title-wrap">
              <div className="card-title-icon">
                <BarChart2 size={17} />
              </div>
              <h2>Investment vs Revenue Trend</h2>
            </div>
            <div style={{ position: 'relative' }}>
              <button
                className="filter-btn"
                type="button"
                style={{ padding: '4px 10px', fontSize: '12px' }}
                onClick={() => setIsTrendMenuOpen((o) => !o)}
              >
                <span>{trendRange}</span>
                <ChevronDown size={11} color="#64748b" />
              </button>
              {isTrendMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '140px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                    padding: '4px',
                    zIndex: 40,
                  }}
                >
                  {(['Last 6 Months', 'Last 1 Year', 'All Time'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setTrendRange(opt);
                        setIsTrendMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 10px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: trendRange === opt ? '#eff6ff' : 'transparent',
                        color: trendRange === opt ? '#2563eb' : '#334155',
                        fontSize: '12px',
                        fontWeight: trendRange === opt ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="trend-chart-wrapper">
            {trendData.length === 0 ? (
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '13px' }}>
                No trend data available
              </div>
            ) : (
              (() => {
                const maxVal = Math.max(
                  1,
                  ...trendData.flatMap((d: any) => [Number(d.investment) || 0, Number(d.revenue) || 0])
                );
                const yMax = Math.ceil(maxVal * 1.15);
                const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1].map(f => Math.round(yMax * f));
                const chartTop = 26;
                const chartBottom = 206;
                const chartHeight = chartBottom - chartTop;
                const plotLeft = 95;
                const plotRight = 955;
                const step = (plotRight - plotLeft) / Math.max(1, trendData.length);
                const getX = (idx: number) => plotLeft + step * idx + step / 2;

                return (
              <>
                <svg
                  className="trend-svg-container"
                  viewBox="0 0 1000 245"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                >
                  {/* Horizontal Grid lines */}
                  {yTicks.map((val, idx) => {
                    const y = chartBottom - (val / yMax) * chartHeight;
                    return (
                      <g key={idx}>
                        <text x="72" y={y + 4} fill="#94a3b8" fontSize="11" textAnchor="end">
                          {val >= 10000000
                            ? `${(val / 10000000).toFixed(1)} Cr`
                            : val >= 100000
                              ? `${(val / 100000).toFixed(1)} L`
                              : val >= 1000
                                ? `${(val / 1000).toFixed(0)}K`
                                : val}
                        </text>
                        <line x1="78" y1={y} x2="968" y2={y} stroke={idx === 0 ? '#cbd5e1' : '#f1f5f9'} strokeDasharray={idx === 0 ? undefined : '4 4'} />
                      </g>
                    );
                  })}

                  {/* Y-axis label */}
                  <text 
                    x="-116" 
                    y="16" 
                    fill="#64748b" 
                    fontSize="11" 
                    transform="rotate(-90)" 
                    textAnchor="middle" 
                    fontWeight="500"
                  >
                    Amount (₹ Cr)
                  </text>

                  {/* Bars & Line chart points */}
                  {trendData.map((item, idx) => {
                    const x = getX(idx);
                    const invVal = Number(item.investment) || 0;
                    const barHeight = Math.max(4, (invVal / yMax) * chartHeight);
                    const barY = chartBottom - barHeight;

                    return (
                      <g key={idx}>
                        {/* Investment Bar */}
                        <rect
                          x={x - 22}
                          y={barY}
                          width="44"
                          height={barHeight}
                          fill="#38bdf8"
                          rx="4"
                          opacity="0.9"
                        />
                        {/* Bar Value on top */}
                        <text 
                          x={x} 
                          y={barY - 7} 
                          fill="#1e293b" 
                          fontSize="11" 
                          fontWeight="600" 
                          textAnchor="middle"
                        >
                          {invVal}
                        </text>

                        {/* X-axis label */}
                        <text 
                          x={x} 
                          y="228" 
                          fill="#475569" 
                          fontSize="11.5" 
                          fontWeight="500"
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
                      const x = getX(idx);
                      const revVal = Number(item.revenue) || 0;
                      const y = chartBottom - (revVal / yMax) * chartHeight;
                      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }).join(' ')}
                    fill="none"
                    stroke="#eab308"
                    strokeWidth="3"
                  />
                  {/* Revenue Dots */}
                  {trendData.map((item, idx) => {
                    const x = getX(idx);
                    const revVal = Number(item.revenue) || 0;
                    const y = chartBottom - (revVal / yMax) * chartHeight;
                    return (
                      <circle key={`rev-${idx}`} cx={x} cy={y} r="5" fill="#eab308" stroke="#ffffff" strokeWidth="2" />
                    );
                  })}
                </svg>

                {/* Trend Legend */}
                <div className="trend-legend-bottom" style={{ marginTop: '8px', gap: '20px', fontSize: '12px' }}>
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
                );
              })()
            )}
          </div>
        </div>

        {/* Lower-Middle Section: Employee Distribution & Upcoming Milestones */}
        <div
          className="lower-section-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}
        >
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

          {/* Upcoming Milestones Card */}
          <div className="dashboard-card" style={{ justifyContent: 'flex-start' }}>
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <Calendar size={17} />
                </div>
                <h2>Upcoming Milestones</h2>
              </div>
              <a href="#view-all" className="card-action-link" onClick={(e) => { e.preventDefault(); navigate('/subsidiary/company-reports'); }}>View All</a>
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

        {/* Bottom Section: Recent Activities (Full Width) */}
        <div className="bottom-section-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
          {/* Recent Activities Card */}
          <div className="dashboard-card">
            <div className="card-header-bar">
              <div className="card-title-wrap">
                <div className="card-title-icon">
                  <Activity size={17} />
                </div>
                <h2>Recent Activities</h2>
              </div>
              <a href="#view-all" className="card-action-link" onClick={(e) => { e.preventDefault(); navigate('/subsidiary/company-reports'); }}>View All</a>
            </div>

            <div className="activity-table-wrap" style={{ minHeight: '340px' }}>
              <table className="activity-table">
                <thead>
                  <tr>
                    <th style={{ width: '16%', textAlign: 'left' }}>Date & Time</th>
                    <th style={{ width: '26%', textAlign: 'left' }}>Subsidiary</th>
                    <th style={{ width: '46%', textAlign: 'left' }}>Activity</th>
                    <th style={{ width: '12%', textAlign: 'right' }}>User</th>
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
                        <td style={{ textAlign: 'left' }}>
                          <div className="activity-time-cell" style={{ fontSize: '11.5px' }}>
                            <span
                              className="activity-icon-badge"
                              style={{ backgroundColor: act.iconBg || '#eff6ff', color: '#2563eb' }}
                            >
                              {act.icon || <Activity size={10} />}
                            </span>
                            <span>{act.dateTime || act.time || '-'}</span>
                          </div>
                        </td>
                        <td className="activity-subsidiary-cell" style={{ textAlign: 'left', fontSize: '12px' }} title={act.subsidiary}>
                          {act.subsidiary}
                        </td>
                        <td className="activity-desc-cell" style={{ textAlign: 'left', fontSize: '12px' }} title={act.activity}>
                          {act.activity}
                        </td>
                        <td className="activity-user-cell" style={{ textAlign: 'right', fontSize: '11.5px' }}>
                          {act.user}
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
