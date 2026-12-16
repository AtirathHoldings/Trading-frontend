import React, { useState, useEffect, useRef } from 'react';
import {
  Building2, Users, Coins, TrendingUp, Search, Download,
  Eye, MoreVertical, Calendar, BarChart3, Database, X,
  Briefcase, Activity, Target, ChevronDown
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupShareCapital.css';

const GroupShareCapital = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const [capitalList, setCapitalList] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedCapitalCompany, setSelectedCapitalCompany] = useState('All');
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [sectorFilter, setSectorFilter] = useState('All Sectors');
  const [capitalDropdownOpen, setCapitalDropdownOpen] = useState(false);
  const [capitalCompanySearch, setCapitalCompanySearch] = useState('');
  const [hoveredCapitalCompany, setHoveredCapitalCompany] = useState<{ name: string; value: number; pct: string; color: string } | null>(null);
  const capitalDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (capitalDropdownRef.current && !capitalDropdownRef.current.contains(e.target as Node)) {
        setCapitalDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toNum = (val: any, defaultVal = 0): number => {
    if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
    if (!val) return defaultVal;
    const parsed = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
    return isNaN(parsed) ? defaultVal : parsed;
  };

  const getAcronym = (name: string): string => {
    return (name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase() || '')
      .join('') || 'CO';
  };

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getShareCapital().then((data: any) => {
      const items = data?.shareCapitalDetails || data?.subsidiaries || [];
      if (isMounted && Array.isArray(items)) {
        const mapped = items.map((c: any, idx: number) => {
          const name = c.companyName || c.name || '';
          const acronym = c.acronym || getAcronym(name);
          const authorized = toNum(c.authorizedCapitalCr ?? c.authorized, 0);
          const issued = toNum(c.issuedCapitalCr ?? c.issued, 0);
          const paid = toNum(c.paidUpCapitalCr ?? c.paid ?? c.paidUp, 0);
          const faceVal = toNum(c.faceValue ?? c.faceVal, 10);
          const sharesVal = c.numberOfShares || c.shares || (paid > 0 ? (Math.round((paid * 10000000) / (faceVal || 10))).toLocaleString('en-IN') : '0');

          return {
            id: c.id || c.number || idx + 1,
            acronym,
            name,
            sector: c.sector || 'Trading',
            authorized,
            issued,
            paid,
            paidUp: paid,
            shares: typeof sharesVal === 'number' ? sharesVal.toLocaleString('en-IN') : String(sharesVal),
            faceValue: faceVal,
            status: c.status || 'Active',
            color: c.color || '#eff6ff',
            textColor: c.textColor || '#3b82f6',
            badgeClass: (c.status || '').toLowerCase() === 'active' ? 'active' : 'inactive'
          };
        });
        setCapitalList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const recentActivities: any[] = [];

  const filteredData = (capitalList || []).filter(item => {
    const q = (searchTerm || '').toLowerCase();
    const matchesSearch = (item.name || '').toLowerCase().includes(q) || (item.sector || '').toLowerCase().includes(q);
    const matchesSector = sectorFilter === 'All Sectors' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const totalAuth = capitalList.reduce((acc, c) => acc + (Number(c.authorized) || 0), 0);
  const totalIssued = capitalList.reduce((acc, c) => acc + (Number(c.issued) || 0), 0);
  const totalPaid = capitalList.reduce((acc, c) => acc + (Number(c.paid) || 0), 0);
  const issuedPct = totalAuth > 0 ? ((totalIssued / totalAuth) * 100).toFixed(1) : '0';
  const paidPct = totalIssued > 0 ? ((totalPaid / totalIssued) * 100).toFixed(1) : '0';
  const totalShareholdersCount = capitalList.reduce((acc, c) => acc + (Number(c.shareholders) || 0), 0);

  return (
    <div className="share-capital-container" style={{ padding: 0 }}>
      <Header />
      <div className="sc-content-wrap">

        {/* Page Header */}
        <div className="sc-page-header">
          <div className="sc-header-left">
            <h1>Group Share Capital</h1>
            <p>View and manage the authorized, issued and paid-up share capital across the group companies.</p>
          </div>
          <div className="sc-header-right"></div>
        </div>

        {/* KPI Cards */}
        <div className="sc-kpi-grid">
          <div className="sc-kpi-card blue-card">
            <div className="sc-kpi-icon blue"><Database size={24} /></div>
            <div className="sc-kpi-content">
              <h3>Total Authorized Capital</h3>
              <div className="sc-kpi-val">₹ {totalAuth > 0 ? totalAuth.toFixed(1) : '0.0'} Cr</div>
            </div>
          </div>

          <div className="sc-kpi-card orange-card">
            <div className="sc-kpi-icon orange"><Coins size={24} /></div>
            <div className="sc-kpi-content">
              <h3>Total Issued Capital</h3>
              <div className="sc-kpi-val">₹ {totalIssued > 0 ? totalIssued.toFixed(1) : '0.0'} Cr</div>
              <div className="sc-kpi-sub positive">{issuedPct}% of authorized</div>
            </div>
          </div>

          <div className="sc-kpi-card green-card">
            <div className="sc-kpi-icon green"><TrendingUp size={24} /></div>
            <div className="sc-kpi-content">
              <h3>Total Paid-up Capital</h3>
              <div className="sc-kpi-val">₹ {totalPaid > 0 ? totalPaid.toFixed(1) : '0.0'} Cr</div>
              <div className="sc-kpi-sub positive">{paidPct}% of issued</div>
            </div>
          </div>

          <div className="sc-kpi-card purple-card">
            <div className="sc-kpi-icon purple"><Users size={24} /></div>
            <div className="sc-kpi-content">
              <h3>Total Shareholders</h3>
              <div className="sc-kpi-val">{totalShareholdersCount}</div>
              <div className="sc-kpi-sub positive-trend">{totalShareholdersCount > 0 ? '↑ +12%' : '-'} <span className="subtext">{totalShareholdersCount > 0 ? 'vs last year' : 'no shareholders'}</span></div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="sc-charts-row">

          {/* Donut Chart */}
          <div className="sc-chart-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <div className="sc-card-title" style={{ marginBottom: 0 }}>
                <Briefcase size={18} className="icon-blue" />
                Share Capital Structure (Group)
              </div>
            </div>

            {capitalList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No share capital structure data available
              </div>
            ) : (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
              ];
              const sorted = [...capitalList]
                .map((c: any) => ({
                  name: c.name || '',
                  value: Number(c.authorized) || 0,
                }))
                .sort((a, b) => b.value - a.value);

              const totalVal = sorted.reduce((s, c) => s + c.value, 0);
              const visualWeights = sorted.map((c) => (totalVal > 0 ? (c.value > 0 ? c.value : totalVal * 0.025) : 1));
              const totalVisualWeight = visualWeights.reduce((s, w) => s + w, 0) || 1;

              const cx = 90;
              const cy = 90;
              const radius = 82;
              let currentAngle = -Math.PI / 2;

              const slices = sorted.map((c, idx) => {
                const pctNum = totalVal > 0 ? (c.value / totalVal) * 100 : (sorted.length > 0 ? 100 / sorted.length : 0);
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

                const labelRadius = radius * 0.62;
                return {
                  ...c,
                  color: palette[idx % palette.length],
                  pct: pctNum.toFixed(1),
                  pctNum,
                  pathData,
                  sliceAngle,
                  labelX: cx + labelRadius * Math.cos(midAngle),
                  labelY: cy + labelRadius * Math.sin(midAngle),
                  popX: 5 * Math.cos(midAngle),
                  popY: 5 * Math.sin(midAngle),
                };
              });

              const top3 = slices.slice(0, 3);
              const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);
              const activeCompany = hoveredCapitalCompany;

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '16px 8px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredCapitalCompany && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-36px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#0f172a',
                          color: '#ffffff',
                          padding: '5px 10px',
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
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredCapitalCompany.color, flexShrink: 0 }} />
                        <span>{hoveredCapitalCompany.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>₹ {hoveredCapitalCompany.value.toFixed(1)} Cr ({hoveredCapitalCompany.pct}%)</span>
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
                    <svg width="190" height="190" viewBox="0 0 180 180" style={{ overflow: 'visible' }}>
                      {slices.map((slice) => {
                        const isHovered = activeCompany?.name === slice.name;
                        const isDimmed = activeCompany !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredCapitalCompany({ name: slice.name, value: slice.value, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredCapitalCompany(null)}
                          >
                            <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                            {slice.sliceAngle > 0.38 && slice.pctNum > 0 && (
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

                  {/* Side Legend: Top 3 Companies + Others */}
                  <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = activeCompany?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredCapitalCompany({ name: item.name, value: item.value, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredCapitalCompany(null)}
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
            })()}
          </div>

          {/* Bar Chart */}
          <div className="sc-chart-card">
            <div className="sc-card-title">
              <BarChart3 size={18} className="icon-blue" />
              Authorized vs Issued vs Paid-up Capital
            </div>
            {capitalList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No capital comparison data available
              </div>
            ) : (
              <div className="sc-bar-content">
                <div className="y-axis">
                  <span>600</span><span>500</span><span>400</span><span>300</span><span>200</span><span>100</span><span>0</span>
                  <span className="y-label">Amount (₹ Cr)</span>
                </div>
                <div className="sc-bar-bars">
                  <div className="bar-group">
                    <span className="bar-val">{totalAuth.toFixed(1)}</span>
                    <div className="bar bg-blue" style={{ height: `${Math.min(100, (totalAuth / 600) * 100)}%` }}></div>
                    <span className="x-label">Authorized Capital</span>
                  </div>
                  <div className="bar-group">
                    <span className="bar-val">{totalIssued.toFixed(1)}</span>
                    <div className="bar bg-green" style={{ height: `${Math.min(100, (totalIssued / 600) * 100)}%` }}></div>
                    <span className="x-label">Issued Capital</span>
                  </div>
                  <div className="bar-group">
                    <span className="bar-val">{totalPaid.toFixed(1)}</span>
                    <div className="bar bg-purple" style={{ height: `${Math.min(100, (totalPaid / 600) * 100)}%` }}></div>
                    <span className="x-label">Paid-up Capital</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Table Area + Inline Side Details */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: selectedRow ? 'minmax(0, 1fr) 360px' : '1fr',
            gap: '20px',
            alignItems: 'start',
          }}
        >
        <div className="sc-table-card">
          <div className="sc-table-header">
            <div className="sc-card-title">
              <Building2 size={18} className="icon-blue" />
              Share Capital Details by Subsidiary
            </div>
            <div className="sc-filters">
              <div className="sc-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="sc-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
              >
                <option value="All Sectors">All Sectors</option>
                {Array.from(new Set(capitalList.map((c: any) => c.sector).filter(Boolean))).map((sec: any) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
              <button
                type="button"
                className="sc-btn-export"
                onClick={() => {
                  const headers = ['Company Name', 'Sector', 'Authorized Capital (Cr)', 'Issued Capital (Cr)', 'Paid-up Capital (Cr)', 'No. of Shares', 'Face Value', 'Status'];
                  const rows = filteredData.map((r: any) => [
                    `"${String(r.name || '').replace(/"/g, '""')}"`,
                    `"${String(r.sector || '').replace(/"/g, '""')}"`,
                    (Number(r.authorized) || 0).toFixed(1),
                    (Number(r.issued) || 0).toFixed(1),
                    (Number(r.paid) || 0).toFixed(1),
                    `"${String(r.shares || '0').replace(/"/g, '""')}"`,
                    r.faceValue || 10,
                    `"${String(r.status || '').replace(/"/g, '""')}"`,
                  ]);
                  const csv = [headers.join(','), ...rows.map((row: any[]) => row.join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'group_share_capital.csv';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
              >
                <Download size={16} /> Export
              </button>
            </div>
          </div>
          <div className="sc-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Sector</th>
                  <th>Authorized Capital (₹ Cr)</th>
                  <th>Issued Capital (₹ Cr)</th>
                  <th>Paid-up Capital (₹ Cr)</th>
                  <th>No. of Shares</th>
                  <th>Face Value (₹)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No share capital records found</td></tr>
                ) : filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((row, idx) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedRow(row)}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedRow?.id === row.id ? '#f8fafc' : undefined,
                    }}
                  >
                    <td>
                      <div className="company-cell">
                        <div className="comp-avatar" style={{ backgroundColor: row.color, color: row.textColor }}>
                          {row.acronym}
                        </div>
                        <span className="comp-name">{row.name}</span>
                      </div>
                    </td>
                    <td>{row.sector}</td>
                    <td>{(Number(row.authorized) || 0).toFixed(1)}</td>
                    <td>{(Number(row.issued) || 0).toFixed(1)}</td>
                    <td>{(Number(row.paid) || 0).toFixed(1)}</td>
                    <td>{row.shares || '0'}</td>
                    <td>{row.faceValue || 10}</td>
                    <td>
                      <span className={`sc-badge ${row.status === 'Active' ? 'active' : 'under-setup'}`}>
                        <span className="dot"></span> {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="sc-actions">
                        <button
                          type="button"
                          title="View Details"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRow(row);
                          }}
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderTop: '1px solid #e2e8f0', fontSize: '13px', color: '#64748b', flexWrap: 'wrap', gap: '10px' }}>
            <span>
              Showing {filteredData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} companies
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                style={{
                  width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #e2e8f0',
                  background: '#fff', color: currentPage <= 1 ? '#cbd5e1' : '#334155', cursor: currentPage <= 1 ? 'not-allowed' : 'pointer'
                }}
              >
                &lt;
              </button>
              {Array.from({ length: Math.max(1, Math.ceil(filteredData.length / itemsPerPage)) }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  style={{
                    width: '30px', height: '30px', borderRadius: '6px',
                    border: currentPage === page ? '1px solid #2563eb' : '1px solid #e2e8f0',
                    background: currentPage === page ? '#2563eb' : '#fff',
                    color: currentPage === page ? '#fff' : '#334155',
                    fontWeight: currentPage === page ? 600 : 500,
                    cursor: 'pointer'
                  }}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= Math.ceil(filteredData.length / itemsPerPage)}
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredData.length / itemsPerPage), p + 1))}
                style={{
                  width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #e2e8f0',
                  background: '#fff', color: currentPage >= Math.ceil(filteredData.length / itemsPerPage) ? '#cbd5e1' : '#334155',
                  cursor: currentPage >= Math.ceil(filteredData.length / itemsPerPage) ? 'not-allowed' : 'pointer'
                }}
              >
                &gt;
              </button>
            </div>
          </div>
        </div>

        {selectedRow && (
          <div
            className="sc-table-card"
            style={{
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              position: 'sticky',
              top: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="comp-avatar" style={{ backgroundColor: selectedRow.color, color: selectedRow.textColor, width: '38px', height: '38px', fontSize: '13px' }}>
                  {selectedRow.acronym}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedRow.name}</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{selectedRow.sector}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Status</span>
              <span className={`sc-badge ${selectedRow.status === 'Active' ? 'active' : 'under-setup'}`}>
                <span className="dot"></span> {selectedRow.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Authorized Capital</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>₹ {(Number(selectedRow.authorized) || 0).toFixed(1)} Cr</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Issued Capital</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>₹ {(Number(selectedRow.issued) || 0).toFixed(1)} Cr</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Paid-up Capital</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#10b981' }}>₹ {(Number(selectedRow.paid) || 0).toFixed(1)} Cr</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Face Value</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>₹ {selectedRow.faceValue || 10}</div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>No. of Shares</span>
                <span style={{ color: '#0f172a', fontWeight: 700 }}>{selectedRow.shares || '0'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Paid-up Ratio</span>
                <span style={{ color: '#2563eb', fontWeight: 700 }}>
                  {Number(selectedRow.issued) > 0
                    ? `${((Number(selectedRow.paid) / Number(selectedRow.issued)) * 100).toFixed(1)}%`
                    : '0.0%'}
                </span>
              </div>
              <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Number(selectedRow.issued) > 0 ? Math.min(100, (Number(selectedRow.paid) / Number(selectedRow.issued)) * 100) : 0}%`,
                    background: '#2563eb',
                    borderRadius: '999px',
                  }}
                />
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Bottom Area */}
        <div className="sc-bottom-grid">

          {/* Activities List */}
          <div className="sc-list-card">
            <div className="sc-list-header">
              <div className="sc-card-title">
                <Activity size={18} className="icon-blue" />
                Recent Share Capital Activities
              </div>
              <a href="#" className="sc-view-all">View All</a>
            </div>
            <div className="sc-list-wrapper">
              <table className="activities-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Company</th>
                    <th>Activity</th>
                    <th>Description</th>
                    <th>Performed By</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.length > 0 ? (
                    recentActivities.map((act, i) => (
                      <tr key={i}>
                        <td>{act.date}</td>
                        <td>{act.company}</td>
                        <td>
                          <span className={`act-badge ${act.typeColor}`}>
                            {act.type}
                          </span>
                        </td>
                        <td>{act.desc}</td>
                        <td>{act.by}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent share capital activities found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Key Insights */}
          <div className="sc-insights-card">
            <div className="sc-card-title" style={{ padding: '20px 20px 0' }}>
              <Target size={18} className="icon-blue" />
              Key Insights
            </div>
            <div className="sc-insights-content">
              {capitalList.length > 0 ? (
                <>
                  <div className="insight-row">
                    <div className="insight-icon blue"><Database size={16} /></div>
                    <div className="insight-val">{issuedPct}%</div>
                    <div className="insight-label">Overall issued capital utilization</div>
                  </div>
                  <div className="insight-row">
                    <div className="insight-icon green"><TrendingUp size={16} /></div>
                    <div className="insight-val">{paidPct}%</div>
                    <div className="insight-label">Overall paid-up capital ratio</div>
                  </div>
                  <div className="insight-row">
                    <div className="insight-icon orange"><Building2 size={16} /></div>
                    <div className="insight-val">{capitalList.length}</div>
                    <div className="insight-label">Active subsidiaries</div>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No insights available
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GroupShareCapital;
