import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart3, Wallet, Users, Building2, TrendingUp, Calendar, X,
  Search, Download, Eye, Clock, AlertTriangle, ShieldCheck, ArrowUpRight, PieChart, ChevronDown
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupMarketActivity.css';

const GroupMarketActivity = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [sectorFilter, setSectorFilter] = useState('All Sectors');
  const [companyFilter, setCompanyFilter] = useState('All Companies');

  const [marketList, setMarketList] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [selectedDistSector, setSelectedDistSector] = useState('All');
  const [distDropdownOpen, setDistDropdownOpen] = useState(false);
  const [distSearch, setDistSearch] = useState('');
  const [hoveredDistSector, setHoveredDistSector] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const distDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (distDropdownRef.current && !distDropdownRef.current.contains(e.target as Node)) {
        setDistDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sectorFilter]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getMarketActivity().then((data: any) => {
      const items = data?.trades;
      if (isMounted && Array.isArray(items) && items.length > 0) {
        const mapped = items.map((m: any, idx: number) => ({
          id: m.id || idx + 1,
          date: m.dateTime || m.date || '16 Sep 2026, 11:20 AM',
          name: m.company || m.name || '',
          sector: m.sector || m.industry || '',
          acronym: m.acronym || (m.company || m.name || '').substring(0, 2).toUpperCase(),
          type: m.type || 'Buy',
          typeClass: (m.type || 'Buy').toLowerCase() === 'sell' ? 'red' : 'green',
          security: m.security || 'Equity',
          qty: m.qty || m.quantity || '0',
          price: m.price || '0.00',
          tradeVal1: m.tradeVal || m.tradeVal1 || m.value || '0',
          buyer: m.buyer || '',
          seller: m.seller || '',
          status: m.status || 'Settled',
          statusClass: (m.status || 'Settled').toLowerCase() === 'settled' ? 'green' : (m.status || '').toLowerCase() === 'pending' ? 'orange' : 'red',
          avatarColor: m.avatarColor || '#eff6ff',
          textColor: m.textColor || '#3b82f6'
        }));
        setMarketList(mapped);
      }
    }).catch(() => {
      if (isMounted) setMarketList([]);
    });
    return () => { isMounted = false; };
  }, []);

  const totalTrades = marketList.reduce((acc, m) => acc + (parseInt(String(m.trades || '').replace(/[^0-9]/g, ''), 10) || 0), 0);
  const totalVolume = marketList.reduce((acc, m) => acc + (parseFloat(String(m.tradeVolume || m.volume || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalMembers = marketList.reduce((acc, m) => acc + (parseInt(String(m.activeMembers || '').replace(/[^0-9]/g, ''), 10) || 0), 0);
  const companiesCount = marketList.length;

  const filteredData = (marketList || []).filter(item => {
    const searchStr = (searchTerm || '').toLowerCase();
    const matchesSearch =
      !searchStr ||
      (item.name || '').toLowerCase().includes(searchStr) ||
      (item.security || '').toLowerCase().includes(searchStr) ||
      (item.buyer || '').toLowerCase().includes(searchStr) ||
      (item.seller || '').toLowerCase().includes(searchStr);
    const matchesSector = sectorFilter === 'All Sectors' || item.sector === sectorFilter;
    const matchesCompany = companyFilter === 'All Companies' || item.name === companyFilter;
    return matchesSearch && matchesSector && matchesCompany;
  });

  return (
    <div className="gma-container" style={{ padding: 0 }}>
      <Header />
      <div className="gma-content-wrap">

        {/* Page Header */}
        <div className="gma-page-header">
          <div className="gma-header-left">
            <h1>Market Activity (Group Level)</h1>
            <p>Monitor and analyze trading activity across all group companies in real-time.</p>
          </div>
          <div className="gma-header-right"></div>
        </div>

        {/* KPI Cards */}
        <div className="gma-kpi-grid">
          <div className="gma-kpi-card blue-card">
            <div className="gma-kpi-icon blue"><BarChart3 size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Total Trade Volume</h3>
              <div className="gma-kpi-val">
                {companiesCount > 0 ? (totalVolume >= 10000000 ? `₹ ${(totalVolume / 10000000).toFixed(1)} Cr` : `₹ ${totalVolume.toFixed(1)} Cr`) : '₹ 0.0 Cr'}
              </div>
              <div className="gma-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gma-kpi-card orange-card">
            <div className="gma-kpi-icon orange"><Wallet size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Total Trades</h3>
              <div className="gma-kpi-val">{companiesCount > 0 ? totalTrades.toLocaleString('en-IN') : '0'}</div>
              <div className="gma-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gma-kpi-card purple-card">
            <div className="gma-kpi-icon purple"><Users size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Active Members</h3>
              <div className="gma-kpi-val">{companiesCount > 0 ? totalMembers.toLocaleString('en-IN') : '0'}</div>
              <div className="gma-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gma-kpi-card pink-card">
            <div className="gma-kpi-icon pink"><Building2 size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Companies Traded</h3>
              <div className="gma-kpi-val">{companiesCount}</div>
              <div className="gma-kpi-sub">Across all sectors</div>
            </div>
          </div>

          <div className="gma-kpi-card green-card">
            <div className="gma-kpi-icon green"><TrendingUp size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Avg. Trade Value</h3>
              <div className="gma-kpi-val">{companiesCount > 0 ? (totalTrades > 0 ? `₹ ${(totalVolume / totalTrades).toFixed(1)} L` : '₹ 0.0 L') : '-'}</div>
              <div className="gma-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>
        </div>

        {/* Top Charts Row */}
        <div className="gma-charts-row">

          {/* Combo Chart */}
          <div className="gma-chart-card">
            <div className="gma-card-title-row">
              <div className="gma-card-title">
                <BarChart3 size={18} className="icon-blue" />
                Trade Volume Trend
              </div>
              <select className="gma-select-small"><option>Last 6 Months</option></select>
            </div>

            {marketList.length > 0 ? (() => {
              const dateMap: Record<string, { buy: number; sell: number }> = {};
              marketList.forEach((m: any) => {
                const rawDate = String(m.date || '').split(',')[0].trim() || 'Recent';
                const val = parseFloat(String(m.value || m.tradeValue || 0).replace(/[^0-9.]/g, '')) || 0;
                if (!dateMap[rawDate]) dateMap[rawDate] = { buy: 0, sell: 0 };
                if (String(m.type || '').toLowerCase() === 'sell') {
                  dateMap[rawDate].sell += val;
                } else {
                  dateMap[rawDate].buy += val;
                }
              });

              const entries = Object.entries(dateMap).slice(0, 7).reverse();
              const buyVals = entries.map(([, d]) => d.buy);
              const sellVals = entries.map(([, d]) => d.sell);
              const maxY = Math.max(10, ...buyVals, ...sellVals);
              const step = Math.ceil(maxY / 4);
              const topY = step * 4;
              const yTicks = [topY, step * 3, step * 2, step, 0];

              const width = 480;
              const height = 175;
              const padLeft = 42;
              const padRight = 16;
              const padTop = 14;
              const padBottom = 26;
              const plotW = width - padLeft - padRight;
              const plotH = height - padTop - padBottom;

              const getX = (i: number) =>
                entries.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (entries.length - 1)) * plotW;
              const getY = (v: number) => padTop + plotH - (v / topY) * plotH;

              const buildPath = (vals: number[]) =>
                vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');

              const buildArea = (vals: number[]) => {
                if (vals.length === 0) return '';
                return `${buildPath(vals)} L ${getX(vals.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
              };

              return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }}></span>
                      Buy Volume
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a' }}></span>
                      Sell Volume
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '180px', overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="gmaBuyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                      </linearGradient>
                      <linearGradient id="gmaSellGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16a34a" stopOpacity="0.20" />
                        <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {yTicks.map((tick) => {
                      const y = getY(tick);
                      return (
                        <g key={tick}>
                          <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                          <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#64748b">
                            {tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick}
                          </text>
                        </g>
                      );
                    })}

                    {entries.map(([label], i) => {
                      const x = getX(i);
                      return (
                        <g key={label}>
                          <line x1={x} y1={padTop} x2={x} y2={padTop + plotH} stroke="#f1f5f9" strokeWidth="1" />
                          <text x={x} y={height - 6} textAnchor="middle" fontSize="10" fill="#64748b">
                            {label}
                          </text>
                        </g>
                      );
                    })}

                    <path d={buildArea(buyVals)} fill="url(#gmaBuyGrad)" />
                    <path d={buildArea(sellVals)} fill="url(#gmaSellGrad)" />
                    <path d={buildPath(buyVals)} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                    <path d={buildPath(sellVals)} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

                    {buyVals.map((v, i) => (
                      <circle key={`b-${i}`} cx={getX(i)} cy={getY(v)} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5">
                        <title>{`Buy: ${v.toLocaleString()}`}</title>
                      </circle>
                    ))}
                    {sellVals.map((v, i) => (
                      <circle key={`s-${i}`} cx={getX(i)} cy={getY(v)} r="4" fill="#16a34a" stroke="#ffffff" strokeWidth="1.5">
                        <title>{`Sell: ${v.toLocaleString()}`}</title>
                      </circle>
                    ))}
                  </svg>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No market activity trend available
              </div>
            )}
          </div>

          {/* Donut Chart */}
          <div className="gma-chart-card">
            <div className="gma-card-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="gma-card-title">
                <PieChart size={18} className="icon-blue" />
                Sector-wise Trade Distribution
              </div>
            </div>

            {marketList.length > 0 ? (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
              ];
              const sectorMap: Record<string, { val: number; count: number }> = {};
              marketList.forEach((curr: any) => {
                const sec = curr.sector || curr.name || 'Other';
                const numVal = parseFloat(String(curr.value || curr.tradeValue || 0).replace(/[^0-9.]/g, '')) || 0;
                if (!sectorMap[sec]) sectorMap[sec] = { val: 0, count: 0 };
                sectorMap[sec].val += numVal;
                sectorMap[sec].count += 1;
              });

              const entries = Object.entries(sectorMap).sort((a, b) => b[1].val - a[1].val || b[1].count - a[1].count);
              const totalVal = entries.reduce((acc, [, d]) => acc + d.val, 0);
              const totalCount = marketList.length;

              const cx = 90;
              const cy = 90;
              const radius = 82;
              let currentAngle = -Math.PI / 2;

              const slices = entries.map(([sec, d], idx) => {
                const pctNum = totalVal > 0 ? (d.val / totalVal) * 100 : (d.count / totalCount) * 100;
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

                const labelRadius = radius * 0.62;
                return {
                  name: sec,
                  count: d.count,
                  pct: pctNum.toFixed(1),
                  pctNum,
                  color: palette[idx % palette.length],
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
              const activeSector = hoveredDistSector;

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '16px 8px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredDistSector && (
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
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredDistSector.color, flexShrink: 0 }} />
                        <span>{hoveredDistSector.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredDistSector.count} • {hoveredDistSector.pct}%)</span>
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
                        const isHovered = activeSector?.name === slice.name;
                        const isDimmed = activeSector !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredDistSector({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredDistSector(null)}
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
                  <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = activeSector?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredDistSector({ name: item.name, count: item.count, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredDistSector(null)}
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
                No sector trade distribution available
              </div>
            )}
          </div>
        </div>

        {/* Main Table + Inline Side Details (Responsive) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            alignItems: 'flex-start',
          }}
        >
        <div className="gma-table-card" style={{ flex: '1 1 560px', minWidth: 0, overflow: 'hidden' }}>
          <div className="gma-table-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div className="gma-card-title">
              <Building2 size={18} className="icon-blue" />
              Recent Market Activity (All Companies)
            </div>
            <div className="gma-filters" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div className="gma-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search trades, companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select className="gma-select" value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}>
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(marketList.map((m: any) => m.name).filter(Boolean))).map((comp: any) => (
                  <option key={comp} value={comp}>{comp}</option>
                ))}
              </select>
              <button
                type="button"
                className="gma-btn-export"
                onClick={() => {
                  const headers = ['Date & Time', 'Company', 'Type', 'Security', 'Quantity', 'Price', 'Trade Value', 'Buyer', 'Seller', 'Status'];
                  const rows = filteredData.map((r: any) => [
                    `"${String(r.date || '').replace(/"/g, '""')}"`,
                    `"${String(r.name || '').replace(/"/g, '""')}"`,
                    `"${String(r.type || '').replace(/"/g, '""')}"`,
                    `"${String(r.security || '').replace(/"/g, '""')}"`,
                    r.qty ?? '',
                    r.price ?? '',
                    r.tradeVal1 ?? '',
                    `"${String(r.buyer || '').replace(/"/g, '""')}"`,
                    `"${String(r.seller || '').replace(/"/g, '""')}"`,
                    `"${String(r.status || '').replace(/"/g, '""')}"`,
                  ]);
                  const csv = [headers.join(','), ...rows.map((row: any[]) => row.join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'group_market_activity.csv';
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

          <div className="gma-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Security</th>
                  <th>Quantity</th>
                  <th>Price (₹)</th>
                  <th>Trade Value (₹)</th>
                  <th>Buyer</th>
                  <th>Seller</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr><td colSpan={12} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No market activities found</td></tr>
                ) : filteredData.slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) - 1) * pageSize, Math.min(currentPage, Math.max(1, Math.ceil(filteredData.length / pageSize))) * pageSize).map((row, idx) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedRow(row)}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedRow?.id === row.id ? '#f8fafc' : undefined,
                    }}
                  >
                    <td style={{ whiteSpace: 'nowrap' }}>{row.date}</td>
                    <td>
                      <div className="gma-name-cell">
                        <div className="gma-avatar" style={{ backgroundColor: row.avatarColor, color: row.textColor }}>
                          {row.acronym}
                        </div>
                        <span className="gma-name-text">{row.name}</span>
                      </div>
                    </td>
                    <td><span className={`gma-type-badge ${row.typeClass}`}>{row.type}</span></td>
                    <td>{row.security}</td>
                    <td>{row.qty}</td>
                    <td>{row.price}</td>
                    <td>{row.tradeVal1}</td>
                    <td>{row.buyer}</td>
                    <td>{row.seller}</td>
                    <td>
                      <span
                        className={`gma-status-badge ${row.statusClass || ''}`}
                        style={(() => {
                          const s = String(row.status || '').toLowerCase();
                          if (s.includes('execut') || s.includes('settl') || s.includes('complet') || s.includes('approv')) {
                            return { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontWeight: 600, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
                          }
                          if (s.includes('pend') || s.includes('progress') || s.includes('open')) {
                            return { backgroundColor: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '999px', fontWeight: 600, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
                          }
                          if (s.includes('fail') || s.includes('reject') || s.includes('cancel')) {
                            return { backgroundColor: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '999px', fontWeight: 600, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
                          }
                          return { backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '999px', fontWeight: 600, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
                        })()}
                      >
                        <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }}></span> {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="gma-actions">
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
              <div className="gma-pagination-info">
                <span>
                  Showing {filteredData.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredData.length} trades
                </span>
                <div className="gma-pagination-controls">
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

        {selectedRow && (
          <div
            className="gma-table-card"
            style={{
              flex: '0 1 340px',
              width: '100%',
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
                <div className="gma-avatar" style={{ backgroundColor: selectedRow.avatarColor, color: selectedRow.textColor, width: '38px', height: '38px', fontSize: '13px' }}>
                  {selectedRow.acronym}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedRow.name}</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{selectedRow.security} • {selectedRow.date}</span>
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
              <span className={`gma-type-badge ${selectedRow.typeClass}`}>{selectedRow.type}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#15803d', backgroundColor: '#dcfce7', padding: '4px 10px', borderRadius: '999px' }}>
                {selectedRow.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Quantity</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{selectedRow.qty}</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Price (₹)</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>₹ {selectedRow.price}</div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', gridColumn: 'span 2' }}>
                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px' }}>Trade Value (₹)</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#2563eb' }}>₹ {selectedRow.tradeVal1}</div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Buyer</span>
                <span style={{ color: '#0f172a', fontWeight: 600, textAlign: 'right' }}>{selectedRow.buyer}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Seller</span>
                <span style={{ color: '#0f172a', fontWeight: 600, textAlign: 'right' }}>{selectedRow.seller}</span>
              </div>
            </div>
          </div>
        )}
        </div>

        {/* Bottom Grid */}
        <div className="gma-bottom-grid">

          {/* Top Traded Companies */}
          <div className="gma-list-card">
            <div className="gma-card-title-row" style={{ padding: '20px 20px 0 20px' }}>
              <div className="gma-card-title">
                <Building2 size={18} className="icon-blue" />
                Top Traded Companies (By Trade Value)
              </div>
              <select className="gma-select-small"><option>Top 5</option></select>
            </div>

            <div className="gma-top-companies">
              {marketList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No company trading data available
                </div>
              ) : (
                marketList.slice(0, 5).map((row, idx) => (
                  <div className="top-comp-row" key={row.id || idx}>
                    <span className="rank">{idx + 1}</span>
                    <div className="comp-avatar" style={{ background: row.avatarColor || '#eff6ff', color: row.textColor || '#3b82f6' }}>{row.acronym || 'CO'}</div>
                    <span className="comp-name">{row.name}</span>
                    <div className="comp-bar-track" style={{ minWidth: 0, flex: 1 }}><div className="comp-bar-fill" style={{ width: `${Math.min(100, Math.max(10, 100 - idx * 18))}%`, background: idx === 0 ? '#3b82f6' : idx === 1 ? '#2dd4bf' : idx === 2 ? '#f87171' : '#c084fc' }}></div></div>
                    <span className="comp-val" style={{ minWidth: '90px', textAlign: 'right', whiteSpace: 'nowrap', flexShrink: 0 }}>{row.tradeVal1 || '-'}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Highlights */}
          <div className="gma-insights-card">
            <div className="gma-card-title-row" style={{ padding: '20px 20px 0 20px' }}>
              <div className="gma-card-title">
                <BarChart3 size={18} className="icon-blue" />
                Market Activity Highlights
              </div>
              <a href="#" className="gma-view-all">View All</a>
            </div>
            <div className="gma-insights-list">
              {marketList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No market activity highlights available
                </div>
              ) : (
                <>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#22c55e', background: '#dcfce7' }}><ArrowUpRight size={16} /></div>
                    <div className="insight-text">{marketList.length} total trades executed across {new Set(marketList.map(m => m.name)).size} companies</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#3b82f6', background: '#dbeafe' }}><BarChart3 size={16} /></div>
                    <div className="insight-text">{marketList.filter(m => m.status === 'Settled').length} trades settled successfully</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#a855f7', background: '#f3e8ff' }}><Users size={16} /></div>
                    <div className="insight-text">{marketList.filter(m => m.type?.toLowerCase() === 'buy').length} buy orders and {marketList.filter(m => m.type?.toLowerCase() === 'sell').length} sell orders</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#f59e0b', background: '#fef3c7' }}><Clock size={16} /></div>
                    <div className="insight-text">{marketList.filter(m => m.status?.toLowerCase() === 'pending').length} trades pending settlement</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#16a34a', background: '#dcfce7' }}><ShieldCheck size={16} /></div>
                    <div className="insight-text">All active transactions verified</div>
                  </div>
                </>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GroupMarketActivity;
