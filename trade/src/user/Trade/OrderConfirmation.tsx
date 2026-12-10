import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Info,
  PieChart,
} from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '../../components/Header';
import '../../style/tradestyle/OrderConfirmation.css';
import logoFull from '../../assets/images/logo-full.png';
import logoIcon from '../../assets/images/logo-icon.png';
import {
  formatExactInr,
  formatIndianNumber,
  marketFetch,
  type OrderConfirmationResult,
  type OrderStatusDetail,
  unwrapApiData,
} from './tradeApi';

interface ConfirmationLocationState {
  orderSide?: 'Buy' | 'Sell';
  confirmation?: OrderConfirmationResult | null;
}

const OrderConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as ConfirmationLocationState | null) || null;

  const [confirmation, setConfirmation] = useState<OrderConfirmationResult | null>(
    state?.confirmation || null
  );

  // If navigated directly without confirmation state, load the user's most recent order
  useEffect(() => {
    if (confirmation) return;
    let mounted = true;
    const loadLatest = async () => {
      try {
        const listRes = await marketFetch('/trade/orders');
        if (!listRes.ok) return;
        const list = unwrapApiData<Array<{ orderId: number; orderNo: string }>>(
          await listRes.json().catch(() => null),
          []
        );
        if (!mounted || list.length === 0) return;

        const latest = list[0];
        const detailRes = await marketFetch(`/trade/orders/${latest.orderId}`);
        if (!detailRes.ok) return;
        const detail = unwrapApiData<OrderStatusDetail | null>(
          await detailRes.json().catch(() => null),
          null
        );
        if (!mounted || !detail) return;

        setConfirmation({
          orderId: detail.orderId,
          orderReferenceNo: detail.orderNo,
          placedAt: detail.placedAt,
          placedAtFormatted: detail.orderDate,
          status: detail.currentStatus?.code || 'PENDING',
          companyName: detail.company?.companyName || 'Atirath Holdings India Limited',
          symbol: detail.company?.symbol || 'ATG-H',
          sector: detail.company?.sector || 'Diversified',
          companyStatus: detail.company?.status || 'Active',
          orderSide: detail.orderSide || 'BUY',
          orderTypeDescription: detail.orderTypeDisplay || 'Buy (Limit Order)',
          quantity: detail.quantity,
          pricePerShare: detail.pricePerShare,
          orderValue: detail.orderValue,
          validity: detail.validity,
          stopLoss: detail.stopLoss || 'Not Set',
          triggerType: detail.triggerType || '-',
          transactionFee: 0,
          gstAmount: 0,
          totalCharges: 0,
          totalAmount: detail.orderValue,
          remainingAvailableBalance: 0,
          blockedEscrowAmount: detail.escrowDetails?.amountBlocked || detail.orderValue,
          timeline: detail.progressSteps.slice(0, 6).map((s) => ({
            stepNumber: s.stepNumber,
            title: s.title,
            description: s.timestamp,
            status: s.status,
            timestamp: s.timestamp === '-' ? null : s.timestamp,
          })),
        });
      } catch (err) {
        console.error('Failed to load latest confirmation:', err);
      }
    };
    loadLatest();
    return () => {
      mounted = false;
    };
  }, [confirmation]);

  const sideRaw = confirmation?.orderSide || state?.orderSide || 'BUY';
  const orderSide = sideRaw.toUpperCase() === 'SELL' ? 'Sell' : 'Buy';

  const steps = confirmation?.timeline || [
    {
      stepNumber: 1,
      title: 'Order Placed',
      description: `Your ${orderSide.toLowerCase()} order has been submitted.`,
      timestamp: confirmation?.placedAtFormatted || '—',
      status: 'COMPLETED',
    },
    {
      stepNumber: 2,
      title: 'Counterparty Matching',
      description: `We will match your order with available ${orderSide === 'Buy' ? 'sell' : 'buy'} orders.`,
      timestamp: null,
      status: 'PENDING',
    },
    {
      stepNumber: 3,
      title: 'Negotiation (If Required)',
      description: 'You will be notified if negotiation is required.',
      timestamp: null,
      status: 'PENDING',
    },
    {
      stepNumber: 4,
      title: 'Escrow',
      description: 'Funds will be blocked in escrow once matched.',
      timestamp: null,
      status: 'PENDING',
    },
    {
      stepNumber: 5,
      title: 'Approval',
      description: 'Order will be sent for necessary approvals.',
      timestamp: null,
      status: 'PENDING',
    },
    {
      stepNumber: 6,
      title: 'Share Transfer & Settlement',
      description: 'Shares will be transferred upon approval.',
      timestamp: null,
      status: 'PENDING',
    },
  ];

  return (
    <div className="oc-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="oc-content">
        {/* Page Header */}
        <div className="oc-header-section">
          <div className="oc-title-area">
            <h1 className="oc-title">Order Confirmation</h1>
            <p className="oc-subtitle">
              Your {orderSide.toLowerCase()} order has been placed successfully.
            </p>
          </div>
          <button
            className="oc-back-btn"
            onClick={() => navigate('/trade', { state: { symbol: confirmation?.symbol || 'ATG-H' } })}
          >
            <ArrowLeft size={16} /> Back to Trade Terminal
          </button>
        </div>

        {!confirmation ? (
          <div className="oc-card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: '#475569', marginBottom: '16px' }}>
              No placed order found yet.
            </p>
            <button className="oc-view-orders-btn" onClick={() => navigate('/trade')}>
              Go to Trade Terminal <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <div className="oc-layout">
            {/* Left Column */}
            <div className="oc-left">
              {/* Success Banner */}
              <div className="oc-success-banner">
                <div className="oc-confetti">
                  {['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#a855f7'].map((c, i) => (
                    <div key={i} className={`oc-dot oc-dot-${i}`} style={{ background: c }}></div>
                  ))}
                </div>
                <div className="oc-success-icon-wrap">
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                    className="oc-success-icon"
                  >
                    <CheckCircle2 size={40} color="#16a34a" strokeWidth={2} />
                  </motion.div>
                </div>
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="oc-success-title"
                >
                  Order Placed Successfully!
                </motion.h2>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="oc-success-desc"
                >
                  Your {orderSide.toLowerCase()} order has been submitted to the internal market.
                </motion.p>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="oc-ref-row"
                >
                  <div className="oc-ref-item">
                    <div className="oc-ref-label">Order Reference No.</div>
                    <div className="oc-ref-value">{confirmation.orderReferenceNo}</div>
                  </div>
                  <div className="oc-ref-divider"></div>
                  <div className="oc-ref-item">
                    <div className="oc-ref-label">Placed on</div>
                    <div className="oc-ref-value">{confirmation.placedAtFormatted}</div>
                  </div>
                </motion.div>
              </div>

              {/* Order Details Card */}
              <div className="oc-card">
                <div className="oc-od-header">
                  <h3>Order Details</h3>
                  <button
                    className="oc-view-orders-btn"
                    onClick={() =>
                      navigate('/orders/details', {
                        state: {
                          orderId: confirmation.orderId,
                          orderNo: confirmation.orderReferenceNo,
                        },
                      })
                    }
                  >
                    View in Orders <ArrowRight size={14} />
                  </button>
                </div>

                {/* Company Row */}
                <div className="oc-company-row">
                  <div className="oc-comp-logo">
                    <img src={logoIcon} alt={confirmation.symbol} />
                  </div>
                  <div className="oc-comp-info">
                    <h4>{confirmation.companyName}</h4>
                    <div className="oc-comp-tags">
                      <span className="oc-tag-symbol">{confirmation.symbol}</span>
                      <span className="oc-tag-active">{confirmation.companyStatus || 'Active'}</span>
                      <span className="oc-tag-div">{confirmation.sector}</span>
                    </div>
                  </div>
                </div>

                <table className="oc-details-table">
                  <tbody>
                    <tr>
                      <td>Order Type</td>
                      <td
                        className="oc-green-text"
                        style={{ color: orderSide === 'Sell' ? '#ef4444' : '#16a34a' }}
                      >
                        {confirmation.orderTypeDescription}
                      </td>
                    </tr>
                    <tr>
                      <td>Quantity (Shares)</td>
                      <td>{formatIndianNumber(confirmation.quantity)}</td>
                    </tr>
                    <tr>
                      <td>Price per Share</td>
                      <td>{formatExactInr(confirmation.pricePerShare)}</td>
                    </tr>
                    <tr>
                      <td>Order Value</td>
                      <td>{formatExactInr(confirmation.orderValue)}</td>
                    </tr>
                    <tr>
                      <td>Validity</td>
                      <td>{confirmation.validity}</td>
                    </tr>
                    <tr>
                      <td>Stop-Loss</td>
                      <td>{confirmation.stopLoss || 'Not Set'}</td>
                    </tr>
                    <tr>
                      <td>Trigger Type</td>
                      <td>{confirmation.triggerType || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column */}
            <div className="oc-right">
              <div className="oc-card oc-next-card">
                <h3 className="oc-next-title">What Happens Next?</h3>

                <div className="oc-timeline">
                  {steps.map((step, idx) => {
                    const done = step.status === 'COMPLETED';
                    return (
                      <motion.div
                        key={step.stepNumber}
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 + idx * 0.1 }}
                        className="oc-timeline-item"
                      >
                        <div className="oc-timeline-left">
                          <div className={`oc-step-circle ${done ? 'done' : ''}`}>
                            {done ? <Check size={14} /> : step.stepNumber}
                          </div>
                          {idx < steps.length - 1 && <div className="oc-timeline-line"></div>}
                        </div>
                        <div className="oc-timeline-body">
                          <div className="oc-timeline-header">
                            <div className="oc-timeline-text">
                              <div className="oc-step-title">{step.title}</div>
                              {step.timestamp && (
                                <div className="oc-step-time">
                                  <Clock size={11} /> {step.timestamp}
                                </div>
                              )}
                              <div className="oc-step-desc">{step.description}</div>
                            </div>
                            {done ? (
                              <div className="oc-badge-done">
                                <Check size={12} />
                              </div>
                            ) : (
                              <div className="oc-badge-pending">Pending</div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Info Note */}
                <div className="oc-info-note">
                  <Info size={14} color="#2563eb" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    You will receive real-time updates at each stage via in-app notifications and email.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div
          className="oc-actions-row"
          style={{
            marginTop: '24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '16px',
          }}
        >
          {orderSide === 'Buy' && confirmation && (
            <button
              className="oc-action-btn"
              onClick={() =>
                navigate('/trade/matching', {
                  state: {
                    orderSide: 'Buy',
                    confirmation,
                    orderId: confirmation.orderId,
                    orderNo: confirmation.orderReferenceNo,
                    symbol: confirmation.symbol,
                    companyName: confirmation.companyName,
                    quantity: confirmation.quantity,
                    pricePerShare: confirmation.pricePerShare,
                  },
                })
              }
            >
              <div className="oc-action-icon blue">
                <ArrowRight size={22} color="#2563eb" />
              </div>
              <div className="oc-action-text">
                <div className="oc-action-title">Order Matching &amp; Escrow</div>
                <div className="oc-action-desc">Match sell orders or proceed to Escrow</div>
              </div>
              <ChevronRight size={16} color="#2563eb" />
            </button>
          )}
          <button
            className="oc-action-btn"
            onClick={() =>
              navigate('/orders/status', {
                state: confirmation
                  ? { orderId: confirmation.orderId, orderNo: confirmation.orderReferenceNo }
                  : undefined,
              })
            }
          >
            <div className="oc-action-icon blue">
              <Eye size={22} color="#2563eb" />
            </div>
            <div className="oc-action-text">
              <div className="oc-action-title">Track Order Status</div>
              <div className="oc-action-desc">Track the live progress of your order</div>
            </div>
            <ChevronRight size={16} color="#2563eb" />
          </button>

          <button className="oc-action-btn" onClick={() => navigate('/trade')}>
            <div className="oc-action-icon blue">
              <BarChart2 size={22} color="#2563eb" />
            </div>
            <div className="oc-action-text">
              <div className="oc-action-title">Go to Trade Terminal</div>
              <div className="oc-action-desc">Explore more opportunities</div>
            </div>
            <ChevronRight size={16} color="#2563eb" />
          </button>

          <button className="oc-action-btn" onClick={() => navigate('/portfolio')}>
            <div className="oc-action-icon blue">
              <PieChart size={22} color="#2563eb" />
            </div>
            <div className="oc-action-text">
              <div className="oc-action-title">View Portfolio</div>
              <div className="oc-action-desc">Check your holdings and balance</div>
            </div>
            <ChevronRight size={16} color="#2563eb" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
