import React, { useState, useEffect } from 'react';
import {
  Building2, Users, Coins, TrendingUp, Search, Download,
  Eye, MoreVertical, Calendar, BarChart3, Database,
  Briefcase, Activity, Target
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupShareCapital.css';

const GroupShareCapital = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const [capitalList, setCapitalList] = useState<any[]>([]);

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
    return (item.name || '').toLowerCase().includes(q) || (item.sector || '').toLowerCase().includes(q);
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
          <div className="sc-header-right">
            <div className="sc-date-filter">
              <Calendar size={16} />
              <span>Today, 16 Sep 2026</span>
              <MoreVertical size={16} />
            </div>
          </div>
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
            <div className="sc-card-title">
              <Briefcase size={18} className="icon-blue" />
              Share Capital Structure (Group)
            </div>
            {capitalList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 16px', color: '#64748b', fontSize: '13px' }}>
                No share capital structure data available
              </div>
            ) : (
              <div className="sc-donut-content" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {capitalList.map((c: any, idx: number) => {
                    const pct = totalAuth > 0 ? ((c.authorized / totalAuth) * 100).toFixed(1) : '0';
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span style={{ color: '#334155' }}>{c.name}</span>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{pct}% (₹ {Number(c.authorized).toFixed(1)} Cr)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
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

        {/* Table Area */}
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
              <select className="sc-select">
                <option>All Sectors</option>
              </select>
              <button className="sc-btn-export">
                <Download size={16} /> Export
              </button>
            </div>
          </div>
          <div className="sc-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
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
                ) : filteredData.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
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
                        <button><Eye size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
