import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Edit2,
  Info,
} from 'lucide-react';
import Header from '../../components/Header';
import '../../style/tradestyle/OrderReview.css';
import logoIcon from '../../assets/images/logo-icon.png';
import {
  formatExactInr,
  formatIndianNumber,
  formatWholeInr,
  marketFetch,
  normalizeOrderType,
  normalizeValidity,
  type OrderConfirmationResult,
  type OrderPreviewResult,
  resolveApiAssetUrl,
  type TradeTerminalSnapshot,
  unwrapApiData,
} from './tradeApi';

interface OrderReviewLocationState {
  symbol?: string;
  companyId?: number;
  orderSide?: 'Buy' | 'Sell';
  orderType?: string;
  validity?: string;
  validityCode?: string;
  stopLossEnabled?: boolean;
  stopPrice?: number | null;
  triggerType?: string;
  preview?: OrderPreviewResult | null;
  snapshot?: TradeTerminalSnapshot | null;
}

const OrderReview: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as OrderReviewLocationState | null) || null;

  const symbol = state?.symbol || state?.preview?.symbol || '';
  const orderSide: 'Buy' | 'Sell' =
    state?.orderSide ||
    (state?.preview?.orderSide?.toUpperCase() === 'SELL' ? 'Sell' : 'Buy');
  const uiOrderType = state?.orderType || '';
  const validityLabel = state?.validity || state?.preview?.validity || '';
  const validityCode =
    state?.validityCode || (validityLabel ? normalizeValidity(validityLabel) : undefined);

  const [preview, setPreview] = useState<OrderPreviewResult | null>(state?.preview || null);
  const [snapshot, setSnapshot] = useState<TradeTerminalSnapshot | null>(state?.snapshot || null);
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Keep live header company snapshot updated
  useEffect(() => {
    if (!symbol) return;
    let mounted = true;
    marketFetch(`/trade/terminal/${encodeURIComponent(symbol)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!mounted || !json) return;
        const snap = unwrapApiData<TradeTerminalSnapshot | null>(json, null);
        if (snap) setSnapshot(snap);
      })
      .catch((err) => console.error('OrderReview terminal fetch error:', err));
    return () => {
      mounted = false;
    };
  }, [symbol]);

  const handleConfirmOrder = async () => {
    setErrorMsg('');
    if (!preview) {
      setErrorMsg('No order preview found. Please enter your order details first.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Please agree to the Terms & Conditions and Risk Disclosure.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        symbol: preview.symbol,
        companyId: preview.companyId || state?.companyId,
        orderSide: preview.orderSide || (orderSide === 'Sell' ? 'SELL' : 'BUY'),
        orderType:
          preview.orderType ||
          (uiOrderType ? normalizeOrderType(uiOrderType, state?.stopLossEnabled) : undefined),
        quantity: preview.quantity,
        pricePerShare: preview.pricePerShare,
        validity: validityCode,
        stopLossEnabled: Boolean(preview.stopLossEnabled ?? state?.stopLossEnabled),
        stopPrice: preview.stopPrice ?? state?.stopPrice ?? null,
        triggerType: preview.triggerType ?? state?.triggerType ?? null,
        acceptTerms: acceptedTerms,
        orderSource: 'WEB',
      };

      const res = await marketFetch('/trade/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Failed to place order. Please check your balance and inputs.');
      }

      const confirmation = unwrapApiData<OrderConfirmationResult | null>(json, null);
      navigate('/trade/confirmation', {
        state: {
          orderSide,
          confirmation,
        },
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to confirm order.');
    } finally {
      setSubmitting(false);
    }
  };

  const comp = snapshot?.company;
  const activeSymbol = comp?.symbol || preview?.symbol || symbol;
  const isPositive = (comp?.priceChange ?? 0) >= 0;
  const logoSrc = resolveApiAssetUrl(comp?.logoUrl) || logoIcon;

  const backToBuyState = {
    symbol: activeSymbol,
    companyId: comp?.companyId || preview?.companyId,
    orderSide,
    orderType: uiOrderType,
    quantity: preview ? String(preview.quantity) : '',
    price: preview ? String(preview.pricePerShare) : '',
    validity: validityLabel,
  };

  return (
    <div className="or-page">
      <Header placeholder="Search companies, shares, or anything..." />

      <div className="or-content">
        {/* Header Section */}
        <div className="or-header-section">
          <div className="or-title-area">
            <h1 className="or-title">Order Review</h1>
            <p className="or-subtitle">
              Please review your {orderSide.toLowerCase()} order details before submitting.
            </p>
          </div>
          <button className="or-back-btn" onClick={() => navigate('/trade/buy', { state: backToBuyState })}>
            <ArrowLeft size={16} /> Back to {orderSide} Shares
          </button>
        </div>

        {/* Steps */}
        <div className="or-steps">
          <div className="or-step completed">
            <div className="or-step-circle">
              <Check size={16} />
            </div>
            <div className="or-step-label">Enter Details</div>
          </div>
          <div className="or-step-line active"></div>
          <div className="or-step active">
            <div className="or-step-circle">2</div>
            <div className="or-step-label">Review Order</div>
          </div>
          <div className="or-step-line"></div>
          <div className="or-step">
            <div className="or-step-circle">3</div>
            <div className="or-step-label">Confirm Order</div>
          </div>
          <div className="or-step-line"></div>
          <div className="or-step">
            <div className="or-step-circle">4</div>
            <div className="or-step-label">Order Placed</div>
          </div>
        </div>

        {/* Company Info */}
        <div className="or-company-card">
          <h3 className="or-company-title">Company Information</h3>
          <div className="or-company-details">
            <div className="or-company-id">
              <div className="or-comp-logo">
                <img src={logoSrc} alt={activeSymbol || 'Company'} />
              </div>
              <div className="or-comp-info">
                <h2>{comp?.companyName || preview?.companyName || '-'}</h2>
                <div className="or-comp-tags">
                  {activeSymbol && <span className="or-tag-symbol">{activeSymbol}</span>}
                  {comp?.status && <span className="or-tag-active">{comp.status}</span>}
                  {(comp?.sector || preview?.sector) && (
                    <span className="or-tag-div">{comp?.sector || preview?.sector}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="or-metrics">
              <div className="or-metric-main">
                <div className="val">{formatWholeInr(comp?.currentPrice ?? preview?.currentPrice)}</div>
                <div className="change" style={{ color: isPositive ? '#16a34a' : '#dc2626' }}>
                  <span style={{ fontSize: '10px' }}>{isPositive ? '↑' : '↓'}</span>{' '}
                  {isPositive ? '+' : ''}
                  {(comp?.priceChange ?? 0).toFixed(2)} ({isPositive ? '+' : ''}
                  {(comp?.priceChangePercentage ?? 0).toFixed(2)}%)
                </div>
              </div>
              <div className="or-metric">
                <div className="lbl">Day High</div>
                <div className="val">{formatWholeInr(comp?.dayHigh)}</div>
              </div>
              <div className="or-metric">
                <div className="lbl">Day Low</div>
                <div className="val">{formatWholeInr(comp?.dayLow)}</div>
              </div>
              <div className="or-metric">
                <div className="lbl">52 Week High</div>
                <div className="val">{formatWholeInr(comp?.fiftyTwoWeekHigh)}</div>
              </div>
              <div className="or-metric">
                <div className="lbl">52 Week Low</div>
                <div className="val">{formatWholeInr(comp?.fiftyTwoWeekLow)}</div>
              </div>
            </div>
          </div>
        </div>

        {!preview ? (
          <div className="or-card" style={{ textAlign: 'center', padding: '32px' }}>
            <p style={{ color: '#475569', marginBottom: '16px' }}>
              No active order preview was found. Please enter your order details first.
            </p>
            <button
              className="or-btn-confirm"
              onClick={() => navigate('/trade/buy', { state: { symbol: activeSymbol, orderSide } })}
            >
              Enter Order Details
            </button>
          </div>
        ) : (
          <div className="or-layout">
            {/* Left Column */}
            <div>
              <div className="or-card">
                <div className="or-od-header">
                  <h3>Order Details</h3>
                  <button
                    className="or-edit-btn"
                    onClick={() => navigate('/trade/buy', { state: backToBuyState })}
                  >
                    <Edit2 size={12} /> Edit
                  </button>
                </div>
                <table className="or-details-table">
                  <tbody>
                    <tr>
                      <td>Order Type</td>
                      <td
                        className="or-green-text"
                        style={{ color: orderSide === 'Sell' ? '#ef4444' : '#16a34a' }}
                      >
                        {uiOrderType ? `${orderSide} (${uiOrderType})` : orderSide}
                      </td>
                    </tr>
                    <tr>
                      <td>Quantity (Shares)</td>
                      <td>{formatIndianNumber(preview.quantity)}</td>
                    </tr>
                    <tr>
                      <td>Price per Share</td>
                      <td>{formatExactInr(preview.pricePerShare)}</td>
                    </tr>
                    <tr>
                      <td>Order Value</td>
                      <td>{formatExactInr(preview.orderValue)}</td>
                    </tr>
                    <tr>
                      <td>Validity</td>
                      <td>
                        {validityLabel || '-'}{' '}
                        {validityLabel.includes('Day Order') && (
                          <span className="or-light-text">(Valid till end of trading day)</span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Stop-Loss</td>
                      <td>
                        {preview.stopLossEnabled && preview.stopPrice
                          ? formatExactInr(preview.stopPrice)
                          : '-'}
                      </td>
                    </tr>
                    <tr>
                      <td>Trigger Type</td>
                      <td>{preview.triggerType || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="or-card or-info-box">
                <div className="or-info-title">
                  <Info size={16} color="#1e3a8a" /> Important Information
                </div>
                <ul className="or-info-list">
                  <li>
                    This is a {(preview.orderType || uiOrderType || '').toLowerCase()} order at{' '}
                    {formatExactInr(preview.pricePerShare)}.
                  </li>
                  <li>
                    Order execution is subject to availability of matching{' '}
                    {orderSide === 'Buy' ? 'sell' : 'buy'} orders.
                  </li>
                  <li>
                    {orderSide === 'Buy'
                      ? 'Your funds will be reserved in escrow once submitted.'
                      : 'Your shares will be locked in escrow once submitted.'}
                  </li>
                  <li>You can view and manage this order in My Orders section.</li>
                  <li>
                    By clicking on <strong>Confirm Order</strong>, you agree to our{' '}
                    <a href="#terms" onClick={(e) => e.preventDefault()} className="or-link">
                      Terms & Conditions
                    </a>
                    .
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Column */}
            <div>
              <div className="or-card">
                <div className="or-charges-header">
                  <h3>Estimated Charges</h3>
                </div>
                <div className="or-charge-row">
                  <span>Transaction Fee (0.1%)</span>
                  <span className="val">{formatExactInr(preview.transactionFee)}</span>
                </div>
                <div className="or-charge-row">
                  <span>GST (18%)</span>
                  <span className="val">{formatExactInr(preview.gstAmount)}</span>
                </div>
                <div className="or-charge-row bold">
                  <span>Total Charges</span>
                  <span>{formatExactInr(preview.totalCharges)}</span>
                </div>

                <div className="or-total-box">
                  <span>{orderSide === 'Buy' ? 'Total Amount Payable' : 'Net Amount Receivable'}</span>
                  <span>{formatExactInr(preview.totalAmount)}</span>
                </div>

                {orderSide === 'Buy' ? (
                  <>
                    <div className="or-balance-row">
                      <span>Available Balance</span>
                      <span className="val">{formatExactInr(preview.availableBalance)}</span>
                    </div>
                    <div className="or-balance-row">
                      <span>Post Order Balance (Estimated)</span>
                      <span className="val">{formatExactInr(preview.postOrderBalance)}</span>
                    </div>
                  </>
                ) : (
                  <div className="or-balance-row">
                    <span>Available Shares</span>
                    <span className="val">{formatIndianNumber(preview.availableShares)} shares</span>
                  </div>
                )}

                <div
                  className="or-balance-status"
                  style={{
                    color: preview.canProceed ? '#16a34a' : '#dc2626',
                    backgroundColor: preview.canProceed ? '#f0fdf4' : '#fef2f2',
                  }}
                >
                  {preview.canProceed ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}{' '}
                  {preview.validationMessage}
                </div>
              </div>

              <div className="or-card or-actions-box">
                <label className="or-terms-check">
                  <div className="custom-checkbox">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                    />
                    <span className="checkmark"></span>
                  </div>
                  <span>
                    I have reviewed the order details and agree to the{' '}
                    <a href="#terms" onClick={(e) => e.preventDefault()} className="or-link">
                      Terms & Conditions
                    </a>{' '}
                    and{' '}
                    <a href="#risk" onClick={(e) => e.preventDefault()} className="or-link">
                      Risk Disclosure
                    </a>
                    .
                  </span>
                </label>

                {errorMsg && (
                  <div style={{ color: '#dc2626', fontSize: '12.5px', marginBottom: '12px', fontWeight: 500 }}>
                    {errorMsg}
                  </div>
                )}

                <div className="or-buttons">
                  <button
                    type="button"
                    className="or-btn-cancel"
                    onClick={() => navigate('/trade/buy', { state: backToBuyState })}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="or-btn-confirm"
                    disabled={submitting || !acceptedTerms || !preview.canProceed}
                    style={{
                      opacity: submitting || !acceptedTerms || !preview.canProceed ? 0.65 : 1,
                      backgroundColor: orderSide === 'Sell' ? '#ef4444' : undefined,
                    }}
                    onClick={handleConfirmOrder}
                  >
                    {submitting ? 'Placing Order...' : 'Confirm Order'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
      </div>
    </div>
  );
};

export default OrderReview;