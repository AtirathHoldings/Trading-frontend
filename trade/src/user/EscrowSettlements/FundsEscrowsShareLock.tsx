import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Info,
  FileText,
  Check,
  Lock,
  Loader2,
  Database,
  ShieldCheck,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/fundescrowsharelock.css';
import logoFull from '../../assets/images/logo-full.png';
import Header from '../../components/Header';
import {
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  lockEscrowShares,
  resolveEscrowId,
} from './escrowApi';

const FundsEscrowsShareLock: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const escrowId = resolveEscrowId(
    location.state as { escrowId?: string; id?: string } | null,
    searchParams
  );

  const [pipeline, setPipeline] = useState<EscrowPipelineDto | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState(false);

  const loadPipeline = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchEscrowPipeline(escrowId, 'SHARE_LOCK');
      setPipeline(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load share lock data.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  useEffect(() => {
    if (step < 3) {
      const timer = window.setTimeout(() => setStep((prev) => prev + 1), 1300);
      return () => window.clearTimeout(timer);
    }
  }, [step]);

  const handleProceed = async () => {
    if (advancing) return;
    setAdvancing(true);
    setError(null);
    try {
      await lockEscrowShares(escrowId);
      navigate('/escrow/share-transfer', { state: { escrowId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to advance to Share Transfer.');
    } finally {
      setAdvancing(false);
    }
  };

  const summary = pipeline?.summary;
  const shareLock = pipeline?.shareLock;
  const sellerHolding = shareLock?.sellerShareholding;
  const topSteps = pipeline?.topStepper || [];

  return (
    <div className="fesl-page">
      <Header />
      <div className="fesl-content">
        {/* Top Bar */}
        <div className="fesl-top-bar" style={{ alignItems: 'flex-start' }}>
          <div className="fesl-title-area" style={{ marginBottom: 0 }}>
            <h1 className="fesl-title">Share Lock</h1>
            <p className="fesl-subtitle">
              The funds have been secured. We are now locking the seller's shares.
            </p>
          </div>
          <button
            className="fesl-btn-back-top"
            onClick={() => navigate('/escrow/fund/payment', { state: { escrowId } })}
          >
            <ArrowLeft size={16} /> Back to Payment Verification
          </button>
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
        <div className="fesl-stepper">
          {(topSteps.length > 0
            ? topSteps
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Payment Completed', status: 'COMPLETED' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Payment Confirmed', status: 'COMPLETED' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares will be locked', status: 'ACTIVE' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer to buyer', status: 'PENDING' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds release to seller', status: 'PENDING' },
              ]
          ).map((s, idx, arr) => {
            const isCompleted = s.status === 'COMPLETED';
            const isInactive = s.status === 'PENDING';
            return (
              <React.Fragment key={s.stepNumber}>
                <div className={`fesl-step ${isInactive ? 'inactive' : ''}`}>
                  <div
                    className={`fesl-step-circle ${
                      isCompleted ? 'completed' : isInactive ? 'inactive' : ''
                    }`}
                  >
                    {isCompleted ? <Check size={16} /> : s.stepNumber}
                  </div>
                  <div className="fesl-step-text">
                    <span className="fesl-step-title" style={isCompleted ? { color: '#0f172a' } : undefined}>
                      {s.title}
                    </span>
                    <span className="fesl-step-desc">{s.subtext}</span>
                  </div>
                </div>
                {idx < arr.length - 1 && <div className="fesl-step-line"></div>}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="fesl-main-grid">
          {/* Left Column */}
          <div className="fesl-left-col">
            <div className="fesl-success-box">
              <div className="fesl-success-left">
                <div className="fesl-success-icon">
                  <Check size={24} />
                </div>
                <div className="fesl-success-text">
                  <h4>Payment Confirmed</h4>
                  <p>
                    {shareLock?.paymentConfirmedAmount !== undefined
                      ? `₹ ${formatInrCurrency(shareLock.paymentConfirmedAmount)}`
                      : summary?.totalEscrowAmountFormatted || 'Escrow amount'}{' '}
                    has been successfully transferred to escrow and is securely held.
                  </p>
                </div>
              </div>
              <div className="fesl-success-right">
                <div>Payment ID</div>
                <div style={{ color: '#0f172a', fontWeight: 600 }}>
                  {shareLock?.paymentId || '-'}
                </div>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/escrow/details', { state: { escrowId } });
                  }}
                >
                  View Details
                </a>
              </div>
            </div>

            <div className="fesl-lock-header">
              <Lock size={20} color="#0052ff" />
              <h3>Initiating Share Lock</h3>
            </div>
            <p className="fesl-lock-desc">
              We are now locking the seller's shares to ensure a secure transaction for both parties.
            </p>

            {step === 3 ? (
              <div
                className="fesl-loader-container"
                style={{
                  textAlign: 'center',
                  padding: '16px 20px',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '12px',
                  marginBottom: '24px',
                }}
              >
                <div className="fesl-success-animation">
                  <div className="fesl-success-ring-outer"></div>
                  <div className="fesl-success-ring-inner"></div>
                  <div className="fesl-success-icon-container">
                    <Check size={32} strokeWidth={3} />
                  </div>
                  <div className="fesl-particle-base fesl-p-1"></div>
                  <div className="fesl-particle-base fesl-p-2"></div>
                  <div className="fesl-particle-base fesl-p-3"></div>
                  <div className="fesl-particle-base fesl-p-4"></div>
                  <div className="fesl-particle-base fesl-p-5"></div>
                  <div className="fesl-particle-base fesl-p-6"></div>
                  <div className="fesl-particle-base fesl-p-7"></div>
                  <div className="fesl-particle-base fesl-p-8"></div>
                </div>
                <h3 style={{ color: '#16a34a', fontSize: '20px', margin: '0 0 8px 0', fontWeight: 700 }}>
                  Shares Locked Successfully!
                </h3>
                <p style={{ color: '#15803d', fontSize: '14px', margin: 0 }}>
                  The seller's shares have been verified and securely locked.
                </p>
              </div>
            ) : (
              <div className="fesl-loader-container">
                <div className="fesl-spinner-wrapper">
                  <div className="fesl-spinner"></div>
                  <div className="fesl-loader-icon">
                    <Lock size={24} />
                  </div>
                </div>
                <h3>Locking Shares...</h3>
                <p>Please wait while we initiate the share lock with the depository system.</p>
              </div>
            )}

            <div className="fesl-timeline">
              <div
                className="fesl-tl-line-fill"
                style={{
                  width: `${33.33 + Math.min(step, 2) * 33.33}%`,
                  transition: 'width 1.5s ease-in-out',
                }}
              ></div>

              <div className="fesl-timeline-item">
                <div className="fesl-tl-circle completed">
                  <Check size={14} color="white" />
                </div>
                <div className="fesl-tl-title active">Escrow Funded</div>
                <div className="fesl-tl-desc">{shareLock?.microProgress?.[0]?.timestamp || 'Completed'}</div>
              </div>

              <div className="fesl-timeline-item">
                {step > 0 ? (
                  <div className="fesl-tl-circle completed">
                    <Check size={14} color="white" />
                  </div>
                ) : (
                  <div className="fesl-tl-circle active">
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  </div>
                )}
                <div className="fesl-tl-title active">Initiating Share Lock</div>
                <div className="fesl-tl-desc">{step > 0 ? 'Completed' : 'In Progress...'}</div>
              </div>

              <div className="fesl-timeline-item">
                {step > 1 ? (
                  <div className="fesl-tl-circle completed">
                    <Check size={14} color="white" />
                  </div>
                ) : step === 1 ? (
                  <div className="fesl-tl-circle active">
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  </div>
                ) : (
                  <div className="fesl-tl-circle"></div>
                )}
                <div className={`fesl-tl-title ${step >= 1 ? 'active' : ''}`}>Verifying Holdings</div>
                <div className="fesl-tl-desc">
                  {step > 1 ? 'Completed' : step === 1 ? 'In Progress...' : 'Pending'}
                </div>
              </div>

              <div className="fesl-timeline-item">
                {step > 2 ? (
                  <div className="fesl-tl-circle completed">
                    <Check size={14} color="white" />
                  </div>
                ) : step === 2 ? (
                  <div className="fesl-tl-circle active">
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  </div>
                ) : (
                  <div className="fesl-tl-circle"></div>
                )}
                <div className={`fesl-tl-title ${step >= 2 ? 'active' : ''}`}>Shares Locked</div>
                <div className="fesl-tl-desc">
                  {step > 2 ? 'Completed' : step === 2 ? 'In Progress...' : 'Pending'}
                </div>
              </div>
            </div>

            <div className="fesl-note-box">
              <div className="fesl-note-icon">
                <Info size={16} />
              </div>
              <div className="fesl-note-content">
                <h4>What happens next?</h4>
                <ul className="fesl-note-list">
                  {(shareLock?.whatHappensNext || []).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="fesl-actions">
              <button
                className="fesl-btn-back"
                onClick={() => navigate('/escrow/fund/payment', { state: { escrowId } })}
              >
                <ArrowLeft size={16} /> Back to Payment Details
              </button>
              {step === 3 ? (
                <button
                  className="fesl-btn-check"
                  style={{
                    backgroundColor: '#16a34a',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    borderColor: '#16a34a',
                  }}
                  disabled={advancing}
                  onClick={handleProceed}
                >
                  {advancing ? 'Advancing...' : 'Proceed to Share Transfer'} <ArrowRight size={16} />
                </button>
              ) : (
                <button className="fesl-btn-check" disabled>
                  <Loader2 size={16} className="lucide-spin" /> Locking Shares...
                </button>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="fesl-right-col">
            <div className="fesl-card">
              <div className="fesl-card-header">
                <FileText size={18} color="white" fill="#0052ff" />
                <h3>Escrow Summary</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Escrow ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, display: 'flex', gap: 8, alignItems: 'center' }}>
                    {summary?.escrowId || escrowId}{' '}
                    <span
                      className="fesl-tag-secured"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/escrow/share-transfer', { state: { escrowId } })}
                    >
                      {summary?.statusBadge || 'Funds Secured'}
                    </span>
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Trade ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{summary?.tradeId || '-'}</span>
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Negotiation ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{summary?.negotiationId || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Company</span>
                  <span style={{ color: '#000b8a', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <img src={logoFull} alt="logo" style={{ height: 16 }} />{' '}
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
                  <span style={{ color: '#000b8a', fontWeight: 700 }}>Total Trade Value</span>
                  <span style={{ color: '#000b8a', fontWeight: 800, fontSize: '20px' }}>
                    {summary?.totalEscrowAmountFormatted || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="fesl-card">
              <div className="fesl-card-header">
                <Database size={18} color="white" fill="#0052ff" />
                <h3>Seller Shareholding Details</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Demat Account</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {sellerHolding?.dematAccount || '-'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Available Shares</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {sellerHolding?.availableShares !== undefined
                      ? formatIndianNumber(sellerHolding.availableShares)
                      : '-'}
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Shares to Lock</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {sellerHolding?.sharesToLock !== undefined
                      ? formatIndianNumber(sellerHolding.sharesToLock)
                      : '-'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Post-Lock Balance</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {sellerHolding?.postLockBalance !== undefined
                      ? formatIndianNumber(sellerHolding.postLockBalance)
                      : '-'}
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Lock Type</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {sellerHolding?.lockType || '-'}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Expected Lock Time</span>
                  <span style={{ color: '#000b8a', fontWeight: 700 }}>
                    {sellerHolding?.expectedLockTime || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="fesl-secure-box">
              <div className="fesl-secure-icon">
                <ShieldCheck size={16} />
              </div>
              <div className="fesl-secure-text">
                <h4>Your Trades Are Secure</h4>
                <p>
                  Shares are locked using depository mechanisms (NSDL/CDSL) and cannot be sold or
                  transferred during the escrow period.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundsEscrowsShareLock;
