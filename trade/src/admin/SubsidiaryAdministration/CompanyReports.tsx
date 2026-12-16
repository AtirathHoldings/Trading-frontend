import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BarChart2,
  Calendar,
  ChevronDown,
  Download,
  FileText,
  PieChart,
  Plus,
  Search,
  TrendingUp,
  X,
  Building2,
  Zap,
  Clock,
  Check,
  Star
} from 'lucide-react';
import Header from '../../components/Header';
import { adminSubsidiaryApi, adminParentApi } from '../adminApi';
import '../../adminstyle/subsidarystyle/CompanyReports.css';

interface ReportItem {
  id: number;
  name: string;
  category: string;
  description: string;
  lastGenerated: string;
  formats: ('PDF' | 'Excel')[];
  status?: string;
}

interface PieSlice {
  name: string;
  value: number;
  pct: number;
  color: string;
}

const SolidPieChart: React.FC<{ slices: PieSlice[] }> = ({ slices }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const nonZero = slices.filter((s) => s.value > 0);
  if (nonZero.length === 0) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#e2e8f0" />
        </svg>
      </div>
    );
  }

  const total = nonZero.reduce((sum, s) => sum + s.value, 0);
  const hoveredSlice = hoveredIdx !== null ? nonZero[hoveredIdx] : null;

  if (nonZero.length === 1) {
    const only = nonZero[0];
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill={only.color}
            style={{ cursor: 'pointer', transition: 'transform 0.15s ease', transformOrigin: '50px 50px', transform: hoveredIdx === 0 ? 'scale(1.04)' : 'scale(1)' }}
            onMouseEnter={() => setHoveredIdx(0)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        </svg>
        {hoveredSlice && (
          <div style={{ position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '10px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)', zIndex: 20 }}>
            {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}%
          </div>
        )}
      </div>
    );
  }

  let cumulativeAngle = -90;
  const cx = 50;
  const cy = 50;
  const r = 45;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg viewBox="0 0 100 100">
        {nonZero.map((slice, idx) => {
          const angle = (slice.value / total) * 360;
          const startRad = (cumulativeAngle * Math.PI) / 180;
          const endRad = ((cumulativeAngle + angle) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startRad);
          const y1 = cy + r * Math.sin(startRad);
          const x2 = cx + r * Math.cos(endRad);
          const y2 = cy + r * Math.sin(endRad);
          const largeArc = angle > 180 ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          cumulativeAngle += angle;
          const isHovered = hoveredIdx === idx;
          return (
            <path
              key={slice.name}
              d={d}
              fill={slice.color}
              stroke="#ffffff"
              strokeWidth="1"
              style={{ cursor: 'pointer', transition: 'transform 0.15s ease, opacity 0.15s ease', transformOrigin: '50px 50px', transform: isHovered ? 'scale(1.05)' : 'scale(1)', opacity: hoveredIdx !== null && !isHovered ? 0.78 : 1 }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}
      </svg>
      {hoveredSlice && (
        <div style={{ position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '10px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)', zIndex: 20 }}>
          {hoveredSlice.name}: {hoveredSlice.pct.toFixed(1)}%
        </div>
      )}
    </div>
  );
};

const CompanyReports: React.FC = () => {
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('Atirath Holdings');
  const [subsidiaryOptions, setSubsidiaryOptions] = useState<string[]>([]);
  const [isSubsidiaryMenuOpen, setIsSubsidiaryMenuOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('01 Apr 2026 - 30 Sep 2026');
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState('Overview');
  const [activeSubTab, setActiveSubTab] = useState<'Available' | 'Scheduled'>('Available');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const actionsRef = useRef<HTMLDivElement>(null);

  // New report form state
  const [newReportName, setNewReportName] = useState('');
  const [newReportCategory, setNewReportCategory] = useState('Finance');
  const [newReportFormat, setNewReportFormat] = useState<'PDF' | 'Excel'>('PDF');
  const [scheduleFreq, setScheduleFreq] = useState('Monthly');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [reportsList, setReportsList] = useState<ReportItem[]>([]);
  const [scheduledList, setScheduledList] = useState<ReportItem[]>([]);
  const [apiInvestments, setApiInvestments] = useState<{ name: string; amount: number; color: string }[]>([]);
  const [apiShareholding, setApiShareholding] = useState<PieSlice[]>([]);
  const [apiPerformance, setApiPerformance] = useState<{ month: string; revenue: number; ebitda: number }[]>([]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setIsSubsidiaryMenuOpen(false);
        setIsDateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getDashboard().then((data: any) => {
      if (!isMounted || !data || !Array.isArray(data.subsidiaries)) return;
      const names = data.subsidiaries.map((s: any) => s.name || s.companyName).filter((n: any): n is string => Boolean(n));
      if (names.length > 0) setSubsidiaryOptions(names);

      const palette = ['#2563eb', '#10b981', '#f59e0b', '#a855f7', '#3b82f6', '#06b6d4'];
      const invs = data.subsidiaries.map((s: any, i: number) => {
        const raw =
          s.totalInvestment ??
          s.investment ??
          s.valuation ??
          s.shareCapital ??
          s.paidUpCapital ??
          s.authorizedCapital ??
          s.marketCap ??
          s.totalCapital ??
          s.capital ??
          s.netWorth ??
          s.assets ??
          s.revenue ??
          s.value ??
          s.amount ??
          s.totalShares ??
          s.shares ??
          0;
        const num = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[^0-9.]/g, '')) || 0;
        return {
          name: s.name || s.companyName || `Sub ${i + 1}`,
          amount: num,
          color: palette[i % palette.length]
        };
      });
      if (invs.length > 0) {
        setApiInvestments(prev => (prev.length > 0 ? prev : invs));
      }
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setActiveCategoryTab('Overview');
    setSelectedCategory('All Categories');
    setSearchQuery('');
    setApiShareholding([]);
    setApiPerformance([]);
    adminSubsidiaryApi.getCompanyReports(selectedSubsidiary).then((data: any) => {
      if (!isMounted || !data) return;
      const items = data.availableReports || data.reports || [];
      if (Array.isArray(items)) {
        setReportsList(
          items.map((r: any, idx: number) => ({
            id: r.number || Number(r.id) || idx + 1,
            name: r.reportName || r.name || '',
            category: r.category || 'General',
            description: r.description || '',
            lastGenerated: r.lastGenerated || '',
            formats: r.formats || ['PDF', 'Excel'],
            status: r.status || 'Completed'
          }))
        );
      } else {
        setReportsList([]);
      }

      if (Array.isArray(data.scheduledReports)) {
        setScheduledList(data.scheduledReports);
      }

      const palette = ['#2563eb', '#06b6d4', '#f59e0b', '#a855f7', '#60a5fa', '#10b981'];
      if (Array.isArray(data.subsidiaryInvestments)) {
        setApiInvestments(
          data.subsidiaryInvestments.map((s: any, i: number) => ({
            name: s.name || s.subsidiary || `Sub ${i + 1}`,
            amount: Number(s.amount || s.value || 0),
            color: palette[i % palette.length]
          }))
        );
      } else {
        setApiInvestments([]);
      }

      if (Array.isArray(data.shareholdingDistribution)) {
        const totalSh = data.shareholdingDistribution.reduce((sum: number, s: any) => sum + Number(s.value || s.pct || 0), 0) || 1;
        setApiShareholding(
          data.shareholdingDistribution.map((s: any, i: number) => {
            const val = Number(s.value || s.pct || 0);
            return {
              name: s.name || s.category || `Group ${i + 1}`,
              value: val,
              pct: (val / totalSh) * 100,
              color: palette[i % palette.length]
            };
          })
        );
      } else {
        setApiShareholding([]);
      }

      if (Array.isArray(data.performance)) {
        setApiPerformance(data.performance);
      } else {
        setApiPerformance([]);
      }
    });

    const populateShareholding = (rows: any[]) => {
      if (!Array.isArray(rows) || rows.length === 0) return;
      const palette = ['#2563eb', '#10b981', '#f59e0b', '#a855f7', '#06b6d4', '#f43f5e'];
      const counts: Record<string, number> = {};
      rows.forEach((r: any) => {
        const cat = r.category || r.type || r.shareClass || 'Other';
        const shares = parseFloat(String(r.shares || r.noOfShares || '1').replace(/[^0-9.]/g, '')) || 1;
        counts[cat] = (counts[cat] || 0) + shares;
      });
      const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
      setApiShareholding(prev =>
        prev.length > 0
          ? prev
          : Object.entries(counts).map(([name, value], i) => ({
              name,
              value,
              pct: (value / total) * 100,
              color: palette[i % palette.length]
            }))
      );
    };

    adminSubsidiaryApi.getCapTable(selectedSubsidiary).then((cap: any) => {
      if (!isMounted) return;
      const rows = cap?.byShareholder || cap?.capTable || cap?.shareholders || cap?.rows || cap?.data || [];
      if (Array.isArray(rows) && rows.length > 0) {
        populateShareholding(rows);
      } else {
        adminSubsidiaryApi.getShareholders(selectedSubsidiary).then((sh: any) => {
          if (!isMounted) return;
          const shRows = sh?.shareholders || sh?.rows || sh?.data || [];
          if (Array.isArray(shRows) && shRows.length > 0) {
            populateShareholding(shRows);
          } else {
            adminSubsidiaryApi.getShareClasses(selectedSubsidiary).then((sc: any) => {
              if (!isMounted) return;
              const scRows = sc?.shareClasses || sc?.classes || sc?.data || [];
              if (Array.isArray(scRows) && scRows.length > 0) {
                populateShareholding(scRows.map((c: any) => ({
                  category: c.className || c.name || c.type || 'Equity',
                  shares: c.issuedShares || c.authorizedShares || 1
                })));
              }
            });
          }
        });
      }
    });

    adminSubsidiaryApi.getCompanyTransactions(selectedSubsidiary).then((txData: any) => {
      if (!isMounted || !txData) return;
      const txns = txData.transactions || txData.rows || txData.data || [];
      if (Array.isArray(txns) && txns.length > 0) {
        const monthTotals: Record<string, number> = {};
        txns.forEach((t: any) => {
          const val = parseFloat(String(t.value || t.shares || '1').replace(/[^0-9.]/g, '')) || 1;
          const parts = String(t.date || '').split(' ');
          const m = parts.length >= 2 ? parts[1] : (t.date || 'N/A');
          monthTotals[m] = (monthTotals[m] || 0) + val;
        });
        setApiPerformance(prev =>
          prev.length > 0
            ? prev
            : Object.entries(monthTotals).map(([month, revenue]) => ({
                month,
                revenue,
                ebitda: revenue
              }))
        );
      }
    });
    return () => { isMounted = false; };
  }, [selectedSubsidiary]);

  const categoryOptions = useMemo(
    () => Array.from(new Set(reportsList.map(r => r.category).filter(Boolean))),
    [reportsList]
  );

  const activeList = activeSubTab === 'Available' ? reportsList : scheduledList;

  const filteredReports = (activeList || []).filter((r) => {
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      (r.name || '').toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (selectedCategory !== 'All Categories' && r.category !== selectedCategory) return false;
    if (activeCategoryTab !== 'Overview' && r.category !== activeCategoryTab) return false;
    return true;
  });

  const handleDownloadReport = (report: ReportItem, format: 'PDF' | 'Excel' = 'PDF') => {
    const headers = ['Report Name', 'Subsidiary', 'Category', 'Description', 'Last Generated', 'Status', 'Format'];
    const row = [
      report.name,
      selectedSubsidiary,
      report.category,
      report.description,
      report.lastGenerated,
      report.status || 'Completed',
      format
    ];
    const csv = [headers, row]
      .map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.name.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${report.name}.csv"`);
  };

  const handleExportAll = () => {
    const rows = [['#', 'Report Name', 'Category', 'Description', 'Last Generated', 'Status']];
    filteredReports.forEach((r, idx) => {
      rows.push([String(idx + 1), r.name, r.category, r.description, r.lastGenerated, r.status || 'Completed']);
    });
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedSubsidiary.replace(/\s+/g, '_')}_Reports.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported all filtered reports to CSV');
  };

  const handleGenerateReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportName.trim()) return;
    const newReport: ReportItem = {
      id: Date.now(),
      name: newReportName,
      category: newReportCategory,
      description: `Comprehensive ${newReportCategory.toLowerCase()} summary for ${selectedSubsidiary}.`,
      lastGenerated: 'Just now',
      formats: [newReportFormat],
      status: 'Completed'
    };
    setReportsList(prev => [newReport, ...prev]);
    setIsGenerateModalOpen(false);
    setNewReportName('');
    showToast(`Report "${newReportName}" generated successfully!`);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportName.trim()) return;
    const newSched: ReportItem = {
      id: Date.now(),
      name: newReportName,
      category: newReportCategory,
      description: `Scheduled (${scheduleFreq}) ${newReportCategory.toLowerCase()} report for ${selectedSubsidiary}.`,
      lastGenerated: `Next run: ${scheduleFreq}`,
      formats: [newReportFormat],
      status: 'Pending'
    };
    setScheduledList(prev => [newSched, ...prev]);
    setActiveSubTab('Scheduled');
    setIsScheduleModalOpen(false);
    setNewReportName('');
    showToast(`Scheduled "${newReportName}" (${scheduleFreq})`);
  };

  const maxInvRaw = Math.max(1, ...apiInvestments.map(i => i.amount));
  const rawStep = maxInvRaw / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, rawStep))));
  const invStep = Math.max(1, Math.ceil(rawStep / mag) * mag);
  const niceMaxInv = invStep * 4;
  const maxPerf = Math.max(1, ...apiPerformance.map(p => Math.max(p.revenue, p.ebitda)));

  return (
    <div className="crp-container">
      <Header />

      {toastMessage && (
        <div style={{ position: 'fixed', top: 70, right: 20, backgroundColor: '#0f172a', color: '#ffffff', padding: '10px 16px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 9999, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 500 }}>
          <Check size={16} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="crp-content">
        {/* Header Row */}
        <div className="crp-header-row">
          <div className="crp-title-area">
            <h1>Company Reports</h1>
            <p>View and generate comprehensive reports for {selectedSubsidiary}.</p>
          </div>

          <div className="crp-actions-area" ref={actionsRef}>
            <div style={{ position: 'relative' }}>
              <button
                className="crp-select-btn"
                type="button"
                onClick={() => setIsSubsidiaryMenuOpen(p => !p)}
              >
                <span>{selectedSubsidiary}</span>
                <ChevronDown size={14} />
              </button>
              {isSubsidiaryMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, minWidth: '200px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)', zIndex: 50, padding: '4px', maxHeight: '240px', overflowY: 'auto' }}>
                  {subsidiaryOptions.length === 0 ? (
                    <div style={{ padding: '8px 10px', fontSize: '12px', color: '#64748b' }}>No subsidiaries available</div>
                  ) : (
                    subsidiaryOptions.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => { setSelectedSubsidiary(sub); setIsSubsidiaryMenuOpen(false); }}
                        style={{ width: '100%', textAlign: 'left', padding: '7px 10px', border: 'none', borderRadius: '6px', backgroundColor: selectedSubsidiary === sub ? '#eff6ff' : 'transparent', color: selectedSubsidiary === sub ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: selectedSubsidiary === sub ? 600 : 500, cursor: 'pointer' }}
                      >
                        {sub}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              className="crp-btn-generate"
              type="button"
              onClick={() => setIsGenerateModalOpen(true)}
            >
              <FileText size={15} />
              <span>Generate Report</span>
            </button>
          </div>
        </div>

        {/* Top 4 KPI Cards */}
        <div className="crp-kpi-grid">
          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box blue"><Building2 size={22} strokeWidth={2.2} /></div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Total Reports</span>
              <span className="crp-kpi-value">{reportsList.length}</span>
              <div className="crp-kpi-trend"><span className="crp-trend-val">↑ +0%</span><span className="crp-trend-sub">vs last quarter</span></div>
            </div>
          </div>

          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box green"><span style={{ fontSize: '20px', fontWeight: 800 }}>₹</span></div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Completed Reports</span>
              <span className="crp-kpi-value">{reportsList.filter(r => r.status === 'Completed' || r.status === 'Published').length}</span>
              <div className="crp-kpi-trend"><span className="crp-trend-val">↑ +0%</span><span className="crp-trend-sub">vs last quarter</span></div>
            </div>
          </div>

          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box purple"><TrendingUp size={22} strokeWidth={2.2} /></div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Pending Reports</span>
              <span className="crp-kpi-value">{reportsList.filter(r => r.status === 'Pending' || r.status === 'Draft').length}</span>
              <div className="crp-kpi-trend"><span className="crp-trend-val">↑ +0%</span><span className="crp-trend-sub">vs last quarter</span></div>
            </div>
          </div>

          <div className="crp-kpi-card">
            <div className="crp-kpi-icon-box orange"><PieChart size={22} strokeWidth={2.2} /></div>
            <div className="crp-kpi-info">
              <span className="crp-kpi-title">Report Categories</span>
              <span className="crp-kpi-value">{categoryOptions.length}</span>
              <div className="crp-kpi-trend"><span className="crp-trend-val">↑ +0%</span><span className="crp-trend-sub">vs last quarter</span></div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="crp-tabs-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', borderBottom: '1px solid #e2e8f0', paddingBottom: '2px' }}>
          {['Overview', ...categoryOptions].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`crp-tab-btn ${activeCategoryTab === tab ? 'active' : ''}`}
              onClick={() => setActiveCategoryTab(tab)}
              style={{ background: 'none', border: 'none', padding: '8px 4px', fontSize: '12px', fontWeight: activeCategoryTab === tab ? 700 : 500, color: activeCategoryTab === tab ? '#1d4ed8' : '#64748b', borderBottom: activeCategoryTab === tab ? '2px solid #1d4ed8' : '2px solid transparent', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Section 1: Subsidiary-wise Investment (Dedicated Full-Width Section) */}
        <div className="crp-investment-section">
          <div className="crp-chart-card">
            <div className="crp-chart-header" style={{ justifyContent: 'flex-start' }}>
              <BarChart2 size={15} className="crp-chart-icon" />
              <h3>Subsidiary-wise Investment</h3>
            </div>
            {apiInvestments.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                No subsidiary investment data available from API
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'stretch', padding: '12px 12px 8px', gap: '8px' }}>
                {/* Left Y-Axis */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, paddingBottom: '36px' }}>
                  <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: '10px', color: '#1e40af', fontWeight: 500 }}>
                    Amount (₹ Cr)
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '150px', fontSize: '10px', color: '#1e40af', fontWeight: 500, textAlign: 'right', minWidth: '28px' }}>
                    {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                      <span key={ratio}>{Math.round(niceMaxInv * ratio)}</span>
                    ))}
                  </div>
                </div>

                {/* Scrollable Plot + Labels */}
                <div style={{ flex: 1, overflowX: 'auto', minWidth: 0 }}>
                  <div style={{ minWidth: `${Math.max(100, apiInvestments.length * 76)}px` }}>
                    {/* Bars Plot Area */}
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '150px', borderBottom: '1px solid #e2e8f0', borderLeft: '1px solid #e2e8f0', padding: '0 12px', gap: '12px' }}>
                      {[0.25, 0.5, 0.75, 1].map((g) => (
                        <div key={g} style={{ position: 'absolute', left: 0, right: 0, bottom: `${g * 100}%`, borderTop: '1px dashed #f1f5f9', pointerEvents: 'none' }} />
                      ))}
                      {apiInvestments.map((inv) => (
                        <div key={inv.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', flex: 1, minWidth: '58px', zIndex: 1 }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>{inv.amount}</span>
                          <div
                            style={{
                              width: '38px',
                              height: inv.amount === 0 ? '4px' : `${Math.max(6, Math.round((inv.amount / niceMaxInv) * 100))}%`,
                              backgroundColor: inv.color,
                              borderRadius: '4px 4px 0 0',
                              transition: 'height 0.25s ease'
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    {/* X-Axis Labels Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-around', padding: '6px 12px 0', gap: '12px' }}>
                      {apiInvestments.map((inv) => (
                        <div key={inv.name} style={{ flex: 1, minWidth: '58px', fontSize: '10px', color: '#475569', textAlign: 'center', lineHeight: 1.25, wordBreak: 'break-word' }}>
                          {inv.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Shareholding Distribution (Solid Pie) + Company Performance (Consolidated) */}
        <div className="crp-two-charts-row">
          <div className="crp-chart-card">
            <div className="crp-chart-header" style={{ justifyContent: 'flex-start' }}>
              <PieChart size={15} className="crp-chart-icon" />
              <h3>Shareholding Distribution</h3>
            </div>
            {apiShareholding.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                No shareholding distribution data available from API
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '8px 0' }}>
                <div style={{ width: '105px', height: '105px', flexShrink: 0 }}>
                  <SolidPieChart slices={apiShareholding} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {apiShareholding.map((s) => (
                    <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: s.color }} />
                        {s.name}
                      </span>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{s.pct.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="crp-chart-card">
            <div className="crp-chart-header" style={{ justifyContent: 'flex-start' }}>
              <TrendingUp size={15} className="crp-chart-icon" />
              <h3>Company Performance (Consolidated)</h3>
            </div>
            {apiPerformance.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                No consolidated performance data available from API
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '120px', padding: '12px 8px 20px', borderBottom: '1px solid #e2e8f0', gap: '10px' }}>
                {apiPerformance.map((p) => (
                  <div key={p.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', flex: 1 }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#0f172a', marginBottom: '2px' }}>{p.revenue}</span>
                    <div style={{ width: '24px', height: `${Math.max(12, Math.round((p.revenue / maxPerf) * 80))}%`, backgroundColor: '#2563eb', borderRadius: '3px 3px 0 0' }} />
                    <span style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>{p.month}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Full-Width Proper Structure Table */}
        <div className="crp-main-grid">
          <div className="crp-card crp-table-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '14px' }}>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('Available')}
                  style={{ background: 'none', border: 'none', padding: '6px 2px', fontSize: '12px', fontWeight: activeSubTab === 'Available' ? 700 : 500, color: activeSubTab === 'Available' ? '#1d4ed8' : '#64748b', borderBottom: activeSubTab === 'Available' ? '2px solid #1d4ed8' : '2px solid transparent', cursor: 'pointer' }}
                >
                  Available Reports ({reportsList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('Scheduled')}
                  style={{ background: 'none', border: 'none', padding: '6px 2px', fontSize: '12px', fontWeight: activeSubTab === 'Scheduled' ? 700 : 500, color: activeSubTab === 'Scheduled' ? '#1d4ed8' : '#64748b', borderBottom: activeSubTab === 'Scheduled' ? '2px solid #1d4ed8' : '2px solid transparent', cursor: 'pointer' }}
                >
                  Scheduled Reports ({scheduledList.length})
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 1 380px', minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '7px', padding: '6px 10px', flex: 1, minWidth: 0 }}>
                  <Search size={13} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ border: 'none', outline: 'none', fontSize: '11.5px', width: '100%', minWidth: 0, background: 'transparent' }}
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  style={{ border: '1px solid #e2e8f0', borderRadius: '7px', padding: '6px 10px', fontSize: '11.5px', color: '#334155', backgroundColor: '#ffffff', cursor: 'pointer' }}
                >
                  <option value="All Categories">All Categories</option>
                  {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#0f172a' }}>
                    <th style={{ padding: '9px 8px' }}>Report Name</th>
                    <th style={{ padding: '9px 8px' }}>Category</th>
                    <th style={{ padding: '9px 8px' }}>Description</th>
                    <th style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>Last Generated</th>
                    <th style={{ padding: '9px 8px', textAlign: 'center' }}>Format</th>
                    <th style={{ padding: '9px 8px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                        No reports found
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((rep, idx) => (
                      <tr key={rep.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td title={rep.name} style={{ padding: '9px 8px', fontWeight: 600, color: '#1d4ed8', maxWidth: '185px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rep.name}</td>
                        <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                          <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 7px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>
                            {rep.category}
                          </span>
                        </td>
                        <td title={rep.description} style={{ padding: '9px 8px', color: '#475569', maxWidth: '210px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rep.description}</td>
                        <td style={{ padding: '9px 8px', color: '#64748b', whiteSpace: 'nowrap' }}>{rep.lastGenerated}</td>
                        <td style={{ padding: '9px 8px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: '4px' }}>
                            {(rep.formats || ['PDF']).map(fmt => (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => handleDownloadReport(rep, fmt)}
                                style={{ border: 'none', backgroundColor: fmt === 'PDF' ? '#fee2e2' : '#dcfce7', color: fmt === 'PDF' ? '#dc2626' : '#15803d', fontSize: '9.5px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', cursor: 'pointer' }}
                              >
                                {fmt}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding: '9px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => handleDownloadReport(rep, rep.formats?.[0] || 'PDF')}
                            style={{ background: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '5px', padding: '4px 8px', color: '#2563eb', fontSize: '10.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Download size={12} />
                            <span>Download</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 4: Quick Actions & Popular Reports (Last 2-Column Section) */}
        <div className="crp-actions-popular-grid">
          <div className="crp-card" style={{ padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Zap size={16} color="#2563eb" />
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>Quick Actions</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setIsGenerateModalOpen(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
              >
                <FileText size={16} color="#2563eb" />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>Generate Custom Report</div>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>Create a customized report with specific parameters</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
              >
                <Clock size={16} color="#0284c7" />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>Schedule Report</div>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>Set up automated report generation</div>
                </div>
              </button>
              <button
                type="button"
                onClick={handleExportAll}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
              >
                <Download size={16} color="#16a34a" />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>Export All Reports (CSV)</div>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>Download complete report list for {selectedSubsidiary}</div>
                </div>
              </button>
            </div>
          </div>

          <div className="crp-card" style={{ padding: '16px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Star size={16} color="#f59e0b" />
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>Popular Reports</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {reportsList.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                  No popular reports available
                </div>
              ) : (
                reportsList.slice(0, 4).map((rep) => (
                  <div
                    key={rep.id}
                    onClick={() => handleDownloadReport(rep, rep.formats?.[0] || 'PDF')}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', cursor: 'pointer' }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#1d4ed8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rep.name}</div>
                      <div style={{ fontSize: '10.5px', color: '#64748b' }}>{rep.category} • {rep.lastGenerated}</div>
                    </div>
                    <Download size={14} color="#2563eb" style={{ flexShrink: 0 }} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Generate Custom Report Modal */}
      {isGenerateModalOpen && (
        <div className="crp-modal-overlay" onClick={() => setIsGenerateModalOpen(false)}>
          <div className="crp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crp-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Generate Custom Report</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Configure report category and export format</p>
                </div>
              </div>
              <button className="crp-close-btn" onClick={() => setIsGenerateModalOpen(false)} type="button"><X size={16} /></button>
            </div>
            <form onSubmit={handleGenerateReportSubmit}>
              <div className="crp-modal-body">
                <div className="crp-form-group">
                  <label>Report Name *</label>
                  <input type="text" required placeholder="e.g. Q2 Financial Summary" value={newReportName} onChange={(e) => setNewReportName(e.target.value)} />
                </div>
                <div className="crp-form-group">
                  <label>Category</label>
                  <select value={newReportCategory} onChange={(e) => setNewReportCategory(e.target.value)}>
                    <option value="Finance">Finance</option>
                    <option value="Shareholding">Shareholding</option>
                    <option value="Transactions">Transactions</option>
                    <option value="Board Announcements">Board Announcements</option>
                    <option value="Regulatory Filings">Regulatory Filings</option>
                  </select>
                </div>
                <div className="crp-form-group">
                  <label>Format</label>
                  <select value={newReportFormat} onChange={(e) => setNewReportFormat(e.target.value as any)}>
                    <option value="PDF">PDF</option>
                    <option value="Excel">Excel</option>
                  </select>
                </div>
              </div>
              <div className="crp-modal-footer">
                <button type="button" className="crp-modal-btn-cancel" onClick={() => setIsGenerateModalOpen(false)}>Cancel</button>
                <button type="submit" className="crp-modal-btn-submit">Generate</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Report Modal */}
      {isScheduleModalOpen && (
        <div className="crp-modal-overlay" onClick={() => setIsScheduleModalOpen(false)}>
          <div className="crp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crp-modal-header">
              <h3>Schedule Automated Report</h3>
              <button className="crp-close-btn" onClick={() => setIsScheduleModalOpen(false)} type="button"><X size={16} /></button>
            </div>
            <form onSubmit={handleScheduleSubmit}>
              <div className="crp-modal-body">
                <div className="crp-form-group">
                  <label>Report Name *</label>
                  <input type="text" required placeholder="e.g. Monthly Compliance Digest" value={newReportName} onChange={(e) => setNewReportName(e.target.value)} />
                </div>
                <div className="crp-form-group">
                  <label>Frequency</label>
                  <select value={scheduleFreq} onChange={(e) => setScheduleFreq(e.target.value)}>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                  </select>
                </div>
                <div className="crp-form-group">
                  <label>Format</label>
                  <select value={newReportFormat} onChange={(e) => setNewReportFormat(e.target.value as any)}>
                    <option value="PDF">PDF</option>
                    <option value="Excel">Excel</option>
                  </select>
                </div>
              </div>
              <div className="crp-modal-footer">
                <button type="button" className="crp-modal-btn-cancel" onClick={() => setIsScheduleModalOpen(false)}>Cancel</button>
                <button type="submit" className="crp-modal-btn-submit">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyReports;
