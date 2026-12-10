import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Info,
  ShieldCheck,
  Lock,
  CreditCard,
  Landmark,
  AlertCircle,
  FileText,
  CheckCircle2,
  X,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/fundescrow.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  proceedEscrowPayment,
  resolveEscrowId,
} from './escrowApi';

const FundsEscrows: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [pipeline, setPipeline] = useState<EscrowPipelineDto | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<{ title: string; body: string } | null>(null);

  const loadPipeline = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowPipeline(escrowId, 'FUND_ESCROW');
      setPipeline(data);
      if (data.fundEscrow?.selectedMethod) {
        setPaymentMethod(data.fundEscrow.selectedMethod);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load fund escrow details.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const handleProceed = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await proceedEscrowPayment(escrowId, {
        paymentMethod,
        upiApp: paymentMethod === 'UPI' ? 'Google Pay' : undefined,
        bankName: paymentMethod === 'NET_BANKING' ? 'HDFC Bank' : undefined,
      });
      navigate('/escrow/fund/payment', { state: { escrowId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const summary = pipeline?.summary;
  const fundStage = pipeline?.fundEscrow;
  const steps = pipeline?.topStepper || [];

  return (
    <div className="fund-escrow-page">
      <Header />
      <div className="fund-escrow-content">
        {/* Breadcrumb & Back */}
        <div className="fe-top-bar">
          <button
            className="fe-back-btn"
            onClick={() => navigate('/escrow/details', { state: { escrowId } })}
          >
            <ArrowLeft size={16} /> Back to Escrow Details
          </button>
        </div>

        {/* Title Area */}
        <div className="fe-title-area">
          <h1 className="fe-title">Fund Escrow</h1>
          <p className="fe-subtitle">
            Make a secure payment to the escrow account using our integrated payment gateway.
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '14px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}

        {/* Stepper */}
        <div className="fe-stepper">
          {(steps.length > 0
            ? steps
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Make payment', status: 'ACTIVE' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Gateway confirmation', status: 'PENDING' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares will be locked', status: 'PENDING' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer to buyer', status: 'PENDING' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds release to seller', status: 'PENDING' },
              ]
          ).map((step, idx, arr) => (
            <React.Fragment key={step.stepNumber}>
              <div className={`fe-step ${step.status === 'ACTIVE' ? 'active' : ''}`}>
                <div className={`fe-step-circle ${step.status === 'ACTIVE' ? '' : 'inactive'}`}>
                  {step.stepNumber}
                </div>
                <div className="fe-step-text">
                  <div className="fe-step-title">{step.title}</div>
                  <div className="fe-step-desc">{step.subtext}</div>
                </div>
              </div>
              {idx < arr.length - 1 && <div className="fe-step-line"></div>}
            </React.Fragment>
          ))}
        </div>

        {/* Main Grid */}
        <div className="fe-main-grid">
          {/* Left Column */}
          <div className="fe-left-col">
            <div className="fe-payment-section">
              <div className="fe-payment-header">
                <div className="fe-ph-icon">
                  <CreditCard size={20} color="white" fill="#0052ff" />
                </div>
                <div className="fe-payment-header-text">
                  <h3>Select Payment Method</h3>
                  <p>
                    Choose a payment method to transfer{' '}
                    {fundStage?.amount !== undefined
                      ? `₹ ${formatInrCurrency(fundStage.amount)}`
                      : summary?.totalEscrowAmountFormatted || 'the escrow amount'}{' '}
                    to the escrow account securely.
                  </p>
                </div>
              </div>

              <div className="fe-payment-options">
                {(fundStage?.paymentMethods || []).map((opt) => (
                  <label
                    key={opt.id}
                    className={`fe-pay-option ${paymentMethod === opt.id ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                    />
                    <div className="fe-pay-custom-radio"></div>
                    <div className="fe-pay-option-content">
                      <div className="fe-pay-option-title-row">
                        <div className="fe-pay-option-title">
                          {opt.id === 'UPI' ? (
                            <span className="fe-upi-logo-text">UPI</span>
                          ) : opt.id === 'NET_BANKING' ? (
                            <Landmark size={28} className="fe-pay-icon" strokeWidth={2} />
                          ) : (
                            <CreditCard size={28} className="fe-pay-icon" strokeWidth={2} />
                          )}
                          <div className="fe-pay-text-col">
                            <span className="fe-pay-name">{opt.title}</span>
                            <span className="fe-pay-desc">{opt.description}</span>
                          </div>
                        </div>
                        {opt.recommended ? (
                          <span className="fe-tag-recommended">Recommended</span>
                        ) : (
                          <span className="fe-chevron">›</span>
                        )}
                      </div>
                      <div className="fe-pay-option-extra">{opt.extraNote}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="fe-secure-badge">
              <div className="fe-sb-left">
                <ShieldCheck size={32} className="fe-icon-blue" fill="#0052ff" color="white" />
                <div className="fe-sb-text">
                  <h4>Secure & Safe Payments</h4>
                  <p>
                    Your payment is processed securely through our trusted payment gateway.
                    <br />
                    We do not store your UPI, banking or card details.
                  </p>
                </div>
              </div>
              <div className="fe-sb-right">
                <div className="fe-sb-cert">
                  <ShieldCheck size={24} fill="#10b981" color="white" />
                  <span>
                    PCI DSS
                    <br />
                    Compliant
                  </span>
                </div>
                <div className="fe-sb-cert">
                  <Lock size={20} fill="#10b981" color="#10b981" />
                  <span>
                    256-bit
                    <br />
                    Encryption
                  </span>
                </div>
              </div>
            </div>

            <button
              className="fe-proceed-btn"
              disabled={submitting}
              onClick={handleProceed}
            >
              <Lock size={16} />{' '}
              {submitting ? 'Initiating Payment...' : 'Proceed to Secure Payment'}{' '}
              <span>→</span>
            </button>
            <div className="fe-terms">
              By proceeding, you agree to our{' '}
              <button
                type="button"
                onClick={() =>
                  setLegalModal({
                    title: 'Escrow Terms of Service',
                    body: 'Payments submitted via our payment gateway are held safely in the designated AHIL transaction escrow until depository share lock and transfer verification succeed.',
                  })
                }
                style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: '#0052ff', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() =>
                  setLegalModal({
                    title: 'Escrow Privacy Policy',
                    body: 'Your payment authorization is handled directly via our encrypted payment gateway partners. AHIL never stores UPI PINs, banking passwords, or card CVVs.',
                  })
                }
                style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: '#0052ff', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Privacy Policy
              </button>.
            </div>
          </div>

          {/* Right Column */}
          <div className="fe-right-col">
            <div className="fe-summary-card">
              <div className="fe-summary-header">
                <div className="fe-summary-title">
                  <FileText size={20} color="white" fill="#0052ff" />
                  <h3>Escrow Summary</h3>
                </div>
              </div>

              <div className="fe-summary-body">
                <div className="fe-summary-row striped">
                  <span className="fe-sr-label">Escrow ID</span>
                  <span className="fe-sr-value">
                    {summary?.escrowId || escrowId}{' '}
                    <span className="fe-tag-pending">
                      {summary?.statusBadge || 'Pending Funding'}
                    </span>
                  </span>
                </div>
                <div className="fe-summary-row">
                  <span className="fe-sr-label">Trade ID</span>
                  <span className="fe-sr-value">{summary?.tradeId || '-'}</span>
                </div>
                <div className="fe-summary-row striped">
                  <span className="fe-sr-label">Negotiation ID</span>
                  <span className="fe-sr-value">{summary?.negotiationId || '-'}</span>
                </div>
                <div className="fe-summary-row">
                  <span className="fe-sr-label">Company</span>
                  <span className="fe-sr-value fe-company">
                    <img src={logoFull} alt="logo" className="fe-company-logo-img" />{' '}
                    {summary ? `${summary.companyName} (${summary.companySymbol})` : '-'}
                  </span>
                </div>
                <div className="fe-summary-row striped">
                  <span className="fe-sr-label">Buyer (You)</span>
                  <span className="fe-sr-value">{summary?.buyerName || '-'}</span>
                </div>
                <div className="fe-summary-row">
                  <span className="fe-sr-label">Seller</span>
                  <span className="fe-sr-value">{summary?.sellerName || '-'}</span>
                </div>
                <div className="fe-summary-row striped">
                  <span className="fe-sr-label">Quantity (Shares)</span>
                  <span className="fe-sr-value">
                    {summary?.quantity !== undefined ? formatIndianNumber(summary.quantity) : '-'}
                  </span>
                </div>
                <div className="fe-summary-row">
                  <span className="fe-sr-label">Price per Share</span>
                  <span className="fe-sr-value">
                    {summary?.pricePerShare !== undefined
                      ? `₹ ${formatInrCurrency(summary.pricePerShare)}`
                      : '-'}
                  </span>
                </div>

                <div className="fe-summary-total striped">
                  <span className="fe-total-label">Total Escrow Amount</span>
                  <span className="fe-total-value">
                    {summary?.totalEscrowAmountFormatted || '-'}
                  </span>
                </div>
              </div>

              <div className="fe-info-box fe-info-green">
                <Info size={20} color="white" fill="#10b981" className="fe-info-icon" />
                <div className="fe-info-text">
                  <h4>Why Escrow?</h4>
                  <p>
                    {fundStage?.whyEscrowPoints?.[0] ||
                      'Your payment will be held securely in escrow until the shares are transferred to your account. This ensures a safe and transparent transaction for both buyer and seller.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="fe-info-card">
              <div className="fe-ic-title">
                <AlertCircle size={22} color="white" fill="#f59e0b" />
                <h3>Important Information</h3>
              </div>
              <ul className="fe-ic-list">
                {(fundStage?.importantInformation || []).map((pt, i) => (
                  <li key={i}>
                    <CheckCircle2 size={14} color="white" fill="#0052ff" className="fe-list-icon" />{' '}
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalModal.title}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 1000,
          }}
          onClick={() => setLegalModal(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
              border: '1px solid #e2e8f0',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>{legalModal.title}</h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'inline-flex' }}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', lineHeight: 1.6, color: '#475569' }}>
              {legalModal.body}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                style={{
                  backgroundColor: '#002266',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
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
    </div>
  );
};

export default FundsEscrows;
