import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import { 
  Calendar, Clock, Download, ChevronLeft, ChevronRight, ChevronDown, TrendingUp, AlertCircle
} from 'lucide-react';
import '../../style/internalmarketstyle/RecentTradesTab.css';
import {
  formatIndianNumber,
  formatInrCurrency,
  marketFetch,
  unwrapApiData,
} from './marketApi';

export interface MarketTradeItem {
  tradeId: number;
  tradeNo: string;
  companyId: number;
  symbol: string;
  companyName: string;
  quantity: number;
  tradePrice: number;
  tradeValue: number;
  executedAt: string;
  status?: string;
  orderSide?: string;
  isBuy?: boolean;
  buyerName?: string;
  sellerName?: string;
}

export interface CompanySummary {
  companyId: number;
  symbol: string;
  companyName: string;
  currentPrice: number;
  highPrice?: number;
  lowPrice?: number;
  high52Week?: number;
  low52Week?: number;
  volume24h?: number;
}

export interface RecentTradesTabProps {
  companyId?: number;
  symbol?: string;
  companyOverview?: any;
}

const formatCurrency = formatInrCurrency;
const formatNumber = formatIndianNumber;

const isTradeBuy = (t: MarketTradeItem): boolean => {
  if (t.orderSide) return t.orderSide.toUpperCase() === 'BUY';
  return t.isBuy !== false;
};

const RecentTradesTab: React.FC<RecentTradesTabProps> = ({ companyId, symbol, companyOverview }) => {
  const location = useLocation();

  const targetCompanyId = companyId || Number(location.state?.companyId) || 3;
  const targetSymbol = symbol || companyOverview?.symbol || location.state?.symbol || 'ATG-H';

  // API State (100% Real Backend Data)
  const [trades, setTrades] = useState<MarketTradeItem[]>([]);
  const [company, setCompany] = useState<CompanySummary | null>(companyOverview || null);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | '7D'>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Buy' | 'Sell'>('All');
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(15);
  const [isRowsOpen, setIsRowsOpen] = useState<boolean>(false);

  // 1. Direct Page API Call: Fetch Company & Trades (+ live refresh)
  const fetchRecentTrades = useCallback(async (silent = false) => {
    if (!silent) {
      setError(null);
    }
    try {
      let fetchedTrades: MarketTradeItem[] = [];

      // 1. Try company-specific trades endpoint
      try {
        const tradesRes = await marketFetch(`/market/trades/company/${targetCompanyId}?limit=200`);
        if (tradesRes.ok) {
          const body = await tradesRes.json();
          const raw = unwrapApiData<MarketTradeItem[]>(body, []);
          if (Array.isArray(raw) && raw.length > 0) {
            fetchedTrades = raw;
          }
        }
      } catch (e) {
        console.warn('Company trades fetch omitted:', e);
      }

      // 2. Fallback: try market/trades/recent
      if (fetchedTrades.length === 0) {
        try {
          const recentRes = await marketFetch('/market/trades/recent?limit=100');
          if (recentRes.ok) {
            const body = await recentRes.json();
            const raw = unwrapApiData<any[]>(body, []);
            if (Array.isArray(raw) && raw.length > 0) {
              const matched = raw.filter((t: any) =>
                (t.companyId && Number(t.companyId) === Number(targetCompanyId)) ||
                (t.symbol && t.symbol.toUpperCase() === targetSymbol.toUpperCase())
              );
              if (matched.length > 0) {
                fetchedTrades = matched;
              }
            }
          }
        } catch (e) {
          console.warn('Recent trades fetch omitted:', e);
        }
      }

      // 3. Fallback: try trade/terminal endpoint
      if (fetchedTrades.length === 0) {
        try {
          const termRes = await marketFetch(`/trade/terminal/${encodeURIComponent(targetSymbol)}`);
          if (termRes.ok) {
            const body = await termRes.json();
            const termData = unwrapApiData<any>(body, null);
            if (termData?.recentTrades && Array.isArray(termData.recentTrades) && termData.recentTrades.length > 0) {
              fetchedTrades = termData.recentTrades.map((t: any, idx: number) => ({
                tradeId: t.tradeId || idx + 1,
                tradeNo: t.tradeNo || `TRD-${t.tradeId || idx + 1}`,
                companyId: targetCompanyId,
                symbol: targetSymbol,
                companyName: company?.companyName || companyOverview?.companyName || targetSymbol,
                quantity: t.quantity || 0,
                tradePrice: t.tradePrice || t.price || 0,
                tradeValue: t.tradeValue || t.value || ((t.tradePrice || t.price || 0) * (t.quantity || 0)),
                executedAt: t.executedAt || t.time || new Date().toISOString(),
                orderSide: t.type || t.orderSide || 'BUY',
                isBuy: (t.type || t.orderSide || 'BUY').toUpperCase() === 'BUY',
                buyerName: t.buyerName || 'Member',
                sellerName: t.sellerName || 'Member'
              }));
            }
          }
        } catch (e) {
          console.warn('Terminal trades lookup omitted:', e);
        }
      }

      // Also refresh company summary from backend
      try {
        const compRes = await marketFetch(`/market/companies/${targetCompanyId}`);
        if (compRes.ok) {
          const body = await compRes.json();
          setCompany(unwrapApiData<CompanySummary | null>(body, null));
        }
      } catch {
        // ignore
      }

      setTrades(fetchedTrades);
    } catch (err: any) {
      console.error('Failed to load recent trades:', err);
      if (!silent) {
        setError(err?.message || 'Could not load trades data from server.');
      }
    }
  }, [targetCompanyId, targetSymbol, companyOverview, company]);

  useEffect(() => {
    fetchRecentTrades(false);
    const interval = window.setInterval(() => fetchRecentTrades(true), 6000);
    return () => window.clearInterval(interval);
  }, [fetchRecentTrades]);

  // Filter Trades
  const filteredTrades = useMemo(() => {
    return trades.filter(t => {
      // Type Filter
      const isBuy = isTradeBuy(t);
      if (typeFilter === 'Buy' && !isBuy) return false;
      if (typeFilter === 'Sell' && isBuy) return false;

      // Date Filter
      if (dateFilter !== 'All' && t.executedAt) {
        const tradeDate = new Date(t.executedAt);
        const now = new Date();
        if (dateFilter === 'Today') {
          const isToday = tradeDate.getDate() === now.getDate() &&
                          tradeDate.getMonth() === now.getMonth() &&
                          tradeDate.getFullYear() === now.getFullYear();
          if (!isToday) return false;
        } else if (dateFilter === '7D') {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (tradeDate < sevenDaysAgo) return false;
        }
      }

      return true;
    });
  }, [trades, typeFilter, dateFilter]);

  // Derived Calculations for Trade Summary (100% Real from Backend API Data)
  const totalTradesCount = filteredTrades.length;
  const totalVolumeShares = filteredTrades.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const totalValueSum = filteredTrades.reduce((acc, curr) => acc + (curr.tradeValue || (curr.quantity * curr.tradePrice) || 0), 0);
  const avgTradePrice = totalVolumeShares > 0 ? (totalValueSum / totalVolumeShares) : (company?.currentPrice || 0);

  const tradePrices = filteredTrades.map(t => t.tradePrice).filter(p => typeof p === 'number' && !isNaN(p) && p > 0);
  const dayHigh = tradePrices.length > 0 ? Math.max(...tradePrices) : (company?.highPrice || company?.currentPrice || 0);
  const dayLow = tradePrices.length > 0 ? Math.min(...tradePrices) : (company?.lowPrice || company?.currentPrice || 0);

  // Distribution Data (Buy Trades vs Sell Trades)
  const buyTrades = filteredTrades.filter(t => isTradeBuy(t));
  const sellTrades = filteredTrades.filter(t => !isTradeBuy(t));
  const buyQty = buyTrades.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const sellQty = sellTrades.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

  const buyPct = totalVolumeShares > 0 ? ((buyQty / totalVolumeShares) * 100).toFixed(1) : '0';
  const sellPct = totalVolumeShares > 0 ? ((sellQty / totalVolumeShares) * 100).toFixed(1) : '0';

  const donutData = useMemo(() => {
    if (totalVolumeShares === 0) {
      return [{ name: 'No Volume', value: 1, color: '#E2E8F0' }];
    }
    const data = [];
    if (buyQty > 0) data.push({ name: 'Buy Trades', value: buyQty, color: '#10B981' });
    if (sellQty > 0) data.push({ name: 'Sell Trades', value: sellQty, color: '#EF4444' });
    return data.length > 0 ? data : [{ name: 'Neutral', value: 1, color: '#10B981' }];
  }, [buyQty, sellQty, totalVolumeShares]);

  // Recent Large Trades (Top 5 by Value)
  const largeTrades = useMemo(() => {
    return [...filteredTrades]
      .sort((a, b) => (b.tradeValue || (b.quantity * b.tradePrice)) - (a.tradeValue || (a.quantity * a.tradePrice)))
      .slice(0, 5);
  }, [filteredTrades]);

  // Pagination Slice
  const totalPages = Math.ceil(filteredTrades.length / rowsPerPage) || 1;
  const paginatedTrades = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredTrades.slice(start, start + rowsPerPage);
  }, [filteredTrades, currentPage, rowsPerPage]);

  const startRow = filteredTrades.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const endRow = Math.min(currentPage * rowsPerPage, filteredTrades.length);

  // CSV Download Action
  const handleDownloadCSV = () => {
    if (filteredTrades.length === 0) return;
    const headers = ['#', 'Trade No', 'Date Time', 'Symbol', 'Price (INR)', 'Quantity', 'Value (INR)', 'Side', 'Status'];
    const rows = filteredTrades.map((t, idx) => [
      idx + 1,
      `"${t.tradeNo || ''}"`,
      `"${t.executedAt ? new Date(t.executedAt).toLocaleString('en-IN') : ''}"`,
      `"${t.symbol || targetSymbol}"`,
      t.tradePrice,
      t.quantity,
      t.tradeValue,
      `"${t.orderSide || (t.isBuy !== false ? 'BUY' : 'SELL')}"`,
      `"${t.status || 'EXECUTED'}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `recent_trades_${targetSymbol}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '14px', textAlign: 'center' }}>
        <AlertCircle size={44} color="#EF4444" />
        <h3 style={{ color: '#0A1147', margin: 0 }}>Failed to Load Recent Trades</h3>
        <p style={{ color: '#64748B', maxWidth: '400px', margin: 0 }}>{error}</p>
        <button 
          type="button" 
          className="rt-filter-dropdown" 
          onClick={() => fetchRecentTrades()}
          style={{ width: 'auto', padding: '10px 24px', marginTop: '12px', background: '#1A56DB', color: '#FFF' }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="rt-container">
      {/* Main Content Grid */}
      <div className="rt-main-grid">
        
        {/* Left Column: Trades Table */}
        <div className="rt-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="rt-card-header">
            <h3 className="rt-card-title">Recent Trades ({targetSymbol})</h3>
            <div className="rt-filters">
              {/* Date Filter Dropdown */}
              <div style={{ position: 'relative' }}>
                <div 
                  className="rt-filter-dropdown" 
                  onClick={() => setIsDateOpen(!isDateOpen)}
                >
                  <Calendar size={14} className="icon-color" />
                  <span>
                    {dateFilter === 'All' ? 'All Time' : (dateFilter === 'Today' ? 'Today' : 'Last 7 Days')}
                  </span>
                  <ChevronDown size={14} />
                </div>
                {isDateOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '4px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                    border: '1px solid #E2E8F0',
                    zIndex: 20,
                    minWidth: '130px',
                    overflow: 'hidden'
                  }}>
                    {(['All', 'Today', '7D'] as const).map(f => (
                      <div
                        key={f}
                        onClick={() => { setDateFilter(f); setCurrentPage(1); setIsDateOpen(false); }}
                        style={{
                          padding: '8px 12px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          background: dateFilter === f ? '#EFF6FF' : '#FFF',
                          color: dateFilter === f ? '#1A56DB' : '#0F172A',
                          fontWeight: dateFilter === f ? 600 : 400
                        }}
                      >
                        {f === 'All' ? 'All Time' : (f === 'Today' ? 'Today' : 'Last 7 Days')}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Trade Type Filter Dropdown */}
              <div style={{ position: 'relative' }}>
                <div 
                  className="rt-filter-dropdown" 
                  onClick={() => setIsTypeOpen(!isTypeOpen)}
                >
                  <Clock size={14} className="icon-color" />
                  <span>{typeFilter === 'All' ? 'All Sides' : `${typeFilter} Only`}</span>
                  <ChevronDown size={14} />
                </div>
                {isTypeOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '4px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                    border: '1px solid #E2E8F0',
                    zIndex: 20,
                    minWidth: '130px',
                    overflow: 'hidden'
                  }}>
                    {(['All', 'Buy', 'Sell'] as const).map(t => (
                      <div
                        key={t}
                        onClick={() => { setTypeFilter(t); setCurrentPage(1); setIsTypeOpen(false); }}
                        style={{
                          padding: '8px 12px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          background: typeFilter === t ? '#EFF6FF' : '#FFF',
                          color: typeFilter === t ? '#1A56DB' : '#0F172A',
                          fontWeight: typeFilter === t ? 600 : 400
                        }}
                      >
                        {t === 'All' ? 'All Sides' : `${t} Only`}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CSV Export */}
              <button 
                className="rt-filter-download" 
                onClick={handleDownloadCSV}
                title="Download CSV file of executed trades"
                disabled={filteredTrades.length === 0}
                style={{ opacity: filteredTrades.length === 0 ? 0.5 : 1, cursor: filteredTrades.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                <Download size={14} /> Download
              </button>
            </div>
          </div>

          <div className="rt-table-container" style={{ flex: 1 }}>
            <table className="rt-table" style={{ height: '100%' }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trade No / Time</th>
                  <th>Price (₹)</th>
                  <th style={{ textAlign: 'center' }}>Quantity (Shares)</th>
                  <th>Value (₹)</th>
                  <th>Buyer</th>
                  <th>Seller</th>
                  <th>Trade Type</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTrades.length > 0 ? (
                  paginatedTrades.map((row, idx) => {
                    const rowNumber = startRow + idx;
                    const isBuySide = isTradeBuy(row);
                    const timeStr = row.executedAt
                      ? new Date(row.executedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : '—';
                    const tradeVal = row.tradeValue || (row.tradePrice * row.quantity);

                    return (
                      <tr key={row.tradeId || rowNumber}>
                        <td>{rowNumber}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: '#0A1147' }}>{timeStr}</span>
                            <span style={{ fontSize: '11px', color: '#94A3B8' }}>{row.tradeNo || `#${row.tradeId}`}</span>
                          </div>
                        </td>
                        <td className={isBuySide ? 'text-green' : 'text-red'}>
                          <span style={{ fontWeight: 600 }}>₹ {row.tradePrice ? row.tradePrice.toFixed(2) : '—'}</span>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatNumber(row.quantity)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(tradeVal)}</td>
                        <td>{row.buyerName || '—'}</td>
                        <td>{row.sellerName || '—'}</td>
                        <td>
                          <span className={`rt-trade-pill ${isBuySide ? 'buy' : 'sell'}`}>
                            {row.orderSide || (isBuySide ? 'BUY' : 'SELL')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: '#94A3B8', padding: '36px 0' }}>
                      No executed trades recorded in database for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Dynamic Pagination */}
          <div className="rt-pagination">
            <span className="rt-page-info">
              Showing {startRow} - {endRow} of {filteredTrades.length} trades
            </span>
            <div className="rt-page-controls">
              <button 
                className="rt-page-btn"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                style={{ opacity: currentPage <= 1 ? 0.4 : 1, cursor: currentPage <= 1 ? 'default' : 'pointer' }}
              >
                <ChevronLeft size={14} />
              </button>
              
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Only show current, first, last, and near pages if large
                if (totalPages > 7 && Math.abs(pageNum - currentPage) > 2 && pageNum !== 1 && pageNum !== totalPages) {
                  return null;
                }
                return (
                  <button
                    key={pageNum}
                    className={`rt-page-btn ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button 
                className="rt-page-btn"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                style={{ opacity: currentPage >= totalPages ? 0.4 : 1, cursor: currentPage >= totalPages ? 'default' : 'pointer' }}
              >
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Rows Per Page Selector */}
            <div className="rt-rows-per-page" style={{ position: 'relative' }}>
              <span>Rows per page</span>
              <div 
                className="rt-rows-select" 
                onClick={() => setIsRowsOpen(!isRowsOpen)}
                style={{ cursor: 'pointer' }}
              >
                {rowsPerPage} <ChevronDown size={14} />
              </div>
              {isRowsOpen && (
                <div style={{
                  position: 'absolute',
                  bottom: '100%',
                  right: 0,
                  marginBottom: '4px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '6px',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.1)',
                  border: '1px solid #E2E8F0',
                  zIndex: 20,
                  minWidth: '60px'
                }}>
                  {[10, 15, 25, 50].map(cnt => (
                    <div
                      key={cnt}
                      onClick={() => { setRowsPerPage(cnt); setCurrentPage(1); setIsRowsOpen(false); }}
                      style={{
                        padding: '6px 10px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        background: rowsPerPage === cnt ? '#EFF6FF' : '#FFF',
                        color: rowsPerPage === cnt ? '#1A56DB' : '#0F172A',
                        fontWeight: rowsPerPage === cnt ? 600 : 400,
                        textAlign: 'center'
                      }}
                    >
                      {cnt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar Stack */}
        <div className="rt-sidebar-stack">
          
          {/* Trade Summary */}
          <div className="rt-card">
            <div className="rt-card-header" style={{ marginBottom: '16px' }}>
              <h3 className="rt-card-title"><TrendingUp size={18} /> Trade Summary</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="rt-summary-item">
                <span className="rt-summary-label">Total Trades</span>
                <div className="rt-summary-val-wrap">
                  <span className="rt-summary-val">{formatNumber(totalTradesCount)}</span>
                </div>
              </div>
              <div className="rt-summary-item">
                <span className="rt-summary-label">Total Volume (Shares)</span>
                <div className="rt-summary-val-wrap">
                  <span className="rt-summary-val">{formatNumber(totalVolumeShares)}</span>
                </div>
              </div>
              <div className="rt-summary-item">
                <span className="rt-summary-label">Total Value</span>
                <div className="rt-summary-val-wrap">
                  <span className="rt-summary-val">{formatCurrency(totalValueSum)}</span>
                </div>
              </div>
              <div className="rt-summary-item">
                <span className="rt-summary-label">Average Trade Price</span>
                <div className="rt-summary-val-wrap">
                  <span className="rt-summary-val">₹ {avgTradePrice.toFixed(2)}</span>
                </div>
              </div>
              <div className="rt-summary-item">
                <span className="rt-summary-label">High Trade Price</span>
                <span className="rt-summary-val">{dayHigh > 0 ? `₹ ${dayHigh.toFixed(2)}` : '—'}</span>
              </div>
              <div className="rt-summary-item">
                <span className="rt-summary-label">Low Trade Price</span>
                <span className="rt-summary-val">{dayLow > 0 ? `₹ ${dayLow.toFixed(2)}` : '—'}</span>
              </div>
            </div>
          </div>

          {/* Trade Distribution */}
          <div className="rt-card">
            <h3 className="rt-card-title" style={{ marginBottom: '16px' }}>Trade Distribution</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: '140px', height: '140px', position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      stroke="none"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#0A1147' }}>{formatNumber(totalVolumeShares)}</span>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>Shares</span>
                </div>
              </div>
              <div className="rt-legend">
                <div className="rt-legend-item">
                  <div className="rt-legend-dot buy"></div>
                  <div className="rt-legend-text">
                    <span className="rt-legend-title">Buy Trades</span>
                    <span className="rt-legend-val">{formatNumber(buyQty)} ({buyPct}%)</span>
                  </div>
                </div>
                <div className="rt-legend-item">
                  <div className="rt-legend-dot sell"></div>
                  <div className="rt-legend-text">
                    <span className="rt-legend-title">Sell Trades</span>
                    <span className="rt-legend-val">{formatNumber(sellQty)} ({sellPct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Large Trades */}
          <div className="rt-card">
            <div className="rt-card-header" style={{ marginBottom: '16px' }}>
              <h3 className="rt-card-title">Recent Large Trades</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {largeTrades.length > 0 ? (
                largeTrades.map((lt, idx) => {
                  const ltTime = lt.executedAt
                    ? new Date(lt.executedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                    : '—';
                  const ltVal = lt.tradeValue || (lt.quantity * lt.tradePrice);
                  return (
                    <div key={lt.tradeId || idx} className="rt-large-trade">
                      <span className="rt-lt-time">{ltTime}</span>
                      <span className="rt-lt-qty">{formatNumber(lt.quantity)} @ ₹{lt.tradePrice ? lt.tradePrice.toFixed(0) : '0'}</span>
                      <span className="rt-lt-val">{formatCurrency(ltVal)}</span>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '13px', padding: '16px 0' }}>
                  No large trades recorded.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RecentTradesTab;