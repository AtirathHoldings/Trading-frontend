import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  IndianRupee,
  PieChart,
  Users,
  Calendar,
  ChevronDown,
  Search,
  Download,
  BarChart2,
  Check
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupReports.css';

interface CompanyPerformance {
  id: number;
  companyName: string;
  sector: string;
  investment: number;
  revenue: number;
  profit: number;
  employees: number;
  growth: string;
  status: string;
}

export default function GroupReports() {
  const [selectedCompany, setSelectedCompany] = useState<string>('All Group Companies');
  const [trendRange, setTrendRange] = useState<string>('Last 6 Months');
  const [empFilter, setEmpFilter] = useState<string>('All Companies');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [companiesList, setCompaniesList] = useState<CompanyPerformance[]>([]);
  const [selectedSegment, setSelectedSegment] = useState('All');
  const [segmentDropdownOpen, setSegmentDropdownOpen] = useState(false);
  const [segmentSearch, setSegmentSearch] = useState('');
  const [hoveredSegment, setHoveredSegment] = useState<{ name: string; value: number; pct: string; color: string } | null>(null);
  const segmentDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedRevComp, setSelectedRevComp] = useState('All');
  const [revCompDropdownOpen, setRevCompDropdownOpen] = useState(false);
  const [revCompSearch, setRevCompSearch] = useState('');
  const [hoveredRevComp, setHoveredRevComp] = useState<{ name: string; value: number; pct: string; color: string } | null>(null);
  const revCompDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (segmentDropdownRef.current && !segmentDropdownRef.current.contains(e.target as Node)) {
        setSegmentDropdownOpen(false);
      }
      if (revCompDropdownRef.current && !revCompDropdownRef.current.contains(e.target as Node)) {
        setRevCompDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getReports(undefined, selectedCompany).then((data: any) => {
      const items = data?.companyPerformance || data?.companies || [];
      if (isMounted && Array.isArray(items) && items.length > 0) {
        const mapped = items.map((c: any, idx: number) => ({
          id: c.id || c.number || idx + 1,
          companyName: c.companyName || '',
          sector: c.sector || '',
          investment: typeof c.investmentCr === 'number' ? c.investmentCr : (parseFloat(c.investmentCr || c.investment) || 0),
          revenue: typeof c.revenueCr === 'number' ? c.revenueCr : (parseFloat(c.revenueCr || c.revenue) || 0),
          profit: typeof c.profitCr === 'number' ? c.profitCr : (parseFloat(c.profitCr || c.profit) || 0),
          employees: c.employees || 0,
          growth: c.growthYoY || c.growth || '+0%',
          status: c.status || 'Active'
        }));
        setCompaniesList(mapped);
      }
    }).catch(() => {
      if (isMounted) setCompaniesList([]);
    });
    return () => { isMounted = false; };
  }, [selectedCompany, trendRange]);

  const totalCompanies = companiesList.length;
  const totalInvestment = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.investment || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalRevenue = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.revenue || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalProfit = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.profit || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalEmployees = companiesList.reduce((acc, c) => acc + (Number(c.employees) || 0), 0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleExport = () => {
    showToast('Exporting Group Consolidated Report (PDF/Excel)...');
  };

  return (
    <div className="grp-page-container">
      <Header
        placeholder="Search companies, subsidiaries, trades, members, reports..."
        userSubtitle="Parent Company Admin"
      />

      <div className="grp-page-content">
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '10px 18px',
            borderRadius: '8px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.2s ease-in-out'
          }}>
            <Check size={14} color="#10b981" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="grp-header-section">
          <div className="grp-title-area">
            <h1 className="grp-page-title">Group Reports</h1>
            <p className="grp-page-subtitle">
              Consolidated view of all group companies, financials, operations and investment activities.
            </p>
          </div>

          <div className="grp-header-actions">
            {/* Company Dropdown */}
            <select
              className="grp-select-btn"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                showToast(`Filtered by ${e.target.value}`);
              }}
              style={{ outline: 'none' }}
            >
              <option value="All Group Companies">All Group Companies</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Goeazymart">Goeazymart</option>
              <option value="Tri Energy Battery">Tri Energy Battery</option>
              <option value="CS INTERIO">CS INTERIO</option>
              <option value="Royal One Heating">Royal One Heating</option>
            </select>

            {/* Export Report Button */}
            <button
              type="button"
              className="grp-export-btn"
              onClick={handleExport}
            >
              <Download size={14} />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Row 1: Top 5 KPI Summary Cards */}
        <div className="grp-kpi-grid">
          {/* Card 1: Total Group Companies */}
          <div className="grp-kpi-card blue">
            <div className="grp-kpi-icon-wrap blue">
              <Building2 size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Group Companies</span>
              <span className="grp-kpi-value">{totalCompanies}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">↑ 0%</span>
                <span className="grp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Investment Value */}
          <div className="grp-kpi-card green">
            <div className="grp-kpi-icon-wrap green">
              <IndianRupee size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Investment Value</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalInvestment.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">↑ 0%</span>
                <span className="grp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Revenue (YTD) */}
          <div className="grp-kpi-card orange">
            <div className="grp-kpi-icon-wrap orange">
              <BarChart2 size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Revenue (YTD)</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalRevenue.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">↑ 0%</span>
                <span className="grp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Total Profit (YTD) */}
          <div className="grp-kpi-card purple">
            <div className="grp-kpi-icon-wrap purple">
              <PieChart size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Profit (YTD)</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalProfit.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">↑ 0%</span>
                <span className="grp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 5: Total Employees */}
          <div className="grp-kpi-card red">
            <div className="grp-kpi-icon-wrap red">
              <Users size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Employees</span>
              <span className="grp-kpi-value">{totalEmployees}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">↑ 0%</span>
                <span className="grp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Revenue, Profit & Investment Trend (Full Width) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '16px', width: '100%' }}>
          {/* Chart 1: Revenue, Profit & Investment Trend */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Revenue, Profit &amp; Investment Trend</span>
              </div>

              <div className="grp-trend-header-right">
                <div className="grp-trend-legend">
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>Revenue</span>
                  </div>
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#10b981' }}></span>
                    <span>Profit</span>
                  </div>
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span>Investment</span>
                  </div>
                </div>

                <select
                  className="grp-select-btn"
                  style={{ padding: '3px 8px', fontSize: '10px' }}
                  value={trendRange}
                  onChange={(e) => setTrendRange(e.target.value)}
                >
                  <option value="Last 6 Months">Last 6 Months</option>
                  <option value="Last 1 Year">Last 1 Year</option>
                  <option value="Year to Date">Year to Date</option>
                </select>
              </div>
            </div>

            <div className="grp-combo-chart-wrap" style={{ height: 'auto', overflowX: 'auto', overflowY: 'visible' }}>
              {companiesList.length > 0 ? (() => {
                const items =
                  trendRange === 'Year to Date'
                    ? companiesList
                    : trendRange === 'Last 1 Year'
                      ? companiesList.slice(0, 12)
                      : companiesList.slice(0, 6);
                const revVals = items.map((c: any) => parseFloat(String(c.revenue || 0).replace(/[^0-9.]/g, '')) || 0);
                const profVals = items.map((c: any) => parseFloat(String(c.profit || 0).replace(/[^0-9.]/g, '')) || 0);
                const invVals = items.map((c: any) => parseFloat(String(c.investment || 0).replace(/[^0-9.]/g, '')) || 0);
                const maxY = Math.max(10, ...revVals, ...profVals, ...invVals);
                const step = Math.ceil(maxY / 5);
                const topY = step * 5;
                const yTicks = [topY, step * 4, step * 3, step * 2, step, 0];

                const width = Math.max(920, items.length * 145);
                const height = 220;
                const padLeft = 48;
                const padRight = 24;
                const padTop = 20;
                const padBottom = 42;
                const plotW = width - padLeft - padRight;
                const plotH = height - padTop - padBottom;

                const slotW = plotW / items.length;
                const getCenterX = (i: number) => padLeft + slotW * i + slotW / 2;
                const getY = (v: number) => padTop + plotH - (v / topY) * plotH;

                const buildLine = (vals: number[]) =>
                  vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${getCenterX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');

                return (
                  <div style={{ minWidth: items.length > 6 ? `${width}px` : '100%' }}>
                    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', maxHeight: '230px', display: 'block' }}>
                    <defs>
                      <linearGradient id="grpRevBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#93c5fd" />
                      </linearGradient>
                    </defs>

                    {yTicks.map((tick) => {
                      const y = getY(tick);
                      return (
                        <g key={tick}>
                          <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                          <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#64748b">
                            {tick}
                          </text>
                        </g>
                      );
                    })}

                    {items.map((c: any, i: number) => {
                      const cx = getCenterX(i);
                      const barW = Math.min(34, slotW * 0.55);
                      const barH = (revVals[i] / topY) * plotH;
                      const barY = padTop + plotH - barH;
                      const fullName = String(c.name || c.companyName || '');
                      const words = fullName.split(/\s+/).filter(Boolean);
                      const mid = Math.ceil(words.length / 2);
                      const line1 = words.length > 2 ? words.slice(0, mid).join(' ') : fullName;
                      const line2 = words.length > 2 ? words.slice(mid).join(' ') : '';
                      return (
                        <g key={c.id || i}>
                          <rect
                            x={cx - barW / 2}
                            y={barY}
                            width={barW}
                            height={barH}
                            rx="3"
                            fill="url(#grpRevBarGrad)"
                          >
                            <title>{`${fullName} Revenue: ₹ ${revVals[i].toFixed(1)} Cr`}</title>
                          </rect>
                          <text x={cx} y={barY - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                            {revVals[i].toFixed(1)}
                          </text>
                          <text x={cx} y={padTop + plotH + 14} textAnchor="middle" fontSize="10.5" fill="#475569" fontWeight="500">
                            <tspan x={cx} dy="0">{line1}</tspan>
                            {line2 && <tspan x={cx} dy="13">{line2}</tspan>}
                          </text>
                        </g>
                      );
                    })}

                    <path d={buildLine(invVals)} fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
                    <path d={buildLine(profVals)} fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinejoin="round" />

                    {invVals.map((v, i) => (
                      <circle key={`inv-${i}`} cx={getCenterX(i)} cy={getY(v)} r="3.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.2">
                        <title>{`Investment: ₹ ${v.toFixed(1)} Cr`}</title>
                      </circle>
                    ))}
                    {profVals.map((v, i) => (
                      <circle key={`prof-${i}`} cx={getCenterX(i)} cy={getY(v)} r="3.5" fill="#10b981" stroke="#fff" strokeWidth="1.2">
                        <title>{`Profit: ₹ ${v.toFixed(1)} Cr`}</title>
                      </circle>
                    ))}
                  </svg>
                  </div>
                );
              })() : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                  No financial trend data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2b: Two Pie Charts Side-by-Side */}
        <div className="grp-row2-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}>
          {/* Chart 2: Segment-wise Investment Distribution */}
          <div className="grp-card">
            <div className="grp-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
              <div className="grp-card-title" style={{ minWidth: 0, flex: 1 }}>
                <BarChart2 size={15} color="#2563eb" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Segment-wise Investment Distribution</span>
              </div>

            </div>

            {companiesList.length > 0 ? (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16'
              ];
              const segMap: Record<string, number> = {};
              companiesList.forEach((curr: any) => {
                const sec = curr.sector || 'Other';
                const val = parseFloat(String(curr.investment || 0).replace(/[^0-9.]/g, '')) || 0;
                segMap[sec] = (segMap[sec] || 0) + val;
              });
              const entries = Object.entries(segMap).sort((a, b) => b[1] - a[1]);
              const totalInv = entries.reduce((acc, [, v]) => acc + v, 0);
              const visualWeights = entries.map(([, val]) => (totalInv > 0 ? (val > 0 ? val : totalInv * 0.025) : 1));
              const totalVisualWeight = visualWeights.reduce((s, w) => s + w, 0) || 1;

              const cx = 90;
              const cy = 90;
              const radius = 74;
              let currentAngle = -Math.PI / 2;

              const slices = entries.map(([sec, val], idx) => {
                const pctNum = totalInv > 0 ? (val / totalInv) * 100 : (entries.length > 0 ? 100 / entries.length : 0);
                const sliceAngle = (visualWeights[idx] / totalVisualWeight) * 2 * Math.PI;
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

                const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.62;
                return {
                  name: sec,
                  value: val,
                  pct: pctNum.toFixed(1),
                  pctNum,
                  color: palette[idx % palette.length],
                  pathData,
                  sliceAngle,
                  labelX: cx + labelRadius * Math.cos(midAngle),
                  labelY: cy + labelRadius * Math.sin(midAngle),
                  popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.cos(midAngle),
                  popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.sin(midAngle),
                };
              });

              const top3 = slices.slice(0, 3);
              const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);
              const activeSeg = hoveredSegment;

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '26px 12px 16px', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative', width: '175px', height: '175px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredSegment && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#0f172a',
                          color: '#ffffff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          zIndex: 20,
                          pointerEvents: 'none',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredSegment.color, flexShrink: 0 }} />
                        <span>{hoveredSegment.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>₹{hoveredSegment.value.toFixed(1)}Cr ({hoveredSegment.pct}%)</span>
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '-5px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 0,
                            height: 0,
                            borderLeft: '5px solid transparent',
                            borderRight: '5px solid transparent',
                            borderTop: '5px solid #0f172a',
                          }}
                        />
                      </div>
                    )}
                    <svg width="175" height="175" viewBox="0 0 180 180">
                      {slices.map((slice) => {
                        const isHovered = activeSeg?.name === slice.name;
                        const isDimmed = activeSeg !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredSegment({ name: slice.name, value: slice.value, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredSegment(null)}
                          >
                            <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                            {slice.sliceAngle > 0.35 && slice.pctNum > 0 && (
                              <text
                                x={slice.labelX}
                                y={slice.labelY}
                                fill="#ffffff"
                                fontSize="8.5"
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
                      })}
                    </svg>
                  </div>

                  <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = activeSeg?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredSegment({ name: item.name, value: item.value, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredSegment(null)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '5px 8px',
                            borderRadius: '6px',
                            backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                            <span
                              title={item.name}
                              style={{
                                fontSize: '12px',
                                fontWeight: isHovered ? 600 : 500,
                                color: '#1e293b',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.name}
                            </span>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', flexShrink: 0 }}>
                            {item.pct}%
                          </span>
                        </div>
                      );
                    })}
                    {slices.length > 3 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '5px 8px',
                          borderTop: '1px solid #f1f5f9',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#94a3b8', flexShrink: 0 }} />
                          <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>
                            Others ({slices.length - 3})
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', flexShrink: 0 }}>
                          {othersPct.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No segment investment data available
              </div>
            )}
          </div>

          {/* Pie Chart: Revenue Contribution by Company */}
          <div className="grp-card" style={{ overflow: 'visible' }}>
            <div className="grp-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
              <div className="grp-card-title" style={{ minWidth: 0, flex: 1 }}>
                <BarChart2 size={15} color="#2563eb" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Revenue Contribution by Company</span>
              </div>

            </div>

            <div className="grp-pie-wrapper">
              {companiesList.length > 0 ? (() => {
                const palette = [
                  '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                  '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                  '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
                ];
                const items = companiesList
                  .map((comp: any) => ({
                    name: comp.name || comp.companyName || comp.subsidiary || 'Company',
                    rev: parseFloat(String(comp.revenue || 0).replace(/[^0-9.]/g, '')) || 0,
                  }))
                  .sort((a, b) => b.rev - a.rev);
                const totalRev = items.reduce((acc, c) => acc + c.rev, 0);
                const visualWeights = items.map((c) => (totalRev > 0 ? (c.rev > 0 ? c.rev : totalRev * 0.02) : 1));
                const totalVisualWeight = visualWeights.reduce((s, w) => s + w, 0) || 1;

                const cx = 90;
                const cy = 90;
                const radius = 74;
                let currentAngle = -Math.PI / 2;

                const slices = items.map((c, idx) => {
                  const pctNum = totalRev > 0 ? (c.rev / totalRev) * 100 : (items.length > 0 ? 100 / items.length : 0);
                  const sliceAngle = (visualWeights[idx] / totalVisualWeight) * 2 * Math.PI;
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

                  const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.62;
                  return {
                    name: c.name,
                    value: c.rev,
                    pct: pctNum.toFixed(1),
                    pctNum,
                    color: palette[idx % palette.length],
                    pathData,
                    sliceAngle,
                    labelX: cx + labelRadius * Math.cos(midAngle),
                    labelY: cy + labelRadius * Math.sin(midAngle),
                    popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.cos(midAngle),
                    popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 3 * Math.sin(midAngle),
                  };
                });

                const top3 = slices.slice(0, 3);
                const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);
                const activeComp = hoveredRevComp;

                return (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '26px 12px 16px', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', width: '175px', height: '175px', flexShrink: 0, margin: '0 auto' }}>
                      {hoveredRevComp && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '-24px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: '#0f172a',
                            color: '#ffffff',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                            zIndex: 20,
                            pointerEvents: 'none',
                            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredRevComp.color, flexShrink: 0 }} />
                          <span>{hoveredRevComp.name}</span>
                          <span style={{ color: '#93c5fd', fontWeight: 600 }}>₹{hoveredRevComp.value.toFixed(1)}Cr ({hoveredRevComp.pct}%)</span>
                          <span
                            style={{
                              position: 'absolute',
                              bottom: '-5px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: 0,
                              height: 0,
                              borderLeft: '5px solid transparent',
                              borderRight: '5px solid transparent',
                              borderTop: '5px solid #0f172a',
                            }}
                          />
                        </div>
                      )}
                      <svg width="175" height="175" viewBox="0 0 180 180">
                        {slices.map((slice) => {
                          const isHovered = activeComp?.name === slice.name;
                          const isDimmed = activeComp !== null && !isHovered;
                          return (
                            <g
                              key={slice.name}
                              style={{
                                cursor: 'pointer',
                                transition: 'transform 0.18s ease, opacity 0.18s ease',
                                transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                              }}
                              opacity={isDimmed ? 0.55 : 1}
                              onMouseEnter={() => setHoveredRevComp({ name: slice.name, value: slice.value, pct: slice.pct, color: slice.color })}
                              onMouseLeave={() => setHoveredRevComp(null)}
                            >
                              <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                              {slice.sliceAngle > 0.35 && slice.pctNum > 0 && (
                                <text
                                  x={slice.labelX}
                                  y={slice.labelY}
                                  fill="#ffffff"
                                  fontSize="8.5"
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
                        })}
                      </svg>
                    </div>

                    <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {top3.map((item) => {
                        const isHovered = activeComp?.name === item.name;
                        return (
                          <div
                            key={item.name}
                            onMouseEnter={() => setHoveredRevComp({ name: item.name, value: item.value, pct: item.pct, color: item.color })}
                            onMouseLeave={() => setHoveredRevComp(null)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                              cursor: 'pointer',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                              <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                              <span
                                title={item.name}
                                style={{
                                  fontSize: '12px',
                                  fontWeight: isHovered ? 600 : 500,
                                  color: '#1e293b',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {item.name}
                              </span>
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', flexShrink: 0 }}>
                              {item.pct}%
                            </span>
                          </div>
                        );
                      })}
                      {slices.length > 3 && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '5px 8px',
                            borderTop: '1px solid #f1f5f9',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#94a3b8', flexShrink: 0 }} />
                            <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>
                              Others ({slices.length - 3})
                            </span>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', flexShrink: 0 }}>
                            {othersPct.toFixed(1)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px', width: '100%' }}>
                  No revenue contribution data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 3: Group Companies Performance Table (Full Width) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '16px', width: '100%' }}>
          {/* Table: Group Companies Performance */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <Building2 size={15} color="#2563eb" />
                <span>Group Companies Performance</span>
              </div>
            </div>

            <div className="grp-table-wrap">
              <table className="grp-table">
                <thead>
                  <tr>
                      <th>Company Name</th>
                    <th>Sector</th>
                    <th>Investment (₹ Cr)</th>
                    <th>Revenue (₹ Cr)</th>
                    <th>Profit (₹ Cr)</th>
                    <th>Employees</th>
                    <th>Growth (YoY)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(companiesList || []).length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No company reports found</td></tr>
                  ) : (companiesList || []).map(c => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{c.companyName}</td>
                      <td style={{ color: '#475569' }}>{c.sector}</td>
                      <td>{(Number(c.investment) || 0).toFixed(1)}</td>
                      <td>{(Number(c.revenue) || 0).toFixed(1)}</td>
                      <td>{(Number(c.profit) || 0).toFixed(1)}</td>
                      <td>{c.employees}</td>
                      <td><span className="grp-trend-up">{c.growth}</span></td>
                      <td><span className="grp-pill-active">Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Row 4: Bottom 3 Cards Grid */}
        <div className="grp-row4-grid">
          {/* Card 1: Key Financial Metrics (Group Level) */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Key Financial Metrics (Group Level)</span>
              </div>
            </div>

            <table className="grp-metric-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Current Period</th>
                  <th>Previous Period</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Total Revenue', cur: totalRevenue > 0 ? `${totalRevenue.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Profit', cur: totalProfit > 0 ? `${totalProfit.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Investment', cur: totalInvestment > 0 ? `${totalInvestment.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Employees', cur: totalEmployees > 0 ? String(totalEmployees) : '-', prev: '-', chg: '-' }
                ].map((m, idx) => (
                  <tr key={idx}>
                    <td style={{ color: '#475569', fontWeight: 500 }}>{m.name}</td>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{m.cur}</td>
                    <td style={{ color: '#64748b' }}>{m.prev}</td>
                    <td><span className="grp-trend-up">{m.chg}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 2: Employee Distribution */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <Users size={15} color="#2563eb" />
                <span>Employee Distribution</span>
              </div>

              <select
                className="grp-select-btn"
                style={{ padding: '2px 6px', fontSize: '10px' }}
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value)}
              >
                <option value="All Companies">All Companies</option>
                <option value="Core Subsidiaries">Core Subsidiaries</option>
              </select>
            </div>

            <div className="grp-emp-chart-wrap" style={{ padding: '12px 16px', height: 'auto', overflow: 'visible' }}>
              {companiesList.length > 0 ? (() => {
                const filteredComps = empFilter === 'Core Subsidiaries'
                  ? companiesList.filter((comp: any) => {
                      const name = String(comp.name || comp.companyName || comp.subsidiary || '').toLowerCase();
                      return comp.isCore || name.includes('atirath');
                    })
                  : companiesList;
                const items = filteredComps.map((comp: any) => ({
                  name: comp.name || comp.companyName || comp.subsidiary || 'Company',
                  emp: Number(comp.employees || comp.headcount || 0) || 0,
                }));
                const maxEmp = Math.max(10, ...items.map((i) => i.emp));
                const step = Math.ceil(maxEmp / 3);
                const topTick = step * 3;
                const yTicks = [topTick, step * 2, step, 0];

                return (
                  <div style={{ display: 'flex', height: '210px', alignItems: 'stretch', gap: '8px', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748b', paddingBottom: '44px' }}>
                      {yTicks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, overflowX: 'auto', overflowY: 'hidden', paddingBottom: '44px', display: 'flex', alignItems: 'flex-end', gap: '12px', borderBottom: '1px solid #e2e8f0' }}>
                      {items.map((item, idx) => {
                        const heightPct = Math.min(100, Math.max(item.emp > 0 ? 8 : 2, Math.round((item.emp / topTick) * 100)));
                        const shortName = item.name.split(' ').slice(0, 2).join(' ');
                        return (
                          <div key={idx} style={{ minWidth: '84px', flex: '1 0 84px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', position: 'relative' }}>
                            <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                              {item.emp}
                            </span>
                            <div
                              title={`${item.name}: ${item.emp} employees`}
                              style={{
                                width: '28px',
                                height: `${heightPct}%`,
                                background: 'linear-gradient(180deg, #3b82f6 0%, #60a5fa 100%)',
                                borderRadius: '4px 4px 0 0',
                              }}
                            />
                            <span
                              title={item.name}
                              style={{
                                position: 'absolute',
                                bottom: '-38px',
                                width: '58px',
                                fontSize: '10px',
                                color: '#64748b',
                                textAlign: 'center',
                                lineHeight: '1.2',
                                whiteSpace: 'normal',
                                wordBreak: 'break-word',
                              }}
                            >
                              {shortName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })() : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '160px', color: '#64748b', fontSize: '13px', width: '100%' }}>
                  No employee headcount data available
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Top Performing Companies (Profit Growth) */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Top Performing Companies</span>
              </div>
            </div>

            <table className="grp-perf-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Company</th>
                  <th style={{ textAlign: 'right' }}>Profit (₹ Cr)</th>
                  <th style={{ textAlign: 'right' }}>Revenue (₹ Cr)</th>
                </tr>
              </thead>
              <tbody>
                {companiesList.length > 0 ? (
                  companiesList.slice(0, 5).map((c: any, idx: number) => (
                    <tr key={c.id || idx}>
                      <td style={{ fontWeight: 600, color: '#0f172a', textAlign: 'left' }}>{c.name || c.companyName || c.subsidiary || 'Company'}</td>
                      <td style={{ textAlign: 'right' }}>{c.profit || '-'}</td>
                      <td style={{ textAlign: 'right' }}>{c.revenue || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                      No performance data found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
