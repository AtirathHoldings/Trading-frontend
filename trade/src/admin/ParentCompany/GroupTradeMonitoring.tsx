import React, { useState, useEffect } from 'react';
import {
  RefreshCcw, IndianRupee, Users, Building2, Clock, Calendar, ChevronDown,
  Search, Download, Eye, Filter, AlertTriangle, ShieldCheck,
  ArrowUpRight, BarChart3, FileCheck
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
            <div className="gtm-date-filter">
              <Calendar size={16} />
              <span>01 Sep 2026 - 16 Sep 2026</span>
              <ChevronDown size={16} />
            </div>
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
              <div className="gtm-kpi-trend positive">{totalTrades > 0 ? '↑ +12%' : '-'} <span className="subtext">{totalTrades > 0 ? 'vs last quarter' : 'no trades'}</span></div>
            </div>
          </div>

          <div className="gtm-kpi-card orange-card">
            <div className="gtm-kpi-icon orange"><IndianRupee size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Total Trade Value</h3>
              <div className="gtm-kpi-val">
                {totalTrades > 0 ? (totalTradeVal >= 10000000 ? `₹ ${(totalTradeVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalTradeVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </div>
              <div className="gtm-kpi-trend positive">{totalTrades > 0 ? '↑ +18%' : '-'} <span className="subtext">{totalTrades > 0 ? 'vs last quarter' : 'no trades'}</span></div>
            </div>
          </div>

          <div className="gtm-kpi-card purple-card">
            <div className="gtm-kpi-icon purple"><Users size={24} /></div>
            <div className="gtm-kpi-content">
              <h3>Active Traders</h3>
              <div className="gtm-kpi-val">{activeTraders}</div>
              <div className="gtm-kpi-trend positive">{activeTraders > 0 ? '↑ +8%' : '-'} <span className="subtext">{activeTraders > 0 ? 'vs last quarter' : 'no traders'}</span></div>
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
              <div className="gtm-kpi-val">{totalTrades > 0 ? '1.2 Days' : '-'}</div>
              <div className="gtm-kpi-trend positive">{totalTrades > 0 ? '↓ -28%' : '-'} <span className="subtext">{totalTrades > 0 ? 'vs last quarter' : 'no activity'}</span></div>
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

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
              No trade trend data available
            </div>
          </div>

          {/* Donut Chart */}
          <div className="gtm-chart-card">
            <div className="gtm-card-title-row">
              <div className="gtm-card-title">
                <Building2 size={18} className="icon-blue" />
                Trade Distribution by Sector
              </div>
              <select className="gtm-select-small"><option>By Sector</option></select>
            </div>

            {tradesList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px' }}>
                {Object.entries(
                  tradesList.reduce((acc: Record<string, number>, curr: any) => {
                    const sec = curr.sector || curr.company || 'Other';
                    acc[sec] = (acc[sec] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([sec, count], idx) => {
                  const pct = Math.round((count / tradesList.length) * 100);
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
                <option value="Atirath Traders">Atirath Traders</option>
                <option value="Atirath Holdings">Atirath Holdings</option>
                <option value="Atirath Technologies">Atirath Technologies</option>
                <option value="Farm Vantara">Farm Vantara</option>
                <option value="Goeazymart">Goeazymart</option>
                <option value="Tri Energy Battery">Tri Energy Battery</option>
              </select>
              <select className="gtm-select" value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
                <option value="All Sectors">All Sectors</option>
                <option value="Trading">Trading</option>
                <option value="Renewable Energy">Renewable Energy</option>
                <option value="Technology">Technology</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Retail">Retail</option>
                <option value="Energy Storage">Energy Storage</option>
              </select>
              <select className="gtm-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="All Trade Types">All Trade Types</option>
                <option value="Buy">Buy</option>
                <option value="Sell">Sell</option>
              </select>
              <button className="gtm-btn-outline" onClick={() => { setSearchTerm(''); setCompanyFilter('All Companies'); setSectorFilter('All Sectors'); setTypeFilter('All Trade Types'); }}>
                <Filter size={16} /> Filters
              </button>
            </div>
          </div>

          <div className="gtm-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trade ID</th>
                  <th>Date & Time</th>
                  <th>Buyer</th>
                  <th>Seller</th>
                  <th>Company</th>
                  <th>Security</th>
                  <th>Quantity</th>
                  <th>Price (₹)</th>
                  <th>Trade Value (₹)</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Settlement Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrades.length === 0 ? (
                  <tr>
                    <td colSpan={14} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                      No trades found matching the criteria.
                    </td>
                  </tr>
                ) : filteredTrades.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
                    <td>{row.tradeId}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{row.date}</td>
                    <td>{row.buyer}</td>
                    <td>{row.seller}</td>
                    <td>{row.company}</td>
                    <td>{row.security}</td>
                    <td>{row.qty}</td>
                    <td>{row.price}</td>
                    <td>{row.tradeVal}</td>
                    <td><span className={`gtm-type-badge ${row.typeClass}`}>{row.type}</span></td>
                    <td>
                      <span className={`gtm-status-badge ${row.statusClass}`}>
                        <span className="dot"></span> {row.status}
                      </span>
                    </td>
                    <td>{row.settleDate}</td>
                    <td>
                      <div className="gtm-actions">
                        <button><Eye size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gtm-pagination-info">
            <span>Showing {filteredTrades.length === 0 ? 0 : 1} to {filteredTrades.length} of {tradesList.length} trades</span>
            <div className="gtm-pagination-controls" style={{ marginLeft: 'auto' }}>
              <button className="page-btn disabled">&lt;</button>
              <button className="page-btn active">1</button>
              <button className="page-btn">2</button>
              <button className="page-btn">3</button>
              <button className="page-btn">4</button>
              <button className="page-btn">5</button>
              <span>...</span>
              <button className="page-btn">156</button>
              <button className="page-btn">&gt;</button>
            </div>
          </div>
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
