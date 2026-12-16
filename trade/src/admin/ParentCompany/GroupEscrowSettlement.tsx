import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Landmark,
  IndianRupee,
  Clock,
  FileText,
  Shield,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
  Search,
  Plus,
  Eye,
  MoreVertical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRightLeft,
  BarChart3,
  CheckCircle2,
  Info,
  X
} from 'lucide-react';
import Header from '../../components/Header';
import { adminParentApi } from '../adminApi';
import '../../adminstyle/parentcompanystyle/GroupEscrowSettlement.css';

interface EscrowTransaction {
  id: number;
  tradeId: string;
  dateTime: string;
  buyer: string;
  seller: string;
  company: string;
  escrowAmount: string;
  tradeValue: string;
  settlementDate: string;
  status: 'Settled' | 'Pending' | 'Under Review' | 'Disputed';
}

const GroupEscrowSettlement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Pending Settlements');
  const [trendRange, setTrendRange] = useState<'Last 30 Days' | 'Last 3 Months' | 'Last 6 Months' | 'This Year'>('Last 6 Months');
  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All Companies');
  const [tradeTypeFilter, setTradeTypeFilter] = useState('All Trade Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [selectedTransaction, setSelectedTransaction] = useState<EscrowTransaction | null>(null);
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Parties' | 'Timeline' | 'Documents'>('Overview');
  const [showNewEscrowModal, setShowNewEscrowModal] = useState(false);
  const [newEscrowForm, setNewEscrowForm] = useState({
    company: 'Atirath Traders',
    buyer: '',
    seller: '',
    tradeValue: '',
    escrowAmount: '',
    settlementDate: '20 Sep 2026'
  });

  const [transactionsList, setTransactionsList] = useState<EscrowTransaction[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [selectedSettlementStatus, setSelectedSettlementStatus] = useState('All');
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [statusSearch, setStatusSearch] = useState('');
  const [hoveredSettlementStatus, setHoveredSettlementStatus] = useState<{ name: string; count: number; pct: string; color: string } | null>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target as Node)) {
        setStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminParentApi.getEscrowSettlements(companyFilter, statusFilter).then((data: any) => {
      if (isMounted) {
        if (data?.transactions && data.transactions.length > 0) {
          const mapped = data.transactions.map((t: any, idx: number) => ({
            id: t.id || t.number || idx + 1,
            tradeId: t.tradeId || `ESC-${100480 + idx}`,
            dateTime: t.dateTime || '16 Sep 2026, 11:20 AM',
            buyer: t.buyer || '',
            seller: t.seller || '',
            company: t.company || '',
            escrowAmount: typeof t.escrowAmount === 'number' ? t.escrowAmount.toLocaleString('en-IN') : (t.escrowAmount || '0'),
            tradeValue: typeof t.tradeValue === 'number' ? t.tradeValue.toLocaleString('en-IN') : (t.tradeValue || '0'),
            settlementDate: t.settlementDate || '18 Sep 2026',
            status: t.status || 'Settled'
          }));
          setTransactionsList(mapped);
        } else {
          setTransactionsList([]);
        }
      }
    }).catch(() => {
      if (isMounted) setTransactionsList([]);
    });
    return () => { isMounted = false; };
  }, [companyFilter, statusFilter]);

  const totalTxCount = transactionsList.length;
  const totalEscrowVal = transactionsList.reduce((acc, t) => acc + (parseFloat(String(t.escrowAmount || '').replace(/,/g, '')) || 0), 0);
  const totalSettledVal = transactionsList.filter(t => t.status === 'Settled').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);
  const totalPendingVal = transactionsList.filter(t => t.status === 'Pending').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);
  const totalDisputeVal = transactionsList.filter(t => t.status === 'Disputed').reduce((acc, t) => acc + (parseFloat(String(t.tradeValue || '').replace(/,/g, '')) || 0), 0);

  const filteredTransactions = (transactionsList || []).filter((item) => {
    const st = (item.status || '').toLowerCase();
    const matchesTab =
      activeTab === 'Settlement Reports'
        ? st.includes('settled') || st.includes('complet')
        : activeTab === 'Dispute Management'
          ? st.includes('disput') || st.includes('review') || st.includes('fail') || st.includes('cancel')
          : st.includes('pending') || st.includes('fund') || st.includes('lock') || st.includes('deposit') || st.includes('progress');

    const q = (searchQuery || '').toLowerCase();
    const matchesSearch =
      !q ||
      (item.tradeId || '').toLowerCase().includes(q) ||
      (item.buyer || '').toLowerCase().includes(q) ||
      (item.seller || '').toLowerCase().includes(q) ||
      (item.company || '').toLowerCase().includes(q);

    const matchesCompany =
      companyFilter === 'All Companies' || item.company === companyFilter;

    const matchesStatus =
      statusFilter === 'All Status' || item.status === statusFilter;

    return matchesTab && matchesSearch && matchesCompany && matchesStatus;
  });

  const pendingSettlementSummary = useMemo(() => {
    const summaryMap: Record<string, { company: string; trades: number; total: number }> = {};
    (transactionsList || []).forEach(t => {
      const isPending = t.status === 'Pending' || t.status === 'Under Review' || t.status === 'Disputed';
      const c = t.company || 'Atirath Traders';
      if (!summaryMap[c]) {
        summaryMap[c] = { company: c, trades: 0, total: 0 };
      }
      if (isPending) {
        summaryMap[c].trades += 1;
        const val = parseFloat((t.tradeValue || '0').replace(/[^0-9.]/g, '')) || 0;
        summaryMap[c].total += val;
      }
    });
    const result = Object.values(summaryMap)
      .filter(s => s.trades > 0)
      .map(s => ({
        company: s.company,
        trades: s.trades,
        amount: s.total > 0 ? s.total.toLocaleString('en-IN') : '0'
      }));
    if (result.length > 0) return result;
    return (transactionsList || []).slice(0, 3).map(t => ({
      company: t.company || 'Atirath Traders',
      trades: 1,
      amount: t.tradeValue || '0'
    }));
  }, [transactionsList]);

  const recentSettlementActivity = useMemo(() => {
    return (transactionsList || [])
      .slice(0, 5)
      .map(t => ({
        dateTime: t.dateTime || 'Recently',
        tradeId: t.tradeId || 'ESC-100',
        company: t.company || 'Atirath Traders',
        amount: t.tradeValue || '0',
        status: t.status || 'Settled'
      }));
  }, [transactionsList]);

  const handleExportCsv = () => {
    const headers = ['#', 'Trade ID', 'Date & Time', 'Buyer', 'Seller', 'Company', 'Escrow Amount (INR)', 'Trade Value (INR)', 'Settlement Date', 'Status'];
    const rows = filteredTransactions.map((tx, idx) => [
      idx + 1,
      `"${String(tx.tradeId || '').replace(/"/g, '""')}"`,
      `"${String(tx.dateTime || '').replace(/"/g, '""')}"`,
      `"${String(tx.buyer || '').replace(/"/g, '""')}"`,
      `"${String(tx.seller || '').replace(/"/g, '""')}"`,
      `"${String(tx.company || '').replace(/"/g, '""')}"`,
      `"${String(tx.escrowAmount || '').replace(/"/g, '""')}"`,
      `"${String(tx.tradeValue || '').replace(/"/g, '""')}"`,
      `"${String(tx.settlementDate || '').replace(/"/g, '""')}"`,
      `"${String(tx.status || '').replace(/"/g, '""')}"`,
    ].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `escrow_settlements_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: string) => {
    const s = (status || '').trim();
    const lower = s.toLowerCase();

    let bg = '#f1f5f9';
    let color = '#475569';
    let dot = '#64748b';

    if (lower.includes('settled') || lower.includes('complet')) {
      bg = '#dcfce7';
      color = '#15803d';
      dot = '#16a34a';
    } else if (lower.includes('pending') || lower.includes('fund')) {
      bg = '#fef3c7';
      color = '#b45309';
      dot = '#d97706';
    } else if (lower.includes('lock') || lower.includes('deposit') || lower.includes('review') || lower.includes('progress')) {
      bg = '#dbeafe';
      color = '#1d4ed8';
      dot = '#2563eb';
    } else if (lower.includes('disput') || lower.includes('fail') || lower.includes('cancel')) {
      bg = '#fee2e2';
      color = '#b91c1c';
      dot = '#dc2626';
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '11.5px',
          fontWeight: 600,
          backgroundColor: bg,
          color,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: dot, flexShrink: 0 }} />
        {s || 'Unknown'}
      </span>
    );
  };

  return (
    <div className="ges-container">
      <Header />

      <main className="ges-content-wrapper">
        {/* Page Header */}
        <div className="ges-page-header">
          <div className="ges-header-left">
            <h1>Escrow &amp; Settlement (Group Level)</h1>
            <p>
              Manage escrow accounts, monitor settlements and track fund flows across all group companies.
            </p>
          </div>

          <div className="ges-header-right">
            <button className="ges-export-btn" type="button" onClick={handleExportCsv}>
              <Download size={14} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Summary Cards Grid - Tinted backgrounds exactly matching Screenshot 1 */}
        <div className="ges-kpi-grid">
          {/* Card 1: Total Escrow Balance */}
          <div className="ges-kpi-card ges-kpi-blue">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-blue">
              <Landmark size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Escrow Balance</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalEscrowVal >= 10000000 ? `₹ ${(totalEscrowVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalEscrowVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-up">
                <><ArrowUpRight size={12} /> 0%<span className="ges-trend-sub"> vs last quarter</span></>
              </span>
            </div>
          </div>

          {/* Card 2: Total Settled Amount */}
          <div className="ges-kpi-card ges-kpi-green">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-green">
              <IndianRupee size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Settled Amount</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalSettledVal >= 10000000 ? `₹ ${(totalSettledVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalSettledVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-up">
                <><ArrowUpRight size={12} /> 0%<span className="ges-trend-sub"> vs last quarter</span></>
              </span>
            </div>
          </div>

          {/* Card 3: Pending Settlement */}
          <div className="ges-kpi-card ges-kpi-orange">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-orange">
              <Clock size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Pending Settlement</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalPendingVal >= 10000000 ? `₹ ${(totalPendingVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalPendingVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-down">
                <><ArrowDownRight size={12} /> 0%<span className="ges-trend-sub"> vs last quarter</span></>
              </span>
            </div>
          </div>

          {/* Card 4: Total Transactions */}
          <div className="ges-kpi-card ges-kpi-purple">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-purple">
              <FileText size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Total Transactions</span>
              <span className="ges-kpi-value">{totalTxCount}</span>
              <span className="ges-kpi-trend ges-trend-up">
                <><ArrowUpRight size={12} /> 0%<span className="ges-trend-sub"> vs last quarter</span></>
              </span>
            </div>
          </div>

          {/* Card 5: Dispute Amount */}
          <div className="ges-kpi-card ges-kpi-shield">
            <div className="ges-kpi-icon-wrap ges-kpi-icon-shield">
              <Shield size={20} />
            </div>
            <div className="ges-kpi-details">
              <span className="ges-kpi-label">Dispute Amount</span>
              <span className="ges-kpi-value">
                {totalTxCount > 0 ? (totalDisputeVal >= 10000000 ? `₹ ${(totalDisputeVal / 10000000).toFixed(1)} Cr` : `₹ ${(totalDisputeVal / 100000).toFixed(1)} L`) : '₹ 0.0 Cr'}
              </span>
              <span className="ges-kpi-trend ges-trend-down">
                <><ArrowDownRight size={12} /> 0%<span className="ges-trend-sub"> vs last quarter</span></>
              </span>
            </div>
          </div>
        </div>

        {/* Charts Section: Escrow Balance Trend & Settlement Status */}
        <div className="ges-charts-grid">
          {/* Card 1: Escrow Balance Trend */}
          <div className="ges-chart-card">
            <div className="ges-chart-header">
              <div className="ges-chart-title">
                <Landmark size={16} />
                <span>Escrow Balance Trend</span>
              </div>
              <select
                className="ges-select-sm"
                value={trendRange}
                onChange={(e) => setTrendRange(e.target.value as any)}
              >
                <option value="Last 30 Days">Last 30 Days</option>
                <option value="Last 3 Months">Last 3 Months</option>
                <option value="Last 6 Months">Last 6 Months</option>
                <option value="This Year">This Year</option>
              </select>
            </div>

            {transactionsList.length > 0 ? (() => {
              const now = new Date();
              const filteredTrendTx = transactionsList.filter((t: any) => {
                const rawDate = String(t.dateTime || '').split(',')[0].trim();
                const d = new Date(rawDate);
                if (Number.isNaN(d.getTime())) return true;
                if (trendRange === 'Last 30 Days') {
                  const cutoff = new Date(now);
                  cutoff.setDate(cutoff.getDate() - 30);
                  return d >= cutoff;
                }
                if (trendRange === 'Last 3 Months') {
                  const cutoff = new Date(now);
                  cutoff.setMonth(cutoff.getMonth() - 3);
                  return d >= cutoff;
                }
                if (trendRange === 'Last 6 Months') {
                  const cutoff = new Date(now);
                  cutoff.setMonth(cutoff.getMonth() - 6);
                  return d >= cutoff;
                }
                if (trendRange === 'This Year') {
                  return d.getFullYear() === now.getFullYear();
                }
                return true;
              });

              const dateMap: Record<string, number> = {};
              filteredTrendTx.forEach((t: any) => {
                const rawDate = String(t.dateTime || '').split(',')[0].trim() || 'Recent';
                const val = parseFloat(String(t.escrowAmount || t.amount || 0).replace(/[^0-9.]/g, '')) || 0;
                dateMap[rawDate] = (dateMap[rawDate] || 0) + val;
              });

              const entries = Object.entries(dateMap).slice(0, 7).reverse();
              if (entries.length === 0) {
                return (
                  <div style={{ textAlign: 'center', padding: '56px 16px', color: '#64748b', fontSize: '13px' }}>
                    No escrow balance trend for {trendRange}
                  </div>
                );
              }
              const vals = entries.map(([, v]) => v);
              const maxY = Math.max(10, ...vals);
              const step = Math.ceil(maxY / 4);
              const topY = step * 4;
              const yTicks = [topY, step * 3, step * 2, step, 0];

              const width = 480;
              const height = 175;
              const padLeft = 42;
              const padRight = 16;
              const padTop = 14;
              const padBottom = 26;
              const plotW = width - padLeft - padRight;
              const plotH = height - padTop - padBottom;

              const getX = (i: number) =>
                entries.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (entries.length - 1)) * plotW;
              const getY = (v: number) => padTop + plotH - (v / topY) * plotH;

              const linePath = vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');
              const areaPath = vals.length > 0
                ? `${linePath} L ${getX(vals.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
                : '';

              return (
                <div>
                  <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '190px', overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="gesBalanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {yTicks.map((tick) => {
                      const y = getY(tick);
                      return (
                        <g key={tick}>
                          <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                          <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#64748b">
                            {tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick}
                          </text>
                        </g>
                      );
                    })}

                    {entries.map(([label], i) => {
                      const x = getX(i);
                      return (
                        <g key={label}>
                          <line x1={x} y1={padTop} x2={x} y2={padTop + plotH} stroke="#f1f5f9" strokeWidth="1" />
                          <text x={x} y={height - 6} textAnchor="middle" fontSize="10" fill="#64748b">
                            {label}
                          </text>
                        </g>
                      );
                    })}

                    <path d={areaPath} fill="url(#gesBalanceGrad)" />
                    <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

                    {vals.map((v, i) => (
                      <circle key={i} cx={getX(i)} cy={getY(v)} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5">
                        <title>{`₹ ${v.toLocaleString()}`}</title>
                      </circle>
                    ))}
                  </svg>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No escrow balance trend available
              </div>
            )}
          </div>

          {/* Card 2: Settlement Status Donut */}
          <div className="ges-chart-card">
            <div className="ges-chart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="ges-chart-title">
                <Landmark size={16} />
                <span>Settlement Status</span>
              </div>
            </div>

            {transactionsList.length > 0 ? (() => {
              const palette = [
                '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
                '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#84cc16'
              ];
              const statusMap: Record<string, number> = {};
              transactionsList.forEach((curr: any) => {
                const st = curr.status || 'Other';
                statusMap[st] = (statusMap[st] || 0) + 1;
              });
              const entries = Object.entries(statusMap).sort((a, b) => b[1] - a[1]);
              const totalCount = transactionsList.length;

              const cx = 90;
              const cy = 90;
              const radius = 82;
              let currentAngle = -Math.PI / 2;

              const slices = entries.map(([st, count], idx) => {
                const pctNum = (count / totalCount) * 100;
                const sliceAngle = (pctNum / 100) * 2 * Math.PI;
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

                const labelRadius = sliceAngle >= 2 * Math.PI - 0.001 ? 0 : radius * 0.62;
                return {
                  name: st,
                  count,
                  pct: pctNum.toFixed(1),
                  pctNum,
                  color: palette[idx % palette.length],
                  pathData,
                  sliceAngle,
                  labelX: cx + labelRadius * Math.cos(midAngle),
                  labelY: cy + labelRadius * Math.sin(midAngle),
                  popX: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 5 * Math.cos(midAngle),
                  popY: sliceAngle >= 2 * Math.PI - 0.001 ? 0 : 5 * Math.sin(midAngle),
                };
              });

              const top3 = slices.slice(0, 3);
              const othersPct = slices.slice(3).reduce((s, c) => s + c.pctNum, 0);
              const activeStatus = hoveredSettlementStatus;

              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', padding: '16px 8px', flexWrap: 'wrap' }}>
                  {/* Solid Pie Chart */}
                  <div style={{ position: 'relative', width: '190px', height: '190px', flexShrink: 0, margin: '0 auto' }}>
                    {hoveredSettlementStatus && (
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
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: hoveredSettlementStatus.color, flexShrink: 0 }} />
                        <span>{hoveredSettlementStatus.name}</span>
                        <span style={{ color: '#93c5fd', fontWeight: 600 }}>({hoveredSettlementStatus.count} • {hoveredSettlementStatus.pct}%)</span>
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
                    <svg width="190" height="190" viewBox="0 0 180 180" style={{ overflow: 'visible' }}>
                      {slices.map((slice) => {
                        const isHovered = activeStatus?.name === slice.name;
                        const isDimmed = activeStatus !== null && !isHovered;
                        return (
                          <g
                            key={slice.name}
                            style={{
                              cursor: 'pointer',
                              transition: 'transform 0.18s ease, opacity 0.18s ease',
                              transform: isHovered ? `translate(${slice.popX.toFixed(1)}px, ${slice.popY.toFixed(1)}px)` : 'translate(0px, 0px)',
                            }}
                            opacity={isDimmed ? 0.55 : 1}
                            onMouseEnter={() => setHoveredSettlementStatus({ name: slice.name, count: slice.count, pct: slice.pct, color: slice.color })}
                            onMouseLeave={() => setHoveredSettlementStatus(null)}
                          >
                            <path d={slice.pathData} fill={slice.color} stroke="#ffffff" strokeWidth="1.2" />
                            {slice.sliceAngle > 0.35 && slice.pctNum > 0 && (
                              <text
                                x={slice.labelX}
                                y={slice.labelY}
                                fill="#ffffff"
                                fontSize="8.5"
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
                      })}
                    </svg>
                  </div>

                  {/* Side Legend: Top 3 Statuses + Others */}
                  <div style={{ flex: 1, minWidth: '155px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {top3.map((item) => {
                      const isHovered = activeStatus?.name === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredSettlementStatus({ name: item.name, count: item.count, pct: item.pct, color: item.color })}
                          onMouseLeave={() => setHoveredSettlementStatus(null)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '5px 8px',
                            borderRadius: '6px',
                            backgroundColor: isHovered ? '#f1f5f9' : 'transparent',
                            cursor: 'pointer',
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
            })() : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '180px', color: '#64748b', fontSize: '13px' }}>
                No settlement status data available
              </div>
            )}
          </div>
        </div>

        {/* Main Section: Table + Details Side-by-Side Split Grid */}
        <div className={`ges-split-grid ${!selectedTransaction ? 'details-closed' : ''}`}>
          {/* Main Tabs & Table Card */}
          <div className="ges-table-card">
            {/* Tabs Bar */}
            <div className="ges-tabs-bar">
              {[
                'Pending Settlements',
                'Dispute Management',
                'Settlement Reports'
              ].map((tab) => (
                <div
                  key={tab}
                  className={`ges-tab-item ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                >
                  {tab}
                </div>
              ))}
            </div>

            {/* Filters Row */}
            <div className="ges-filters-row">
              <div className="ges-filters-left">
                <div className="ges-search-box">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Search trade ID, company, buyer, seller..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  className="ges-filter-select"
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                >
                  <option value="All Companies">All Companies</option>
                  {Array.from(new Set(transactionsList.map((t: any) => t.company).filter(Boolean))).map((comp: any) => (
                    <option key={comp} value={comp}>{comp}</option>
                  ))}
                </select>

                <select
                  className="ges-filter-select"
                  value={tradeTypeFilter}
                  onChange={(e) => setTradeTypeFilter(e.target.value)}
                >
                  <option value="All Trade Types">All Trade Types</option>
                  <option value="Equity">Equity</option>
                  <option value="Commodity">Commodity</option>
                </select>

                <select
                  className="ges-filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All Status">All Status</option>
                  <option value="Settled">Settled</option>
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Disputed">Disputed</option>
                </select>
              </div>

              <button
                className="ges-new-escrow-btn"
                type="button"
                onClick={() => setShowNewEscrowModal(true)}
              >
                <Landmark size={14} />
                <span>New Escrow</span>
              </button>
            </div>

            {/* Table */}
            <div className="ges-table-wrapper">
              <table className="ges-data-table">
                <thead>
                  <tr>
                    <th>Trade ID</th>
                    <th>Date &amp; Time</th>
                    <th>Buyer</th>
                    <th>Seller</th>
                    <th>Company</th>
                    <th>Escrow Amount (&#8377;)</th>
                    <th>Trade Value (&#8377;)</th>
                    <th>Settlement Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        No escrow transactions found matching the criteria.
                      </td>
                    </tr>
                  ) : filteredTransactions.slice((Math.min(currentPage, Math.max(1, Math.ceil(filteredTransactions.length / pageSize))) - 1) * pageSize, Math.min(currentPage, Math.max(1, Math.ceil(filteredTransactions.length / pageSize))) * pageSize).map((tx) => (
                    <tr
                      key={tx.id}
                      className={selectedTransaction?.id === tx.id ? 'active-row' : ''}
                      onClick={() => {
                        setSelectedTransaction(tx);
                        setDrawerTab('Overview');
                      }}
                      title="Click row to view side drawer details"
                    >
                      <td>
                        <span
                          className="ges-trade-id"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTransaction(tx);
                            setDrawerTab('Overview');
                          }}
                        >
                          {tx.tradeId}
                        </span>
                      </td>
                      <td>{tx.dateTime}</td>
                      <td>{tx.buyer}</td>
                      <td>{tx.seller}</td>
                      <td className="ges-company-name">{tx.company}</td>
                      <td className="ges-amount-bold">{tx.escrowAmount}</td>
                      <td>{tx.tradeValue}</td>
                      <td>{tx.settlementDate}</td>
                      <td>{getStatusBadge(tx.status)}</td>
                      <td>
                        <div className="ges-action-btns" style={{ justifyContent: 'center' }}>
                          <button
                            type="button"
                            className="ges-icon-btn"
                            title="View Details"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTransaction(tx);
                              setDrawerTab('Overview');
                            }}
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            type="button"
                            className="ges-icon-btn dots"
                            title="More Options"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTransaction(tx);
                              setDrawerTab('Overview');
                            }}
                          >
                            <MoreVertical size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {(() => {
              const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
              const safePage = Math.min(currentPage, totalPages);
              const startIdx = (safePage - 1) * pageSize;
              const endIdx = Math.min(startIdx + pageSize, filteredTransactions.length);
              return (
                <div className="ges-pagination-bar">
                  <span>
                    Showing {filteredTransactions.length === 0 ? 0 : startIdx + 1} to {endIdx} of {filteredTransactions.length} transactions
                  </span>
                  <div className="ges-pagination-controls">
                    <button
                      type="button"
                      className="ges-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    >
                      <ChevronLeft size={13} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        type="button"
                        key={page}
                        className={`ges-page-btn ${safePage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="ges-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Side Details Card (Directly beside the table, NO background overlay) */}
          {selectedTransaction && (
            <div className="ges-details-card">
              {/* Drawer Header */}
              <div className="ges-drawer-header">
                <div className="ges-drawer-header-top">
                  <div className="ges-drawer-header-badge">
                    <span className="ges-drawer-id-tag">{selectedTransaction.tradeId}</span>
                    {getStatusBadge(selectedTransaction.status)}
                  </div>
                  <button
                    type="button"
                    className="ges-drawer-close-btn"
                    onClick={() => setSelectedTransaction(null)}
                    title="Close details panel"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="ges-drawer-title-group">
                  <h2>Escrow Transaction Details</h2>
                  <p>Initiated on {selectedTransaction.dateTime}</p>
                </div>
              </div>

              {/* Top Highlight Amount Banner */}
              <div className="ges-drawer-banner">
                <div className="ges-drawer-amount-label">Escrow Locked Amount</div>
                <div className="ges-drawer-amount-val">&#8377; {selectedTransaction.escrowAmount}</div>
                <div className="ges-drawer-meta-grid">
                  <div className="ges-drawer-meta-col">
                    <span className="label">Trade Value</span>
                    <span className="val">&#8377; {selectedTransaction.tradeValue}</span>
                  </div>
                  <div className="ges-drawer-meta-col">
                    <span className="label">Settlement Date</span>
                    <span className="val">{selectedTransaction.settlementDate}</span>
                  </div>
                  <div className="ges-drawer-meta-col">
                    <span className="label">Entity</span>
                    <span className="val" title={selectedTransaction.company}>{selectedTransaction.company}</span>
                  </div>
                </div>
              </div>

              {/* Drawer Navigation Tabs */}
              <div className="ges-drawer-tabs">
                {(['Overview', 'Parties', 'Timeline', 'Documents'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`ges-drawer-tab-btn ${drawerTab === tab ? 'active' : ''}`}
                    onClick={() => setDrawerTab(tab)}
                  >
                    {tab === 'Parties' ? 'Parties & Accounts' : tab}
                  </button>
                ))}
              </div>

              {/* Drawer Body Content */}
              <div className="ges-drawer-body">
                {drawerTab === 'Overview' && (
                  <>
                    <div>
                      <h4 className="ges-drawer-section-title">
                        <Landmark size={14} />
                        <span>Trade &amp; Escrow Summary</span>
                      </h4>
                      <div className="ges-drawer-kv-grid">
                        <div className="ges-drawer-kv-item">
                          <span className="label">Company Name</span>
                          <span className="val">{selectedTransaction.company}</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Security Type</span>
                          <span className="val">Equity Shares</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Quantity Traded</span>
                          <span className="val">50,000 Units</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Share Price</span>
                          <span className="val">&#8377; 299.80</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Buyer</span>
                          <span className="val">{selectedTransaction.buyer}</span>
                        </div>
                        <div className="ges-drawer-kv-item">
                          <span className="label">Seller</span>
                          <span className="val">{selectedTransaction.seller}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="ges-drawer-section-title">
                        <Shield size={14} />
                        <span>Custody &amp; Banking Details</span>
                      </h4>
                      <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '11.5px', lineHeight: '1.6' }}>
                        <div>
                          <span style={{ color: '#64748B' }}>Designated Escrow Bank: </span>
                          <strong>HDFC Bank Ltd (Commercial Corporate Branch)</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748B' }}>Virtual Account Number: </span>
                          <strong style={{ color: '#2563EB' }}>HDFCESC004928192</strong>
                        </div>
                        <div>
                          <span style={{ color: '#64748B' }}>Custody Depository: </span>
                          <strong>NSDL - In-Transit Settlement Pool Vault</strong>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Parties' && (
                  <>
                    <div className="ges-drawer-party-card">
                      <div className="ges-drawer-party-header">
                        <span className="ges-drawer-party-role">Buyer Information</span>
                        <span className="ges-badge ges-badge-settled" style={{ padding: '2px 6px', fontSize: '10px' }}>KYC Verified</span>
                      </div>
                      <div className="ges-drawer-party-name">{selectedTransaction.buyer}</div>
                      <div className="ges-drawer-party-meta">
                        <div>Member ID: <strong>ATG-B10023</strong></div>
                        <div>Bank: <strong>HDFC Bank A/C ****8192</strong></div>
                        <div className="ges-drawer-lock-verified">
                          <CheckCircle2 size={13} />
                          <span>Funds Locked: &#8377; {selectedTransaction.escrowAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="ges-drawer-party-card">
                      <div className="ges-drawer-party-header">
                        <span className="ges-drawer-party-role">Seller Information</span>
                        <span className="ges-badge ges-badge-settled" style={{ padding: '2px 6px', fontSize: '10px' }}>KYC Verified</span>
                      </div>
                      <div className="ges-drawer-party-name">{selectedTransaction.seller}</div>
                      <div className="ges-drawer-party-meta">
                        <div>Member ID: <strong>ATG-S94012</strong></div>
                        <div>Depository: <strong>NSDL / IN3001241098234</strong></div>
                        <div className="ges-drawer-lock-verified">
                          <CheckCircle2 size={13} />
                          <span>Shares Locked: 50,000 Equity Shares</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {drawerTab === 'Timeline' && (
                  <div className="ges-drawer-timeline">
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Trade Matched &amp; Agreement Signed</span>
                      <span className="ges-drawer-tl-time">{selectedTransaction.dateTime}</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Buyer Funds Deposited into Escrow Pool</span>
                      <span className="ges-drawer-tl-time">16 Sep 2026, 11:28 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Seller Shares Locked in Depository Vault</span>
                      <span className="ges-drawer-tl-time">16 Sep 2026, 11:32 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" />
                      <span className="ges-drawer-tl-title">Compliance &amp; Anti-Fraud Clearance</span>
                      <span className="ges-drawer-tl-time">17 Sep 2026, 10:15 AM</span>
                    </div>
                    <div className="ges-drawer-tl-item">
                      <div className="ges-drawer-tl-dot" style={{ backgroundColor: selectedTransaction.status === 'Settled' ? '#10B981' : '#F59E0B' }} />
                      <span className="ges-drawer-tl-title">Final Settlement &amp; Fund Transfer</span>
                      <span className="ges-drawer-tl-time">Scheduled: {selectedTransaction.settlementDate}</span>
                    </div>
                  </div>
                )}

                {drawerTab === 'Documents' && (
                  <div>
                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Escrow_Agreement_{selectedTransaction.tradeId}.pdf</div>
                          <div className="ges-drawer-doc-size">2.4 MB • Signed by Both Parties</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>

                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Share_Lock_Certificate.pdf</div>
                          <div className="ges-drawer-doc-size">1.1 MB • NSDL Custody Deposit</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>

                    <div className="ges-drawer-doc-item">
                      <div className="ges-drawer-doc-left">
                        <FileText size={16} />
                        <div>
                          <div className="ges-drawer-doc-name">Bank_Challan_Receipt.pdf</div>
                          <div className="ges-drawer-doc-size">840 KB • HDFC Wire Reference</div>
                        </div>
                      </div>
                      <button type="button" className="ges-drawer-doc-download" title="Download Document">
                        <Download size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Sticky Footer */}
              <div className="ges-drawer-footer">
                <button
                  type="button"
                  className="ges-btn-cancel"
                  onClick={() => setSelectedTransaction(null)}
                >
                  Close Panel
                </button>
                <button
                  type="button"
                  className="ges-btn-submit"
                  onClick={() => alert(`Escrow statement for ${selectedTransaction.tradeId} downloaded successfully.`)}
                >
                  Download Statement
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Cards Grid - Strict 1 Row */}
        <div className="ges-bottom-grid">
          {/* Card 1: Pending Settlement Summary */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <Clock size={15} color="#F97316" />
                <span>Pending Settlement Summary</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <table className="ges-mini-table">
              <thead>
                <tr>
                  <th style={{ width: '48%' }}>Company</th>
                  <th style={{ width: '22%', textAlign: 'center' }}>No. of Trades</th>
                  <th style={{ width: '30%', textAlign: 'right' }}>Amount (&#8377;)</th>
                </tr>
              </thead>
              <tbody>
                {(pendingSettlementSummary || []).map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500, color: '#0F172A' }}>{item.company}</td>
                    <td style={{ textAlign: 'center' }}>{item.trades}</td>
                    <td style={{ fontWeight: 600, textAlign: 'right' }}>{item.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 2: Recent Settlement Activity */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <ArrowRightLeft size={15} color="#2563EB" />
                <span>Recent Settlement Activity</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <table className="ges-mini-table">
              <thead>
                <tr>
                  <th style={{ width: '27%' }}>Date &amp; Time</th>
                  <th style={{ width: '19%' }}>Trade ID</th>
                  <th style={{ width: '22%' }}>Company</th>
                  <th style={{ width: '18%', textAlign: 'right' }}>Amount (&#8377;)</th>
                  <th style={{ width: '14%', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {(recentSettlementActivity || []).map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontSize: '10.5px', color: '#64748B' }}>{item.dateTime}</td>
                    <td style={{ color: '#2563EB', fontWeight: 600 }}>{item.tradeId}</td>
                    <td title={item.company}>{item.company}</td>
                    <td style={{ fontWeight: 600, textAlign: 'right' }}>{item.amount}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="ges-badge ges-badge-settled" style={{ padding: '1px 6px', fontSize: '10px' }}>
                        Settled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card 3: Key Insights */}
          <div className="ges-bottom-card">
            <div className="ges-bottom-card-header">
              <div className="ges-bottom-card-title">
                <BarChart3 size={15} color="#2563EB" />
                <span>Key Insights</span>
              </div>
              <span className="ges-bottom-view-all">View All</span>
            </div>

            <div className="ges-insights-list">
              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-orange">
                  <Clock size={13} />
                </div>
                <div>
                  <strong>72.4%</strong> of trades are settled within T+2 days
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-blue">
                  <Info size={13} />
                </div>
                <div>
                  <strong>12.3 Cr</strong> pending settlement amount
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-red">
                  <ShieldAlert size={13} />
                </div>
                <div>
                  <strong>1.8 Cr</strong> under dispute (3.3% of total trades)
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-yellow">
                  <Clock size={13} />
                </div>
                <div>
                  Average settlement time: <strong>1.2 days</strong>
                </div>
              </div>

              <div className="ges-insight-item">
                <div className="ges-insight-icon ges-insight-green">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  Settlement success rate: <strong>96.7%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* New Escrow Modal */}
      {showNewEscrowModal && (
        <div className="ges-modal-overlay" onClick={() => setShowNewEscrowModal(false)}>
          <div
            className="ges-modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '92vw', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '14px' }}
          >
            <div className="ges-modal-header" style={{ alignItems: 'center' }}>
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
                  <Landmark size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Initiate Group Escrow Account</h2>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Create a new escrow account and lock settlement funds</p>
                </div>
              </div>
              <button
                type="button"
                className="ges-modal-close"
                onClick={() => setShowNewEscrowModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ges-modal-body">
              <div className="ges-form-group">
                <label>Company</label>
                <select
                  value={newEscrowForm.company}
                  onChange={(e) => setNewEscrowForm({ ...newEscrowForm, company: e.target.value })}
                >
                  <option value="">Select Company</option>
                  {Array.from(new Set(transactionsList.map((t: any) => t.company).filter(Boolean))).map((comp: any) => (
                    <option key={comp} value={comp}>{comp}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div className="ges-form-group">
                  <label>Buyer Name</label>
                  <input
                    type="text"
                    placeholder="Enter buyer name"
                    value={newEscrowForm.buyer}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, buyer: e.target.value })}
                  />
                </div>
                <div className="ges-form-group">
                  <label>Seller Name</label>
                  <input
                    type="text"
                    placeholder="Enter seller name"
                    value={newEscrowForm.seller}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, seller: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div className="ges-form-group">
                  <label>Trade Value (&#8377;)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50,00,000"
                    value={newEscrowForm.tradeValue}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, tradeValue: e.target.value })}
                  />
                </div>
                <div className="ges-form-group">
                  <label>Escrow Lock Amount (&#8377;)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50,00,000"
                    value={newEscrowForm.escrowAmount}
                    onChange={(e) => setNewEscrowForm({ ...newEscrowForm, escrowAmount: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="ges-modal-footer">
              <button
                type="button"
                className="ges-btn-cancel"
                onClick={() => setShowNewEscrowModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ges-btn-submit"
                onClick={() => {
                  alert('New Group Escrow account created successfully.');
                  setShowNewEscrowModal(false);
                }}
              >
                Create Escrow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupEscrowSettlement;
