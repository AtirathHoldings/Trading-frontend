import React, { useState, useEffect, useRef } from 'react';
import {
  Building2, Users, TrendingUp, IndianRupee, Wallet,
  BarChart3, PieChart, Activity, Clock, FileText,
  ArrowUpRight, Search, ChevronDown
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/parentcompanystyle/ParentDashboard.css';
import { adminParentApi } from '../adminApi';

const ParentDashboard = () => {
  const [selectedMarket, setSelectedMarket] = useState('All');
  const [parentData, setParentData] = useState<any>(null);
  const [marketDropdownOpen, setMarketDropdownOpen] = useState(false);
  const [marketSearch, setMarketSearch] = useState('');
  const [hoveredMarketCompany, setHoveredMarketCompany] = useState<{ name: string; value: number; pct: string; color: string } | null>(null);
  const marketDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (marketDropdownRef.current && !marketDropdownRef.current.contains(e.target as Node)) {
        setMarketDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    adminParentApi.getDashboard(selectedMarket)
      .then((data: any) => {
        if (data) setParentData(data);
      })
      .catch(console.warn);
  }, [selectedMarket]);

  return (
    <div className="parent-dashboard-container" style={{ padding: 0 }}>
      <Header />
      <div className="parent-dashboard-content-wrap">
        {/* Header */}
        <div className="parent-dashboard-header">
          <div className="header-content">
            <div>
              <h1>Parent Company Dashboard</h1>
              <p>Overview of group companies, trading activity, investments and key metrics.</p>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-cards-grid">
          <div className="kpi-card blue-card">
            <div className="kpi-icon blue">
              <Building2 size={24} />
            </div>
            <div className="kpi-details">
              <h3>Total Subsidiaries</h3>
              <div className="kpi-value">{parentData?.kpis?.[0]?.value || '-'}</div>
              <div className="kpi-change positive">
                <div className="kpi-trend-val"><ArrowUpRight size={14} /> {parentData?.kpis?.[0]?.change || '-'}</div>
                <span className="kpi-subtext">vs last month</span>
              </div>
            </div>
          </div>
          <div className="kpi-card green-card">
            <div className="kpi-icon green">
              <Users size={24} />
            </div>
            <div className="kpi-details">
              <h3>Total Members</h3>
              <div className="kpi-value">{parentData?.kpis?.[1]?.value || '-'}</div>
              <div className="kpi-change positive">
                <div className="kpi-trend-val"><ArrowUpRight size={14} /> {parentData?.kpis?.[1]?.change || '-'}</div>
                <span className="kpi-subtext">vs last month</span>
              </div>
            </div>
          </div>
          <div className="kpi-card orange-card">
            <div className="kpi-icon orange">
              <TrendingUp size={24} />
            </div>
            <div className="kpi-details">
              <h3>Total Trade Volume</h3>
              <div className="kpi-value">{parentData?.kpis?.[2]?.value || '-'}</div>
              <div className="kpi-change positive">
                <div className="kpi-trend-val"><ArrowUpRight size={14} /> {parentData?.kpis?.[2]?.change || '-'}</div>
                <span className="kpi-subtext">vs last month</span>
              </div>
            </div>
          </div>
          <div className="kpi-card purple-card">
            <div className="kpi-icon purple">
              <IndianRupee size={24} />
            </div>
            <div className="kpi-details">
              <h3>Total Settlement Value</h3>
              <div className="kpi-value">{parentData?.kpis?.[3]?.value || '-'}</div>
              <div className="kpi-change positive">
                <div className="kpi-trend-val"><ArrowUpRight size={14} /> {parentData?.kpis?.[3]?.change || '-'}</div>
                <span className="kpi-subtext">vs last month</span>
              </div>
            </div>
          </div>
          <div className="kpi-card red-card">
            <div className="kpi-icon red">
              <Wallet size={24} />
            </div>
            <div className="kpi-details">
              <h3>Escrow Balance</h3>
              <div className="kpi-value">{parentData?.kpis?.[4]?.value || '-'}</div>
              <div className="kpi-change positive">
                <div className="kpi-trend-val"><ArrowUpRight size={14} /> {parentData?.kpis?.[4]?.change || '-'}</div>
                <span className="kpi-subtext">vs last month</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          {/* Bar Chart */}
          <div className="chart-card">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-title">
                  <Building2 size={18} color="#3b82f6" />
                  Group Company Performance
                </div>
                <div className="card-subtitle">Trade volume by subsidiary (₹ in Crores)</div>
              </div>
            </div>

            {(() => {
              const perfList = parentData?.companyPerformance || [];
              const maxVal = Math.max(10, ...perfList.map((c: any) => Number(c.value) || 0));
              const step = Math.ceil(maxVal / 5);
              const topTick = step * 5;
              const ticks = [topTick, step * 4, step * 3, step * 2, step, 0];
              return (
                <div className="bar-chart-container" style={{ height: '275px', alignItems: 'flex-start' }}>
                  <div className="y-axis" style={{ height: '205px', paddingBottom: 0, marginBottom: 0, borderRight: 'none' }}>
                    {ticks.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="chart-area" style={{ height: '275px', overflowX: 'auto', overflowY: 'hidden', marginBottom: 0, borderLeft: 'none' }}>
                    <div style={{ position: 'relative', height: '205px', minWidth: `${Math.max(100, perfList.length * 96)}px` }}>
                      <div className="grid-lines" style={{ width: '100%', height: '100%', borderLeft: '1px solid #cbd5e1' }}>
                        <div className="grid-line"></div>
                        <div className="grid-line"></div>
                        <div className="grid-line"></div>
                        <div className="grid-line"></div>
                        <div className="grid-line"></div>
                        <div className="grid-line"></div>
                      </div>

                      <div
                        className="bars-wrapper"
                        style={{
                          width: '100%',
                          height: '100%',
                          gap: '10px',
                        }}
                      >
                        {perfList.length > 0 ? (
                          perfList.map((comp: any, idx: number) => (
                            <div
                              className="bar-group"
                              key={comp.id || idx}
                              style={{ minWidth: '84px', flex: '1 0 84px' }}
                            >
                              <span className="bar-value">{comp.value || '0'}</span>
                              <div
                                className="bar"
                                style={{
                                  height: `${Math.min(100, ((Number(comp.value) || 0) / topTick) * 100)}%`,
                                  backgroundColor: comp.color || '#3b82f6',
                                }}
                              ></div>
                              <span
                                className="bar-label"
                                title={comp.name || comp.label || ''}
                                style={{
                                  bottom: '-42px',
                                  whiteSpace: 'normal',
                                  wordBreak: 'break-word',
                                  textAlign: 'center',
                                  fontSize: '11px',
                                  lineHeight: '1.2',
                                  width: '84px',
                                }}
                              >
                                {comp.name || comp.label || ''}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', color: '#64748b', fontSize: '13px' }}>
                            No performance data available
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Trade Activity Trend & Market Overview Row */}
        <div className="trend-market-row">
          {/* Line Chart */}
          <div className="chart-card">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-title">
                  <Activity size={18} color="#3b82f6" />
                  Trade Activity Trend
                </div>
                <div className="card-subtitle">Group trading activity (₹ in Crores)</div>
              </div>
            </div>

            {parentData?.tradeActivityTrend && parentData.tradeActivityTrend.length > 0 ? (
              (() => {
                const trend = parentData.tradeActivityTrend;
                const buyVals = trend.map((d: any) => Number(d.buyVolume ?? d.buy ?? d.value ?? d.val ?? 0));
                const sellVals = trend.map((d: any) => Number(d.sellVolume ?? d.sell ?? Math.round((Number(d.value || d.val || 0) * 0.6) * 100) / 100));
                const maxY = Math.max(8, ...buyVals, ...sellVals);
                const step = Math.ceil(maxY / 4);
                const topY = step * 4;
                const yTicks = [topY, step * 3, step * 2, step, 0];

                const width = 520;
                const height = 180;
                const padLeft = 32;
                const padRight = 16;
                const padTop = 14;
                const padBottom = 26;
                const plotW = width - padLeft - padRight;
                const plotH = height - padTop - padBottom;

                const getX = (i: number) =>
                  trend.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (trend.length - 1)) * plotW;
                const getY = (v: number) => padTop + plotH - (v / topY) * plotH;

                const buildPath = (vals: number[]) =>
                  vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');

                const buildArea = (vals: number[]) => {
                  if (vals.length === 0) return '';
                  const line = buildPath(vals);
                  return `${line} L ${getX(vals.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
                };

                return (
                  <>
                    <div className="legend-container" style={{ justifyContent: 'center', gap: '20px', marginBottom: '6px' }}>
                      <div className="legend-item">
                        <span className="legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                        Buy Volume
                      </div>
                      <div className="legend-item">
                        <span className="legend-dot" style={{ backgroundColor: '#16a34a' }}></span>
                        Sell Volume
                      </div>
                    </div>

                    <div className="line-chart-container" style={{ width: '100%' }}>
                      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '190px', overflow: 'visible' }}>
                        <defs>
                          <linearGradient id="buyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                          </linearGradient>
                          <linearGradient id="sellAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.20" />
                            <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal grid lines & Y-axis labels */}
                        {yTicks.map((tick) => {
                          const y = getY(tick);
                          return (
                            <g key={tick}>
                              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                                {tick}
                              </text>
                            </g>
                          );
                        })}

                        {/* Vertical grid lines & X-axis labels */}
                        {trend.map((item: any, i: number) => {
                          const x = getX(i);
                          return (
                            <g key={i}>
                              <line x1={x} y1={padTop} x2={x} y2={padTop + plotH} stroke="#f1f5f9" strokeWidth="1" />
                              <text x={x} y={height - 6} textAnchor="middle" fontSize="10.5" fill="#64748b">
                                {item.date || item.label || ''}
                              </text>
                            </g>
                          );
                        })}

                        {/* Area fills */}
                        <path d={buildArea(buyVals)} fill="url(#buyAreaGrad)" />
                        <path d={buildArea(sellVals)} fill="url(#sellAreaGrad)" />

                        {/* Lines */}
                        <path d={buildPath(buyVals)} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                        <path d={buildPath(sellVals)} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

                        {/* Data points */}
                        {buyVals.map((v: number, i: number) => (
                          <circle key={`b-${i}`} cx={getX(i)} cy={getY(v)} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5">
                            <title>{`Buy: ${v}`}</title>
                          </circle>
                        ))}
                        {sellVals.map((v: number, i: number) => (
                          <circle key={`s-${i}`} cx={getX(i)} cy={getY(v)} r="4" fill="#16a34a" stroke="#ffffff" strokeWidth="1.5">
                            <title>{`Sell: ${v}`}</title>
                          </circle>
                        ))}
                      </svg>
                    </div>
                  </>
                );
              })()
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '220px', color: '#64748b', fontSize: '13px' }}>
                No trade activity trend available
              </div>
            )}
          </div>

          {/* Pie Chart */}
          <div className="chart-card">
            <div className="card-header" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div className="card-title-group">
                <div className="card-title">
                  <PieChart size={18} color="#3b82f6" />
                  Market Overview
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '12px 0' }}>
              {(() => {
                const rawPerf: any[] = parentData?.companyPerformance || [];
                const rawSubs: any[] = parentData?.subsidiaries || [];

                // Merge companyPerformance with subsidiaries so up to 15 companies appear in the pie chart
                const mergedMap = new Map<string, { name: string; value: number; color?: string }>();
                rawPerf.forEach((c: any, idx: number) => {
                  const name = c.name || c.label || `Company ${idx + 1}`;
                  mergedMap.set(name, { name, value: Number(c.value) || 0, color: c.color });
                });
                rawSubs.forEach((s: any, idx: number) => {
                  const name = s.name || s.label || `Company ${idx + 1}`;
                  if (!mergedMap.has(name)) {
                    mergedMap.set(name, { name, value: Number(s.value ?? s.tradeVolume) || 0, color: s.color });
                  }
                });

                const allCompanies = Array.from(mergedMap.values());
                const filteredPerf = allCompanies;

                const palette = [
                  '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                  '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16',
                  '#e11d48', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'
                ];
                const sorted = [...filteredPerf]
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 15)
                  .map((c, idx) => ({
                    name: c.name,
                    value: c.value,
                    color: palette[idx % palette.length],
                  }));

                const totalVol = sorted.reduce((s, c) => s + c.value, 0);

                if (!parentData?.marketOverview && sorted.length === 0) {
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                      No market overview data available
                    </div>
                  );
                }

                // Visual weights ensure all 15 companies have a hoverable slice even if value is 0
                const visualWeights = sorted.map((c) =>
                  totalVol > 0 ? (c.value > 0 ? c.value : totalVol * 0.03) : 1
                );
                const totalVisualWeight = visualWeights.reduce((s, w) => s + w, 0) || 1;

                let currentAngle = -Math.PI / 2; // Start at 12 o'clock
                const cx = 90;
                const cy = 90;
                const radius = 82;

                const slices = sorted.map((c, idx) => {
                  const pctNum = totalVol > 0 ? (c.value / totalVol) * 100 : (sorted.length > 0 ? 100 / sorted.length : 0);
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
                  const labelX = cx + labelRadius * Math.cos(midAngle);
                  const labelY = cy + labelRadius * Math.sin(midAngle);
                  const popX = 5 * Math.cos(midAngle);
                  const popY = 5 * Math.sin(midAngle);

                  return {
                    ...c,
                    pct: pctNum.toFixed(1),
                    pctNum,
                    pathData,
                    sliceAngle,
                    labelX,
                    labelY,
                    popX,
                    popY,
                  };
                });

                const top3 = slices.slice(0, 3);
                const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);
                const activeCompany = hoveredMarketCompany;

                return (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', flexWrap: 'wrap' }}>
                    {/* Solid Pie Chart */}
                    <div style={{ position: 'relative', width: '185px', height: '185px', flexShrink: 0, margin: '0 auto' }}>
                      {hoveredMarketCompany && (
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
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredMarketCompany.color, flexShrink: 0 }} />
                          <span>{hoveredMarketCompany.name}</span>
                          <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredMarketCompany.pct}%)</span>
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
                        {slices.length === 0 ? (
                          <circle cx="90" cy="90" r="82" fill="#e2e8f0" />
                        ) : (
                          slices.map((slice) => {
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
                                onMouseEnter={() => setHoveredMarketCompany({ name: slice.name, value: slice.value, pct: slice.pct, color: slice.color })}
                                onMouseLeave={() => setHoveredMarketCompany(null)}
                              >
                                <path
                                  d={slice.pathData}
                                  fill={slice.color}
                                  stroke="#ffffff"
                                  strokeWidth="1.2"
                                />
                                {slice.sliceAngle > 0.38 && slice.pctNum > 0 && (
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

                    {/* Side Legend: Top 3 Companies + Others */}
                    <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {top3.map((item) => {
                        const isHovered = hoveredMarketCompany?.name === item.name;
                        return (
                          <div
                            key={item.name}
                            onMouseEnter={() => setHoveredMarketCompany({ name: item.name, value: item.value, pct: item.pct, color: item.color })}
                            onMouseLeave={() => setHoveredMarketCompany(null)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                              cursor: 'pointer',
                              transition: 'background-color 0.15s ease',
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
                            borderRadius: '6px',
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
          </div>
        </div>

        {/* Middle Row */}
        <div className="middle-row">
          {/* Top Traded Securities */}
          <div className="chart-card">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-title">
                  <BarChart3 size={18} color="#3b82f6" />
                  Top Traded Securities
                </div>
              </div>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Security</th>
                    <th>Company</th>
                    <th>Volume</th>
                    <th>LTP</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {parentData?.topSecurities && parentData.topSecurities.length > 0 ? (
                    parentData.topSecurities.map((sec: any, idx: number) => (
                      <tr key={sec.id || idx}>
                        <td>{sec.security || sec.symbol || '-'}</td>
                        <td>{sec.company || '-'}</td>
                        <td>{sec.volume || '-'}</td>
                        <td>{sec.ltp || '-'}</td>
                        <td style={{ color: String(sec.change || '').startsWith('-') ? '#ef4444' : '#22c55e' }}>{sec.change || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No traded securities data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="chart-card pending-approvals">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-title">
                  <Clock size={18} color="#3b82f6" />
                  Pending Approvals
                </div>
              </div>
              <a href="#" className="view-all">View All</a>
            </div>
            {parentData?.pendingApprovals && parentData.pendingApprovals.length > 0 ? (
              parentData.pendingApprovals.map((appr: any, idx: number) => (
                <div className="list-item" key={appr.id || idx}>
                  <div className="approval-icon" style={{ background: appr.bg || '#eff6ff', color: appr.color || '#3b82f6' }}>
                    <FileText size={18} />
                  </div>
                  <div className="approval-name">{appr.name || appr.title || 'Approval Request'}</div>
                  <div className="approval-count" style={{ color: appr.color || '#3b82f6', background: appr.bg || '#eff6ff' }}>
                    {appr.count ?? 0}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
                No pending approvals
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row */}
        <div className="charts-row">
          {/* Recent Trade Activities */}
          <div className="chart-card">
            <div className="card-header">
              <div className="card-title">
                <Activity size={18} color="#3b82f6" />
                Recent Trade Activities
              </div>
              <a href="#" className="view-all">View All</a>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Security</th>
                    <th>Company</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parentData?.recentTrades && parentData.recentTrades.length > 0 ? (
                    parentData.recentTrades.map((tr: any, idx: number) => (
                      <tr key={tr.id || idx}>
                        <td>{tr.time || tr.dateTime || '-'}</td>
                        <td>{tr.security || tr.symbol || '-'}</td>
                        <td>{tr.company || '-'}</td>
                        <td><span className={`type-badge ${String(tr.type || 'buy').toLowerCase()}`}>{tr.type || 'Buy'}</span></td>
                        <td>{tr.quantity || tr.qty || '-'}</td>
                        <td>{tr.price || '-'}</td>
                        <td>{tr.value || '-'}</td>
                        <td><span className={`status-badge ${String(tr.status || 'executed').toLowerCase()}`}>{tr.status || 'Executed'}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent trade activities found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Member & Investor Activity */}
          <div className="chart-card">
            <div className="card-header">
              <div className="card-title">
                <Users size={18} color="#3b82f6" />
                Recent Member & Investor Activity
              </div>
              <a href="#" className="view-all">View All</a>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Member / Investor</th>
                    <th>Activity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parentData?.recentActivities && parentData.recentActivities.length > 0 ? (
                    parentData.recentActivities.map((act: any, idx: number) => (
                      <tr key={act.id || idx}>
                        <td>{act.time || act.dateTime || '-'}</td>
                        <td>{act.member || act.investor || '-'}</td>
                        <td>{act.activity || act.description || '-'}</td>
                        <td><span className={`status-badge ${String(act.status || 'pending').toLowerCase()}`}>{act.status || 'Pending'}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No recent activity found
                      </td>
                    </tr>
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

export default ParentDashboard;
