import React, { useState, useEffect, useRef } from 'react';
import {
  RefreshCcw, IndianRupee, Users, Building2, Clock, Calendar, ChevronDown,
  Search, Download, Eye, Filter, AlertTriangle, ShieldCheck,
  ArrowUpRight, BarChart3, FileCheck, X
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupTradeMonitoring.css';

const GroupTradeMonitoring = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All Companies');
  const [sectorFilter, setSectorFilter] = useState('All Sectors');
  const [typeFilter, setTypeFilter] = useState('All Trade Types');

  const [tradesList, setTradesList] = useState<any[]>([]);
  const [unusualActivityList, setUnusualActivityList] = useState<any[]>([]);
  const [selectedTrade, setSelectedTrade] = useState<any | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, companyFilter, sectorFilter, typeFilter]);
  const [selectedTradeDistSector, setSelectedTradeDistSector] = useState('All');
  const [tradeDistDropdownOpen, setTradeDistDropdownOpen] = useState(false);
  const [tradeDistSearch, setTradeDistSearch] = useState('');
  const [hoveredTradeDistSector, setHoveredTradeDistSector] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const tradeDistDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (tradeDistDropdownRef.current && !tradeDistDropdownRef.current.contains(e.target as Node)) {
        setTradeDistDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getTradeMonitoring(undefined, companyFilter).then((data: any) => {
      const items = data?.recentTrades || data?.trades || [];
      if (isMounted) {
        if (Array.isArray(items) && items.length > 0) {
          const mapped = items.map((t: any, idx: number) => ({
            id: t.id || t.number || idx + 1,
            tradeId: t.tradeId || `TRD-${1000 + idx}`,
            date: t.date || t.dateTime || '16 Sep 2026, 11:20 AM',
            company: t.company || '',
            buyer: t.buyer || '',
            seller: t.seller || '',
            type: t.type || 'Buy',
            typeClass: (t.type || 'Buy').toLowerCase() === 'sell' ? 'red' : 'green',
            security: t.security || 'Equity',
            qty: t.qty || t.quantity || '0',
            price: t.price || '0.00',
            tradeVal: t.tradeVal || t.tradeValue || t.value || '0',
            settleDate: t.settleDate || t.settlementDate || '18 Sep 2026',
            status: t.status || 'Settled',
            statusClass: (t.status || 'Settled').toLowerCase() === 'settled' ? 'green' : (t.status || '').toLowerCase() === 'pending' ? 'orange' : 'red'
          }));
          setTradesList(mapped);
        } else {
          setTradesList([]);
        }

        if (Array.isArray(data?.unusualActivity) && data.unusualActivity.length > 0) {
          setUnusualActivityList(data.unusualActivity);
        } else {
          setUnusualActivityList([]);
        }
      }
    }).catch(() => {
      if (isMounted) {
        setTradesList([]);
        setUnusualActivityList([]);
      }
    });
    return () => { isMounted = false; };
  }, [companyFilter]);

  const totalTrades = tradesList.length;
  const totalTradeVal = tradesList.reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || t.amount || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const activeTraders = new Set(tradesList.map(t => t.trader || t.buyer || t.seller || t.id)).size;
  const companiesCount = new Set(tradesList.map(t => t.company)).size;

  const filteredTrades = tradesList.filter(row => {
    const matchesSearch = !searchTerm ||
      (row.tradeId && row.tradeId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (row.buyer && row.buyer.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (row.seller && row.seller.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (row.company && row.company.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCompany = companyFilter === 'All Companies' || row.company === companyFilter;
    const matchesType = typeFilter === 'All Trade Types' || (row.type && row.type.toLowerCase() === typeFilter.toLowerCase());
    return matchesSearch && matchesCompany && matchesType;
  });

  return (
    <div className="gtm-container" style={{ padding: 0 }}>
      <Header />
      <div className="gtm-content-wrap">

        {/* Page Header */}
        <div className="gtm-page-header">
          <div className="gtm-header-left">
            <h1>Group Trade Monitoring</h1>
            <p>Monitor, track and analyze all trades happening across group companies in real-time.</p>
          </div>
          <div className="gtm-header-right">
            <button className="gtm-btn-primary">
              <Download size={16} /> Export Report
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="gtm-kpi-grid">
          <div className="gtm-kpi-card blue-card">
            <div className="gtm-kpi-icon blue"><RefreshCcw size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Total Trades</h3>
              <div className="gtm-kpi-val">{totalTrades}</div>
              <div className="gtm-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gtm-kpi-card orange-card">
            <div className="gtm-kpi-icon orange"><IndianRupee size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Total Trade Value</h3>
              <div className="gtm-kpi-val">
                {totalTrades > 0 ? (totalTradeVal >= 10000000 ? `₹ ${(totalTradeVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalTradeVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </div>
              <div className="gtm-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gtm-kpi-card purple-card">
            <div className="gtm-kpi-icon purple"><Users size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Active Traders</h3>
              <div className="gtm-kpi-val">{activeTraders}</div>
              <div className="gtm-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>

          <div className="gtm-kpi-card pink-card">
            <div className="gtm-kpi-icon pink"><Building2 size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Companies Involved</h3>
              <div className="gtm-kpi-val">{companiesCount}</div>
              <div className="gtm-kpi-sub">Across all sectors</div>
            </div>
          </div>

          <div className="gtm-kpi-card green-card">
            <div className="gtm-kpi-icon green"><Clock size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Avg. Settlement Time</h3>
              <div className="gtm-kpi-val">0 Days</div>
              <div className="gtm-kpi-trend positive">↑ 0% <span className="subtext">vs last quarter</span></div>
            </div>
          </div>
        </div>

        {/* Top Charts Row */}
        <div className="gtm-charts-row">

          {/* Combo Chart */}
          <div className="gtm-chart-card">
            <div className="gtm-card-title-row">
              <div className="gtm-card-title">
                <BarChart3 size={18} className="icon-blue" />
                Trade Value & Volume Trend
              </div>
              <select className="gtm-select-small"><option>Last 6 Months</option></select>
            </div>

            {tradesList.length > 0 ? (() => {
              const dateMap: Record<string, { buy: number; sell: number }> = {};
              tradesList.forEach((m: any) => {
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
                      <linearGradient id="gtmBuyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                      </linearGradient>
                      <linearGradient id="gtmSellGrad" x1="0" y1="0" x2="0" y2="1">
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

                    <path d={buildArea(buyVals)} fill="url(#gtmBuyGrad)" />
                    <path d={buildArea(sellVals)} fill="url(#gtmSellGrad)" />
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
                No trade trend data available
              </div>
            )}
          </div>

          {/* Donut Chart */}
          <div className="gtm-chart-card">
            <div className="gtm-card-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="gtm-card-title">
                <Building2 size={18} className="icon-blue" />
                Trade Distribution by Sector
              </div>
            </div>

            {tradesList.length > 0 ? (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
              ];
              const sectorMap: Record<string, number> = {};
              tradesList.forEach((curr: any) => {
                const sec = curr.sector || curr.company || 'Other';
                sectorMap[sec] = (sectorMap[sec] || 0) + 1;
              });
              const entries = Object.entries(sectorMap).sort((a, b) => b[1] - a[1]);
              const totalCount = tradesList.length;

              const cx = 90;
              const cy = 90;
              const radius = 82;
              let currentAngle = -Math.PI / 2;

              const slices = entries.map(([sec, count], idx) => {
                const pctNum = (count / totalCount) * 100;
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
                  count,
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

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '16px 8px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredTradeDistSector && (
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
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredTradeDistSector.color, flexShrink: 0 }} />
                        <span>{hoveredTradeDistSector.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredTradeDistSector.count} • {hoveredTradeDistSector.pct}%)</span>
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
                        const isHovered = hoveredTradeDistSector?.name === slice.name;
                        const isDimmed = hoveredTradeDistSector !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredTradeDistSector({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredTradeDistSector(null)}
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
                      const isHovered = hoveredTradeDistSector?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredTradeDistSector({ name: item.name, count: item.count, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredTradeDistSector(null)}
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
                No sector trade data available
              </div>
            )}
          </div>
        </div>

        {/* Main Table */}
        <div className="gtm-table-card">
          <div className="gtm-table-header">
            <div className="gtm-card-title">
              <RefreshCcw size={18} className="icon-blue" />
              Recent Trades (All Group Companies)
            </div>
            <div className="gtm-filters">
              <div className="gtm-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search trades, members, companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select className="gtm-select" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
                <option value="All Companies">All Companies</option>
                {Array.from(new Set(tradesList.map((t: any) => t.company).filter(Boolean))).map((comp: any) => (
                  <option key={comp} value={comp}>{comp}</option>
                ))}
              </select>
              <select className="gtm-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="All Trade Types">All Trade Types</option>
                <option value="Buy">Buy</option>
                <option value="Sell">Sell</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'stretch' }}>
            <div className="gtm-table-wrapper" style={{ overflowX: 'auto', flex: 1, minWidth: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ whiteSpace: 'nowrap' }}>
                  <th style={{ whiteSpace: 'nowrap' }}>Trade ID</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Date & Time</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Buyer</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Seller</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Company</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Security</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Quantity</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Price (₹)</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Trade Value (₹)</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Type</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Settlement Date</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrades.length === 0 ? (
                  <tr>
                    <td colSpan={14} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                      No trades found matching the criteria.
                    </td>
                  </tr>
                ) : filteredTrades.slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredTrades.length / pageSize))) - 1) * pageSize, Math.min(currentPage, Math.max(1, Math.ceil(filteredTrades.length / pageSize))) * pageSize).map((row, idx) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedTrade(row)}
                    style={{ cursor: 'pointer', backgroundColor: selectedTrade?.id === row.id ? '#eff6ff' : undefined }}
                  >
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.tradeId}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.date}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.buyer}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.seller}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.company}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.security}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.qty}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.price}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.tradeVal}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}><span className={`gtm-type-badge ${row.typeClass}`}>{row.type}</span></td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                      <span className={`gtm-status-badge ${row.statusClass}`}>
                        <span className="dot"></span> {row.status}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{row.settleDate}</td>
                    <td style={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                      <div className="gtm-actions">
                        <button
                          type="button"
                          title="View Trade Details"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTrade(row);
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

            {selectedTrade && (
              <div
                style={{
                  width: '330px',
                  flexShrink: 0,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: '#ffffff',
                    borderBottom: '1px solid #e2e8f0'
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                      Trade Details
                    </h4>
                    <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                      {selectedTrade.tradeId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTrade(null)}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>

                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', flex: 1 }}>
                  {[
                    { label: 'Trade ID', value: selectedTrade.tradeId },
                    { label: 'Date & Time', value: selectedTrade.date },
                    { label: 'Company', value: selectedTrade.company },
                    { label: 'Security', value: selectedTrade.security },
                    { label: 'Buyer', value: selectedTrade.buyer },
                    { label: 'Seller', value: selectedTrade.seller },
                    { label: 'Quantity', value: selectedTrade.qty },
                    { label: 'Price (₹)', value: selectedTrade.price },
                    { label: 'Trade Value (₹)', value: selectedTrade.tradeVal },
                    { label: 'Type', value: selectedTrade.type },
                    { label: 'Status', value: selectedTrade.status },
                    { label: 'Settlement Date', value: selectedTrade.settleDate }
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingBottom: '6px',
                        borderBottom: '1px solid #e2e8f0',
                        gap: '8px'
                      }}
                    >
                      <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>
                        {item.label}
                      </span>
                      <span style={{ fontSize: '12px', color: '#0f172a', fontWeight: 600, textAlign: 'right' }}>
                        {item.value || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {(() => {
            const totalPages = Math.max(1, Math.ceil(filteredTrades.length / pageSize));
            const safePage = Math.min(currentPage, totalPages);
            const startIdx = (safePage - 1) * pageSize;
            const endIdx = Math.min(startIdx + pageSize, filteredTrades.length);
            return (
              <div className="gtm-pagination-info">
                <span>
                  Showing {filteredTrades.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredTrades.length} trades
                </span>
                <div className="gtm-pagination-controls" style={{ marginLeft: 'auto' }}>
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

        {/* Bottom Grid */}
        <div className="gtm-bottom-grid">

          {/* Unusual Trade Activity */}
          <div className="gtm-list-card">
            <div className="gtm-card-title-row" style={{ padding: '20px 20px 0 20px' }}>
              <div className="gtm-card-title">
                <AlertTriangle size={18} className="icon-red" />
                Unusual Trade Activity
              </div>
              <a href="#" className="gtm-view-all">View All</a>
            </div>

            <div className="gtm-unusual-table-wrapper">
              <table className="unusual-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Trade ID</th>
                    <th>Company</th>
                    <th>Alert Type</th>
                    <th>Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {unusualActivityList.length > 0 ? (
                    unusualActivityList.map((row, i) => (
                      <tr key={i}>
                        <td>{row.date || row.time}<br />{row.time || ''}</td>
                        <td>{row.tradeId || '-'}</td>
                        <td>{row.company || '-'}</td>
                        <td><span className={`alert-badge ${row.alertClass || 'orange'}`}>{row.alertType || 'Alert'}</span></td>
                        <td>{row.details || '-'}</td>
                        <td><span className={`alert-badge ${row.statusClass || 'orange'}`}>{row.status || 'Pending'}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No unusual trade activity detected
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Insights */}
          <div className="gtm-insights-card">
            <div className="gtm-card-title-row" style={{ padding: '20px 20px 0 20px' }}>
              <div className="gtm-card-title">
                <BarChart3 size={18} className="icon-blue" />
                Trade Monitoring Insights
              </div>
              <a href="#" className="gtm-view-all">View All</a>
            </div>
            <div className="gtm-insights-list">
              {tradesList.length > 0 ? (
                <>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#22c55e', background: '#dcfce7' }}><ArrowUpRight size={16} /></div>
                    <div className="insight-text">{tradesList.length} total trades recorded</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#3b82f6', background: '#dbeafe' }}><ShieldCheck size={16} /></div>
                    <div className="insight-text">{tradesList.filter(t => t.status === 'Settled').length} settled trades completed</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#a855f7', background: '#f3e8ff' }}><Building2 size={16} /></div>
                    <div className="insight-text">{new Set(tradesList.map(t => t.company)).size} companies actively traded</div>
                  </div>
                  <div className="insight-item">
                    <div className="insight-icon" style={{ color: '#ef4444', background: '#fee2e2' }}><AlertTriangle size={16} /></div>
                    <div className="insight-text">{unusualActivityList.length} unusual trade activities flagged</div>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                  No trade monitoring insights available
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GroupTradeMonitoring;
