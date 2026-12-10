import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MoreHorizontal,
  Hourglass,
  CheckCircle2,
  XCircle,
  Phone,
  ArrowRightLeft,
  Paperclip,
  Smile,
  Send,
  Info,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import Header from '../../components/Header';
import logoImg from '../../assets/logo.jpg';
import logoFull from '../../assets/images/logo-full.png';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiationdetails.css';
import '../../style/memberdashboardstyle/pendingactions.css';
import {
  acceptNegotiationOffer,
  downloadAuthenticatedTradeFile,
  fetchNegotiationDetail,
  formatIndianNumber,
  formatInrCurrency,
  type NegotiationDetailDto,
  postNegotiationMessage,
  rejectNegotiationOffer,
  requestNegotiationCall,
  resolveNegotiationNo,
} from './negotiationApi';

const CompanyLogo = ({ symbol, src }: { symbol: string; src?: string }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={symbol}
        style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
      />
    );
  }
  const sym = (symbol || '').toUpperCase();
  if (sym === 'ATG-H') {
    return (
      <div className="table-logo-container" style={{ width: 40, height: 40 }}>
        <div className="logo-icon-triangle-red small-logo"></div>
        <div className="logo-icon-triangle-blue small-logo"></div>
      </div>
    );
  }
  const palette: Record<string, string> = {
    FVT: '#22c55e',
    GEM: '#ef4444',
    CSI: '#1e293b',
    TEB: '#3b82f6',
    ROHE: '#f59e0b',
  };
  return (
    <div
      style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        backgroundColor: palette[sym] || '#64748b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 16,
        fontWeight: 'bold',
      }}
    >
      {sym.charAt(0) || 'A'}
    </div>
  );
};

const splitTimestamp = (raw?: string | null): { date: string; time: string } => {
  if (!raw) return { date: '-', time: '' };
  const parts = raw.split(',');
  if (parts.length >= 2) {
    return { date: parts[0].trim(), time: parts.slice(1).join(',').trim() };
  }
  return { date: raw, time: '' };
};

const NegotiationDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const negotiationNo = resolveNegotiationNo(
    location.state as { negotiationNo?: string; negotiationId?: string } | null,
    searchParams
  );

  const [detail, setDetail] = useState<NegotiationDetailDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const [messageText, setMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const loadDetail = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchNegotiationDetail(negotiationNo);
      setDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load negotiation details.');
    }
  }, [negotiationNo]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSendMessage = async () => {
    const trimmed = messageText.trim();
    if (!trimmed || sendingMsg) return;
    setSendingMsg(true);
    setActionNotice(null);
    try {
      await postNegotiationMessage(negotiationNo, trimmed);
      setMessageText('');
      setActionNotice('Message sent to counterparty.');
      await loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleAccept = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setError(null);
    try {
      await acceptNegotiationOffer(negotiationNo);
      navigate('/dashboard/negotiations/details/agreement', {
        state: { negotiationNo },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to accept offer.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setError(null);
    try {
      const updated = await rejectNegotiationOffer(negotiationNo, 'Declined by user');
      setDetail(updated);
      setActionNotice('Negotiation has been declined.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decline negotiation.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRequestCall = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setError(null);
    try {
      const updated = await requestNegotiationCall(negotiationNo);
      setDetail(updated);
      setActionNotice('Discussion call request has been sent to counterparty.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request call.');
    } finally {
      setActionBusy(false);
    }
  };

  const buyer = detail?.buyer;
  const seller = detail?.seller;
  const share = detail?.companyShareDetails;
  const actions = detail?.availableActions;

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Top Header Row */}
        <div className="nd-top-header-row">
          <div className="nd-header-text">
            <h1>Negotiation Details</h1>
            <p>View negotiation information, offers, and communicate with the counterparty.</p>
          </div>
          <div className="nd-header-actions" style={{ position: 'relative' }}>
            <button className="nd-btn-secondary" onClick={() => navigate('/negotiations')}>
              <ArrowLeft size={16} /> Back to Negotiations
            </button>
            <button className="nd-btn-icon" onClick={() => setShowMoreMenu((p) => !p)}>
              <MoreHorizontal size={16} />
            </button>
            {showMoreMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '44px',
                  right: 0,
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                  padding: '6px',
                  zIndex: 30,
                  minWidth: '190px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <button
                  className="nd-btn-secondary"
                  style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}
                  onClick={() => {
                    setShowMoreMenu(false);
                    navigate('/dashboard/negotiations/details/history', { state: { negotiationNo } });
                  }}
                >
                  View History
                </button>
                <button
                  className="nd-btn-secondary"
                  style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}
                  onClick={() => {
                    setShowMoreMenu(false);
                    navigate('/dashboard/negotiations/details/agreement', { state: { negotiationNo } });
                  }}
                >
                  Trade Agreement
                </button>
                <button
                  className="nd-btn-secondary"
                  style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}
                  onClick={() => {
                    setShowMoreMenu(false);
                    downloadAuthenticatedTradeFile(
                      `/api/v1/negotiations/${encodeURIComponent(negotiationNo)}/summary/download`,
                      `Negotiation_Summary_${negotiationNo}.pdf`
                    ).catch((err) => setError(err instanceof Error ? err.message : 'Download failed.'));
                  }}
                >
                  Download Summary PDF
                </button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}
        {actionNotice && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
            }}
          >
            {actionNotice}
          </div>
        )}

        {/* Status Bar Row */}
        <div className="nd-status-row">
          <div className="nd-status-bar">
            <div className="nd-status-item">
              <span className="nd-status-label">Status</span>
              <div className="nd-badge-orange">
                <Hourglass size={14} /> {detail?.status || '-'}
              </div>
            </div>
            <div className="nd-status-divider"></div>
            <div className="nd-status-item">
              <span className="nd-status-label">Initiated On</span>
              <span className="nd-status-val">{detail?.initiatedOn || '-'}</span>
            </div>
            <div className="nd-status-divider"></div>
            <div className="nd-status-item">
              <span className="nd-status-label">Expires In</span>
              <span className="nd-status-val text-red">{detail?.expiresIn || '-'}</span>
            </div>
          </div>
        </div>

        {/* Top Cards (Participants & Company) */}
        <div className="nd-top-cards-layout">
          {/* Buyer Card */}
          <div className="nd-participant-card buyer-bg">
            <div className="nd-pc-header green-text">
              {buyer?.isCurrentUser ? 'Buyer (You)' : 'Buyer (Counterparty)'}
            </div>
            <div className="nd-pc-company">
              <CompanyLogo symbol={buyer?.companySymbol || 'ATG-H'} />
              <div className="nd-pc-company-info">
                <h4>{buyer?.companyName || '-'}</h4>
                <div className="nd-pc-company-meta">
                  <span>{buyer?.companySymbol || '-'}</span>
                  {buyer?.verified !== false && (
                    <div className="nd-verified-badge">
                      <ShieldCheck size={12} /> Verified Member
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="nd-pc-details">
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Member ID</span>
                <span className="nd-pcd-val">{buyer?.memberId || '-'}</span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Member Name</span>
                <span className="nd-pcd-val">{buyer?.memberName || '-'}</span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Current Holdings</span>
                <span className="nd-pcd-val">
                  {buyer?.currentHoldings !== undefined ? `${formatIndianNumber(buyer.currentHoldings)} shares` : '-'}
                </span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Interested Quantity</span>
                <span className="nd-pcd-val font-bold">
                  {buyer?.quantity !== undefined ? `${formatIndianNumber(buyer.quantity)} shares` : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Center Negotiating Indicator */}
          <div className="nd-negotiating-indicator">
            <div className="nd-ni-icon">
              <ArrowRightLeft size={20} color="#2563eb" />
            </div>
            <div className="nd-ni-title">Negotiating</div>
            <div className="nd-ni-desc">Direct negotiation for a mutually acceptable price</div>
          </div>

          {/* Seller Card */}
          <div className="nd-participant-card seller-bg">
            <div className="nd-pc-header red-text">
              {seller?.isCurrentUser ? 'Seller (You)' : 'Seller (Counterparty)'}
            </div>
            <div className="nd-pc-company">
              <CompanyLogo symbol={seller?.companySymbol || 'FVT'} />
              <div className="nd-pc-company-info">
                <h4>{seller?.companyName || '-'}</h4>
                <div className="nd-pc-company-meta">
                  <span>{seller?.companySymbol || '-'}</span>
                  {seller?.verified !== false && (
                    <div className="nd-verified-badge">
                      <ShieldCheck size={12} /> Verified Member
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="nd-pc-details">
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Member ID</span>
                <span className="nd-pcd-val">{seller?.memberId || '-'}</span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Member Name</span>
                <span className="nd-pcd-val">{seller?.memberName || '-'}</span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Current Holdings</span>
                <span className="nd-pcd-val">
                  {seller?.currentHoldings !== undefined ? `${formatIndianNumber(seller.currentHoldings)} shares` : '-'}
                </span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Offered Quantity</span>
                <span className="nd-pcd-val font-bold">
                  {seller?.quantity !== undefined ? `${formatIndianNumber(seller.quantity)} shares` : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Company & Share Details */}
          <div className="nd-participant-card">
            <div className="nd-pc-header blue-text">Company & Share Details</div>
            <div className="nd-pc-company">
              <CompanyLogo
                symbol={share?.symbol || 'ATG-H'}
                src={share?.symbol === 'ATG-H' ? logoImg : undefined}
              />
              <div className="nd-pc-company-info">
                <h4>{share?.companyName || '-'}</h4>
                <div className="nd-pc-company-meta">
                  <span>{share?.symbol || '-'}</span>
                  {share?.companyType && <div className="nd-tag-blue">{share.companyType}</div>}
                  {share?.sector && <div className="nd-tag-blue">{share.sector}</div>}
                </div>
              </div>
            </div>
            <div className="nd-pc-details">
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">ISIN (Internal)</span>
                <span className="nd-pcd-val">{share?.isin || '-'}</span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Face Value</span>
                <span className="nd-pcd-val">
                  {share?.faceValue !== undefined ? `₹ ${formatInrCurrency(share.faceValue)}` : '-'}
                </span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">Last Traded Price</span>
                <span className="nd-pcd-val font-bold">
                  {share?.lastTradedPrice !== undefined ? `₹ ${formatInrCurrency(share.lastTradedPrice)}` : '-'}
                </span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">52 Week High</span>
                <span className="nd-pcd-val">
                  {share?.fiftyTwoWeekHigh !== undefined ? `₹ ${formatInrCurrency(share.fiftyTwoWeekHigh)}` : '-'}
                </span>
              </div>
              <div className="nd-pcd-row">
                <span className="nd-pcd-label">52 Week Low</span>
                <span className="nd-pcd-val">
                  {share?.fiftyTwoWeekLow !== undefined ? `₹ ${formatInrCurrency(share.fiftyTwoWeekLow)}` : '-'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section: Terms and Timeline */}
        <div className="nd-middle-grid">
          {/* Negotiation Terms */}
          <div className="nd-card">
            <div className="nd-card-header">
              <h3>Negotiation Terms</h3>
            </div>
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table className="nd-terms-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Buyer's Offer<br />(You)</th>
                    <th>Seller's Offer</th>
                    <th>Current Proposal</th>
                    <th>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {(detail?.negotiationTerms || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                        No terms recorded.
                      </td>
                    </tr>
                  ) : (
                    detail!.negotiationTerms.map((row) => (
                      <tr key={row.parameter}>
                        <td className="nd-param">{row.parameter}</td>
                        <td className={row.parameter.includes('Quantity') ? 'nd-bold-val' : ''}>
                          {row.buyerOffer}
                        </td>
                        <td className={row.parameter.includes('Quantity') ? 'nd-bold-val' : ''}>
                          {row.sellerOffer}
                        </td>
                        <td className={row.highlighted ? 'nd-highlight-cell' : row.parameter.includes('Quantity') || row.parameter.includes('Order') ? 'nd-bold-val' : ''}>
                          {row.currentProposal}
                        </td>
                        <td
                          className={row.difference && row.difference !== '-' ? 'nd-text-red' : ''}
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {row.difference || '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Timeline */}
          <div className="nd-card">
            <div className="nd-card-header flex-between">
              <h3>Negotiation Timeline</h3>
              <a
                href="#"
                className="nd-link-primary"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/dashboard/negotiations/details/history', { state: { negotiationNo } });
                }}
              >
                All Messages <ArrowLeft size={14} style={{ transform: 'rotate(180deg)' }} />
              </a>
            </div>
            <div className="nd-timeline">
              {(detail?.timeline || []).length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '13px', padding: '12px 0' }}>
                  No timeline events recorded yet.
                </div>
              ) : (
                detail!.timeline.map((ev) => {
                  const ts = splitTimestamp(ev.timestamp);
                  const isActive = (ev.status || '').toUpperCase() === 'ACTIVE';
                  const isGreen = ev.senderCode === 'SV' && !isActive;
                  return (
                    <div key={`${ev.stepNumber}-${ev.title}`} className={`nd-tl-item ${isActive ? 'active' : ''}`}>
                      <div className={`nd-tl-icon ${isActive ? 'orange' : isGreen ? 'green' : 'blue'}`}>
                        {isActive ? <Hourglass size={14} /> : <FileText size={14} />}
                      </div>
                      <div className="nd-tl-content">
                        <div className="nd-tl-header">
                          <h4>{ev.title}</h4>
                          <div className="nd-tl-meta">
                            <div className="nd-tl-date">{ts.date}</div>
                            {ts.time && <div className="nd-tl-time">{ts.time}</div>}
                          </div>
                        </div>
                        <div className="nd-tl-body">{ev.description}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section: Actions */}
        <div className="nd-bottom-grid">
          <div className="nd-card">
            <div className="nd-card-header">
              <h3>Your Message</h3>
            </div>
            <div className="nd-message-box">
              <textarea
                placeholder="Type your message to the counterparty..."
                maxLength={500}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
              ></textarea>
              <div className="nd-message-actions">
                <div className="nd-ma-left">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/negotiations/details/history', { state: { negotiationNo } })}
                    title="View full message thread"
                  >
                    <Paperclip size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageText((prev) => `${prev}${prev ? ' ' : ''}Please review the terms.`)}
                    title="Insert quick note"
                  >
                    <Smile size={16} />
                  </button>
                </div>
                <div className="nd-ma-right">
                  <span className="nd-char-count">{messageText.length}/500</span>
                  <button
                    className="nd-btn-send"
                    disabled={!messageText.trim() || sendingMsg}
                    aria-busy={sendingMsg}
                    onClick={handleSendMessage}
                  >
                    <Send size={14} /> {sendingMsg ? 'Sending...' : 'Send'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="nd-card">
            <div className="nd-card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="nd-qa-grid">
              <button
                className="nd-qa-btn accept"
                disabled={actionBusy || actions?.canAccept === false}
                aria-busy={actionBusy}
                onClick={handleAccept}
              >
                <div className="nd-qa-btn-icon">
                  <CheckCircle2 size={20} />
                </div>
                <div className="nd-qa-btn-text">
                  <h4>Accept Offer</h4>
                  <p>Accept the latest offer</p>
                </div>
              </button>
              <button
                className="nd-qa-btn counter"
                disabled={actionBusy || actions?.canCounter === false}
                onClick={() =>
                  navigate('/dashboard/negotiations/details/counter-offer', {
                    state: { negotiationNo },
                  })
                }
              >
                <div className="nd-qa-btn-icon">
                  <ArrowRightLeft size={20} />
                </div>
                <div className="nd-qa-btn-text">
                  <h4>Counter Offer</h4>
                  <p>Send a revised offer</p>
                </div>
              </button>
              <button
                className="nd-qa-btn reject"
                disabled={actionBusy || actions?.canReject === false}
                aria-busy={actionBusy}
                onClick={handleReject}
              >
                <div className="nd-qa-btn-icon">
                  <XCircle size={20} />
                </div>
                <div className="nd-qa-btn-text">
                  <h4>Reject</h4>
                  <p>Decline this negotiation</p>
                </div>
              </button>
              <button
                className="nd-qa-btn call"
                disabled={actionBusy || actions?.canRequestCall === false}
                aria-busy={actionBusy}
                onClick={handleRequestCall}
              >
                <div className="nd-qa-btn-icon">
                  <Phone size={20} />
                </div>
                <div className="nd-qa-btn-text">
                  <h4>Request Call</h4>
                  <p>Schedule a discussion</p>
                </div>
              </button>
            </div>
          </div>

          <div className="nd-card info-bg">
            <div className="nd-card-header flex-align-center">
              <Info size={18} color="#2563eb" className="nd-info-icon" />
              <h3>Important Information</h3>
            </div>
            <ul className="nd-info-list">
              <li>All offers are binding once accepted.</li>
              <li>The trade will move to escrow after mutual agreement.</li>
              <li>Ensure all details are correct before accepting.</li>
              <li>You can negotiate on price, quantity and settlement terms.</li>
              <li>Communication is recorded for compliance.</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NegotiationDetails;
