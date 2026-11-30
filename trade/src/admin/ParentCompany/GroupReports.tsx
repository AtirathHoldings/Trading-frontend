import React, { useState, useEffect } from 'react';
import {
  Building2,
  IndianRupee,
  PieChart,
  Users,
  Calendar,
  ChevronDown,
  Download,
  BarChart2,
  Check
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupReports.css';

interface CompanyPerformance {
  id: number;
  companyName: string;
  sector: string;
  investment: number;
  revenue: number;
  profit: number;
  employees: number;
  growth: string;
  status: string;
}

export default function GroupReports() {
  const [selectedCompany, setSelectedCompany] = useState<string>('All Group Companies');
  const [trendRange, setTrendRange] = useState<string>('6M');
  const [empFilter, setEmpFilter] = useState<string>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [companiesList, setCompaniesList] = useState<CompanyPerformance[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getReports(undefined, selectedCompany).then((data: any) => {
      const items = data?.companyPerformance || data?.companies || [];
      if (isMounted && Array.isArray(items) && items.length > 0) {
        const mapped = items.map((c: any, idx: number) => ({
          id: c.id || c.number || idx + 1,
          companyName: c.companyName || '',
          sector: c.sector || '',
          investment: typeof c.investmentCr === 'number' ? c.investmentCr : (parseFloat(c.investmentCr || c.investment) || 0),
          revenue: typeof c.revenueCr === 'number' ? c.revenueCr : (parseFloat(c.revenueCr || c.revenue) || 0),
          profit: typeof c.profitCr === 'number' ? c.profitCr : (parseFloat(c.profitCr || c.profit) || 0),
          employees: c.employees || 0,
          growth: c.growthYoY || c.growth || '+0%',
          status: c.status || 'Active'
        }));
        setCompaniesList(mapped);
      }
    }).catch(() => {
      if (isMounted) setCompaniesList([]);
    });
    return () => { isMounted = false; };
  }, [selectedCompany, trendRange]);

  const totalCompanies = companiesList.length;
  const totalInvestment = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.investment || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalRevenue = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.revenue || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalProfit = companiesList.reduce((acc, c) => acc + (parseFloat(String(c.profit || '').replace(/[^0-9.]/g, '')) || 0), 0);
  const totalEmployees = companiesList.reduce((acc, c) => acc + (Number(c.employees) || 0), 0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleExport = () => {
    showToast('Exporting Group Consolidated Report (PDF/Excel)...');
  };

  return (
    <div className="grp-page-container">
      <Header
        placeholder="Search companies, subsidiaries, trades, members, reports..."
        userSubtitle="Parent Company Admin"
      />

      <div className="grp-page-content">
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '10px 18px',
            borderRadius: '8px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.2s ease-in-out'
          }}>
            <Check size={14} color="#10b981" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="grp-header-section">
          <div className="grp-title-area">
            <h1 className="grp-page-title">Group Reports</h1>
            <p className="grp-page-subtitle">
              Consolidated view of all group companies, financials, operations and investment activities.
            </p>
          </div>

          <div className="grp-header-actions">
            {/* Date Range Selector */}
            <button
              type="button"
              className="grp-select-btn"
              onClick={() => showToast('Date range selected: 01 Apr 2026 - 16 Sep 2026')}
            >
              <Calendar size={13} color="#475569" />
              <span>01 Apr 2026 - 16 Sep 2026</span>
              <ChevronDown size={13} />
            </button>

            {/* Company Dropdown */}
            <select
              className="grp-select-btn"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                showToast(`Filtered by ${e.target.value}`);
              }}
              style={{ outline: 'none' }}
            >
              <option value="All Group Companies">All Group Companies</option>
              <option value="Atirath Holdings">Atirath Holdings</option>
              <option value="Atirath Traders">Atirath Traders</option>
              <option value="Atirath Technologies">Atirath Technologies</option>
              <option value="Farm Vantara">Farm Vantara</option>
              <option value="Goeazymart">Goeazymart</option>
              <option value="Tri Energy Battery">Tri Energy Battery</option>
              <option value="CS INTERIO">CS INTERIO</option>
              <option value="Royal One Heating">Royal One Heating</option>
            </select>

            {/* Export Report Button */}
            <button
              type="button"
              className="grp-export-btn"
              onClick={handleExport}
            >
              <Download size={14} />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Row 1: Top 5 KPI Summary Cards */}
        <div className="grp-kpi-grid">
          {/* Card 1: Total Group Companies */}
          <div className="grp-kpi-card blue">
            <div className="grp-kpi-icon-wrap blue">
              <Building2 size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Group Companies</span>
              <span className="grp-kpi-value">{totalCompanies}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">{totalCompanies > 0 ? '↑ +14%' : '-'}</span>
                <span className="grp-trend-sub">{totalCompanies > 0 ? 'vs last quarter' : 'no companies'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Investment Value */}
          <div className="grp-kpi-card green">
            <div className="grp-kpi-icon-wrap green">
              <IndianRupee size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Investment Value</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalInvestment.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">{totalCompanies > 0 ? '↑ +22%' : '-'}</span>
                <span className="grp-trend-sub">{totalCompanies > 0 ? 'vs last quarter' : 'no investment'}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Revenue (YTD) */}
          <div className="grp-kpi-card orange">
            <div className="grp-kpi-icon-wrap orange">
              <BarChart2 size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Revenue (YTD)</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalRevenue.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">{totalCompanies > 0 ? '↑ +18%' : '-'}</span>
                <span className="grp-trend-sub">{totalCompanies > 0 ? 'vs last quarter' : 'no revenue'}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Total Profit (YTD) */}
          <div className="grp-kpi-card purple">
            <div className="grp-kpi-icon-wrap purple">
              <PieChart size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Profit (YTD)</span>
              <span className="grp-kpi-value">{totalCompanies > 0 ? `₹ ${totalProfit.toFixed(1)} Cr` : '₹ 0.0 Cr'}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">{totalCompanies > 0 ? '↑ +26%' : '-'}</span>
                <span className="grp-trend-sub">{totalCompanies > 0 ? 'vs last quarter' : 'no profit'}</span>
              </div>
            </div>
          </div>

          {/* Card 5: Total Employees */}
          <div className="grp-kpi-card red">
            <div className="grp-kpi-icon-wrap red">
              <Users size={17} strokeWidth={2.2} />
            </div>
            <div className="grp-kpi-info">
              <span className="grp-kpi-title">Total Employees</span>
              <span className="grp-kpi-value">{totalEmployees}</span>
              <div className="grp-kpi-trend">
                <span className="grp-trend-val up">{totalEmployees > 0 ? '↑ +12%' : '-'}</span>
                <span className="grp-trend-sub">{totalEmployees > 0 ? 'vs last quarter' : 'no employees'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Two Charts Grid */}
        <div className="grp-row2-grid">
          {/* Chart 1: Revenue, Profit & Investment Trend */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Revenue, Profit &amp; Investment Trend</span>
              </div>

              <div className="grp-trend-header-right">
                <div className="grp-trend-legend">
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#3b82f6' }}></span>
                    <span>Revenue</span>
                  </div>
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#10b981' }}></span>
                    <span>Profit</span>
                  </div>
                  <div className="grp-trend-legend-item">
                    <span className="grp-legend-box" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span>Investment</span>
                  </div>
                </div>

                <select
                  className="grp-select-btn"
                  style={{ padding: '3px 8px', fontSize: '10px' }}
                  value={trendRange}
                  onChange={(e) => setTrendRange(e.target.value)}
                >
                  <option value="Last 6 Months">Last 6 Months</option>
                  <option value="Last 1 Year">Last 1 Year</option>
                  <option value="Year to Date">Year to Date</option>
                </select>
              </div>
            </div>

            <div className="grp-combo-chart-wrap">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No financial trend data available
              </div>
            </div>
          </div>

          {/* Chart 2: Segment-wise Investment Distribution */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Segment-wise Investment Distribution</span>
              </div>
            </div>

            {companiesList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px' }}>
                {Object.entries(
                  companiesList.reduce((acc: Record<string, number>, curr: any) => {
                    const sec = curr.sector || 'Other';
                    acc[sec] = (acc[sec] || 0) + (parseFloat(String(curr.investment || 0).replace(/[^0-9.]/g, '')) || 1);
                    return acc;
                  }, {})
                ).map(([sec, val], idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                    <span style={{ color: '#334155' }}>{sec}</span>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>₹ {Number(val).toFixed(1)} Cr</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No segment investment data available
              </div>
            )}
          </div>
        </div>

        {/* Row 3: Table + Pie Chart Grid */}
        <div className="grp-row3-grid">
          {/* Table: Group Companies Performance */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <Building2 size={15} color="#2563eb" />
                <span>Group Companies Performance</span>
              </div>
            </div>

            <div className="grp-table-wrap">
              <table className="grp-table">
                <thead>
                  <tr>
                    <th style={{ width: '22px' }}>#</th>
                    <th>Company Name</th>
                    <th>Sector</th>
                    <th>Investment (₹ Cr)</th>
                    <th>Revenue (₹ Cr)</th>
                    <th>Profit (₹ Cr)</th>
                    <th>Employees</th>
                    <th>Growth (YoY)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(companiesList || []).length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>No company reports found</td></tr>
                  ) : (companiesList || []).map(c => (
                    <tr key={c.id}>
                      <td style={{ color: '#64748b' }}>{c.id}</td>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{c.companyName}</td>
                      <td style={{ color: '#475569' }}>{c.sector}</td>
                      <td>{(Number(c.investment) || 0).toFixed(1)}</td>
                      <td>{(Number(c.revenue) || 0).toFixed(1)}</td>
                      <td>{(Number(c.profit) || 0).toFixed(1)}</td>
                      <td>{c.employees}</td>
                      <td><span className="grp-trend-up">{c.growth}</span></td>
                      <td><span className="grp-pill-active">Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pie Chart: Revenue Contribution by Company */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Revenue Contribution by Company</span>
              </div>
            </div>

            <div className="grp-pie-wrapper">
              {companiesList.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', width: '100%' }}>
                  {companiesList.map((comp: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                      <span style={{ color: '#334155' }}>{comp.name}</span>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{comp.revenue ? `₹ ${comp.revenue} Cr` : '-'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px', width: '100%' }}>
                  No revenue contribution data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 4: Bottom 3 Cards Grid */}
        <div className="grp-row4-grid">
          {/* Card 1: Key Financial Metrics (Group Level) */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Key Financial Metrics (Group Level)</span>
              </div>
            </div>

            <table className="grp-metric-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Current Period</th>
                  <th>Previous Period</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Total Revenue', cur: totalRevenue > 0 ? `${totalRevenue.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Profit', cur: totalProfit > 0 ? `${totalProfit.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Investment', cur: totalInvestment > 0 ? `${totalInvestment.toFixed(1)} Cr` : '-', prev: '-', chg: '-' },
                  { name: 'Total Employees', cur: totalEmployees > 0 ? String(totalEmployees) : '-', prev: '-', chg: '-' }
                ].map((m, idx) => (
                  <tr key={idx}>
                    <td style={{ color: '#475569', fontWeight: 500 }}>{m.name}</td>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{m.cur}</td>
                    <td style={{ color: '#64748b' }}>{m.prev}</td>
                    <td><span className="grp-trend-up">{m.chg}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 2: Employee Distribution */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <Users size={15} color="#2563eb" />
                <span>Employee Distribution</span>
              </div>

              <select
                className="grp-select-btn"
                style={{ padding: '2px 6px', fontSize: '10px' }}
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value)}
              >
                <option value="All Companies">All Companies</option>
                <option value="Core Subsidiaries">Core Subsidiaries</option>
              </select>
            </div>

            <div className="grp-emp-chart-wrap">
              {companiesList.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', width: '100%' }}>
                  {companiesList.map((comp: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                      <span style={{ color: '#334155' }}>{comp.name}</span>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{comp.employees || comp.headcount || '-'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '160px', color: '#64748b', fontSize: '13px', width: '100%' }}>
                  No employee headcount data available
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Top Performing Companies (Profit Growth) */}
          <div className="grp-card">
            <div className="grp-card-header">
              <div className="grp-card-title">
                <BarChart2 size={15} color="#2563eb" />
                <span>Top Performing Companies</span>
              </div>
            </div>

            <table className="grp-perf-table">
              <thead>
                <tr>
                  <th style={{ width: '22px' }}>#</th>
                  <th>Company</th>
                  <th>Profit (₹ Cr)</th>
                  <th>Revenue (₹ Cr)</th>
                </tr>
              </thead>
              <tbody>
                {companiesList.length > 0 ? (
                  companiesList.slice(0, 5).map((c: any, idx: number) => (
                    <tr key={c.id || idx}>
                      <td style={{ color: '#64748b' }}>{idx + 1}</td>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{c.name}</td>
                      <td>{c.profit || '-'}</td>
                      <td>{c.revenue || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                      No performance data found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
