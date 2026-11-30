import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  BarChart2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Headset,
  RefreshCw,
  RotateCcw,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Header from '../../components/Header';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/memberdashboardstyle/transactions.css';
import {
  downloadPortfolioCsv,
  fetchPortfolioJson,
} from '../portfolio/portfolioApi';

interface TransactionInsights {
  totalCount: number;
  buyCount: number;
  buyPercent: number;
  sellCount: number;
  sellPercent: number;
  transferCount: number;
  transferPercent: number;
}

interface TransactionRow {
  uid: string;
  referenceId: string;
  dateIso: string;
  date: string;
  timestampFormatted: string;
  companyId?: number | null;
  company: string;
  symbol: string;
  type: 'Buy' | 'Sell' | 'Transfer' | string;
  shares: number;
  price?: number | null;
  formattedPrice: string;
  amount: number;
  formattedAmount: string;
  status: string;
  source: string;
  detailsSummary: string;
}

interface ActivityFeedItem {
  id: string;
  title: string;
  description: string;
  relativeTime: string;
  activityType: string;
}

interface MemberTransactionsData {
  userId: number;
  memberId: string;
  userName: string;
  asOfFormatted: string;
  activePeriod: string;
  periodSubtitle: string;
  totalTransactions: number;
  buyCount: number;
  buyAmount: number;
  formattedBuyAmount: string;
  sellCount: number;
  sellAmount: number;
  formattedSellAmount: string;
  transferCount: number;
  transferAmount: number;
  formattedTransferAmount: string;
  insights: TransactionInsights;
  availableCompanies: string[];
  availableStatuses: string[];
  transactions: TransactionRow[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  recentActivity: ActivityFeedItem[];
}

const PERIOD_OPTIONS = [
  { key: '1M', label: 'Last 1 Month' },
  { key: '3M', label: 'Last 3 Months' },
  { key: '6M', label: 'Last 6 Months' },
  { key: '1Y', label: 'Last 1 Year' },
  { key: 'ALL', label: 'All Time' },
] as const;

const DEFAULT_PAGE_SIZE = 10;

const GoeazymartLogo: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="#bef264" strokeWidth="2.5" />
    <circle cx="12" cy="12" r="4" fill="#bef264" />
  </svg>
);

const AtirathLogo: React.FC<{ color1?: string; color2?: string }> = ({
  color1 = 'white',
  color2 = 'white',
}) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L2 22h9l3-6.5L12 2z" fill={color1} />
    <path
      d="M12 2l10 20h-9l-3-6.5L12 2z"
      fill={color2}
      opacity={color2 === 'white' ? 0.8 : 1}
    />
  </svg>
);

const CompanyIcon: React.FC<{ company: string }> = ({ company }) => {
  const lower = company.toLowerCase();
  if (lower.includes('goeazy')) {
    return (
      <div
        className="company-logo"
        style={{
          backgroundColor: '#15803d',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '8px',
          verticalAlign: 'middle',
        }}
      >
        <GoeazymartLogo />
      </div>
    );
  }
  if (lower.includes('holdings')) {
    return (
      <div
        className="company-logo"
        style={{
          backgroundColor: '#f8fafc',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid #e2e8f0',
          marginRight: '8px',
          verticalAlign: 'middle',
        }}
      >
        <AtirathLogo color1="#e53e3e" color2="#3182ce" />
      </div>
    );
  }
  const bg = lower.includes('vantara') ? '#166534' : '#1e40af';
  return (
    <div
      className="company-logo"
      style={{
        backgroundColor: bg,
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '8px',
        verticalAlign: 'middle',
      }}
    >
      <AtirathLogo color1="white" color2="white" />
    </div>
  );
};

const formatDateLabel = (dateStr: string): string => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const toStatusClass = (status: string): string =>
  status.trim().toLowerCase().replace(/\s+/g, '-');

const renderActivityBadgeIcon = (activityType: string): React.ReactNode => {
  switch (activityType) {
    case 'sell':
      return <ArrowDown size={16} />;
    case 'transfer':
      return <ArrowRightLeft size={16} />;
    case 'settle':
      return <Check size={16} />;
    default:
      return <ArrowUp size={16} />;
  }
};

const Transactions: React.FC = () => {
  const navigate = useNavigate();

  const [periodFilter, setPeriodFilter] = useState<string>('3M');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  const [companyFilter, setCompanyFilter] = useState<string>('All Companies');
  const [typeFilter, setTypeFilter] = useState<string>('All Types');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [refreshNonce, setRefreshNonce] = useState<number>(0);

  const [data, setData] = useState<MemberTransactionsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const [selectedTxn, setSelectedTxn] = useState<TransactionRow | null>(null);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const buildQueryString = useCallback(
    (includePagination: boolean): string => {
      const params = new URLSearchParams();
      params.set('period', periodFilter);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      params.set('company', companyFilter);
      params.set('type', typeFilter);
      params.set('status', statusFilter);
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (includePagination) {
        params.set('page', String(page));
        params.set('size', String(DEFAULT_PAGE_SIZE));
      }
      return params.toString();
    },
    [
      periodFilter,
      startDate,
      endDate,
      companyFilter,
      typeFilter,
      statusFilter,
      debouncedSearch,
      page,
    ]
  );

  useEffect(() => {
    let cancelled = false;

    const loadTransactions = async () => {
      try {
        const qs = buildQueryString(true);
        const result = await fetchPortfolioJson<MemberTransactionsData>(
          `/portfolio/member-transactions?${qs}`,
          'Failed to load member transactions.'
        );
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to reach transactions service.'
          );
        }
      }
    };

    void loadTransactions();
    return () => {
      cancelled = true;
    };
  }, [buildQueryString, refreshNonce]);

  const handleReset = () => {
    setError(null);
    setPeriodFilter('3M');
    setStartDate('');
    setEndDate('');
    setShowDatePicker(false);
    setCompanyFilter('All Companies');
    setTypeFilter('All Types');
    setStatusFilter('All Status');
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  const handleRetry = () => {
    setError(null);
    setRefreshNonce((prev) => prev + 1);
  };

  const handlePeriodSelect = (nextPeriod: string) => {
    setError(null);
    setPeriodFilter(nextPeriod);
    setStartDate('');
    setEndDate('');
    setShowDatePicker(false);
    setPage(1);
  };

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setError(null);
    setter(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!data || nextPage < 1 || nextPage > data.totalPages || nextPage === page) {
      return;
    }
    setError(null);
    setPage(nextPage);
  };

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      const qs = buildQueryString(false);
      await downloadPortfolioCsv(
        `/portfolio/download/member-transactions?${qs}`,
        'transactions.csv'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export transactions CSV.');
    } finally {
      setExporting(false);
    }
  };

  const transactions = data?.transactions ?? [];
  const totalElements = data?.totalElements ?? 0;
  const currentPage = data?.currentPage ?? page;
  const totalPages = data?.totalPages ?? 1;
  const pageSize = data?.pageSize ?? DEFAULT_PAGE_SIZE;
  const showingFrom = totalElements === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalElements);

  const insights = data?.insights;
  const insightsTotal = insights?.totalCount ?? 0;
  const insightsData =
    insightsTotal > 0
      ? [
          { name: 'Buy', value: insights?.buyCount ?? 0, color: '#22c55e' },
          { name: 'Sell', value: insights?.sellCount ?? 0, color: '#ef4444' },
          { name: 'Transfer', value: insights?.transferCount ?? 0, color: '#a855f7' },
        ]
      : [{ name: 'Empty', value: 1, color: '#e2e8f0' }];

  const dateFilterLabel =
    startDate || endDate
      ? `${startDate ? formatDateLabel(startDate) : 'Start'} - ${endDate ? formatDateLabel(endDate) : 'Now'}`
      : PERIOD_OPTIONS.find((p) => p.key === periodFilter)?.label ?? 'Last 3 Months';

  const recentActivity = data?.recentActivity ?? [];
  const companyOptions = data?.availableCompanies ?? [];
  const statusOptions = data?.availableStatuses ?? [
    'Completed',
    'Settled',
    'In Escrow',
    'Pending',
    'Open',
    'Cancelled',
    'Rejected',
  ];

  const pageNumbers = (() => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  })();

  return (
    <div className="transactions-container">
      <Header />
      <div className="t-main-content">
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '10px 14px',
              borderRadius: '10px',
              marginBottom: '16px',
              fontSize: '13px',
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRetry}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                color: '#991b1b',
                border: '1px solid #fca5a5',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={12} />
              Retry
            </button>
          </div>
        )}

        {/* Page Header */}
        <div className="t-header" style={{ alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>
              Recent Transactions
            </h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
              View and track all your buy, sell and transfer transactions across Atirath Group companies.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              {data?.asOfFormatted ?? 'Live'}
            </div>
            <button
              type="button"
              className="t-export-btn"
              disabled={exporting}
              onClick={handleExport}
            >
              {exporting ? 'Exporting...' : 'Export'} <Download size={16} />
            </button>
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="t-layout-grid">
          {/* Left Column */}
          <div className="t-left-col">
            {/* KPI Cards */}
            <div className="t-kpi-row">
              <div className="t-kpi-card">
                <div className="t-kpi-icon blue">
                  <Wallet size={24} />
                </div>
                <div className="t-kpi-info">
                  <span className="t-kpi-label">Total Transactions</span>
                  <span className="t-kpi-val">
                    {data?.totalTransactions ?? 0}
                  </span>
                  <span className="t-kpi-sub">{data?.periodSubtitle ?? 'in the last 3 months'}</span>
                </div>
              </div>
              <div className="t-kpi-card">
                <div className="t-kpi-icon green">
                  <ArrowUp size={24} />
                </div>
                <div className="t-kpi-info">
                  <span className="t-kpi-label">Buy Transactions</span>
                  <span className="t-kpi-val">
                    {data?.buyCount ?? 0}
                  </span>
                  <span className="t-kpi-sub" style={{ color: '#475569', fontWeight: 600 }}>
                    {data?.formattedBuyAmount ?? '₹ 0'}
                  </span>
                </div>
              </div>
              <div className="t-kpi-card">
                <div className="t-kpi-icon red">
                  <ArrowDown size={24} />
                </div>
                <div className="t-kpi-info">
                  <span className="t-kpi-label">Sell Transactions</span>
                  <span className="t-kpi-val">
                    {data?.sellCount ?? 0}
                  </span>
                  <span className="t-kpi-sub" style={{ color: '#475569', fontWeight: 600 }}>
                    {data?.formattedSellAmount ?? '₹ 0'}
                  </span>
                </div>
              </div>
              <div className="t-kpi-card">
                <div className="t-kpi-icon purple">
                  <ArrowRightLeft size={24} />
                </div>
                <div className="t-kpi-info">
                  <span className="t-kpi-label">Transfer Transactions</span>
                  <span className="t-kpi-val">
                    {data?.transferCount ?? 0}
                  </span>
                  <span className="t-kpi-sub" style={{ color: '#475569', fontWeight: 600 }}>
                    {data?.formattedTransferAmount ?? '₹ 0'}
                  </span>
                </div>
              </div>
            </div>

            {/* Main Card (Table) */}
            <div className="t-main-card">
              {/* Filters */}
              <div className="t-filters-row">
                <div
                  className="t-filter-input"
                  onClick={() => setShowDatePicker((prev) => !prev)}
                  style={{ position: 'relative' }}
                >
                  <Calendar size={14} style={{ marginRight: '8px', color: '#3b82f6' }} />
                  {dateFilterLabel}

                  {showDatePicker && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '110%',
                        left: 0,
                        background: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '12px',
                        zIndex: 20,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        minWidth: '220px',
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '4px' }}>
                        {PERIOD_OPTIONS.map((opt) => (
                          <button
                            type="button"
                            key={opt.key}
                            onClick={() => handlePeriodSelect(opt.key)}
                            style={{
                              fontSize: '11px',
                              padding: '3px 8px',
                              borderRadius: '4px',
                              border: '1px solid #e2e8f0',
                              background:
                                !startDate && !endDate && periodFilter === opt.key
                                  ? '#eff6ff'
                                  : '#ffffff',
                              color:
                                !startDate && !endDate && periodFilter === opt.key
                                  ? '#1d4ed8'
                                  : '#475569',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            {opt.key === 'ALL' ? 'All Time' : opt.key}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <label style={{ fontSize: '12px', color: '#64748b', width: '36px' }}>
                          From:
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => {
                            setStartDate(e.target.value);
                            setPage(1);
                          }}
                          style={{
                            border: '1px solid #e2e8f0',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '12px',
                            outline: 'none',
                            flex: 1,
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <label style={{ fontSize: '12px', color: '#64748b', width: '36px' }}>
                          To:
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => {
                            setEndDate(e.target.value);
                            setPage(1);
                          }}
                          style={{
                            border: '1px solid #e2e8f0',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '12px',
                            outline: 'none',
                            flex: 1,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="t-filter-input">
                  <select
                    aria-label="Filter by company"
                    value={companyFilter}
                    onChange={(e) => handleFilterChange(setCompanyFilter, e.target.value)}
                  >
                    <option value="All Companies">All Companies</option>
                    {companyOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </div>

                <div className="t-filter-input">
                  <select
                    aria-label="Filter by type"
                    value={typeFilter}
                    onChange={(e) => handleFilterChange(setTypeFilter, e.target.value)}
                  >
                    <option value="All Types">All Types</option>
                    <option value="Buy">Buy</option>
                    <option value="Sell">Sell</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                  <ChevronDown size={14} />
                </div>

                <div className="t-filter-input">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
                  >
                    <option value="All Status">All Status</option>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </div>

                <div className="t-filter-input search">
                  <Search size={14} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search transactions..."
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="t-reset-btn"
                  onClick={handleReset}
                  title="Reset Filters"
                >
                  <RotateCcw size={16} />
                </button>
              </div>

              {/* Table */}
              <div className="t-table-wrap">
                <table className="t-table">
                  <thead>
                    <tr>
                      <th className="col-date">Date</th>
                      <th className="col-company">Company</th>
                      <th className="col-type">Type</th>
                      <th className="col-shares">Shares</th>
                      <th className="col-price">Price (₹)</th>
                      <th className="col-amount">Amount (₹)</th>
                      <th className="col-status">Status</th>
                      <th className="col-ref">Reference ID</th>
                      <th className="col-action">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}
                        >
                          No transactions found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((txn) => (
                        <tr key={txn.uid}>
                          <td className="col-date" style={{ color: '#64748b' }}>{txn.date}</td>
                          <td className="col-company" style={{ fontWeight: 500 }}>
                            <div className="t-company-cell">
                              <CompanyIcon company={txn.company} />
                              <span className="t-company-name">{txn.company}</span>
                            </div>
                          </td>
                          <td className={`col-type t-type-${txn.type.toLowerCase()}`}>{txn.type}</td>
                          <td className="col-shares">{txn.shares.toLocaleString('en-IN')}</td>
                          <td className="col-price">{txn.formattedPrice}</td>
                          <td className="col-amount" style={{ fontWeight: 600 }}>{txn.formattedAmount}</td>
                          <td className="col-status">
                            <span className={`t-status-badge ${toStatusClass(txn.status)}`}>
                              {txn.status}
                            </span>
                          </td>
                          <td className="col-ref" style={{ color: '#64748b' }}>{txn.referenceId}</td>
                          <td className="col-action">
                            <button
                              type="button"
                              className="t-action-btn"
                              onClick={() => setSelectedTxn(txn)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="t-pagination-row">
                <div className="t-pagination-text">
                  Showing {showingFrom} - {showingTo} of {totalElements} transactions
                </div>
                <div className="t-pagination-controls">
                  <button
                    type="button"
                    aria-label="Previous page"
                    className="t-page-btn"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    style={{ opacity: currentPage <= 1 ? 0.5 : 1 }}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {pageNumbers.map((pageNum) => (
                    <button
                      type="button"
                      key={pageNum}
                      className={`t-page-btn ${currentPage === pageNum ? 'active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Next page"
                    className="t-page-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    style={{ opacity: currentPage >= totalPages ? 0.5 : 1 }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="t-right-col">
            {/* Insights */}
            <div className="t-widget">
              <div style={{ marginBottom: '16px' }}>
                <div className="t-widget-title" style={{ marginBottom: '12px' }}>
                  <BarChart2 size={18} className="icon" /> Transaction Insights
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div className="t-filter-input" style={{ padding: '4px 8px', fontSize: '11px' }}>
                    <select
                      aria-label="Insights period"
                      value={periodFilter}
                      onChange={(e) => handlePeriodSelect(e.target.value)}
                      style={{ fontSize: '11px' }}
                    >
                      {PERIOD_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={12} />
                  </div>
                </div>
              </div>

              <div
                style={{
                  position: 'relative',
                  height: '180px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={insightsData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={insightsTotal > 0 ? 2 : 0}
                      dataKey="value"
                      stroke="none"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {insightsData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
                    {insightsTotal}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Transactions</div>
                </div>
              </div>

              <div className="t-donut-legend">
                <div className="t-legend-item">
                  <div className="t-legend-header">
                    <span className="t-legend-dot" style={{ backgroundColor: '#22c55e' }}></span>{' '}
                    Buy
                  </div>
                  <div>
                    <span className="t-legend-val">{insights?.buyCount ?? 0}</span>
                    <span className="t-legend-pct">({insights?.buyPercent ?? 0}%)</span>
                  </div>
                </div>
                <div className="t-legend-item">
                  <div className="t-legend-header">
                    <span className="t-legend-dot" style={{ backgroundColor: '#ef4444' }}></span>{' '}
                    Sell
                  </div>
                  <div>
                    <span className="t-legend-val">{insights?.sellCount ?? 0}</span>
                    <span className="t-legend-pct">({insights?.sellPercent ?? 0}%)</span>
                  </div>
                </div>
                <div className="t-legend-item">
                  <div className="t-legend-header">
                    <span className="t-legend-dot" style={{ backgroundColor: '#a855f7' }}></span>{' '}
                    Transfer
                  </div>
                  <div>
                    <span className="t-legend-val">{insights?.transferCount ?? 0}</span>
                    <span className="t-legend-pct">({insights?.transferPercent ?? 0}%)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="t-widget">
              <div className="t-widget-header">
                <div className="t-widget-title">Recent Activity</div>
                <Link
                  to="/orders"
                  style={{
                    color: '#3b82f6',
                    fontSize: '12px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  View All &rarr;
                </Link>
              </div>
              <div className="t-activity-list">
                {recentActivity.length === 0 ? (
                  <div style={{ color: '#64748b', fontSize: '12px', padding: '8px 0' }}>
                    No recent transactions yet.
                  </div>
                ) : (
                  recentActivity.map((act) => (
                    <div className="t-activity-item" key={act.id}>
                      <div className={`t-activity-icon ${act.activityType}`}>
                        {renderActivityBadgeIcon(act.activityType)}
                      </div>
                      <div className="t-activity-info">
                        <div className="t-activity-title">{act.title}</div>
                        <div className="t-activity-desc">{act.description}</div>
                      </div>
                      <div className="t-activity-time">{act.relativeTime}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Support Card */}
            <div className="t-support-card">
              <div className="t-support-icon">
                <Headset size={20} />
              </div>
              <div>
                <div className="t-support-title">Need Help?</div>
                <div className="t-support-desc">
                  For any transaction related queries, our support team is here to help.
                </div>
                <button
                  type="button"
                  className="t-support-btn"
                  onClick={() => setShowSupportModal(true)}
                >
                  Contact Support &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {selectedTxn && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedTxn(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '460px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                  Transaction Details
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                  {selectedTxn.referenceId} • {selectedTxn.detailsSummary}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close transaction details"
                onClick={() => setSelectedTxn(null)}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Company</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                  {selectedTxn.company} {selectedTxn.symbol ? `(${selectedTxn.symbol})` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Date &amp; Time</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                  {selectedTxn.timestampFormatted}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Type</span>
                <span className={`t-type-${selectedTxn.type.toLowerCase()}`}>{selectedTxn.type}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Shares</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                  {selectedTxn.shares.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Price per Share</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                  {selectedTxn.formattedPrice === '-' ? '-' : `₹ ${selectedTxn.formattedPrice}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Total Amount</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>
                  {selectedTxn.formattedAmount === '-' ? '-' : `₹ ${selectedTxn.formattedAmount}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748b' }}>Status</span>
                <span className={`t-status-badge ${toStatusClass(selectedTxn.status)}`}>
                  {selectedTxn.status}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '20px',
                paddingTop: '14px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              {selectedTxn.source === 'ORDER' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTxn(null);
                    navigate('/orders');
                  }}
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    border: '1px solid #bfdbfe',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  View in Orders
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedTxn(null)}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {showSupportModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSupportModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '420px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              Transaction Support Desk
            </h3>
            <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>
              Share your Member ID (<strong>{data?.memberId ?? 'Member'}</strong>) and Reference ID
              with our support desk for settlement or order assistance:
            </p>
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '13px',
                color: '#0f172a',
                marginBottom: '16px',
              }}
            >
              <div>
                <strong>Email:</strong> support@atirathgroup.com
              </div>
              <div style={{ marginTop: '4px' }}>
                <strong>Hours:</strong> Mon – Sat, 09:00 AM – 06:00 PM IST
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowSupportModal(false);
                  navigate('/notifications');
                }}
                style={{
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View Notifications
              </button>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
