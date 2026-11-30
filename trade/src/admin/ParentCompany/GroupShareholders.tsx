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
            <div className="sh-date-filter">
              <Calendar size={16} />
              <span>Today, 16 Sep 2026</span>
              <MoreVertical size={16} />
            </div>
            <button className="sh-add-btn">
              <Plus size={16} /> Add Shareholder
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
            <div className="sh-donut-content">
              {totalShareholders === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b', fontSize: '13px' }}>
                  No shareholder distribution data available
                </div>
              ) : (
                <>
                  <div className="sh-donut-wrapper">
                    <div className="sh-donut" style={{ background: 'conic-gradient(#3b82f6 0% 71.5%, #a855f7 71.5% 92%, #22c55e 92% 95.8%, #facc15 95.8% 100%)' }}>
                      <div className="sh-donut-inner">
                        <span className="sh-donut-val">{totalShareholders}</span>
                        <span className="sh-donut-label">Total Shareholders</span>
                      </div>
                    </div>
                  </div>
                  <div className="sh-donut-legend">
                    <div className="sh-legend-item"><span className="dot" style={{ background: '#3b82f6' }}></span> Individual <span className="val">{indCount}</span></div>
                    <div className="sh-legend-item"><span className="dot" style={{ background: '#a855f7' }}></span> Institutional <span className="val">{instCount}</span></div>
                    <div className="sh-legend-item"><span className="dot" style={{ background: '#22c55e' }}></span> Promoter <span className="val">{promCount}</span></div>
                    <div className="sh-legend-item"><span className="dot" style={{ background: '#facc15' }}></span> Foreign <span className="val">{forCount}</span></div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Horizontal Bar Chart */}
          <div className="sh-chart-card">
            <div className="sh-card-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} className="icon-blue" />
                Top Shareholders by Shareholding
              </div>
              <select className="sh-select-small"><option>Top 10</option></select>
            </div>
            <div className="sh-hbar-content">
              {totalShareholders === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b', fontSize: '13px' }}>
                  No top shareholders data available
                </div>
              ) : (
                <>
                  <div className="hbar-row">
                    <div className="hbar-label">Atirath Holdings (Promoter)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '24%', background: '#3b82f6' }}></div></div>
                    <div className="hbar-val">24.0%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Ramesh Kumar (Individual)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '8.5%', background: '#2dd4bf' }}></div></div>
                    <div className="hbar-val">8.5%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Global Renewables Ltd (Institutional)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '6.2%', background: '#c084fc' }}></div></div>
                    <div className="hbar-val">6.2%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Priya Verma (Individual)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '5.8%', background: '#fcd34d' }}></div></div>
                    <div className="hbar-val">5.8%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Sunrise Capital (Foreign)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '4.6%', background: '#f87171' }}></div></div>
                    <div className="hbar-val">4.6%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Vikram Shah (Individual)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '3.9%', background: '#93c5fd' }}></div></div>
                    <div className="hbar-val">3.9%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Sustainable Growth Fund (Institutional)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '3.4%', background: '#86efac' }}></div></div>
                    <div className="hbar-val">3.4%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Meera Reddy (Individual)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '3.1%', background: '#a7f3d0' }}></div></div>
                    <div className="hbar-val">3.1%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Atirath Family Trust (Promoter)</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '2.8%', background: '#fde047' }}></div></div>
                    <div className="hbar-val">2.8%</div>
                  </div>
                  <div className="hbar-row">
                    <div className="hbar-label">Others</div>
                    <div className="hbar-track"><div className="hbar-fill" style={{ width: '41.7%', background: '#e2e8f0' }}></div></div>
                    <div className="hbar-val">41.7%</div>
                  </div>
                </>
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
                  <th>#</th>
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
                {filteredData.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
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
          <div className="sh-pagination-info">
            <span>Showing 1 to {filteredData.length} of 1,248 shareholders</span>
            <div className="sh-pagination-controls">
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

      </div>
    </div>
  );
};

export default GroupShareholders;
