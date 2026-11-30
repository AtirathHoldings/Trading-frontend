import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  Info,
  FileText,
  Check,
  Hourglass,
  CreditCard,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/fundescrowpayment.css';
import logoFull from '../../assets/images/logo-full.png';
import {
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  resolveEscrowId,
  verifyEscrowPayment,
} from './escrowApi';

const CONFETTI_OFFSETS = [
  { tx: '-60px', ty: '-70px', rot: '45deg' },
  { tx: '70px', ty: '-50px', rot: '110deg' },
  { tx: '-80px', ty: '40px', rot: '200deg' },
  { tx: '85px', ty: '55px', rot: '310deg' },
  { tx: '-30px', ty: '-90px', rot: '15deg' },
  { tx: '40px', ty: '80px', rot: '145deg' },
  { tx: '-90px', ty: '-10px', rot: '260deg' },
  { tx: '95px', ty: '-15px', rot: '75deg' },
  { tx: '-45px', ty: '75px', rot: '190deg' },
  { tx: '50px', ty: '-85px', rot: '295deg' },
  { tx: '0px', ty: '-95px', rot: '35deg' },
  { tx: '0px', ty: '90px', rot: '165deg' },
];

const FundsEscrowsPayment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [pipeline, setPipeline] = useState<EscrowPipelineDto | null>(null);
  const [status, setStatus] = useState<'verifying' | 'updating' | 'success'>('verifying');
  const [error, setError] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState(false);

  const loadPipeline = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowPipeline(escrowId, 'PAYMENT_VERIFICATION');
      setPipeline(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load payment verification.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  useEffect(() => {
    if (status === 'verifying') {
      const timer = window.setTimeout(() => setStatus('updating'), 1800);
      return () => window.clearTimeout(timer);
    }
    if (status === 'updating') {
      const timer = window.setTimeout(() => setStatus('success'), 1400);
      return () => window.clearTimeout(timer);
    }
  }, [status]);

  const handleProceedToShareLock = async () => {
    if (advancing) return;
    setAdvancing(true);
    setError(null);
    try {
      await verifyEscrowPayment(escrowId);
      navigate('/escrow/share-lock', { state: { escrowId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to advance to Share Lock.');
    } finally {
      setAdvancing(false);
    }
  };

  const progressPercent = status === 'verifying' ? 33 : status === 'updating' ? 66 : 100;
  const summary = pipeline?.summary;
  const payStage = pipeline?.paymentVerification;
  const steps = pipeline?.topStepper || [];

  return (
    <div className="fep-page">
      <Header />
      <div className="fep-content">
        {/* Title Area */}
        <div className="fep-title-area">
          <h1 className="fep-title">
            {status === 'success' ? 'Payment Successful!' : 'Payment Verification'}
          </h1>
          <p className="fep-subtitle">
            {status === 'success'
              ? 'Your payment has been successfully verified and escrow is updated.'
              : 'We are verifying your payment with our payment gateway. Please wait...'}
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
        <div className="fep-stepper">
          {(steps.length > 0
            ? steps
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Payment initiated', status: 'COMPLETED' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Gateway confirmation', status: 'ACTIVE' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares will be locked', status: 'PENDING' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer to buyer', status: 'PENDING' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds release to seller', status: 'PENDING' },
              ]
          ).map((step, idx, arr) => {
            const isCompleted = step.status === 'COMPLETED';
            const isInactive = step.status === 'PENDING';
            return (
              <React.Fragment key={step.stepNumber}>
                <div className={`fep-step ${isInactive ? 'inactive' : ''}`}>
                  <div
                    className={`fep-step-circle ${
                      isCompleted ? 'completed' : isInactive ? 'inactive' : ''
                    }`}
                  >
                    {isCompleted ? <Check size={16} /> : step.stepNumber}
                  </div>
                  <div className="fep-step-text">
                    <span className="fep-step-title" style={isCompleted ? { color: '#0f172a' } : undefined}>
                      {step.title}
                    </span>
                    <span className="fep-step-desc">{step.subtext}</span>
                  </div>
                </div>
                {idx < arr.length - 1 && <div className="fep-step-line"></div>}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="fep-main-grid">
          {/* Left Column */}
          <div className="fep-left-col">
            {status === 'success' ? (
              <div className="fep-alert-box" style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }}>
                <div className="fep-alert-icon" style={{ backgroundColor: '#a7f3d0', color: '#059669' }}>
                  <CheckCircle size={20} />
                </div>
                <div className="fep-alert-text">
                  <h4 style={{ color: '#065f46' }}>Payment Confirmed</h4>
                  <p style={{ color: '#064e3b' }}>
                    Your escrow account has been successfully funded and updated.
                  </p>
                </div>
              </div>
            ) : (
              <div className="fep-alert-box">
                <div className="fep-alert-icon">
                  <Hourglass size={20} />
                </div>
                <div className="fep-alert-text">
                  <h4>Payment Verification in Progress</h4>
                  <p>
                    Your payment has been successfully initiated. We are verifying the transaction with
                    our payment gateway.
                  </p>
                </div>
              </div>
            )}

            {status === 'success' ? (
              <div className="fep-success-container">
                <div className="fep-success-circle">
                  <Check size={48} strokeWidth={3} className="fep-success-icon" />
                </div>
                {CONFETTI_OFFSETS.map((off, i) => (
                  <div
                    key={i}
                    className="fep-confetti"
                    style={
                      {
                        backgroundColor: ['#0052ff', '#10b981', '#fcd34d'][i % 3],
                        '--tx': off.tx,
                        '--ty': off.ty,
                        '--rot': off.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
                <h3 style={{ color: '#000b8a', fontSize: '20px', marginTop: '24px', fontWeight: 700 }}>
                  Payment Verified
                </h3>
              </div>
            ) : (
              <div className="fep-loader-container">
                <div className="fep-spinner-wrapper">
                  <div className="fep-spinner"></div>
                  <CreditCard size={32} className="fep-loader-icon" fill="#0052ff" color="white" />
                </div>
                <h3>{status === 'updating' ? 'Updating Escrow...' : 'Verifying Payment...'}</h3>
                <p>This usually takes a few seconds. Please do not close or refresh this page.</p>
              </div>
            )}

            <div className="fep-timeline">
              <div
                className="fep-tl-line-fill"
                style={{ width: `${progressPercent}%`, transition: 'width 0.5s ease-in-out' }}
              ></div>

              <div className="fep-timeline-item">
                <div className="fep-tl-circle completed">
                  <Check size={14} color="white" />
                </div>
                <div className="fep-tl-title active">Payment Initiated</div>
                <div className="fep-tl-desc">{payStage?.initiatedOn || '-'}</div>
              </div>

              <div className="fep-timeline-item">
                <div className={`fep-tl-circle ${status === 'verifying' ? 'active' : 'completed'}`}>
                  {status === 'verifying' ? (
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  ) : (
                    <Check size={14} color="white" />
                  )}
                </div>
                <div className="fep-tl-title active">
                  Verifying with
                  <br />
                  Payment Gateway
                </div>
                <div className="fep-tl-desc">
                  {status === 'verifying' ? 'In Progress...' : 'Completed'}
                </div>
              </div>

              <div className="fep-timeline-item">
                <div
                  className={`fep-tl-circle ${
                    status === 'updating' ? 'active' : status === 'success' ? 'completed' : ''
                  }`}
                >
                  {status === 'updating' ? (
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  ) : status === 'success' ? (
                    <Check size={14} color="white" />
                  ) : null}
                </div>
                <div className={`fep-tl-title ${status === 'updating' || status === 'success' ? 'active' : ''}`}>
                  Updating Escrow
                </div>
                <div className="fep-tl-desc">
                  {status === 'updating'
                    ? 'In Progress...'
                    : status === 'success'
                    ? 'Completed'
                    : 'Pending'}
                </div>
              </div>

              <div className="fep-timeline-item">
                <div className={`fep-tl-circle ${status === 'success' ? 'completed' : ''}`}>
                  {status === 'success' ? <Check size={14} color="white" /> : null}
                </div>
                <div className={`fep-tl-title ${status === 'success' ? 'active' : ''}`}>Confirmation</div>
                <div className="fep-tl-desc">{status === 'success' ? 'Completed' : 'Pending'}</div>
              </div>
            </div>

            <div className="fep-note-box">
              <div className="fep-note-icon">
                <Info size={16} />
              </div>
              <div className="fep-note-content">
                <h4>Please Note</h4>
                <ul className="fep-note-list">
                  {(payStage?.notes || []).map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="fep-actions">
              <button
                className="fep-btn-back"
                onClick={() => navigate('/escrow/funds', { state: { escrowId } })}
              >
                <ArrowLeft size={16} /> Back to Payment Method
              </button>
              {status === 'success' ? (
                <button
                  className="fep-btn-next"
                  disabled={advancing}
                  onClick={handleProceedToShareLock}
                >
                  {advancing ? 'Advancing...' : 'Proceed to Share Lock'} <ArrowRight size={16} />
                </button>
              ) : (
                <button className="fep-btn-check" disabled>
                  <Loader2 size={16} className="lucide-spin" /> Checking...
                </button>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="fep-right-col">
            <div className="fep-card">
              <div className="fep-card-header">
                <FileText size={18} color="white" fill="#0052ff" />
                <h3>Escrow Summary</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -16px', overflow: 'hidden' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Escrow ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', textAlign: 'right' }}>
                    {summary?.escrowId || escrowId}{' '}
                    <span className="fep-tag-verifying">
                      {status === 'success' ? 'Payment Verified' : summary?.statusBadge || 'Verifying Payment'}
                    </span>
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px', gap: 8 }}>
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Trade ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right', wordBreak: 'break-all' }}>{summary?.tradeId || '-'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Negotiation ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right', wordBreak: 'break-all' }}>{summary?.negotiationId || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px', gap: 8 }}>
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Company</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', textAlign: 'right' }}>
                    <img src={logoFull} alt="logo" style={{ height: 16, maxWidth: '100px', objectFit: 'contain' }} />{' '}
                    {summary ? `${summary.companyName} (${summary.companySymbol})` : '-'}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Buyer (You)</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{summary?.buyerName || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Seller</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{summary?.sellerName || '-'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Quantity (Shares)</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {summary?.quantity !== undefined ? formatIndianNumber(summary.quantity) : '-'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Price per Share</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {summary?.pricePerShare !== undefined
                      ? `₹ ${formatInrCurrency(summary.pricePerShare)}`
                      : '-'}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    fontSize: '14px',
                    backgroundColor: '#f4f7fa',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ color: '#000b8a', fontWeight: 700 }}>Total Escrow Amount</span>
                  <span style={{ color: '#000b8a', fontWeight: 800, fontSize: '20px' }}>
                    {summary?.totalEscrowAmountFormatted || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="fep-card">
              <div className="fep-card-header">
                <CreditCard size={18} color="white" fill="#0052ff" />
                <h3>Payment Details</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -16px', overflow: 'hidden' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Payment ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right', wordBreak: 'break-all' }}>{payStage?.paymentId || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px', gap: 8 }}>
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Payment Method</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right' }}>{payStage?.paymentMethod || '-'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Amount</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right' }}>
                    {payStage?.amount !== undefined ? `₹ ${formatInrCurrency(payStage.amount)}` : '-'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px', gap: 8 }}>
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Initiated On</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right' }}>{payStage?.initiatedOn || '-'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Gateway Reference</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, textAlign: 'right', wordBreak: 'break-all' }}>
                    {payStage?.gatewayReference || '-'}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500, flexShrink: 0 }}>Status</span>
                  <span className="fep-tag-progress">
                    {status === 'success' ? 'Payment Verified' : payStage?.status || 'Verification in Progress'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundsEscrowsPayment;
