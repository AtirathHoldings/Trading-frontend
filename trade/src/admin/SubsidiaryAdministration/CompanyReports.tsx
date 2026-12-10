import React, { useState, useEffect } from 'react';
import { 
  BarChart2, 
  Calendar, 
  ChevronDown, 
  ChevronRight, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Filter, 
  Layers, 
  MoreVertical, 
  PieChart, 
  Plus, 
  Search, 
  ShieldCheck, 
  Star, 
  TrendingUp, 
  Users, 
  X, 
  Building2, 
  ArrowLeftRight, 
  Factory, 
  Zap, 
  Clock, 
  Check, 
  AlertCircle
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyReports.css';

interface ReportItem {
  id: number;
  name: string;
  category: 'Finance' | 'Shareholding' | 'Transactions' | 'Projects' | 'Plants' | 'HR' | 'Audit';
  description: string;
  lastGenerated: string;
  formats: ('PDF' | 'Excel')[];
}

const CompanyReports: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [activeCategoryTab, setActiveCategoryTab] = useState('Overview');
  const [activeSubTab, setActiveSubTab] = useState<'Available' | 'Scheduled'>('Available');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New report form state
  const [newReportName, setNewReportName] = useState('');
  const [newReportCategory, setNewReportCategory] = useState('Finance');
  const [newReportFormat, setNewReportFormat] = useState<'PDF' | 'Excel'>('PDF');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const [reportsList, setReportsList] = useState<ReportItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    adminSubsidiaryApi.getCompanyReports(selectedSubsidiary).then((data: any) => {
      const items = data?.availableReports || data?.reports || [];
      if (isMounted && Array.isArray(items)) {
        const mapped = items.map((r: any, idx: number) => ({
          id: r.number || idx + 1,
          name: r.reportName || r.name || '',
          category: r.category || 'Finance',
          description: r.description || '',
          lastGenerated: r.lastGenerated || '',
          formats: r.formats || ['PDF', 'Excel']
        }));
        setReportsList(mapped);
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  // Filter logic
  const filteredReports = (reportsList || []).filter((r) => {
    const q = (searchQuery || '').toLowerCase();
    const name = (r.name || '').toLowerCase();
    const desc = (r.description || '').toLowerCase();
    const cat = (r.category || '').toLowerCase();
    const matchesSearch = name.includes(q) || desc.includes(q) || cat.includes(q);

    if (!matchesSearch) return false;

    if (selectedCategory !== 'All Categories' && r.category !== selectedCategory) {
      return false;
    }

    if (activeCategoryTab !== 'Overview' && r.category !== activeCategoryTab) {
      // In overview show all, otherwise filter by category tab
      return false;
    }

    return true;
  });

  const handleGenerateReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportName.trim()) return;

    const newReport: ReportItem = {
      id: Date.now(),
      name: newReportName,
      category: newReportCategory as any,
      description: `Comprehensive ${newReportCategory.toLowerCase()} summary for Atirath Holdings.`,
      lastGenerated: 'Just now',
      formats: ['PDF', 'Excel']
    };

    setReportsList([newReport, ...reportsList]);
    setIsGenerateModalOpen(false);
    setNewReportName('');
    showToast(`Report "${newReportName}" generated successfully!`);
  };

  return (
    <div className="crp-container">
      <Header />

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 70,
          right: 20,
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '10px 16px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          fontWeight: 500
        }}>
          <Check size={16} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="crp-content">
        {/* Header Row */}
        <div className="crp-header-row">
          <div className="crp-title-area">
            <h1>Company Reports</h1>
            <p>View and generate comprehensive reports for Atirath Holdings.</p>
          </div>

          <div className="crp-actions-area">
            <button className="crp-select-btn" type="button">
              <span>{selectedSubsidiary}</span>
              <ChevronDown size={14} />
            </button>

            <button className="crp-date-btn" type="button">
              <Calendar size={13} color="#475569" />
              <span>01 Apr 2026 - 30 Sep 2026</span>
              <ChevronDown size={13} />
            </button>

            <button 
              className="crp-btn-generate" 
              type="button"
              onClick={() => setIsGenerateModalOpen(true)}
            >
              <Plus size={15} />
              <span>Generate Report</span>
            </button>
          </div>
        </div>

        {/* Top 4 KPI Cards */}
        <div className="crp-kpi-grid">
          {/* Card 1: Total Subsidiaries */}
          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box blue">
              <Building2 size={22} strokeWidth={2.2} />
            </div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Total Subsidiaries</span>
              <span className="crp-kpi-value">5</span>
              <div className="crp-kpi-trend">
                <span className="crp-trend-val">↑ +25%</span>
                <span className="crp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Share Capital */}
          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box green">
              <span style={{ fontSize: '20px', fontWeight: 800 }}>₹</span>
            </div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Total Share Capital</span>
              <span className="crp-kpi-value">₹ 500.00 Cr</span>
              <div className="crp-kpi-trend">
                <span className="crp-trend-val">↑ +18%</span>
                <span className="crp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Investments */}
          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box purple">
              <TrendingUp size={22} strokeWidth={2.2} />
            </div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Total Investments</span>
              <span className="crp-kpi-value">₹ 320.00 Cr</span>
              <div className="crp-kpi-trend">
                <span className="crp-trend-val">↑ +32%</span>
                <span className="crp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>

          {/* Card 4: Total Assets */}
          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box orange">
              <PieChart size={22} strokeWidth={2.2} />
            </div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Total Assets (Consolidated)</span>
              <span className="crp-kpi-value">₹ 780.00 Cr</span>
              <div className="crp-kpi-trend">
                <span className="crp-trend-val">↑ +28%</span>
                <span className="crp-trend-sub">vs last quarter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Navigation Bar */}
        <div className="crp-category-bar">
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Overview' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Overview')}
          >
            <BarChart2 size={13} />
            <span>Overview</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Finance' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Finance')}
          >
            <FileSpreadsheet size={13} />
            <span>Finance</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Shareholding' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Shareholding')}
          >
            <PieChart size={13} />
            <span>Shareholding</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Transactions' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Transactions')}
          >
            <ArrowLeftRight size={13} />
            <span>Transactions</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Projects' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Projects')}
          >
            <Layers size={13} />
            <span>Projects</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Plants' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Plants')}
          >
            <Factory size={13} />
            <span>Plants</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Employees' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Employees')}
          >
            <Users size={13} />
            <span>Employees</span>
          </button>
          <button 
            className={`crp-cat-btn ${activeCategoryTab === 'Audit & Compliance' ? 'active' : ''}`}
            onClick={() => setActiveCategoryTab('Audit & Compliance')}
          >
            <ShieldCheck size={13} />
            <span>Audit & Compliance</span>
          </button>
        </div>

        {/* Middle 3 Analytics Charts */}
        <div className="crp-charts-grid">
          {/* Chart 1: Subsidiary-wise Investment */}
          <div className="crp-chart-card">
            <div className="crp-chart-header">
              <div className="crp-chart-title-left">
                <BarChart2 size={15} className="crp-chart-icon" />
                <h3>Subsidiary-wise Investment</h3>
              </div>
            </div>

            <div className="crp-barchart-container">
              <div className="crp-chart-y-axis-label">Amount (₹ Cr)</div>

              <div className="crp-bar-plot-area">
                <div className="crp-y-ticks">
                  <span>200</span>
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>

                <div className="crp-y-grid-lines">
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                </div>

                <div className="crp-bars-flex">
                  {/* Bar 1: Atirath Holdings */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">200</span>
                    <div className="crp-bar-rect" style={{ height: '100%', backgroundColor: '#2563eb' }}></div>
                  </div>
                  {/* Bar 2: Atirath Traders */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">120</span>
                    <div className="crp-bar-rect" style={{ height: '60%', backgroundColor: '#06b6d4' }}></div>
                  </div>
                  {/* Bar 3: Atirath Technologies */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">80</span>
                    <div className="crp-bar-rect" style={{ height: '40%', backgroundColor: '#f59e0b' }}></div>
                  </div>
                  {/* Bar 4: Farm Vantara */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">60</span>
                    <div className="crp-bar-rect" style={{ height: '30%', backgroundColor: '#8b5cf6' }}></div>
                  </div>
                  {/* Bar 5: Others */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">40</span>
                    <div className="crp-bar-rect" style={{ height: '20%', backgroundColor: '#60a5fa' }}></div>
                  </div>
                </div>
              </div>

              <div className="crp-x-labels">
                <span className="crp-x-label-item" title="Atirath Holdings">Atirath Holdings</span>
                <span className="crp-x-label-item" title="Atirath Traders">Atirath Traders</span>
                <span className="crp-x-label-item" title="Atirath Technologies">Atirath Technologies</span>
                <span className="crp-x-label-item" title="Farm Vantara">Farm Vantara</span>
                <span className="crp-x-label-item" title="Others">Others</span>
              </div>
            </div>
          </div>

          {/* Chart 2: Shareholding Distribution */}
          <div className="crp-chart-card">
            <div className="crp-chart-header">
              <div className="crp-chart-title-left">
                <PieChart size={15} className="crp-chart-icon" />
                <h3>Shareholding Distribution</h3>
              </div>
            </div>

            <div className="crp-donut-container">
              <div className="crp-donut-wrapper">
                <svg viewBox="0 0 100 100" width="140" height="140">
                  {/* Promoters: 60.0% */}
                  <circle cx="50" cy="50" r="36" fill="none" stroke="#2563eb" strokeWidth="15" pathLength="100" strokeDasharray="60 40" strokeDashoffset="25" />
                  {/* Strategic Investors: 20.0% (offset 25 - 60 = -35) */}
                  <circle cx="50" cy="50" r="36" fill="none" stroke="#10b981" strokeWidth="15" pathLength="100" strokeDasharray="20 80" strokeDashoffset="-35" />
                  {/* Financial Investors: 15.0% (offset -35 - 20 = -55) */}
                  <circle cx="50" cy="50" r="36" fill="none" stroke="#f59e0b" strokeWidth="15" pathLength="100" strokeDasharray="15 85" strokeDashoffset="-55" />
                  {/* Others: 5.0% (offset -55 - 15 = -70) */}
                  <circle cx="50" cy="50" r="36" fill="none" stroke="#a855f7" strokeWidth="15" pathLength="100" strokeDasharray="5 95" strokeDashoffset="-70" />
                </svg>

                <div className="crp-donut-center">
                  <span className="crp-donut-center-val">500 Cr</span>
                  <span className="crp-donut-center-sub">Total Share Capital</span>
                </div>
              </div>

              <div className="crp-donut-legend">
                <div className="crp-legend-item">
                  <div className="crp-legend-left">
                    <span className="crp-legend-dot" style={{ backgroundColor: '#2563eb' }}></span>
                    <span className="crp-legend-name">Promoters</span>
                  </div>
                  <span className="crp-legend-val">60.0%</span>
                </div>
                <div className="crp-legend-item">
                  <div className="crp-legend-left">
                    <span className="crp-legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                    <span className="crp-legend-name">Strategic Investors</span>
                  </div>
                  <span className="crp-legend-val">20.0%</span>
                </div>
                <div className="crp-legend-item">
                  <div className="crp-legend-left">
                    <span className="crp-legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                    <span className="crp-legend-name">Financial Investors</span>
                  </div>
                  <span className="crp-legend-val">15.0%</span>
                </div>
                <div className="crp-legend-item">
                  <div className="crp-legend-left">
                    <span className="crp-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>
                    <span className="crp-legend-name">Others</span>
                  </div>
                  <span className="crp-legend-val">5.0%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chart 3: Company Performance (Consolidated) */}
          <div className="crp-chart-card">
            <div className="crp-chart-header">
              <div className="crp-chart-title-left">
                <BarChart2 size={15} className="crp-chart-icon" />
                <h3>Company Performance (Consolidated)</h3>
              </div>

              <div className="crp-perf-legend">
                <div className="crp-perf-legend-item">
                  <span className="crp-perf-rect-icon"></span>
                  <span>Revenue (₹ Cr)</span>
                </div>
                <div className="crp-perf-legend-item">
                  <span className="crp-perf-line-icon"></span>
                  <span>EBITDA (₹ Cr)</span>
                </div>
              </div>
            </div>

            <div className="crp-barchart-container">
              <div className="crp-chart-y-axis-label">Amount (₹ Cr)</div>

              <div className="crp-bar-plot-area">
                <div className="crp-y-ticks">
                  <span>200</span>
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>

                <div className="crp-y-grid-lines">
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                  <div className="crp-y-grid-line"></div>
                </div>

                {/* Overlaid SVG Trend Line for EBITDA */}
                <svg 
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 2,
                    pointerEvents: 'none'
                  }}
                  viewBox="0 0 300 140"
                  preserveAspectRatio="none"
                >
                  {/* Line points: Apr(25, 98), May(75, 87), Jun(125, 73), Jul(175, 56), Aug(225, 42), Sep(275, 24) */}
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="25,98 75,87 125,73 175,56 225,42 275,24"
                  />
                  <circle cx="25" cy="98" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="75" cy="87" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="125" cy="73" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="175" cy="56" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="225" cy="42" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="275" cy="24" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                </svg>

                <div className="crp-bars-flex">
                  {/* Apr */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">60</span>
                    <div className="crp-bar-rect" style={{ height: '30%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                  {/* May */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">75</span>
                    <div className="crp-bar-rect" style={{ height: '37.5%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                  {/* Jun */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">95</span>
                    <div className="crp-bar-rect" style={{ height: '47.5%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                  {/* Jul */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">120</span>
                    <div className="crp-bar-rect" style={{ height: '60%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                  {/* Aug */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">140</span>
                    <div className="crp-bar-rect" style={{ height: '70%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                  {/* Sep */}
                  <div className="crp-bar-col">
                    <span className="crp-bar-val">165</span>
                    <div className="crp-bar-rect" style={{ height: '82.5%', backgroundColor: '#3b82f6' }}></div>
                  </div>
                </div>
              </div>

              <div className="crp-x-labels">
                <span className="crp-x-label-item">Apr</span>
                <span className="crp-x-label-item">May</span>
                <span className="crp-x-label-item">Jun</span>
                <span className="crp-x-label-item">Jul</span>
                <span className="crp-x-label-item">Aug</span>
                <span className="crp-x-label-item">Sep</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Split Grid */}
        <div className="crp-bottom-grid">
          {/* Left Side: Available Reports Table Card */}
          <div className="crp-table-card">
            {/* Table Header Bar */}
            <div className="crp-table-header-bar">
              <div className="crp-subtabs-group">
                <button 
                  className={`crp-subtab-btn ${activeSubTab === 'Available' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('Available')}
                >
                  Available Reports
                </button>
                <button 
                  className={`crp-subtab-btn ${activeSubTab === 'Scheduled' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('Scheduled')}
                >
                  <Clock size={12} />
                  <span>Scheduled Reports</span>
                </button>
              </div>

              <div className="crp-table-controls">
                <div className="crp-search-wrapper">
                  <Search size={12} color="#94a3b8" />
                  <input 
                    type="text" 
                    placeholder="Search reports..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <X size={11} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearchQuery('')} />
                  )}
                </div>

                <select 
                  className="crp-category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All Categories">All Categories</option>
                  <option value="Finance">Finance</option>
                  <option value="Shareholding">Shareholding</option>
                  <option value="Transactions">Transactions</option>
                  <option value="Projects">Projects</option>
                  <option value="Plants">Plants</option>
                  <option value="HR">HR</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="crp-table-wrapper">
              <table className="crp-table">
                <thead>
                  <tr>
                    <th style={{ width: '24px' }}>#</th>
                    <th>Report Name</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Last Generated</th>
                    <th>Format</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No reports found
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((item, idx) => (
                      <tr key={item.id}>
                        <td style={{ color: '#64748b' }}>{idx + 1}</td>
                        <td className="crp-report-name">{item.name}</td>
                        <td className="crp-cat-pill">{item.category}</td>
                        <td className="crp-desc-text" title={item.description}>{item.description}</td>
                        <td style={{ color: '#475569' }}>{item.lastGenerated}</td>
                        <td>
                          <div className="crp-format-pills">
                            {item.formats.includes('PDF') && (
                              <button 
                                className="crp-fmt-badge pdf" 
                                type="button"
                                onClick={() => showToast(`Downloading ${item.name} in PDF format...`)}
                              >
                                PDF
                              </button>
                            )}
                            {item.formats.includes('Excel') && (
                              <button 
                                className="crp-fmt-badge excel" 
                                type="button"
                                onClick={() => showToast(`Downloading ${item.name} in Excel format...`)}
                              >
                                Excel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="crp-table-footer">
              <div>
                Showing {filteredReports.length === 0 ? 0 : 1} to {filteredReports.length} of {reportsList.length} reports
              </div>

              <div className="crp-pagination-controls">
                <button className="crp-page-btn" disabled>&lt;</button>
                <button className="crp-page-btn active">1</button>
                <button className="crp-page-btn">&gt;</button>

                <select style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '4px',
                  padding: '2px 6px',
                  fontSize: '10.5px',
                  color: '#475569',
                  outline: 'none',
                  cursor: 'pointer'
                }}>
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Side Column: Quick Actions & Popular Reports */}
          <div className="crp-right-col">
            {/* Card 1: Quick Actions */}
            <div className="crp-side-card">
              <div className="crp-side-header">
                <Zap size={14} color="#2563eb" />
                <h3>Quick Actions</h3>
              </div>

              <div className="crp-quick-list">
                <div 
                  className="crp-quick-item"
                  onClick={() => setIsGenerateModalOpen(true)}
                >
                  <div className="crp-quick-icon-box">
                    <FileText size={15} />
                  </div>
                  <div className="crp-quick-info">
                    <span className="crp-quick-title">Generate Custom Report</span>
                    <span className="crp-quick-desc">Create a customized report with specific parameters</span>
                  </div>
                </div>

                <div 
                  className="crp-quick-item"
                  onClick={() => showToast('Opening Automated Report Scheduler...')}
                >
                  <div className="crp-quick-icon-box">
                    <Calendar size={15} />
                  </div>
                  <div className="crp-quick-info">
                    <span className="crp-quick-title">Schedule Report</span>
                    <span className="crp-quick-desc">Set up automated report generation</span>
                  </div>
                </div>

                <div 
                  className="crp-quick-item"
                  onClick={() => showToast('Exporting all available reports in bulk zip file...')}
                >
                  <div className="crp-quick-icon-box">
                    <Download size={15} />
                  </div>
                  <div className="crp-quick-info">
                    <span className="crp-quick-title">Export All Reports</span>
                    <span className="crp-quick-desc">Download all reports in bulk</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Popular Reports */}
            <div className="crp-side-card">
              <div className="crp-side-header">
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                <h3>Popular Reports</h3>
              </div>

              <div className="crp-popular-list">
                <div 
                  className="crp-popular-item"
                  onClick={() => showToast('Opening Consolidated Financial Report...')}
                >
                  <span className="crp-popular-num">1.</span>
                  <span>Consolidated Financial Report</span>
                </div>
                <div 
                  className="crp-popular-item"
                  onClick={() => showToast('Opening Shareholding Report...')}
                >
                  <span className="crp-popular-num">2.</span>
                  <span>Shareholding Report</span>
                </div>
                <div 
                  className="crp-popular-item"
                  onClick={() => showToast('Opening Subsidiary Performance Report...')}
                >
                  <span className="crp-popular-num">3.</span>
                  <span>Subsidiary Performance Report</span>
                </div>
                <div 
                  className="crp-popular-item"
                  onClick={() => showToast('Opening Transaction Summary Report...')}
                >
                  <span className="crp-popular-num">4.</span>
                  <span>Transaction Summary Report</span>
                </div>
                <div 
                  className="crp-popular-item"
                  onClick={() => showToast('Opening Project Progress Report...')}
                >
                  <span className="crp-popular-num">5.</span>
                  <span>Project Progress Report</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Generate Report */}
      {isGenerateModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            width: '100%',
            maxWidth: '460px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc'
            }}>
              <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                Generate New Report
              </h3>
              <button 
                onClick={() => setIsGenerateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleGenerateReportSubmit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Report Name *
                </label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Q3 Audited Financial Statement"
                  value={newReportName}
                  onChange={(e) => setNewReportName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Category
                </label>
                <select 
                  value={newReportCategory}
                  onChange={(e) => setNewReportCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="Finance">Finance</option>
                  <option value="Shareholding">Shareholding</option>
                  <option value="Transactions">Transactions</option>
                  <option value="Projects">Projects</option>
                  <option value="Plants">Plants</option>
                  <option value="HR">HR</option>
                  <option value="Audit">Audit & Compliance</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Primary Export Format
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#334155', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="fmt" 
                      checked={newReportFormat === 'PDF'} 
                      onChange={() => setNewReportFormat('PDF')} 
                    />
                    <span>PDF Document</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#334155', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="fmt" 
                      checked={newReportFormat === 'Excel'} 
                      onChange={() => setNewReportFormat('Excel')} 
                    />
                    <span>Excel Spreadsheet (.xlsx)</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                <button 
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{
                    padding: '6px 14px',
                    border: 'none',
                    background: '#1d4ed8',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer'
                  }}
                >
                  Generate Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyReports;
