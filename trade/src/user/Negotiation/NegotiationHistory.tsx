import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Paperclip,
  Send,
  ArrowRightLeft,
  Phone,
  FileText,
} from 'lucide-react';
import Header from '../../components/Header';
import logoImg from '../../assets/logo.jpg';
import logoFull from '../../assets/images/logo-full.png';
import '../../style/memberdashboardstyle/memberdashboard.css';
import '../../style/negotiationstyle/negotiationdetails.css';
import '../../style/negotiationstyle/counteroffer.css';
import '../../style/negotiationstyle/negotiationhistory.css';
import {
  downloadAuthenticatedTradeFile,
  fetchNegotiationHistory,
  formatIndianNumber,
  formatInrCurrency,
  type NegotiationHistoryDto,
  postNegotiationMessage,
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

const NegotiationHistory: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const negotiationNo = resolveNegotiationNo(
    location.state as { negotiationNo?: string; negotiationId?: string } | null,
    searchParams
  );

  const [history, setHistory] = useState<NegotiationHistoryDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  const loadHistory = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchNegotiationHistory(negotiationNo);
      setHistory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load negotiation history.');
    }
  }, [negotiationNo]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSendMessage = async () => {
    const trimmed = messageText.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await postNegotiationMessage(negotiationNo, trimmed);
      setHistory(updated);
      setMessageText('');
      setNotice('Message dispatched to counterparty.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleRequestCall = async () => {
    setError(null);
    setNotice(null);
    try {
      await requestNegotiationCall(negotiationNo);
      setNotice('Discussion call request recorded.');
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request call.');
    }
  };

  const handleDownloadHistory = async () => {
    setError(null);
    try {
      await downloadAuthenticatedTradeFile(
        `/api/v1/negotiations/${encodeURIComponent(negotiationNo)}/history/download`,
        `Negotiation_History_${negotiationNo}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download history PDF.');
    }
  };

  const buyer = history?.buyer;
  const seller = history?.seller;
  const comp = history?.latestTermsComparison;

  return (
    <div className="dashboard-container" style={{ backgroundColor: '#f8fafc' }}>
      <Header />

      <main
        className="dashboard-content"
        style={{ display: 'flex', flexDirection: 'column', padding: '16px', minWidth: 0, maxWidth: '100%' }}
      >
        {/* Top Header Row */}
        <div className="co-page-header-row" style={{ marginBottom: 0 }}>
          <div className="co-page-header-left">
            <div className="co-header-text">
              <h1>Negotiation History</h1>
              <p>Complete timeline of offers, counter-offers and communication.</p>
            </div>
          </div>
          <div className="nh-header-actions">
            <button
              className="nh-btn-secondary"
              onClick={() => navigate('/dashboard/negotiations/details', { state: { negotiationNo } })}
            >
              <ArrowLeft size={16} /> Back to Negotiation Details
            </button>
            <button className="nh-btn-secondary" onClick={handleDownloadHistory}>
              <Download size={16} /> Download History
            </button>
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
              marginTop: '12px',
              fontSize: '13px',
            }}
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              borderRadius: '10px',
              padding: '10px 14px',
              marginTop: '12px',
              fontSize: '13px',
            }}
          >
            {notice}
          </div>
        )}

        {/* Top Banner Card */}
        <div className="nh-banner-card">
          <div className="nh-banner-left">
            <div className="nh-banner-id">
              {history?.negotiationNo || negotiationNo}
              <span className="nh-banner-badge">{history?.status || '-'}</span>
            </div>
            <div className="nh-banner-date">Initiated on {history?.initiatedOn || '-'}</div>
          </div>

          <div className="nh-banner-center">
            <div className="nh-party">
              <CompanyLogo
                symbol={buyer?.companySymbol || 'ATG-H'}
                src={buyer?.companySymbol === 'ATG-H' ? logoImg : undefined}
              />
              <div className="nh-party-info">
                <span className="nh-party-name">{buyer?.companyName || '-'}</span>
                <span className="nh-party-symbol">{buyer?.companySymbol || '-'}</span>
              </div>
            </div>
            <div className="nh-banner-divider">
              <ArrowRightLeft size={16} />
            </div>
            <div className="nh-party">
              <CompanyLogo symbol={seller?.companySymbol || 'FVT'} />
              <div className="nh-party-info">
                <span className="nh-party-name">{seller?.companyName || '-'}</span>
                <span className="nh-party-symbol">{seller?.companySymbol || '-'}</span>
              </div>
            </div>
          </div>

          <div className="nh-banner-right">
            <div className="nh-offer-col">
              <span className="nh-offer-label">
                <span style={{ color: '#2563eb', fontSize: '10px' }}>✦</span> Current Offer (You)
              </span>
              <span className="nh-offer-val">{history?.currentOffer || '-'}</span>
            </div>
            <div className="nh-offer-col">
              <span className="nh-offer-label">Seller's Last Offer</span>
              <span className="nh-offer-val">{history?.sellerLastOffer || '-'}</span>
            </div>
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="nh-layout">
          {/* Left Column: Timeline */}
          <div className="nh-left-column" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="nh-timeline-card">
              <div className="nh-timeline-list">
                {(history?.timeline || []).length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                    No timeline messages or offers yet.
                  </div>
                ) : (
                  history!.timeline.map((item, idx) => {
                    const isLatest = idx === history!.timeline.length - 1;
                    const iconClass = item.badge ? 'orange' : item.isCurrentUser ? 'purple' : idx % 2 === 0 ? 'green' : 'blue';
                    const titleClass = item.isCurrentUser ? 'purple' : 'blue';
                    return (
                      <div key={item.id ?? idx} className="nh-tl-item">
                        <div className="nh-tl-line"></div>
                        <div className={`nh-tl-icon ${iconClass}`}>{item.senderCode}</div>
                        <div className="nh-tl-content">
                          <div className="nh-tl-left">
                            <span className={`nh-tl-title ${titleClass}`}>{item.title}</span>
                            <span className="nh-tl-author">
                              {item.senderName} ({item.senderMemberId})
                            </span>
                            <div className="nh-tl-msg">{item.message}</div>
                          </div>
                          <div className="nh-tl-right">
                            <span className="nh-tl-time">{item.timestamp}</span>
                            {item.price !== undefined && item.price !== null && item.shares !== undefined && item.shares !== null && (
                              <span className="nh-tl-badge">
                                ₹ {formatInrCurrency(item.price)} | {formatIndianNumber(item.shares)} shares
                              </span>
                            )}
                            {(item.badge || (isLatest && item.badge)) && (
                              <span className="nh-tl-status-badge">{item.badge}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Chat Input */}
            <div className="nh-timeline-card">
              <div className="nh-chat-input-container" style={{ borderTop: 'none', borderRadius: '12px' }}>
                <div className="nh-chat-input-wrapper">
                  <textarea
                    placeholder="Type a message to the counterparty..."
                    maxLength={500}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  ></textarea>
                  <div className="nh-chat-actions">
                    <div className="nh-chat-tools">
                      <button
                        type="button"
                        title="Add reference note"
                        onClick={() =>
                          setMessageText((prev) => `${prev}${prev ? ' ' : ''}[Ref: ${negotiationNo}]`)
                        }
                      >
                        <Paperclip size={18} />
                      </button>
                    </div>
                    <div className="nh-chat-send">
                      <span className="nh-char-count">{messageText.length}/500</span>
                      <button
                        className="nh-btn-send"
                        disabled={!messageText.trim() || sending}
                        onClick={handleSendMessage}
                      >
                        <Send size={14} /> {sending ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="co-sidebar">
            {/* Negotiation Summary */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header">
                <h3>Negotiation Summary</h3>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Negotiation ID</span>
                <span className="co-sb-val font-bold">{history?.negotiationNo || negotiationNo}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Status</span>
                <span className="nd-verified-badge" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
                  {history?.status || '-'}
                </span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Initiated On</span>
                <span className="co-sb-val">{history?.initiatedOn || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Last Activity</span>
                <span className="co-sb-val">{history?.lastActivity || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Expires In</span>
                <span className="co-sb-val text-red font-bold">{history?.expiresIn || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Deal Type</span>
                <span className="co-sb-val font-bold">{history?.dealType || '-'}</span>
              </div>
              <div className="co-sb-row">
                <span className="co-sb-label">Quantity</span>
                <span className="co-sb-val font-bold">
                  {history?.quantity !== undefined ? `${formatIndianNumber(history.quantity)} shares` : '-'}
                </span>
              </div>
            </div>

            {/* Latest Terms Comparison */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header">
                <h3>Latest Terms Comparison</h3>
              </div>
              <table className="nh-comp-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Your Offer</th>
                    <th>Seller's Offer</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Price per Share</td>
                    <td>{comp ? `₹ ${formatInrCurrency(comp.yourOfferPrice)}` : '-'}</td>
                    <td>{comp ? `₹ ${formatInrCurrency(comp.sellerOfferPrice)}` : '-'}</td>
                  </tr>
                  <tr>
                    <td>Quantity (Shares)</td>
                    <td>{comp ? formatIndianNumber(comp.yourQuantity) : '-'}</td>
                    <td>{comp ? formatIndianNumber(comp.sellerQuantity) : '-'}</td>
                  </tr>
                  <tr>
                    <td>Order Value</td>
                    <td>{comp ? `₹ ${formatIndianNumber(Math.round(comp.yourOrderValue))}` : '-'}</td>
                    <td>{comp ? `₹ ${formatIndianNumber(Math.round(comp.sellerOrderValue))}` : '-'}</td>
                  </tr>
                  <tr>
                    <td>Difference</td>
                    <td colSpan={2} className="nh-diff-red">
                      {comp ? `${comp.priceDifference} (${comp.percentageDifference})` : '-'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Actions */}
            <div className="nd-card co-sidebar-card">
              <div className="nd-card-header">
                <h3>Actions</h3>
              </div>
              <button
                className="nh-action-btn-primary"
                onClick={() =>
                  navigate('/dashboard/negotiations/details/counter-offer', { state: { negotiationNo } })
                }
              >
                <Send size={16} /> Send Counter Offer
              </button>
              <button className="nh-action-btn-outline" onClick={handleRequestCall}>
                <Phone size={16} /> Request Call
              </button>
              <button
                className="nh-action-link"
                onClick={() =>
                  navigate('/dashboard/negotiations/details/agreement', { state: { negotiationNo } })
                }
              >
                <FileText size={16} /> Propose Final Agreement
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NegotiationHistory;
