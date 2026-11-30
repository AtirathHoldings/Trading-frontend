import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart2,
  Check,
  Clock,
  Download,
  Edit2,
  FileText,
  Lock,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/orderstyle/OrderDetails.css';
import logoIcon from '../../assets/images/logo-icon.png';
import logoFull from '../../assets/images/logo-full.png';
import {
  cancelTradeOrder,
  downloadAuthenticatedTradeFile,
  fetchOrderStatusDetail,
  formatExactInr,
  formatIndianNumber,
  modifyTradeOrder,
  type OrderStatusDetail,
  resolveApiAssetUrl,
} from '../Trade/tradeApi';

interface OrderDetailsLocationState {
  orderId?: number;
  orderNo?: string;
}

const OrderDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const routeState = (location.state as OrderDetailsLocationState | null) || null;

  const targetOrderId =
    routeState?.orderId ??
    (searchParams.get('orderId') ? Number(searchParams.get('orderId')) : null);
  const targetOrderNo = routeState?.orderNo || searchParams.get('orderNo') || null;

  const [detail, setDetail] = useState<OrderStatusDetail | null>(null);
  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Modify Order state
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
      .catch((err) => console.error('Failed to load OrderDetails:', err));
    return () => {
      mounted = false;
    };
  }, [targetOrderId, targetOrderNo]);

  const reloadDetail = async () => {
    const fresh = await fetchOrderStatusDetail({
      orderId: detail?.orderId ?? targetOrderId,
      orderNo: detail?.orderNo ?? targetOrderNo,
    });
    if (fresh) {
      setDetail(fresh);
      setEditQty(String(fresh.quantity));
      setEditPrice(String(fresh.pricePerShare));
    }
  };

  const handleSaveModify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setActionError('');
    setActionMsg('');
    const q = parseInt(editQty, 10);
    const p = parseFloat(editPrice);
    if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(p) || p <= 0) {
      setActionError('Please enter valid positive quantity and price.');
      return;
    }

    setBusy(true);
    try {
      const updated = await modifyTradeOrder(detail.orderId, detail, q, p);
      setDetail(updated);
      setIsEditing(false);
      setActionMsg('Order modified successfully.');
    } catch (err: any) {
      setActionError(err?.message || 'Unable to modify order.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!detail) return;
    setActionError('');
    setActionMsg('');
    setBusy(true);
    try {
      await cancelTradeOrder(detail.orderId);
      await reloadDetail();
      setActionMsg('Order cancelled and blocked funds/shares released.');
    } catch (err: any) {
      setActionError(err?.message || 'Unable to cancel order.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadDoc = async (docName: string, urlPath: string) => {
    setActionError('');
    try {
      const safeName = `${docName.replace(/\s+/g, '_')}_${detail?.orderNo || 'order'}.pdf`;
      await downloadAuthenticatedTradeFile(urlPath, safeName);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to download document.');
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
    <div className="od-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="od-content">
        {/* Title and Top actions Row */}
        <div className="od-title-row">
          <div className="od-title-section">
            <h1 className="od-title">Order Details</h1>
            <p className="od-subtitle">
              View complete details, status, and activity history of your order.
            </p>
          </div>
          <div className="od-top-actions">
            {detail && (
              <button
                className="od-track-btn"
                onClick={() =>
                  navigate('/orders/status', {
                    state: { orderId: detail.orderId, orderNo: detail.orderNo },
                  })
                }
              >
                Track Status
              </button>
            )}
            <button className="od-back-btn" onClick={() => navigate('/orders')}>
              <ArrowLeft size={16} /> Back to My Orders
            </button>
          </div>
        </div>

        {actionMsg && (
          <div
            style={{
              marginBottom: '16px',
              padding: '10px 14px',
              borderRadius: '8px',
              background: '#f0fdf4',
              color: '#166534',
              border: '1px solid #bbf7d0',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {actionMsg}
          </div>
        )}
        {actionError && (
          <div
            style={{
              marginBottom: '16px',
              padding: '10px 14px',
              borderRadius: '8px',
              background: '#fef2f2',
              color: '#b91c1c',
              border: '1px solid #fecaca',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {actionError}
          </div>
        )}

        {!detail ? (
          <div className="od-card" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            Order details not found.
          </div>
        ) : (
          <>
            {/* Header Card */}
            <div className="od-header-card">
              <div className="od-hc-left">
                <div
                  className="od-badge-green"
                  style={isSell ? { backgroundColor: '#fee2e2', color: '#dc2626' } : undefined}
                >
                  {detail.orderSideBadge}
                </div>
                <div className="od-order-id">{detail.orderNo}</div>
                <div className="od-order-time">Placed on {detail.orderDate}</div>
              </div>

              <div className="od-hc-middle">
                <div className="od-comp-info">
                  <img src={logoSrc} alt={detail.company?.symbol} className="od-comp-logo" />
                  <div>
                    <h3 className="od-comp-name">{detail.company?.companyName}</h3>
                    <div className="od-comp-tags">
                      <span className="od-tag-gray">{detail.company?.symbol}</span>
                      <span className="od-tag-green">{detail.company?.status || 'Active'}</span>
                      <span className="od-tag-blue">{detail.company?.sector}</span>
                    </div>
                  </div>
                </div>

                <div className="od-metrics-row">
                  <div className="od-metric">
                    <span className="od-metric-lbl">Quantity</span>
                    <span className="od-metric-val">{formatIndianNumber(detail.quantity)}</span>
                  </div>
                  <div className="od-metric">
                    <span className="od-metric-lbl">Price per Share</span>
                    <span className="od-metric-val">{formatExactInr(detail.pricePerShare)}</span>
                  </div>
                  <div className="od-metric">
                    <span className="od-metric-lbl">Order Value</span>
                    <span className="od-metric-val">{formatExactInr(detail.orderValue)}</span>
                  </div>
                </div>
              </div>

              <div className="od-hc-right">
                <div className="od-status-lbl">Current Status</div>
                <div className="od-status-box">
                  <div className="od-status-icon blue">
                    <Lock size={16} />
                  </div>
                  <div className="od-status-text">
                    <h4>{detail.currentStatus?.title}</h4>
                    <p>{detail.currentStatus?.description}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="od-timeline-container">
              {detail.progressSteps.map((step, idx) => {
                const st = (step.status || '').toUpperCase();
                const cssStatus =
                  st === 'COMPLETED' ? 'completed' : st === 'IN_PROGRESS' ? 'active' : 'pending';
                return (
                  <div key={step.stepNumber} className={`od-tl-item ${cssStatus}`}>
                    <div className="od-tl-circle">
                      {cssStatus === 'completed' ? <Check size={14} /> : step.stepNumber}
                    </div>
                    <div className="od-tl-title">{step.title}</div>
                    <div className="od-tl-time">{step.timestamp}</div>
                    {idx < detail.progressSteps.length - 1 && (
                      <div className={`od-tl-line ${cssStatus === 'completed' ? 'completed' : ''}`}></div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Inline Modify Form Modal/Panel */}
            {isEditing && (
              <form
                onSubmit={handleSaveModify}
                className="od-card"
                style={{ marginBottom: '20px', border: '1px solid #bfdbfe', background: '#f8fafc' }}
              >
                <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', color: '#0f172a' }}>
                  Modify Order ({detail.orderNo})
                </h3>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div style={{ flex: '1 1 180px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Quantity (Shares)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editQty}
                      onChange={(e) => setEditQty(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div style={{ flex: '1 1 180px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Price per Share (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="submit"
                      disabled={busy}
                      className="od-btn-modify"
                      style={{ cursor: 'pointer' }}
                    >
                      {busy ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="od-btn-cancel"
                      style={{ cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Details Grid */}
            <div className="od-grid">
              {/* Col 1 */}
              <div className="od-grid-col">
                <div className="od-card">
                  <div className="od-card-header">
                    <h3>
                      <FileText size={16} /> Order Information
                    </h3>
                    {canModifyOrCancel && (
                      <button
                        className="od-edit-btn"
                        onClick={() => setIsEditing((v) => !v)}
                        disabled={busy}
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                    )}
                  </div>
                  <table className="od-info-table">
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
                        <td className={isSell ? '' : 'text-green'} style={isSell ? { color: '#ef4444', fontWeight: 600 } : undefined}>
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
                        <td>Order Date & Time</td>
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
                      <tr>
                        <td>Order Source</td>
                        <td>{detail.orderSource || 'Web Platform'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Col 2 */}
              <div className="od-grid-col">
                <div className="od-card">
                  <div className="od-card-header">
                    <h3>
                      <Lock size={16} /> Payment & Escrow Details
                    </h3>
                  </div>
                  <table className="od-info-table">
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
                        <td>Escrow Status</td>
                        <td>
                          <span className="od-badge-blue">
                            {detail.escrowDetails?.statusBadge || 'Funds Blocked'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="od-card mt-4">
                  <div className="od-card-header">
                    <h3>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                      </svg>{' '}
                      Counterparty Details
                    </h3>
                  </div>
                  <table className="od-info-table">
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
                        <td>Member Type</td>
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
              </div>

              {/* Col 3 */}
              <div className="od-grid-col">
                <div className="od-card">
                  <div className="od-card-header">
                    <h3>
                      <BarChart2 size={16} /> Price & Market Information
                    </h3>
                  </div>
                  <table className="od-info-table">
                    <tbody>
                      <tr>
                        <td>Current Market Price</td>
                        <td className="text-right">
                          <div className="text-bold">
                            {formatExactInr(detail.marketInformation?.currentMarketPrice)}
                          </div>
                          <div className="text-green text-sm">
                            <TrendingUp size={12} />{' '}
                            {detail.marketInformation?.priceChangeFormatted}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>Day High</td>
                        <td className="text-right">
                          {formatExactInr(detail.marketInformation?.dayHigh)}
                        </td>
                      </tr>
                      <tr>
                        <td>Day Low</td>
                        <td className="text-right">
                          {formatExactInr(detail.marketInformation?.dayLow)}
                        </td>
                      </tr>
                      <tr>
                        <td>52 Week High</td>
                        <td className="text-right">
                          {formatExactInr(detail.marketInformation?.fiftyTwoWeekHigh)}
                        </td>
                      </tr>
                      <tr>
                        <td>52 Week Low</td>
                        <td className="text-right">
                          {formatExactInr(detail.marketInformation?.fiftyTwoWeekLow)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="od-card mt-4">
                  <div className="od-card-header">
                    <h3>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                      </svg>{' '}
                      Actions
                    </h3>
                  </div>
                  <div className="od-actions">
                    <button
                      className="od-btn-modify"
                      disabled={!canModifyOrCancel || busy}
                      style={{ opacity: !canModifyOrCancel || busy ? 0.55 : 1 }}
                      onClick={() => setIsEditing((v) => !v)}
                    >
                      Modify Order
                    </button>
                    <button
                      className="od-btn-cancel"
                      disabled={!canModifyOrCancel || busy}
                      style={{ opacity: !canModifyOrCancel || busy ? 0.55 : 1 }}
                      onClick={handleCancelOrder}
                    >
                      {busy ? 'Processing...' : 'Cancel Order'}
                    </button>
                  </div>
                  <a
                    href="#negotiations"
                    className="od-contact-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/negotiations');
                    }}
                  >
                    <MessageSquare size={14} /> Contact Counterparty
                  </a>
                </div>

                <div className="od-card mt-4">
                  <div className="od-card-header">
                    <h3>
                      <FileText size={16} /> Documents
                    </h3>
                  </div>
                  <div className="od-doc-list">
                    {(detail.documents || []).map((doc, idx) => (
                      <div key={idx} className="od-doc-item">
                        <span>{doc.documentName}</span>
                        <a
                          href="#download"
                          onClick={(e) => {
                            e.preventDefault();
                            handleDownloadDoc(doc.documentName, doc.downloadUrl);
                          }}
                        >
                          <Download size={14} /> Download
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="od-activity-section">
              <div className="od-act-header">
                <h3>
                  <Clock size={16} color="#2563eb" /> Recent Activity
                </h3>
                <a
                  href="#status"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/orders/status', {
                      state: { orderId: detail.orderId, orderNo: detail.orderNo },
                    });
                  }}
                >
                  View All
                </a>
              </div>

              <div className="od-act-timeline">
                {detail.recentActivity.map((act, idx) => {
                  const isActive = act.state === 'ACTIVE';
                  const isDone = act.state === 'COMPLETED';
                  const color = isActive ? 'blue' : isDone ? 'green' : '';
                  return (
                    <div key={idx} className="od-act-item">
                      {idx < detail.recentActivity.length - 1 && (
                        <div className={`od-act-line ${color || 'blue'}`}></div>
                      )}
                      <div className={`od-act-dot ${color || 'blue'}`}></div>
                      <div className="od-act-content">
                        <div className="od-act-time">{act.timestamp}</div>
                        <div className="od-act-title">{act.title}</div>
                        <div className="od-act-desc">{act.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
