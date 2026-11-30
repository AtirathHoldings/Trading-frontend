import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react';
import Header from '../../components/Header';
import '../../style/orderstyle/MyOrders.css';
import {
  formatExactInr,
  formatIndianNumber,
  marketFetch,
  type MyOrderRow,
  type MyOrdersResponse,
  unwrapApiData,
} from '../Trade/tradeApi';

interface CompanyOption {
  companyId: number;
  companyName: string;
  symbol: string;
}

const TAB_KEYS = ['ALL', 'OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED'] as const;

const getLogoColor = (symbol: string): string => {
  const palette = ['#1e3a8a', '#16a34a', '#b45309', '#0891b2', '#7c3aed', '#374151', '#0f766e'];
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
};

const getStatusBadgeClass = (statusColor: string, statusBadge: string): string => {
  const s = (statusBadge || statusColor || '').toLowerCase();
  if (s.includes('escrow') || statusColor === 'blue') return 'status-escrow';
  if (s.includes('pending') || statusColor === 'yellow') return 'status-pending';
  if (s.includes('completed') || statusColor === 'green') return 'status-completed';
  if (s.includes('cancelled') || statusColor === 'grey') return 'status-cancelled';
  if (s.includes('rejected') || statusColor === 'red') return 'status-rejected';
  return 'status-escrow';
};

const splitOrderDateTime = (orderDate: string): { date: string; time: string } => {
  if (!orderDate) return { date: '—', time: '' };
  const parts = orderDate.split(' ');
  if (parts.length >= 5) {
    return {
      date: parts.slice(0, 3).join(' '),
      time: parts.slice(3).join(' '),
    };
  }
  return { date: orderDate, time: '' };
};

const MyOrders: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [ordersData, setOrdersData] = useState<MyOrdersResponse | null>(null);

  useEffect(() => {
    let mounted = true;
    marketFetch('/market/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!mounted || !json) return;
        const list = unwrapApiData<CompanyOption[]>(json, []);
        if (Array.isArray(list)) setCompanies(list);
      })
      .catch((err) => console.error('Failed to load companies for orders filter:', err));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadOrders = async () => {
      try {
        const params = new URLSearchParams();
        params.set('tab', TAB_KEYS[activeTab] || 'ALL');
        if (selectedCompany !== 'ALL') params.set('company', selectedCompany);
        if (selectedType !== 'ALL') params.set('orderType', selectedType);
        if (selectedStatus !== 'ALL') params.set('status', selectedStatus);
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);
        params.set('page', String(currentPage));
        params.set('size', '10');

        const res = await marketFetch(`/trade/orders/my-orders?${params.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const data = unwrapApiData<MyOrdersResponse | null>(json, null);
        if (mounted && data) setOrdersData(data);
      } catch (err) {
        console.error('Error loading My Orders:', err);
      }
    };
    loadOrders();
    return () => {
      mounted = false;
    };
  }, [activeTab, selectedCompany, selectedType, selectedStatus, startDate, endDate, currentPage]);

  const counts = ordersData?.summaryCounts;
  const rows: MyOrderRow[] = ordersData?.orders || [];
  const pagination = ordersData?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages || 1);

  const tabs = [
    { label: 'All Orders', count: null },
    { label: 'Open Orders', count: counts?.openCount ?? 0, badgeClass: 'badge-blue' },
    { label: 'In Progress', count: counts?.inProgressCount ?? 0, badgeClass: 'badge-blue' },
    { label: 'Completed', count: counts?.completedCount ?? 0, badgeClass: 'badge-blue' },
    { label: 'Cancelled', count: counts?.cancelledCount ?? 0, badgeClass: 'badge-red' },
    { label: 'Rejected', count: counts?.rejectedCount ?? 0, badgeClass: 'badge-red' },
  ];

  const handleOpenOrder = (order: MyOrderRow) => {
    navigate('/orders/details', {
      state: { orderId: order.orderId, orderNo: order.orderNo },
    });
  };

  return (
    <div className="mo-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="mo-content">
        {/* Title Row */}
        <div className="mo-title-row">
          <div>
            <h1 className="mo-title">My Orders</h1>
            <p className="mo-subtitle">View and manage all your buy and sell orders.</p>
          </div>
          <button className="mo-new-btn" onClick={() => navigate('/trade')}>
            <Plus size={16} /> New Order
          </button>
        </div>

        {/* Tabs */}
        <div className="mo-tabs">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              className={`mo-tab ${activeTab === i ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(i);
                setCurrentPage(1);
              }}
            >
              {tab.label}
              {tab.count !== null && (
                <span className={`mo-tab-badge ${tab.badgeClass || ''}`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="mo-filters">
          <div className="mo-filter-group">
            <label>Company</label>
            <select
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">All Companies</option>
              {companies.map((c) => (
                <option key={c.companyId} value={c.symbol}>
                  {c.companyName} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
          <div className="mo-filter-group">
            <label>Order Type</label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">All Types</option>
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
          </div>
          <div className="mo-filter-group">
            <label>Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">All Status</option>
              <option value="PENDING_MATCH">Pending Match</option>
              <option value="IN_ESCROW">In Escrow</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div className="mo-filter-group">
            <label>Date Range</label>
            <div className="mo-date-range" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} color="#64748b" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ border: 'none', background: 'transparent', fontSize: '12px', color: '#334155', outline: 'none' }}
              />
              <span>–</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ border: 'none', background: 'transparent', fontSize: '12px', color: '#334155', outline: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mo-table-wrap">
          <table className="mo-table">
            <thead>
              <tr>
                <th>Order No.</th>
                <th>Company</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Price / Share</th>
                <th>Order Value</th>
                <th>Status</th>
                <th>Order Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                rows.map((order) => {
                  const isBuy = (order.type || '').toUpperCase() === 'BUY';
                  const dt = splitOrderDateTime(order.orderDate);
                  return (
                    <tr
                      key={order.orderNo}
                      className="mo-row"
                      onClick={() => handleOpenOrder(order)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="mo-order-id">{order.orderNo}</td>
                      <td>
                        <div className="mo-company-cell">
                          <div className="mo-company-logo" style={{ background: getLogoColor(order.symbol || 'A') }}>
                            {(order.companyName || order.symbol || 'A').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="mo-company-name">{order.companyName}</div>
                            <div className="mo-company-ticker">({order.symbol})</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`mo-type-badge ${isBuy ? 'buy' : 'sell'}`}>
                          {order.typeBadge || (isBuy ? 'Buy' : 'Sell')}
                        </span>
                      </td>
                      <td>{formatIndianNumber(order.quantity)}</td>
                      <td>{formatExactInr(order.pricePerShare)}</td>
                      <td>{formatExactInr(order.orderValue)}</td>
                      <td>
                        <span className={`mo-status-badge ${getStatusBadgeClass(order.statusColor, order.statusBadge)}`}>
                          {order.statusBadge || order.status}
                        </span>
                      </td>
                      <td>
                        <div className="mo-date-cell">
                          <div>{dt.date}</div>
                          {dt.time && <div className="mo-time">{dt.time}</div>}
                        </div>
                      </td>
                      <td>
                        <button
                          className="mo-view-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenOrder(order);
                          }}
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination row */}
        <div className="mo-table-footer">
          <span className="mo-showing">{pagination?.showingText || `Showing ${rows.length} orders`}</span>
          <div className="mo-pagination">
            <button
              className="mo-page-btn arrow"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                className={`mo-page-btn ${currentPage === p ? 'active' : ''}`}
                onClick={() => setCurrentPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              className="mo-page-btn arrow"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyOrders;
