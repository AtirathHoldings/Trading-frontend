import React, { useState, useEffect } from 'react';
import {
  Users, User, Building2, Globe, Search, Download,
  Eye, MoreVertical, Calendar, BarChart3, Briefcase, Plus,
  CheckCircle, BriefcaseBusiness
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupShareholders.css';

const GroupShareholders = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [shareholdersList, setShareholdersList] = useState<any[]>([]);
  const [hoveredCategory, setHoveredCategory] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getShareholders(undefined, categoryFilter, searchTerm).then((data: any) => {
      if (isMounted) {
        if (data?.shareholders && Array.isArray(data.shareholders) && data.shareholders.length > 0) {
          const mapped = data.shareholders.map((s: any, idx: number) => ({
            id: s.id || s.number || idx + 1,
            name: s.shareholderName || s.name || '',
            type: s.type || 'Individual',
            category: s.category || 'Retail',
            catColor: s.catColor || (s.category === 'Promoter' ? 'orange' : s.category === 'Foreign' ? 'red' : 'blue'),
            country: s.country || 'India',
            flag: s.countryFlag || s.flag || '🇮🇳',
            shares: s.noOfShares || s.shares || '0',
            percentage: typeof s.shareholdingPercent === 'number' ? `${s.shareholdingPercent}%` : (s.shareholdingPercent || s.percentage || '0%'),
            value: s.totalValue || s.value || '₹ 0',
            kyc: s.kycStatus || s.kyc || 'Verified',
            status: s.status || 'Active',
            acronym: s.initials || s.acronym || (s.shareholderName || s.name || 'SH').substring(0, 2).toUpperCase(),
            avatarColor: s.avatarColor || '#eff6ff',
            textColor: s.textColor || '#3b82f6'
          }));
          setShareholdersList(mapped);
        } else {
          setShareholdersList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setShareholdersList([]);
    });
    return () => { isMounted = false; };
  }, [categoryFilter, searchTerm]);

  const totalShareholders = shareholdersList.length;
  const indCount = shareholdersList.filter(s => s.type === 'Individual' || s.category === 'Individual').length;
  const instCount = shareholdersList.filter(s => s.type === 'Corporate' || s.category === 'Institutional').length;
  const promCount = shareholdersList.filter(s => s.category === 'Promoter').length;
  const forCount = shareholdersList.filter(s => s.category === 'Foreign' || (s.country && s.country !== 'India')).length;

  const indPct = totalShareholders > 0 ? ((indCount / totalShareholders) * 100) : 0;
  const instPct = totalShareholders > 0 ? ((instCount / totalShareholders) * 100) : 0;
  const promPct = totalShareholders > 0 ? ((promCount / totalShareholders) * 100) : 0;
  const forPct = totalShareholders > 0 ? ((forCount / totalShareholders) * 100) : 0;
  const donutBg = totalShareholders > 0
    ? `conic-gradient(#3b82f6 0% ${indPct}%, #a855f7 ${indPct}% ${indPct + instPct}%, #22c55e ${indPct + instPct}% ${indPct + instPct + promPct}%, #facc15 ${indPct + instPct + promPct}% 100%)`
    : '#e2e8f0';

  const topShareholders = [...shareholdersList]
    .sort((a, b) => {
      const pB = parseFloat(String(b.percentage || '').replace(/[^0-9.]/g, '')) || 0;
      const pA = parseFloat(String(a.percentage || '').replace(/[^0-9.]/g, '')) || 0;
      return pB - pA;
    })
    .slice(0, 5);

  const filteredData = (shareholdersList || []).filter(item => {
    const searchStr = (searchTerm || '').toLowerCase();
    const matchesSearch =
      (item.name || '').toLowerCase().includes(searchStr) ||
      (item.category || '').toLowerCase().includes(searchStr) ||
      (item.type || '').toLowerCase().includes(searchStr) ||
      (item.country || '').toLowerCase().includes(searchStr);

    const matchesCategory = categoryFilter === 'All Categories' || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleExport = () => {
    // Basic CSV export logic
    const headers = ['Shareholder Name', 'Type', 'Category', 'Country', 'No. of Shares', 'Shareholding %', 'Total Value (₹)', 'KYC Status', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row =>
        `"${row.name}","${row.type}","${row.category}","${row.country}","${row.shares}","${row.percentage}","${row.value}","${row.kyc}","${row.status}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'shareholders_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="shareholders-container" style={{ padding: 0 }}>
      <Header />
      <div className="sh-content-wrap">

        {/* Page Header */}
        <div className="sh-page-header">
          <div className="sh-header-left">
            <h1>Group Shareholders</h1>
            <p>View and manage all shareholders across the group companies.</p>
          </div>
          <div className="sh-header-right">
            <button className="sh-add-btn">
              <User size={16} /> Add Shareholder
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="sh-kpi-grid">
          <div className="sh-kpi-card purple-card">
            <div className="sh-kpi-icon purple"><Users size={24} /></div>
            <div className="sh-kpi-content">
              <h3>Total Shareholders</h3>
              <div className="sh-kpi-val">{totalShareholders}</div>
              <div className="sh-kpi-trend positive">{totalShareholders > 0 ? '↑ +12%' : '-'} <span className="subtext">{totalShareholders > 0 ? 'vs last year' : 'no shareholders'}</span></div>
            </div>
          </div>

          <div className="sh-kpi-card blue-card">
            <div className="sh-kpi-icon blue"><User size={24} /></div>
            <div className="sh-kpi-content">
              <h3>Individual Shareholders</h3>
              <div className="sh-kpi-val">{indCount}</div>
              <div className="sh-kpi-sub">{totalShareholders > 0 ? ((indCount / totalShareholders) * 100).toFixed(1) : '0'}% of total</div>
            </div>
          </div>

          <div className="sh-kpi-card purple-card">
            <div className="sh-kpi-icon purple"><Building2 size={24} /></div>
            <div className="sh-kpi-content">
              <h3>Institutional Shareholders</h3>
              <div className="sh-kpi-val">{instCount}</div>
              <div className="sh-kpi-sub">{totalShareholders > 0 ? ((instCount / totalShareholders) * 100).toFixed(1) : '0'}% of total</div>
            </div>
          </div>

          <div className="sh-kpi-card green-card">
            <div className="sh-kpi-icon green"><BriefcaseBusiness size={24} /></div>
            <div className="sh-kpi-content">
              <h3>Promoter Shareholders</h3>
              <div className="sh-kpi-val">{promCount}</div>
              <div className="sh-kpi-sub">{totalShareholders > 0 ? ((promCount / totalShareholders) * 100).toFixed(1) : '0'}% of total</div>
            </div>
          </div>

          <div className="sh-kpi-card red-card">
            <div className="sh-kpi-icon red"><Globe size={24} /></div>
            <div className="sh-kpi-content">
              <h3>Foreign Shareholders</h3>
              <div className="sh-kpi-val">{forCount}</div>
              <div className="sh-kpi-sub">{totalShareholders > 0 ? ((forCount / totalShareholders) * 100).toFixed(1) : '0'}% of total</div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="sh-charts-row">

          {/* Donut Chart */}
          <div className="sh-chart-card">
            <div className="sh-card-title">
              <Users size={18} className="icon-blue" />
              Shareholder Category Distribution
            </div>
            <div
              className="sh-donut-content"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '24px',
                padding: '16px 8px',
              }}
            >
              {totalShareholders === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b', fontSize: '13px' }}>
                  No shareholder distribution data available
                </div>
              ) : (() => {
                const categories = [
                  { name: 'Individual', count: indCount, pctNum: indPct, color: '#3b82f6' },
                  { name: 'Institutional', count: instCount, pctNum: instPct, color: '#a855f7' },
                  { name: 'Promoter', count: promCount, pctNum: promPct, color: '#22c55e' },
                  { name: 'Foreign', count: forCount, pctNum: forPct, color: '#facc15' },
                ];
                const nonZero = categories.filter(c => c.count > 0);
                const cx = 90;
                const cy = 90;
                const radius = 82;
                let currentAngle = -Math.PI / 2;

                const slices = nonZero.map((cat) => {
                  const sliceAngle = (cat.count / totalShareholders) * 2 * Math.PI;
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
                    ...cat,
                    pct: cat.pctNum.toFixed(1),
                    pathData,
                    sliceAngle,
                    labelX: cx + labelRadius * Math.cos(midAngle),
                    labelY: cy + labelRadius * Math.sin(midAngle),
                    popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 5 * Math.cos(midAngle),
                    popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 5 * Math.sin(midAngle),
                  };
                });

                return (
                  <>
                    <div style={{ position: 'relative', width: '185px', height: '185px', flexShrink: 0 }}>
                      {hoveredCategory && (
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
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredCategory.color, flexShrink: 0 }} />
                          <span>{hoveredCategory.name}</span>
                          <span style={{ color: '#93c5fd', fontWeight: 600 }}>{hoveredCategory.count} ({hoveredCategory.pct}%)</span>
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
                      <svg width="185" height="185" viewBox="0 0 180 180" style={{ overflow: 'visible' }}>
                        {slices.map((slice) => {
                          const isHovered = hoveredCategory?.name === slice.name;
                          const isDimmed = hoveredCategory !== null && !isHovered;
                          return (
                            <g
                              key={slice.name}
                              style={{
                                cursor: 'pointer',
                                transition: 'transform 0.18s ease, opacity 0.18s ease',
                                transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                              }}
                              opacity={isDimmed ? 0.55 : 1}
                              onMouseEnter={() => setHoveredCategory({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                              onMouseLeave={() => setHoveredCategory(null)}
                            >
                              <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                              {slice.sliceAngle > 0.35 && (
                                <text
                                  x={slice.labelX}
                                  y={slice.labelY}
                                  fill="#ffffff"
                                  fontSize="10"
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
                    <div className="sh-donut-legend" style={{ flex: '1 1 200px', minWidth: 0 }}>
                      {categories.map((cat) => {
                        const isHovered = hoveredCategory?.name === cat.name;
                        return (
                          <div
                            key={cat.name}
                            className="sh-legend-item"
                            style={{
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                            }}
                            onMouseEnter={() => setHoveredCategory({ name: cat.name, count: cat.count, pct: cat.pctNum.toFixed(1), color: cat.color })}
                            onMouseLeave={() => setHoveredCategory(null)}
                          >
                            <span className="dot" style={{ background: cat.color }}></span> {cat.name} <span className="val">{cat.count} ({cat.pctNum.toFixed(1)}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Horizontal Bar Chart */}
          <div className="sh-chart-card">
            <div className="sh-card-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} className="icon-blue" />
                Top Shareholders by Shareholding
              </div>
              <select className="sh-select-small"><option>Top 5</option></select>
            </div>
            <div className="sh-hbar-content">
              {topShareholders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b', fontSize: '13px' }}>
                  No top shareholders data available
                </div>
              ) : (
                topShareholders.map((sh, idx) => {
                  const pctVal = parseFloat(String(sh.percentage || '').replace(/[^0-9.]/g, '')) || 0;
                  const barColors = ['#3b82f6', '#2dd4bf', '#c084fc', '#fcd34d', '#f87171'];
                  return (
                    <div className="hbar-row" key={sh.id || idx}>
                      <div className="hbar-label">{sh.name} ({sh.category || sh.type || 'Individual'})</div>
                      <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.min(100, Math.max(5, pctVal * 3 || (40 - idx * 7)))}%`, background: barColors[idx % barColors.length] }}></div></div>
                      <div className="hbar-val">{sh.percentage || `${pctVal}%`}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Table Area */}
        <div className="sh-table-card">
          <div className="sh-table-header">
            <div className="sh-card-title">
              <Briefcase size={18} className="icon-blue" />
              Shareholder List
            </div>
            <div className="sh-filters">
              <div className="sh-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search shareholders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="sh-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All Categories">All Categories</option>
                <option value="Promoter">Promoter</option>
                <option value="Individual">Individual</option>
                <option value="Institutional">Institutional</option>
                <option value="Foreign">Foreign</option>
              </select>
              <select className="sh-select"><option>All Companies</option></select>
              <button className="sh-btn-export" onClick={handleExport}>
                <Download size={16} /> Export
              </button>
            </div>
          </div>

          <div className="sh-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Shareholder Name</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Country</th>
                  <th>No. of Shares</th>
                  <th>Shareholding %</th>
                  <th>Total Value (₹)</th>
                  <th>KYC Status</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      No shareholders found
                    </td>
                  </tr>
                ) : filteredData.slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize, Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize).map((row, idx) => (
                  <tr key={row.id}>
                    <td>
                      <div className="sh-name-cell">
                        <div className="sh-avatar" style={{ backgroundColor: row.avatarColor, color: row.textColor }}>
                          {row.acronym}
                        </div>
                        <span className="sh-name-text">{row.name}</span>
                      </div>
                    </td>
                    <td>{row.type}</td>
                    <td>
                      <span className={`sh-cat-badge ${row.catColor}`}>
                        {row.category}
                      </span>
                    </td>
                    <td>
                      <div className="sh-country-cell">
                        {row.flag && <span className="sh-flag">{row.flag}</span>}
                        {row.country}
                      </div>
                    </td>
                    <td>{row.shares}</td>
                    <td>{row.percentage}</td>
                    <td>{row.value}</td>
                    <td>
                      {row.kyc !== '-' ? (
                        <span className="sh-status-badge green-badge">
                          <CheckCircle size={12} /> {row.kyc}
                        </span>
                      ) : '-'}
                    </td>
                    <td>
                      <span className={`sh-status-badge ${row.status === 'Active' ? 'green-badge' : ''}`}>
                        <span className="dot"></span> {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="sh-actions">
                        <button><Eye size={16} /></button>
                        <button><MoreVertical size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(() => {
            const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
            const safePage = Math.min(currentPage, totalPages);
            const startIdx = (safePage - 1) * pageSize;
            const endIdx = Math.min(startIdx + pageSize, filteredData.length);
            return (
              <div className="sh-pagination-info">
                <span>
                  Showing {filteredData.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredData.length} shareholders
                </span>
                <div className="sh-pagination-controls">
                  <button
                    type="button"
                    className={`page-btn ${safePage <= 1 ? 'disabled' : ''}`}
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={`page-btn ${safePage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`page-btn ${safePage >= totalPages ? 'disabled' : ''}`}
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

      </div>
    </div>
  );
};

export default GroupShareholders;
