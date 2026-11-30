import React, { useState } from 'react';
import { X, HelpCircle, ShieldCheck, FileText } from 'lucide-react';
import logoFull from '../assets/images/logo-full.png';
import '../style/Footer.css';

interface FooterProps {
  className?: string;
  style?: React.CSSProperties;
  showLinks?: boolean;
}

type ModalType = 'help' | 'privacy' | 'terms' | null;

const Footer: React.FC<FooterProps> = ({
  className = '',
  style = {},
  showLinks = true,
}) => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const closeModal = () => setActiveModal(null);

  return (
    <footer className={`app-footer-wrapper ${className}`} style={style}>
      <div className="app-footer-banner">
        {/* Subtle Architectural Skyscraper Background */}
        <div className="app-footer-bg" aria-hidden="true" />

        <div className="app-footer-content">
          {/* Left: Atirath Group Logo Badge & Tagline */}
          <div className="app-footer-left">
            <div className="app-footer-logo-badge">
              <img
                src={logoFull}
                alt="Atirath Group"
                className="app-footer-logo-img"
              />
            </div>
            <div className="app-footer-tagline">
              Invest in People. Invest in Businesses. Build a Better Tomorrow.
            </div>
          </div>

          {/* Right: Quick Links */}
          {showLinks && (
            <div className="app-footer-links">
              <button
                type="button"
                className="app-footer-link"
                onClick={() => setActiveModal('help')}
              >
                Help
              </button>
              <span className="app-footer-separator">|</span>
              <button
                type="button"
                className="app-footer-link"
                onClick={() => setActiveModal('privacy')}
              >
                Privacy
              </button>
              <span className="app-footer-separator">|</span>
              <button
                type="button"
                className="app-footer-link"
                onClick={() => setActiveModal('terms')}
              >
                Terms
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Info Modals for Help, Privacy, and Terms */}
      {activeModal && (
        <div className="app-footer-modal-backdrop" onClick={closeModal}>
          <div
            className="app-footer-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="app-footer-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {activeModal === 'help' && (
                  <HelpCircle size={22} color="#2563eb" />
                )}
                {activeModal === 'privacy' && (
                  <ShieldCheck size={22} color="#16a34a" />
                )}
                {activeModal === 'terms' && (
                  <FileText size={22} color="#0f172a" />
                )}
                <h3 className="app-footer-modal-title">
                  {activeModal === 'help' && 'Help & Support Center'}
                  {activeModal === 'privacy' && 'Privacy Policy & Data Protection'}
                  {activeModal === 'terms' && 'Terms of Service & Settlement Guidelines'}
                </h3>
              </div>
              <button
                type="button"
                className="app-footer-modal-close"
                onClick={closeModal}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <div className="app-footer-modal-body">
              {activeModal === 'help' && (
                <>
                  <h4>How can we help you?</h4>
                  <p>
                    Welcome to Atirath Group Trading & Settlement Support. Our
                    dedicated team is here to assist you with trading,
                    negotiation, escrow settlements, and account security.
                  </p>
                  <h4>Support Channels</h4>
                  <ul>
                    <li>
                      <strong>24/7 Desk:</strong> Click the floating headset
                      icon at the bottom right corner of any screen.
                    </li>
                    <li>
                      <strong>Email:</strong> support@atirathgroup.com
                    </li>
                    <li>
                      <strong>Phone:</strong> +91 (040) 6789-2400 (Mon–Fri, 9:00
                      AM – 6:00 PM IST)
                    </li>
                  </ul>
                  <h4>Frequently Asked Questions</h4>
                  <ul>
                    <li>
                      <strong>Negotiation Settlement:</strong> Once an offer is
                      accepted, escrow funds and share locks are automatically
                      initiated according to the agreed settlement timeline.
                    </li>
                    <li>
                      <strong>Bank & KYC Verification:</strong> Verification is
                      usually processed within 24 to 48 hours. Ensure your PAN
                      and bank account names match exactly.
                    </li>
                  </ul>
                </>
              )}

              {activeModal === 'privacy' && (
                <>
                  <h4>Privacy Commitment</h4>
                  <p>
                    Atirath Group is committed to safeguarding your personal,
                    financial, and transactional privacy under standard data
                    protection regulations and industry best practices.
                  </p>
                  <h4>Information We Collect</h4>
                  <ul>
                    <li>
                      <strong>Identity & KYC:</strong> PAN, official identity
                      documents, and contact information strictly for regulatory
                      compliance.
                    </li>
                    <li>
                      <strong>Financial Data:</strong> Bank account numbers,
                      IFSC codes, and transaction statements required for
                      escrow transfers.
                    </li>
                    <li>
                      <strong>Session Security:</strong> Device fingerprints, IP
                      addresses, and 2FA authentication logs to prevent
                      unauthorized access.
                    </li>
                  </ul>
                  <h4>Data Encryption</h4>
                  <p>
                    All communication and database storage employ AES-256
                    encryption at rest and TLS 1.3 in transit. Your financial
                    credentials are never sold or shared with unauthorized third
                    parties.
                  </p>
                </>
              )}

              {activeModal === 'terms' && (
                <>
                  <h4>Trading & Negotiation Terms</h4>
                  <p>
                    By accessing and executing trades, negotiations, or escrow
                    settlements on the Atirath Group platform, you agree to
                    comply with the following terms:
                  </p>
                  <ul>
                    <li>
                      <strong>Legally Binding Orders:</strong> Counter offers and
                      accepted negotiation agreements represent formal commitments
                      subject to verified share availability and escrow funding.
                    </li>
                    <li>
                      <strong>Escrow Lock Requirements:</strong> Shares and funds
                      placed into escrow are held securely until settlement
                      milestones are confirmed by both parties.
                    </li>
                    <li>
                      <strong>Fair Market Conduct:</strong> Any fraudulent activity,
                      spoofing, or submission of manipulated documents will lead
                      to immediate account restriction and regulatory escalation.
                    </li>
                  </ul>
                  <h4>Dispute Resolution</h4>
                  <p>
                    In the event of an unfulfilled trade agreement, users may
                    raise a dispute within 3 business days of the settlement
                    deadline via the Operations support module.
                  </p>
                </>
              )}
            </div>

            <div className="app-footer-modal-footer">
              <button
                type="button"
                className="app-footer-modal-btn"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
