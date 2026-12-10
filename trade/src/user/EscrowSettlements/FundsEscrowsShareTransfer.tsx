import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Info,
  FileText,
  Check,
  Loader2,
  ShieldCheck,
  User,
  RefreshCw,
} from 'lucide-react';
import '../../style/escrowsettlementstyle/fundescrowsharetransfer.css';
import logoFull from '../../assets/images/logo-full.png';
import Header from '../../components/Header';
import {
  type EscrowPipelineDto,
  fetchEscrowPipeline,
  formatIndianNumber,
  formatInrCurrency,
  resolveEscrowId,
  transferEscrowShares,
} from './escrowApi';

const FundsEscrowsShareTransfer: React.FC = () => {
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
      const data = await fetchEscrowPipeline(escrowId, 'SHARE_TRANSFER');
      setPipeline(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load share transfer data.');
    }
  }, [escrowId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  useEffect(() => {
    if (step < 2) {
      const timer = window.setTimeout(() => setStep((prev) => prev + 1), 1500);
      return () => window.clearTimeout(timer);
    }
  }, [step]);

  const handleProceedToSettlement = async () => {
    if (advancing) return;
    setAdvancing(true);
    setError(null);
    try {
      await transferEscrowShares(escrowId);
      navigate('/escrow/settlement', { state: { escrowId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to advance to Settlement.');
    } finally {
      setAdvancing(false);
    }
  };

  const summary = pipeline?.summary;
  const st = pipeline?.shareTransfer;
  const td = st?.transferDetails;
  const topSteps = pipeline?.topStepper || [];

  return (
    <div className="fest-page">
      <Header />
      <div className="fest-content">
        {/* Top Bar */}
        <div className="fest-top-bar">
          <div className="fest-title-area">
            <h1 className="fest-title">Share Transfer</h1>
            <p className="fest-subtitle">
              Shares are locked and ready for transfer. We are now transferring the shares to the
              buyer's account.
            </p>
          </div>
          <button
            className="fest-btn-back-top"
            onClick={() => navigate('/escrow/share-lock', { state: { escrowId } })}
          >
            <ArrowLeft size={16} /> Back to Share Lock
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
        <div className="fest-stepper">
          {(topSteps.length > 0
            ? topSteps
            : [
                { stepNumber: 1, title: 'Fund Escrow', subtext: 'Payment Completed', status: 'COMPLETED' },
                { stepNumber: 2, title: 'Payment Verification', subtext: 'Payment Confirmed', status: 'COMPLETED' },
                { stepNumber: 3, title: 'Share Lock', subtext: 'Shares Locked', status: 'COMPLETED' },
                { stepNumber: 4, title: 'Share Transfer', subtext: 'Transfer to buyer', status: 'ACTIVE' },
                { stepNumber: 5, title: 'Settlement', subtext: 'Funds release to seller', status: 'PENDING' },
              ]
          ).map((s, idx, arr) => {
            const isCompleted = s.status === 'COMPLETED';
            const isInactive = s.status === 'PENDING';
            return (
              <React.Fragment key={s.stepNumber}>
                <div className={`fest-step ${isInactive ? 'inactive' : ''}`}>
                  <div
                    className={`fest-step-circle ${
                      isCompleted ? 'completed' : isInactive ? 'inactive' : ''
                    }`}
                  >
                    {isCompleted ? <Check size={16} /> : s.stepNumber}
                  </div>
                  <div className="fest-step-text">
                    <span className="fest-step-title" style={isCompleted ? { color: '#0f172a' } : undefined}>
                      {s.title}
                    </span>
                    <span className="fest-step-desc">{s.subtext}</span>
                  </div>
                </div>
                {idx < arr.length - 1 && <div className="fest-step-line"></div>}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="fest-main-grid">
          {/* Left Column */}
          <div className="fest-left-col">
            <div className="fest-success-box">
              <div className="fest-success-left">
                <div className="fest-success-icon">
                  <Check size={20} />
                </div>
                <div className="fest-success-text">
                  <h4>Shares Locked Successfully</h4>
                  <p>
                    {st
                      ? `${formatIndianNumber(st.lockedShares)} shares of ${st.companyName} are locked in the seller's account.`
                      : 'Shares are locked in the seller demat account.'}
                  </p>
                </div>
              </div>
              <div className="fest-success-right">
                <div>Lock Reference</div>
                <div style={{ color: '#0f172a', fontWeight: 600 }}>
                  {st?.lockReference || '-'}
                </div>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/escrow/share-lock', { state: { escrowId } });
                  }}
                >
                  View Lock Details
                </a>
              </div>
            </div>

            <div className="fest-transfer-header">
              <RefreshCw size={20} color="#0052ff" />
              <h3>Initiating Share Transfer</h3>
            </div>
            <p className="fest-transfer-desc">
              We are now transferring the locked shares from the seller's demat account to the buyer's
              demat account.
            </p>

            <div className="fest-transfer-visual">
              <div className="fest-party-box">
                <div className="fest-party-icon">
                  <User size={24} />
                </div>
                <div className="fest-party-info">
                  <span className="fest-party-role">From Seller</span>
                  <span className="fest-party-name">
                    {st?.fromSeller
                      ? `${st.fromSeller.memberName} (${st.fromSeller.memberId})`
                      : '-'}
                  </span>
                  <span className="fest-party-demat">
                    Demat: {st?.fromSeller?.dematNumber || '-'}
                    <br />({st?.fromSeller?.depository || 'NSDL'})
                  </span>
                </div>
              </div>

              <div className="fest-transfer-arrow">
                <ArrowRight size={32} />
              </div>

              <div className="fest-party-box">
                <div className="fest-party-icon green">
                  <User size={24} />
                </div>
                <div className="fest-party-info">
                  <span className="fest-party-role">To Buyer</span>
                  <span className="fest-party-name">
                    {st?.toBuyer ? `${st.toBuyer.memberName} (${st.toBuyer.memberId})` : '-'}
                  </span>
                  <span className="fest-party-demat">
                    Demat: {st?.toBuyer?.dematNumber || '-'}
                    <br />({st?.toBuyer?.depository || 'NSDL'})
                  </span>
                </div>
              </div>
            </div>

            {step === 2 ? (
              <div
                className="fest-loader-container"
                style={{
                  textAlign: 'center',
                  padding: '16px 20px',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '12px',
                  marginBottom: '24px',
                }}
              >
                <div className="fest-success-animation">
                  <div className="fest-success-ring-outer"></div>
                  <div className="fest-success-ring-inner"></div>
                  <div className="fest-success-icon-container">
                    <Check size={32} strokeWidth={3} />
                  </div>
                  <div className="fest-particle-base fest-p-1"></div>
                  <div className="fest-particle-base fest-p-2"></div>
                  <div className="fest-particle-base fest-p-3"></div>
                  <div className="fest-particle-base fest-p-4"></div>
                  <div className="fest-particle-base fest-p-5"></div>
                  <div className="fest-particle-base fest-p-6"></div>
                  <div className="fest-particle-base fest-p-7"></div>
                  <div className="fest-particle-base fest-p-8"></div>
                </div>
                <h3 style={{ color: '#16a34a', fontSize: '20px', margin: '0 0 8px 0', fontWeight: 700 }}>
                  Shares Transferred Successfully!
                </h3>
                <p style={{ color: '#15803d', fontSize: '14px', margin: 0 }}>
                  The shares have been successfully transferred to the buyer's account.
                </p>
              </div>
            ) : (
              <div className="fest-loader-box">
                <div className="fest-loader-spinner"></div>
                <div className="fest-loader-text">
                  <h4>Transferring Shares...</h4>
                  <p>
                    The transfer request has been submitted to the depository (NSDL/CDSL).
                    <br />
                    This usually takes a few minutes.
                  </p>
                </div>
              </div>
            )}

            <div className="fest-timeline">
              <div
                className="fest-tl-line-fill"
                style={{ width: `${step === 0 ? 66.66 : 100}%`, transition: 'width 1.5s ease-in-out' }}
              ></div>

              <div className="fest-timeline-item">
                <div className="fest-tl-circle completed">
                  <Check size={14} color="white" />
                </div>
                <div className="fest-tl-title active">Escrow Funded</div>
                <div className="fest-tl-desc">{st?.microProgress?.[0]?.timestamp || 'Completed'}</div>
              </div>

              <div className="fest-timeline-item">
                <div className="fest-tl-circle completed">
                  <Check size={14} color="white" />
                </div>
                <div className="fest-tl-title active">Shares Locked</div>
                <div className="fest-tl-desc">{st?.microProgress?.[1]?.timestamp || 'Completed'}</div>
              </div>

              <div className="fest-timeline-item">
                {step > 0 ? (
                  <div className="fest-tl-circle completed">
                    <Check size={14} color="white" />
                  </div>
                ) : (
                  <div className="fest-tl-circle active">
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  </div>
                )}
                <div className="fest-tl-title active">Share Transfer</div>
                <div className="fest-tl-desc">{step > 0 ? 'Completed' : 'In Progress...'}</div>
              </div>

              <div className="fest-timeline-item">
                {step > 1 ? (
                  <div className="fest-tl-circle completed">
                    <Check size={14} color="white" />
                  </div>
                ) : step === 1 ? (
                  <div className="fest-tl-circle active">
                    <div
                      style={{ width: 10, height: 10, backgroundColor: '#0052ff', borderRadius: '50%' }}
                    ></div>
                  </div>
                ) : (
                  <div className="fest-tl-circle"></div>
                )}
                <div className={`fest-tl-title ${step >= 1 ? 'active' : ''}`}>Transfer Completed</div>
                <div className="fest-tl-desc">
                  {step > 1 ? 'Completed' : step === 1 ? 'In Progress...' : 'Pending'}
                </div>
              </div>
            </div>

            <div className="fest-note-box">
              <div className="fest-note-icon">
                <Info size={16} />
              </div>
              <div className="fest-note-content">
                <h4>What happens next?</h4>
                <ul className="fest-note-list">
                  {(st?.whatHappensNext || []).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="fest-actions">
              <button
                className="fest-btn-back"
                onClick={() => navigate('/escrow/share-lock', { state: { escrowId } })}
              >
                <ArrowLeft size={16} /> Back to Share Lock
              </button>
              {step === 2 ? (
                <button
                  className="fest-btn-next"
                  style={{
                    backgroundColor: '#16a34a',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '10px 32px',
                  }}
                  disabled={advancing}
                  onClick={handleProceedToSettlement}
                >
                  {advancing ? 'Processing...' : 'Proceed to Settlement'} <ArrowRight size={16} />
                </button>
              ) : (
                <button className="fest-btn-next" disabled>
                  <Loader2 size={16} className="lucide-spin" /> Transferring...
                </button>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="fest-right-col">
            <div className="fest-card">
              <div className="fest-card-header">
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
                    <span className="fest-tag-progress">
                      {summary?.statusBadge || 'Transfer in Progress'}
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

            <div className="fest-card">
              <div className="fest-card-header">
                <RefreshCw size={18} color="white" fill="#0052ff" />
                <h3>Transfer Details</h3>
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Transfer ID</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{td?.transferId || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Initiated On</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{td?.initiatedOn || '-'}</span>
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>From Demat</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{td?.fromDemat || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>To Demat</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{td?.toDemat || '-'}</span>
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
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Quantity</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>
                    {td?.quantity !== undefined ? formatIndianNumber(td.quantity) : '-'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Transfer Type</span>
                  <span style={{ color: '#000b8a', fontWeight: 500 }}>{td?.transferType || '-'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    fontSize: '12px',
                    backgroundColor: '#f4f7fa',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ color: '#64748b', fontWeight: 500 }}>Status</span>
                  <span className="fest-tag-blue">{td?.status || 'In Progress'}</span>
                </div>
              </div>
            </div>

            <div className="fest-secure-box">
              <div className="fest-secure-icon">
                <ShieldCheck size={16} />
              </div>
              <div className="fest-secure-text">
                <h4>Secure & Compliant Transfer</h4>
                <p>
                  Share transfers are processed through NSDL/CDSL using secure mechanisms with full
                  audit trail and regulatory compliance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundsEscrowsShareTransfer;
