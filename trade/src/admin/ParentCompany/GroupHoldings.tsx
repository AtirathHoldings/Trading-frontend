import React, { useState, useEffect } from 'react';
import {
  Building2, PieChart, Users, User, Calendar, X,
  Search, Download, Eye, BarChart3, Clock, TrendingUp
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupHoldings.css';

const recentActivities: any[] = [];

const GroupHoldings = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [sectorFilter, setSectorFilter] = useState('All Sectors');

  const [holdingsList, setHoldingsList] = useState<any[]>([]);
  const [hoveredSector, setHoveredSector] = useState<{ name: string; value: number; pct: string; color: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sectorFilter]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getHoldings(undefined, sectorFilter).then((data: any) => {
      const items = data?.holdingsDetails || data?.companies || [];
      if (isMounted && Array.isArray(items) && items.length > 0) {
        const mapped = items.map((h: any, idx: number) => ({
          id: h.id || h.number || idx + 1,
          acronym: h.initials || h.acronym || (h.companyName || h.name || '').substring(0, 2).toUpperCase(),
          name: h.companyName || h.name || '',
          sector: h.sector || '',
          shares: h.totalShares || h.shares || '0',
          percentage: typeof h.shareholdingPercent === 'number' ? `${h.shareholdingPercent}%` : (h.shareholdingPercent || h.percentage || '0%'),
          value: h.totalValue || h.value || '₹ 0 Cr',
          lastVal: h.lastValuation || h.lastVal || '₹ 0 Cr',
          change: h.change24h || h.change || '+0%',
          changeType: (h.changeTrend || 'positive') === 'positive' ? 'positive' : 'negative',
          avatarColor: h.avatarColor || '#eff6ff',
          textColor: h.textColor || '#3b82f6'
        }));
        setHoldingsList(mapped);
      }
    }).catch(() => {
      if (isMounted) setHoldingsList([]);
    });
    return () => { isMounted = false; };
  }, [sectorFilter]);

  const totalCompanies = holdingsList.length;
  const totalHoldingsVal = holdingsList.reduce((acc, h) => acc + (parseFloat(String(h.holdingValue || h.value || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalSharesCount = holdingsList.reduce((acc, h) => acc + (parseFloat(String(h.shares || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalHolders = holdingsList.reduce((acc, h) => acc + (parseInt(String(h.shareholders || '').replace(/[^0-9]/g, ''), 10) || 0), 0);

  const filteredData = (holdingsList || []).filter(item => {
    const searchStr = (searchTerm || '').toLowerCase();
    const matchesSearch = (item.name || '').toLowerCase().includes(searchStr) || (item.sector || '').toLowerCase().includes(searchStr);
    const matchesSector = sectorFilter === 'All Sectors' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="gh-container" style={{ padding: 0 }}>
      <Header />
      <div className="gh-content-wrap">

        {/* Page Header */}
        <div className="gh-page-header">
          <div className="gh-header-left">
            <h1>Group Holdings</h1>
            <p>View and analyze shareholding structure and holdings across all group companies.</p>
          </div>
          <div className="gh-header-right"></div>
        </div>

        {/* KPI Cards */}
        <div className="gh-kpi-grid">
          <div className="gh-kpi-card blue-card">
            <div className="gh-kpi-icon blue"><Building2 size={24} /></div>
            <div className="gh-kpi-content">
              <h3>Total Group Holdings Value</h3>
              <div className="gh-kpi-val">
                {totalCompanies > 0 ? (totalHoldingsVal >= 10000000 ? `₹ ${(totalHoldingsVal / 10000000).toFixed(1)} Cr` : `₹ ${totalHoldingsVal.toFixed(1)} Cr`) : '₹ 0.0 Cr'}
              </div>
              <div className="gh-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gh-kpi-card green-card">
            <div className="gh-kpi-icon green"><PieChart size={24} /></div>
            <div className="gh-kpi-content">
              <h3>Total Shares Held</h3>
              <div className="gh-kpi-val">
                {totalCompanies > 0 ? (totalSharesCount >= 10000000 ? `${(totalSharesCount / 10000000).toFixed(1)} Crore` : `${totalSharesCount.toLocaleString('en-IN')}`) : '0'}
              </div>
              <div className="gh-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gh-kpi-card purple-card">
            <div className="gh-kpi-icon purple"><Users size={24} /></div>
            <div className="gh-kpi-content">
              <h3>Companies in Group</h3>
              <div className="gh-kpi-val">{totalCompanies}</div>
              <div className="gh-kpi-sub">Across {new Set(holdingsList.map(h => h.sector)).size} sectors</div>
            </div>
          </div>

          <div className="gh-kpi-card light-blue-card">
            <div className="gh-kpi-icon light-blue"><User size={24} /></div>
            <div className="gh-kpi-content">
              <h3>Total Shareholders</h3>
              <div className="gh-kpi-val">{totalHolders}</div>
              <div className="gh-kpi-trend positive">↑ 0% <span className="subtext">vs last year</span></div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="gh-charts-row">

          {/* Bar Chart */}
          <div className="gh-chart-card" style={{ minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="gh-card-title">
              <Building2 size={18} className="icon-blue" />
              Holdings by Company
            </div>
            {totalCompanies === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No holdings company data available
              </div>
            ) : (() => {
              const values = holdingsList.map((item: any) => parseFloat(String(item.value || 0).replace(/[^0-9.]/g, '')) || 0);
              const maxVal = Math.max(400, ...values);
              const step = Math.ceil(maxVal / 4);
              const topTick = step * 4;
              const yTicks = [topTick, step * 3, step * 2, step, 0];

              return (
                <div className="gh-bar-content" style={{ flex: 'none', height: '250px', minHeight: '250px', marginBottom: 0, alignItems: 'stretch', overflow: 'hidden' }}>
                  <div className="y-label" style={{ paddingBottom: '48px' }}>Value (₹ Cr)</div>
                  <div className="y-axis" style={{ paddingBottom: '48px' }}>
                    {yTicks.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div
                    className="gh-bar-bars"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      paddingBottom: '48px',
                      gap: '12px',
                      justifyContent: 'flex-start',
                    }}
                  >
                    {holdingsList.map((h: any, idx: number) => {
                      const barPalette = ['#3b82f6', '#22c55e', '#f87171', '#c084fc', '#facc15', '#38bdf8', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6'];
                      const barColor = barPalette[idx % barPalette.length];
                      const val = parseFloat(String(h.value || 0).replace(/[^0-9.]/g, '')) || 0;
                      const heightPct = Math.min(100, Math.max(8, Math.round((val / topTick) * 100)));
                      return (
                        <div
                          className="bar-col"
                          key={h.id || idx}
                          style={{ minWidth: '84px', flex: '0 0 84px', position: 'relative' }}
                        >
                          <div className="bar-val">{val > 0 ? val.toFixed(1) : '-'}</div>
                          <div className="bar-fill" style={{ height: `${heightPct}%`, background: barColor }}></div>
                          <div
                            className="bar-label"
                            title={h.name}
                            style={{
                              position: 'absolute',
                              bottom: '-42px',
                              width: '84px',
                              whiteSpace: 'normal',
                              wordBreak: 'break-word',
                              textAlign: 'center',
                              fontSize: '11px',
                              lineHeight: '1.2',
                            }}
                          >
                            {h.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Solid Pie Chart */}
          <div className="gh-chart-card">
            <div className="gh-card-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PieChart size={18} className="icon-blue" />
                Sector-wise Holdings Value
              </div>
            </div>
            {totalCompanies === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No sector holdings data available
              </div>
            ) : (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
              ];
              const sectorTotals = holdingsList.reduce((acc: Record<string, number>, curr: any) => {
                const sec = curr.sector || 'Other';
                const val = parseFloat(String(curr.value || 0).replace(/[^0-9.]/g, '')) || 0;
                acc[sec] = (acc[sec] || 0) + val;
                return acc;
              }, {});

              const sorted = Object.entries(sectorTotals)
                .map(([name, value]) => ({ name, value: Number(value) || 0 }))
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

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '20px', padding: '16px 8px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredSector && (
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
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredSector.color, flexShrink: 0 }} />
                        <span>{hoveredSector.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>₹ {hoveredSector.value.toFixed(1)} Cr ({hoveredSector.pct}%)</span>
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
                        const isHovered = hoveredSector?.name === slice.name;
                        const isDimmed = hoveredSector !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredSector({ name: slice.name, value: slice.value, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredSector(null)}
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

                  {/* Side Legend: Top 3 Sectors + Others */}
                  <div style={{ flex: 1, minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = hoveredSector?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredSector({ name: item.name, value: item.value, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredSector(null)}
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
                                fontSize: '12.5px',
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
                          <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a', flexShrink: 0 }}>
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
                          <span style={{ fontSize: '12.5px', fontWeight: 500, color: '#64748b' }}>
                            Others ({slices.length - 3})
                          </span>
                        </div>
                        <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569', flexShrink: 0 }}>
                          {othersPct.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Main Table + Inline Side Details */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: selectedRow ? 'minmax(0, 1fr) 360px' : '1fr',
            gap: '20px',
            alignItems: 'start',
          }}
        >
        <div className="gh-table-card">
          <div className="gh-table-header">
            <div className="gh-card-title">
              <Building2 size={18} className="icon-blue" />
              Group Holdings Details
            </div>
            <div className="gh-filters">
              <div className="gh-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="gh-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
              >
                <option value="All Sectors">All Sectors</option>
                <option value="Trading">Trading</option>
                <option value="Renewable Energy">Renewable Energy</option>
                <option value="Technology">Technology</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Retail">Retail</option>
                <option value="Energy Storage">Energy Storage</option>
              </select>
              <button className="gh-btn-export">
                <Download size={16} /> Export
              </button>
            </div>
          </div>

          <div className="gh-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Sector</th>
                  <th>Total Shares</th>
                  <th>Shareholding % (Group)</th>
                  <th>Total Value (₹)</th>
                  <th>Last Valuation (₹)</th>
                  <th>Change (24h)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No holdings found</td></tr>
                ) : filteredData.slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize, Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize).map((row, idx) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedRow(row)}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedRow?.id === row.id ? '#f8fafc' : undefined,
                    }}
                  >
                    <td>
                      <div className="gh-name-cell">
                        <div className="gh-avatar" style={{ backgroundColor: row.avatarColor, color: row.textColor }}>
                          {row.acronym}
                        </div>
                        <span className="gh-name-text">{row.name}</span>
                      </div>
                    </td>
                    <td>{row.sector}</td>
                    <td>{row.shares}</td>
                    <td>{row.percentage}</td>
                    <td>{row.value}</td>
                    <td>{row.lastVal}</td>
                    <td>
                      <span className={`gh-change-badge ${row.changeType}`}>
                        {row.change}
                      </span>
                    </td>
                    <td>
                      <div className="gh-actions">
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
          {(() => {
            const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
            const safePage = Math.min(currentPage, totalPages);
            const startIdx = (safePage - 1) * pageSize;
            const endIdx = Math.min(startIdx + pageSize, filteredData.length);
            return (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '14px 20px', borderTop: '1px solid #f1f5f9', fontSize: '13px', color: '#64748b' }}>
                <span>
                  Showing {filteredData.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredData.length} companies
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      background: safePage <= 1 ? '#f8fafc' : '#ffffff',
                      color: safePage <= 1 ? '#94a3b8' : '#334155',
                      cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '6px',
                        border: safePage === page ? '1px solid #2563eb' : '1px solid #e2e8f0',
                        background: safePage === page ? '#2563eb' : '#ffffff',
                        color: safePage === page ? '#ffffff' : '#334155',
                        fontWeight: safePage === page ? 600 : 400,
                        cursor: 'pointer',
                      }}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      background: safePage >= totalPages ? '#f8fafc' : '#ffffff',
                      color: safePage >= totalPages ? '#94a3b8' : '#334155',
                      cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                    }}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {selectedRow && (
          <div
            className="gh-table-card"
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
                <div className="gh-avatar" style={{ backgroundColor: selectedRow.avatarColor, color: selectedRow.textColor, width: '38px', height: '38px', fontSize: '13px' }}>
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
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>24h Change</span>
              <span className={`gh-change-badge ${selectedRow.changeType}`}>{selectedRow.change}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Total Shares</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedRow.shares}</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Shareholding %</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#2563eb' }}>{selectedRow.percentage}</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Total Value</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedRow.value}</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Last Valuation</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#10b981' }}>{selectedRow.lastVal}</div>
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Bottom Grid */}
        <div className="gh-bottom-grid">

          {/* Recent Activity Table */}
          <div className="gh-list-card">
            <div className="gh-card-title" style={{ padding: '20px 20px 0 20px', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} className="icon-blue" />
                Recent Holdings Activity
              </div>
              <a href="#" className="gh-view-all">View All</a>
            </div>
            <div className="gh-list-wrapper">
              <table className="activities-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Company</th>
                    <th>Activity</th>
                    <th>Details</th>
                    <th>Performed By</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.length > 0 ? (
                    recentActivities.map((act, i) => (
                      <tr key={i}>
                        <td style={{ whiteSpace: 'nowrap' }}>{act.date}</td>
                        <td>{act.company}</td>
                        <td><span className={`act-badge ${act.actClass}`}>{act.activity}</span></td>
                        <td>{act.details}</td>
                        <td>{act.performedBy}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent holdings activity found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Key Insights */}
          <div className="gh-insights-card">
            <div className="gh-card-title" style={{ padding: '20px 20px 0 20px', marginBottom: '20px' }}>
              <BarChart3 size={18} className="icon-blue" />
              Key Insights
            </div>
            <div className="gh-insights-list">
              {totalCompanies > 0 ? (
                <>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ background: '#dbeafe', color: '#1e40af' }}><PieChart size={16} /></div>
                    <div className="insight-text">
                      <h4>Sector Diversification</h4>
                      <p>Holdings across {new Set(holdingsList.map(h => h.sector)).size} different sectors</p>
                    </div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ background: '#dcfce7', color: '#166534' }}><Building2 size={16} /></div>
                    <div className="insight-text">
                      <h4>Group Companies</h4>
                      <p>{totalCompanies} subsidiaries actively monitored</p>
                    </div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}><TrendingUp size={16} /></div>
                    <div className="insight-text">
                      <h4>Portfolio Valuation</h4>
                      <p>₹ {totalHoldingsVal >= 10000000 ? (totalHoldingsVal / 10000000).toFixed(1) : totalHoldingsVal.toFixed(1)} Cr total holdings value</p>
                    </div>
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

export default GroupHoldings;
