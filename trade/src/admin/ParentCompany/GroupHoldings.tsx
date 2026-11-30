import React, { useState, useEffect } from 'react';
import {
  Building2, PieChart, Users, User, Calendar, MoreVertical,
  Search, Download, Eye, BarChart3, Clock, TrendingUp
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupHoldings.css';

const recentActivities: any[] = [];

const GroupHoldings = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All Sectors');

  const [holdingsList, setHoldingsList] = useState<any[]>([]);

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
          <div className="gh-header-right">
            <div className="gh-date-filter">
              <Calendar size={16} />
              <span>Today, 16 Sep 2026</span>
              <MoreVertical size={16} />
            </div>
          </div>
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
              <div className="gh-kpi-trend positive">{totalCompanies > 0 ? '↑ +18%' : '-'} <span className="subtext">{totalCompanies > 0 ? 'vs last quarter' : 'no holdings'}</span></div>
            </div>
          </div>

          <div className="gh-kpi-card green-card">
            <div className="gh-kpi-icon green"><PieChart size={24} /></div>
            <div className="gh-kpi-content">
              <h3>Total Shares Held</h3>
              <div className="gh-kpi-val">
                {totalCompanies > 0 ? (totalSharesCount >= 10000000 ? `${(totalSharesCount / 10000000).toFixed(1)} Crore` : `${totalSharesCount.toLocaleString('en-IN')}`) : '0'}
              </div>
              <div className="gh-kpi-trend positive">{totalCompanies > 0 ? '↑ +12%' : '-'} <span className="subtext">{totalCompanies > 0 ? 'vs last quarter' : 'no shares'}</span></div>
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
              <div className="gh-kpi-trend positive">{totalCompanies > 0 ? '↑ +12%' : '-'} <span className="subtext">{totalCompanies > 0 ? 'vs last year' : 'no shareholders'}</span></div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="gh-charts-row">

          {/* Bar Chart */}
          <div className="gh-chart-card">
            <div className="gh-card-title">
              <Building2 size={18} className="icon-blue" />
              Holdings by Company
            </div>
            {totalCompanies === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No holdings company data available
              </div>
            ) : (
              <div className="gh-bar-content">
                <div className="y-label">Value (₹ Cr)</div>
                <div className="y-axis">
                  <span>400</span><span>300</span><span>200</span><span>100</span><span>0</span>
                </div>
                <div className="gh-bar-bars">
                  {holdingsList.map((h: any, idx: number) => {
                    const val = parseFloat(String(h.value || 0).replace(/[^0-9.]/g, '')) || 0;
                    const maxVal = Math.max(1, ...holdingsList.map(item => parseFloat(String(item.value || 0).replace(/[^0-9.]/g, '')) || 0));
                    const heightPct = Math.min(100, Math.max(12, Math.round((val / (maxVal * 1.2)) * 100)));
                    return (
                      <div className="bar-col" key={h.id || idx}>
                        <div className="bar-val">{val > 0 ? val.toFixed(1) : '-'}</div>
                        <div className="bar-fill" style={{ height: `${heightPct}%`, background: h.avatarColor || '#3b82f6' }}></div>
                        <div className="bar-label">{h.name}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Donut Chart */}
          <div className="gh-chart-card">
            <div className="gh-card-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PieChart size={18} className="icon-blue" />
                Sector-wise Holdings Value
              </div>
              <select className="gh-select-small"><option>By Sector</option></select>
            </div>
            {totalCompanies === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No sector holdings data available
              </div>
            ) : (
              <div className="gh-donut-content" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {Object.entries(
                    holdingsList.reduce((acc: Record<string, number>, curr: any) => {
                      const sec = curr.sector || 'Other';
                      const val = parseFloat(String(curr.value || 0).replace(/[^0-9.]/g, '')) || 0;
                      acc[sec] = (acc[sec] || 0) + val;
                      return acc;
                    }, {})
                  ).map(([sec, val]: [string, number], idx) => {
                    const pct = totalHoldingsVal > 0 ? ((val / totalHoldingsVal) * 100).toFixed(1) : '0';
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span style={{ color: '#334155' }}>{sec}</span>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{pct}% (₹ {val.toFixed(1)} Cr)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Table */}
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
                  <th>#</th>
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
                ) : filteredData.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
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
                        <button><Eye size={16} /></button>
                        <button><MoreVertical size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
