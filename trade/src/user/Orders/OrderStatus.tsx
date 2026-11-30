import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  Calendar,
  Check,
  Edit2,
  FileText,
  Flag,
  Headset,
  Lock,
  MessageSquare,
  Users,
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/orderstyle/OrderStatus.css';
import logoFull from '../../assets/images/logo-full.png';
import logoIcon from '../../assets/images/logo-icon.png';
import {
  cancelTradeOrder,
  fetchOrderStatusDetail,
  formatExactInr,
  formatIndianNumber,
  modifyTradeOrder,
  type OrderStatusDetail,
  resolveApiAssetUrl,
} from '../Trade/tradeApi';

interface OrderStatusRouteState {
  orderId?: number;
  orderNo?: string;
}

const getStepIcon = (iconName: string) => {
  switch ((iconName || '').toLowerCase()) {
    case 'file':
      return <FileText size={16} />;
    case 'users':
      return <Users size={16} />;
    case 'chat':
      return <MessageSquare size={16} />;
    case 'lock':
      return <Lock size={16} />;
    case 'check':
      return <Check size={16} />;
    case 'transfer':
      return <ArrowRightLeft size={16} />;
    case 'flag':
      return <Flag size={16} />;
    default:
      return <FileText size={16} />;
  }
};

const OrderStatus: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const routeState = (location.state as OrderStatusRouteState | null) || null;

  const targetOrderId =
    routeState?.orderId ??
    (searchParams.get('orderId') ? Number(searchParams.get('orderId')) : null);
  const targetOrderNo = routeState?.orderNo || searchParams.get('orderNo') || null;

  const [detail, setDetail] = useState<OrderStatusDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [editQty, setEditQty] = useState('');
  const [editPrice, setEditPrice] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchOrderStatusDetail({ orderId: targetOrderId, orderNo: targetOrderNo })
      .then((res) => {
        if (!mounted || !res) return;
        setDetail(res);
        setEditQty(String(res.quantity));
        setEditPrice(String(res.pricePerShare));
      })
      .catch((err) => console.error('Failed to load OrderStatus:', err));
    return () => {
      mounted = false;
    };
  }, [targetOrderId, targetOrderNo]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setErrorMsg('');
    setStatusMsg('');
    const q = parseInt(editQty, 10);
    const p = parseFloat(editPrice);
    if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(p) || p <= 0) {
      setErrorMsg('Please enter valid positive quantity and price.');
      return;
    }

    setBusy(true);
    try {
      const updated = await modifyTradeOrder(detail.orderId, detail, q, p);
      setDetail(updated);
      setIsEditing(false);
      setStatusMsg('Order updated successfully.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update order.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!detail) return;
    setErrorMsg('');
    setStatusMsg('');
    setBusy(true);
    try {
      await cancelTradeOrder(detail.orderId);
      const refreshed = await fetchOrderStatusDetail({
        orderId: detail.orderId,
        orderNo: detail.orderNo,
      });
      if (refreshed) setDetail(refreshed);
      setStatusMsg('Order cancelled successfully.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to cancel order.');
    } finally {
      setBusy(false);
    }
  };

  const statusCode = (detail?.currentStatus?.code || '').toUpperCase();
  const canModifyOrCancel =
    statusCode === 'PENDING' ||
    statusCode === 'OPEN' ||
    statusCode === 'PENDING_MATCH' ||
    statusCode === 'IN_ESCROW';
  const isSell = (detail?.orderSide || '').toUpperCase() === 'SELL';
  const logoSrc = resolveApiAssetUrl(detail?.company?.logoUrl) || logoIcon;

  return (
    <div className="os-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="os-content">
        {/* Title Row */}
        <div className="os-title-row">
          <div>
            <h1 className="os-title">Order Status</h1>
            <p className="os-subtitle">Track the current status and progress of your order.</p>
          </div>
          <button className="os-back-btn" onClick={() => navigate('/orders')}>
            <ArrowLeft size={15} /> Back to Orders
          </button>
        </div>

        {statusMsg && (
          <div style={{ marginBottom: '16px', padding: '10px 14px', borderRadius: '8px', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', fontSize: '13px', fontWeight: 600 }}>
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ marginBottom: '16px', padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', fontSize: '13px', fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        {!detail ? (
          <div className="os-card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No order status found.
          </div>
        ) : (
          <>
            {/* Company Summary */}
            <div className="os-summary-card">
              <div className="os-comp-logo">
                <img src={logoSrc} alt={detail.company?.symbol} />
              </div>
              <div className="os-comp-info">
                <p className="os-comp-name">{detail.company?.companyName}</p>
                <div className="os-comp-tags">
                  <span className="os-tag-sym">{detail.company?.symbol}</span>
                  <span
                    className="os-tag-buy"
                    style={isSell ? { backgroundColor: '#fee2e2', color: '#dc2626' } : undefined}
                  >
                    {detail.orderSideBadge}
                  </span>
                  <span className="os-tag-limit">{detail.orderType} Order</span>
                </div>
              </div>
              <div className="os-summary-divider" />
              <div className="os-summary-fields">
                <div>
                  <div className="os-field-label">Order No.</div>
                  <div className="os-field-value">{detail.orderNo}</div>
                </div>
                <div>
                  <div className="os-field-label">Order Date</div>
                  <div className="os-field-value">{detail.orderDate}</div>
                </div>
                <div>
                  <div className="os-field-label">Quantity</div>
                  <div className="os-field-value">{formatIndianNumber(detail.quantity)}</div>
                </div>
                <div>
                  <div className="os-field-label">Price per Share</div>
                  <div className="os-field-value">{formatExactInr(detail.pricePerShare)}</div>
                </div>
                <div>
                  <div className="os-field-label">Order Value</div>
                  <div className="os-field-value">{formatExactInr(detail.orderValue)}</div>
                </div>
              </div>
            </div>

            {/* Combined Progress and Status Card */}
            <div className="os-progress-status-combo">
              {/* Left: Progress */}
              <div className="os-combo-progress">
                <h2 className="os-section-title">Order Progress</h2>
                <div className="os-steps-row">
                  {detail.progressSteps.map((step, idx) => {
                    const st = (step.status || '').toUpperCase();
                    const css =
                      st === 'COMPLETED'
                        ? 'done'
                        : st === 'IN_PROGRESS'
                        ? 'active'
                        : 'pending';
                    const isLast = idx === detail.progressSteps.length - 1;
                    let lineCss = 'pending';
                    if (st === 'COMPLETED') {
                      lineCss = 'done';
                    } else if (st === 'IN_PROGRESS') {
                      lineCss = 'active';
                    }

                    return (
                      <div key={step.stepNumber} className={`os-step ${css}`}>
                        <div className="os-step-top">
                          <div className={`os-step-circle ${css}`}>{step.stepNumber}</div>
                          {!isLast && <div className={`os-step-line ${lineCss}`} />}
                        </div>
                        <div className={`os-step-bottom ${css}`}>
                          <div className={`os-step-icon-box ${css}`}>{getStepIcon(step.icon)}</div>
                          <div className={`os-step-name ${css}`}>{step.title}</div>
                          {step.timestamp && (
                            <div className={`os-step-time ${css}`} style={{ whiteSpace: 'pre-line' }}>
                              {step.timestamp}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Status */}
              <div className="os-combo-status">
                <h2 className="os-section-title">Current Status</h2>
                <div className="os-status-box">
                  <div>
                    <div className="os-status-header">
                      <div
                        className={`os-status-icon ${
                          detail.currentStatus?.code?.toUpperCase() === 'COMPLETED'
                            ? 'done'
                            : ''
                        }`}
                      >
                        {detail.currentStatus?.code?.toUpperCase() === 'COMPLETED' ? (
                          <Check size={20} color="#16a34a" />
                        ) : (
                          <Lock size={20} color="#2563eb" />
                        )}
                      </div>
                      <div className="os-status-value">{detail.currentStatus?.title}</div>
                    </div>
                    <div className="os-status-desc">
                      {detail.currentStatus?.description}
                    </div>
                  </div>
                  <div className="os-est-row">
                    <div className="os-est-icon-box">
                      <Calendar size={16} color="#2563eb" />
                    </div>
                    <div>
                      <div className="os-est-label">Estimated Completion</div>
                      <div className="os-est-value">
                        {detail.currentStatus?.estimatedCompletion || '—'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {isEditing && (
              <form
                onSubmit={handleSaveEdit}
                className="os-card"
                style={{ marginBottom: '20px', padding: '16px', background: '#f8fafc', border: '1px solid #bfdbfe' }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600 }}>Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={editQty}
                      onChange={(e) => setEditQty(e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600 }}>Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <button type="submit" disabled={busy} className="os-edit-btn">
                    {busy ? 'Saving...' : 'Save Order'}
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="os-cancel-btn">
                    Close
                  </button>
                </div>
              </form>
            )}

            {/* Main Grid: 3-column layout */}
            <div className="os-main-grid">
              {/* Column 1: Order Details */}
              <div className="os-card os-order-details-card">
                <div className="os-card-title">
                  <span>Order Details</span>
                  {canModifyOrCancel && (
                    <button
                      className="os-edit-btn"
                      onClick={() => setIsEditing((v) => !v)}
                      disabled={busy}
                    >
                      <Edit2 size={12} /> Edit Order
                    </button>
                  )}
                </div>
                <table className="os-detail-table">
                  <tbody>
                    <tr>
                      <td>Order No.</td>
                      <td>{detail.orderNo}</td>
                    </tr>
                    <tr>
                      <td>Company</td>
                      <td>
                        {detail.company?.companyName} ({detail.company?.symbol})
                      </td>
                    </tr>
                    <tr>
                      <td>Order Type</td>
                      <td className={isSell ? '' : 'os-green'} style={isSell ? { color: '#ef4444' } : undefined}>
                        {detail.orderTypeDisplay}
                      </td>
                    </tr>
                    <tr>
                      <td>Quantity (Shares)</td>
                      <td>{formatIndianNumber(detail.quantity)}</td>
                    </tr>
                    <tr>
                      <td>Price per Share</td>
                      <td>{formatExactInr(detail.pricePerShare)}</td>
                    </tr>
                    <tr>
                      <td>Order Value</td>
                      <td>{formatExactInr(detail.orderValue)}</td>
                    </tr>
                    <tr>
                      <td>Order Date</td>
                      <td>{detail.orderDate}</td>
                    </tr>
                    <tr>
                      <td>Validity</td>
                      <td>{detail.validity}</td>
                    </tr>
                    <tr>
                      <td>Stop-Loss</td>
                      <td>{detail.stopLoss || 'Not Set'}</td>
                    </tr>
                    <tr>
                      <td>Trigger Type</td>
                      <td>{detail.triggerType || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Column 2: Recent Activity */}
              <div className="os-card os-recent-activity-card">
                <div className="os-card-title">Recent Activity</div>
                <div className="os-activity-list">
                  {detail.recentActivity.map((a, i) => {
                    const typeClass =
                      a.state === 'COMPLETED'
                        ? 'done-green'
                        : a.state === 'ACTIVE'
                        ? 'solid-blue'
                        : 'outline-gray';
                    const lineClass =
                      i === detail.recentActivity.length - 1
                        ? 'none'
                        : a.state === 'COMPLETED'
                        ? 'dashed-green'
                        : a.state === 'ACTIVE'
                        ? 'solid-blue'
                        : 'solid-gray';
                    return (
                      <div key={i} className="os-activity-item">
                        <div className="os-activity-left">
                          <div className={`os-activity-dot-new ${typeClass}`}>
                            {typeClass === 'done-green' && (
                              <Check size={10} color="#fff" strokeWidth={3} />
                            )}
                          </div>
                          {lineClass !== 'none' && <div className={`os-activity-line ${lineClass}`} />}
                        </div>
                        <div className="os-activity-body">
                          <div className="os-activity-title">{a.title}</div>
                          <div className="os-activity-desc">{a.description}</div>
                        </div>
                        <div className="os-activity-time">{a.timestamp}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Column 3: Counterparty, Escrow & Actions */}
              <div className="os-right-col">
                <div className="os-card">
                  <div className="os-cp-row">
                    <Users size={16} color="#2563eb" fill="#2563eb" />
                    <span className="os-cp-title">Counterparty Details</span>
                  </div>
                  <table className="os-mini-table">
                    <tbody>
                      <tr>
                        <td>Member Name</td>
                        <td>{detail.counterpartyDetails?.memberName}</td>
                      </tr>
                      <tr>
                        <td>Member ID</td>
                        <td>{detail.counterpartyDetails?.memberId}</td>
                      </tr>
                      <tr>
                        <td>Type</td>
                        <td>{detail.counterpartyDetails?.memberType}</td>
                      </tr>
                      <tr>
                        <td>Portfolio Holdings</td>
                        <td>{detail.counterpartyDetails?.portfolioHoldings}</td>
                      </tr>
                      <tr>
                        <td>Previous Trades</td>
                        <td>{detail.counterpartyDetails?.previousTrades}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Escrow Details */}
                <div className="os-card">
                  <div className="os-cp-row">
                    <Lock size={16} color="#2563eb" fill="#2563eb" />
                    <span className="os-cp-title">Escrow Details</span>
                  </div>
                  <table className="os-mini-table">
                    <tbody>
                      <tr>
                        <td>Escrow Reference No.</td>
                        <td>{detail.escrowDetails?.escrowReferenceNo}</td>
                      </tr>
                      <tr>
                        <td>Amount Blocked</td>
                        <td>
                          {detail.escrowDetails?.amountBlockedFormatted ||
                            formatExactInr(detail.escrowDetails?.amountBlocked)}
                        </td>
                      </tr>
                      <tr>
                        <td>Blocked On</td>
                        <td>{detail.escrowDetails?.blockedOn}</td>
                      </tr>
                      <tr>
                        <td>Bank / Payment Partner</td>
                        <td>{detail.escrowDetails?.bankOrPartner}</td>
                      </tr>
                      <tr>
                        <td>Status</td>
                        <td>
                          <span className="os-blue-pill">
                            {detail.escrowDetails?.statusBadge || 'Funds Blocked'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="os-action-btns">
                  <button
                    className="os-cancel-btn"
                    disabled={!canModifyOrCancel || busy}
                    style={{ opacity: !canModifyOrCancel || busy ? 0.55 : 1 }}
                    onClick={handleCancelOrder}
                  >
                    {busy ? 'Cancelling...' : 'Cancel Order'}
                  </button>
                  <button className="os-contact-btn" onClick={() => navigate('/negotiations')}>
                    <Headset size={15} /> Contact Support
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;
