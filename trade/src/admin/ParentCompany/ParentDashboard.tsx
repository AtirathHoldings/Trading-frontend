import React, { useState, useEffect } from 'react';
import {
  Building2, Users, TrendingUp, IndianRupee, Wallet, Calendar,
  BarChart3, PieChart, Activity, Clock, FileText,
  ArrowUpRight
} from 'lucide-react';
import Header from '../../components/Header';
import '../../adminstyle/parentcompanystyle/ParentDashboard.css';
import { adminParentApi } from '../adminApi';

const ParentDashboard = () => {
  const [selectedMarket, setSelectedMarket] = useState('All');
  const [parentData, setParentData] = useState<any>(null);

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
            <div className="date-filter">
              <Calendar size={16} />
              <span>Today, 16 Sep 2026</span>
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
              <select className="chart-dropdown">
                <option>Trade Volume</option>
              </select>
            </div>

            <div className="bar-chart-container">
              <div className="y-axis">
                <span>10</span>
                <span>8</span>
                <span>6</span>
                <span>4</span>
                <span>2</span>
                <span>0</span>
              </div>
              <div className="chart-area">
                <div className="grid-lines">
                  <div className="grid-line"></div>
                  <div className="grid-line"></div>
                  <div className="grid-line"></div>
                  <div className="grid-line"></div>
                  <div className="grid-line"></div>
                  <div className="grid-line"></div>
                </div>

                <div className="bars-wrapper">
                  {parentData?.companyPerformance && parentData.companyPerformance.length > 0 ? (
                    parentData.companyPerformance.map((comp: any, idx: number) => (
                      <div className="bar-group" key={comp.id || idx}>
                        <span className="bar-value">{comp.value || '0'}</span>
                        <div className="bar" style={{ height: `${Math.min(100, ((Number(comp.value) || 0) / 10) * 100)}%`, backgroundColor: comp.color || '#3b82f6' }}></div>
                        <span className="bar-label">{comp.name || comp.label || ''}</span>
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
              <select className="chart-dropdown">
                <option>Last 7 Days</option>
              </select>
            </div>

            {parentData?.tradeActivityTrend && parentData.tradeActivityTrend.length > 0 ? (
              <>
                <div className="legend-container">
                  <div className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
                    Buy Volume
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: '#22c55e' }}></span>
                    Sell Volume
                  </div>
                </div>

                <div className="line-chart-container">
                  <div className="chart-area" style={{ position: 'relative', width: '100%', height: '180px' }}>
                    {/* Dynamic Trend items */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100%', padding: '10px' }}>
                      {parentData.tradeActivityTrend.map((item: any, idx: number) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{item.value || item.val}</span>
                          <div style={{ width: '24px', height: `${Math.min(100, Number(item.value || item.val || 0) * 10)}px`, backgroundColor: '#3b82f6', borderRadius: '3px' }}></div>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{item.date || item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '220px', color: '#64748b', fontSize: '13px' }}>
                No trade activity trend available
              </div>
            )}
          </div>
        </div>

        {/* Middle Row */}
        <div className="middle-row">
          {/* Pie Chart */}
          <div className="chart-card">
            <div className="card-header" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div className="card-title-group">
                <div className="card-title">
                  <PieChart size={18} color="#3b82f6" />
                  Market Overview
                </div>
              </div>
              <select
                value={selectedMarket}
                onChange={(e) => setSelectedMarket(e.target.value)}
                className="chart-dropdown"
                style={{ marginLeft: 'auto' }}
              >
                <option value="All">All Subsidiaries</option>
                {parentData?.subsidiaries && Array.isArray(parentData.subsidiaries) && parentData.subsidiaries.map((s: any, idx: number) => (
                  <option key={s.id || idx} value={s.name || s.label}>{s.name || s.label}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '10px 0', flexDirection: 'column', gap: '20px' }}>
              {parentData?.marketOverview ? (
                <div style={{
                  width: '180px', height: '180px', borderRadius: '50%',
                  background: '#3b82f6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <div style={{
                    width: '110px', height: '110px', backgroundColor: 'white', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'
                  }}>
                    <span style={{ fontWeight: 'bold', fontSize: '18px', color: '#0f172a' }}>
                      {parentData.marketOverview?.volume ? `₹ ${parentData.marketOverview.volume} Cr` : (parentData?.kpis?.[2]?.value || '-')}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', lineHeight: '1.2', marginTop: '2px' }}>
                      {parentData.marketOverview?.label || selectedMarket}
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                  No market overview data available
                </div>
              )}
            </div>
          </div>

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
