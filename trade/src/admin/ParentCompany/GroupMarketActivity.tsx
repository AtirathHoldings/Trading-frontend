import React, { useState, useEffect } from 'react';
import {
  BarChart3, Wallet, Users, Building2, TrendingUp, Calendar, MoreVertical,
  Search, Download, Eye, Clock, AlertTriangle, ShieldCheck, ArrowUpRight, PieChart
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupMarketActivity.css';

const GroupMarketActivity = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All Sectors');

  const [marketList, setMarketList] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getMarketActivity().then((data: any) => {
      const items = data?.trades;
      if (isMounted && Array.isArray(items) && items.length > 0) {
        const mapped = items.map((m: any, idx: number) => ({
          id: m.id || idx + 1,
          date: m.dateTime || m.date || '16 Sep 2026, 11:20 AM',
          name: m.company || m.name || '',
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
    const matchesSearch = (item.name || '').toLowerCase().includes(searchStr);
    return matchesSearch;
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
          <div className="gma-header-right">
            <div className="gma-date-filter">
              <Calendar size={16} />
              <span>Today, 16 Sep 2026</span>
              <MoreVertical size={16} />
            </div>
          </div>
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
              <div className="gma-kpi-trend positive">{companiesCount > 0 ? '↑ +18%' : '-'} <span className="subtext">{companiesCount > 0 ? 'vs last quarter' : 'no volume'}</span></div>
            </div>
          </div>

          <div className="gma-kpi-card orange-card">
            <div className="gma-kpi-icon orange"><Wallet size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Total Trades</h3>
              <div className="gma-kpi-val">{companiesCount > 0 ? totalTrades.toLocaleString('en-IN') : '0'}</div>
              <div className="gma-kpi-trend positive">{companiesCount > 0 ? '↑ +12%' : '-'} <span className="subtext">{companiesCount > 0 ? 'vs last quarter' : 'no trades'}</span></div>
            </div>
          </div>

          <div className="gma-kpi-card purple-card">
            <div className="gma-kpi-icon purple"><Users size={24} /></div>
            <div className="gma-kpi-content">
              <h3>Active Members</h3>
              <div className="gma-kpi-val">{companiesCount > 0 ? totalMembers.toLocaleString('en-IN') : '0'}</div>
              <div className="gma-kpi-trend positive">{companiesCount > 0 ? '↑ +8%' : '-'} <span className="subtext">{companiesCount > 0 ? 'vs last quarter' : 'no members'}</span></div>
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
              <div className="gma-kpi-trend positive">{companiesCount > 0 ? '↑ +5%' : '-'} <span className="subtext">{companiesCount > 0 ? 'vs last quarter' : 'no activity'}</span></div>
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

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
              No market activity trend available
            </div>
          </div>

          {/* Donut Chart */}
          <div className="gma-chart-card">
            <div className="gma-card-title-row">
              <div className="gma-card-title">
                <PieChart size={18} className="icon-blue" />
                Sector-wise Trade Distribution
              </div>
              <select className="gma-select-small"><option>By Sector</option></select>
            </div>

            {marketList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px' }}>
                {Object.entries(
                  marketList.reduce((acc: Record<string, number>, curr: any) => {
                    const sec = curr.sector || curr.name || 'Other';
                    acc[sec] = (acc[sec] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([sec, count], idx) => {
                  const pct = Math.round((count / marketList.length) * 100);
                  return (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                      <span style={{ color: '#334155' }}>{sec}</span>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{count} ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No sector trade distribution available
              </div>
            )}
          </div>
        </div>

        {/* Main Table */}
        <div className="gma-table-card">
          <div className="gma-table-header">
            <div className="gma-card-title">
              <Building2 size={18} className="icon-blue" />
              Recent Market Activity (All Companies)
            </div>
            <div className="gma-filters">
              <div className="gma-search">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  placeholder="Search trades, companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select className="gma-select" value={sectorFilter} onChange={e => setSectorFilter(e.target.value)}>
                <option>All Sectors</option>
              </select>
              <select className="gma-select"><option>All Companies</option></select>
              <button className="gma-btn-export">
                <Download size={16} /> Export
              </button>
            </div>
          </div>

          <div className="gma-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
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
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No market activities found</td></tr>
                ) : filteredData.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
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
                      <span className={`gma-status-badge ${row.statusClass}`}>
                        <span className="dot"></span> {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="gma-actions">
                        <button><Eye size={16} /></button>
                        <button><MoreVertical size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gma-pagination-info">
            <span>Showing 1 to {filteredData.length} of 1,248 trades</span>
            <div className="gma-pagination-controls">
              <button className="page-btn disabled">&lt;</button>
              <button className="page-btn active">1</button>
              <button className="page-btn">2</button>
              <button className="page-btn">3</button>
              <button className="page-btn">4</button>
              <button className="page-btn">5</button>
              <span>...</span>
              <button className="page-btn">125</button>
              <button className="page-btn">&gt;</button>
            </div>
          </div>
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
              <div className="top-comp-row">
                <span className="rank">1</span>
                <div className="comp-avatar" style={{ background: '#eff6ff', color: '#3b82f6' }}>AT</div>
                <span className="comp-name">Atirath Traders</span>
                <div className="comp-bar-track"><div className="comp-bar-fill" style={{ width: '80%', background: '#3b82f6' }}></div></div>
                <span className="comp-val">47.4 Cr</span>
              </div>
              <div className="top-comp-row">
                <span className="rank">2</span>
                <div className="comp-avatar" style={{ background: '#eff6ff', color: '#3b82f6' }}>AH</div>
                <span className="comp-name">Atirath Holdings</span>
                <div className="comp-bar-track"><div className="comp-bar-fill" style={{ width: '55%', background: '#2dd4bf' }}></div></div>
                <span className="comp-val">30.6 Cr</span>
              </div>
              <div className="top-comp-row">
                <span className="rank">3</span>
                <div className="comp-avatar" style={{ background: '#fef2f2', color: '#ef4444' }}>AT</div>
                <span className="comp-name">Atirath Technologies</span>
                <div className="comp-bar-track"><div className="comp-bar-fill" style={{ width: '40%', background: '#f87171' }}></div></div>
                <span className="comp-val">23.9 Cr</span>
              </div>
              <div className="top-comp-row">
                <span className="rank">4</span>
                <div className="comp-avatar" style={{ background: '#f0fdf4', color: '#22c55e' }}>FV</div>
                <span className="comp-name">Farm Vantara</span>
                <div className="comp-bar-track"><div className="comp-bar-fill" style={{ width: '30%', background: '#c084fc' }}></div></div>
                <span className="comp-val">16.0 Cr</span>
              </div>
              <div className="top-comp-row">
                <span className="rank">5</span>
                <div className="comp-avatar" style={{ background: '#fffbeb', color: '#f59e0b' }}>GE</div>
                <span className="comp-name">Goeazymart</span>
                <div className="comp-bar-track"><div className="comp-bar-fill" style={{ width: '22%', background: '#fcd34d' }}></div></div>
                <span className="comp-val">12.0 Cr</span>
              </div>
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
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#22c55e', background: '#dcfce7' }}><ArrowUpRight size={16} /></div>
                <div className="insight-text">Trade volume increased by 18% compared to last quarter</div>
              </div>
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#3b82f6', background: '#dbeafe' }}><BarChart3 size={16} /></div>
                <div className="insight-text">Atirath Traders accounts for 33.2% of total trade value</div>
              </div>
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#a855f7', background: '#f3e8ff' }}><Users size={16} /></div>
                <div className="insight-text">1,248 total trades executed across 6 companies</div>
              </div>
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#f59e0b', background: '#fef3c7' }}><Clock size={16} /></div>
                <div className="insight-text">Average settlement time: 1.2 days</div>
              </div>
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#ef4444', background: '#fee2e2' }}><AlertTriangle size={16} /></div>
                <div className="insight-text">3 trades pending approval</div>
              </div>
              <div className="insight-item">
                <div className="insight-icon" style={{ color: '#16a34a', background: '#dcfce7' }}><ShieldCheck size={16} /></div>
                <div className="insight-text">No unusual market activity detected</div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default GroupMarketActivity;
